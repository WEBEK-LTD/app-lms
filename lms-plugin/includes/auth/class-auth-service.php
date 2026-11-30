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

	const PURPOSES = array( 'login', 'register', 'reset', 'checkout', 'exam', 'withdrawal', 'change', 'admin' );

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
		return array(
			'email_password' => $s->enabled( 'login.allowed_methods_email_password' ),
			'email_code'     => $s->enabled( 'login.allowed_methods_email_code_sent_by_email' ),
			'phone_password' => $s->enabled( 'login.allowed_methods_phone_password' ),
			'phone_code'     => $s->enabled( 'login.allowed_methods_phone_code_sent_on_whatsapp' ),
		);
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
			'registration'  => $this->settings->enabled( 'login.allow_registration' ),
			'fields'        => (array) $this->settings->get( 'login.fields_on_the_sign_up_form', array() ),
			'required'      => (array) $this->settings->get( 'login.required_fields', array() ),
			'remember'      => $this->settings->enabled( 'login.remember_me' ),
			'emailFallback' => 'Send code by email' === $this->settings->get( 'login.if_whatsapp_fails' ),
		);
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
		$ttl       = max( 2, (int) $this->settings->get( 'login.code_valid_for', 10 ) ) * MINUTE_IN_SECONDS;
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
			$code             = self::make_code( 'email' === $channel ? (int) $this->settings->get( 'login.code_length', 6 ) : 6 );
			$row['code_hash'] = self::hash_code( $challenge, $code );
			$sent             = 'phone' === $channel
				? $this->waabek->send_code_message( $target, $code, $this->code_text( $code ) )
				: $this->send_email_code( $target, $code, $ttl );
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
	 *
	 * @return array|WP_Error
	 */
	public function sign_in_with_code( $challenge, $code, $remember = false ) {
		$v = $this->verify_code( $challenge, $code );
		if ( is_wp_error( $v ) ) {
			return $v;
		}
		$user = 'phone' === $v['channel'] ? Phone::user_by_phone( $v['target'] ) : get_user_by( 'email', $v['target'] );
		if ( 'admin' === $v['purpose'] ) {
			$pending = get_transient( 'yalla_2fa_' . $challenge );
			delete_transient( 'yalla_2fa_' . $challenge );
			$user = $pending ? get_user_by( 'id', (int) $pending ) : null;
		}
		if ( $user ) {
			if ( 'phone' === $v['channel'] ) {
				update_user_meta( $user->ID, Phone::META, $v['target'] );
				update_user_meta( $user->ID, 'yalla_phone_verified', 1 );
			}
			$signed = $this->login( $user, $remember, 'code_' . $v['channel'] );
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
		set_transient(
			'yalla_reg_' . $token,
			array(
				'channel' => $v['channel'],
				'target'  => $v['target'],
			),
			30 * MINUTE_IN_SECONDS
		);
		return array(
			'status'   => 'needs_profile',
			'token'    => $token,
			'verified' => UI::mask_target( $v['target'] ),
			'channel'  => $v['channel'],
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

		// Two-step for admins and instructors: send a code before the cookie is set.
		if ( $this->settings->enabled( 'login.two_step_login_for_admins_and_instructors' ) && ( user_can( $user, 'manage_options' ) || user_can( $user, 'teach_yalla_lms' ) ) ) {
			$phone  = (string) get_user_meta( $user->ID, Phone::META, true );
			$result = '' !== $phone && $this->waabek->is_configured() ? $this->request_code( 'phone', '+' . $phone, 'admin' ) : $this->request_code( 'email', $user->user_email, 'admin' );
			if ( is_wp_error( $result ) ) {
				return $result;
			}
			set_transient( 'yalla_2fa_' . $result['challenge'], $user->ID, 15 * MINUTE_IN_SECONDS );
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
	 * Creates the account after a verified code (or directly, when no verification is required).
	 *
	 * @return array|WP_Error
	 */
	public function register( $token, array $fields, $remember = true ) {
		if ( ! $this->settings->enabled( 'login.allow_registration' ) ) {
			return new WP_Error( 'closed', __( 'New accounts are closed on this site.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		$verified = $token ? get_transient( 'yalla_reg_' . $token ) : false;
		$needs    = (array) $this->settings->get( 'login.verify_on_sign_up', array() );
		if ( ! $verified && $needs ) {
			return new WP_Error( 'not_verified', __( 'Verify your number or email first.', 'yalla-lms' ), array( 'status' => 403 ) );
		}

		$first = sanitize_text_field( $fields['first_name'] ?? '' );
		$last  = sanitize_text_field( $fields['last_name'] ?? '' );
		$email = sanitize_email( $fields['email'] ?? '' );
		$phone = Phone::normalize( $fields['phone'] ?? '', (string) $this->settings->get( 'login.default_country_code' ) );
		$pass  = (string) ( $fields['password'] ?? '' );

		if ( $verified ) {
			if ( 'phone' === $verified['channel'] ) {
				$phone = $verified['target'];
			} else {
				$email = $verified['target'];
			}
		}
		$required = (array) $this->settings->get( 'login.required_fields', array() );
		if ( in_array( 'Full name', $required, true ) && '' === trim( $first . $last ) ) {
			return new WP_Error(
				'missing',
				__( 'Enter your name.', 'yalla-lms' ),
				array(
					'status' => 400,
					'field'  => 'first_name',
				)
			);
		}
		if ( in_array( 'Email', $required, true ) && ! is_email( $email ) ) {
			return new WP_Error(
				'missing',
				__( 'Enter a valid email address.', 'yalla-lms' ),
				array(
					'status' => 400,
					'field'  => 'email',
				)
			);
		}
		if ( in_array( 'Phone', $required, true ) && '' === $phone ) {
			return new WP_Error(
				'missing',
				__( 'Enter your mobile number.', 'yalla-lms' ),
				array(
					'status' => 400,
					'field'  => 'phone',
				)
			);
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
			update_user_meta( $user_id, 'yalla_phone_verified', $verified && 'phone' === $verified['channel'] ? 1 : 0 );
		}
		if ( $verified && 'email' === $verified['channel'] ) {
			update_user_meta( $user_id, 'yalla_email_verified', 1 );
		}
		if ( $token ) {
			delete_transient( 'yalla_reg_' . $token );
		}
		$user = get_user_by( 'id', $user_id );
		$this->log( 'registered', $verified ? $verified['channel'] : 'form', $phone ? $phone : $email, $user_id, true );
		do_action( 'yalla_lms_user_registered', $user_id );
		$signed = $this->login( $user, $remember, 'register' );
		if ( is_wp_error( $signed ) ) {
			return $signed;
		}
		return array(
			'status'   => 'signed_in',
			'redirect' => $this->redirect_for( $user ),
		);
	}

	/** Password reset after a verified code. */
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
	 * @return true|WP_Error
	 */
	private function login( WP_User $user, $remember, $how ) {
		$allowed = apply_filters( 'yalla_lms_can_sign_in', true, $user, $how );
		if ( is_wp_error( $allowed ) ) {
			$this->log( 'sign_in_refused', strtok( $how, '_' ), '', $user->ID, false, 0, $allowed->get_error_code() );
			return $allowed;
		}
		wp_clear_auth_cookie();
		wp_set_current_user( $user->ID );
		wp_set_auth_cookie( $user->ID, (bool) $remember && $this->settings->enabled( 'login.remember_me' ), is_ssl() );
		$this->log( 'signed_in', strtok( $how, '_' ), '', $user->ID, true );
		do_action( 'wp_login', $user->user_login, $user ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals -- core hook.
		do_action( 'yalla_lms_signed_in', $user, $how );
		return true;
	}

	public function redirect_for( WP_User $user ) {
		$to = apply_filters( 'login_redirect', home_url( '/' ), '', $user ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals -- core filter.
		if ( home_url( '/' ) === $to && 'Dashboard' === $this->settings->get( 'login.after_sign_in_go_to' ) ) {
			$to = class_exists( '\\YallaLMS\\Courses\\Dashboard' ) && \YallaLMS\Courses\Dashboard::page_id() ? \YallaLMS\Courses\Dashboard::url() : home_url( '/' );
		}
		return wp_validate_redirect( $to, home_url( '/' ) );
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

	private function code_text( $code ) {
		/* translators: 1: code 2: site name */
		return sprintf( __( '%1$s is your %2$s sign-in code. It expires in 10 minutes. Don’t share it with anyone.', 'yalla-lms' ), $code, wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ) );
	}

	private function send_email_code( $email, $code, $ttl ) {
		$site = wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
		/* translators: 1: code 2: site name */
		$subject = sprintf( __( '%1$s is your %2$s code', 'yalla-lms' ), $code, $site );
		$html    = '<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;color:#0b0b0c">'
			. '<p style="font-size:15px;margin:0 0 16px">' . esc_html__( 'Your sign-in code:', 'yalla-lms' ) . '</p>'
			. '<p style="font-size:36px;font-weight:700;letter-spacing:.2em;margin:0 0 16px">' . esc_html( $code ) . '</p>'
			/* translators: %d minutes */
			. '<p style="font-size:14px;color:#6b6b70;margin:0">' . esc_html( sprintf( __( 'It expires in %d minutes. If you didn’t ask for it, ignore this email.', 'yalla-lms' ), (int) ( $ttl / 60 ) ) ) . '</p>'
			. '<p style="font-size:13px;color:#a1a1aa;margin:28px 0 0">' . esc_html( $site ) . '</p></div>';
		$ok = wp_mail( $email, $subject, $html, array( 'Content-Type: text/html; charset=UTF-8' ) );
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
