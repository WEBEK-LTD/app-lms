<?php
/**
 * Settings › Integrations › Zapier and Webhooks: posts LMS events as JSON to
 * the URL the admin saved (a Zapier "Catch Hook", Make, n8n or any server).
 *
 * Events: enrolled, course_completed, certificate_issued, exam_result,
 * assignment_graded and order_paid. Each POST body is
 * { event, sent_at, site, data } and carries an X-Yalla-Event header.
 * Requests don't block the page (fire and forget).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations;

defined( 'ABSPATH' ) || exit;

final class Webhooks {

	const ENABLED = 'integrations.zapier_and_webhooks.enabled';
	const URL     = 'integrations.zapier_and_webhooks.webhook_url';

	public function register() {
		add_action( 'yalla_lms_enrolled', array( $this, 'enrolled' ), 20, 4 );
		add_action( 'yalla_lms_course_completed', array( $this, 'completed' ), 20, 2 );
		add_action( 'yalla_lms_certificate_issued', array( $this, 'certificate' ), 20 );
		add_action( 'yalla_lms_exam_result', array( $this, 'exam_result' ), 20 );
		add_action( 'yalla_lms_assignment_graded', array( $this, 'assignment_graded' ), 20 );
		add_action( 'woocommerce_order_status_processing', array( $this, 'order_paid' ), 30 );
		add_action( 'woocommerce_order_status_completed', array( $this, 'order_paid' ), 30 );
	}

	/** The URL events go to, or '' when the integration is off or has no valid URL. */
	public static function url() {
		$s = yalla_lms()->settings();
		if ( ! $s->enabled( self::ENABLED ) ) {
			return '';
		}
		$url = trim( (string) $s->get( self::URL, '' ) );
		return self::valid_url( $url ) ? $url : '';
	}

	/**
	 * A webhook address: http or https with a host.
	 *
	 * @param string $url Address.
	 * @return bool
	 */
	public static function valid_url( $url ) {
		$parts = wp_parse_url( (string) $url );
		return is_array( $parts ) && ! empty( $parts['host'] ) && isset( $parts['scheme'] ) && in_array( strtolower( $parts['scheme'] ), array( 'http', 'https' ), true );
	}

	/**
	 * The JSON body of one event.
	 *
	 * @param string $event Event name.
	 * @param array  $data  Event details.
	 * @param int    $now   Unix time.
	 * @param string $site  Site address.
	 * @return array
	 */
	public static function body( $event, array $data, $now, $site ) {
		return array(
			'event'   => (string) $event,
			'sent_at' => gmdate( 'Y-m-d\TH:i:s\Z', (int) $now ),
			'site'    => (string) $site,
			'data'    => $data,
		);
	}

	/**
	 * Sends one event.
	 *
	 * @param string $event Event name.
	 * @param array  $data  Event details.
	 * @return bool Whether a request was made.
	 */
	public static function send( $event, array $data ) {
		$url = self::url();
		if ( '' === $url ) {
			return false;
		}
		/**
		 * Filters an event's data before it is sent; return null to skip it.
		 *
		 * @param array|null $data  Event details.
		 * @param string     $event Event name.
		 */
		$data = apply_filters( 'yalla_lms_webhook_data', $data, $event );
		if ( ! is_array( $data ) ) {
			return false;
		}
		wp_remote_post(
			$url,
			array(
				'timeout'  => 3,
				'blocking' => false,
				'headers'  => array(
					'Content-Type'  => 'application/json; charset=utf-8',
					'X-Yalla-Event' => $event,
					'User-Agent'    => 'YallaLMS/' . ( defined( 'YALLA_LMS_VERSION' ) ? YALLA_LMS_VERSION : '1' ) . '; ' . \YallaLMS\I18n\Languages::site_home(),
				),
				'body'     => wp_json_encode( self::body( $event, $data, time(), \YallaLMS\I18n\Languages::site_home() ) ),
			)
		);
		return true;
	}

	/* --------------------------------------------------------------- shapes */

	private static function student( $user_id ) {
		$u = get_userdata( (int) $user_id );
		if ( ! $u ) {
			return null;
		}
		return array(
			'id'    => (int) $u->ID,
			'name'  => \YallaLMS\Courses\Builder_Rest::user_name( $u ),
			'email' => $u->user_email,
			'phone' => (string) get_user_meta( $u->ID, \YallaLMS\Auth\Phone::META, true ),
		);
	}

	private static function course( $course_id ) {
		$course_id = (int) $course_id;
		return $course_id ? array(
			'id'    => $course_id,
			'title' => get_the_title( $course_id ),
			'url'   => get_permalink( $course_id ),
		) : null;
	}

	/* --------------------------------------------------------------- events */

	public function enrolled( $user_id, $course_id, $source = '', $order_id = 0 ) {
		self::send(
			'enrolled',
			array(
				'student'  => self::student( $user_id ),
				'course'   => self::course( $course_id ),
				'source'   => (string) $source,
				'order_id' => (int) $order_id ? (int) $order_id : null,
			)
		);
	}

	public function completed( $user_id, $course_id ) {
		self::send(
			'course_completed',
			array(
				'student' => self::student( $user_id ),
				'course'  => self::course( $course_id ),
			)
		);
	}

	public function certificate( $row ) {
		if ( ! is_array( $row ) ) {
			return;
		}
		self::send(
			'certificate_issued',
			array(
				'student'     => self::student( $row['user_id'] ),
				'course'      => self::course( $row['course_id'] ),
				'certificate' => array(
					'code' => (string) $row['code'],
					'url'  => \YallaLMS\Courses\Certificates::url( $row['code'] ),
				),
			)
		);
	}

	public function exam_result( $a ) {
		if ( ! is_array( $a ) ) {
			return;
		}
		$guest = isset( $a['guest'] ) && is_array( $a['guest'] ) ? $a['guest'] : array();
		self::send(
			'exam_result',
			array(
				'student' => ! empty( $a['user_id'] ) ? self::student( $a['user_id'] ) : array(
					'id'    => 0,
					'name'  => isset( $guest['name'] ) ? (string) $guest['name'] : '',
					'email' => isset( $guest['email'] ) ? (string) $guest['email'] : '',
					'phone' => isset( $guest['phone'] ) ? (string) $guest['phone'] : '',
				),
				'course'  => self::course( isset( $a['course_id'] ) ? $a['course_id'] : 0 ),
				'exam'    => array(
					'id'    => (int) $a['exam_id'],
					'title' => get_the_title( (int) $a['exam_id'] ),
				),
				'score'   => (float) $a['score'],
				'max'     => (float) $a['max_score'],
				'percent' => (float) $a['percent'],
				'passed'  => (bool) (int) $a['passed'],
			)
		);
	}

	public function assignment_graded( $row ) {
		if ( ! is_array( $row ) ) {
			return;
		}
		$s = \YallaLMS\Courses\Lesson::assignment( (int) $row['assignment_id'] );
		self::send(
			'assignment_graded',
			array(
				'student'    => self::student( $row['user_id'] ),
				'course'     => self::course( $row['course_id'] ),
				'assignment' => array(
					'id'    => (int) $row['assignment_id'],
					'title' => get_the_title( (int) $row['assignment_id'] ),
				),
				'points'     => (float) $row['points'],
				'total'      => (float) $s['total_points'],
				'passed'     => (bool) (int) $row['passed'],
			)
		);
	}

	/**
	 * A WooCommerce order with courses is paid (processing or completed). Sent once per order.
	 *
	 * @param int $order_id Order.
	 */
	public function order_paid( $order_id ) {
		$order = function_exists( 'wc_get_order' ) ? wc_get_order( $order_id ) : null;
		if ( ! $order || $order->get_meta( '_yl_webhook_paid' ) ) {
			return;
		}
		$courses = \YallaLMS\Payments\WooCommerce::order_courses( $order );
		if ( ! $courses || '' === self::url() ) {
			return;
		}
		$order->update_meta_data( '_yl_webhook_paid', 1 );
		$order->save_meta_data();
		self::send(
			'order_paid',
			array(
				'order'   => array(
					'id'       => (int) $order->get_id(),
					'number'   => (string) $order->get_order_number(),
					'status'   => (string) $order->get_status(),
					'total'    => (string) $order->get_total(),
					'currency' => (string) $order->get_currency(),
				),
				'student' => $order->get_customer_id() ? self::student( $order->get_customer_id() ) : array(
					'id'    => 0,
					'name'  => trim( $order->get_billing_first_name() . ' ' . $order->get_billing_last_name() ),
					'email' => (string) $order->get_billing_email(),
					'phone' => (string) $order->get_billing_phone(),
				),
				'courses' => array_values( array_filter( array_map( array( __CLASS__, 'course' ), $courses ) ) ),
			)
		);
	}
}
