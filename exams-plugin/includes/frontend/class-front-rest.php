<?php
/**
 * REST routes of the public surfaces (yalla-exams/v1/front/…).
 *
 * GET  front/review?token=…&ctx=my|history|all  The answers of one attempt (results tables).
 * GET  front/flashcards?ids=1,2                 The signed-in person's flashcard progress.
 * POST front/flashcards  {id, known}            Saves one card.
 * DELETE front/flashcards?ids=1,2               Starts the deck over.
 *
 * @package YallaExams
 */

namespace YallaExams\Frontend;

use WP_Error;
use WP_REST_Request;
use WP_REST_Server;
use YallaExams\Core\Access;
use YallaExams\Core\Installer;
use YallaExams\Core\Rest;
use YallaExams\Core\Settings;
use YallaExams\Models\Attempt;
use YallaExams\Models\Exam;
use YallaExams\Player\Player;

defined( 'ABSPATH' ) || exit;

final class Front_Rest {

	public static function routes() {
		register_rest_route(
			Rest::NS,
			'/front/review',
			array(
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => array( __CLASS__, 'review' ),
				'permission_callback' => Rest::open(), // The attempt's owner or staff: checked in review().
				'args'                => array(
					'token' => array(
						'type'     => 'string',
						'required' => true,
					),
					'ctx'   => array(
						'type'    => 'string',
						'enum'    => array( 'my', 'history', 'all' ),
						'default' => 'my',
					),
				),
			)
		);
		register_rest_route(
			Rest::NS,
			'/front/flashcards',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( __CLASS__, 'cards' ),
					'permission_callback' => Rest::signed_in(),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( __CLASS__, 'save_card' ),
					'permission_callback' => Rest::signed_in(),
					'args'                => array(
						'id'    => array(
							'type'     => 'integer',
							'required' => true,
							'minimum'  => 1,
						),
						'known' => array(
							'type'     => 'boolean',
							'required' => true,
						),
					),
				),
				array(
					'methods'             => WP_REST_Server::DELETABLE,
					'callback'            => array( __CLASS__, 'reset_cards' ),
					'permission_callback' => Rest::signed_in(),
				),
			)
		);
	}

	/** May the current person see this attempt's answers? */
	private static function can_open( array $a ) {
		$uid = get_current_user_id();
		if ( $uid && (int) $a['user_id'] === $uid ) {
			return true;
		}
		return $uid && Access::can_see_results( (int) $a['exam_id'] );
	}

	/** The answers of one attempt. */
	public static function review( WP_REST_Request $r ) {
		$token = preg_replace( '/[^A-Za-z0-9]/', '', (string) $r->get_param( 'token' ) );
		$a     = '' !== $token ? Attempt::by_token( $token ) : null;
		if ( ! $a || ! self::can_open( $a ) ) {
			return new WP_Error( 'not_found', __( 'This result isn’t available.', 'yalla-exams' ), array( 'status' => 404 ) );
		}
		$ctx   = (string) $r->get_param( 'ctx' );
		$staff = Access::can_see_results( (int) $a['exam_id'] ) && get_current_user_id() !== (int) $a['user_id'];
		$s     = Exam::settings( (int) $a['exam_id'] );
		$view  = Player::result_view( $a );
		$rows  = $view['review'] || $staff ? $view['rows'] : array();
		// Settings › Shortcodes › My results, and the exam's own history setting.
		$hide = ! $staff && ( ( 'my' === $ctx && Settings::enabled( 'my_results_hide_answers' ) ) || ( 'history' === $ctx && ! empty( $s['hide_correct_answer_user_history_exam'] ) ) );
		$expl = $staff || ( 'my' === $ctx ? Settings::enabled( 'my_results_explanations' ) : ! empty( $s['show_explanations'] ) );
		// The questions in the order of the rows (info banners aren't rows).
		$qs    = \YallaExams\Models\Question::many( wp_list_pluck( $a['questions'], 'id' ) );
		$order = array();
		foreach ( $a['questions'] as $q ) {
			if ( isset( $qs[ $q['id'] ] ) && 'info' !== $qs[ $q['id'] ]['type'] ) {
				$order[] = $qs[ $q['id'] ];
			}
		}
		$out = array();
		foreach ( $rows as $i => $row ) {
			$right = $row['correct_txt'];
			if ( $staff && '' === (string) $right && isset( $order[ $i ] ) ) {
				$right = \YallaExams\Grading\Question_Types::correct_text( $order[ $i ] );
			}
			$state = ! $row['scored'] ? 'survey' : ( $row['pending'] ? 'pending' : ( '' === trim( (string) $row['answer'] ) ? 'skipped' : ( $row['correct'] ? 'right' : ( $row['score'] > 0 ? 'partial' : 'wrong' ) ) ) );
			$out[] = array(
				'num'         => (int) $row['num'],
				'title'       => (string) $row['title'],
				'type'        => (string) $row['type'],
				'answer'      => wp_strip_all_tags( (string) $row['answer'] ),
				'correct'     => $hide ? '' : wp_strip_all_tags( (string) $right ),
				'state'       => $state,
				'score'       => Charts::num( $row['score'] ),
				'max'         => Charts::num( $row['max'] ),
				'explanation' => $expl ? wp_strip_all_tags( (string) $row['explanation'] ) : '',
				'feedback'    => wp_strip_all_tags( (string) $row['feedback'] ),
			);
		}
		return array(
			'exam'    => get_the_title( (int) $a['exam_id'] ),
			'date'    => View::date( $a['finished_at'] ? $a['finished_at'] : $a['started_at'], true ),
			'score'   => wp_strip_all_tags( View::score( $a ) ),
			'status'  => View::status( $a )[0],
			'tone'    => View::status( $a )[1],
			'review'  => (bool) $rows,
			'note'    => $rows ? '' : ( $view['pending'] ? __( 'This attempt is still being graded.', 'yalla-exams' ) : __( 'The answers of this exam aren’t shown.', 'yalla-exams' ) ),
			'rows'    => $out,
			'printed' => ! ( 'my' === $ctx && Settings::enabled( 'my_results_hide_pdf' ) ),
		);
	}

	/* -------------------------------------------------------- flashcards */

	private static function t() {
		return Installer::table( 'flashcard_progress' );
	}

	/** Ids from ?ids=1,2 (at most 500). */
	private static function ids( WP_REST_Request $r ) {
		return array_slice( array_values( array_unique( array_filter( array_map( 'absint', preg_split( '/[\s,]+/', (string) $r->get_param( 'ids' ) ) ) ) ) ), 0, 500 );
	}

	/** The signed-in person's progress: id => known (bool). */
	public static function progress( $uid, array $ids ) {
		global $wpdb;
		$ids = array_values( array_filter( array_map( 'intval', $ids ) ) );
		if ( ! $uid || ! $ids ) {
			return array();
		}
		$rows = $wpdb->get_results( $wpdb->prepare( 'SELECT question_id, known FROM ' . self::t() . ' WHERE user_id = %d AND question_id IN (' . implode( ',', array_fill( 0, count( $ids ), '%d' ) ) . ')', array_merge( array( (int) $uid ), $ids ) ), ARRAY_A ); // phpcs:ignore WordPress.DB, WordPress.DB.PreparedSQLPlaceholders.UnfinishedPrepare
		$out  = array();
		foreach ( (array) $rows as $row ) {
			$out[ (int) $row['question_id'] ] = (bool) $row['known'];
		}
		return $out;
	}

	public static function cards( WP_REST_Request $r ) {
		return (object) self::progress( get_current_user_id(), self::ids( $r ) );
	}

	/** Saves a card (taking an exam never checks the licence; neither does practising). */
	public static function save_card( WP_REST_Request $r ) {
		global $wpdb;
		$qid = (int) $r->get_param( 'id' );
		if ( ! \YallaExams\Models\Question::get( $qid ) ) {
			return new WP_Error( 'not_found', __( 'That card doesn’t exist.', 'yalla-exams' ), array( 'status' => 404 ) );
		}
		$wpdb->query( // phpcs:ignore WordPress.DB
			$wpdb->prepare(
				'INSERT INTO ' . self::t() . ' (user_id, question_id, known, updated_at) VALUES (%d, %d, %d, %s) ON DUPLICATE KEY UPDATE known = VALUES(known), updated_at = VALUES(updated_at)', // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared
				get_current_user_id(),
				$qid,
				$r->get_param( 'known' ) ? 1 : 0,
				gmdate( 'Y-m-d H:i:s' )
			)
		);
		return array( 'ok' => true );
	}

	public static function reset_cards( WP_REST_Request $r ) {
		global $wpdb;
		$ids = self::ids( $r );
		if ( $ids ) {
			$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . self::t() . ' WHERE user_id = %d AND question_id IN (' . implode( ',', array_fill( 0, count( $ids ), '%d' ) ) . ')', array_merge( array( get_current_user_id() ), $ids ) ) ); // phpcs:ignore WordPress.DB, WordPress.DB.PreparedSQLPlaceholders.UnfinishedPrepare
		}
		return array( 'ok' => true );
	}
}
