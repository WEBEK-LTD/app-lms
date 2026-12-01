<?php
/**
 * Live class reminders on WP-Cron: Settings › Zoom & Meet › Remind students
 * before class. Each student gets one message: WhatsApp (Waabek) first, and
 * email when WhatsApp is off, not possible for them or fails.
 *
 * Hook: yalla_lms_live_reminder( $session_id, $after_user_id ). Large courses
 * are sent in batches of 100, one cron event after another.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Live;

use YallaLMS\Core\Installer;
use YallaLMS\Courses\Enrolments;
use YallaLMS\Auth\Phone;

defined( 'ABSPATH' ) || exit;

final class Reminders {

	const HOOK  = 'yalla_lms_live_reminder';
	const STATE = '_yl_live_reminded';
	const BATCH = 100;

	public function register() {
		add_action( self::HOOK, array( __CLASS__, 'run' ), 10, 2 );
	}

	public static function minutes() {
		return max( 0, (int) yalla_lms()->settings()->get( 'live.remind_students_before_class', 30 ) );
	}

	/** Clears and sets the reminder of one session after a change. */
	public static function schedule( $id ) {
		self::unschedule( $id );
		$s = Live::get( $id );
		if ( ! $s || 'publish' !== $s['status'] || ! $s['reminder'] || ! $s['course'] ) {
			return null;
		}
		$state = get_post_meta( $id, self::STATE, true );
		if ( is_array( $state ) && (int) ( $state['for'] ?? 0 ) === (int) $s['starts_at'] && ! empty( $state['done'] ) ) {
			return null; // Already sent for this start time.
		}
		$at = Schedule::reminder_at( $s['starts_at'], self::minutes(), time() );
		if ( null === $at ) {
			return null;
		}
		wp_schedule_single_event( $at, self::HOOK, array( (int) $id, 0 ) );
		return $at;
	}

	public static function unschedule( $id ) {
		$crons = function_exists( '_get_cron_array' ) ? (array) _get_cron_array() : array();
		foreach ( $crons as $ts => $hooks ) {
			if ( empty( $hooks[ self::HOOK ] ) ) {
				continue;
			}
			foreach ( $hooks[ self::HOOK ] as $event ) {
				if ( isset( $event['args'][0] ) && (int) $event['args'][0] === (int) $id ) {
					wp_unschedule_event( $ts, self::HOOK, $event['args'] );
				}
			}
		}
	}

	/** When the next reminder of a session is due (for the admin), or null. */
	public static function next( $id ) {
		$crons = function_exists( '_get_cron_array' ) ? (array) _get_cron_array() : array();
		foreach ( $crons as $ts => $hooks ) {
			foreach ( isset( $hooks[ self::HOOK ] ) ? $hooks[ self::HOOK ] : array() as $event ) {
				if ( isset( $event['args'][0] ) && (int) $event['args'][0] === (int) $id ) {
					return (int) $ts;
				}
			}
		}
		return null;
	}

	/** Sent so far for the current start time: [ for, done, whatsapp, email, failed ]. */
	public static function report( $id ) {
		$s     = Live::get( $id );
		$state = get_post_meta( $id, self::STATE, true );
		if ( ! $s || ! is_array( $state ) || (int) ( $state['for'] ?? 0 ) !== (int) $s['starts_at'] ) {
			return null;
		}
		return $state;
	}

	/** Which channels may carry the reminder for this student. */
	public static function channels( $settings, $has_phone, $waabek_ready ) {
		$out = array();
		if ( $has_phone && $waabek_ready && $settings->has( 'live.reminder_channels', 'WhatsApp' ) && $settings->enabled( 'notifications.whatsapp_notifications_waabek' ) && $settings->enabled( 'notifications.send_on_whatsapp_live_class_reminder' ) ) {
			$out[] = 'whatsapp';
		}
		if ( $settings->has( 'live.reminder_channels', 'Email' ) ) {
			$out[] = 'email';
		}
		return $out;
	}

	public static function run( $id, $after = 0 ) {
		$s = Live::get( $id );
		if ( ! $s || 'publish' !== $s['status'] || ! $s['reminder'] || ! $s['course'] ) {
			return;
		}
		// The class moved or is over: a later event (or none) handles it.
		$now = time();
		if ( $now >= Schedule::ends_at( $s['starts_at'], $s['duration'] ) || $now < (int) $s['starts_at'] - self::minutes() * 60 - 5 * MINUTE_IN_SECONDS ) {
			return;
		}
		$state = get_post_meta( $id, self::STATE, true );
		if ( ! is_array( $state ) || (int) ( $state['for'] ?? 0 ) !== (int) $s['starts_at'] ) {
			$state = array(
				'for'      => (int) $s['starts_at'],
				'done'     => false,
				'whatsapp' => 0,
				'email'    => 0,
				'failed'   => 0,
				'last'     => 0,
			);
		}
		if ( ! empty( $state['done'] ) || (int) $after < (int) $state['last'] ) {
			return;
		}
		if ( 0 === (int) $state['last'] ) {
			/**
			 * Fires once when a live class's reminders start going out.
			 *
			 * @param int $id        Session.
			 * @param int $course    Course.
			 * @param int $starts_at Start (Unix).
			 */
			do_action( 'yalla_lms_live_starting', (int) $id, (int) $s['course'], (int) $s['starts_at'] );
		}
		global $wpdb;
		$t     = Installer::table( 'enrolments' );
		$users = array_map( 'intval', (array) $wpdb->get_col( $wpdb->prepare( "SELECT user_id FROM {$t} WHERE course_id = %d AND status IN ('active','completed') AND user_id > %d ORDER BY user_id ASC LIMIT %d", $s['course'], (int) $state['last'], self::BATCH ) ) ); // phpcs:ignore WordPress.DB

		$settings = yalla_lms()->settings();
		$waabek   = yalla_lms()->waabek();
		$ready    = $waabek && $waabek->is_configured();
		$course   = get_the_title( $s['course'] );
		$when     = self::when_text( $s );
		$link     = get_permalink( $s['id'] );
		foreach ( $users as $uid ) {
			$state['last'] = $uid;
			$u             = get_userdata( $uid );
			if ( ! $u || ! Enrolments::is_enrolled( $uid, $s['course'] ) ) {
				continue;
			}
			// Each student's reminder in their own language (their profile language, else the site's).
			\YallaLMS\Core\Notifier::learner_locale( array( $uid ), 0 );
			$when  = self::when_text( $s );
			$phone = (string) get_user_meta( $uid, Phone::META, true );
			$sent  = false;
			foreach ( self::channels( $settings, '' !== $phone, $ready ) as $ch ) {
				// The student's own choice on their account page (no WhatsApp, no email).
				if ( class_exists( '\YallaLMS\Auth\Account' ) && \YallaLMS\Auth\Account::muted( $uid, $ch ) ) {
					continue;
				}
				if ( 'whatsapp' === $ch ) {
					/* translators: 1: class 2: course 3: date and time 4: link */
					$ok = $waabek->send_message( '+' . $phone, sprintf( __( 'Reminder: the live class “%1$s” (%2$s) starts %3$s. Join here: %4$s', 'yalla-lms' ), $s['title'], $course, $when, $link ) );
					if ( true === $ok ) {
						++$state['whatsapp'];
						$sent = true;
						break;
					}
				} elseif ( is_email( $u->user_email ) ) {
					$ok = \YallaLMS\Core\Mailer::send(
						$u->user_email,
						/* translators: %s: class */
						sprintf( __( 'Reminder: “%s” starts soon', 'yalla-lms' ), $s['title'] ),
						/* translators: 1: name 2: class 3: course 4: date and time 5: link */
						sprintf( __( "Hi %1\$s,\n\nThe live class “%2\$s” in “%3\$s” starts %4\$s.\n\nJoin from the course page:\n%5\$s\n\nThe Join button opens a few minutes before the start.", 'yalla-lms' ), $u->first_name ? $u->first_name : $u->display_name, $s['title'], $course, $when, $link )
					);
					if ( $ok ) {
						++$state['email'];
						$sent = true;
						break;
					}
				}
			}
			// The bell (with browser push) and the app, besides WhatsApp or email.
			$extra = array(
				'onsite' => $settings->has( 'live.reminder_channels', 'On-site' ),
				'app'    => $settings->has( 'live.reminder_channels', 'Push (app)' ),
			);
			if ( $extra['onsite'] || $extra['app'] ) {
				$used = \YallaLMS\Notifications\Center::send(
					$uid,
					'live_reminder',
					array(
						/* translators: %s: class */
						'title'     => sprintf( __( 'Live class soon: “%s”', 'yalla-lms' ), $s['title'] ),
						/* translators: 1: course 2: date and time */
						'body'      => sprintf( __( '%1$s · starts %2$s', 'yalla-lms' ), $course, $when ),
						'url'       => $link,
						'icon'      => 'video',
						'course_id' => (int) $s['course'],
						'item_id'   => (int) $s['id'],
					),
					$extra
				);
				if ( $used ) {
					$state['onsite'] = (int) ( $state['onsite'] ?? 0 ) + 1;
					$sent            = true;
				}
			}
			\YallaLMS\Core\Notifier::restore_locale();
			if ( ! $sent ) {
				++$state['failed'];
			}
		}
		$state['done'] = count( $users ) < self::BATCH;
		update_post_meta( $id, self::STATE, $state );
		if ( ! $state['done'] ) {
			wp_schedule_single_event( time() + 30, self::HOOK, array( (int) $id, (int) $state['last'] ) );
		} else {
			/**
			 * Fires after the reminders of a live class went out.
			 *
			 * @param int   $id    Session.
			 * @param array $state whatsapp, email and failed counts.
			 */
			do_action( 'yalla_lms_live_reminders_sent', (int) $id, $state );
		}
	}

	/** "on 1 Dec at 19:00 (Africa/Cairo, UTC+02:00)". */
	public static function when_text( array $s ) {
		$zone = new \DateTimeZone( $s['timezone'] );
		/* translators: 1: date 2: time 3: time zone */
		return sprintf( __( 'on %1$s at %2$s (%3$s)', 'yalla-lms' ), wp_date( 'j M Y', $s['starts_at'], $zone ), wp_date( 'H:i', $s['starts_at'], $zone ), str_replace( '_', ' ', $s['timezone'] ) . ', ' . Schedule::offset_label( $s['starts_at'], $s['timezone'] ) );
	}
}
