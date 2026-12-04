<?php
/**
 * Exams: the yl_exam post type, its settings and its question list.
 *
 * The question list mixes fixed questions and random pools:
 * [ { "q": 12 }, { "pool": 4, "count": 10, "points": 1 } ].
 *
 * @package YallaExams
 */

namespace YallaExams\Models;

use YallaExams\Grading\Exam_Math;
use YallaExams\Player\Extras;
use YallaExams\Grading\Question_Types;
use YallaExams\Core\Lms;
use YallaExams\Core\Registry;
use YallaExams\Core\Sanitizer;
use YallaExams\Core\Settings;

defined( 'ABSPATH' ) || exit;

final class Exam {

	const TYPE      = 'yl_exam';
	const META      = '_yl_exam';
	const LIST_META = '_yl_exam_items';

	/** The post type (registered by Core\Post_Types). */
	public static function register_type() {
		\YallaExams\Core\Post_Types::register_exam();
	}

	/**
	 * Every setting of an exam with its default: the engine's core settings below,
	 * plus every setting in the registry (Core\Registry::exam_fields()).
	 */
	public static function defaults() {
		static $merged = null;
		if ( null === $merged || ! did_action( 'init' ) ) {
			$merged = array_merge( Registry::exam_defaults(), self::core_defaults() );
		}
		return $merged;
	}

	/** The core settings the engine reads, grouped as in the builder's tabs. */
	public static function core_defaults() {
		return array(
			// Settings.
			'time_limit'        => 0,          // Minutes, 0 = no limit.
			'time_mode'         => 'exam',     // exam | question.
			'question_time'     => 60,         // Seconds per question (time_mode = question).
			'when_time_ends'    => 'submit',   // submit | abandon.
			'shuffle_questions' => false,
			'shuffle_answers'   => false,
			'per_page'          => 1,          // 1 = one at a time, 0 = all on one page, N.
			'allow_back'        => true,
			'nav_map'           => true,       // Question map with answered / review markers.
			'mark_review'       => true,
			'show_hints'        => true,
			'show_points'       => true,
			'show_type'         => true,
			'instant_feedback'  => false,      // Show right / wrong after each answer.
			'finish_early'      => true,
			'clear_button'      => true,
			'require_all'       => false,      // Every question must be answered to finish.
			'full_screen'       => false,
			'max_violations'    => 0,          // Leaving the window: submit after N times (0 = off).
			'start_page'        => true,       // Intro screen with rules before starting.
			'starts_at'         => '',
			'ends_at'           => '',
			// Results.
			'pass_mark'         => 70,         // Percent.
			'negative'          => 0,          // Percent of a question's points lost when wrong.
			'show_score_as'     => 'percent',  // percent | points | both | hidden.
			'review'            => 'after',    // after | passed | never | closed (after the exam closes).
			'review_correct'    => true,       // Show the correct answers in the review.
			'show_explanations' => true,
			'pass_message'      => '',
			'fail_message'      => '',
			'intervals'         => array(),    // [ {min, max, message} ] by percent.
			'retake_button'     => true,
			'final_grade'       => '',         // '' = course setting; highest | average | first | last.
			'pass_required'     => true,       // Course progress counts the exam only when passed.
			// Limitations.
			'max_attempts'      => 0,          // 0 = unlimited.
			'only_if_failed'    => false,      // New attempts only below the pass mark.
			'logged_in_only'    => true,
			'roles'             => array(),
			'password'          => '',
			'max_takers'        => 0,
			// User data (guests).
			'ask_name'          => true,
			'ask_email'         => true,
			'ask_phone'         => false,
			// Email.
			'email_student'     => true,
			'email_only_passed' => false,
			'email_admin'       => false,
			// Content drip inside a course.
			'drip_days'         => 0,
			'drip_date'         => '',
			'drip_after'        => array(),
			// Styles (the exam page).
			'accent'            => '',         // Hex colour, '' = the site's brand colour.
			'theme'             => '',         // '' = site default | light | dark.
			'width'             => 'normal',   // narrow | normal | wide.
			'show_progress'     => true,       // Progress bar under the top bar.
			// Extras (Player\Extras).
			'feedback_time'     => 0,          // Seconds instant feedback stays before the next question (0 = wait).
			'rating'            => false,      // Ask for a 1–5 star rating at the end.
			'cert_on'           => false,      // Issue a certificate when passed.
			'cert_template'     => '',         // '' = site default template.
			'custom_fields'     => array(),    // Information form: [ { id, label, type, required, options } ].
			'access_codes'      => array(),    // [ { code, uses } ] (uses 0 = unlimited).
		);
	}

	/** What an admin saved as the starting point for new exams. */
	const DEFAULTS_OPTION = 'yalla_exams_exam_defaults';

	/** The same, saved by Yalla LMS before this plugin ran. */
	const LMS_DEFAULTS_OPTION = 'yalla_lms_exam_defaults';

	/** Settings for a new exam: the defaults, plus what an admin saved as the site's starting point. */
	public static function initial_settings( $in_course = false ) {
		$saved = get_option( self::DEFAULTS_OPTION, array() );
		$out   = self::defaults();
		// Settings › Exam integrity: the starting point for proctoring.
		$out['full_screen']    = (bool) Settings::enabled( 'require_full_screen' );
		$out['max_violations'] = max( 0, (int) Settings::get( 'tab_switch_violations_before_auto_submit', 0 ) );
		// Settings › New exams: the starting point of every other setting.
		foreach ( Settings::new_exam_defaults() as $k => $v ) {
			if ( array_key_exists( $k, $out ) ) {
				$out[ $k ] = $v;
			}
		}
		foreach ( is_array( $saved ) ? $saved : array() as $k => $v ) {
			if ( array_key_exists( $k, $out ) && ! in_array( $k, array( 'starts_at', 'ends_at', 'drip_date', 'drip_after', 'password', 'access_codes' ), true ) ) {
				$out[ $k ] = $v;
			}
		}
		// Yalla LMS › Settings › Course › Quiz: the starting point for exams made inside a course.
		if ( $in_course && Lms::active() ) {
			$out['when_time_ends'] = 'Auto Abandon' === (string) Lms::setting( 'course.when_time_expires', 'Auto Submit' ) ? 'abandon' : 'submit';
			$out['feedback_time']  = max( 0, min( 60, (int) Lms::setting( 'course.correct_answer_display_time', 2 ) ) );
			$out['allow_back']     = (bool) Lms::setting( 'course.show_quiz_previous_button', true );
		}
		/**
		 * Settings of a new exam.
		 *
		 * @param array $out       Settings.
		 * @param bool  $in_course Made inside a course.
		 */
		return apply_filters( 'yalla_exams_initial_settings', $out, $in_course );
	}

	/** An exam's settings: every default, with what was saved over it. Same as Settings::exam(). */
	public static function settings( $exam_id ) {
		$saved = get_post_meta( $exam_id, self::META, true );
		return array_merge( self::defaults(), is_array( $saved ) ? $saved : array() );
	}

	/** @return array|\WP_Error */
	public static function save_settings( $exam_id, array $in ) {
		$s    = self::settings( $exam_id );
		$def  = self::core_defaults();
		$reg  = Registry::exam_fields();
		$errs = array();
		foreach ( $in as $k => $v ) {
			if ( ! array_key_exists( $k, $def ) ) {
				// A setting from the registry: its own sanitizer.
				if ( isset( $reg[ $k ] ) ) {
					$clean = Sanitizer::field( $reg[ $k ], $v );
					if ( is_wp_error( $clean ) ) {
						$errs[] = $clean;
					} else {
						$s[ $k ] = $clean;
					}
				}
				continue;
			}
			$d = $def[ $k ];
			if ( is_bool( $d ) ) {
				$s[ $k ] = (bool) $v;
			} elseif ( is_int( $d ) ) {
				$s[ $k ] = max( 0, (int) $v );
			} elseif ( is_array( $d ) ) {
				$s[ $k ] = (array) $v;
			} else {
				$s[ $k ] = sanitize_text_field( (string) $v );
			}
		}
		$s['pass_mark']      = max( 0, min( 100, (int) $s['pass_mark'] ) );
		$s['negative']       = max( 0, min( 100, (int) $s['negative'] ) );
		$s['time_mode']      = in_array( $s['time_mode'], array( 'exam', 'question' ), true ) ? $s['time_mode'] : 'exam';
		$s['when_time_ends'] = 'abandon' === $s['when_time_ends'] ? 'abandon' : 'submit';
		$s['show_score_as']  = in_array( $s['show_score_as'], array( 'percent', 'points', 'both', 'hidden' ), true ) ? $s['show_score_as'] : 'percent';
		$s['review']         = in_array( $s['review'], array( 'after', 'passed', 'never', 'closed' ), true ) ? $s['review'] : 'after';
		$s['final_grade']    = in_array( $s['final_grade'], array( '', 'highest', 'average', 'first', 'last' ), true ) ? $s['final_grade'] : '';
		// Plain text, edited in plain boxes in the builder; the result page adds the paragraphs.
		$s['pass_message'] = sanitize_textarea_field( (string) ( $in['pass_message'] ?? $s['pass_message'] ) );
		$s['fail_message'] = sanitize_textarea_field( (string) ( $in['fail_message'] ?? $s['fail_message'] ) );
		$s['roles']        = array_values( array_filter( array_map( 'sanitize_key', $s['roles'] ) ) );
		$s['drip_after']   = array_values( array_filter( array_map( 'sanitize_text_field', $s['drip_after'] ) ) );
		$s['accent']       = (string) sanitize_hex_color( (string) $s['accent'] );
		$s['theme']        = in_array( $s['theme'], array( 'light', 'dark' ), true ) ? $s['theme'] : '';
		$s['width']        = in_array( $s['width'], array( 'narrow', 'normal', 'wide' ), true ) ? $s['width'] : 'normal';
		$s['per_page']     = min( 200, (int) $s['per_page'] );
		foreach ( array( 'starts_at', 'ends_at', 'drip_date' ) as $k ) {
			$t       = strtotime( str_replace( 'T', ' ', (string) $s[ $k ] ) );
			$s[ $k ] = $s[ $k ] && $t ? gmdate( 'Y-m-d H:i', $t ) : '';
		}
		if ( $s['starts_at'] && $s['ends_at'] && strtotime( $s['ends_at'] ) <= strtotime( $s['starts_at'] ) ) {
			return new \WP_Error( 'ends_at', __( 'The exam has to close after it opens.', 'yalla-exams' ), array( 'field' => 'ends_at' ) );
		}
		$iv = array();
		foreach ( (array) $s['intervals'] as $n => $i ) {
			if ( is_array( $i ) && isset( $i['min'], $i['max'] ) ) {
				$kw = Exam_Math::keyword( $i['keyword'] ?? '' );
				if ( '' === $kw && (int) $i['min'] > (int) $i['max'] ) {
					/* translators: %d: row number */
					return new \WP_Error( 'intervals', sprintf( __( 'In result message %d, “from” has to be lower than “to”.', 'yalla-exams' ), (int) $n + 1 ), array( 'field' => 'intervals' ) );
				}
				$iv[] = array(
					'min'     => max( 0, min( 100, (int) $i['min'] ) ),
					'max'     => max( 0, min( 100, (int) $i['max'] ) ),
					'message' => sanitize_textarea_field( (string) ( $i['message'] ?? '' ) ),
					'keyword' => $kw,
				);
			}
		}
		$s['intervals']     = $iv;
		$s['feedback_time'] = min( 60, (int) $s['feedback_time'] );
		$s['cert_template'] = sanitize_key( (string) $s['cert_template'] );
		$s['custom_fields'] = Extras::clean_field_defs( $s['custom_fields'] );
		$s['access_codes']  = Extras::clean_codes( $s['access_codes'] );
		if ( $errs ) {
			return $errs[0];
		}
		/**
		 * Settings about to be saved on an exam (a package may check its own).
		 *
		 * @param array $s       Settings.
		 * @param int   $exam_id Exam.
		 * @param array $in      What was sent.
		 */
		$s = apply_filters( 'yalla_exams_save_settings', $s, (int) $exam_id, $in );
		if ( is_wp_error( $s ) ) {
			return $s;
		}
		update_post_meta( $exam_id, self::META, $s );
		Settings::flush( $exam_id );
		return $s;
	}

	/* --------------------------------------------------------- question list */

	public static function items( $exam_id ) {
		$l = get_post_meta( $exam_id, self::LIST_META, true );
		return is_array( $l ) ? $l : array();
	}

	public static function save_items( $exam_id, array $items ) {
		$out = array();
		foreach ( $items as $it ) {
			if ( ! empty( $it['q'] ) ) {
				$out[] = array( 'q' => (int) $it['q'] );
			} elseif ( isset( $it['pool'] ) ) {
				$out[] = array(
					'pool'   => (int) $it['pool'],
					'count'  => max( 1, (int) ( $it['count'] ?? 1 ) ),
					'points' => isset( $it['points'] ) && '' !== $it['points'] ? max( 0, (float) $it['points'] ) : null,
				);
			}
		}
		update_post_meta( $exam_id, self::LIST_META, $out );
		return $out;
	}

	/** Totals for the builder header: questions served and points available. */
	public static function totals( $exam_id ) {
		$items = self::items( $exam_id );
		$ids   = array();
		foreach ( $items as $it ) {
			if ( ! empty( $it['q'] ) ) {
				$ids[] = $it['q'];
			}
		}
		$qs     = Question::many( $ids );
		$count  = 0;
		$points = 0.0;
		foreach ( $items as $it ) {
			if ( ! empty( $it['q'] ) && isset( $qs[ $it['q'] ] ) ) {
				$q = $qs[ $it['q'] ];
				if ( 'info' !== $q['type'] ) {
					++$count;
				}
				$points += Question_Types::scored( $q ) ? $q['points'] : 0;
			} elseif ( isset( $it['pool'] ) ) {
				$count  += $it['count'];
				$points += $it['count'] * ( null !== $it['points'] ? $it['points'] : 1 );
			}
		}
		return array(
			'questions' => $count,
			'points'    => round( $points, 2 ),
		);
	}

	/**
	 * Draws the questions for a new attempt: fixed questions, pools filled at
	 * random, optional shuffling, and the answer order for each question.
	 *
	 * @return array [ { id, order, points? } ]
	 */
	public static function draw( $exam_id ) {
		$s     = self::settings( $exam_id );
		$items = self::items( $exam_id );
		$fixed = array();
		foreach ( $items as $it ) {
			if ( ! empty( $it['q'] ) ) {
				$fixed[] = (int) $it['q'];
			}
		}
		$out  = array();
		$used = $fixed;
		foreach ( $items as $it ) {
			if ( ! empty( $it['q'] ) ) {
				$out[] = array( 'id' => (int) $it['q'] );
			} elseif ( isset( $it['pool'] ) ) {
				foreach ( Question::random_from( $it['pool'], $it['count'], $used ) as $qid ) {
					$used[] = $qid;
					$row    = array( 'id' => $qid );
					if ( null !== $it['points'] ) {
						$row['points'] = (float) $it['points'];
					}
					$out[] = $row;
				}
			}
		}
		$qs  = Question::many( wp_list_pluck( $out, 'id' ) );
		$out = array_values(
			array_filter(
				$out,
				function ( $r ) use ( $qs ) {
					return isset( $qs[ $r['id'] ] ) && 'publish' === $qs[ $r['id'] ]['status'];
				}
			)
		);
		if ( $s['shuffle_questions'] ) {
			shuffle( $out );
		}
		foreach ( $out as &$r ) {
			$q   = $qs[ $r['id'] ];
			$ids = wp_list_pluck( $q['answers'], 'id' );
			if ( $ids && ( $s['shuffle_answers'] || ! empty( $q['settings']['shuffle'] ) ) && in_array( $q['type'], array( 'single', 'multiple', 'dropdown' ), true ) ) {
				shuffle( $ids );
			}
			$r['order'] = implode( ',', $ids );
		}
		unset( $r );
		return $out;
	}

	/** Is the exam open right now (schedule)? true or WP_Error. */
	public static function open( $exam_id ) {
		$s   = self::settings( $exam_id );
		$now = current_time( 'timestamp' ); // phpcs:ignore WordPress.DateTime.CurrentTimeTimestamp.Requested -- site-time settings.
		$fmt = get_option( 'date_format' ) . ' · ' . get_option( 'time_format' );
		$off = (int) ( get_option( 'gmt_offset' ) * HOUR_IN_SECONDS );
		if ( $s['starts_at'] && strtotime( $s['starts_at'] ) > $now ) {
			/* translators: %s: date */
			return new \WP_Error( 'not_open', sprintf( __( 'This exam opens on %s.', 'yalla-exams' ), wp_date( $fmt, strtotime( $s['starts_at'] ) - $off ) ), array( 'at' => strtotime( $s['starts_at'] ) - $off ) );
		}
		if ( $s['ends_at'] && strtotime( $s['ends_at'] ) < $now ) {
			return new \WP_Error( 'closed', __( 'This exam has closed.', 'yalla-exams' ) );
		}
		return true;
	}

	/** Proctored: full screen, or leaving the window is counted. */
	public static function proctored( $exam_id ) {
		$s = self::settings( $exam_id );
		return (bool) $s['full_screen'] || (int) $s['max_violations'] > 0;
	}

	public static function is_closed( $exam_id ) {
		$s = self::settings( $exam_id );
		return $s['ends_at'] && strtotime( $s['ends_at'] ) < current_time( 'timestamp' ); // phpcs:ignore WordPress.DateTime.CurrentTimeTimestamp.Requested
	}
}
