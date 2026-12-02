<?php
/**
 * Sign-in and sign-up with four methods:
 *   email + password, email + code, phone + password, phone + WhatsApp code.
 *
 * Codes: WhatsApp codes are made and checked by Waabek (default) or made by the
 * site with custom text; email codes are made by the site and sent with wp_mail.
 * Site-made codes are stored as an HMAC, never in plain text.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Auth;

use WP_Error;
use WP_User;
use YallaLMS\Core\Installer;
use YallaLMS\Core\Settings;
use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Auth_Service {

	const PURPOSES = array( 'login', 'register', 'reset', 'checkout', 'exam', 'change', 'admin', 'confirm', 'delete' );

	/** @var Settings */
	private $settings;

	/** @var Waabek_Client */
	private $waabek;

	public function __construct( Settings $settings, Waabek_Client $waabek ) {
		$this->settings = $settings;
		$this->waabek   = $waabek;
	}

	/* ------------------------------------------------------------ methods */

	/** Which of the four methods are switched on. */
	public function methods() {
		$s = $this->settings;
		$m = array(
			'email_password' => $s->enabled( 'login.allowed_methods_email_password' ),
			'email_code'     => $s->enabled( 'login.allowed_methods_email_code_sent_by_email' ),
			'phone_password' => $s->enabled( 'login.allowed_methods_phone_password' ),
			// WhatsApp codes need a Waabek key; until one is saved, the method is not offered.
			'phone_code'     => $s->enabled( 'login.allowed_methods_phone_code_sent_on_whatsapp' ) && $this->whatsapp_ready(),
		);
		if ( ! array_filter( $m ) ) {
			// Nothing usable is switched on (for example only WhatsApp codes, with no key yet): codes by email still work.
			$m['email_code'] = true;
		}
		return $m;
	}

	/** Whether WhatsApp codes can be sent: a Waabek key is saved. */
	public function whatsapp_ready() {
		return $this->waabek && $this->waabek->is_configured();
	}

	public function method_allowed( $channel, $kind ) {
		$m = $this->methods();
		$k = $channel . '_' . $kind;
		return ! empty( $m[ $k ] );
	}

	public function public_config() {
		$first = (string) $this->settings->get( 'login.method_shown_first', 'Phone + code' );
		return array(
			'methods'       => $this->methods(),
			'first'         => strtolower( str_replace( array( ' + ', ' ' ), array( '_', '_' ), $first ) ),
			'country'       => preg_replace( '/[^0-9+]/', '', strtok( (string) $this->settings->get( 'login.default_country_code', '+20 Egypt' ), ' ' ) ),
			'resend'        => (int) $this->settings->get( 'login.resend_wait', 60 ),
			'codeLength'    => 6,
			'minutes'       => $this->code_minutes(),
			'registration'  => $this->settings->enabled( 'login.allow_registration' ),
			'fields'        => (array) $this->settings->get( 'login.fields_on_the_sign_up_form', array() ),
			'required'      => (array) $this->settings->get( 'login.required_fields', array() ),
			'verify'        => $this->verify_channels(),
			'agreement'     => $this->settings->enabled( 'consents.agreement_on_sign_up' ),
			'remember'      => $this->settings->enabled( 'login.remember_me' ),
			'emailFallback' => 'Send code by email' === $this->settings->get( 'login.if_whatsapp_fails' ),
			'resetByCode'   => $this->reset_by_code(),
			'captcha'       => Captcha::instance()->public_config(),
		);
	}

	/**
	 * Settings › Verify on Sign-up as channels, phone first.
	 *
	 * @return string[] Subset of [ 'phone', 'email' ].
	 */
	public function verify_channels() {
		$out = array();
		if ( $this->settings->has( 'login.verify_on_sign_up', 'Phone (WhatsApp code)' ) && $this->whatsapp_ready() ) {
			$out[] = 'phone';
		}
		if ( $this->settings->has( 'login.verify_on_sign_up', 'Email (email code)' ) ) {
			$out[] = 'email';
		}
		return $out;
	}

	/** Minutes a site-made code lasts (Settings › Code Valid For, at least 2). */
	public function code_minutes() {
		return max( 2, (int) $this->settings->get( 'login.code_valid_for', 10 ) );
	}

	/** Digits in a site-made email code (Settings › Code Length, 4 to 8). */
	public function email_code_length() {
		return min( 8, max( 4, (int) $this->settings->get( 'login.code_length', 6 ) ) );
	}

	/* -------------------------------------------------------------- codes */

	/**
	 * Sends a code.
	 *
	 * @param string $channel  'phone' or 'email'.
	 * @param string $target   Phone (any format) or email.
	 * @param string $purpose  One of PURPOSES.
	 * @param bool   $fallback For 'email': $target is a phone; send to that account's email instead.
	 * @return array|WP_Error  { challenge, channel, sent_to, resend_in }
	 */
	public function request_code( $channel, $target, $purpose = 'login', $fallback = false ) {
		$purpose = in_array( $purpose, self::PURPOSES, true ) ? $purpose : 'login';
		$ip      = self::ip();
		if ( 'reset' === $purpose && ! $this->reset_by_code() ) {
			return new WP_Error( 'use_link', __( 'Password resets use an emailed link on this site.', 'yalla-lms' ), array( 'status' => 400 ) );
		}

		if ( 'phone' === $channel ) {
			if ( ! $this->method_allowed( 'phone', 'code' ) && 'login' === $purpose ) {
				return new WP_Error( 'method_off', __( 'Signing in with a WhatsApp code is turned off on this site.', 'yalla-lms' ), array( 'status' => 403 ) );
			}
			$target = Phone::normalize( $target, (string) $this->settings->get( 'login.default_country_code' ) );
			if ( '' === $target ) {
				return new WP_Error( 'bad_phone', __( 'Enter a valid mobile number with its country code.', 'yalla-lms' ), array( 'status' => 400 ) );
			}
		} elseif ( 'email' === $channel ) {
			if ( $fallback ) {
				$user = Phone::user_by_phone( Phone::normalize( $target, (string) $this->settings->get( 'login.default_country_code' ) ) );
				if ( ! $user || ! is_email( $user->user_email ) ) {
					return new WP_Error( 'no_email', __( 'There is no email address linked to this number.', 'yalla-lms' ), array( 'status' => 404 ) );
				}
				$target = $user->user_email;
			} else {
				if ( ! $this->method_allowed( 'email', 'code' ) && 'login' === $purpose ) {
					return new WP_Error( 'method_off', __( 'Signing in with an email code is turned off on this site.', 'yalla-lms' ), array( 'status' => 403 ) );
				}
				$target = sanitize_email( $target );
				if ( ! is_email( $target ) ) {
					return new WP_Error( 'bad_email', __( 'Enter a valid email address.', 'yalla-lms' ), array( 'status' => 400 ) );
				}
			}
		} else {
			return new WP_Error( 'bad_channel', 'Unknown channel.', array( 'status' => 400 ) );
		}

		$limited = $this->check_send_limits( $target, $ip );
		if ( is_wp_error( $limited ) ) {
			$this->log( 'code_blocked', $channel, $target, 0, false, 429, $limited->get_error_code(), $limited->get_error_message() );
			return $limited;
		}

		$challenge = bin2hex( random_bytes( 16 ) );
		$ttl       = $this->code_minutes() * MINUTE_IN_SECONDS;
		$length    = 6;
		$row       = array(
			'challenge'  => $challenge,
			'channel'    => $channel,
			'target'     => $target,
			'purpose'    => $purpose,
			'created_at' => gmdate( 'Y-m-d H:i:s' ),
			'expires_at' => gmdate( 'Y-m-d H:i:s', time() + $ttl ),
		);

		if ( 'phone' === $channel && 'Waabek creates and checks it' === $this->settings->get( 'login.who_makes_the_code' ) ) {
			$otp_id = $this->waabek->send_otp( $target, 'register' === $purpose ? 'verification' : ( 'checkout' === $purpose ? 'transaction' : 'login' ) );
			if ( is_wp_error( $otp_id ) ) {
				return $this->send_failed( $channel, $target, $otp_id );
			}
			$row['provider_ref'] = substr( $otp_id, 0, 64 );
		} else {
			$length           = 'email' === $channel ? $this->email_code_length() : 6;
			$code             = self::make_code( $length );
			$row['code_hash'] = self::hash_code( $challenge, $code );
			$sent             = 'phone' === $channel
				? $this->waabek->send_code_message( $target, $code, $this->code_text( $code ) )
				: $this->send_email_code( $target, $code, $ttl, $purpose );
			if ( is_wp_error( $sent ) ) {
				return $this->send_failed( $channel, $target, $sent );
			}
		}

		global $wpdb;
		$wpdb->insert( Installer::table( 'codes' ), $row ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$this->bump_send_counters( $target, $ip );
		$this->log( 'code_sent', $channel, $target, 0, true, 200 );

		return array(
			'challenge'  => $challenge,
			'channel'    => 'phone' === $channel ? 'whatsapp' : 'email',
			'sent_to'    => UI::mask_target( $target ),
			'resend_in'  => (int) $this->settings->get( 'login.resend_wait', 60 ),
			'expires_in' => $ttl,
			'length'     => $length,
		);
	}

	private function send_failed( $channel, $target, WP_Error $e ) {
		$data = (array) $e->get_error_data();
		$this->log( 'code_sent', $channel, $target, 0, false, (int) ( $data['status'] ?? 0 ), $e->get_error_message(), (string) ( $data['explanation'] ?? '' ) );
		$fallback = 'phone' === $channel && 'Send code by email' === $this->settings->get( 'login.if_whatsapp_fails' );
		$user     = $fallback ? Phone::user_by_phone( $target ) : null;
		return new WP_Error(
			'send_failed',
			'phone' === $channel ? __( 'We couldn’t send the code on WhatsApp.', 'yalla-lms' ) : __( 'We couldn’t send the email. Try again in a minute.', 'yalla-lms' ),
			array(
				'status'         => 502,
				'email_fallback' => $user && is_email( $user->user_email ) ? UI::mask_target( $user->user_email ) : null,
			)
		);
	}

	/**
	 * Checks a code. On success returns the verified identity; the caller decides what to do with it.
	 *
	 * @return array|WP_Error { channel, target, purpose }
	 */
	public function verify_code( $challenge, $code ) {
		global $wpdb;
		$t    = Installer::table( 'codes' );
		$row  = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$t} WHERE challenge = %s", (string) $challenge ), ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$code = preg_replace( '/\D/', '', (string) $code );
		if ( ! $row || $row['used'] ) {
			return new WP_Error( 'expired', __( 'This code has expired. Ask for a new one.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		if ( strtotime( $row['expires_at'] . ' UTC' ) < time() ) {
			return new WP_Error( 'expired', __( 'This code has expired. Ask for a new one.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		if ( $this->is_locked( $row['target'] ) ) {
			return new WP_Error( 'locked', __( 'Too many wrong codes. Try again later.', 'yalla-lms' ), array( 'status' => 429 ) );
		}
		if ( (int) $row['attempts'] >= 5 ) {
			return new WP_Error( 'too_many_attempts', __( 'Too many wrong codes. Ask for a new one.', 'yalla-lms' ), array( 'status' => 429 ) );
		}

		$wpdb->query( $wpdb->prepare( "UPDATE {$t} SET attempts = attempts + 1 WHERE id = %d", $row['id'] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared

		if ( ! empty( $row['provider_ref'] ) ) {
			$ok = $this->waabek->verify_otp( $row['provider_ref'], $code );
		} else {
			$ok = hash_equals( (string) $row['code_hash'], self::hash_code( $row['challenge'], $code ) ) ? true : new WP_Error( 'invalid_code', 'Invalid OTP' );
		}

		if ( is_wp_error( $ok ) ) {
			$this->log( 'code_wrong', $row['channel'], $row['target'], 0, false, 0, $ok->get_error_code() );
			if ( (int) $row['attempts'] + 1 >= 5 ) {
				$this->lock( $row['target'] );
			}
			$messages = array(
				'expired'           => __( 'This code has expired. Ask for a new one.', 'yalla-lms' ),
				'used'              => __( 'This code was already used. Ask for a new one.', 'yalla-lms' ),
				'too_many_attempts' => __( 'Too many wrong codes. Ask for a new one.', 'yalla-lms' ),
			);
			$c        = $ok->get_error_code();
			return new WP_Error( $c, isset( $messages[ $c ] ) ? $messages[ $c ] : __( 'That code isn’t right. Check the message and try again.', 'yalla-lms' ), array( 'status' => 400 ) );
		}

		$wpdb->update( $t, array( 'used' => 1 ), array( 'id' => $row['id'] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		return array(
			'channel' => $row['channel'],
			'target'  => $row['target'],
			'purpose' => $row['purpose'],
		);
	}

	/* ------------------------------------------------------------ sign-in */

	/**
	 * Code sign-in. Existing account → signed in. New → a registration token.
	 * Also completes a sign-up's second verification ($token) and the
	 * "confirm it's you" step for signed-in students (purpose confirm).
	 *
	 * @param string $challenge Challenge from request_code().
	 * @param string $code      What the person typed.
	 * @param bool   $remember  Keep me signed in.
	 * @param string $token     Registration token, when this code verifies the second channel of a sign-up.
	 * @return array|WP_Error
	 */
	public function sign_in_with_code( $challenge, $code, $remember = false, $token = '' ) {
		$v = $this->verify_code( $challenge, $code );
		if ( is_wp_error( $v ) ) {
			return $v;
		}
		if ( in_array( $v['purpose'], array( 'change', 'delete' ), true ) ) {
			return new WP_Error( 'wrong_code', __( 'That code isn’t right. Check the message and try again.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		if ( 'confirm' === $v['purpose'] ) {
			return $this->confirm_with( $v );
		}
		$reg = $token ? get_transient( 'yalla_reg_' . $token ) : false;
		if ( 'register' === $v['purpose'] && is_array( $reg ) ) {
			// Second code of a sign-up that verifies both phone and email.
			$reg                  = self::reg_channels( $reg );
			$reg[ $v['channel'] ] = $v['target'];
			set_transient( 'yalla_reg_' . $token, $reg, 30 * MINUTE_IN_SECONDS );
			return array(
				'status'   => 'verified',
				'token'    => $token,
				'channel'  => $v['channel'],
				'verified' => UI::mask_target( $v['target'] ),
			);
		}
		$user = 'phone' === $v['channel'] ? Phone::user_by_phone( $v['target'] ) : get_user_by( 'email', $v['target'] );
		if ( 'admin' === $v['purpose'] ) {
			$pending = get_transient( 'yalla_2fa_' . $challenge );
			delete_transient( 'yalla_2fa_' . $challenge );
			$user = $pending ? get_user_by( 'id', (int) $pending ) : null;
			if ( ! $user ) {
				return new WP_Error( 'expired', __( 'This code has expired. Ask for a new one.', 'yalla-lms' ), array( 'status' => 400 ) );
			}
			$remember = (bool) get_transient( 'yalla_2fa_r_' . $challenge );
			delete_transient( 'yalla_2fa_r_' . $challenge );
		}
		if ( $user ) {
			if ( 'phone' === $v['channel'] ) {
				update_user_meta( $user->ID, Phone::META, $v['target'] );
				update_user_meta( $user->ID, 'yalla_phone_verified', 1 );
			} else {
				update_user_meta( $user->ID, 'yalla_email_verified', 1 );
			}
			$signed = $this->login( $user, $remember, 'code_' . $v['channel'], true );
			if ( is_wp_error( $signed ) ) {
				return $signed;
			}
			return array(
				'status'   => 'signed_in',
				'redirect' => $this->redirect_for( $user ),
			);
		}
		if ( ! $this->settings->enabled( 'login.allow_registration' ) ) {
			return new WP_Error( 'no_account', __( 'There is no account with this number or email.', 'yalla-lms' ), array( 'status' => 404 ) );
		}
		$token = bin2hex( random_bytes( 16 ) );
		set_transient( 'yalla_reg_' . $token, array( $v['channel'] => $v['target'] ), 30 * MINUTE_IN_SECONDS );
		return array(
			'status'   => 'needs_profile',
			'token'    => $token,
			'verified' => UI::mask_target( $v['target'] ),
			'channel'  => $v['channel'],
		);
	}

	/**
	 * A sign-up's verified channels, [ 'phone' => digits, 'email' => address ].
	 *
	 * @param mixed $reg Stored transient (older format: { channel, target }).
	 * @return array
	 */
	private static function reg_channels( $reg ) {
		if ( ! is_array( $reg ) ) {
			return array();
		}
		if ( isset( $reg['channel'], $reg['target'] ) ) {
			return array( (string) $reg['channel'] => (string) $reg['target'] );
		}
		return array_intersect_key( $reg, array_flip( array( 'phone', 'email' ) ) );
	}

	/* ------------------------------------------------- confirm it's you */

	/**
	 * Settings › Also Ask for a Code Before: does this step need a fresh code
	 * from the signed-in user?
	 *
	 * @param string $what 'Checkout', 'Proctored exams' or 'Changing phone or email'.
	 * @return bool
	 */
	public function needs_confirm( $what ) {
		$uid = get_current_user_id();
		if ( ! $uid || ! $this->asks_code_before( $what ) ) {
			return false;
		}
		return ! $this->is_confirmed( $uid );
	}

	/**
	 * Whether Settings › Also Ask for a Code Before has this step ticked.
	 * "Proctored exams" is the same switch as Settings › Exams › Verify Identity
	 * by WhatsApp Before Proctored Exams (kept in sync when either is saved).
	 *
	 * @param string $what Option text.
	 * @return bool
	 */
	public function asks_code_before( $what ) {
		if ( 'Proctored exams' === $what ) {
			return $this->settings->enabled( 'exams.verify_identity_by_whatsapp_before_proctored_exams' );
		}
		return $this->settings->has( 'login.also_ask_for_a_code_before', $what );
	}

	/** Password reset by code (ticked) or by an emailed link (not ticked). */
	public function reset_by_code() {
		return $this->asks_code_before( 'Password reset' );
	}

	/**
	 * For other modules (instructor withdrawals, checkout, …): does the
	 * signed-in user need to confirm with a fresh code before this step?
	 *
	 *     $ok = yalla_lms()->auth()->require_fresh_code( wp_get_current_user(), 'withdrawal', $back_url );
	 *     if ( is_wp_error( $ok ) ) { // send them to $ok->get_error_data()['url'] }
	 *
	 * @param \WP_User|int|null $user Signed-in user (a code proves this browser session).
	 * @param string            $step withdrawal | checkout | change | exam.
	 * @param string            $back Same-site page to come back to after the code.
	 * @return true|WP_Error WP_Error code needs_confirm with data { status: 403, url }.
	 */
	public function require_fresh_code( $user = null, $step = 'withdrawal', $back = '' ) {
		$steps = array(
			'withdrawal' => 'Instructor withdrawals',
			'checkout'   => 'Checkout',
			'change'     => 'Changing phone or email',
			'exam'       => 'Proctored exams',
		);
		$what  = isset( $steps[ $step ] ) ? $steps[ $step ] : (string) $step;
		$uid   = $user instanceof WP_User ? $user->ID : (int) $user;
		if ( ! $this->asks_code_before( $what ) ) {
			return true;
		}
		if ( ! $uid || get_current_user_id() !== $uid ) {
			return new WP_Error( 'signed_out', __( 'Sign in first.', 'yalla-lms' ), array( 'status' => 401 ) );
		}
		if ( $this->is_confirmed( $uid ) ) {
			return true;
		}
		$back = $back ? $back : ( wp_get_referer() ? wp_get_referer() : home_url( '/' ) );
		return new WP_Error(
			'needs_confirm',
			__( 'For your security, confirm it’s you with a code first.', 'yalla-lms' ),
			array(
				'status' => 403,
				'url'    => $this->confirm_url( $back ),
			)
		);
	}

	/** Whether this browser session entered a code in the last 30 minutes. */
	public function is_confirmed( $user_id ) {
		$token = wp_get_session_token();
		return $token && (int) get_transient( 'yalla_su_' . md5( (int) $user_id . '|' . $token ) ) > time();
	}

	/**
	 * Marks a session as confirmed for 30 minutes.
	 *
	 * @param int    $user_id User.
	 * @param string $token   Session token (default: this request's).
	 */
	public function mark_confirmed( $user_id, $token = '' ) {
		$token = $token ? $token : wp_get_session_token();
		if ( $token ) {
			set_transient( 'yalla_su_' . md5( (int) $user_id . '|' . $token ), time() + 30 * MINUTE_IN_SECONDS, 30 * MINUTE_IN_SECONDS );
		}
	}

	/**
	 * The sign-in page's "Confirm it's you" step, returning to $back afterwards.
	 *
	 * @param string $back Same-site URL.
	 * @return string
	 */
	public function confirm_url( $back ) {
		return Login_Page::url(
			array(
				'tab'         => 'confirm',
				'redirect_to' => rawurlencode( wp_validate_redirect( $back, home_url( '/' ) ) ),
			)
		);
	}

	/**
	 * Where a signed-in user's codes go: their phone on WhatsApp when they have one
	 * and Waabek is set up, otherwise their email.
	 *
	 * @param \WP_User $user User.
	 * @return array{0:string,1:string} [ channel, target ] or [ '', '' ].
	 */
	public function own_target( $user ) {
		$phone = (string) get_user_meta( $user->ID, Phone::META, true );
		if ( '' !== $phone && $this->waabek->is_configured() ) {
			return array( 'phone', '+' . $phone );
		}
		return is_email( $user->user_email ) ? array( 'email', $user->user_email ) : array( '', '' );
	}

	/** Sends the "confirm it's you" code to the signed-in user. */
	public function request_confirm_code() {
		$user = wp_get_current_user();
		if ( ! $user->exists() ) {
			return new WP_Error( 'signed_out', __( 'Sign in first.', 'yalla-lms' ), array( 'status' => 401 ) );
		}
		list( $channel, $target ) = $this->own_target( $user );
		if ( '' === $channel ) {
			return new WP_Error( 'no_target', __( 'Your account has no phone number or email to send a code to. Contact the academy.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		return $this->request_code( $channel, $target, 'confirm' );
	}

	/** Verified "confirm" code: must belong to the signed-in user. */
	private function confirm_with( array $v ) {
		$user = wp_get_current_user();
		$mine = $user->exists() && ( 'phone' === $v['channel']
			? (string) get_user_meta( $user->ID, Phone::META, true ) === $v['target']
			: strtolower( $user->user_email ) === strtolower( $v['target'] ) );
		if ( ! $mine ) {
			return new WP_Error( 'wrong_code', __( 'That code isn’t right. Check the message and try again.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		$this->mark_confirmed( $user->ID );
		$this->log( 'confirmed', $v['channel'], $v['target'], $user->ID, true );
		return array(
			'status'   => 'signed_in',
			'redirect' => $this->redirect_for( $user ),
		);
	}

	/**
	 * Password sign-in with email or phone.
	 *
	 * @return array|WP_Error
	 */
	public function sign_in_with_password( $channel, $identifier, $password, $remember = false ) {
		if ( ! $this->method_allowed( $channel, 'password' ) ) {
			return new WP_Error( 'method_off', __( 'This sign-in method is turned off on this site.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		$key = 'yalla_pwfail_' . md5( strtolower( (string) $identifier ) );
		$max = max( 3, (int) $this->settings->get( 'login.lock_after_failed_attempts', 5 ) );
		if ( (int) get_transient( $key ) >= $max ) {
			return new WP_Error( 'locked', __( 'Too many wrong passwords. Sign in with a code, or try again in 15 minutes.', 'yalla-lms' ), array( 'status' => 429 ) );
		}
		$user = 'phone' === $channel
			? Phone::user_by_phone( Phone::normalize( $identifier, (string) $this->settings->get( 'login.default_country_code' ) ) )
			: ( is_email( $identifier ) ? get_user_by( 'email', $identifier ) : get_user_by( 'login', $identifier ) );

		$ok = $user && wp_check_password( (string) $password, $user->user_pass, $user->ID );
		if ( ! $ok ) {
			set_transient( $key, (int) get_transient( $key ) + 1, 15 * MINUTE_IN_SECONDS );
			$this->log( 'password_wrong', $channel, (string) $identifier, $user ? $user->ID : 0, false );
			return new WP_Error( 'bad_credentials', __( 'The details don’t match an account. Check them, or sign in with a code instead.', 'yalla-lms' ), array( 'status' => 401 ) );
		}
		delete_transient( $key );

		// Two-step for admins and instructors (and students who turned it on): send a code before the cookie is set.
		if ( $this->wants_two_step( $user ) ) {
			list( $ch, $target ) = $this->own_target( $user );
			if ( '' === $ch ) {
				return new WP_Error( 'no_target', __( 'Your account has no phone number or email to send a code to. Contact the academy.', 'yalla-lms' ), array( 'status' => 400 ) );
			}
			$result = $this->request_code( $ch, $target, 'admin' );
			if ( is_wp_error( $result ) ) {
				return $result;
			}
			set_transient( 'yalla_2fa_' . $result['challenge'], $user->ID, 15 * MINUTE_IN_SECONDS );
			if ( $remember ) {
				set_transient( 'yalla_2fa_r_' . $result['challenge'], 1, 15 * MINUTE_IN_SECONDS );
			}
			return array_merge( array( 'status' => 'needs_code' ), $result );
		}

		$signed = $this->login( $user, $remember, 'password_' . $channel );
		if ( is_wp_error( $signed ) ) {
			return $signed;
		}
		return array(
			'status'   => 'signed_in',
			'redirect' => $this->redirect_for( $user ),
		);
	}

	/**
	 * Two-step sign-in: admins and instructors (Settings › Two-step Login), and
	 * students who turned it on in their account (when Account Pages allows it).
	 *
	 * @param WP_User $user User.
	 * @return bool
	 */
	public function wants_two_step( WP_User $user ) {
		if ( user_can( $user, 'manage_options' ) || user_can( $user, 'teach_yalla_lms' ) || \YallaLMS\Admin\Access::is_team( $user ) ) {
			return $this->settings->enabled( 'login.two_step_login_for_admins_and_instructors' );
		}
		return $this->settings->enabled( 'account.students_can_turn_on_two_step_login' ) && (bool) get_user_meta( $user->ID, 'yalla_two_step', true );
	}

	/**
	 * Creates the account after the verified code(s), or straight from the form
	 * when Settings › Verify on Sign-up has nothing ticked.
	 *
	 * When both phone and email must be verified and only one is, the code for
	 * the other one is sent and { status: needs_verify } comes back; the form is
	 * sent again with the same token once that code is entered.
	 *
	 * @param string $token    Registration token from sign_in_with_code().
	 * @param array  $fields   first_name, last_name, email, phone, password, country, city, birth_date, job_title, agree.
	 * @param bool   $remember Keep me signed in.
	 * @return array|WP_Error
	 */
	public function register( $token, array $fields, $remember = true ) {
		if ( ! $this->settings->enabled( 'login.allow_registration' ) ) {
			return new WP_Error( 'closed', __( 'New accounts are closed on this site.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		$verified = self::reg_channels( $token ? get_transient( 'yalla_reg_' . $token ) : false );
		$needs    = $this->verify_channels();
		if ( $needs && ! $verified ) {
			return new WP_Error( 'not_verified', __( 'Verify your number or email first.', 'yalla-lms' ), array( 'status' => 403 ) );
		}

		$form  = (array) $this->settings->get( 'login.fields_on_the_sign_up_form', array() );
		$first = sanitize_text_field( $fields['first_name'] ?? '' );
		$last  = sanitize_text_field( $fields['last_name'] ?? '' );
		$email = sanitize_email( $fields['email'] ?? '' );
		$phone = Phone::normalize( $fields['phone'] ?? '', (string) $this->settings->get( 'login.default_country_code' ) );
		$pass  = (string) ( $fields['password'] ?? '' );
		$extra = array();
		foreach ( self::EXTRA_FIELDS as $label => $meta ) {
			$val = in_array( $label, $form, true ) ? sanitize_text_field( (string) ( $fields[ $meta[0] ] ?? '' ) ) : '';
			if ( 'birth_date' === $meta[0] && '' !== $val && ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $val ) ) {
				$val = '';
			}
			if ( 'country' === $meta[0] ) {
				$val = isset( Phone::COUNTRIES[ strtoupper( $val ) ] ) ? strtoupper( $val ) : '';
			}
			$extra[ $meta[1] ] = substr( $val, 0, 120 );
		}

		if ( isset( $verified['phone'] ) ) {
			$phone = $verified['phone'];
		}
		if ( isset( $verified['email'] ) ) {
			$email = $verified['email'];
		}
		$required = (array) $this->settings->get( 'login.required_fields', array() );
		$missing  = array(
			'first_name' => in_array( 'Full name', $required, true ) && '' === trim( $first . $last ) ? __( 'Enter your name.', 'yalla-lms' ) : '',
			'email'      => ( in_array( 'Email', $required, true ) || in_array( 'email', $needs, true ) ) && ! is_email( $email ) ? __( 'Enter a valid email address.', 'yalla-lms' ) : '',
			'phone'      => ( in_array( 'Phone', $required, true ) || in_array( 'phone', $needs, true ) ) && '' === $phone ? __( 'Enter your mobile number.', 'yalla-lms' ) : '',
			'password'   => in_array( 'Password', $required, true ) && in_array( 'Password', $form, true ) && '' === $pass ? __( 'Choose a password.', 'yalla-lms' ) : '',
			'country'    => in_array( 'Country', $required, true ) && in_array( 'Country', $form, true ) && '' === $extra['yalla_country'] ? __( 'Choose your country.', 'yalla-lms' ) : '',
			'city'       => in_array( 'City', $required, true ) && in_array( 'City', $form, true ) && '' === $extra['yalla_city'] ? __( 'Enter your city.', 'yalla-lms' ) : '',
		);
		foreach ( $missing as $field => $message ) {
			if ( '' !== $message ) {
				return new WP_Error(
					'missing',
					$message,
					array(
						'status' => 400,
						'field'  => $field,
					)
				);
			}
		}
		if ( '' !== trim( (string) ( $fields['email'] ?? '' ) ) && ! isset( $verified['email'] ) && ! is_email( $email ) ) {
			return new WP_Error(
				'missing',
				__( 'Enter a valid email address.', 'yalla-lms' ),
				array(
					'status' => 400,
					'field'  => 'email',
				)
			);
		}
		// Settings › Legal Consents: the agreement checkbox and the Consent List's sign-up boxes.
		$consents = Consents::from_request(
			array(
				'agree'    => ! empty( $fields['agree'] ),
				'consents' => isset( $fields['consents'] ) ? (array) $fields['consents'] : array(),
			)
		);
		$agreed   = Consents::validate( 'signup', $consents );
		if ( is_wp_error( $agreed ) ) {
			return $agreed;
		}
		if ( $email && email_exists( $email ) ) {
			return new WP_Error(
				'exists',
				__( 'An account with this email already exists. Sign in instead.', 'yalla-lms' ),
				array(
					'status' => 409,
					'field'  => 'email',
				)
			);
		}
		if ( $phone && $this->settings->enabled( 'login.one_account_per_phone_number' ) && Phone::user_by_phone( $phone ) ) {
			return new WP_Error(
				'exists',
				__( 'An account with this number already exists. Sign in instead.', 'yalla-lms' ),
				array(
					'status' => 409,
					'field'  => 'phone',
				)
			);
		}
		if ( '' !== $pass && strlen( $pass ) < 8 ) {
			return new WP_Error(
				'weak',
				__( 'Use at least 8 characters for your password.', 'yalla-lms' ),
				array(
					'status' => 400,
					'field'  => 'password',
				)
			);
		}

		// Both channels must be verified: send the code for the one still open.
		foreach ( $needs as $channel ) {
			if ( isset( $verified[ $channel ] ) ) {
				continue;
			}
			$sent = $this->request_code( $channel, 'phone' === $channel ? '+' . $phone : $email, 'register' );
			if ( is_wp_error( $sent ) ) {
				return $sent;
			}
			return array_merge(
				array(
					'status' => 'needs_verify',
					'token'  => $token,
				),
				$sent
			);
		}

		$login   = self::unique_login( $email ? strstr( $email, '@', true ) : ( $first ? $first : 'student' ) );
		$user_id = wp_insert_user(
			array(
				'user_login'   => $login,
				'user_email'   => $email,
				'user_pass'    => '' !== $pass ? $pass : wp_generate_password( 24, true, true ),
				'first_name'   => $first,
				'last_name'    => $last,
				'display_name' => trim( $first . ' ' . $last ) ? trim( $first . ' ' . $last ) : $login,
				'role'         => get_option( 'default_role', 'subscriber' ),
			)
		);
		if ( is_wp_error( $user_id ) ) {
			return new WP_Error( 'create_failed', __( 'We couldn’t create the account. Try again.', 'yalla-lms' ), array( 'status' => 500 ) );
		}
		if ( '' === $pass ) {
			// Signed up with a code only: Settings offers "Set a password" without asking for a current one.
			update_user_meta( $user_id, 'yalla_no_password', 1 );
		}
		if ( $phone ) {
			update_user_meta( $user_id, Phone::META, $phone );
			update_user_meta( $user_id, 'yalla_phone_verified', isset( $verified['phone'] ) ? 1 : 0 );
		}
		if ( isset( $verified['email'] ) ) {
			update_user_meta( $user_id, 'yalla_email_verified', 1 );
		}
		foreach ( array_filter( $extra ) as $key => $val ) {
			update_user_meta( $user_id, $key, $val );
		}
		Consents::record( $user_id, 'signup', $consents );
		if ( $token ) {
			delete_transient( 'yalla_reg_' . $token );
		}
		$user = get_user_by( 'id', $user_id );
		$this->log( 'registered', $verified ? implode( '+', array_keys( $verified ) ) : 'form', $phone ? $phone : $email, $user_id, true );
		do_action( 'yalla_lms_user_registered', $user_id );
		$signed = $this->login( $user, $remember, 'register', (bool) $verified );
		if ( is_wp_error( $signed ) ) {
			return $signed;
		}
		return array(
			'status'   => 'signed_in',
			'redirect' => $this->redirect_for( $user ),
		);
	}

	/** Optional sign-up fields: form label => [ request key, user meta key ]. */
	const EXTRA_FIELDS = array(
		'Country'       => array( 'country', 'yalla_country' ),
		'City'          => array( 'city', 'yalla_city' ),
		'Date of birth' => array( 'birth_date', 'yalla_birth_date' ),
		'Job title'     => array( 'job_title', 'yalla_job_title' ),
	);

	/**
	 * Stores an accepted agreement on the user: date and IP, for the consent log.
	 *
	 * @param int    $user_id User.
	 * @param string $what    Agreement key, e.g. terms.
	 */
	public static function record_consent( $user_id, $what ) {
		$log   = (array) get_user_meta( $user_id, 'yalla_consents', true );
		$log[] = array(
			'what' => sanitize_key( $what ),
			'at'   => gmdate( 'Y-m-d H:i:s' ),
			'ip'   => self::ip(),
		);
		update_user_meta( $user_id, 'yalla_consents', array_values( array_filter( $log ) ) );
	}

	/** Password reset after a verified code. */
	/**
	 * Password reset by link (Settings › Also Ask for a Code Before › Password reset
	 * not ticked): emails a WordPress reset key that opens the sign-in page's
	 * "Choose a new password" step. The answer is the same whether an account
	 * exists or not.
	 *
	 * @param string $channel    email | phone.
	 * @param string $identifier Email or number.
	 * @return array|WP_Error
	 */
	public function send_reset_link( $channel, $identifier ) {
		$user = 'phone' === $channel
			? Phone::user_by_phone( Phone::normalize( $identifier, (string) $this->settings->get( 'login.default_country_code' ) ) )
			: get_user_by( 'email', sanitize_email( (string) $identifier ) );
		$done = array(
			'status'  => 'link_sent',
			'message' => __( 'If there is an account with these details, we’ve emailed it a link to choose a new password. The link works for 24 hours.', 'yalla-lms' ),
		);
		if ( ! $user || ! is_email( $user->user_email ) ) {
			$this->log( 'reset_link', $channel, (string) $identifier, 0, false, 404, 'no_account' );
			return $done;
		}
		$limited = $this->check_send_limits( $user->user_email, self::ip() );
		if ( is_wp_error( $limited ) ) {
			return $limited;
		}
		$key = get_password_reset_key( $user );
		if ( is_wp_error( $key ) ) {
			return new WP_Error( 'reset_off', __( 'Password resets are turned off for this account. Contact the academy.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		$url  = Login_Page::url(
			array(
				'tab'   => 'newpass',
				'key'   => $key,
				'login' => rawurlencode( $user->user_login ),
			)
		);
		$site = wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
		$html = '<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;color:#0b0b0c">'
			. '<p style="font-size:15px;margin:0 0 16px">' . esc_html__( 'Someone asked to reset the password for your account. If it was you, choose a new password:', 'yalla-lms' ) . '</p>'
			. '<p style="margin:0 0 20px"><a href="' . esc_url( $url ) . '" style="display:inline-block;background:#0b0b0c;color:#fff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:600">' . esc_html__( 'Choose a new password', 'yalla-lms' ) . '</a></p>'
			. '<p style="font-size:14px;color:#6b6b70;margin:0">' . esc_html__( 'The link works for 24 hours. If you didn’t ask for it, ignore this email; your password stays the same.', 'yalla-lms' ) . '</p>'
			. '<p style="font-size:13px;color:#a1a1aa;margin:28px 0 0">' . esc_html( $site ) . '</p></div>';
		/* translators: %s: site name */
		$ok = \YallaLMS\Core\Mailer::send( $user->user_email, sprintf( __( 'Reset your %s password', 'yalla-lms' ), $site ), $html );
		$this->bump_send_counters( $user->user_email, self::ip() );
		$this->log( 'reset_link', 'email', $user->user_email, $user->ID, (bool) $ok, $ok ? 200 : 0 );
		return $done;
	}

	/**
	 * Sets the new password from an emailed reset link, then signs in.
	 *
	 * @return array|WP_Error
	 */
	public function reset_with_key( $login, $key, $new_password ) {
		if ( strlen( (string) $new_password ) < 8 ) {
			return new WP_Error( 'weak', __( 'Use at least 8 characters for your password.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		$user = check_password_reset_key( (string) $key, (string) $login );
		if ( is_wp_error( $user ) ) {
			return new WP_Error( 'expired', __( 'This link has expired or was already used. Ask for a new one.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		reset_password( $user, (string) $new_password );
		delete_user_meta( $user->ID, 'yalla_no_password' );
		update_user_meta( $user->ID, 'yalla_email_verified', 1 );
		$this->log( 'password_reset', 'email', $user->user_email, $user->ID, true );
		$signed = $this->login( $user, false, 'reset' );
		if ( is_wp_error( $signed ) ) {
			return $signed;
		}
		return array(
			'status'   => 'signed_in',
			'redirect' => $this->redirect_for( $user ),
		);
	}

	public function reset_password( $challenge, $code, $new_password ) {
		if ( strlen( (string) $new_password ) < 8 ) {
			return new WP_Error( 'weak', __( 'Use at least 8 characters for your password.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		$v = $this->verify_code( $challenge, $code );
		if ( is_wp_error( $v ) ) {
			return $v;
		}
		$user = 'phone' === $v['channel'] ? Phone::user_by_phone( $v['target'] ) : get_user_by( 'email', $v['target'] );
		if ( ! $user ) {
			return new WP_Error( 'no_account', __( 'There is no account with this number or email.', 'yalla-lms' ), array( 'status' => 404 ) );
		}
		wp_set_password( $new_password, $user->ID );
		delete_user_meta( $user->ID, 'yalla_no_password' );
		$this->log( 'password_reset', $v['channel'], $v['target'], $user->ID, true );
		$signed = $this->login( $user, false, 'reset' );
		if ( is_wp_error( $signed ) ) {
			return $signed;
		}
		return array(
			'status'   => 'signed_in',
			'redirect' => $this->redirect_for( $user ),
		);
	}

	/**
	 * Sets the auth cookie. Returns WP_Error when a guard (e.g. the device limit) refuses the sign-in.
	 *
	 * @param WP_User $user      User.
	 * @param bool    $remember  Keep me signed in (30 days when Settings › Remember Me is on).
	 * @param string  $how       e.g. code_phone, password_email.
	 * @param bool    $with_code Whether a code was just entered: counts as "confirm it's you" for 30 minutes.
	 * @return true|WP_Error
	 */
	/**
	 * Signs a user in after another check proved who they are (social sign-in).
	 *
	 * @param WP_User $user     User.
	 * @param bool    $remember Keep signed in.
	 * @param string  $how      e.g. google_social (the part before _ is logged as the channel).
	 * @return true|WP_Error
	 */
	public function sign_in_user( WP_User $user, $remember, $how ) {
		return $this->login( $user, $remember, $how );
	}

	private function login( WP_User $user, $remember, $how, $with_code = false ) {
		$allowed = apply_filters( 'yalla_lms_can_sign_in', true, $user, $how );
		if ( is_wp_error( $allowed ) ) {
			$this->log( 'sign_in_refused', strtok( $how, '_' ), '', $user->ID, false, 0, $allowed->get_error_code() );
			return $allowed;
		}
		$remember = (bool) $remember && $this->settings->enabled( 'login.remember_me' );
		$days     = function () {
			return 30 * DAY_IN_SECONDS;
		};
		$token    = '';
		$grab     = function ( $cookie, $expire, $expiration, $user_id, $scheme, $session ) use ( &$token ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundBeforeLastUsed -- the set_logged_in_cookie arguments.
			$token = (string) $session;
		};
		if ( $remember ) {
			add_filter( 'auth_cookie_expiration', $days, 99 );
		}
		add_action( 'set_logged_in_cookie', $grab, 10, 6 );
		wp_clear_auth_cookie();
		wp_set_current_user( $user->ID );
		wp_set_auth_cookie( $user->ID, $remember, is_ssl() );
		remove_action( 'set_logged_in_cookie', $grab, 10 );
		remove_filter( 'auth_cookie_expiration', $days, 99 );
		if ( $with_code && $token ) {
			$this->mark_confirmed( $user->ID, $token );
		}
		$this->log( 'signed_in', strtok( $how, '_' ), '', $user->ID, true );
		do_action( 'wp_login', $user->user_login, $user ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals -- core hook.
		do_action( 'yalla_lms_signed_in', $user, $how );
		return true;
	}

	/**
	 * Where to go after signing in (Settings › After Sign-in Go To). A redirect_to
	 * on the sign-in page itself wins; the browser handles that.
	 *
	 * @param WP_User $user User.
	 * @return string
	 */
	public function redirect_for( WP_User $user ) {
		$to = apply_filters( 'login_redirect', home_url( '/' ), '', $user ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals -- core filter.
		if ( home_url( '/' ) === $to ) {
			$go = (string) $this->settings->get( 'login.after_sign_in_go_to', 'Dashboard' );
			if ( 'Courses' === $go && get_post_type_archive_link( 'yl_course' ) ) {
				$to = get_post_type_archive_link( 'yl_course' );
			} elseif ( 'Last visited page' === $go && '' !== self::last_page() ) {
				$to = self::last_page();
			} elseif ( class_exists( '\\YallaLMS\\Courses\\Dashboard' ) && \YallaLMS\Courses\Dashboard::page_id() ) {
				$to = \YallaLMS\Courses\Dashboard::url();
			}
		}
		return wp_validate_redirect( $to, home_url( '/' ) );
	}

	/**
	 * The page the student came from to the sign-in page (kept in a cookie by
	 * Login_Page), for "Last visited page". Same site only.
	 *
	 * @return string
	 */
	public static function last_page() {
		$url = isset( $_COOKIE['yalla_last_page'] ) ? esc_url_raw( wp_unslash( $_COOKIE['yalla_last_page'] ) ) : '';
		return $url ? (string) wp_validate_redirect( $url, '' ) : '';
	}

	/* ------------------------------------------------------- limits + log */

	private function check_send_limits( $target, $ip ) {
		if ( $this->is_locked( $target ) ) {
			return new WP_Error( 'locked', __( 'Too many wrong codes for this number. Try again later.', 'yalla-lms' ), array( 'status' => 429 ) );
		}
		$wait = (int) $this->settings->get( 'login.resend_wait', 60 );
		$last = (int) get_transient( 'yalla_last_' . md5( $target ) );
		if ( $last && time() - $last < $wait ) {
			return new WP_Error(
				'too_soon',
				__( 'Please wait a moment before asking for another code.', 'yalla-lms' ),
				array(
					'status'      => 429,
					'retry_after' => $wait - ( time() - $last ),
				)
			);
		}
		$per_target = max( 1, (int) $this->settings->get( 'login.codes_per_number_per_hour', 5 ) );
		if ( (int) get_transient( 'yalla_n_' . md5( $target ) ) >= $per_target ) {
			return new WP_Error( 'hourly_limit', __( 'Too many codes for this number. Try again in an hour.', 'yalla-lms' ), array( 'status' => 429 ) );
		}
		$per_ip = max( 1, (int) $this->settings->get( 'login.requests_per_ip_per_hour', 20 ) );
		if ( (int) get_transient( 'yalla_ip_' . md5( $ip ) ) >= $per_ip ) {
			return new WP_Error( 'ip_limit', __( 'Too many requests from your network. Try again in an hour.', 'yalla-lms' ), array( 'status' => 429 ) );
		}
		return true;
	}

	private function bump_send_counters( $target, $ip ) {
		set_transient( 'yalla_last_' . md5( $target ), time(), HOUR_IN_SECONDS );
		foreach ( array( 'yalla_n_' . md5( $target ), 'yalla_ip_' . md5( $ip ) ) as $k ) {
			set_transient( $k, (int) get_transient( $k ) + 1, HOUR_IN_SECONDS );
		}
	}

	private function lock( $target ) {
		set_transient( 'yalla_lock_' . md5( $target ), 1, max( 1, (int) $this->settings->get( 'login.lock_after_wrong_codes', 15 ) ) * MINUTE_IN_SECONDS );
	}

	private function is_locked( $target ) {
		return (bool) get_transient( 'yalla_lock_' . md5( $target ) );
	}

	public function log( $event, $channel, $target, $user_id, $ok, $status = 0, $provider_error = '', $explanation = '' ) {
		global $wpdb;
		$wpdb->insert( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			Installer::table( 'auth_log' ),
			array(
				'created_at'     => gmdate( 'Y-m-d H:i:s' ),
				'event'          => substr( $event, 0, 32 ),
				'channel'        => substr( (string) $channel, 0, 12 ),
				'target_masked'  => $target ? UI::mask_target( $target ) : '',
				'user_id'        => (int) $user_id,
				'ip'             => self::ip(),
				'ok'             => $ok ? 1 : 0,
				'http_status'    => (int) $status,
				'provider_error' => substr( sanitize_text_field( (string) $provider_error ), 0, 191 ),
				'explanation'    => substr( (string) $explanation, 0, 255 ),
			)
		);
	}

	/* ------------------------------------------------------------ helpers */

	public static function make_code( $length = 6 ) {
		$length = min( 8, max( 4, (int) $length ) );
		$code   = '';
		for ( $i = 0; $i < $length; $i++ ) {
			$code .= (string) random_int( 0, 9 );
		}
		return $code;
	}

	public static function hash_code( $challenge, $code ) {
		return hash_hmac( 'sha256', $challenge . '|' . $code, wp_salt( 'auth' ) );
	}

	/**
	 * The WhatsApp text for a site-made code: Settings › Code Message, or the standard text.
	 *
	 * @param string $code Code.
	 * @return string
	 */
	private function code_text( $code ) {
		$site    = wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
		$minutes = $this->code_minutes();
		$custom  = trim( (string) $this->settings->get( 'login.code_message', '' ) );
		if ( '' !== $custom ) {
			return self::fill_code_message( $custom, $code, $site, $minutes );
		}
		/* translators: 1: code 2: site name 3: minutes */
		return sprintf( __( '%1$s is your %2$s sign-in code. It expires in %3$d minutes. Don’t share it with anyone.', 'yalla-lms' ), $code, $site, $minutes );
	}

	/**
	 * Settings › Code Message with {code}, {site} and {minutes} filled in. The
	 * code is always in the message, even when the text forgot {code}.
	 *
	 * @param string $template Text.
	 * @param string $code     Code.
	 * @param string $site     Site name.
	 * @param int    $minutes  Minutes the code lasts.
	 * @return string
	 */
	public static function fill_code_message( $template, $code, $site, $minutes ) {
		$text = strtr(
			(string) $template,
			array(
				'{code}'    => (string) $code,
				'{site}'    => (string) $site,
				'{minutes}' => (string) (int) $minutes,
			)
		);
		return false === strpos( $text, (string) $code ) ? $code . ' ' . $text : $text;
	}

	private function send_email_code( $email, $code, $ttl, $purpose = 'login' ) {
		$site = wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
		/* translators: 1: code 2: site name */
		$subject = sprintf( __( '%1$s is your %2$s code', 'yalla-lms' ), $code, $site );
		$intro   = in_array( $purpose, array( 'login', 'register', 'admin' ), true ) ? __( 'Your sign-in code:', 'yalla-lms' ) : __( 'Your verification code:', 'yalla-lms' );
		$html    = '<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;color:#0b0b0c">'
			. '<p style="font-size:15px;margin:0 0 16px">' . esc_html( $intro ) . '</p>'
			. '<p style="font-size:36px;font-weight:700;letter-spacing:.2em;margin:0 0 16px" dir="ltr">' . esc_html( $code ) . '</p>'
			/* translators: %d minutes */
			. '<p style="font-size:14px;color:#6b6b70;margin:0">' . esc_html( sprintf( __( 'It expires in %d minutes. If you didn’t ask for it, ignore this email.', 'yalla-lms' ), (int) ( $ttl / 60 ) ) ) . '</p>'
			. '<p style="font-size:13px;color:#a1a1aa;margin:28px 0 0">' . esc_html( $site ) . '</p></div>';
		$ok = \YallaLMS\Core\Mailer::send( $email, $subject, $html );
		return $ok ? true : new WP_Error(
			'mail_failed',
			'wp_mail returned false',
			array(
				'status'      => 0,
				'explanation' => __( 'The site’s email could not be sent. Check the site’s mail or SMTP settings.', 'yalla-lms' ),
			)
		);
	}

	private static function unique_login( $base ) {
		$base  = sanitize_user( strtolower( remove_accents( (string) $base ) ), true );
		$base  = $base ? substr( $base, 0, 40 ) : 'student';
		$login = $base;
		$i     = 1;
		while ( username_exists( $login ) ) {
			$login = $base . ( ++$i );
		}
		return $login;
	}

	public static function ip() {
		$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
		return filter_var( $ip, FILTER_VALIDATE_IP ) ? $ip : '0.0.0.0';
	}
}
