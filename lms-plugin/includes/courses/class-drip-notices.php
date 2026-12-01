<?php
/**
 * Settings › Content Drip › Notify When Content Unlocks: tells students when a
 * lesson or assignment of a "by date" or "days after enrolment" course opens.
 *
 * An hourly event looks at each active enrolment of those courses and sends one
 * message per student and course with every item that opened since the last
 * message (by email and/or WhatsApp). Items already announced are remembered per
 * enrolment, so nothing is sent twice; items open at enrolment, or that opened more
 * than two days ago, are never announced. In-order and after-chosen-items courses
 * open as the student works, so they are not announced.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

use YallaLMS\Core\Installer;

defined( 'ABSPATH' ) || exit;

final class Drip_Notices {

	const HOOK = 'yalla_lms_drip_notices';

	/** User meta (per course): item keys already announced. */
	const SENT = '_yl_drip_sent_';

	public function register() {
		add_action( self::HOOK, array( __CLASS__, 'run' ) );
		add_action( 'init', array( $this, 'schedule' ) );
	}

	public function schedule() {
		if ( ! wp_next_scheduled( self::HOOK ) ) {
			wp_schedule_event( time() + 5 * MINUTE_IN_SECONDS, 'hourly', self::HOOK );
		}
	}

	/**
	 * The unlock time of an item for a student (Unix time), or 0 when it has none.
	 *
	 * @param string $drip        Course drip type (date | days).
	 * @param array  $s           Item drip settings (drip_date in site time, drip_days).
	 * @param int    $enrolled_at Enrolment time (Unix).
	 * @param int    $offset      Site's UTC offset in seconds.
	 * @return int
	 */
	public static function unlock_time( $drip, array $s, $enrolled_at, $offset ) {
		if ( 'date' === $drip && ! empty( $s['drip_date'] ) ) {
			$t = strtotime( (string) $s['drip_date'] . ' UTC' );
			return $t ? $t - (int) $offset : 0;
		}
		if ( 'days' === $drip && ! empty( $s['drip_days'] ) && $enrolled_at ) {
			return (int) $enrolled_at + (int) $s['drip_days'] * DAY_IN_SECONDS;
		}
		return 0;
	}

	/**
	 * Items of a course that have opened for an enrolment by $now and aren't announced yet.
	 *
	 * @param int   $course_id Course.
	 * @param array $row       Enrolment.
	 * @param int   $now       Unix time.
	 * @param array $sent      Keys already announced.
	 * @return array Items (type, id, title, url, key).
	 */
	public static function opened( $course_id, array $row, $now, array $sent ) {
		$drip = (string) Course::get( $course_id, 'drip' );
		if ( ! in_array( $drip, array( 'date', 'days' ), true ) ) {
			return array();
		}
		$offset   = (int) ( get_option( 'gmt_offset' ) * HOUR_IN_SECONDS );
		$enrolled = strtotime( $row['enrolled_at'] . ' UTC' );
		$out      = array();
		foreach ( Curriculum::items( $course_id ) as $i ) {
			if ( ! in_array( $i['type'], array( 'lesson', 'assignment' ), true ) ) {
				continue;
			}
			$key = $i['type'] . ':' . $i['id'];
			$s   = 'assignment' === $i['type'] ? Lesson::assignment( $i['id'] ) : Lesson::settings( $i['id'] );
			$at  = self::unlock_time( $drip, $s, $enrolled, $offset );
			// Only items that were locked at enrolment and opened in the last two days (no old news).
			if ( $at && $at > $enrolled && $at <= $now && $at > $now - 2 * DAY_IN_SECONDS && ! in_array( $key, $sent, true ) ) {
				$out[] = array_merge( $i, array( 'key' => $key ) );
			}
		}
		return $out;
	}

	/** The hourly run. */
	public static function run() {
		$set      = yalla_lms()->settings();
		$channels = (array) $set->get( 'drip.notify_when_content_unlocks', array() );
		if ( ! $set->enabled( 'drip.enable_content_drip' ) || ! $channels ) {
			return 0;
		}
		global $wpdb;
		$courses    = get_posts(
			array(
				'post_type'      => Post_Types::COURSE,
				'post_status'    => 'publish',
				'posts_per_page' => -1,
				'fields'         => 'ids',
				'no_found_rows'  => true,
			)
		);
		$sent_count = 0;
		$now        = time();
		foreach ( $courses as $cid ) {
			if ( ! in_array( (string) Course::get( $cid, 'drip' ), array( 'date', 'days' ), true ) ) {
				continue;
			}
			$rows = $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . Installer::table( 'enrolments' ) . " WHERE course_id = %d AND status = 'active'", $cid ), ARRAY_A ); // phpcs:ignore WordPress.DB
			foreach ( (array) $rows as $row ) {
				$uid  = (int) $row['user_id'];
				$sent = (array) get_user_meta( $uid, self::SENT . (int) $cid, true );
				$new  = self::opened( (int) $cid, $row, $now, $sent );
				if ( ! $new ) {
					continue;
				}
				update_user_meta( $uid, self::SENT . (int) $cid, array_values( array_unique( array_merge( $sent, wp_list_pluck( $new, 'key' ) ) ) ) );
				// In the student's own language (their profile language, else the site's).
				\YallaLMS\Core\Notifier::learner_locale( array( $uid ), 0 );
				$sent_count += self::notify( $uid, (int) $cid, $new, $channels ) ? 1 : 0;
				\YallaLMS\Core\Notifier::restore_locale();
			}
		}
		return $sent_count;
	}

	/**
	 * Tells one student (WhatsApp first, then email).
	 *
	 * @return bool Whether anything was sent.
	 */
	private static function notify( $user_id, $course_id, array $items, array $channels ) {
		$u = get_userdata( $user_id );
		if ( ! $u ) {
			return false;
		}
		$course = get_the_title( $course_id );
		$first  = $items[0];
		$titles = implode( ', ', wp_list_pluck( $items, 'title' ) );
		$text   = 1 === count( $items )
			/* translators: 1: lesson 2: course 3: link */
			? sprintf( __( '“%1$s” in “%2$s” is open now: %3$s', 'yalla-lms' ), $first['title'], $course, $first['url'] )
			/* translators: 1: lessons 2: course 3: link */
			: sprintf( __( 'New in “%2$s”: %1$s. Start here: %3$s', 'yalla-lms' ), $titles, $course, $first['url'] );
		$done  = false;
		$set   = yalla_lms()->settings();
		$muted = function ( $ch ) use ( $user_id ) {
			return class_exists( '\YallaLMS\Auth\Account' ) && \YallaLMS\Auth\Account::muted( $user_id, $ch );
		};
		// On-site (and browser push) and the app: in addition to WhatsApp or email.
		$note = array(
			/* translators: %s: course */
			'title'     => 1 === count( $items ) ? sprintf( __( '“%1$s” is open now', 'yalla-lms' ), $first['title'] ) : sprintf( __( 'New lessons are open in “%s”', 'yalla-lms' ), $course ),
			'body'      => 1 === count( $items ) ? $course : $titles,
			'url'       => $first['url'],
			'icon'      => 'calendar-days',
			'course_id' => (int) $course_id,
			'item_id'   => (int) $first['id'],
		);
		if ( in_array( 'On-site', $channels, true ) || in_array( 'Push (app)', $channels, true ) ) {
			$done = (bool) \YallaLMS\Notifications\Center::send(
				$user_id,
				'drip',
				$note,
				array(
					'onsite' => in_array( 'On-site', $channels, true ),
					'app'    => in_array( 'Push (app)', $channels, true ),
				)
			) || $done;
		}
		/**
		 * Fires when lessons of a course open for a student (content drip).
		 *
		 * @param int   $item_id   First item that opened.
		 * @param int   $course_id Course.
		 * @param int   $user_id   Student.
		 * @param array $items     Every item that opened.
		 */
		do_action( 'yalla_lms_content_unlocked', (int) $first['id'], (int) $course_id, (int) $user_id, $items );
		if ( in_array( 'WhatsApp', $channels, true ) && $set->enabled( 'notifications.whatsapp_notifications_waabek' ) && $set->get( 'notifications.send_on_whatsapp_content_unlocked', true ) && yalla_lms()->waabek() && ! $muted( 'whatsapp' ) ) {
			$phone = preg_replace( '/\D/', '', (string) get_user_meta( $user_id, \YallaLMS\Auth\Phone::META, true ) );
			if ( '' !== $phone ) {
				$done = ! is_wp_error( yalla_lms()->waabek()->send_message( '+' . $phone, $text ) ) || $done;
			}
		}
		if ( in_array( 'Email', $channels, true ) && is_email( $u->user_email ) && ! $muted( 'email' ) ) {
			/* translators: %s: course */
			$subject = sprintf( __( 'New lessons are open in “%s”', 'yalla-lms' ), $course );
			$done    = \YallaLMS\Core\Mailer::send( $u->user_email, $subject, $text ) || $done;
		}
		return $done;
	}
}
