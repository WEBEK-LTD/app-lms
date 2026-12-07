<?php
/**
 * Where every student and staff notification goes besides WhatsApp and email:
 *
 * - On-site (Settings › Notifications › On-site Notifications): a row in the bell.
 * - Browser push (Settings › Notifications › Browser Push Notifications): the same
 *   row pushed to the person's browsers that turned notifications on.
 * - App push (Settings › Mobile App): the action `yalla_lms_app_push`, which the
 *   Yallapp plugin is to listen to and send to the person's phones. The Yallapp
 *   app doesn't receive these yet, so the push choices that are only about the
 *   app (announcements, live reminders, content drip) are off by default and
 *   say so; the action keeps firing whenever they are on.
 *
 * It listens to the same events the WhatsApp Notifier and the emails use:
 * enrolled, course completed, exam result (and graded by hand), assignment graded,
 * certificate issued, announcement, Q&A answer, order paid and membership renewal.
 * Content drip and live class reminders call send() themselves, with their own
 * channel choices (Settings › Content Drip and Zoom & Meet).
 *
 * Staff get these in the Yalla Admin bell, each in their own language: a paid order
 * with courses (administrators and the courses' instructors), a withdrawal request
 * (administrators) and its outcome (the instructor), and an instructor application
 * (administrators) and its approval or decline (the applicant).
 *
 * Each student's mute choice is kept (Account::muted( $id, 'onsite' )).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Notifications;

use YallaLMS\Core\Installer;
use YallaLMS\Courses\Learning;
use YallaLMS\Courses\Dashboard;
use YallaLMS\Courses\Enrolments;

defined( 'ABSPATH' ) || exit;

final class Center {

	/** The documented action the Yallapp plugin listens to for phone pushes. */
	const APP_PUSH = 'yalla_lms_app_push';

	public function register() {
		add_action( 'yalla_lms_enrolled', $this->for_user( 'enrolled', 0 ), 15, 4 );
		add_action( 'yalla_lms_course_completed', $this->for_user( 'completed', 0 ), 15, 2 );
		add_action( 'yalla_lms_exam_result', $this->for_user( 'exam_result', 'user_id' ), 15 );
		add_action( 'yalla_lms_assignment_graded', $this->for_user( 'assignment_graded', 'user_id' ), 15 );
		add_action( 'yalla_lms_certificate_issued', $this->for_user( 'certificate', 'user_id' ), 15 );
		add_action( 'yalla_lms_announcement_published', array( $this, 'announcement' ), 15, 3 );
		add_action( 'yalla_lms_qa_posted', array( $this, 'qa_posted' ), 15, 3 );
		add_action( 'woocommerce_order_status_processing', array( $this, 'order_paid' ), 25 );
		add_action( 'woocommerce_order_status_completed', array( $this, 'order_paid' ), 25 );
		add_action( 'yalla_lms_membership_renewal_reminder', $this->for_user( 'renewal_reminder', 0 ), 10, 2 );
		add_action( 'woocommerce_scheduled_subscription_customer_notification_renewal', array( $this, 'wcs_reminder' ) );
		add_action( 'woocommerce_subscription_renewal_payment_complete', array( $this, 'wcs_renewed' ), 10, 2 );
		// Staff: course orders, withdrawals and instructor applications.
		add_action( 'woocommerce_order_status_processing', array( $this, 'order_staff' ), 26 );
		add_action( 'woocommerce_order_status_completed', array( $this, 'order_staff' ), 26 );
		add_action( 'yalla_lms_withdrawal_requested', array( $this, 'withdrawal_requested' ), 15 );
		add_action( 'yalla_lms_withdrawal_status', array( $this, 'withdrawal_status' ), 15, 2 );
		add_action( 'yalla_lms_instructor_applied', array( $this, 'instructor_applied' ), 15 );
		add_action( 'yalla_lms_instructor_approved', array( $this, 'instructor_approved' ), 15, 2 );
		add_action( 'yalla_lms_instructor_declined', array( $this, 'instructor_declined' ), 15 );
		add_action( 'yalla_lms_cleanup', array( Store::class, 'prune' ) );
		add_action( 'delete_user', array( Store::class, 'forget' ) );
		// A deleted course, lesson, exam or page: its notifications show without a link instead of leading to a missing page.
		add_action( 'before_delete_post', array( Store::class, 'post_gone' ), 10, 2 );
		( new Web_Push() )->register();
		( new Bell() )->register();
	}

	/**
	 * An event listener that writes the notification in the student's own language
	 * (their profile language, else the site's).
	 *
	 * @param string     $method Method of this class.
	 * @param int|string $who    Argument index of the user id, or the key of the user id in the first argument.
	 * @return callable
	 */
	private function for_user( $method, $who ) {
		return function ( ...$args ) use ( $method, $who ) {
			if ( 'enrolled' === $method && Enrolments::quiet() ) {
				return; // An admin enrolled students and chose not to tell them.
			}
			$uid = is_int( $who ) ? (int) ( $args[ $who ] ?? 0 ) : (int) ( is_array( $args[0] ?? null ) ? ( $args[0][ $who ] ?? 0 ) : 0 );
			$sw  = $uid && function_exists( 'switch_to_user_locale' ) && switch_to_user_locale( $uid );
			try {
				call_user_func_array( array( $this, $method ), $args );
			} finally {
				if ( $sw ) {
					restore_previous_locale();
				}
			}
		};
	}

	/** Settings › Notifications › On-site Notifications. */
	public static function onsite_on() {
		return (bool) yalla_lms()->settings()->get( 'notifications.on_site_notifications', true );
	}

	/**
	 * Sends one notification to one person.
	 *
	 * @param int    $user_id Person.
	 * @param string $type    Event key.
	 * @param array  $n       title, body, url, icon; course_id, item_id for the app.
	 * @param array  $opts    onsite (bool, default true), app (bool, default true).
	 * @return array Channels used: onsite, push, app.
	 */
	public static function send( $user_id, $type, array $n, array $opts = array() ) {
		$user_id = (int) $user_id;
		if ( ! $user_id || ! get_userdata( $user_id ) ) {
			return array();
		}
		$opts = array_merge(
			array(
				'onsite' => true,
				'app'    => true,
			),
			$opts
		);
		$used = array();
		if ( $opts['onsite'] && self::onsite_on() && ! self::muted( $user_id ) ) {
			$id = Store::add( $user_id, $type, $n );
			if ( $id ) {
				$used[] = 'onsite';
				if ( Web_Push::on() ) {
					Web_Push::queue( $id );
					$used[] = 'push';
				}
			}
		}
		if ( $opts['app'] && self::app_push( array( $user_id ), $type, $n ) ) {
			$used[] = 'app';
		}
		return $used;
	}

	/** The student's own "On-site notifications" choice on their account page. */
	public static function muted( $user_id ) {
		return class_exists( '\YallaLMS\Auth\Account' ) && \YallaLMS\Auth\Account::muted( $user_id, 'onsite' );
	}

	/**
	 * Whether the app may get pushes: Yallapp may connect and reads announcements and
	 * notifications (Settings › Mobile App › Content the App Can Read).
	 */
	public static function app_allowed() {
		$s = yalla_lms()->settings();
		return $s->enabled( 'yallapp.allow_yallapp_to_connect' ) && (bool) $s->get( 'yallapp.content_the_app_can_read_announcements_and_notifications', true );
	}

	/**
	 * Asks the Yallapp plugin to push a notification to people's phones.
	 *
	 * Action `yalla_lms_app_push( int[] $user_ids, array $notification, array $data )`:
	 * $notification = { title, body }, $data = { type, url, course_id, item_id, site }.
	 * Yallapp's push service has the device tokens, so it must listen to this action.
	 *
	 * @param int[]  $user_ids People.
	 * @param string $type     Event key.
	 * @param array  $n        title, body, url, course_id, item_id.
	 * @return bool Whether the action fired.
	 */
	public static function app_push( array $user_ids, $type, array $n ) {
		$user_ids = array_values( array_unique( array_filter( array_map( 'intval', $user_ids ) ) ) );
		if ( ! $user_ids || ! self::app_allowed() ) {
			return false;
		}
		/**
		 * Push a notification to the given people's phones through the Yallapp app.
		 *
		 * @param int[] $user_ids     WordPress user ids.
		 * @param array $notification title, body (plain text).
		 * @param array $data         type, url, course_id, item_id, site.
		 */
		do_action(
			'yalla_lms_app_push',
			$user_ids,
			array(
				'title' => wp_strip_all_tags( (string) ( $n['title'] ?? '' ) ),
				'body'  => wp_strip_all_tags( (string) ( $n['body'] ?? '' ) ),
			),
			array(
				'type'      => (string) $type,
				'url'       => (string) ( $n['url'] ?? '' ),
				'course_id' => (int) ( $n['course_id'] ?? 0 ),
				'item_id'   => (int) ( $n['item_id'] ?? 0 ),
				'site'      => home_url( '/' ),
			)
		);
		return true;
	}

	/* --------------------------------------------------------------- events */

	public function enrolled( $user_id, $course_id, $source = '', $order_id = 0 ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- the action's arguments.
		self::send(
			$user_id,
			'enrolled',
			array(
				/* translators: %s: course */
				'title'     => sprintf( __( 'You’re enrolled in “%s”', 'yalla-lms' ), get_the_title( $course_id ) ),
				'body'      => __( 'Start learning whenever you’re ready.', 'yalla-lms' ),
				'url'       => Learning::resume_url( (int) $user_id, (int) $course_id ),
				'icon'      => 'book-open',
				'course_id' => (int) $course_id,
			)
		);
	}

	public function completed( $user_id, $course_id ) {
		self::send(
			$user_id,
			'completed',
			array(
				/* translators: %s: course */
				'title'     => sprintf( __( 'You completed “%s”', 'yalla-lms' ), get_the_title( $course_id ) ),
				'body'      => __( 'Well done! The course stays open for review.', 'yalla-lms' ),
				'url'       => get_permalink( $course_id ),
				'icon'      => 'trophy',
				'course_id' => (int) $course_id,
			)
		);
	}

	public function exam_result( $a ) {
		if ( ! is_array( $a ) || empty( $a['user_id'] ) ) {
			return;
		}
		$manual = ! empty( $a['graded_by_hand'] );
		$title  = get_the_title( (int) $a['exam_id'] );
		self::send(
			(int) $a['user_id'],
			$manual ? 'graded' : 'exam_result',
			array(
				'title'     => $manual
					/* translators: %s: exam */
					? sprintf( __( 'Your answers in “%s” were graded', 'yalla-lms' ), $title )
					/* translators: %s: exam */
					: sprintf( __( 'Your result in “%s”', 'yalla-lms' ), $title ),
				/* translators: 1: percent 2: passed or not */
				'body'      => sprintf( __( 'Score: %1$s%%. %2$s', 'yalla-lms' ), round( (float) $a['percent'], 2 ), (int) $a['passed'] ? __( 'You passed.', 'yalla-lms' ) : __( 'You didn’t pass this time.', 'yalla-lms' ) ),
				'url'       => \YallaLMS\Exams\Exams::result_url( $a ),
				'icon'      => 'clipboard-check',
				'course_id' => (int) ( $a['course_id'] ?? 0 ),
				'item_id'   => (int) $a['exam_id'],
			)
		);
	}

	public function assignment_graded( $row ) {
		if ( ! is_array( $row ) || empty( $row['user_id'] ) ) {
			return;
		}
		$id = (int) $row['assignment_id'];
		$s  = \YallaLMS\Courses\Lesson::assignment( $id );
		self::send(
			(int) $row['user_id'],
			'assignment_graded',
			array(
				/* translators: %s: assignment */
				'title'     => sprintf( __( 'Your assignment “%s” was graded', 'yalla-lms' ), get_the_title( $id ) ),
				/* translators: 1: points 2: total points */
				'body'      => sprintf( __( '%1$s of %2$s points.', 'yalla-lms' ), (float) $row['points'] + 0, (float) ( $s['total_points'] ?? 0 ) + 0 ),
				'url'       => get_permalink( $id ),
				'icon'      => 'notebook-pen',
				'course_id' => (int) $row['course_id'],
				'item_id'   => $id,
			)
		);
	}

	public function certificate( $row ) {
		if ( ! is_array( $row ) ) {
			return;
		}
		self::send(
			(int) $row['user_id'],
			'certificate',
			array(
				/* translators: %s: course */
				'title'     => sprintf( __( 'Your certificate for “%s” is ready', 'yalla-lms' ), get_the_title( (int) $row['course_id'] ) ),
				/* translators: %s: certificate code */
				'body'      => sprintf( __( 'Certificate ID: %s', 'yalla-lms' ), $row['code'] ),
				'url'       => \YallaLMS\Courses\Certificates::url( $row['code'] ),
				'icon'      => 'award',
				'course_id' => (int) $row['course_id'],
			)
		);
	}

	/**
	 * An announcement: on-site for every student of the course when the instructor
	 * chose to notify them; app push when Settings › Mobile App › Send Announcements
	 * as App Push Notifications is on.
	 *
	 * @param int  $id        Announcement.
	 * @param int  $course_id Course.
	 * @param bool $notify    Whether the instructor asked to tell students.
	 */
	public function announcement( $id, $course_id, $notify = true ) {
		if ( ! $notify ) {
			return;
		}
		$p = get_post( (int) $id );
		if ( ! $p ) {
			return;
		}
		global $wpdb;
		$users = array_map( 'intval', (array) $wpdb->get_col( $wpdb->prepare( 'SELECT user_id FROM ' . Installer::table( 'enrolments' ) . " WHERE course_id = %d AND status IN ('active','completed')", $course_id ) ) ); // phpcs:ignore WordPress.DB
		$n     = array(
			/* translators: 1: course 2: announcement title */
			'title'     => sprintf( __( '%1$s: %2$s', 'yalla-lms' ), get_the_title( (int) $course_id ), $p->post_title ),
			'body'      => wp_trim_words( wp_strip_all_tags( $p->post_content ), 30 ),
			'url'       => get_permalink( (int) $course_id ),
			'icon'      => 'megaphone',
			'course_id' => (int) $course_id,
			'item_id'   => (int) $id,
		);
		foreach ( $users as $uid ) {
			if ( (int) $p->post_author !== $uid ) {
				self::send( $uid, 'announcement', $n, array( 'app' => false ) );
			}
		}
		// Off by default until the Yallapp app receives these; when on, the action fires as documented.
		if ( yalla_lms()->settings()->get( 'yallapp.send_announcements_as_app_push_notifications', false ) ) {
			self::app_push( array_diff( $users, array( (int) $p->post_author ) ), 'announcement', $n );
		}
	}

	/** A reply from the course team answers a question: tell the person who asked. */
	public function qa_posted( $id, $course_id, $parent_id ) {
		if ( ! $parent_id ) {
			return;
		}
		global $wpdb;
		$t     = Installer::table( 'qa' );
		$q     = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$t} WHERE id = %d", $parent_id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		$reply = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$t} WHERE id = %d", $id ), ARRAY_A ); // phpcs:ignore WordPress.DB
		if ( ! $q || ! $reply || 'answered' !== $q['status'] || (int) $q['user_id'] === (int) $reply['user_id'] ) {
			return;
		}
		self::send(
			(int) $q['user_id'],
			'qa_answer',
			array(
				/* translators: %s: course */
				'title'     => sprintf( __( 'Your question in “%s” was answered', 'yalla-lms' ), get_the_title( (int) $course_id ) ),
				'body'      => wp_trim_words( wp_strip_all_tags( (string) $reply['body'] ), 25 ),
				'url'       => $q['item_id'] ? get_permalink( (int) $q['item_id'] ) : Dashboard::url( 'qa' ),
				'icon'      => 'messages-square',
				'course_id' => (int) $course_id,
				'item_id'   => (int) $parent_id,
			)
		);
	}

	/** A WooCommerce order with courses is paid: once per order. */
	public function order_paid( $order_id ) {
		$order = function_exists( 'wc_get_order' ) ? wc_get_order( $order_id ) : null;
		if ( ! $order || ! $order->get_customer_id() || $order->get_meta( '_yl_notified_paid' ) ) {
			return;
		}
		$courses = class_exists( '\YallaLMS\Payments\WooCommerce' ) ? \YallaLMS\Payments\WooCommerce::order_courses( $order ) : array();
		if ( ! $courses ) {
			return;
		}
		$order->update_meta_data( '_yl_notified_paid', 1 );
		$order->save_meta_data();
		self::send(
			(int) $order->get_customer_id(),
			'order_paid',
			array(
				/* translators: %s: order number */
				'title' => sprintf( __( 'Payment received for order #%s', 'yalla-lms' ), $order->get_order_number() ),
				/* translators: 1: amount 2: courses */
				'body'  => sprintf( __( '%1$s · %2$s', 'yalla-lms' ), trim( html_entity_decode( wp_strip_all_tags( wc_price( $order->get_total(), array( 'currency' => $order->get_currency() ) ) ), ENT_QUOTES, 'UTF-8' ) ), implode( ', ', array_map( 'get_the_title', $courses ) ) ),
				'url'   => Dashboard::url( 'orders' ),
				'icon'  => 'receipt',
			)
		);
	}

	/**
	 * A membership or subscription renews soon. Fired by the memberships module:
	 * do_action( 'yalla_lms_membership_renewal_reminder', $user_id, array( 'name', 'renews_at', 'amount', 'url' ) ).
	 *
	 * @param int   $user_id Member.
	 * @param array $data    name, renews_at (Unix), amount (text), url.
	 */
	public function renewal_reminder( $user_id, $data = array() ) {
		$data = (array) $data;
		$name = isset( $data['name'] ) ? (string) $data['name'] : __( 'membership', 'yalla-lms' );
		$when = ! empty( $data['renews_at'] ) ? wp_date( 'j M Y', (int) $data['renews_at'] ) : '';
		$body = $when
			/* translators: 1: date 2: amount */
			? trim( sprintf( __( 'It renews on %1$s. %2$s', 'yalla-lms' ), $when, isset( $data['amount'] ) ? (string) $data['amount'] : '' ) )
			: '';
		/* translators: %s: membership name */
		$title = sprintf( __( 'Your %s renews soon', 'yalla-lms' ), $name );
		$url   = ! empty( $data['url'] ) ? (string) $data['url'] : Dashboard::url( 'orders' );
		\YallaLMS\Core\Notifier::whatsapp( (int) $user_id, 'subscription_renewal_reminder', trim( $title . '. ' . $body . ' ' . $url ) );
		self::send(
			(int) $user_id,
			'renewal',
			array(
				'title' => $title,
				'body'  => $body,
				'url'   => $url,
				'icon'  => 'repeat',
			)
		);
	}

	/** WooCommerce Subscriptions' own renewal reminder (customer notifications). */
	public function wcs_reminder( $subscription_id ) {
		$sub = function_exists( 'wcs_get_subscription' ) ? wcs_get_subscription( $subscription_id ) : null;
		if ( ! $sub ) {
			return;
		}
		$next = $sub->get_time( 'next_payment' );
		$this->renewal_reminder(
			(int) $sub->get_customer_id(),
			array(
				/* translators: %s: subscription number */
				'name'      => sprintf( __( 'subscription #%s', 'yalla-lms' ), $sub->get_order_number() ),
				'renews_at' => $next,
				'amount'    => trim( html_entity_decode( wp_strip_all_tags( wc_price( $sub->get_total(), array( 'currency' => $sub->get_currency() ) ) ), ENT_QUOTES, 'UTF-8' ) ),
				'url'       => $sub->get_view_order_url(),
			)
		);
	}

	/** A subscription renewal was paid. */
	public function wcs_renewed( $sub, $order = null ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- the action's arguments.
		if ( ! is_object( $sub ) || ! method_exists( $sub, 'get_customer_id' ) ) {
			return;
		}
		self::send(
			(int) $sub->get_customer_id(),
			'renewal',
			array(
				/* translators: %s: subscription number */
				'title' => sprintf( __( 'Your subscription #%s was renewed', 'yalla-lms' ), $sub->get_order_number() ),
				'body'  => __( 'Your courses stay open.', 'yalla-lms' ),
				'url'   => $sub->get_view_order_url(),
				'icon'  => 'repeat',
			)
		);
	}

	/* ---------------------------------------------------------------- staff */

	/** Administrators (the people who manage the site), at most 20. */
	public static function admins() {
		return array_map(
			'intval',
			get_users(
				array(
					'role'   => 'administrator',
					'fields' => 'ID',
					'number' => 20,
				)
			)
		);
	}

	/**
	 * Sends a notification to each person in their own language (their profile
	 * language, else the site's).
	 *
	 * @param int[]    $user_ids People.
	 * @param string   $type     Event key.
	 * @param callable $build    Called per person (with their id) in their language; returns title, body, url, icon.
	 */
	public static function send_each( array $user_ids, $type, callable $build ) {
		foreach ( array_unique( array_filter( array_map( 'intval', $user_ids ) ) ) as $uid ) {
			$sw = get_userdata( $uid ) && \YallaLMS\Core\Emails::switch_to_person( $uid );
			try {
				$n = call_user_func( $build, $uid );
				if ( is_array( $n ) ) {
					self::send( $uid, $type, $n, array( 'app' => false ) );
				}
			} finally {
				if ( $sw ) {
					restore_previous_locale();
				}
			}
		}
	}

	/** A paid order with courses: administrators hear about all of it, each instructor about their own courses. Once per order. */
	public function order_staff( $order_id ) {
		$order = function_exists( 'wc_get_order' ) ? wc_get_order( $order_id ) : null;
		if ( ! $order || $order->get_meta( '_yl_notified_staff' ) ) {
			return;
		}
		$courses = class_exists( '\YallaLMS\Payments\WooCommerce' ) ? array_map( 'intval', \YallaLMS\Payments\WooCommerce::order_courses( $order ) ) : array();
		if ( ! $courses ) {
			return;
		}
		$order->update_meta_data( '_yl_notified_staff', 1 );
		$order->save_meta_data();
		$buyer = trim( $order->get_billing_first_name() . ' ' . $order->get_billing_last_name() );
		$buyer = '' !== $buyer ? $buyer : (string) $order->get_billing_email();
		$who   = array();
		foreach ( self::admins() as $uid ) {
			$who[ $uid ] = $courses;
		}
		foreach ( $courses as $cid ) {
			foreach ( \YallaLMS\Courses\Course::team( $cid ) as $uid ) {
				$uid = (int) $uid;
				if ( ! isset( $who[ $uid ] ) || ! user_can( $uid, 'manage_options' ) ) {
					$who[ $uid ] = array_values( array_unique( array_merge( isset( $who[ $uid ] ) ? $who[ $uid ] : array(), array( $cid ) ) ) );
				}
			}
		}
		foreach ( $who as $uid => $cids ) {
			self::send_each(
				array( $uid ),
				'staff_order',
				function ( $id ) use ( $order, $cids, $buyer ) {
					$admin = user_can( $id, 'manage_options' );
					return array(
						/* translators: 1: order number 2: course titles */
						'title' => sprintf( __( 'New course order #%1$s: %2$s', 'yalla-lms' ), $order->get_order_number(), implode( ', ', array_map( 'get_the_title', $cids ) ) ),
						/* translators: %s: buyer */
						'body'  => sprintf( __( 'Bought by %s', 'yalla-lms' ), $buyer ),
						'url'   => $admin ? $order->get_edit_order_url() : \YallaLMS\Admin\Yalla_Admin::url( 'gradebook', array( 'course' => (int) reset( $cids ) ) ),
						'icon'  => 'receipt',
					);
				}
			);
		}
	}

	/** An instructor asked for a withdrawal: administrators. */
	public function withdrawal_requested( $id ) {
		$w = class_exists( '\YallaLMS\Payments\Marketplace' ) ? \YallaLMS\Payments\Marketplace::withdrawal( (int) $id ) : null;
		$u = $w ? get_userdata( (int) $w['user_id'] ) : null;
		if ( ! $w || ! $u ) {
			return;
		}
		self::send_each(
			self::admins(),
			'staff_withdrawal',
			function () use ( $w, $u ) {
				return array(
					/* translators: 1: instructor 2: amount */
					'title' => sprintf( __( 'Withdrawal request: %1$s, %2$s', 'yalla-lms' ), $u->display_name, \YallaLMS\Payments\Currency::format( (float) $w['amount'], $w['currency'] ) ),
					'body'  => \YallaLMS\Payments\Marketplace::method_label( $w['method'] ),
					'url'   => \YallaLMS\Admin\Yalla_Admin::url( 'withdrawals' ),
					'icon'  => 'wallet',
				);
			}
		);
	}

	/** A withdrawal was approved, rejected or paid: the instructor who asked. */
	public function withdrawal_status( $id, $to = '' ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- the action's arguments.
		$w = class_exists( '\YallaLMS\Payments\Marketplace' ) ? \YallaLMS\Payments\Marketplace::withdrawal( (int) $id ) : null;
		if ( ! $w ) {
			return;
		}
		self::send_each(
			array( (int) $w['user_id'] ),
			'withdrawal',
			function () use ( $w ) {
				$names = \YallaLMS\Payments\Marketplace::status_names();
				return array(
					/* translators: 1: amount 2: status */
					'title' => sprintf( __( 'Withdrawal of %1$s: %2$s', 'yalla-lms' ), \YallaLMS\Payments\Currency::format( (float) $w['amount'], $w['currency'] ), isset( $names[ $w['status'] ] ) ? $names[ $w['status'] ] : $w['status'] ),
					'body'  => \YallaLMS\Payments\Marketplace::processed_text( $w ),
					'url'   => Dashboard::url( 'earnings' ),
					'icon'  => 'wallet',
				);
			}
		);
	}

	/** Someone applied to teach: administrators. */
	public function instructor_applied( $user_id ) {
		$u = get_userdata( (int) $user_id );
		if ( ! $u ) {
			return;
		}
		self::send_each(
			self::admins(),
			'staff_application',
			function () use ( $u ) {
				return array(
					/* translators: %s: applicant */
					'title' => sprintf( __( 'New instructor application: %s', 'yalla-lms' ), \YallaLMS\Courses\Builder_Rest::user_name( $u ) ),
					'body'  => wp_trim_words( (string) get_user_meta( $u->ID, \YallaLMS\Courses\Instructors::NOTE, true ), 25 ),
					'url'   => \YallaLMS\Admin\Yalla_Admin::url( 'instructors', array( 'tab' => 'pending' ) ),
					'icon'  => 'user-plus',
				);
			}
		);
	}

	/** An application was approved: the new instructor. */
	public function instructor_approved( $user_id, $was = '' ) {
		if ( 'pending' !== $was ) {
			return;
		}
		self::send_each(
			array( (int) $user_id ),
			'application',
			function () {
				return array(
					/* translators: %s: site */
					'title' => sprintf( __( 'You can now teach on %s', 'yalla-lms' ), wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ) ),
					'body'  => __( 'You can start teaching now.', 'yalla-lms' ),
					'url'   => \YallaLMS\Admin\Yalla_Admin::url( 'courses' ),
					'icon'  => 'graduation-cap',
				);
			}
		);
	}

	/** An application was declined: the applicant. */
	public function instructor_declined( $user_id ) {
		self::send_each(
			array( (int) $user_id ),
			'application',
			function () {
				return array(
					/* translators: %s: site */
					'title' => sprintf( __( 'Your instructor application on %s', 'yalla-lms' ), wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ) ),
					'body'  => __( 'The team looked at your application and can’t accept it for now. You can keep learning with your account as before.', 'yalla-lms' ),
					'url'   => '',
					'icon'  => 'user-plus',
				);
			}
		);
	}

	/**
	 * Student emails that have no notification of their own (renewal reminders,
	 * access ended, removed from a course, a new lesson): the subject as the
	 * title and the email's last link as the target.
	 *
	 * @param int    $user_id Student.
	 * @param string $key     Email key.
	 * @param string $subject Subject.
	 * @param string $body    Body text.
	 */
	public static function from_student_email( $user_id, $key, $subject, $body ) {
		$map = array(
			'student_emails_subscription_renewal_reminder' => array( 'renewal', 'repeat' ),
			'student_emails_enrollment_expired'            => array( 'access_ended', 'lock' ),
			'student_emails_removed_from_course'           => array( 'access_ended', 'lock' ),
			'student_emails_new_lesson_published'          => array( 'new_lesson', 'book-open' ),
		);
		if ( ! isset( $map[ $key ] ) ) {
			return;
		}
		$url = preg_match_all( '#https?://\S+#', (string) $body, $m ) ? end( $m[0] ) : '';
		self::send(
			$user_id,
			$map[ $key ][0],
			array(
				'title' => (string) $subject,
				'body'  => '',
				'url'   => $url,
				'icon'  => $map[ $key ][1],
			),
			array( 'app' => 'student_emails_new_lesson_published' !== $key )
		);
	}

	/**
	 * Staff copy of an instructor or admin email (Emails::to_team and the review
	 * request): the email's subject as the title and its last link as the target.
	 *
	 * @param int    $user_id Instructor or admin.
	 * @param string $key     Email key.
	 * @param string $subject Subject.
	 * @param string $body    Body text.
	 */
	public static function from_email( $user_id, $key, $subject, $body ) {
		$url = preg_match_all( '#https?://\S+#', (string) $body, $m ) ? end( $m[0] ) : '';
		$key = preg_replace( '/^(instructor|admin)_emails_/', '', (string) $key );
		self::send(
			$user_id,
			'staff_' . substr( (string) $key, 0, 30 ),
			array(
				'title' => (string) $subject,
				'body'  => '',
				'url'   => $url,
				'icon'  => 'bell',
			),
			array( 'app' => false )
		);
	}
}
