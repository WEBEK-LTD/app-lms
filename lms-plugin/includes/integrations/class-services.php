<?php
/**
 * Settings › Integrations › Connected services: sends LMS events to Mailchimp,
 * ActiveCampaign, Slack and Google Sheets (Zapier and Webhooks has its own class).
 *
 * Requests never slow a page down: each one is a WP-Cron job
 * (`yalla_lms_service_job`). The last results are kept for the settings screen
 * (no keys, no personal data beyond the event title).
 *
 * Also: the REST routes behind the audience / list pickers and the Google
 * account connection (Google Meet, Classroom import).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations;

use WP_REST_Request;
use YallaLMS\Courses\Builder_Rest;

defined( 'ABSPATH' ) || exit;

final class Services {

	const JOB = 'yalla_lms_service_job';
	const LOG = 'yalla_lms_service_log';

	/** Event keys and their names in the "Post about" / "Add a row for" ticks. */
	const EVENTS = array(
		'enrolled'          => 'Enrolments',
		'completed'         => 'Course completions',
		'exam_result'       => 'Exam results',
		'assignment_graded' => 'Assignment grades',
		'certificate'       => 'Certificates',
		'order_paid'        => 'Orders',
		'question'          => 'New questions',
	);

	public function register() {
		add_action( self::JOB, array( __CLASS__, 'run' ) );
		add_action( 'yalla_lms_user_registered', array( $this, 'registered' ), 30 );
		add_action( 'yalla_lms_marketing_changed', array( $this, 'marketing_changed' ), 10, 2 );
		add_action( 'yalla_lms_enrolled', array( $this, 'enrolled' ), 30, 4 );
		add_action( 'yalla_lms_course_completed', array( $this, 'completed' ), 30, 2 );
		add_action( 'yalla_lms_exam_result', array( $this, 'exam_result' ), 30 );
		add_action( 'yalla_lms_assignment_graded', array( $this, 'assignment_graded' ), 30 );
		add_action( 'yalla_lms_certificate_issued', array( $this, 'certificate' ), 30 );
		add_action( 'yalla_lms_qa_posted', array( $this, 'question' ), 30, 3 );
		add_action( 'woocommerce_order_status_processing', array( $this, 'order_paid' ), 35 );
		add_action( 'woocommerce_order_status_completed', array( $this, 'order_paid' ), 35 );
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_action( 'admin_post_yalla_google_disconnect', array( $this, 'google_disconnect' ) );
		add_action( 'admin_post_yalla_service_test', array( $this, 'test' ) );
	}

	/* --------------------------------------------------------------- queue */

	/**
	 * Queues one job.
	 *
	 * @param string $service mailchimp, activecampaign, slack, sheets.
	 * @param array  $job     Job details.
	 */
	public static function queue( $service, array $job ) {
		$job['service'] = $service;
		$job['id']      = wp_generate_password( 10, false );
		wp_schedule_single_event( time(), self::JOB, array( $job ) );
	}

	/** WP-Cron: runs one job. */
	public static function run( $job ) {
		$job = (array) $job;
		$res = true;
		switch ( $job['service'] ?? '' ) {
			case 'mailchimp':
				if ( ! Mailchimp::ready() ) {
					return;
				}
				$p = self::person( (int) $job['user_id'] );
				if ( ! $p ) {
					return;
				}
				$res = 'unsubscribe' === ( $job['kind'] ?? '' ) ? Mailchimp::unsubscribe( $p['email'] ) : ( self::marketing_allowed( (int) $job['user_id'] ) ? Mailchimp::upsert( $p, (array) ( $job['tags'] ?? array() ) ) : true );
				break;
			case 'activecampaign':
				if ( ! ActiveCampaign::ready() ) {
					return;
				}
				$p = self::person( (int) $job['user_id'] );
				if ( ! $p ) {
					return;
				}
				$res = 'unsubscribe' === ( $job['kind'] ?? '' ) ? ActiveCampaign::unsubscribe( $p['email'] ) : ( self::marketing_allowed( (int) $job['user_id'] ) ? ActiveCampaign::sync( $p, (array) ( $job['tags'] ?? array() ) ) : true );
				break;
			case 'slack':
				$res = Slack::ready() ? Slack::post( (array) $job['event'] ) : true;
				break;
			case 'sheets':
				$res = Google_Sheets::ready() ? Google_Sheets::append( (array) $job['event'] ) : true;
				break;
		}
		self::log( (string) ( $job['service'] ?? '' ), $res, isset( $job['event']['title'] ) ? (string) $job['event']['title'] : (string) ( $job['kind'] ?? __( 'Sync', 'yalla-lms' ) ) );
	}

	/** Keeps the last 30 results. */
	private static function log( $service, $res, $what ) {
		$log   = (array) get_option( self::LOG, array() );
		$log[] = array(
			'service' => $service,
			'ok'      => true === $res,
			'what'    => mb_substr( wp_strip_all_tags( $what ), 0, 120 ),
			'error'   => is_wp_error( $res ) ? mb_substr( $res->get_error_message(), 0, 200 ) : '',
			'at'      => time(),
		);
		update_option( self::LOG, array_slice( $log, -30 ), false );
	}

	/** The last result of a service, or null. */
	public static function last( $service ) {
		foreach ( array_reverse( (array) get_option( self::LOG, array() ) ) as $row ) {
			if ( isset( $row['service'] ) && $row['service'] === $service ) {
				return $row;
			}
		}
		return null;
	}

	/* ------------------------------------------------------------- helpers */

	/**
	 * Settings › Account Pages › Marketing Messages Opt-out: Account::marketing_allowed()
	 * when it exists, else the student's own "no marketing" mark.
	 *
	 * @param int $user_id Person.
	 * @return bool
	 */
	public static function marketing_allowed( $user_id ) {
		if ( method_exists( '\YallaLMS\Auth\Account', 'marketing_allowed' ) ) {
			return (bool) \YallaLMS\Auth\Account::marketing_allowed( (int) $user_id );
		}
		return ! get_user_meta( (int) $user_id, 'yalla_no_marketing', true );
	}

	private static function person( $user_id ) {
		$u = get_userdata( (int) $user_id );
		if ( ! $u || ! is_email( $u->user_email ) ) {
			return null;
		}
		$phone = preg_replace( '/\D/', '', (string) get_user_meta( $u->ID, \YallaLMS\Auth\Phone::META, true ) );
		return array(
			'email' => $u->user_email,
			'first' => '' !== $u->first_name ? $u->first_name : $u->display_name,
			'last'  => (string) $u->last_name,
			'phone' => '' !== $phone ? '+' . $phone : '',
		);
	}

	/** Whether "Add students when" has this choice ticked for a marketing service. */
	private static function adds_when( $service, $choice ) {
		return in_array( $choice, (array) yalla_lms()->settings()->get( 'integrations.' . $service . '.add_when', array() ), true );
	}

	private static function marketing( $user_id, array $tags, $choice ) {
		if ( ! self::marketing_allowed( $user_id ) ) {
			return;
		}
		if ( Mailchimp::ready() && self::adds_when( 'mailchimp', $choice ) ) {
			self::queue(
				'mailchimp',
				array(
					'user_id' => (int) $user_id,
					'tags'    => $tags,
				)
			);
		}
		if ( ActiveCampaign::ready() && self::adds_when( 'activecampaign', $choice ) ) {
			self::queue(
				'activecampaign',
				array(
					'user_id' => (int) $user_id,
					'tags'    => $tags,
				)
			);
		}
	}

	/**
	 * A neutral shape of one event for Slack and Sheets.
	 *
	 * @param string $key     Event key (EVENTS).
	 * @param int    $user_id Student (0 for guests).
	 * @param array  $more    title, course, item, result, detail, url, name, email.
	 * @return array
	 */
	public static function event( $key, $user_id, array $more ) {
		$u = $user_id ? get_userdata( (int) $user_id ) : null;
		return array_merge(
			array(
				'event'         => $key,
				'label'         => \YallaLMS\Core\Settings::t( self::EVENTS[ $key ] ), // The schema's option names, translated with the schema.
				'student_name'  => $u ? Builder_Rest::user_name( $u ) : (string) ( $more['name'] ?? '' ),
				'student_email' => $u ? $u->user_email : (string) ( $more['email'] ?? '' ),
				'course'        => '',
				'item'          => '',
				'result'        => '',
				'detail'        => '',
				'url'           => '',
				'title'         => '',
			),
			$more
		);
	}

	/** Sends an event to Slack and Sheets when they are on and ticked for it. */
	public static function dispatch( array $e ) {
		$s     = yalla_lms()->settings();
		$label = self::EVENTS[ $e['event'] ] ?? '';
		if ( Slack::ready() && in_array( $label, (array) $s->get( 'integrations.slack.events', array() ), true ) ) {
			self::queue( 'slack', array( 'event' => $e ) );
		}
		if ( Google_Sheets::ready() && in_array( $label, (array) $s->get( 'integrations.google_sheets.events', array() ), true ) ) {
			self::queue( 'sheets', array( 'event' => $e ) );
		}
	}

	/* -------------------------------------------------------------- events */

	public function registered( $user_id ) {
		self::marketing( (int) $user_id, array(), 'They sign up' );
	}

	public function marketing_changed( $user_id, $allowed ) {
		if ( $allowed ) {
			self::marketing( (int) $user_id, array(), 'They sign up' );
			return;
		}
		foreach ( array( 'mailchimp', 'activecampaign' ) as $svc ) {
			if ( ( 'mailchimp' === $svc ? Mailchimp::ready() : ActiveCampaign::ready() ) ) {
				self::queue(
					$svc,
					array(
						'user_id' => (int) $user_id,
						'kind'    => 'unsubscribe',
					)
				);
			}
		}
	}

	public function enrolled( $user_id, $course_id, $source = '', $order_id = 0 ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- the action's arguments.
		$title = get_the_title( (int) $course_id );
		self::marketing( (int) $user_id, array( $title ), 'They enrol in a course' );
		$u = get_userdata( (int) $user_id );
		self::dispatch(
			self::event(
				'enrolled',
				(int) $user_id,
				array(
					/* translators: 1: student 2: course */
					'title'  => sprintf( __( '%1$s enrolled in “%2$s”', 'yalla-lms' ), $u ? Builder_Rest::user_name( $u ) : '', $title ),
					'course' => $title,
					'detail' => (string) $source,
					'url'    => get_permalink( (int) $course_id ),
				)
			)
		);
	}

	public function completed( $user_id, $course_id ) {
		$u = get_userdata( (int) $user_id );
		self::dispatch(
			self::event(
				'completed',
				(int) $user_id,
				array(
					/* translators: 1: student 2: course */
					'title'  => sprintf( __( '%1$s completed “%2$s”', 'yalla-lms' ), $u ? Builder_Rest::user_name( $u ) : '', get_the_title( (int) $course_id ) ),
					'course' => get_the_title( (int) $course_id ),
					'url'    => get_permalink( (int) $course_id ),
				)
			)
		);
	}

	public function exam_result( $a ) {
		if ( ! is_array( $a ) ) {
			return;
		}
		$guest = isset( $a['guest'] ) && is_array( $a['guest'] ) ? $a['guest'] : array();
		$u     = ! empty( $a['user_id'] ) ? get_userdata( (int) $a['user_id'] ) : null;
		$name  = $u ? Builder_Rest::user_name( $u ) : (string) ( $guest['name'] ?? '' );
		$pct   = round( (float) $a['percent'], 2 );
		self::dispatch(
			self::event(
				'exam_result',
				(int) ( $a['user_id'] ?? 0 ),
				array(
					/* translators: 1: student 2: percent 3: exam */
					'title'  => sprintf( __( '%1$s scored %2$s%% in “%3$s”', 'yalla-lms' ), $name, $pct, get_the_title( (int) $a['exam_id'] ) ),
					'name'   => $name,
					'email'  => (string) ( $guest['email'] ?? '' ),
					'course' => ! empty( $a['course_id'] ) ? get_the_title( (int) $a['course_id'] ) : '',
					'item'   => get_the_title( (int) $a['exam_id'] ),
					'result' => $pct . '% · ' . ( (int) $a['passed'] ? __( 'passed', 'yalla-lms' ) : __( 'not passed', 'yalla-lms' ) ),
					/* translators: 1: score 2: maximum */
					'detail' => sprintf( __( 'Score %1$s of %2$s', 'yalla-lms' ), (float) $a['score'] + 0, (float) $a['max_score'] + 0 ),
					'url'    => admin_url( 'admin.php?page=yalla&view=results&attempt=' . (int) $a['id'] ),
				)
			)
		);
	}

	public function assignment_graded( $row ) {
		if ( ! is_array( $row ) ) {
			return;
		}
		$u = get_userdata( (int) $row['user_id'] );
		$s = \YallaLMS\Courses\Lesson::assignment( (int) $row['assignment_id'] );
		self::dispatch(
			self::event(
				'assignment_graded',
				(int) $row['user_id'],
				array(
					/* translators: 1: student 2: assignment */
					'title'  => sprintf( __( '%1$s’s “%2$s” was graded', 'yalla-lms' ), $u ? Builder_Rest::user_name( $u ) : '', get_the_title( (int) $row['assignment_id'] ) ),
					'course' => get_the_title( (int) $row['course_id'] ),
					'item'   => get_the_title( (int) $row['assignment_id'] ),
					'result' => ( (float) $row['points'] + 0 ) . ' / ' . ( (float) ( $s['total_points'] ?? 0 ) + 0 ),
					'url'    => get_permalink( (int) $row['assignment_id'] ),
				)
			)
		);
	}

	public function certificate( $row ) {
		if ( ! is_array( $row ) ) {
			return;
		}
		$u = get_userdata( (int) $row['user_id'] );
		self::dispatch(
			self::event(
				'certificate',
				(int) $row['user_id'],
				array(
					/* translators: 1: student 2: course */
					'title'  => sprintf( __( 'Certificate for %1$s in “%2$s”', 'yalla-lms' ), $u ? Builder_Rest::user_name( $u ) : '', get_the_title( (int) $row['course_id'] ) ),
					'course' => get_the_title( (int) $row['course_id'] ),
					'result' => (string) $row['code'],
					'url'    => \YallaLMS\Courses\Certificates::url( $row['code'] ),
				)
			)
		);
	}

	public function question( $id, $course_id, $parent_id ) {
		if ( $parent_id ) {
			return;
		}
		$uid = get_current_user_id();
		$u   = $uid ? get_userdata( $uid ) : null;
		self::dispatch(
			self::event(
				'question',
				$uid,
				array(
					/* translators: 1: student 2: course */
					'title'  => sprintf( __( '%1$s asked a question in “%2$s”', 'yalla-lms' ), $u ? Builder_Rest::user_name( $u ) : '', get_the_title( (int) $course_id ) ),
					'course' => get_the_title( (int) $course_id ),
					'url'    => \YallaLMS\Admin\Yalla_Admin::url( 'qa' ),
				)
			)
		);
	}

	public function order_paid( $order_id ) {
		$order = function_exists( 'wc_get_order' ) ? wc_get_order( $order_id ) : null;
		if ( ! $order || $order->get_meta( '_yl_services_paid' ) ) {
			return;
		}
		$courses = class_exists( '\YallaLMS\Payments\WooCommerce' ) ? \YallaLMS\Payments\WooCommerce::order_courses( $order ) : array();
		if ( ! $courses ) {
			return;
		}
		$order->update_meta_data( '_yl_services_paid', 1 );
		$order->save_meta_data();
		$name  = trim( $order->get_billing_first_name() . ' ' . $order->get_billing_last_name() );
		$total = trim( html_entity_decode( wp_strip_all_tags( wc_price( $order->get_total(), array( 'currency' => $order->get_currency() ) ) ), ENT_QUOTES, 'UTF-8' ) );
		self::dispatch(
			self::event(
				'order_paid',
				(int) $order->get_customer_id(),
				array(
					/* translators: 1: order number 2: amount 3: customer */
					'title'  => sprintf( __( 'Order #%1$s paid: %2$s by %3$s', 'yalla-lms' ), $order->get_order_number(), $total, $name ),
					'name'   => $name,
					'email'  => (string) $order->get_billing_email(),
					'course' => implode( ', ', array_map( 'get_the_title', $courses ) ),
					'item'   => '#' . $order->get_order_number(),
					'result' => $total,
					'url'    => $order->get_edit_order_url(),
				)
			)
		);
	}

	/* ---------------------------------------------------------------- REST */

	public function routes() {
		register_rest_route(
			'yalla-lms/v1',
			'/integrations/lists',
			array(
				'methods'             => 'GET',
				'permission_callback' => function () {
					return current_user_can( 'manage_options' );
				},
				'callback'            => function ( WP_REST_Request $r ) {
					$res = 'activecampaign' === $r['service'] ? ActiveCampaign::lists() : Mailchimp::lists();
					if ( is_wp_error( $res ) ) {
						$res->add_data( array( 'status' => 400 ) );
					}
					return $res;
				},
			)
		);
		register_rest_route(
			'yalla-lms/v1',
			'/google/callback',
			array(
				'methods'             => 'GET',
				'permission_callback' => '__return_true', // The one-time state checks who started it.
				'callback'            => array( $this, 'google_callback' ),
			)
		);
	}

	/** Google sends the admin back here after the consent screen. */
	public function google_callback( WP_REST_Request $r ) {
		$state = preg_replace( '/[^A-Za-z0-9]/', '', (string) $r['state'] );
		$uid   = (int) get_transient( 'yalla_google_state_' . $state );
		if ( '' !== (string) $r['error'] ) {
			$res = new \WP_Error( 'google_denied', __( 'Google sign-in was cancelled.', 'yalla-lms' ) );
			delete_transient( 'yalla_google_state_' . $state );
		} else {
			$res = Google_Auth::finish( (string) $r['code'], $state );
		}
		if ( $uid ) {
			set_transient( 'yalla_flash_' . $uid, is_wp_error( $res ) ? array( 'b', $res->get_error_message() ) : array( 'ok', __( 'Your Google account is connected.', 'yalla-lms' ) ), 60 );
		}
		wp_safe_redirect( \YallaLMS\Admin\Yalla_Admin::url( 'settings', array( 'tab' => 'live' ) ) );
		exit;
	}

	public function google_disconnect() {
		check_admin_referer( 'yalla_google_disconnect' );
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'You can’t do that.', 'yalla-lms' ) );
		}
		Google_Auth::disconnect();
		set_transient( 'yalla_flash_' . get_current_user_id(), array( 'ok', __( 'The Google account was disconnected.', 'yalla-lms' ) ), 60 );
		wp_safe_redirect( \YallaLMS\Admin\Yalla_Admin::url( 'settings', array( 'tab' => 'live' ) ) );
		exit;
	}

	/** "Send a test" on a service card: runs at once and shows the answer. */
	public function test() {
		check_admin_referer( 'yalla_service_test' );
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'You can’t do that.', 'yalla-lms' ) );
		}
		$svc = isset( $_POST['service'] ) ? sanitize_key( wp_unslash( $_POST['service'] ) ) : '';
		$u   = wp_get_current_user();
		$e   = self::event(
			'enrolled',
			$u->ID,
			array(
				/* translators: %s: site name */
				'title'  => sprintf( __( 'Test from %s', 'yalla-lms' ), get_bloginfo( 'name' ) ),
				'course' => __( 'Test course', 'yalla-lms' ),
				'url'    => home_url( '/' ),
			)
		);
		switch ( $svc ) {
			case 'slack':
				$res = Slack::post( $e );
				break;
			case 'google_sheets':
				$res = Google_Sheets::append( $e );
				break;
			case 'mailchimp':
				$res = Mailchimp::lists();
				break;
			default:
				$res = ActiveCampaign::lists();
		}
		$ok = ! is_wp_error( $res );
		self::log( 'google_sheets' === $svc ? 'sheets' : $svc, $ok ? true : $res, __( 'Test', 'yalla-lms' ) );
		set_transient( 'yalla_flash_' . get_current_user_id(), $ok ? array( 'ok', __( 'The test worked.', 'yalla-lms' ) ) : array( 'b', $res->get_error_message() ), 60 );
		wp_safe_redirect( \YallaLMS\Admin\Yalla_Admin::url( 'settings', array( 'tab' => 'integrations' ) ) );
		exit;
	}
}
