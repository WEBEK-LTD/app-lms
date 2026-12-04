<?php
/**
 * Shortcodes of the public pages, and the Quiz Maker names (pages made with
 * Quiz Maker keep working after the import: ids are translated through the
 * importer's map). The Quiz Maker names are only added while Quiz Maker
 * itself is not active (filter yalla_exams_quiz_maker_shortcodes).
 *
 * Each shortcode draws one surface of View (the Yalla Editor widgets and the
 * block draw the same ones).
 *
 * @package YallaExams
 */

namespace YallaExams\Frontend;

defined( 'ABSPATH' ) || exit;

final class Shortcodes {

	/** Our shortcodes: tag => surface. */
	const OURS = array(
		'yalla_exams_list'           => 'exams',
		'yalla_exam_categories'      => 'categories',
		'yalla_exams_leaderboard'    => 'leaderboard',
		'yalla_exams_rank'           => 'rank',
		'yalla_exams_my_results'     => 'my_results',
		'yalla_exams_all_results'    => 'all_results',
		'yalla_exam_history'         => 'history',
		'yalla_exam_best_score'      => 'best',
		'yalla_exam_progress'        => 'progress',
		'yalla_exams_dashboard'      => 'dashboard',
		'yalla_exams_stat'           => 'stat',
		'yalla_exam_summary'         => 'summary',
		'yalla_question_summary'     => 'question_summary',
		'yalla_exam_interval_chart'  => 'intervals',
		'yalla_exams_activity'       => 'activity',
		'yalla_exams_points'         => 'points',
		'yalla_exams_paid'           => 'paid',
		'yalla_exams_questions'      => 'questions',
		'yalla_exams_flashcards'     => 'flashcards',
		'yalla_exams_generate'       => 'generate',
		'yalla_exam_pick_categories' => 'pick',
		'yalla_exam_chain'           => 'chain',
		'yalla_exam_popup'           => 'popup',
		'yalla_exams_verify'         => 'verify',
		'yalla_exams_request_form'   => 'request_form',
		'yalla_exams_login'          => 'login',
		'yalla_exams_register'       => 'register',
	);

	/**
	 * Quiz Maker names: tag => array( surface, fixed attributes, id kind ).
	 * Id kinds: exam, exam_cat, question, question_cat ('' = not translated).
	 */
	public static function quiz_maker() {
		$m = array(
			'ays_user_page'                              => array( 'my_results', array(), 'exam_cat' ),
			'ays_all_results'                            => array( 'all_results', array(), 'exam_cat' ),
			'ays_quiz_all_results'                       => array( 'all_results', array( 'by' => 'exam' ), 'exam' ),
			'ays_quiz_leaderboard'                       => array( 'leaderboard', array( 'type' => 'exam' ), 'exam' ),
			'ays_quiz_gleaderboard'                      => array( 'leaderboard', array( 'type' => 'site' ), '' ),
			'ays_quiz_cat_gleaderboard'                  => array( 'leaderboard', array( 'type' => 'category' ), 'exam_cat' ),
			'ays_user_leaderboard_position'              => array( 'rank', array( 'type' => 'exam' ), 'exam' ),
			'ays_user_gleaderboard_position'             => array( 'rank', array( 'type' => 'site' ), '' ),
			'ays_user_category_leaderboard_position'     => array( 'rank', array( 'type' => 'category' ), 'exam_cat' ),
			'ays_display_questions'                      => array( 'questions', array(), 'by' ),
			'ays_display_quizzes'                        => array( 'exams', array( 'layout' => 'list' ), '' ),
			'ays_quiz_cat'                               => array( 'exams', array( 'show' => 'category' ), 'exam_cat' ),
			'ays_quiz_most_popular'                      => array( 'exams', array( 'show' => 'popular' ), '' ),
			'ays_quiz_flash_card'                        => array( 'flashcards', array( 'mode' => 'basic' ), 'by' ),
			'ays_quiz_advanced_flashcards'               => array( 'flashcards', array( 'mode' => 'advanced' ), 'by' ),
			'ays_quiz_interval_chart'                    => array( 'intervals', array(), 'exam' ),
			'ays_quiz_points_count'                      => array( 'points', array(), 'exam' ),
			'ays_quiz_paid_quizzes'                      => array( 'paid', array(), '' ),
			'ays_quiz_display_all_quizzes_table'         => array( 'exams', array( 'layout' => 'table' ), '' ),
			'ays_quiz_display_all_quizzes_list'          => array( 'exams', array( 'layout' => 'list' ), '' ),
			'ays_quiz_display_quizzes_by_category_table' => array(
				'exams',
				array(
					'layout' => 'table',
					'show'   => 'category',
				),
				'exam_cat',
			),
			'ays_quiz_display_quizzes_by_category_list'  => array(
				'exams',
				array(
					'layout' => 'list',
					'show'   => 'category',
				),
				'exam_cat',
			),
			'ays_quiz_display_quizzes_with_image'        => array( 'exams', array( 'layout' => 'grid' ), 'by' ),
			'ays_quiz_chain'                             => array( 'chain', array(), '' ),
			'ays_quiz_popup'                             => array( 'popup', array(), '' ),
			'ays_generate_quiz'                          => array( 'generate', array(), 'by' ),
			'ays_quiz_frontend_requests'                 => array( 'request_form', array(), '' ),
			'ays_quiz_summary'                           => array( 'summary', array(), 'exam' ),
			'ays_question_summary'                       => array( 'question_summary', array(), 'question' ),
			'ays_quiz_advanced_user_dashboard'           => array( 'dashboard', array(), '' ),
			'ays_quiz_login_form'                        => array( 'login', array(), '' ),
			'ays_quiz_registration_form'                 => array( 'register', array(), '' ),
			'ays_user_bestscore'                         => array( 'best', array(), 'exam' ),
			'ays_user_history_quiz'                      => array( 'history', array(), 'exam' ),
			'ays_quiz_activity_per_day'                  => array( 'activity', array(), 'by' ),
			'ays_user_activity_per_day'                  => array( 'activity', array( 'user' => 'me' ), '' ),
			'ays_user_progress'                          => array( 'progress', array(), 'exam' ),
		);
		// ays_quiz_certificate_verification is left to the certificates package (WP4).
		// The numbers and facts of the extra shortcodes: one metric each.
		$kinds = array(
			'question_categories_title'       => 'question_cat',
			'question_categories_description' => 'question_cat',
			'category_title'                  => 'exam',
			'category_description'            => 'exam',
			'cat_title'                       => 'exam_cat',
			'cat_description'                 => 'exam_cat',
			'all_questions_count'             => '',
			'quizzes_count'                   => '',
			'categories_count'                => '',
			'question_categories_count'       => '',
			'user_first_name'                 => '',
			'user_last_name'                  => '',
			'user_nickname'                   => '',
			'user_display_name'               => '',
			'user_email'                      => '',
			'user_roles'                      => '',
			'user_website'                    => '',
			'user_all_passed_quizzes_count'   => '',
		);
		foreach ( Stats::QM_METRICS as $qm => $metric ) {
			$m[ 'ays_quiz_' . $qm ] = array( 'stat', array( 'metric' => $metric ), $kinds[ $qm ] ?? 'exam' );
		}
		return $m;
	}

	/** Every tag this plugin answers to. */
	public static function tags() {
		$tags = array_keys( self::OURS );
		if ( self::quiz_maker_on() ) {
			$tags = array_merge( $tags, array_keys( self::quiz_maker() ) );
		}
		return $tags;
	}

	/** Answer to the Quiz Maker names? */
	private static function quiz_maker_on() {
		/**
		 * Whether the Quiz Maker shortcode names are kept working (not while Quiz Maker runs).
		 *
		 * @param bool $on Answer.
		 */
		return (bool) apply_filters( 'yalla_exams_quiz_maker_shortcodes', ! defined( 'AYS_QUIZ_VERSION' ) && ! class_exists( 'Quiz_Maker' ) );
	}

	public static function register() {
		foreach ( self::OURS as $tag => $surface ) {
			add_shortcode(
				$tag,
				function ( $atts ) use ( $surface ) {
					return View::draw( $surface, is_array( $atts ) ? $atts : array() );
				}
			);
		}
		if ( ! self::quiz_maker_on() ) {
			return;
		}
		foreach ( self::quiz_maker() as $tag => $def ) {
			if ( shortcode_exists( $tag ) ) {
				continue;
			}
			add_shortcode(
				$tag,
				function ( $atts ) use ( $def ) {
					return View::draw( $def[0], self::from_quiz_maker( is_array( $atts ) ? $atts : array(), $def ) );
				}
			);
		}
	}

	/** Translates Quiz Maker attributes (and ids) to ours. */
	private static function from_quiz_maker( array $atts, array $def ) {
		$a    = array_merge( $atts, $def[1] );
		$kind = $def[2];
		$by   = isset( $atts['by'] ) ? (string) $atts['by'] : '';
		if ( 'by' === $kind ) {
			$is_cat  = in_array( $by, array( 'category', 'quiz_category' ), true );
			$kind    = $is_cat ? ( 'flashcards' === $def[0] || 'questions' === $def[0] || 'generate' === $def[0] ? 'question_cat' : 'exam_cat' ) : 'exam';
			$a['by'] = $is_cat ? 'category' : 'exam';
		}
		if ( isset( $a['id'] ) && '' !== $kind ) {
			$a['id'] = implode( ',', self::map_ids( (string) $a['id'], $kind ) );
		}
		if ( 'exams' === $def[0] ) {
			if ( isset( $atts['orderby'] ) ) {
				$o = strtolower( (string) $atts['orderby'] );
				if ( 'random' === $o ) {
					$a['orderby'] = 'random';
				} elseif ( 'recent' === $o ) {
					$a['show'] = 'recent';
				} else {
					$a['order'] = 'asc' === $o ? 'asc' : 'desc';
				}
			}
			if ( isset( $atts['display'] ) && 'random' === $atts['display'] ) {
				$a['orderby'] = 'random';
			}
			if ( ! empty( $a['id'] ) && ( 'exam_cat' === $kind || ( ! empty( $a['show'] ) && 'category' === $a['show'] ) ) ) {
				$a['category'] = $a['id'];
				unset( $a['id'] );
				$a['show'] = 'category';
			} elseif ( ! empty( $a['id'] ) ) {
				$a['ids'] = $a['id'];
				unset( $a['id'] );
			}
			foreach ( array(
				'show_search'           => 'search',
				'show_categories'       => 'filter',
				'pagination_quiz_count' => 'per_page',
			) as $from => $to ) {
				if ( isset( $atts[ $from ] ) ) {
					$a[ $to ] = $atts[ $from ];
				}
			}
		}
		if ( in_array( $def[0], array( 'my_results', 'all_results' ), true ) && isset( $a['id'] ) ) {
			$a[ 'exam' === $kind ? 'exam' : 'category' ] = $a['id'];
			unset( $a['id'] );
		}
		if ( 'questions' === $def[0] && isset( $atts['quiz_enable_question_answers'] ) ) {
			$a['answers'] = $atts['quiz_enable_question_answers'];
		}
		if ( 'questions' === $def[0] && isset( $atts['orderby'] ) ) {
			$a['order'] = strtolower( (string) $atts['orderby'] );
		}
		return $a;
	}

	/**
	 * Quiz Maker ids to ours, through the importer's map (option yalla_exams_qm_imported).
	 *
	 * @param string $csv  Ids.
	 * @param string $kind exam | exam_cat | question | question_cat.
	 * @return int[]
	 */
	public static function map_ids( $csv, $kind ) {
		$map = get_option( 'yalla_exams_qm_imported', array() );
		$map = is_array( $map ) && isset( $map[ $kind ] ) ? (array) $map[ $kind ] : array();
		$out = array();
		foreach ( preg_split( '/[\s,]+/', (string) $csv ) as $id ) {
			$id = (int) $id;
			if ( $id > 0 ) {
				$out[] = isset( $map[ $id ] ) ? (int) $map[ $id ] : $id;
			}
		}
		return $out;
	}
}
