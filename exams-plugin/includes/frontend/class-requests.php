<?php
/**
 * Front-end exam requests ([yalla_exams_request_form], the Exam request
 * form widget): a signed-in person proposes an exam (title, category,
 * description and questions), or questions for one exam (exam="12").
 * Staff approve or decline them on Exams › Requests.
 *
 * Settings › Extra shortcodes › Requests: approve automatically, email the
 * admin. An exam's own settings (request_auto_approve, request_send_email)
 * win for requests made for that exam.
 *
 * Storage: private posts of type yl_exam_request, the request in meta
 * _yx_request, the state in _yx_state (pending, approved, declined).
 *
 * @package YallaExams
 */

namespace YallaExams\Frontend;

use YallaExams\Core\Admin;
use YallaExams\Core\Mailer;
use YallaExams\Core\Post_Types;
use YallaExams\Core\Settings;
use YallaExams\Core\UI;
use YallaExams\Models\Category;
use YallaExams\Models\Exam;
use YallaExams\Models\Question;

defined( 'ABSPATH' ) || exit;

final class Requests {

	const ACTION  = 'yalla_exams_request';
	const DECIDE  = 'yalla_exams_request_decide';
	const VIEW    = 'exams-requests';
	const MAX_Q   = 50;
	const MAX_ANS = 8;

	/** The question types a request may hold. */
	public static function types() {
		return array(
			'single'     => __( 'One correct answer', 'yalla-exams' ),
			'multiple'   => __( 'Several correct answers', 'yalla-exams' ),
			'true_false' => __( 'True or false', 'yalla-exams' ),
			'short_text' => __( 'Short written answer', 'yalla-exams' ),
		);
	}

	public function register() {
		add_action( 'admin_post_' . self::ACTION, array( __CLASS__, 'submit' ) );
		add_action( 'admin_post_nopriv_' . self::ACTION, array( __CLASS__, 'submit' ) );
		add_action( 'admin_post_' . self::DECIDE, array( __CLASS__, 'decide' ) );
		add_filter( 'yalla_exams_admin_views', array( __CLASS__, 'view' ) );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'admin_assets' ), 20 );
	}

	/* ----------------------------------------------------------- front */

	/** The form. */
	public static function form( array $a ) {
		if ( ! is_user_logged_in() ) {
			return empty( $a['_edit'] ) ? View::signin( __( 'Sign in to send an exam request', 'yalla-exams' ) ) : self::draw( $a, true );
		}
		return self::draw( $a, false );
	}

	private static function draw( array $a, $preview ) {
		$exam = (int) ( $a['exam'] ?? 0 );
		$exam = $exam && View::valid_exams( array( $exam ) ) ? $exam : 0;
		// phpcs:disable WordPress.Security.NonceVerification.Recommended -- message codes only.
		$sent = isset( $_GET['yx_req'] ) ? sanitize_key( wp_unslash( $_GET['yx_req'] ) ) : '';
		// phpcs:enable
		return UI::render(
			'front/request-form',
			array(
				'a'       => $a,
				'exam'    => $exam,
				'cats'    => Category::exam_categories(),
				'types'   => self::types(),
				'sent'    => $sent,
				'preview' => $preview,
				'action'  => admin_url( 'admin-post.php' ),
			)
		);
	}

	/** Cleans the questions sent by the form. */
	private static function clean_questions( $in ) {
		$out = array();
		foreach ( array_slice( is_array( $in ) ? array_values( $in ) : array(), 0, self::MAX_Q ) as $q ) {
			if ( ! is_array( $q ) ) {
				continue;
			}
			$type = isset( $q['type'] ) && isset( self::types()[ $q['type'] ] ) ? (string) $q['type'] : 'single';
			$text = sanitize_textarea_field( (string) ( $q['text'] ?? '' ) );
			if ( '' === trim( $text ) ) {
				continue;
			}
			$row = array(
				'type' => $type,
				'text' => mb_substr( $text, 0, 2000 ),
			);
			if ( 'true_false' === $type ) {
				$row['correct'] = isset( $q['tf'] ) && 'false' === $q['tf'] ? 'false' : 'true';
			} elseif ( 'short_text' === $type ) {
				$row['accepted'] = array_slice( array_values( array_filter( array_map( 'trim', array_map( 'sanitize_text_field', explode( "\n", (string) ( $q['accepted'] ?? '' ) ) ) ), 'strlen' ) ), 0, 10 );
			} else {
				$row['answers'] = array();
				$right          = array_map( 'intval', (array) ( $q['right'] ?? array() ) );
				foreach ( array_slice( (array) ( $q['answers'] ?? array() ), 0, self::MAX_ANS ) as $i => $t ) {
					$t = sanitize_text_field( (string) $t );
					if ( '' !== $t ) {
						$row['answers'][] = array(
							'text'    => mb_substr( $t, 0, 500 ),
							'correct' => in_array( (int) $i, $right, true ),
						);
					}
				}
			}
			$out[] = $row;
		}
		return $out;
	}

	/** Back to the form with a message code. */
	private static function back( $code ) {
		$ref = wp_get_referer();
		wp_safe_redirect( add_query_arg( 'yx_req', $code, remove_query_arg( 'yx_req', $ref ? $ref : home_url( '/' ) ) ) );
		exit;
	}

	/** Stores a request. */
	public static function submit() {
		if ( ! is_user_logged_in() ) {
			wp_safe_redirect( View::login_url() );
			exit;
		}
		if ( ! isset( $_POST['_yxnonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['_yxnonce'] ) ), self::ACTION ) ) {
			self::back( 'nonce' );
		}
		if ( ! yalla_exams()->gate()->can_write() ) {
			self::back( 'off' );
		}
		// A few per person and hour.
		$key = 'yx_req_' . get_current_user_id();
		$n   = (int) get_transient( $key );
		if ( $n >= 10 ) {
			self::back( 'many' );
		}
		$exam = isset( $_POST['exam'] ) ? absint( $_POST['exam'] ) : 0;
		$exam = $exam && View::valid_exams( array( $exam ) ) ? $exam : 0;
		$req  = array(
			'title'       => isset( $_POST['title'] ) ? mb_substr( sanitize_text_field( wp_unslash( $_POST['title'] ) ), 0, 200 ) : '',
			'category'    => isset( $_POST['category'] ) ? absint( $_POST['category'] ) : 0,
			'description' => isset( $_POST['description'] ) ? mb_substr( sanitize_textarea_field( wp_unslash( $_POST['description'] ) ), 0, 5000 ) : '',
			'exam'        => $exam,
			'questions'   => self::clean_questions( isset( $_POST['q'] ) ? wp_unslash( $_POST['q'] ) : array() ), // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- cleaned in clean_questions().
		);
		if ( $req['category'] && ! isset( Category::exam_categories()[ $req['category'] ] ) ) {
			$req['category'] = 0;
		}
		if ( ( ! $exam && '' === $req['title'] ) || ! $req['questions'] ) {
			self::back( 'empty' );
		}
		$id = wp_insert_post(
			array(
				'post_type'   => Post_Types::REQUEST,
				'post_status' => 'private',
				'post_title'  => $exam ? get_the_title( $exam ) : $req['title'],
				'post_author' => get_current_user_id(),
			),
			true
		);
		if ( is_wp_error( $id ) || ! $id ) {
			self::back( 'error' );
		}
		update_post_meta( $id, '_yx_request', $req );
		update_post_meta( $id, '_yx_state', 'pending' );
		set_transient( $key, $n + 1, HOUR_IN_SECONDS );

		$s    = $exam ? Exam::settings( $exam ) : array();
		$auto = $exam ? ! empty( $s['request_auto_approve'] ) || Settings::enabled( 'requests_auto_approve' ) : Settings::enabled( 'requests_auto_approve' );
		$mail = $exam ? ! empty( $s['request_send_email'] ) || Settings::enabled( 'requests_email_admin' ) : Settings::enabled( 'requests_email_admin' );
		if ( $auto ) {
			self::approve( $id, true );
		}
		if ( $mail ) {
			Mailer::send(
				(string) get_option( 'admin_email' ),
				/* translators: %s: request title */
				sprintf( __( 'New exam request: %s', 'yalla-exams' ), get_the_title( $id ) ),
				sprintf(
					/* translators: 1: person 2: number of questions 3: link */
					__( "%1\$s sent an exam request with %2\$d questions.\n\nOpen it: %3\$s", 'yalla-exams' ),
					wp_get_current_user()->display_name,
					count( $req['questions'] ),
					Admin::url( self::VIEW, array( 'state' => $auto ? 'approved' : 'pending' ) )
				)
			);
		}
		self::back( $auto ? 'approved' : 'sent' );
	}

	/* ---------------------------------------------------------- approve */

	/**
	 * Turns a request into an exam (or into questions of its exam).
	 *
	 * @param int  $id      Request.
	 * @param bool $publish Publish the new exam.
	 * @return int|\WP_Error Exam id.
	 */
	public static function approve( $id, $publish ) {
		$req = get_post_meta( $id, '_yx_request', true );
		if ( ! is_array( $req ) ) {
			return new \WP_Error( 'missing', __( 'This request is empty.', 'yalla-exams' ) );
		}
		$post = get_post( $id );
		$qids = array();
		foreach ( (array) $req['questions'] as $q ) {
			$in = array(
				'type'    => $q['type'],
				'content' => wpautop( esc_html( $q['text'] ) ),
				'points'  => 1,
				'status'  => 'publish',
			);
			if ( 'true_false' === $q['type'] ) {
				$in['settings'] = array( 'correct' => $q['correct'] );
			} elseif ( 'short_text' === $q['type'] ) {
				$in['settings'] = array( 'accepted' => $q['accepted'] );
			} else {
				$in['answers'] = $q['answers'];
			}
			$saved = Question::save( $in );
			if ( ! is_wp_error( $saved ) && $saved ) {
				$qids[] = (int) $saved['id'];
			}
		}
		if ( ! $qids ) {
			return new \WP_Error( 'questions', __( 'None of the questions of this request could be saved. Check that each has its correct answer.', 'yalla-exams' ) );
		}
		$exam = (int) ( $req['exam'] ?? 0 );
		if ( $exam && Exam::TYPE === get_post_type( $exam ) ) {
			$items = Exam::items( $exam );
			foreach ( $qids as $q ) {
				$items[] = array( 'q' => $q );
			}
			Exam::save_items( $exam, $items );
		} else {
			$exam = wp_insert_post(
				array(
					'post_type'    => Exam::TYPE,
					'post_status'  => $publish ? 'publish' : 'draft',
					'post_title'   => (string) $req['title'],
					'post_excerpt' => (string) $req['description'],
					'post_author'  => $post ? (int) $post->post_author : get_current_user_id(),
				),
				true
			);
			if ( is_wp_error( $exam ) ) {
				return $exam;
			}
			Exam::save_settings( $exam, Exam::initial_settings() );
			Exam::save_items(
				$exam,
				array_map(
					function ( $q ) {
						return array( 'q' => $q );
					},
					$qids
				)
			);
			if ( ! empty( $req['category'] ) ) {
				Category::set_exam( $exam, array( (int) $req['category'] ) );
			}
		}
		update_post_meta( $id, '_yx_state', 'approved' );
		update_post_meta( $id, '_yx_exam', (int) $exam );
		return (int) $exam;
	}

	/** Approve or decline (Exams › Requests). */
	public static function decide() {
		$id = isset( $_POST['id'] ) ? absint( $_POST['id'] ) : 0;
		if ( ! $id || ! isset( $_POST['_yxnonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['_yxnonce'] ) ), self::DECIDE . $id ) ) {
			wp_die( esc_html__( 'The page was open too long. Go back and try again.', 'yalla-exams' ), '', array( 'response' => 403 ) );
		}
		if ( ! current_user_can( 'edit_yalla_exams' ) || Post_Types::REQUEST !== get_post_type( $id ) ) {
			wp_die( esc_html__( 'You can’t do that.', 'yalla-exams' ), '', array( 'response' => 403 ) );
		}
		if ( ! yalla_exams()->gate()->can_write() ) {
			Admin::flash( array( 'b', __( 'Your Yallapp plan for Yalla Exams isn’t active, so requests can’t be approved.', 'yalla-exams' ) ) );
			wp_safe_redirect( Admin::url( self::VIEW ) );
			exit;
		}
		$do = isset( $_POST['do'] ) ? sanitize_key( wp_unslash( $_POST['do'] ) ) : '';
		if ( 'decline' === $do ) {
			update_post_meta( $id, '_yx_state', 'declined' );
			Admin::flash( array( 'ok', __( 'Request declined.', 'yalla-exams' ) ) );
		} elseif ( 'delete' === $do && current_user_can( 'delete_post', $id ) ) {
			wp_delete_post( $id, true );
			Admin::flash( array( 'ok', __( 'Request deleted.', 'yalla-exams' ) ) );
		} elseif ( in_array( $do, array( 'publish', 'draft' ), true ) ) {
			$r = self::approve( $id, 'publish' === $do );
			if ( is_wp_error( $r ) ) {
				Admin::flash( array( 'b', $r->get_error_message() ) );
			} else {
				Admin::flash( array( 'ok', __( 'Request approved. The exam is ready.', 'yalla-exams' ) ) );
			}
		}
		$state = isset( $_POST['state'] ) ? sanitize_key( wp_unslash( $_POST['state'] ) ) : 'pending';
		wp_safe_redirect( Admin::url( self::VIEW, array( 'state' => $state ) ) );
		exit;
	}

	/* ------------------------------------------------------------ admin */

	public static function view( $views ) {
		$views[ self::VIEW ] = array(
			'label'    => __( 'Exam requests', 'yalla-exams' ),
			'icon'     => 'clipboard-list',
			'cap'      => 'edit_yalla_exams',
			'template' => 'front/admin-requests',
			'licensed' => true,
		);
		return $views;
	}

	public static function admin_assets() {
		if ( in_array( Admin::current_view(), array( self::VIEW, \YallaExams\Chains\Chains::VIEW, \YallaExams\Popups\Popups::VIEW ), true ) ) {
			wp_enqueue_style( 'yalla-exams-front-admin', UI::asset( 'css/front/admin.css' ), array( 'yalla-exams-admin' ), YALLA_EXAMS_VERSION );
			wp_enqueue_script( 'yalla-exams-front-admin', UI::asset( 'js/front/admin.js' ), array( 'wp-i18n' ), YALLA_EXAMS_VERSION, true );
			wp_set_script_translations( 'yalla-exams-front-admin', 'yalla-exams', YALLA_EXAMS_DIR . 'languages' );
		}
	}

	/** Requests in a state, newest first. */
	public static function of_state( $state, $paged = 1 ) {
		return new \WP_Query(
			array(
				'post_type'      => Post_Types::REQUEST,
				'post_status'    => 'any',
				'posts_per_page' => Admin::per_page(),
				'paged'          => max( 1, (int) $paged ),
				'orderby'        => 'date',
				'order'          => 'DESC',
				'meta_key'       => '_yx_state', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- small private list.
				'meta_value'     => $state, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
			)
		);
	}
}
