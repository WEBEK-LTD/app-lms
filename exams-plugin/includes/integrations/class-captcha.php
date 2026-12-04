<?php
/**
 * The bot check before an exam starts: Google reCAPTCHA (v2 checkbox or v3)
 * or Cloudflare Turnstile, with the keys in Settings › Integrations, turned
 * on per exam ("Bot check on this exam").
 *
 * With Yalla LMS and its own bot check set up (Settings › Login), that one is
 * used and nothing here runs. Otherwise this class answers the filters the
 * player asks through Core\Lms (yalla_exams_captcha_needed,
 * yalla_exams_captcha_enqueue, yalla_exams_captcha_check) and checks the
 * token sent with player/start itself.
 *
 * The browser part (includes/integrations/assets/captcha.js) offers the same
 * window.YallaCaptcha API as Yalla LMS's: fields(action) → {captcha, human}.
 * A passed check gives a "human pass" good for 30 minutes, so a taker isn't
 * asked twice. The secret keys never leave the server.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations;

use WP_Error;
use YallaExams\Core\Lms;
use YallaExams\Core\Settings;

defined( 'ABSPATH' ) || exit;

final class Captcha {

	const PASS = 'yalla_exams_human_';

	/** @var string */
	private static $issued = '';

	public function register() {
		add_filter( 'yalla_exams_captcha_needed', array( $this, 'needed_filter' ), 10, 2 );
		add_action( 'yalla_exams_captcha_enqueue', array( __CLASS__, 'enqueue' ) );
		add_filter( 'yalla_exams_captcha_check', array( $this, 'check_filter' ), 10, 3 );
		add_filter( 'rest_request_before_callbacks', array( $this, 'guard_start' ), 10, 3 );
		add_filter( 'rest_post_dispatch', array( $this, 'add_pass' ), 10, 3 );
	}

	/** recaptcha_v2 | recaptcha_v3 | turnstile, or '' when its keys are missing. */
	public static function provider() {
		$p = (string) Settings::get( 'captcha_provider', 'recaptcha_v2' );
		if ( 'turnstile' === $p ) {
			return '' !== self::site_key() && '' !== self::secret() ? 'turnstile' : '';
		}
		$p = 'recaptcha_v3' === $p ? 'recaptcha_v3' : 'recaptcha_v2';
		return '' !== self::site_key() && '' !== self::secret() ? $p : '';
	}

	public static function site_key() {
		return trim( (string) Settings::get( 'turnstile' === Settings::get( 'captcha_provider', '' ) ? 'turnstile_site_key' : 'recaptcha_site_key', '' ) );
	}

	private static function secret() {
		return trim( (string) Settings::get( 'turnstile' === Settings::get( 'captcha_provider', '' ) ? 'turnstile_secret_key' : 'recaptcha_secret_key', '' ) );
	}

	/** Is Yalla LMS's own bot check set up (then it is the one used)? */
	public static function lms_has_own() {
		return Lms::active() && is_callable( array( '\\YallaLMS\\Auth\\Captcha', 'instance' ) ) && '' !== (string) \YallaLMS\Auth\Captcha::instance()->provider();
	}

	/** Does this exam ask for our bot check? */
	public static function needed( $exam_id ) {
		return (bool) Settings::exam_value( (int) $exam_id, 'recaptcha_on', false ) && '' !== self::provider() && ! self::lms_has_own();
	}

	public function needed_filter( $needed, $exam_id ) {
		return $needed || self::needed( $exam_id );
	}

	/** What the browser needs (no secret). */
	public static function public_config() {
		$p = self::provider();
		return array(
			'provider' => 'turnstile' === $p ? 'turnstile' : ( '' === $p ? '' : 'recaptcha' ),
			'version'  => 'recaptcha_v3' === $p ? 'v3' : 'v2',
			'siteKey'  => self::site_key(),
			'lang'     => sanitize_key( (string) Settings::get( 'recaptcha_language', '' ) ),
			'theme'    => 'dark' === Settings::get( 'recaptcha_theme', 'light' ) ? 'dark' : 'light',
		);
	}

	/** Loads the provider's script and ours (the provider's script has to come from the provider). */
	public static function enqueue() {
		$c = self::public_config();
		if ( '' === $c['provider'] ) {
			return;
		}
		if ( 'turnstile' === $c['provider'] ) {
			$src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
		} elseif ( 'v3' === $c['version'] ) {
			$src = add_query_arg( 'render', rawurlencode( $c['siteKey'] ), 'https://www.google.com/recaptcha/api.js' );
		} else {
			$src = add_query_arg(
				array_filter(
					array(
						'render' => 'explicit',
						'hl'     => $c['lang'],
					)
				),
				'https://www.google.com/recaptcha/api.js'
			);
		}
		wp_enqueue_script( 'yalla-exams-captcha-api', $src, array(), null, true ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion -- the provider's own script.
		wp_enqueue_script( 'yalla-exams-captcha', plugins_url( 'assets/captcha.js', __FILE__ ), array( 'yalla-exams-captcha-api' ), YALLA_EXAMS_VERSION, true );
		wp_localize_script( 'yalla-exams-captcha', 'yallaExamsCaptcha', $c );
	}

	/**
	 * Verifies a token with the provider.
	 *
	 * @param string $token Token.
	 * @return true|WP_Error
	 */
	public static function verify( $token ) {
		$p = self::provider();
		if ( '' === $p ) {
			return true;
		}
		$url = 'turnstile' === $p ? 'https://challenges.cloudflare.com/turnstile/v0/siteverify' : 'https://www.google.com/recaptcha/api/siteverify';
		$res = Http::json(
			'turnstile' === $p ? 'Turnstile' : 'reCAPTCHA',
			'POST',
			$url,
			array(
				'timeout' => 8,
				'form'    => array_filter(
					array(
						'secret'   => self::secret(),
						'response' => (string) $token,
						'remoteip' => Lms::ip(),
					)
				),
			)
		);
		if ( is_wp_error( $res ) ) {
			return new WP_Error( 'captcha_down', __( 'We couldn’t check that you’re not a robot. Try again in a minute.', 'yalla-exams' ), array( 'status' => 503 ) );
		}
		return self::judge( $res, $p, (float) Settings::get( 'recaptcha_score', 0.5 ) );
	}

	/**
	 * The provider's answer, judged.
	 *
	 * @param array  $res      Answer.
	 * @param string $provider Provider.
	 * @param float  $min      Lowest v3 score accepted.
	 * @return true|WP_Error
	 */
	public static function judge( array $res, $provider, $min ) {
		$bad = new WP_Error( 'captcha', __( 'The robot check didn’t pass. Try again.', 'yalla-exams' ), array( 'status' => 403 ) );
		if ( empty( $res['success'] ) ) {
			return $bad;
		}
		if ( 'recaptcha_v3' === $provider ) {
			if ( isset( $res['action'] ) && 'exam' !== $res['action'] ) {
				return $bad;
			}
			if ( (float) ( $res['score'] ?? 0 ) < max( 0.1, min( 0.9, (float) $min ) ) ) {
				return $bad;
			}
		}
		return true;
	}

	/**
	 * A request's check: a human pass from earlier, or a fresh token.
	 *
	 * @param string $token Token.
	 * @param string $pass  Human pass.
	 * @return true|WP_Error
	 */
	public static function check( $token, $pass ) {
		$pass = preg_replace( '/[^A-Za-z0-9]/', '', (string) $pass );
		if ( '' !== $pass && get_transient( self::PASS . $pass ) ) {
			return true;
		}
		$token = trim( (string) $token );
		if ( '' === $token ) {
			return new WP_Error( 'captcha', __( 'Please confirm you’re not a robot.', 'yalla-exams' ), array( 'status' => 403 ) );
		}
		$ok = self::verify( $token );
		if ( true !== $ok ) {
			return $ok;
		}
		self::$issued = wp_generate_password( 32, false, false );
		set_transient( self::PASS . self::$issued, 1, 30 * MINUTE_IN_SECONDS );
		return true;
	}

	public function check_filter( $ok, $token, $pass ) {
		return true === $ok ? self::check( $token, $pass ) : $ok;
	}

	/**
	 * player/start: the exam asks for our check, so the request must carry a
	 * token or a human pass. Runs only when the page shows the widget (the
	 * player asks Core\Lms::captcha_needed(), which answers our filter).
	 *
	 * @param mixed            $response Response so far.
	 * @param array            $handler  Route handler.
	 * @param \WP_REST_Request $request  Request.
	 * @return mixed
	 */
	public function guard_start( $response, $handler, $request ) {
		if ( null !== $response || ! $request instanceof \WP_REST_Request || '/yalla-exams/v1/player/start' !== $request->get_route() ) {
			return $response;
		}
		$exam = (int) $request->get_param( 'exam' );
		if ( ! $exam || ! self::needed( $exam ) || ! Lms::captcha_needed( $exam ) || Lms::active() ) {
			// With Yalla LMS active the player runs Core\Lms::captcha_check(), which answers our filter.
			return $response;
		}
		$ok = self::check( (string) $request->get_param( 'captcha' ), (string) $request->get_param( 'human' ) );
		return true === $ok ? $response : $ok;
	}

	/** Adds the human pass to a successful start, like Yalla LMS does. */
	public function add_pass( $result, $server, $request ) {
		if ( '' !== self::$issued && $result instanceof \WP_REST_Response && $request instanceof \WP_REST_Request && 0 === strpos( $request->get_route(), '/yalla-exams/v1/player/' ) ) {
			$data = $result->get_data();
			if ( is_array( $data ) ) {
				$data['human'] = self::$issued;
				$result->set_data( $data );
			}
		}
		return $result;
	}
}
