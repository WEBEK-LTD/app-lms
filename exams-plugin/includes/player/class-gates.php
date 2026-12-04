<?php
/**
 * Who may start an exam, and what they see when they may not: published or
 * not, signed in, roles, chosen users, the schedule (with its time zone,
 * messages and countdown), attempt limits (by account, IP address, browser
 * cookie or both; by score; by role), the wait between attempts, the number
 * of takers, the password or access code. Each refusal carries the exam's
 * own message, and may carry a redirect with its delay and a sign-in form.
 *
 * Package WP3 (player and grading) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Player;

use YallaExams\Grading\Attempts;
use YallaExams\Models\Attempt;
use YallaExams\Models\Exam;
use YallaExams\Core\Lms;
use WP_Error;

defined( 'ABSPATH' ) || exit;

final class Gates {

	/** Cookie that tells a browser apart (Limitations › Detect users by cookie). */
	const COOKIE = 'yx_taker';

	public function register() {
		add_action( 'template_redirect', array( __CLASS__, 'cookie' ), 1 );
	}

	/** Gives the browser its taker id before the exam page prints. */
	public static function cookie() {
		if ( ! is_singular( Exam::TYPE ) || headers_sent() ) {
			return;
		}
		if ( '' === self::taker() ) {
			$id = wp_generate_password( 24, false, false );
			setcookie( self::COOKIE, $id, time() + 5 * YEAR_IN_SECONDS, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), true );
			$_COOKIE[ self::COOKIE ] = $id;
		}
	}

	/** This browser's taker id, or ''. */
	public static function taker() {
		$v = isset( $_COOKIE[ self::COOKIE ] ) ? sanitize_key( wp_unslash( $_COOKIE[ self::COOKIE ] ) ) : '';
		return strlen( $v ) >= 16 ? $v : '';
	}

	/* -------------------------------------------------------------- schedule */

	/** The time zone the exam's dates are in (Limitations › Time zone), else the site's. */
	public static function zone( array $s ) {
		$z = (string) ( $s['schedule_timezone'] ?? '' );
		if ( '' !== $z ) {
			try {
				return new \DateTimeZone( $z );
			} catch ( \Exception $e ) {
				unset( $e );
			}
		}
		return wp_timezone();
	}

	/** A schedule date as a timestamp, or 0. */
	public static function at( $when, array $s ) {
		if ( ! $when ) {
			return 0;
		}
		try {
			return ( new \DateTimeImmutable( (string) $when, self::zone( $s ) ) )->getTimestamp();
		} catch ( \Exception $e ) {
			return 0;
		}
	}

	/** { starts, ends } timestamps (0 = none). */
	public static function window( $exam_id ) {
		$s = Exam::settings( $exam_id );
		return array(
			'starts' => self::at( $s['starts_at'], $s ),
			'ends'   => self::at( $s['ends_at'], $s ),
		);
	}

	/**
	 * Is the exam inside its schedule?
	 *
	 * @return true|WP_Error not_open (data: at) or closed.
	 */
	public static function schedule( $exam_id ) {
		$s   = Exam::settings( $exam_id );
		$w   = self::window( $exam_id );
		$now = time();
		$fmt = get_option( 'date_format' ) . ' · ' . get_option( 'time_format' );
		if ( $w['starts'] && $w['starts'] > $now ) {
			$msg = (string) $s['exam_active_date_pre_start_message'];
			return new WP_Error(
				'not_open',
				/* translators: %s: date */
				sprintf( __( 'This exam opens on %s.', 'yalla-exams' ), wp_date( $fmt, $w['starts'], self::zone( $s ) ) ),
				array(
					'html'   => $msg,
					'at'     => $w['starts'],
					'timer'  => ! empty( $s['exam_show_schedule_timer'] ) ? (string) $s['exam_show_timer_type'] : '',
					'hide'   => ! empty( $s['dont_show_exam'] ),
					'status' => 403,
				)
			);
		}
		if ( $w['ends'] && $w['ends'] < $now ) {
			return new WP_Error(
				'closed',
				__( 'This exam has closed.', 'yalla-exams' ),
				array(
					'html'   => (string) $s['exam_active_date_message'],
					'hide'   => ! empty( $s['dont_show_exam'] ),
					'status' => 403,
				)
			);
		}
		return true;
	}

	/* -------------------------------------------------------------- attempts */

	/**
	 * The finished attempts that count toward this person's limit.
	 *
	 * @param int    $user_id User (0 = guest).
	 * @param int    $exam_id Exam.
	 * @param string $taker   Browser id.
	 * @param bool   $open    Count open attempts too (extra security check).
	 * @return array Attempts, newest first.
	 */
	public static function counted( $user_id, $exam_id, $taker = null, $open = false ) {
		global $wpdb;
		$s     = Exam::settings( $exam_id );
		$by    = (string) ( $s['exam_limit_users_by'] ?? 'ip' );
		$taker = null === $taker ? self::taker() : (string) $taker;
		$ip    = Lms::ip();
		$where = array();
		$args  = array( (int) $exam_id );
		if ( $user_id ) {
			$where[] = 'user_id = %d';
			$args[]  = (int) $user_id;
		}
		if ( in_array( $by, array( 'ip', 'ip_cookie' ), true ) && '' !== $ip ) {
			$where[] = 'ip = %s';
			$args[]  = $ip;
		}
		if ( ( in_array( $by, array( 'cookie', 'ip_cookie' ), true ) || ( 'user_id' === $by && ! $user_id ) ) && '' !== $taker ) {
			$where[] = 'extra LIKE %s';
			$args[]  = '%' . $wpdb->esc_like( '"taker":"' . $taker . '"' ) . '%';
		}
		if ( ! $where ) {
			return array();
		}
		$min    = (float) ( $s['exam_pass_score'] ?? 0 );
		$status = $open ? '1 = 1' : "status <> 'in_progress'";
		$sql    = 'SELECT id FROM ' . Attempt::table() . ' WHERE exam_id = %d AND ' . $status . ' AND (' . implode( ' OR ', $where ) . ')' . ( $min > 0 ? ' AND percent >= ' . $min : '' ) . ' ORDER BY id DESC LIMIT 500';
		$ids    = $wpdb->get_col( $wpdb->prepare( $sql, $args ) ); // phpcs:ignore WordPress.DB
		$out    = array();
		foreach ( (array) $ids as $id ) {
			$a = Attempt::get( (int) $id );
			if ( $a ) {
				$out[] = $a;
			}
		}
		return $out;
	}

	/** The attempt limit for this person: per role (Limitations › Attempts count for each user role), else the exam's. */
	public static function limit( $user_id, array $s ) {
		$max = (int) $s['max_attempts'];
		$per = (int) ( $s['exam_limit_attempts_count_by_user_role'] ?? 0 );
		if ( $per > 0 && $user_id && $s['roles'] ) {
			$u = get_userdata( (int) $user_id );
			if ( $u && array_intersect( (array) $s['roles'], (array) $u->roles ) ) {
				$max = $per;
			}
		}
		return $max;
	}

	/** Attempts left, or null with no limit. */
	public static function left( $user_id, $exam_id ) {
		$s   = Exam::settings( $exam_id );
		$max = self::limit( $user_id, $s );
		if ( $max <= 0 ) {
			return null;
		}
		return max( 0, $max - count( self::counted( $user_id, $exam_id ) ) );
	}

	/** Seconds still to wait before the next attempt (Limitations › Time between attempts), or 0. */
	public static function wait( $user_id, $exam_id ) {
		$s = Exam::settings( $exam_id );
		$n = (int) ( $s['attempts_interval'] ?? 0 );
		if ( $n <= 0 ) {
			return 0;
		}
		$unit = array(
			'minutes' => MINUTE_IN_SECONDS,
			'hours'   => HOUR_IN_SECONDS,
			'days'    => DAY_IN_SECONDS,
		);
		$step = $n * ( $unit[ $s['attempts_interval_unit'] ?? 'hours' ] ?? HOUR_IN_SECONDS );
		foreach ( self::counted( $user_id, $exam_id ) as $a ) {
			$end = strtotime( (string) ( $a['finished_at'] ? $a['finished_at'] : $a['started_at'] ) . ' UTC' );
			return max( 0, $end + $step - time() );
		}
		return 0;
	}

	/** "2 hours 5 minutes". */
	public static function span( $sec ) {
		$sec = max( 0, (int) $sec );
		$d   = intdiv( $sec, DAY_IN_SECONDS );
		$h   = intdiv( $sec % DAY_IN_SECONDS, HOUR_IN_SECONDS );
		$m   = (int) ceil( ( $sec % HOUR_IN_SECONDS ) / MINUTE_IN_SECONDS );
		$out = array();
		if ( $d ) {
			/* translators: %d: days */
			$out[] = sprintf( _n( '%d day', '%d days', $d, 'yalla-exams' ), $d );
		}
		if ( $h ) {
			/* translators: %d: hours */
			$out[] = sprintf( _n( '%d hour', '%d hours', $h, 'yalla-exams' ), $h );
		}
		if ( $m || ! $out ) {
			/* translators: %d: minutes */
			$out[] = sprintf( _n( '%d minute', '%d minutes', max( 1, $m ), 'yalla-exams' ), max( 1, $m ) );
		}
		return implode( ' ', $out );
	}

	/** A refusal with the exam's redirect (Limitations › Redirect after the limit). */
	private static function limited( $code, $text, array $s ) {
		return new WP_Error(
			$code,
			$text,
			array(
				'html'     => (string) $s['exam_limitation_message'],
				'redirect' => (string) $s['exam_redirect_url'],
				'delay'    => max( 0, (int) $s['exam_redirection_delay'] ),
				'status'   => 403,
			)
		);
	}

	/**
	 * Every gate, in order. Course rules (enrolment, drip, prerequisites) come
	 * through the yalla_exams_can_start filter.
	 *
	 * @param int         $user_id   User (0 = guest).
	 * @param int         $exam_id   Exam.
	 * @param int         $course_id Course.
	 * @param string|null $password  Typed password or code (null: don't check it yet).
	 * @return true|WP_Error
	 */
	public static function check( $user_id, $exam_id, $course_id = 0, $password = null ) {
		$user_id = (int) $user_id;
		$exam_id = (int) $exam_id;
		$editor  = $user_id && user_can( $user_id, 'edit_post', $exam_id );
		if ( Exam::TYPE !== get_post_type( $exam_id ) || ( 'publish' !== get_post_status( $exam_id ) && ! $editor ) ) {
			return new WP_Error( 'not_found', __( 'This exam isn’t available.', 'yalla-exams' ), array( 'status' => 404 ) );
		}
		$s = Exam::settings( $exam_id );
		// Settings › Status: an unpublished exam stays hidden from takers.
		if ( '0' === (string) ( $s['exam_published'] ?? '1' ) && ! $editor ) {
			return new WP_Error(
				'unpublished',
				__( 'This exam isn’t available.', 'yalla-exams' ),
				array(
					'hide'   => true,
					'status' => 404,
				)
			);
		}
		if ( $s['logged_in_only'] && ! $user_id ) {
			return new WP_Error(
				'sign_in',
				__( 'Sign in to take this exam.', 'yalla-exams' ),
				array(
					'html'   => (string) $s['logged_users_message_on'],
					'login'  => ! empty( $s['exam_show_login_form'] ),
					'status' => 401,
				)
			);
		}
		/** This filter is documented in includes/grading/class-attempts.php */
		$ok = apply_filters( 'yalla_exams_can_start', true, $user_id, $exam_id, (int) $course_id );
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		$open = self::schedule( $exam_id );
		if ( is_wp_error( $open ) && ! $editor ) {
			return $open;
		}
		$admin = $user_id && user_can( $user_id, 'manage_yalla_exams' );
		if ( $s['roles'] && $user_id && ! $admin && (int) ( $s['exam_limit_attempts_count_by_user_role'] ?? 0 ) <= 0 ) {
			$u = get_userdata( $user_id );
			if ( ! $u || ! array_intersect( (array) $s['roles'], (array) $u->roles ) ) {
				return new WP_Error(
					'role',
					__( 'This exam isn’t open to your account.', 'yalla-exams' ),
					array(
						'html'   => (string) $s['exam_restriction_pass_message'],
						'status' => 403,
					)
				);
			}
		}
		if ( ! empty( $s['restriction_pass_users_on'] ) && ! $admin ) {
			$users = array_map( 'intval', (array) $s['users_search'] );
			if ( ! $user_id || ! in_array( $user_id, $users, true ) ) {
				return new WP_Error(
					'users',
					__( 'This exam isn’t open to your account.', 'yalla-exams' ),
					array(
						'html'   => (string) $s['exam_restriction_pass_users_message'],
						'login'  => ! $user_id && ! empty( $s['exam_show_login_form'] ),
						'status' => 403,
					)
				);
			}
		}
		$done = self::counted( $user_id, $exam_id );
		$max  = self::limit( $user_id, $s );
		if ( $max > 0 && ! $admin ) {
			$n = count( $done );
			if ( ! empty( $s['exam_turn_on_extra_security_check'] ) ) {
				// Another tab already holds an open attempt: it counts too.
				$n = count( self::counted( $user_id, $exam_id, null, true ) ) - ( $user_id && Attempts::open_attempt( $user_id, $exam_id ) ? 1 : 0 );
			}
			if ( $n >= $max ) {
				return self::limited( 'no_attempts', __( 'You’ve used every attempt for this exam.', 'yalla-exams' ), $s );
			}
		}
		if ( $s['only_if_failed'] ) {
			foreach ( $done as $a ) {
				if ( (int) $a['passed'] ) {
					return self::limited( 'passed', __( 'You already passed this exam.', 'yalla-exams' ), $s );
				}
			}
		}
		$wait = self::wait( $user_id, $exam_id );
		if ( $wait > 0 && ! $admin ) {
			$msg = (string) ( $s['attempts_interval_message'] ?? '' );
			return new WP_Error(
				'wait',
				/* translators: %s: time left, like "2 hours 5 minutes" */
				sprintf( __( 'You can take this exam again in %s.', 'yalla-exams' ), self::span( $wait ) ),
				array(
					'html'   => '' !== $msg ? str_replace( array( '{time_left}', '%%time_left%%' ), self::span( $wait ), $msg ) : '',
					'at'     => time() + $wait,
					'timer'  => 'countdown',
					'status' => 403,
				)
			);
		}
		if ( $s['max_takers'] ) {
			global $wpdb;
			$n = (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(DISTINCT IF(user_id > 0, user_id, CONCAT(\'g\', id))) FROM ' . Attempt::table() . ' WHERE exam_id = %d', $exam_id ) ); // phpcs:ignore WordPress.DB
			if ( $n >= $s['max_takers'] && ! ( $user_id && Attempts::of( $user_id, $exam_id ) ) ) {
				return new WP_Error(
					'full',
					__( 'This exam has reached its number of takers.', 'yalla-exams' ),
					array(
						'html'   => (string) $s['takers_message'],
						'status' => 403,
					)
				);
			}
		}
		if ( null !== $password && Extras::locked( $exam_id ) ) {
			$acc = Extras::access( $exam_id, (string) $password, $user_id ? (string) $user_id : '' );
			if ( is_wp_error( $acc ) ) {
				Player::http( $acc, 403 );
				return $acc;
			}
		}
		return true;
	}

	/**
	 * The notice under the start button: "2 attempts left" (unless hidden).
	 *
	 * @return string
	 */
	public static function notice( $user_id, $exam_id ) {
		$s = Exam::settings( $exam_id );
		if ( ! empty( $s['exam_hide_limit_attempts_notice'] ) ) {
			return '';
		}
		$left = self::left( $user_id, $exam_id );
		if ( null === $left ) {
			return '';
		}
		/* translators: %d: attempts left */
		return sprintf( _n( '%d attempt left', '%d attempts left', $left, 'yalla-exams' ), $left );
	}
}
