<?php
/**
 * WP6 integrations: mailing lists, Zapier and webhooks, Slack, Google Sheets,
 * Uncanny Automator, GamiPress, myCred and the bot check, with their screens
 * and REST routes (under yalla-exams/v1/pay/).
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations;

use WP_Error;
use WP_REST_Request;
use WP_REST_Response;
use YallaExams\Core\Access;
use YallaExams\Core\Admin;
use YallaExams\Core\Rest;
use YallaExams\Integrations\Lists\Aweber;
use YallaExams\Payments\Paywall;

defined( 'ABSPATH' ) || exit;

final class Module {

	public function register() {
		add_filter( 'yalla_exams_exam_settings', array( Fields::class, 'exam' ), 20 );
		add_filter( 'yalla_exams_general_settings', array( Fields::class, 'general' ), 20 );
		add_filter( 'yalla_exams_save_settings', array( Fields::class, 'on_save' ), 20, 3 );
		( new Dispatcher() )->register();
		( new Points() )->register();
		( new Captcha() )->register();
		( new Screen() )->register();
		( new Exam_Panel() )->register();
		add_action( 'automator_add_integration', array( $this, 'automator' ) );
		add_action( 'rest_api_init', array( $this, 'routes' ) );
	}

	/** Uncanny Automator: the integration and its triggers (only when it loads them). */
	public function automator() {
		if ( ! class_exists( '\\Uncanny_Automator\\Integration' ) || ! class_exists( '\\Uncanny_Automator\\Recipe\\Trigger' ) ) {
			return;
		}
		new Automator\Integration();
		new Automator\Completed();
		new Automator\Passed();
		new Automator\Failed();
		new Automator\Score();
	}

	public function routes() {
		register_rest_route(
			Rest::NS,
			'/pay/lists/(?P<source>[a-z_]+)',
			array(
				'methods'             => 'GET',
				'callback'            => array( __CLASS__, 'lists' ),
				'permission_callback' => Rest::can( 'edit_yalla_exams' ),
			)
		);
		register_rest_route(
			Rest::NS,
			'/pay/test/(?P<service>[a-z_]+)',
			array(
				'methods'             => 'POST',
				'callback'            => array( __CLASS__, 'test' ),
				'permission_callback' => function () {
					return Access::can_configure() ? true : Rest::denied();
				},
			)
		);
		register_rest_route(
			Rest::NS,
			'/pay/connect/(?P<service>aweber|slack)',
			array(
				'methods'             => 'GET',
				'callback'            => array( __CLASS__, 'connected' ),
				'permission_callback' => Rest::open(), // The one-time state ties it to the admin who started.
			)
		);
	}

	/**
	 * A picker's choices: kept ones, or loaded now with ?refresh=1.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response|WP_Error
	 */
	public static function lists( WP_REST_Request $r ) {
		$source = sanitize_key( (string) $r['source'] );
		if ( ! isset( Services::sources()[ $source ] ) ) {
			return new WP_Error( 'not_found', __( 'Unknown service.', 'yalla-exams' ), array( 'status' => 404 ) );
		}
		$items = $r->get_param( 'refresh' ) ? Services::refresh( $source ) : Services::cached( $source );
		if ( is_wp_error( $items ) ) {
			return new WP_Error( $items->get_error_code(), $items->get_error_message(), array( 'status' => 400 ) );
		}
		$out = array();
		foreach ( (array) $items as $id => $name ) {
			$out[] = array(
				'id'   => (string) $id,
				'name' => (string) $name,
			);
		}
		return new WP_REST_Response( array( 'items' => $out ), 200 );
	}

	/**
	 * Tests a service with the saved keys.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function test( WP_REST_Request $r ) {
		$svc = sanitize_key( (string) $r['service'] );
		$res = self::run_test( $svc );
		Log::add( $svc, $res, __( 'connection test', 'yalla-exams' ) );
		return new WP_REST_Response(
			array(
				'ok'      => ! is_wp_error( $res ),
				'message' => is_wp_error( $res ) ? $res->get_error_message() : (string) $res,
			),
			200
		);
	}

	/**
	 * What the test of a service says.
	 *
	 * @param string $svc Service.
	 * @return string|WP_Error
	 */
	public static function run_test( $svc ) {
		$g = Paywall::gateway( $svc );
		if ( $g ) {
			$ok = $g->test();
			return is_wp_error( $ok ) ? $ok : __( 'The keys work.', 'yalla-exams' );
		}
		$list = Services::get( $svc );
		if ( $list ) {
			$got = Services::refresh( $svc );
			if ( is_wp_error( $got ) ) {
				return $got;
			}
			/* translators: %d: number of lists */
			return sprintf( _n( 'Connected. %d list found.', 'Connected. %d lists found.', count( $got ), 'yalla-exams' ), count( $got ) );
		}
		$sample = array(
			'name'       => __( 'Test taker', 'yalla-exams' ),
			'email'      => 'test@example.com',
			'first'      => __( 'Test', 'yalla-exams' ),
			'last'       => '',
			'phone'      => '',
			'user_id'    => 0,
			'exam_id'    => 0,
			'exam'       => __( 'Connection test', 'yalla-exams' ),
			'course'     => '',
			'score'      => 8,
			'max'        => 10,
			'percent'    => 80.0,
			'passed'     => true,
			'correct'    => 8,
			'wrong'      => 2,
			'questions'  => 10,
			'time'       => 300,
			'fields'     => array(),
			'attempt_id' => 0,
			'date'       => gmdate( 'Y-m-d H:i:s' ),
			'url'        => home_url( '/' ),
			'ip'         => '',
			'lms'        => false,
		);
		switch ( $svc ) {
			case 'webhook':
				if ( '' === Automation::webhook_url() ) {
					return new WP_Error( 'yalla_exams_not_ready', __( 'Add the webhook address first.', 'yalla-exams' ) );
				}
				$res = Automation::send_webhook( 'test', Automation::webhook_data( $sample, (array) \YallaExams\Core\Settings::get( 'zapier_fields', array() ) ) );
				return is_wp_error( $res ) ? $res : __( 'A test result was sent.', 'yalla-exams' );
			case 'slack':
				if ( ! Slack::ready() ) {
					return new WP_Error( 'yalla_exams_not_ready', __( 'Connect Slack or add an incoming webhook first.', 'yalla-exams' ) );
				}
				$res = Slack::post( Slack::message( $sample ) );
				return is_wp_error( $res ) ? $res : __( 'A test message was posted.', 'yalla-exams' );
			case 'sheets':
				if ( ! Automation::sheets_ready() ) {
					return new WP_Error( 'yalla_exams_not_ready', __( 'Paste the service account key first.', 'yalla-exams' ) );
				}
				$t = Lms_Bridge::google_token( Automation::sheets_key(), Automation::SHEETS_SCOPE );
				/* translators: %s: service account email */
				return is_wp_error( $t ) ? $t : sprintf( __( 'Signed in as %s.', 'yalla-exams' ), Google::account_email( Automation::sheets_key() ) );
		}
		return new WP_Error( 'yalla_exams_source', __( 'Unknown service.', 'yalla-exams' ) );
	}

	/**
	 * AWeber or Slack sent the admin back with a code.
	 *
	 * @param WP_REST_Request $r Request.
	 */
	public static function connected( WP_REST_Request $r ) {
		$svc = (string) $r['service'];
		$uid = 'aweber' === $svc ? Aweber::take_state( (string) $r->get_param( 'state' ) ) : Slack::take_state( (string) $r->get_param( 'state' ) );
		$tab = 'aweber' === $svc ? 'lists' : 'automation';
		if ( ! $uid || ( ! user_can( $uid, 'manage_yalla_exams' ) && ! user_can( $uid, 'manage_options' ) ) ) {
			wp_safe_redirect( admin_url() );
			exit;
		}
		wp_set_current_user( $uid );
		$code = sanitize_text_field( (string) $r->get_param( 'code' ) );
		if ( '' === $code ) {
			$res = new WP_Error( 'yalla_exams_oauth', __( 'The connection was cancelled.', 'yalla-exams' ) );
		} elseif ( ! yalla_exams()->gate()->can_write() ) {
			$res = new WP_Error( 'read_only', __( 'Your Yallapp plan for Yalla Exams isn’t active, so settings can’t be changed.', 'yalla-exams' ) );
		} else {
			$res = 'aweber' === $svc ? Aweber::finish( $code ) : Slack::finish( $code );
		}
		Services::forget( 'aweber' === $svc ? 'aweber' : 'slack_conversations' );
		Log::add( $svc, $res, __( 'connected', 'yalla-exams' ) );
		Admin::flash( is_wp_error( $res ) ? array( 'b', $res->get_error_message() ) : array( 'ok', __( 'Connected.', 'yalla-exams' ) ) );
		wp_safe_redirect( Admin::url( Screen::VIEW, array( 'tab' => $tab ) ) );
		exit;
	}
}
