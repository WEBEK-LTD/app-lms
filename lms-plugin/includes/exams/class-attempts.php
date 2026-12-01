<?php
/**
 * Exam attempts: start, autosave, time limits, violations, grading,
 * manual review and the final grade per course.
 *
 * Responses are stored as { qid: { v, flag, note, score, max, correct, pending, manual } }.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Exams;

use WP_Error;
use YallaLMS\Core\Installer;
use YallaLMS\Courses\Enrolments;
use YallaLMS\Courses\Curriculum;
use YallaLMS\Courses\Learning;

defined( 'ABSPATH' ) || exit;

final class Attempts {

	const OPEN = array( 'in_progress' );

	private static function t() {
		return Installer::table( 'attempts' );
	}

	private static function hydrate( $r ) {
		if ( ! $r ) {
			return null;
		}
		foreach ( array( 'id', 'exam_id', 'course_id', 'user_id', 'attempt', 'pending', 'violations', 'time_spent' ) as $k ) {
			$r[ $k ] = (int) $r[ $k ];
		}
		$r['rating']    = isset( $r['rating'] ) && null !== $r['rating'] ? (int) $r['rating'] : null;
		$q              = json_decode( (string) $r['questions'], true );
		$a              = json_decode( (string) $r['responses'], true );
		$g              = json_decode( (string) $r['guest'], true );
		$r['questions'] = is_array( $q ) ? $q : array();
		$r['responses'] = is_array( $a ) ? $a : array();
		$r['guest']     = is_array( $g ) ? $g : array();
		return $r;
	}

	public static function get( $id ) {
		global $wpdb;
		return self::hydrate( $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::t() . ' WHERE id = %d', $id ), ARRAY_A ) ); // phpcs:ignore WordPress.DB
	}

	public static function by_token( $token ) {
		global $wpdb;
		if ( ! preg_match( '/^[a-zA-Z0-9]{32}$/', (string) $token ) ) {
			return null;
		}
		return self::hydrate( $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::t() . ' WHERE token = %s', $token ), ARRAY_A ) ); // phpcs:ignore WordPress.DB
	}

	/** Attempts by a user on an exam, newest first. */
	public static function of( $user_id, $exam_id ) {
		global $wpdb;
		return array_map( array( __CLASS__, 'hydrate' ), (array) $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . self::t() . ' WHERE user_id = %d AND exam_id = %d ORDER BY id DESC', $user_id, $exam_id ), ARRAY_A ) ); // phpcs:ignore WordPress.DB
	}

	public static function open_attempt( $user_id, $exam_id ) {
		foreach ( self::of( $user_id, $exam_id ) as $a ) {
			if ( 'in_progress' === $a['status'] ) {
				return self::expire_if_needed( $a );
			}
		}
		return null;
	}

	/* --------------------------------------------------------------- access */

	/**
	 * Can this user start an attempt now?
	 *
	 * @return true|WP_Error
	 */
	public static function can_start( $user_id, $exam_id, $course_id = 0, $password = null ) {
		if ( Exam::TYPE !== get_post_type( $exam_id ) || ( 'publish' !== get_post_status( $exam_id ) && ! user_can( $user_id, 'edit_post', $exam_id ) ) ) {
			return new WP_Error( 'not_found', __( 'This exam isn’t available.', 'yalla-lms' ) );
		}
		$s = Exam::settings( $exam_id );
		if ( $s['logged_in_only'] && ! $user_id ) {
			return new WP_Error( 'sign_in', __( 'Sign in to take this exam.', 'yalla-lms' ) );
		}
		if ( $course_id ) {
			$ok = Learning::can_open( $user_id, $course_id, 'exam', $exam_id );
			if ( is_wp_error( $ok ) ) {
				return $ok;
			}
		}
		$open = Exam::open( $exam_id );
		if ( is_wp_error( $open ) ) {
			return $open;
		}
		if ( $s['roles'] && $user_id ) {
			$u = get_userdata( $user_id );
			if ( ! array_intersect( $s['roles'], (array) $u->roles ) && ! user_can( $user_id, 'manage_yalla_lms' ) ) {
				return new WP_Error( 'role', __( 'This exam isn’t open to your account.', 'yalla-lms' ) );
			}
		}
		if ( $user_id ) {
			$done = array_values(
				array_filter(
					self::of( $user_id, $exam_id ),
					function ( $a ) {
						return 'in_progress' !== $a['status'];
					}
				)
			);
			if ( $s['max_attempts'] && count( $done ) >= $s['max_attempts'] ) {
				return new WP_Error( 'no_attempts', __( 'You’ve used every attempt for this exam.', 'yalla-lms' ) );
			}
			if ( $s['only_if_failed'] ) {
				foreach ( $done as $a ) {
					if ( (int) $a['passed'] ) {
						return new WP_Error( 'passed', __( 'You already passed this exam.', 'yalla-lms' ) );
					}
				}
			}
		}
		if ( $s['max_takers'] ) {
			global $wpdb;
			$n = (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(DISTINCT user_id) FROM ' . self::t() . ' WHERE exam_id = %d', $exam_id ) ); // phpcs:ignore WordPress.DB
			if ( $n >= $s['max_takers'] && ! ( $user_id && self::of( $user_id, $exam_id ) ) ) {
				return new WP_Error( 'full', __( 'This exam has reached its number of takers.', 'yalla-lms' ) );
			}
		}
		// The exam password or one of its access codes (Exam_Extras).
		if ( null !== $password && Exam_Extras::locked( $exam_id ) ) {
			$acc = Exam_Extras::access( $exam_id, (string) $password, $user_id ? (string) $user_id : '' );
			if ( is_wp_error( $acc ) ) {
				return $acc;
			}
		}
		return true;
	}

	/** @return array|WP_Error */
	public static function start( $user_id, $exam_id, $course_id = 0, $password = '', array $guest = array(), $fields = null ) {
		global $wpdb;
		$open = $user_id ? self::open_attempt( $user_id, $exam_id ) : null;
		if ( $open && 'in_progress' === $open['status'] ) {
			return $open; // Resume.
		}
		$ok = self::can_start( $user_id, $exam_id, $course_id, $password );
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$s      = Exam::settings( $exam_id );
		$who    = $user_id ? (string) $user_id : strtolower( (string) ( $guest['email'] ?? '' ) );
		$access = Exam_Extras::access( $exam_id, (string) $password, $who );
		if ( is_wp_error( $access ) ) {
			return $access;
		}
		// The exam's own information-form fields.
		$values = null === $fields ? array() : Exam_Extras::field_values( $exam_id, $fields );
		if ( is_wp_error( $values ) ) {
			return $values;
		}
		$questions = Exam::draw( $exam_id );
		if ( ! $questions ) {
			return new WP_Error( 'empty', __( 'This exam has no questions yet.', 'yalla-lms' ) );
		}
		$now      = time();
		$deadline = null;
		if ( 'exam' === $s['time_mode'] && $s['time_limit'] ) {
			$deadline = $now + $s['time_limit'] * MINUTE_IN_SECONDS;
		} elseif ( 'question' === $s['time_mode'] && $s['question_time'] ) {
			$deadline = $now + $s['question_time'] * count( $questions );
		}
		// An exam with an end date never runs past it.
		if ( $s['ends_at'] ) {
			$end      = strtotime( $s['ends_at'] ) - (int) ( get_option( 'gmt_offset' ) * HOUR_IN_SECONDS );
			$deadline = $deadline ? min( $deadline, $end ) : $end;
		}
		$n = $user_id ? count( self::of( $user_id, $exam_id ) ) + 1 : 1;
		$wpdb->insert( // phpcs:ignore WordPress.DB
			self::t(),
			array(
				'exam_id'     => $exam_id,
				'course_id'   => (int) $course_id,
				'user_id'     => (int) $user_id,
				'token'       => wp_generate_password( 32, false, false ),
				'attempt'     => $n,
				'status'      => 'in_progress',
				'questions'   => wp_json_encode( $questions ),
				'responses'   => wp_json_encode( new \stdClass() ),
				'guest'       => $guest ? wp_json_encode( $guest ) : null,
				'ip'          => yalla_lms()->settings()->enabled( 'exams.do_not_store_ip_addresses' ) ? '' : \YallaLMS\Protection\Watermark::ip(),
				'code'        => Exam_Extras::new_code(),
				'extra'       => wp_json_encode(
					array(
						'fields' => (object) $values,
						'access' => (object) $access,
					)
				),
				'last_seen'   => gmdate( 'Y-m-d H:i:s', $now ),
				'started_at'  => gmdate( 'Y-m-d H:i:s', $now ),
				'deadline_at' => $deadline ? gmdate( 'Y-m-d H:i:s', $deadline ) : null,
			)
		);
		$a = self::get( (int) $wpdb->insert_id );
		if ( isset( $access['code'] ) ) {
			Exam_Extras::use_code( $exam_id, $access['code'], '' !== $who ? $who : 'attempt-' . $a['id'] );
		}
		if ( $course_id && $user_id ) {
			Enrolments::touch( $user_id, $course_id, 'exam', $exam_id );
		}
		do_action( 'yalla_lms_exam_started', $a );
		return $a;
	}

	/** Seconds left, or null when untimed. */
	public static function seconds_left( array $a ) {
		return $a['deadline_at'] ? max( 0, strtotime( $a['deadline_at'] . ' UTC' ) - time() ) : null;
	}

	/** Settings › Exams › Grace period after time ends, in seconds. */
	public static function grace() {
		return max( 0, min( 600, (int) yalla_lms()->settings()->get( 'exams.grace_period_after_time_ends', 15 ) ) );
	}

	/** Submits (or abandons) an attempt whose time ran out, after the grace period for answers in transit. */
	public static function expire_if_needed( array $a ) {
		if ( 'in_progress' === $a['status'] && Exam_Math::expired( $a['deadline_at'] ? strtotime( $a['deadline_at'] . ' UTC' ) : null, time(), self::grace() ) ) {
			$s = Exam::settings( $a['exam_id'] );
			return 'abandon' === $s['when_time_ends'] ? Exam_Extras::lighten( self::abandon( $a, 'expired' ) ) : self::finish( $a, 'timeout' );
		}
		// Settings › Exams › Store unfinished attempts off: an idle attempt is discarded, but still counts.
		if ( Exam_Extras::is_idle( $a ) ) {
			return Exam_Extras::lighten( self::abandon( $a, 'abandoned' ) );
		}
		return $a;
	}

	/* ----------------------------------------------------------- answering */

	/**
	 * Saves answers (autosave). Only questions served in this attempt.
	 *
	 * @param array $answers qid => { v, flag, note }.
	 * @return array|WP_Error
	 */
	public static function save( array $a, array $answers ) {
		global $wpdb;
		$a = self::expire_if_needed( $a );
		if ( 'in_progress' !== $a['status'] ) {
			return new WP_Error( 'closed', __( 'This attempt has ended.', 'yalla-lms' ) );
		}
		$served = array();
		foreach ( $a['questions'] as $r ) {
			$served[ (int) $r['id'] ] = true;
		}
		$qs = Questions::many( array_keys( $served ) );
		foreach ( $answers as $qid => $in ) {
			$qid = (int) $qid;
			if ( ! isset( $served[ $qid ], $qs[ $qid ] ) || ! is_array( $in ) ) {
				continue;
			}
			$cur = isset( $a['responses'][ $qid ] ) ? $a['responses'][ $qid ] : array();
			if ( array_key_exists( 'v', $in ) ) {
				$cur['v'] = null === $in['v'] ? null : Question_Types::clean_response( $qs[ $qid ], $in['v'] );
			}
			if ( isset( $in['flag'] ) ) {
				$cur['flag'] = (bool) $in['flag'];
			}
			if ( isset( $in['note'] ) ) {
				$cur['note'] = mb_substr( sanitize_textarea_field( (string) $in['note'] ), 0, 2000 );
			}
			$a['responses'][ $qid ] = $cur;
		}
		$wpdb->update( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			self::t(),
			array(
				'responses' => wp_json_encode( (object) $a['responses'] ),
				'last_seen' => gmdate( 'Y-m-d H:i:s' ),
			),
			array( 'id' => $a['id'] )
		);
		return $a;
	}

	/** Instant feedback for one answer (when the exam allows it). */
	public static function check( array $a, $qid ) {
		$s = Exam::settings( $a['exam_id'] );
		if ( ! $s['instant_feedback'] ) {
			return new WP_Error( 'off', __( 'Answers are shown at the end.', 'yalla-lms' ) );
		}
		$q = Questions::get( (int) $qid );
		$v = $a['responses'][ (int) $qid ]['v'] ?? null;
		if ( ! $q ) {
			return new WP_Error( 'not_found', __( 'Question not found.', 'yalla-lms' ) );
		}
		$g = Question_Types::grade( $q, $v, $s );
		return array(
			'correct'     => $g['correct'],
			'pending'     => $g['pending'],
			'message'     => $g['correct'] ? $q['settings']['right_msg'] : $q['settings']['wrong_msg'],
			'answer'      => $s['review_correct'] ? Question_Types::correct_text( $q ) : '',
			'explanation' => $s['show_explanations'] ? $q['settings']['explanation'] : '',
		);
	}

	/** Leaving the exam window. Submits when the exam's limit is reached. */
	public static function violation( array $a ) {
		global $wpdb;
		$s = Exam::settings( $a['exam_id'] );
		++$a['violations'];
		$wpdb->update( self::t(), array( 'violations' => $a['violations'] ), array( 'id' => $a['id'] ) ); // phpcs:ignore WordPress.DB
		if ( $s['max_violations'] && $a['violations'] >= $s['max_violations'] ) {
			return self::finish( $a, 'violations' );
		}
		return $a;
	}

	/* ------------------------------------------------------------- grading */

	public static function abandon( array $a, $status = 'abandoned' ) {
		global $wpdb;
		$wpdb->update( // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- the plugin's own attempts table.
			self::t(),
			array(
				'status'      => $status,
				'finished_at' => gmdate( 'Y-m-d H:i:s' ),
				'time_spent'  => time() - strtotime( $a['started_at'] . ' UTC' ),
				'passed'      => 0,
				'score'       => 0,
				'percent'     => 0,
			),
			array( 'id' => $a['id'] )
		); // phpcs:ignore WordPress.DB
		return self::get( $a['id'] );
	}

	/**
	 * Grades and closes the attempt.
	 *
	 * @param string $why submit | timeout | violations.
	 * @return array|WP_Error
	 */
	public static function finish( array $a, $why = 'submit' ) {
		global $wpdb;
		if ( 'in_progress' !== $a['status'] ) {
			return $a;
		}
		$s  = Exam::settings( $a['exam_id'] );
		$qs = Questions::many( wp_list_pluck( $a['questions'], 'id' ) );
		if ( 'submit' === $why && $s['require_all'] ) {
			foreach ( $a['questions'] as $r ) {
				$q = $qs[ $r['id'] ] ?? null;
				if ( $q && 'info' !== $q['type'] && ! Question_Types::answered( $q, $a['responses'][ $r['id'] ]['v'] ?? null ) ) {
					return new WP_Error( 'unanswered', __( 'Answer every question before you finish.', 'yalla-lms' ) );
				}
			}
		}
		foreach ( $a['questions'] as $r ) {
			$q = $qs[ $r['id'] ] ?? null;
			if ( ! $q ) {
				continue;
			}
			if ( 'submit' === $why && ! empty( $q['settings']['required'] ) && ! Question_Types::answered( $q, $a['responses'][ $r['id'] ]['v'] ?? null ) ) {
				return new WP_Error( 'required', __( 'Some required questions aren’t answered yet.', 'yalla-lms' ), array( 'question' => $r['id'] ) );
			}
		}
		$a           = self::score( $a, $qs, $s );
		$a['status'] = $a['pending'] ? 'pending' : 'graded';
		$wpdb->update( // phpcs:ignore WordPress.DB
			self::t(),
			array(
				'status'      => $a['status'],
				'responses'   => wp_json_encode( (object) $a['responses'] ),
				'score'       => $a['score'],
				'max_score'   => $a['max_score'],
				'percent'     => $a['percent'],
				'passed'      => $a['passed'],
				'pending'     => $a['pending'],
				'finished_at' => gmdate( 'Y-m-d H:i:s' ),
				'time_spent'  => max( 0, time() - strtotime( $a['started_at'] . ' UTC' ) ),
				'note'        => 'submit' !== $why ? $why : null,
			),
			array( 'id' => $a['id'] )
		);
		$a = self::get( $a['id'] );
		self::after_result( $a );
		/**
		 * Fires when an attempt is submitted (graded or waiting for manual review).
		 *
		 * @param array  $a   Attempt.
		 * @param string $why submit | timeout | violations.
		 */
		do_action( 'yalla_lms_exam_submitted', $a, $why );
		return $a;
	}

	/** Recomputes the score from per-question grades (keeps manual grades). */
	private static function score( array $a, array $qs, array $s ) {
		$score   = 0.0;
		$max     = 0.0;
		$pending = 0;
		$points  = array();
		foreach ( $a['questions'] as $r ) {
			$points[ (int) $r['id'] ] = isset( $r['points'] ) ? (float) $r['points'] : null;
		}
		foreach ( $a['questions'] as $r ) {
			$qid = (int) $r['id'];
			if ( ! isset( $qs[ $qid ] ) ) {
				continue;
			}
			$q = $qs[ $qid ];
			if ( null !== $points[ $qid ] ) {
				$q['points'] = $points[ $qid ];
			}
			$resp = isset( $a['responses'][ $qid ] ) ? $a['responses'][ $qid ] : array();
			if ( ! empty( $resp['manual'] ) ) {
				$g = array(
					'score'   => (float) $resp['score'],
					'max'     => (float) $q['points'],
					'correct' => (float) $resp['score'] >= (float) $q['points'],
					'pending' => false,
				);
			} else {
				$g = Question_Types::grade( $q, $resp['v'] ?? null, $s );
			}
			$resp['score']          = $g['score'];
			$resp['max']            = $g['max'];
			$resp['correct']        = $g['correct'];
			$resp['pending']        = $g['pending'];
			$a['responses'][ $qid ] = $resp;
			$score                 += $g['score'];
			$max                   += $g['max'];
			$pending               += $g['pending'] ? 1 : 0;
		}
		$score          = max( 0, round( $score, 2 ) );
		$a['score']     = $score;
		$a['max_score'] = round( $max, 2 );
		$a['percent']   = $max > 0 ? round( $score * 100 / $max, 2 ) : 0;
		$a['passed']    = $pending ? null : ( $a['percent'] >= (float) $s['pass_mark'] ? 1 : 0 );
		$a['pending']   = $pending;
		return $a;
	}

	/**
	 * Manual grading of the questions waiting for review.
	 *
	 * @param array $grades qid => { score, feedback }.
	 * @return array|WP_Error
	 */
	public static function grade_manually( array $a, array $grades, $note = '' ) {
		global $wpdb;
		if ( ! in_array( $a['status'], array( 'pending', 'graded' ), true ) ) {
			return new WP_Error( 'status', __( 'This attempt can’t be graded yet.', 'yalla-lms' ) );
		}
		$qs = Questions::many( wp_list_pluck( $a['questions'], 'id' ) );
		foreach ( $grades as $qid => $g ) {
			$qid = (int) $qid;
			if ( ! isset( $qs[ $qid ] ) || ! is_array( $g ) || ! isset( $g['score'] ) || '' === $g['score'] ) {
				continue;
			}
			$max = (float) ( $a['responses'][ $qid ]['max'] ?? $qs[ $qid ]['points'] );
			$sc  = (float) $g['score'];
			if ( $sc < 0 || $sc > $max ) {
				/* translators: %s: max points */
				return new WP_Error( 'points', sprintf( __( 'Points have to be between 0 and %s.', 'yalla-lms' ), $max + 0 ) );
			}
			$a['responses'][ $qid ]['manual']   = true;
			$a['responses'][ $qid ]['score']    = $sc;
			$a['responses'][ $qid ]['feedback'] = sanitize_textarea_field( (string) ( $g['feedback'] ?? '' ) );
		}
		$a           = self::score( $a, $qs, Exam::settings( $a['exam_id'] ) );
		$a['status'] = $a['pending'] ? 'pending' : 'graded';
		$was_pending = 'pending' === self::get( $a['id'] )['status'];
		$wpdb->update( // phpcs:ignore WordPress.DB
			self::t(),
			array(
				'status'    => $a['status'],
				'responses' => wp_json_encode( (object) $a['responses'] ),
				'score'     => $a['score'],
				'max_score' => $a['max_score'],
				'percent'   => $a['percent'],
				'passed'    => $a['passed'],
				'pending'   => $a['pending'],
				'note'      => '' !== $note ? sanitize_textarea_field( $note ) : $a['note'],
			),
			array( 'id' => $a['id'] )
		);
		$a = self::get( $a['id'] );
		if ( $was_pending && 'graded' === $a['status'] ) {
			$a['graded_by_hand'] = true;
			self::after_result( $a );
		}
		do_action( 'yalla_lms_exam_graded', $a );
		return $a;
	}

	/** Course progress and emails once an attempt has a final result. */
	private static function after_result( array $a ) {
		if ( 'graded' !== $a['status'] ) {
			return;
		}
		$s = Exam::settings( $a['exam_id'] );
		if ( $a['course_id'] && $a['user_id'] && ( (int) $a['passed'] || ! $s['pass_required'] ) ) {
			Enrolments::complete_item( $a['user_id'], $a['course_id'], 'exam', $a['exam_id'] );
		}
		/**
		 * Fires when an attempt has its final result (graded automatically or by hand),
		 * before the emails. Notifications (WhatsApp first) listen here.
		 *
		 * @param array $a Attempt.
		 */
		do_action( 'yalla_lms_exam_result', $a );
		// The student's email in their own language, also when an instructor grades by hand.
		\YallaLMS\Core\Notifier::learner_locale( array( $a ), 'user_id' );
		$u   = $a['user_id'] ? get_userdata( $a['user_id'] ) : null;
		$to  = $u ? $u->user_email : ( $a['guest']['email'] ?? '' );
		$key = ! empty( $a['graded_by_hand'] ) ? 'student_emails_exam_graded_manual_review' : 'student_emails_quiz_or_exam_completed';
		if ( $s['email_student'] && is_email( $to ) && ( ! $s['email_only_passed'] || (int) $a['passed'] ) && \YallaLMS\Core\Emails::on( $key, (int) $a['user_id'] ) ) {
			\YallaLMS\Core\Mailer::send(
				$to,
				/* translators: %s: exam */
				sprintf( __( 'Your result: %s', 'yalla-lms' ), get_the_title( $a['exam_id'] ) ),
				/* translators: 1: exam 2: percent 3: result 4: link */
				sprintf( __( "You finished “%1\$s”.\n\nScore: %2\$s%%. %3\$s\n\nSee your answers: %4\$s", 'yalla-lms' ), get_the_title( $a['exam_id'] ), $a['percent'] + 0, (int) $a['passed'] ? __( 'You passed.', 'yalla-lms' ) : __( 'You didn’t pass this time.', 'yalla-lms' ), Exams::result_url( $a ) )
			);
		}
		\YallaLMS\Core\Notifier::restore_locale();
		if ( $s['email_admin'] ) {
			// In the admin's language, not the student's.
			\YallaLMS\Core\Emails::as_recipient(
				get_option( 'admin_email' ),
				function () use ( $a, $u ) {
					return \YallaLMS\Core\Mailer::send( get_option( 'admin_email' ), sprintf( /* translators: 1: student 2: exam */ __( '%1$s finished %2$s', 'yalla-lms' ), $u ? $u->display_name : ( $a['guest']['name'] ?? __( 'A guest', 'yalla-lms' ) ), get_the_title( $a['exam_id'] ) ), sprintf( /* translators: 1: percent 2: link */ __( "Score: %1\$s%%\n%2\$s", 'yalla-lms' ), $a['percent'] + 0, admin_url( 'admin.php?page=yalla&view=results&attempt=' . $a['id'] ) ) );
				}
			);
		}
	}

	/**
	 * Final grade for a student on an exam inside a course, per the course
	 * setting (highest, average, first, last).
	 *
	 * @return float|null Percent, or null with no graded attempt.
	 */
	public static function final_grade( $user_id, $exam_id ) {
		$graded = array_values(
			array_filter(
				self::of( $user_id, $exam_id ),
				function ( $a ) {
					return 'graded' === $a['status'];
				}
			)
		);
		if ( ! $graded ) {
			return null;
		}
		$rule = Exam::settings( $exam_id )['final_grade'];
		if ( ! $rule ) {
			$map  = array(
				'Highest Grade' => 'highest',
				'Average Grade' => 'average',
				'First Attempt' => 'first',
				'Last Attempt'  => 'last',
			);
			$rule = $map[ (string) yalla_lms()->settings()->get( 'course.final_grade_calculation', 'Highest Grade' ) ] ?? 'highest';
		}
		$p = array_map( 'floatval', wp_list_pluck( $graded, 'percent' ) );
		switch ( $rule ) {
			case 'average':
				return round( array_sum( $p ) / count( $p ), 2 );
			case 'first':
				return end( $p );
			case 'last':
				return $p[0];
			default:
				return max( $p );
		}
	}

	/**
	 * Deletes one attempt and the files uploaded for it.
	 *
	 * @param array $a Attempt.
	 */
	public static function delete( array $a ) {
		global $wpdb;
		$files = get_posts(
			array(
				'post_type'      => 'attachment',
				'post_status'    => 'any',
				'posts_per_page' => -1,
				'fields'         => 'ids',
				'meta_key'       => '_yl_exam_attempt', // phpcs:ignore WordPress.DB.SlowDBQuery
				'meta_value'     => (int) $a['id'], // phpcs:ignore WordPress.DB.SlowDBQuery
			)
		);
		foreach ( $files as $f ) {
			wp_delete_attachment( (int) $f, true );
		}
		$wpdb->delete( self::t(), array( 'id' => (int) $a['id'] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- the plugin's own attempts table.
		do_action( 'yalla_lms_exam_attempt_deleted', $a );
	}

	/**
	 * Settings › Exams › Delete results older than: runs with the daily clean-up.
	 *
	 * @return int Attempts deleted.
	 */
	public static function delete_old() {
		global $wpdb;
		$months = (int) yalla_lms()->settings()->get( 'exams.delete_results_older_than', 0 );
		if ( $months <= 0 ) {
			return 0;
		}
		$before = gmdate( 'Y-m-d H:i:s', strtotime( '-' . $months . ' months' ) );
		$ids    = $wpdb->get_col( $wpdb->prepare( 'SELECT id FROM ' . self::t() . " WHERE status <> 'in_progress' AND COALESCE(finished_at, started_at) < %s LIMIT 2000", $before ) ); // phpcs:ignore WordPress.DB
		foreach ( (array) $ids as $id ) {
			$a = self::get( (int) $id );
			if ( $a ) {
				self::delete( $a );
			}
		}
		return count( (array) $ids );
	}

	/** Attempt list for admin results. */
	public static function query( array $args ) {
		global $wpdb;
		$where = array( '1=1' );
		$vals  = array();
		if ( ! empty( $args['exam'] ) ) {
			$where[] = 'exam_id = %d';
			$vals[]  = (int) $args['exam'];
		}
		if ( isset( $args['exams'] ) && null !== $args['exams'] ) {
			$where[] = 'exam_id IN (' . ( $args['exams'] ? implode( ',', array_map( 'intval', $args['exams'] ) ) : '0' ) . ')';
		}
		if ( ! empty( $args['user'] ) ) {
			$where[] = 'user_id = %d';
			$vals[]  = (int) $args['user'];
		}
		if ( ! empty( $args['status'] ) ) {
			$where[] = 'status = %s';
			$vals[]  = (string) $args['status'];
		} else {
			$where[] = "status <> 'in_progress'";
		}
		$limit = max( 1, min( 500, (int) ( $args['limit'] ?? 100 ) ) );
		$sql   = 'SELECT * FROM ' . self::t() . ' WHERE ' . implode( ' AND ', $where ) . ' ORDER BY id DESC LIMIT ' . $limit;
		return array_map( array( __CLASS__, 'hydrate' ), (array) $wpdb->get_results( $vals ? $wpdb->prepare( $sql, $vals ) : $sql, ARRAY_A ) ); // phpcs:ignore WordPress.DB
	}
}
