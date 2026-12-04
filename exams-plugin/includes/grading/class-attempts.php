<?php
/**
 * Exam attempts: start, autosave, time limits, violations, grading,
 * manual review and the final grade per course.
 *
 * Responses are stored as { qid: { v, flag, note, score, max, correct, pending, manual } }.
 *
 * @package YallaExams
 */

namespace YallaExams\Grading;

use YallaExams\Models\Attempt;
use YallaExams\Models\Exam;
use YallaExams\Player\Extras;
use YallaExams\Core\Hooks;
use YallaExams\Core\Lms;
use YallaExams\Player\Player;
use YallaExams\Player\Gates;
use YallaExams\Core\Mailer;
use YallaExams\Models\Question;
use YallaExams\Core\Settings;

use WP_Error;

defined( 'ABSPATH' ) || exit;

final class Attempts {

	const OPEN = array( 'in_progress' );

	private static function t() {
		return Attempt::table();
	}

	/** @see Attempt::get() */
	public static function get( $id ) {
		return Attempt::get( $id );
	}

	/** @see Attempt::by_token() */
	public static function by_token( $token ) {
		return Attempt::by_token( $token );
	}

	/** @see Attempt::of() */
	public static function of( $user_id, $exam_id ) {
		return Attempt::of( $user_id, $exam_id );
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
		/**
		 * Whether this person may start the exam (a course adds enrolment, drip and prerequisites).
		 * Applied inside Gates::check().
		 *
		 * @param true|WP_Error $ok        True, or why not.
		 * @param int           $user_id   User (0 = guest).
		 * @param int           $exam_id   Exam.
		 * @param int           $course_id Course the exam is taken in (0 = on its own).
		 */
		return Gates::check( $user_id, $exam_id, $course_id, $password );
	}

	/**
	 * The exam's settings as scoring reads them: strict checkbox scoring and
	 * one point per correct question (Results › Calculate the score).
	 */
	public static function rules( $exam_id ) {
		$s                     = Exam::settings( $exam_id );
		$s['strict_checkbox']  = ! empty( $s['exam_checkbox_score_by'] );
		$s['count_by_correct'] = 'by_correctness' === ( $s['exam_calculate_score'] ?? 'by_points' );
		return $s;
	}

	/** @return array|WP_Error */
	public static function start( $user_id, $exam_id, $course_id = 0, $password = '', array $guest = array(), $fields = null, array $opts = array() ) {
		global $wpdb;
		$open = $user_id ? self::open_attempt( $user_id, $exam_id ) : null;
		if ( $open && 'in_progress' === $open['status'] ) {
			return self::resume( $open ); // Resume.
		}
		$ok = self::can_start( $user_id, $exam_id, $course_id, $password );
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$s      = Exam::settings( $exam_id );
		$who    = $user_id ? (string) $user_id : strtolower( (string) ( $guest['email'] ?? '' ) );
		$access = Extras::access( $exam_id, (string) $password, $who );
		if ( is_wp_error( $access ) ) {
			return $access;
		}
		// The exam's own information-form fields.
		$values = null === $fields ? array() : Extras::field_values( $exam_id, $fields );
		if ( is_wp_error( $values ) ) {
			return $values;
		}
		$opts['user'] = (int) $user_id;
		$questions    = Draw::questions( $exam_id, $opts );
		if ( ! $questions ) {
			return new WP_Error( 'empty', __( 'This exam has no questions yet.', 'yalla-exams' ) );
		}
		$now      = time();
		$deadline = null;
		if ( 'exam' === $s['time_mode'] && $s['time_limit'] ) {
			$deadline = $now + $s['time_limit'] * MINUTE_IN_SECONDS;
		} elseif ( 'question' === $s['time_mode'] && $s['question_time'] ) {
			$deadline = $now + $s['question_time'] * count( $questions );
		}
		// An exam with an end date never runs past it (in the exam's time zone).
		$end = Gates::window( $exam_id )['ends'];
		if ( $end ) {
			$deadline = $deadline ? min( $deadline, $end ) : $end;
		}
		$extra = array(
			'fields' => (object) $values,
			'access' => (object) ( 'otp' === ( $access['type'] ?? '' ) ? array( 'type' => 'otp' ) : $access ), // A one-time password itself is not kept.
		);
		$taker = (string) ( $opts['taker'] ?? Gates::taker() );
		if ( '' !== $taker ) {
			$extra['taker'] = $taker;
		}
		if ( ! empty( $opts['training'] ) ) {
			$extra['training'] = 1;
		}
		if ( ! empty( $opts['cats'] ) ) {
			$extra['cats'] = array_values( array_map( 'intval', (array) $opts['cats'] ) );
		}
		if ( ! empty( $opts['chain'] ) ) {
			$extra['chain'] = (int) $opts['chain'];
		}
		// URL parameters add-on: only the names the exam lists.
		if ( ! empty( $s['url_parameters_on'] ) && ! empty( $opts['url_params'] ) ) {
			$allowed = array();
			foreach ( (array) $s['exam_url_parameters'] as $row ) {
				$name = sanitize_key( is_array( $row ) ? (string) ( $row['name'] ?? ( $row['key'] ?? reset( $row ) ) ) : (string) $row );
				if ( '' !== $name ) {
					$allowed[ $name ] = true;
				}
			}
			$got = array();
			foreach ( (array) $opts['url_params'] as $k => $v ) {
				$k = sanitize_key( (string) $k );
				if ( isset( $allowed[ $k ] ) && is_scalar( $v ) ) {
					$got[ $k ] = mb_substr( sanitize_text_field( (string) $v ), 0, 200 );
				}
			}
			if ( $got ) {
				$extra['params'] = $got;
			}
		}
		if ( ! empty( $s['exam_disable_store_data'] ) ) {
			$extra['nostore'] = 1;
		}
		// A one-time password is used up the moment an attempt starts with it
		// (only now, so a start that fails above leaves it unused).
		$otp = 'otp' === ( $access['type'] ?? '' );
		if ( $otp && ! Extras::take_otp( $exam_id, $access['code'], $who ) ) {
			return new WP_Error( 'otp_used', __( 'That password has already been used.', 'yalla-exams' ), array( 'status' => 403 ) );
		}
		$n = $user_id ? count( self::of( $user_id, $exam_id ) ) + 1 : count( Gates::counted( 0, $exam_id, $taker, true ) ) + 1;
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
				'ip'          => Settings::enabled( 'do_not_store_ip_addresses' ) ? '' : Lms::ip(),
				'code'        => Extras::new_code(),
				'extra'       => wp_json_encode( $extra ),
				'anonymous'   => ! empty( $s['make_responses_anonymous'] ) ? 1 : 0,
				'last_seen'   => gmdate( 'Y-m-d H:i:s', $now ),
				'started_at'  => gmdate( 'Y-m-d H:i:s', $now ),
				'deadline_at' => $deadline ? gmdate( 'Y-m-d H:i:s', $deadline ) : null,
			)
		);
		$a = $wpdb->insert_id ? self::get( (int) $wpdb->insert_id ) : null;
		if ( ! $a ) {
			if ( $otp ) {
				Extras::give_back_otp( $exam_id, $access['code'] );
			}
			return new WP_Error( 'db', __( 'The exam could not be started. Try again.', 'yalla-exams' ), array( 'status' => 500 ) );
		}
		if ( 'code' === ( $access['type'] ?? '' ) ) {
			Extras::use_code( $exam_id, $access['code'], '' !== $who ? $who : 'attempt-' . $a['id'] );
		}
		Hooks::fire( 'started', $a );
		return $a;
	}

	/** Seconds left, or null when untimed. */
	public static function seconds_left( array $a ) {
		return $a['deadline_at'] ? max( 0, strtotime( $a['deadline_at'] . ' UTC' ) - time() ) : null;
	}

	/** Settings › Grace period after time ends, in seconds. */
	public static function grace() {
		return max( 0, min( 600, (int) Settings::get( 'grace_period_after_time_ends', 15 ) ) );
	}

	/** Submits (or abandons) an attempt whose time ran out, after the grace period for answers in transit. */
	public static function expire_if_needed( array $a ) {
		if ( 'in_progress' === $a['status'] && Exam_Math::expired( $a['deadline_at'] ? strtotime( $a['deadline_at'] . ' UTC' ) : null, time(), self::grace() ) ) {
			$s = Exam::settings( $a['exam_id'] );
			return 'abandon' === $s['when_time_ends'] ? Extras::lighten( self::abandon( $a, 'expired' ) ) : self::finish( $a, 'timeout' );
		}
		// Settings › Store unfinished attempts off: an idle attempt is discarded, but still counts.
		if ( Extras::is_idle( $a ) ) {
			return Extras::lighten( self::abandon( $a, 'abandoned' ) );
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
			return new WP_Error( 'closed', __( 'This attempt has ended.', 'yalla-exams' ) );
		}
		$served = array();
		foreach ( $a['questions'] as $r ) {
			$served[ (int) $r['id'] ] = true;
		}
		$qs = Question::many( array_keys( $served ) );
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
		$s = self::rules( $a['exam_id'] );
		if ( ! $s['instant_feedback'] && ! in_array( (string) ( $s['answers_right_wrong_texts'] ?? '' ), array( 'on_passing', 'on_both' ), true ) && empty( $s['exam_finish_after_wrong_answer'] ) ) {
			return new WP_Error( 'off', __( 'Answers are shown at the end.', 'yalla-exams' ) );
		}
		$q = Question::get( (int) $qid );
		$v = $a['responses'][ (int) $qid ]['v'] ?? null;
		if ( ! $q ) {
			return new WP_Error( 'not_found', __( 'Question not found.', 'yalla-exams' ) );
		}
		$g = Question_Types::grade( $q, $v, $s );
		return array(
			'correct'     => $g['correct'],
			'pending'     => $g['pending'],
			'message'     => $g['correct'] ? $q['settings']['right_msg'] : $q['settings']['wrong_msg'],
			'answer'      => $s['review_correct'] ? Question_Types::correct_text( $q ) : '',
			'explanation' => $s['show_explanations'] && in_array( (string) ( $s['explanation_when'] ?? 'results' ), array( 'during', 'both' ), true ) ? $q['settings']['explanation'] : '',
		);
	}

	/**
	 * Save and resume: pauses a timed attempt (the clock stops) so the taker
	 * can come back later.
	 *
	 * @return array|WP_Error
	 */
	public static function pause( array $a ) {
		$s = Exam::settings( $a['exam_id'] );
		if ( empty( $s['save_and_resume_on'] ) || ! $a['user_id'] ) {
			return new WP_Error( 'off', __( 'This exam can’t be paused.', 'yalla-exams' ) );
		}
		$a = self::expire_if_needed( $a );
		if ( 'in_progress' !== $a['status'] ) {
			return new WP_Error( 'closed', __( 'This attempt has ended.', 'yalla-exams' ) );
		}
		Attempt::set_extra(
			(int) $a['id'],
			array(
				'paused'      => time(),
				'paused_left' => self::seconds_left( $a ),
			)
		);
		Attempt::update( (int) $a['id'], array( 'deadline_at' => null ) );
		Hooks::fire( 'paused', self::get( $a['id'] ) );
		return self::get( $a['id'] );
	}

	/** Restarts the clock of a paused attempt. */
	public static function resume( array $a ) {
		$x = Attempt::extra( $a );
		if ( empty( $x['paused'] ) || 'in_progress' !== $a['status'] ) {
			return $a;
		}
		$left = $x['paused_left'] ?? null;
		Attempt::set_extra(
			(int) $a['id'],
			array(
				'paused'      => 0,
				'paused_left' => null,
			)
		);
		Attempt::update(
			(int) $a['id'],
			array(
				'deadline_at' => null !== $left ? gmdate( 'Y-m-d H:i:s', time() + (int) $left ) : null,
				'last_seen'   => gmdate( 'Y-m-d H:i:s' ),
			)
		);
		return self::get( $a['id'] );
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
		$s  = self::rules( $a['exam_id'] );
		$qs = Question::many( wp_list_pluck( $a['questions'], 'id' ) );
		if ( 'submit' === $why && $s['require_all'] && empty( $a['early_stop'] ) ) {
			foreach ( $a['questions'] as $r ) {
				$q = $qs[ $r['id'] ] ?? null;
				if ( $q && 'info' !== $q['type'] && ! Question_Types::answered( $q, $a['responses'][ $r['id'] ]['v'] ?? null ) ) {
					return new WP_Error( 'unanswered', __( 'Answer every question before you finish.', 'yalla-exams' ) );
				}
			}
		}
		foreach ( $a['questions'] as $r ) {
			$q = $qs[ $r['id'] ] ?? null;
			if ( ! $q ) {
				continue;
			}
			if ( 'submit' === $why && empty( $a['early_stop'] ) && ! empty( $q['settings']['required'] ) && ! Question_Types::answered( $q, $a['responses'][ $r['id'] ]['v'] ?? null ) ) {
				// Builder › Message when left empty, else the standard one.
				$msg = trim( (string) ( $q['settings']['error_msg'] ?? '' ) );
				return new WP_Error( 'required', '' !== $msg ? $msg : __( 'Some required questions aren’t answered yet.', 'yalla-exams' ), array( 'question' => $r['id'] ) );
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
		self::after_finish( $a, $s );
		self::after_result( $a );
		/**
		 * Fires when an attempt is submitted (graded or waiting for manual review).
		 *
		 * @param array  $a   Attempt.
		 * @param string $why submit | timeout | violations.
		 */
		Hooks::fire( 'submitted', $a, $why );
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
			if ( $s['count_by_correct'] ?? false ) {
				$q['points'] = Question_Types::scored( $q ) ? 1.0 : 0.0;
			}
			if ( ! empty( $resp['manual'] ) ) {
				$g = array(
					'score'   => (float) $resp['score'],
					'max'     => (float) $q['points'],
					'correct' => (float) $resp['score'] >= (float) $q['points'],
					'pending' => false,
				);
			} else {
				$g = Question_Types::grade( $q, $resp['v'] ?? null, $s );
				// Results › Manual grading: every scored answer waits for a teacher (the automatic score is kept as a suggestion).
				if ( ! empty( $s['manual_grading_on'] ) && Question_Types::scored( $q ) && empty( $a['regrade'] ) ) {
					$g['pending'] = true;
				}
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
		// Results › Pass score in points or in percent.
		if ( 'point' === ( $s['pass_score_type'] ?? 'percentage' ) && (float) ( $s['pass_points'] ?? 0 ) > 0 ) {
			$ok = $score >= (float) $s['pass_points'];
		} else {
			$ok = $a['percent'] >= (float) $s['pass_mark'];
		}
		$a['passed']  = $pending ? null : ( $ok ? 1 : 0 );
		$a['pending'] = $pending;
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
			return new WP_Error( 'status', __( 'This attempt can’t be graded yet.', 'yalla-exams' ) );
		}
		$qs = Question::many( wp_list_pluck( $a['questions'], 'id' ) );
		foreach ( $grades as $qid => $g ) {
			$qid = (int) $qid;
			if ( ! isset( $qs[ $qid ] ) || ! is_array( $g ) || ! isset( $g['score'] ) || '' === $g['score'] ) {
				continue;
			}
			$max = (float) ( $a['responses'][ $qid ]['max'] ?? $qs[ $qid ]['points'] );
			$sc  = (float) $g['score'];
			if ( $sc < 0 || $sc > $max ) {
				/* translators: %s: max points */
				return new WP_Error( 'points', sprintf( __( 'Points have to be between 0 and %s.', 'yalla-exams' ), $max + 0 ) );
			}
			$a['responses'][ $qid ]['manual']   = true;
			$a['responses'][ $qid ]['score']    = $sc;
			$a['responses'][ $qid ]['feedback'] = sanitize_textarea_field( (string) ( $g['feedback'] ?? '' ) );
		}
		$a['regrade'] = true;
		$a            = self::score( $a, $qs, self::rules( $a['exam_id'] ) );
		$a['status']  = $a['pending'] ? 'pending' : 'graded';
		$was_pending  = 'pending' === self::get( $a['id'] )['status'];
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
		Hooks::fire( 'graded', $a );
		return $a;
	}

	/**
	 * What follows a submission besides the result hooks: training memory,
	 * conditional results, coupons, the manual-grading notice.
	 */
	private static function after_finish( array $a, array $s ) {
		$x   = Attempt::extra( $a );
		$add = array();
		if ( ! empty( $x['training'] ) ) {
			$add['training_left'] = Draw::training_done( $a );
		}
		if ( 'graded' === $a['status'] ) {
			$qs    = Question::many( wp_list_pluck( $a['questions'], 'id' ) );
			$tally = Outcome::keywords( $a, $qs, $s );
			if ( $tally ) {
				$add['keywords'] = $tally;
			}
			$hit = Outcome::conditions( $a, $s, $tally, Player::result_view( $a )['categories'] );
			if ( $hit ) {
				$add['conditions'] = wp_list_pluck( $hit, 'id' );
			}
			Outcome::give_coupon( $a, $s );
		}
		if ( $add ) {
			Attempt::set_extra( (int) $a['id'], $add );
		}
		if ( 'pending' === $a['status'] && ! empty( $s['manual_grading_on'] ) ) {
			$to = array();
			if ( ! empty( $s['manual_grading_send_to_author'] ) ) {
				$author = get_userdata( (int) get_post_field( 'post_author', (int) $a['exam_id'] ) );
				if ( $author ) {
					$to[] = $author->user_email;
				}
			}
			foreach ( preg_split( '/[\s,;]+/', (string) $s['exam_manual_grading_additional_emails'] ) as $e ) {
				if ( is_email( trim( $e ) ) ) {
					$to[] = trim( $e );
				}
			}
			$to = array_unique( $to );
			if ( $to ) {
				/* translators: %s: exam title */
				$subject = sprintf( __( 'An attempt at "%s" is waiting for grading', 'yalla-exams' ), get_the_title( (int) $a['exam_id'] ) );
				$body    = sprintf(
					/* translators: 1: taker 2: exam title 3: link */
					__( '%1$s finished "%2$s". The answers are waiting for your grading: %3$s', 'yalla-exams' ),
					Player::taker_name( $a ) ? Player::taker_name( $a ) : __( 'A taker', 'yalla-exams' ),
					get_the_title( (int) $a['exam_id'] ),
					\YallaExams\Core\Admin::url( 'results', array( 'attempt' => (int) $a['id'] ) )
				);
				foreach ( $to as $email ) {
					Mailer::send( $email, $subject, wpautop( esc_html( $body ) ) );
				}
			}
		}
	}

	/** Announces an attempt's final result (course progress, emails, certificates and the rest listen). */
	private static function after_result( array $a ) {
		if ( 'graded' !== $a['status'] ) {
			return;
		}
		/**
		 * Fires when an attempt has its final result (graded automatically or by hand).
		 * Also fired as yalla_lms_exam_result. Course progress listens at priority 1,
		 * notifications at 5, the result emails at 50.
		 *
		 * @param array $a Attempt.
		 */
		Hooks::fire( 'result', $a );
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
			$rule = $map[ (string) Lms::setting( 'course.final_grade_calculation', 'Highest Grade' ) ] ?? 'highest';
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
		Hooks::fire( 'attempt_deleted', $a );
	}

	/**
	 * Settings › Delete results older than: runs with the daily clean-up.
	 *
	 * @return int Attempts deleted.
	 */
	public static function delete_old() {
		global $wpdb;
		$months = (int) Settings::get( 'delete_results_older_than', 0 );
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

	/** @see Attempt::query() */
	public static function query( array $args ) {
		return Attempt::query( $args );
	}
}
