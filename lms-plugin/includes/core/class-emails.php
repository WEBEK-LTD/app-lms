<?php
/**
 * Settings › Email: the course emails to students, instructors and the admin.
 * Each one has its own switch; students can also turn emails off in their
 * account. WhatsApp messages (Notifier, priority 5) go out first.
 *
 * Emails sent by other modules (exam results, grades, answers, announcements,
 * certificates, instructor applications) check their switch with Emails::on().
 *
 * @package YallaLMS
 */

namespace YallaLMS\Core;

use YallaLMS\Auth\Account;
use YallaLMS\Courses\Course;
use YallaLMS\Courses\Enrolments;
use YallaLMS\Courses\Learning;
use YallaLMS\Courses\Post_Types;
use YallaLMS\Admin\Yalla_Admin;

defined( 'ABSPATH' ) || exit;

final class Emails {

	const RATE_HOOK = 'yalla_lms_rate_course_email';

	public function register() {
		add_action( 'yalla_lms_enrolled', array( $this, 'enrolled' ), 20, 4 );
		add_action( 'yalla_lms_course_completed', array( $this, 'completed' ), 20, 2 );
		add_action( 'yalla_lms_item_completed', array( $this, 'item_completed' ), 20, 4 );
		add_action( 'yalla_lms_enrolment_cancelled', array( $this, 'removed' ), 20, 3 );
		add_action( 'yalla_lms_enrolment_expired', array( $this, 'expired' ), 20, 2 );
		add_action( 'yalla_lms_qa_posted', array( $this, 'question' ), 20, 3 );
		add_action( 'yalla_lms_exam_submitted', array( $this, 'exam_submitted' ), 20 );
		add_action( 'yalla_lms_assignment_submitted', array( $this, 'assignment_submitted' ), 20 );
		add_action( 'transition_post_status', array( $this, 'status_changed' ), 20, 3 );
		add_action( self::RATE_HOOK, array( $this, 'rate' ), 10, 2 );
		add_action( 'yalla_lms_account_tasks', array( $this, 'expire_enrolments' ) );
	}

	/**
	 * Is this email switched on? For student emails, also respects the student's
	 * own "Emails" preference.
	 *
	 * @param string $key     Key after "email.", e.g. student_emails_course_enrolled.
	 * @param int    $user_id Student, for student emails.
	 * @return bool
	 */
	public static function on( $key, $user_id = 0 ) {
		if ( ! yalla_lms()->settings()->get( 'email.' . $key, true ) ) {
			return false;
		}
		return ! ( $user_id && 0 === strpos( $key, 'student_' ) && Account::muted( $user_id, 'email' ) );
	}

	/** The site's own language (Settings › General), never the visitor's. */
	public static function site_locale() {
		$l = (string) get_option( 'WPLANG' );
		return '' !== $l ? $l : 'en_US';
	}

	/** A person's language: their profile language, else the site's (never the language of whoever is browsing). */
	public static function person_locale( $user_id ) {
		$own = $user_id ? (string) get_user_meta( (int) $user_id, 'locale', true ) : '';
		return '' !== $own ? $own : self::site_locale();
	}

	/**
	 * Switches to a person's language for what is written next; restore_previous_locale() when true.
	 *
	 * @param int $user_id Person.
	 * @return bool Whether the locale was switched.
	 */
	public static function switch_to_person( $user_id ) {
		return function_exists( 'switch_to_locale' ) && switch_to_locale( self::person_locale( $user_id ) );
	}

	/**
	 * Runs $send in the language of the person an email goes to (found by address; the
	 * site's language for an address with no account), so a note to the admin isn't
	 * written in the language of the student or instructor whose action sent it.
	 *
	 * @param string   $email Address.
	 * @param callable $send  What builds and sends the email.
	 * @return mixed What $send returns.
	 */
	public static function as_recipient( $email, callable $send ) {
		$u  = is_email( $email ) ? get_user_by( 'email', $email ) : null;
		$sw = self::switch_to_person( $u ? $u->ID : 0 );
		try {
			return call_user_func( $send );
		} finally {
			if ( $sw ) {
				restore_previous_locale();
			}
		}
	}

	/** Sends a student email when its switch is on. */
	public static function to_student( $user_id, $key, $subject, $body ) {
		// The bell, for student emails no other notification covers.
		\YallaLMS\Notifications\Center::from_student_email( (int) $user_id, $key, $subject, $body );
		$u = get_userdata( (int) $user_id );
		if ( ! $u || ! is_email( $u->user_email ) || ! self::on( $key, $u->ID ) ) {
			return false;
		}
		return Mailer::send( $u->user_email, $subject, $body );
	}

	/**
	 * Sends an email to a course's instructors (author and co-instructors), each one
	 * written in that instructor's own language (their profile language, else the site's,
	 * never the student's).
	 *
	 * @param int      $course_id Course.
	 * @param string   $key       Email key.
	 * @param callable $build     Returns array( subject, body ); called once per recipient, in their language.
	 * @param int      $except    Person left out (the student who acted).
	 */
	private static function to_team( $course_id, $key, callable $build, $except = 0 ) {
		$send = self::on( $key );
		foreach ( array_unique( array_map( 'intval', Course::team( $course_id ) ) ) as $uid ) {
			if ( $uid === (int) $except || ! get_userdata( $uid ) ) {
				continue;
			}
			$sw = self::switch_to_person( $uid );
			try {
				list( $subject, $body ) = call_user_func( $build );
				// The bell in Yalla Admin, whatever the email switch says.
				\YallaLMS\Notifications\Center::from_email( $uid, $key, $subject, $body );
				$u = get_userdata( $uid );
				if ( $send && $u && is_email( $u->user_email ) ) {
					Mailer::send( $u->user_email, $subject, $body );
				}
			} finally {
				if ( $sw ) {
					restore_previous_locale();
				}
			}
		}
	}

	private static function first_name( $user_id ) {
		$u = get_userdata( (int) $user_id );
		return $u ? ( $u->first_name ? $u->first_name : $u->display_name ) : '';
	}

	private static function name( $user_id ) {
		$u = get_userdata( (int) $user_id );
		return $u ? $u->display_name : __( 'A student', 'yalla-lms' );
	}

	/* ---------------------------------------------------------------- events */

	public function enrolled( $user_id, $course_id, $source = '', $order_id = 0 ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- the action's arguments.
		$title = get_the_title( $course_id );
		if ( ! Enrolments::quiet() ) {
			self::to_student(
				$user_id,
				'student_emails_course_enrolled',
				/* translators: %s: course */
				sprintf( __( 'You’re enrolled in “%s”', 'yalla-lms' ), $title ),
				/* translators: 1: name 2: course 3: link */
				sprintf( __( "Hi %1\$s,\n\nYou’re enrolled in “%2\$s”. Start learning here:\n%3\$s", 'yalla-lms' ), self::first_name( $user_id ), $title, Learning::resume_url( (int) $user_id, (int) $course_id ) )
			);
		}
		if ( Enrolments::bulk() ) {
			return; // An admin enrolled many students at once: no email to the team for each one.
		}
		self::to_team(
			$course_id,
			'instructor_emails_student_enrolled',
			function () use ( $user_id, $title, $course_id ) {
				return array(
					/* translators: 1: student 2: course */
					sprintf( __( '%1$s enrolled in “%2$s”', 'yalla-lms' ), self::name( $user_id ), $title ),
					/* translators: 1: student 2: course 3: link */
					sprintf( __( "%1\$s enrolled in “%2\$s”.\n\nSee your students:\n%3\$s", 'yalla-lms' ), self::name( $user_id ), $title, Yalla_Admin::url( 'gradebook', array( 'course' => (int) $course_id ) ) ), // The course's gradebook: instructors can open it, the Students screen is for admins.
				);
			},
			$user_id
		);
	}

	public function completed( $user_id, $course_id ) {
		$title = get_the_title( $course_id );
		self::to_student(
			$user_id,
			'student_emails_course_completed',
			/* translators: %s: course */
			sprintf( __( 'You completed “%s”', 'yalla-lms' ), $title ),
			/* translators: 1: name 2: course 3: link */
			sprintf( __( "Well done, %1\$s!\n\nYou completed “%2\$s”. Your course stays open for review:\n%3\$s", 'yalla-lms' ), self::first_name( $user_id ), $title, get_permalink( $course_id ) )
		);
		self::to_team(
			$course_id,
			'instructor_emails_student_completed_course',
			function () use ( $user_id, $title ) {
				return array(
					/* translators: 1: student 2: course */
					sprintf( __( '%1$s completed “%2$s”', 'yalla-lms' ), self::name( $user_id ), $title ),
					/* translators: 1: student 2: course */
					sprintf( __( '%1$s completed every lesson in “%2$s”.', 'yalla-lms' ), self::name( $user_id ), $title ),
				);
			},
			$user_id
		);
		if ( yalla_lms()->settings()->get( 'email.student_emails_rate_the_course', true ) && ! wp_next_scheduled( self::RATE_HOOK, array( (int) $user_id, (int) $course_id ) ) ) {
			// A day later, once the moment has settled.
			wp_schedule_single_event( time() + DAY_IN_SECONDS, self::RATE_HOOK, array( (int) $user_id, (int) $course_id ) );
		}
	}

	/** "Rate the course", a day after completing it, unless already reviewed. */
	public function rate( $user_id, $course_id ) {
		$reviewed = get_comments(
			array(
				'post_id' => (int) $course_id,
				'user_id' => (int) $user_id,
				'count'   => true,
				'status'  => 'all',
			)
		);
		if ( $reviewed || ! get_post( $course_id ) ) {
			return;
		}
		$title = get_the_title( $course_id );
		self::to_student(
			$user_id,
			'student_emails_rate_the_course',
			/* translators: %s: course */
			sprintf( __( 'How was “%s”?', 'yalla-lms' ), $title ),
			/* translators: 1: name 2: course 3: link */
			sprintf( __( "Hi %1\$s,\n\nYou finished “%2\$s”. A short review helps other students choose, and helps the instructor improve it:\n%3\$s", 'yalla-lms' ), self::first_name( $user_id ), $title, get_permalink( $course_id ) . '#reviews' )
		);
	}

	public function item_completed( $user_id, $course_id, $type, $id ) {
		if ( 'lesson' !== $type ) {
			return;
		}
		self::to_team(
			$course_id,
			'instructor_emails_student_completed_lesson',
			function () use ( $user_id, $id, $course_id ) {
				return array(
					/* translators: 1: student 2: lesson */
					sprintf( __( '%1$s completed “%2$s”', 'yalla-lms' ), self::name( $user_id ), get_the_title( $id ) ),
					/* translators: 1: student 2: lesson 3: course */
					sprintf( __( '%1$s completed the lesson “%2$s” in “%3$s”.', 'yalla-lms' ), self::name( $user_id ), get_the_title( $id ), get_the_title( $course_id ) ),
				);
			},
			$user_id
		);
	}

	public function removed( $user_id, $course_id, $status = 'cancelled' ) {
		if ( 'expired' === $status || Enrolments::quiet() ) {
			return; // The expiry email covers it.
		}
		$title = get_the_title( $course_id );
		self::to_student(
			$user_id,
			'student_emails_removed_from_course',
			/* translators: %s: course */
			sprintf( __( 'Your access to “%s” ended', 'yalla-lms' ), $title ),
			'refunded' === $status
				/* translators: 1: name 2: course */
				? sprintf( __( "Hi %1\$s,\n\nYour order for “%2\$s” was refunded, so the course is no longer in your account.", 'yalla-lms' ), self::first_name( $user_id ), $title )
				/* translators: 1: name 2: course */
				: sprintf( __( "Hi %1\$s,\n\nYou were removed from “%2\$s”. If you think this is a mistake, reply to this email.", 'yalla-lms' ), self::first_name( $user_id ), $title )
		);
	}

	public function expired( $user_id, $course_id ) {
		$title = get_the_title( $course_id );
		self::to_student(
			$user_id,
			'student_emails_enrollment_expired',
			/* translators: %s: course */
			sprintf( __( 'Your access to “%s” has expired', 'yalla-lms' ), $title ),
			/* translators: 1: name 2: course 3: link */
			sprintf( __( "Hi %1\$s,\n\nYour access to “%2\$s” has expired. You can enrol again from the course page:\n%3\$s", 'yalla-lms' ), self::first_name( $user_id ), $title, get_permalink( $course_id ) )
		);
	}

	/** Expiry is noticed when a student opens the course; this catches the others once a day. */
	public function expire_enrolments() {
		global $wpdb;
		$rows = (array) $wpdb->get_results( $wpdb->prepare( 'SELECT user_id, course_id FROM ' . Installer::table( 'enrolments' ) . " WHERE status = 'active' AND expires_at IS NOT NULL AND expires_at < %s LIMIT 500", gmdate( 'Y-m-d H:i:s' ) ), ARRAY_A ); // phpcs:ignore WordPress.DB
		foreach ( $rows as $r ) {
			\YallaLMS\Courses\Enrolments::get( (int) $r['user_id'], (int) $r['course_id'] );
		}
	}

	/** New question → instructors. (Answers to students are sent by Community.) */
	public function question( $id, $course_id, $parent_id ) {
		if ( $parent_id ) {
			return;
		}
		$uid = get_current_user_id();
		self::to_team(
			$course_id,
			'instructor_emails_new_question_in_q_and_a',
			function () use ( $uid, $course_id ) {
				return array(
					/* translators: %s: course */
					sprintf( __( 'New question in “%s”', 'yalla-lms' ), get_the_title( $course_id ) ),
					/* translators: 1: student 2: course 3: link */
					sprintf( __( "%1\$s asked a question in “%2\$s”.\n\nAnswer it here:\n%3\$s", 'yalla-lms' ), self::name( $uid ), get_the_title( $course_id ), Yalla_Admin::url( 'qa' ) ),
				);
			},
			$uid
		);
	}

	/** An exam waiting for manual grading (essays) → instructors. */
	public function exam_submitted( $a ) {
		if ( empty( $a['pending'] ) || 'pending' !== $a['status'] || empty( $a['course_id'] ) ) {
			return;
		}
		self::to_team(
			(int) $a['course_id'],
			'instructor_emails_essay_waiting_for_grading',
			function () use ( $a ) {
				return array(
					/* translators: %s: exam */
					sprintf( __( 'Answers to grade in “%s”', 'yalla-lms' ), get_the_title( (int) $a['exam_id'] ) ),
					/* translators: 1: student 2: exam 3: link */
					sprintf( __( "%1\$s finished “%2\$s”. Some answers need your grade:\n%3\$s", 'yalla-lms' ), self::name( (int) $a['user_id'] ), get_the_title( (int) $a['exam_id'] ), admin_url( 'admin.php?page=yalla&view=results&attempt=' . (int) $a['id'] ) ),
				);
			},
			(int) $a['user_id']
		);
	}

	public function assignment_submitted( $row ) {
		if ( empty( $row['course_id'] ) ) {
			return;
		}
		self::to_team(
			(int) $row['course_id'],
			'instructor_emails_assignment_submitted',
			function () use ( $row ) {
				return array(
					/* translators: %s: assignment */
					sprintf( __( 'New submission: “%s”', 'yalla-lms' ), get_the_title( (int) $row['assignment_id'] ) ),
					/* translators: 1: student 2: assignment 3: link */
					sprintf( __( "%1\$s submitted “%2\$s”.\n\nGrade it here:\n%3\$s", 'yalla-lms' ), self::name( (int) $row['user_id'] ), get_the_title( (int) $row['assignment_id'] ), Yalla_Admin::url( 'assignments' ) ),
				);
			},
			(int) $row['user_id']
		);
	}

	/**
	 * A course sent for review → admin. A lesson published in a live course → its students.
	 *
	 * @param string   $new_status New status.
	 * @param string   $old_status Old status.
	 * @param \WP_Post $post       Post.
	 */
	public function status_changed( $new_status, $old_status, $post ) {
		if ( $new_status === $old_status ) {
			return;
		}
		if ( Post_Types::COURSE === $post->post_type && 'pending' === $new_status ) {
			// The bell in Yalla Admin for every administrator.
			foreach ( get_users(
				array(
					'role'   => 'administrator',
					'fields' => 'ID',
					'number' => 20,
				)
			) as $admin_id ) {
				/* translators: %s: course */
				\YallaLMS\Notifications\Center::from_email( (int) $admin_id, 'admin_emails_course_submitted_for_review', sprintf( __( 'Course waiting for review: “%s”', 'yalla-lms' ), $post->post_title ), Yalla_Admin::url( 'courses' ) );
			}
		}
		if ( Post_Types::COURSE === $post->post_type && 'pending' === $new_status && self::on( 'admin_emails_course_submitted_for_review' ) && is_email( get_option( 'admin_email' ) ) ) {
			self::as_recipient(
				get_option( 'admin_email' ),
				function () use ( $post ) {
					return Mailer::send(
						get_option( 'admin_email' ),
						/* translators: %s: course */
						sprintf( __( 'Course waiting for review: “%s”', 'yalla-lms' ), $post->post_title ),
						/* translators: 1: instructor 2: course 3: link */
						sprintf( __( "%1\$s sent “%2\$s” for review.\n\nReview it here:\n%3\$s", 'yalla-lms' ), self::name( (int) $post->post_author ), $post->post_title, Yalla_Admin::url( 'courses' ) )
					);
				}
			);
		}
		if ( Post_Types::LESSON === $post->post_type && 'publish' === $new_status && in_array( $old_status, array( 'draft', 'pending', 'future', 'auto-draft' ), true ) && yalla_lms()->settings()->get( 'email.student_emails_new_lesson_published', false ) ) {
			$course = (int) get_post_meta( $post->ID, '_yl_course_id', true );
			if ( ! $course || 'publish' !== get_post_status( $course ) ) {
				return;
			}
			global $wpdb;
			$users = $wpdb->get_col( $wpdb->prepare( 'SELECT user_id FROM ' . Installer::table( 'enrolments' ) . " WHERE course_id = %d AND status = 'active'", $course ) ); // phpcs:ignore WordPress.DB
			foreach ( (array) $users as $uid ) {
				self::to_student(
					$uid,
					'student_emails_new_lesson_published',
					/* translators: 1: course 2: lesson */
					sprintf( __( 'New in “%1$s”: %2$s', 'yalla-lms' ), get_the_title( $course ), $post->post_title ),
					/* translators: 1: name 2: lesson 3: course 4: link */
					sprintf( __( "Hi %1\$s,\n\nA new lesson, “%2\$s”, was added to “%3\$s”:\n%4\$s", 'yalla-lms' ), self::first_name( $uid ), $post->post_title, get_the_title( $course ), get_permalink( $post ) )
				);
			}
		}
	}
}
