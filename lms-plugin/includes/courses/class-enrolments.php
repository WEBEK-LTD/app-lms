<?php
/**
 * Enrolments and progress.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

use YallaLMS\Core\Installer;

defined( 'ABSPATH' ) || exit;

final class Enrolments {

	const ACTIVE = array( 'active', 'completed' );

	/** @var bool While true (an admin's bulk change with notifications off), students aren't told. */
	private static $quiet = false;

	/** @var bool While true (an admin's bulk change), the course team isn't emailed once per student. */
	private static $bulk = false;

	/** Whether students are left untold right now (see as_bulk()). */
	public static function quiet() {
		return self::$quiet;
	}

	/** Whether an admin's bulk change is running (see as_bulk()). */
	public static function bulk() {
		return self::$bulk;
	}

	/**
	 * Runs an admin's bulk change: no per-student emails to the course team, and with
	 * $notify false no email, WhatsApp, bell or app notification to the students either.
	 *
	 * @param callable $work   The work.
	 * @param bool     $notify Whether students are told.
	 * @return mixed What $fn returns.
	 */
	public static function as_bulk( callable $work, $notify ) {
		$q           = self::$quiet;
		$b           = self::$bulk;
		self::$quiet = ! $notify;
		self::$bulk  = true;
		try {
			return $work();
		} finally {
			self::$quiet = $q;
			self::$bulk  = $b;
		}
	}

	private static function t( $name ) {
		return Installer::table( $name );
	}

	/** Row for a user and course, or null. Expired enrolments are marked on read. */
	public static function get( $user_id, $course_id ) {
		global $wpdb;
		$row = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . self::t( 'enrolments' ) . ' WHERE user_id = %d AND course_id = %d', $user_id, $course_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		if ( $row && 'active' === $row['status'] && $row['expires_at'] && strtotime( $row['expires_at'] . ' UTC' ) < time() ) {
			$wpdb->update( self::t( 'enrolments' ), array( 'status' => 'expired' ), array( 'id' => $row['id'] ) ); // phpcs:ignore WordPress.DB
			$row['status'] = 'expired';
			do_action( 'yalla_lms_enrolment_expired', (int) $user_id, (int) $course_id );
		}
		return $row ? $row : null;
	}

	public static function is_enrolled( $user_id, $course_id ) {
		if ( ! $user_id ) {
			return false;
		}
		$row = self::get( $user_id, $course_id );
		return $row && in_array( $row['status'], self::ACTIVE, true );
	}

	/**
	 * Can this user open the course's content? Enrolled students, the course
	 * team, admins, and anyone for public courses.
	 */
	public static function can_learn( $user_id, $course_id ) {
		if ( Course::get( $course_id, 'public' ) ) {
			return true;
		}
		if ( ! $user_id ) {
			// Settings › Login › Who Must Sign In = Nobody: free courses open without an account.
			return \YallaLMS\Auth\Login_Page::guest_can_learn( $course_id );
		}
		// Settings › Course › Course Content Access: the course team and admins skip enrolment (off: they preview as students).
		if ( Staff_Preview::can_skip( $user_id, $course_id ) ) {
			return true;
		}
		return self::is_enrolled( $user_id, $course_id );
	}

	/**
	 * Enrols a user. Checks the course rules unless $force (orders and admins).
	 *
	 * @param string $source free | order | manual | subscription | bundle | import.
	 * @return array|\WP_Error The enrolment row.
	 */
	public static function enrol( $user_id, $course_id, $source = 'free', $order_id = 0, $force = false ) {
		global $wpdb;
		if ( ! Course::is_course( $course_id ) || ! get_userdata( $user_id ) ) {
			return new \WP_Error( 'not_found', __( 'Course or student not found.', 'yalla-lms' ) );
		}
		$existing = self::get( $user_id, $course_id );
		if ( $existing && in_array( $existing['status'], self::ACTIVE, true ) ) {
			return $existing;
		}
		if ( ! $force ) {
			$open = Course::enrolment_open( $course_id );
			if ( is_wp_error( $open ) ) {
				return $open;
			}
			if ( 'free' === $source && ! Course::is_free( $course_id ) ) {
				return new \WP_Error( 'paid', __( 'This is a paid course. Buy it to enrol.', 'yalla-lms' ) );
			}
			$missing = self::missing_prerequisites( $user_id, $course_id );
			if ( $missing ) {
				/* translators: %s: course titles */
				return new \WP_Error( 'prerequisites', sprintf( __( 'Finish these courses first: %s', 'yalla-lms' ), implode( ', ', array_map( 'get_the_title', $missing ) ) ), array( 'courses' => $missing ) );
			}
		}
		$now    = gmdate( 'Y-m-d H:i:s' );
		$days   = (int) Course::get( $course_id, 'expiry_days' );
		$values = array(
			'user_id'       => $user_id,
			'course_id'     => $course_id,
			'status'        => 'active',
			'source'        => sanitize_key( $source ),
			'order_id'      => (int) $order_id,
			'enrolled_at'   => $now,
			'expires_at'    => $days ? gmdate( 'Y-m-d H:i:s', time() + $days * DAY_IN_SECONDS ) : null,
			'last_activity' => $now,
		);
		if ( $existing ) {
			// Re-enrolment after cancel/expiry keeps progress.
			unset( $values['user_id'], $values['course_id'] );
			$wpdb->update( self::t( 'enrolments' ), $values, array( 'id' => $existing['id'] ) ); // phpcs:ignore WordPress.DB
		} else {
			$wpdb->insert( self::t( 'enrolments' ), $values ); // phpcs:ignore WordPress.DB
		}
		$row = self::get( $user_id, $course_id );
		/**
		 * Fires when a student is enrolled.
		 *
		 * @param int    $user_id   Student.
		 * @param int    $course_id Course.
		 * @param string $source    How.
		 * @param int    $order_id  Order, when bought.
		 */
		do_action( 'yalla_lms_enrolled', (int) $user_id, (int) $course_id, $source, (int) $order_id );
		return $row;
	}

	public static function cancel( $user_id, $course_id, $status = 'cancelled' ) {
		global $wpdb;
		$wpdb->update(
			self::t( 'enrolments' ),
			array( 'status' => in_array( $status, array( 'cancelled', 'refunded', 'expired' ), true ) ? $status : 'cancelled' ),
			array(
				'user_id'   => $user_id,
				'course_id' => $course_id,
			)
		); // phpcs:ignore WordPress.DB
		do_action( 'yalla_lms_enrolment_cancelled', (int) $user_id, (int) $course_id, $status );
	}

	/** Courses listed as prerequisites that the user hasn't completed. */
	public static function missing_prerequisites( $user_id, $course_id ) {
		$need = (array) Course::get( $course_id, 'prerequisites' );
		$out  = array();
		foreach ( $need as $c ) {
			$row = $user_id ? self::get( $user_id, $c ) : null;
			if ( ! $row || 'completed' !== $row['status'] ) {
				$out[] = (int) $c;
			}
		}
		return $out;
	}

	/** Course ids for a user, by status filter: all | active | completed. */
	public static function courses_of( $user_id, $filter = 'all' ) {
		global $wpdb;
		$where = 'all' === $filter ? "status IN ('active','completed')" : ( 'completed' === $filter ? "status = 'completed'" : "status = 'active'" );
		return array_map( 'intval', (array) $wpdb->get_col( $wpdb->prepare( 'SELECT course_id FROM ' . self::t( 'enrolments' ) . " WHERE user_id = %d AND {$where} ORDER BY last_activity DESC", $user_id ) ) ); // phpcs:ignore WordPress.DB
	}

	/* ---------------------------------------------------------------- progress */

	public static function item_status( $user_id, $type, $id ) {
		global $wpdb;
		return (string) $wpdb->get_var( $wpdb->prepare( 'SELECT status FROM ' . self::t( 'progress' ) . ' WHERE user_id = %d AND item_type = %s AND item_id = %d', $user_id, $type, $id ) ); // phpcs:ignore WordPress.DB
	}

	/** [ "lesson:12" => "completed", … ] for one course. */
	public static function progress_map( $user_id, $course_id ) {
		global $wpdb;
		$rows = $wpdb->get_results( $wpdb->prepare( 'SELECT item_type, item_id, status, position FROM ' . self::t( 'progress' ) . ' WHERE user_id = %d AND course_id = %d', $user_id, $course_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$out  = array();
		foreach ( (array) $rows as $r ) {
			$out[ $r['item_type'] . ':' . $r['item_id'] ] = $r['status'];
		}
		return $out;
	}

	/** Records that a student opened an item (and the video position, if any). */
	public static function touch( $user_id, $course_id, $type, $id, $position = null ) {
		global $wpdb;
		$t   = self::t( 'progress' );
		$now = gmdate( 'Y-m-d H:i:s' );
		$row = $wpdb->get_row( $wpdb->prepare( "SELECT id, status FROM {$t} WHERE user_id = %d AND item_type = %s AND item_id = %d", $user_id, $type, $id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		if ( $row ) {
			$data = array( 'updated_at' => $now );
			if ( null !== $position ) {
				$data['position'] = max( 0, (int) $position );
			}
			$wpdb->update( $t, $data, array( 'id' => $row['id'] ) ); // phpcs:ignore WordPress.DB
		} else {
			$wpdb->insert(
				$t,
				array(
					'user_id'    => $user_id,
					'course_id'  => $course_id,
					'item_type'  => $type,
					'item_id'    => $id,
					'status'     => 'started',
					'position'   => max( 0, (int) $position ),
					'updated_at' => $now,
				)
			); // phpcs:ignore WordPress.DB
		}
		$wpdb->update(
			self::t( 'enrolments' ),
			array(
				'last_item_id'  => $id,
				'last_activity' => $now,
			),
			array(
				'user_id'   => $user_id,
				'course_id' => $course_id,
			)
		); // phpcs:ignore WordPress.DB
	}

	/** Marks an item complete and updates the course percentage (and completion). */
	public static function complete_item( $user_id, $course_id, $type, $id ) {
		global $wpdb;
		$t   = self::t( 'progress' );
		$now = gmdate( 'Y-m-d H:i:s' );
		self::touch( $user_id, $course_id, $type, $id );
		$wpdb->update(
			$t,
			array(
				'status'       => 'completed',
				'completed_at' => $now,
			),
			array(
				'user_id'   => $user_id,
				'item_type' => $type,
				'item_id'   => $id,
			)
		); // phpcs:ignore WordPress.DB
		do_action( 'yalla_lms_item_completed', (int) $user_id, (int) $course_id, $type, (int) $id );
		return self::recalculate( $user_id, $course_id );
	}

	/** Percentage of published items completed; completes the course when the rules say so. */
	public static function recalculate( $user_id, $course_id ) {
		global $wpdb;
		$items = Curriculum::items( $course_id );
		$map   = self::progress_map( $user_id, $course_id );
		$done  = 0;
		foreach ( $items as $i ) {
			if ( isset( $map[ $i['type'] . ':' . $i['id'] ] ) && 'completed' === $map[ $i['type'] . ':' . $i['id'] ] ) {
				++$done;
			}
		}
		$pct = $items ? (int) floor( $done * 100 / count( $items ) ) : 0;
		$wpdb->update(
			self::t( 'enrolments' ),
			array( 'progress' => $pct ),
			array(
				'user_id'   => $user_id,
				'course_id' => $course_id,
			)
		); // phpcs:ignore WordPress.DB
		if ( 100 === $pct && yalla_lms()->settings()->enabled( 'course.auto_complete_course_on_all_lesson_completion' ) ) {
			self::complete_course( $user_id, $course_id );
		}
		return $pct;
	}

	/**
	 * Completes the course. With the "Strict" completion process, every item
	 * (exams passed, assignments graded) has to be complete first.
	 *
	 * @return true|\WP_Error
	 */
	public static function complete_course( $user_id, $course_id ) {
		global $wpdb;
		$row = self::get( $user_id, $course_id );
		if ( ! $row || 'active' !== $row['status'] ) {
			return $row && 'completed' === $row['status'] ? true : new \WP_Error( 'not_enrolled', __( 'You’re not enrolled in this course.', 'yalla-lms' ) );
		}
		if ( 'Strict' === yalla_lms()->settings()->get( 'course.course_completion_process' ) && (int) $row['progress'] < 100 ) {
			return new \WP_Error( 'incomplete', __( 'Finish every lesson, exam and assignment to complete this course.', 'yalla-lms' ) );
		}
		$wpdb->update(
			self::t( 'enrolments' ),
			array(
				'status'       => 'completed',
				'completed_at' => gmdate( 'Y-m-d H:i:s' ),
			),
			array( 'id' => $row['id'] )
		); // phpcs:ignore WordPress.DB
		/**
		 * Fires when a student completes a course (certificates, emails, Yallapp push).
		 *
		 * @param int $user_id   Student.
		 * @param int $course_id Course.
		 */
		do_action( 'yalla_lms_course_completed', (int) $user_id, (int) $course_id );
		return true;
	}

	/** Clears progress so a student can take the course again. */
	public static function reset_progress( $user_id, $course_id ) {
		global $wpdb;
		$wpdb->delete(
			self::t( 'progress' ),
			array(
				'user_id'   => $user_id,
				'course_id' => $course_id,
			)
		); // phpcs:ignore WordPress.DB
		$wpdb->update(
			self::t( 'enrolments' ),
			array(
				'status'       => 'active',
				'progress'     => 0,
				'completed_at' => null,
				'last_item_id' => 0,
			),
			array(
				'user_id'   => $user_id,
				'course_id' => $course_id,
			)
		); // phpcs:ignore WordPress.DB
		do_action( 'yalla_lms_progress_reset', (int) $user_id, (int) $course_id );
	}

	/* -------------------------------------------------------------------- drip */

	/**
	 * Is an item unlocked for this student? Returns true or a WP_Error with a
	 * human explanation and, where it applies, the unlock time.
	 *
	 * @return true|\WP_Error
	 */
	public static function unlocked( $user_id, $course_id, $type, $id ) {
		if ( ! yalla_lms()->settings()->enabled( 'drip.enable_content_drip' ) || Staff_Preview::can_skip( $user_id, $course_id ) ) {
			return true;
		}
		$drip = (string) Course::get( $course_id, 'drip' );
		if ( 'none' === $drip ) {
			return true;
		}
		$s = 'assignment' === $type ? Lesson::assignment( $id ) : ( 'lesson' === $type ? Lesson::settings( $id ) : (array) apply_filters( 'yalla_lms_item_drip', array(), $type, $id ) );
		$s = array_merge(
			array(
				'drip_days'  => 0,
				'drip_date'  => '',
				'drip_after' => array(),
			),
			$s
		);

		switch ( $drip ) {
			case 'date':
				if ( $s['drip_date'] && strtotime( $s['drip_date'] ) > current_time( 'timestamp' ) ) { // phpcs:ignore WordPress.DateTime.CurrentTimeTimestamp.Requested
					$at = strtotime( $s['drip_date'] ) - (int) ( get_option( 'gmt_offset' ) * HOUR_IN_SECONDS );
					/* translators: %s: date */
					return new \WP_Error( 'locked_date', sprintf( __( 'Unlocks on %s', 'yalla-lms' ), wp_date( get_option( 'date_format' ), $at ) ), array( 'at' => $at ) );
				}
				return true;
			case 'days':
				$row = $user_id ? self::get( $user_id, $course_id ) : null;
				if ( $s['drip_days'] && $row ) {
					$at = strtotime( $row['enrolled_at'] . ' UTC' ) + (int) $s['drip_days'] * DAY_IN_SECONDS;
					if ( $at > time() ) {
						/* translators: %s: date */
						return new \WP_Error( 'locked_days', sprintf( __( 'Unlocks on %s', 'yalla-lms' ), wp_date( get_option( 'date_format' ), $at ) ), array( 'at' => $at ) );
					}
				}
				return true;
			case 'sequential':
				$map = $user_id ? self::progress_map( $user_id, $course_id ) : array();
				foreach ( Curriculum::items( $course_id ) as $i ) {
					if ( $i['type'] === $type && (int) $i['id'] === (int) $id ) {
						return true;
					}
					// A live class happens at its own time: missing it never blocks the lessons after it.
					if ( 'live' === $i['type'] ) {
						continue;
					}
					if ( ! isset( $map[ $i['type'] . ':' . $i['id'] ] ) || 'completed' !== $map[ $i['type'] . ':' . $i['id'] ] ) {
						/* translators: %s: item title */
						return new \WP_Error( 'locked_sequence', sprintf( __( 'Finish “%s” first', 'yalla-lms' ), $i['title'] ) );
					}
				}
				return true;
			case 'prerequisites':
				$map = $user_id ? self::progress_map( $user_id, $course_id ) : array();
				foreach ( (array) $s['drip_after'] as $key ) {
					if ( ! isset( $map[ $key ] ) || 'completed' !== $map[ $key ] ) {
						list( $t, $i ) = explode( ':', $key );
						$item          = Curriculum::describe( $t, (int) $i );
						/* translators: %s: item title */
						return new \WP_Error( 'locked_prereq', sprintf( __( 'Finish “%s” first', 'yalla-lms' ), $item ? $item['title'] : $key ) );
					}
				}
				return true;
		}
		return true;
	}
}
