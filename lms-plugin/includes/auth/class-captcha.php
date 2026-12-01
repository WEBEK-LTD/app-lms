<?php
/**
 * Settings › Login & Registration › Security: Google reCAPTCHA (v2 checkbox or
 * v3 score) and Cloudflare Turnstile. When both are on, "When Both Are On, Use"
 * picks one.
 *
 * Checked on the server for sign-in, code requests, sign-up, password reset and
 * when a guest (or an exam with an information form) starts an exam.
 *
 * A passed check gives the browser a short "human pass" (10 minutes, a few
 * requests, same IP), so a student who ticked the box once isn't asked again
 * when they resend a code or retype a password.
 *
 * Verify URLs: https://www.google.com/recaptcha/api/siteverify and
 * https://challenges.cloudflare.com/turnstile/v0/siteverify. Secret keys stay
 * on the server.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Auth;

use WP_Error;
use YallaLMS\Core\Settings;
use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Captcha {

	const RECAPTCHA_VERIFY = 'https://www.google.com/recaptcha/api/siteverify';
	const TURNSTILE_VERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
	const PASS_TTL         = 600;
	const PASS_USES        = 8;

	/** @var Settings */
	private $settings;

	/** @var Captcha|null */
	private static $instance = null;

	/** @var string Pass issued during this request. */
	private static $issued = '';

	public function __construct( Settings $settings ) {
		$this->settings = $settings;
	}

	public static function instance() {
		if ( null === self::$instance ) {
			self::$instance = new self( yalla_lms()->settings() );
		}
		return self::$instance;
	}

	/** @return string '', 'recaptcha' or 'turnstile'. */
	public function provider() {
		$s   = $this->settings;
		$rec = $s->enabled( 'login.recaptcha_on_sign_in_sign_up_and_exams' ) && '' !== trim( (string) $s->get( 'login.recaptcha_keys_a', '' ) ) && '' !== trim( (string) $s->get( 'login.recaptcha_keys_b', '' ) );
		$ts  = $s->enabled( 'login.cloudflare_turnstile' ) && '' !== trim( (string) $s->get( 'login.turnstile_keys_a', '' ) ) && '' !== trim( (string) $s->get( 'login.turnstile_keys_b', '' ) );
		return self::choose( $rec, $ts, (string) $s->get( 'login.captcha_when_both_are_on', 'Cloudflare Turnstile' ) );
	}

	/**
	 * Which check runs.
	 *
	 * @param bool   $recaptcha reCAPTCHA is on and has keys.
	 * @param bool   $turnstile Turnstile is on and has keys.
	 * @param string $prefer    "reCAPTCHA" or "Cloudflare Turnstile".
	 * @return string
	 */
	public static function choose( $recaptcha, $turnstile, $prefer ) {
		if ( $recaptcha && $turnstile ) {
			return 'reCAPTCHA' === $prefer ? 'recaptcha' : 'turnstile';
		}
		return $recaptcha ? 'recaptcha' : ( $turnstile ? 'turnstile' : '' );
	}

	public function version() {
		return 'v3 score' === $this->settings->get( 'login.recaptcha_version' ) ? 'v3' : 'v2';
	}

	/** What the browser needs: provider, site key, version. Never the secret. */
	public function public_config() {
		$p = $this->provider();
		if ( '' === $p ) {
			return array( 'provider' => '' );
		}
		return array(
			'provider' => $p,
			'siteKey'  => trim( (string) $this->settings->get( 'recaptcha' === $p ? 'login.recaptcha_keys_a' : 'login.turnstile_keys_a', '' ) ),
			'version'  => 'recaptcha' === $p ? $this->version() : '',
			'lang'     => substr( determine_locale(), 0, 2 ),
		);
	}

	/** Loads the provider's script and the small wrapper (assets/js/captcha.js). */
	public function enqueue() {
		$c = $this->public_config();
		if ( '' === $c['provider'] ) {
			return;
		}
		if ( 'recaptcha' === $c['provider'] ) {
			$src = 'v3' === $c['version']
				? add_query_arg( 'render', rawurlencode( $c['siteKey'] ), 'https://www.google.com/recaptcha/api.js' )
				: add_query_arg(
					array(
						'render' => 'explicit',
						'hl'     => $c['lang'],
					),
					'https://www.google.com/recaptcha/api.js'
				);
		} else {
			$src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
		}
		wp_enqueue_script( 'yalla-captcha-api', $src, array(), null, true ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion -- the provider's own script.
		wp_enqueue_script( 'yalla-captcha', UI::asset( 'js/captcha.js' ), array( 'yalla-captcha-api' ), YALLA_LMS_VERSION, true );
		wp_localize_script( 'yalla-captcha', 'yallaCaptchaConfig', $c );
	}

	/**
	 * Checks a request: a human pass from earlier, or a fresh token.
	 *
	 * @param string $token  Token from the widget (or '').
	 * @param string $pass   Human pass from an earlier response (or '').
	 * @param string $action login | code | register | reset | exam.
	 * @return true|WP_Error
	 */
	public function check( $token, $pass, $action ) {
		$provider = $this->provider();
		/**
		 * Lets a trusted client (for example a signed request from the Yallapp app) skip the bot check.
		 *
		 * @param bool   $skip   Default false.
		 * @param string $action What is being done.
		 */
		if ( '' === $provider || apply_filters( 'yalla_lms_captcha_skip', false, $action ) ) {
			return true;
		}
		if ( '' !== (string) $pass && $this->use_pass( (string) $pass ) ) {
			return true;
		}
		$token = trim( (string) $token );
		if ( '' === $token ) {
			return new WP_Error( 'captcha', __( 'Please confirm you’re not a robot.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		$ok = 'recaptcha' === $provider ? $this->verify_recaptcha( $token, $action ) : $this->verify_turnstile( $token );
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}
		self::$issued = $this->issue_pass();
		return true;
	}

	/**
	 * Exams that get the bot check: taken by a guest, or with an information form.
	 *
	 * @param int $exam_id Exam.
	 * @return bool
	 */
	public static function exam_needs_check( $exam_id ) {
		if ( '' === self::instance()->provider() ) {
			return false;
		}
		$form = class_exists( '\\YallaLMS\\Exams\\Exam_Extras' ) ? (array) \YallaLMS\Exams\Exam_Extras::fields( (int) $exam_id ) : array();
		return ! is_user_logged_in() || ! empty( $form );
	}

	/** The pass issued during this request, for the response. */
	public static function issued() {
		return self::$issued;
	}

	private function post( $url, array $body ) {
		$res = wp_remote_post(
			$url,
			array(
				'timeout' => 8,
				'body'    => $body,
			)
		);
		if ( is_wp_error( $res ) ) {
			return new WP_Error( 'captcha_down', __( 'We couldn’t check that you’re not a robot. Try again in a minute.', 'yalla-lms' ), array( 'status' => 503 ) );
		}
		$data = json_decode( (string) wp_remote_retrieve_body( $res ), true );
		return is_array( $data ) ? $data : array();
	}

	private function verify_recaptcha( $token, $action ) {
		$data = $this->post(
			self::RECAPTCHA_VERIFY,
			array(
				'secret'   => trim( (string) $this->settings->get( 'login.recaptcha_keys_b', '' ) ),
				'response' => $token,
				'remoteip' => Auth_Service::ip(),
			)
		);
		if ( is_wp_error( $data ) ) {
			return $data;
		}
		$min = (float) $this->settings->get( 'login.recaptcha_minimum_score', 0.5 );
		return self::judge_recaptcha( $data, 'v3' === $this->version(), $min, $action );
	}

	/**
	 * Reads Google's siteverify answer.
	 *
	 * @param array  $data   { success, score?, action?, error-codes? }.
	 * @param bool   $v3     Score-based keys.
	 * @param float  $min    Lowest score let through.
	 * @param string $action Expected action (v3).
	 * @return true|WP_Error
	 */
	public static function judge_recaptcha( array $data, $v3, $min, $action ) {
		if ( empty( $data['success'] ) ) {
			return new WP_Error( 'captcha', __( 'The robot check didn’t pass. Try again.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		if ( $v3 ) {
			$min = max( 0.0, min( 1.0, (float) $min ) );
			if ( ! isset( $data['score'] ) || (float) $data['score'] < $min || ( isset( $data['action'] ) && '' !== (string) $action && $data['action'] !== $action ) ) {
				return new WP_Error( 'captcha', __( 'This request looks automated. Try again, or use another network.', 'yalla-lms' ), array( 'status' => 403 ) );
			}
		}
		return true;
	}

	private function verify_turnstile( $token ) {
		$data = $this->post(
			self::TURNSTILE_VERIFY,
			array(
				'secret'          => trim( (string) $this->settings->get( 'login.turnstile_keys_b', '' ) ),
				'response'        => $token,
				'remoteip'        => Auth_Service::ip(),
				'idempotency_key' => wp_generate_uuid4(),
			)
		);
		if ( is_wp_error( $data ) ) {
			return $data;
		}
		return empty( $data['success'] ) ? new WP_Error( 'captcha', __( 'The robot check didn’t pass. Try again.', 'yalla-lms' ), array( 'status' => 403 ) ) : true;
	}

	private function issue_pass() {
		$pass = bin2hex( random_bytes( 16 ) );
		set_transient(
			'yalla_human_' . hash( 'sha256', $pass ),
			array(
				'ip'   => Auth_Service::ip(),
				'uses' => 0,
			),
			self::PASS_TTL
		);
		return $pass;
	}

	private function use_pass( $pass ) {
		if ( ! preg_match( '/^[a-f0-9]{32}$/', $pass ) ) {
			return false;
		}
		$key = 'yalla_human_' . hash( 'sha256', $pass );
		$row = get_transient( $key );
		if ( ! is_array( $row ) || Auth_Service::ip() !== $row['ip'] || (int) $row['uses'] >= self::PASS_USES ) {
			return false;
		}
		++$row['uses'];
		set_transient( $key, $row, self::PASS_TTL );
		return true;
	}
}
