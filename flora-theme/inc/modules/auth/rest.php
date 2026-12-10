<?php
/**
 * REST routes of the sign-in screen: yalla-flora/v1/auth/*.
 *
 * Every POST carries the "yf_auth" nonce (header X-YF-Auth), a hidden
 * honeypot field, and is rate limited per visitor (IP) and per phone number
 * or email address. Codes and Waabek ids stay on the server.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the routes.
 */
function yf_auth_rest_routes() {
	$ns   = 'yalla-flora/v1';
	$post = array(
		'methods'             => WP_REST_Server::CREATABLE,
		'permission_callback' => 'yf_auth_rest_guard',
	);
	register_rest_route(
		$ns,
		'/auth/nonce',
		array(
			'methods'             => WP_REST_Server::READABLE,
			'permission_callback' => '__return_true',
			'callback'            => 'yf_auth_rest_nonce',
		)
	);
	register_rest_route(
		$ns,
		'/auth/panel',
		array(
			'methods'             => WP_REST_Server::READABLE,
			'permission_callback' => '__return_true',
			'callback'            => 'yf_auth_rest_panel',
		)
	);
	register_rest_route( $ns, '/auth/wa/send', $post + array( 'callback' => 'yf_auth_rest_wa_send' ) );
	register_rest_route( $ns, '/auth/wa/verify', $post + array( 'callback' => 'yf_auth_rest_verify' ) );
	register_rest_route( $ns, '/auth/mail/send', $post + array( 'callback' => 'yf_auth_rest_mail_send' ) );
	register_rest_route( $ns, '/auth/mail/verify', $post + array( 'callback' => 'yf_auth_rest_verify' ) );
	register_rest_route( $ns, '/auth/complete', $post + array( 'callback' => 'yf_auth_rest_complete' ) );
}
add_action( 'rest_api_init', 'yf_auth_rest_routes' );

/**
 * A REST error.
 *
 * @param string $code    Code.
 * @param string $message Visitor-facing message.
 * @param int    $status  HTTP status.
 * @param array  $extra   More data.
 * @return WP_Error
 */
function yf_auth_err( $code, $message, $status = 400, array $extra = array() ) {
	return new WP_Error( $code, $message, array_merge( array( 'status' => $status ), $extra ) );
}

/**
 * Nonce check for POST routes.
 *
 * @param WP_REST_Request $request Request.
 * @return true|WP_Error
 */
function yf_auth_rest_guard( $request ) {
	$nonce = (string) $request->get_header( 'x_yf_auth' );
	if ( '' === $nonce || ! wp_verify_nonce( $nonce, 'yf_auth' ) ) {
		return yf_auth_err( 'yf_auth_expired', __( 'This page has been open a while. Please try again.', 'yalla-flora' ), 403 );
	}
	return true;
}

/**
 * Fresh nonce (pages served from a cache may hold an old one).
 *
 * @return WP_REST_Response|WP_Error
 */
function yf_auth_rest_nonce() {
	if ( ! yf_rate_ok( 'yfauthn:' . yf_ip(), 60, HOUR_IN_SECONDS ) ) {
		return yf_auth_err( 'yf_auth_slow', __( 'Too many attempts. Please wait a few minutes.', 'yalla-flora' ), 429 );
	}
	$r = new WP_REST_Response( array( 'nonce' => wp_create_nonce( 'yf_auth' ) ) );
	$r->header( 'Cache-Control', 'no-store, max-age=0' );
	return $r;
}

/**
 * The sign-in panel for the modal, rendered fresh (so its nonces are fresh).
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response
 */
function yf_auth_rest_panel( $request ) {
	$back = wp_validate_redirect( esc_url_raw( (string) $request->get_param( 'redirect' ) ), '' );
	$html = yf_auth_panel_html(
		array(
			'context'  => 'modal',
			'redirect' => '' !== $back ? $back : home_url( '/' ),
		)
	);
	$r = new WP_REST_Response(
		array(
			'html'  => $html,
			'nonce' => wp_create_nonce( 'yf_auth' ),
		)
	);
	$r->header( 'Cache-Control', 'no-store, max-age=0' );
	return $r;
}

/**
 * Common checks of the send routes: honeypot and IP limit.
 *
 * @param WP_REST_Request $request Request.
 * @param string          $channel whatsapp|email.
 * @return true|WP_Error
 */
function yf_auth_rest_precheck( $request, $channel ) {
	if ( is_user_logged_in() ) {
		return yf_auth_err( 'yf_auth_in', __( 'You are already signed in.', 'yalla-flora' ), 409, array( 'redirect' => yf_auth_redirect_url( '' ) ) );
	}
	if ( '' !== trim( (string) $request->get_param( 'website' ) ) ) {
		yf_auth_log( 'blocked', $channel, '', false, yf_auth_waabek_explain( 0, 'honeypot' ) );
		return yf_auth_err( 'yf_auth_bot', __( 'We couldn’t send the code. Please try again.', 'yalla-flora' ), 400 );
	}
	if ( ! yf_rate_ok( 'yfauth:ip:' . yf_ip(), 10, HOUR_IN_SECONDS ) ) {
		yf_auth_log( 'blocked', $channel, '', false, yf_auth_waabek_explain( 0, 'rate_limited' ) );
		return yf_auth_err( 'yf_auth_slow', __( 'Too many codes asked from this connection. Please wait a while and try again.', 'yalla-flora' ), 429 );
	}
	return true;
}

/**
 * Limits per phone or address: one code a minute, five an hour.
 *
 * @param string $who     Phone or email.
 * @param string $channel Channel.
 * @return true|WP_Error
 */
function yf_auth_rest_target_limit( $who, $channel ) {
	$key = md5( strtolower( $who ) );
	if ( get_transient( 'yf_auth_cool_' . $key ) ) {
		return yf_auth_err( 'yf_auth_wait', __( 'A code was just sent. Please wait a minute before asking again.', 'yalla-flora' ), 429, array( 'retry' => YF_AUTH_COOLDOWN ) );
	}
	if ( ! yf_rate_ok( 'yfauth:to:' . $key, 5, HOUR_IN_SECONDS ) ) {
		yf_auth_log( 'blocked', $channel, $who, false, yf_auth_waabek_explain( 0, 'rate_limited' ) );
		return yf_auth_err( 'yf_auth_slow', __( 'Too many codes for this number today. Please wait an hour, or sign in another way.', 'yalla-flora' ), 429 );
	}
	set_transient( 'yf_auth_cool_' . $key, 1, YF_AUTH_COOLDOWN );
	return true;
}

/**
 * Sends a WhatsApp code.
 *
 * @param WP_REST_Request $request Request: phone, country, website (honeypot), redirect.
 * @return WP_REST_Response|WP_Error
 */
function yf_auth_rest_wa_send( $request ) {
	$pre = yf_auth_rest_precheck( $request, 'whatsapp' );
	if ( is_wp_error( $pre ) ) {
		return $pre;
	}
	if ( ! yf_auth_whatsapp_ready() ) {
		return yf_auth_err( 'yf_auth_off', __( 'WhatsApp sign-in is not available right now. Please use your email.', 'yalla-flora' ), 403 );
	}
	$country = strtoupper( sanitize_key( (string) $request->get_param( 'country' ) ) );
	$phone   = yf_phone( sanitize_text_field( (string) $request->get_param( 'phone' ) ), yf_auth_dial( $country ? $country : yf_auth_default_country() ) );
	if ( '' === $phone ) {
		return yf_auth_err( 'yf_auth_phone', __( 'This number doesn’t look complete. Check it and try again.', 'yalla-flora' ), 400 );
	}
	$user = yf_auth_user_by_phone( $phone );
	if ( ! $user && ! yf_auth_signup_open() ) {
		return yf_auth_err( 'yf_auth_nouser', __( 'No account uses this number yet. Sign in with your email instead.', 'yalla-flora' ), 404 );
	}
	$lim = yf_auth_rest_target_limit( $phone, 'whatsapp' );
	if ( is_wp_error( $lim ) ) {
		return $lim;
	}
	$r = yf_auth_waabek_send( $phone, $user ? 'login' : 'verification' );
	if ( ! $r['ok'] ) {
		yf_auth_log( 'failed', 'whatsapp', $phone, false, yf_auth_waabek_explain( $r['status'], $r['code'] ) );
		delete_transient( 'yf_auth_cool_' . md5( strtolower( $phone ) ) );
		if ( 'invalid_phone' === $r['code'] || 'send_failed' === $r['code'] ) {
			$msg = __( 'We couldn’t reach this number on WhatsApp. Check it, or sign in with your email.', 'yalla-flora' );
		} elseif ( 'opted_out' === $r['code'] ) {
			$msg = __( 'This number has stopped our WhatsApp messages. Sign in with your email instead.', 'yalla-flora' );
		} elseif ( 429 === $r['status'] ) {
			$msg = __( 'Too many codes asked. Please wait a minute and try again.', 'yalla-flora' );
		} else {
			$msg = __( 'We couldn’t send the code on WhatsApp right now. Try again in a moment, or sign in with your email.', 'yalla-flora' );
		}
		return yf_auth_err( 'yf_auth_send', $msg, 429 === $r['status'] ? 429 : 502 );
	}
	$token = yf_auth_state_new(
		array(
			'ch'   => 'wa',
			'to'   => $phone,
			'otp'  => $r['otp_id'],
			'back' => wp_validate_redirect( esc_url_raw( (string) $request->get_param( 'redirect' ) ), '' ),
		)
	);
	yf_auth_log( 'sent', 'whatsapp', $phone, true, $user ? __( 'Code sent to an existing account.', 'yalla-flora' ) : __( 'Code sent to a new number (sign-up).', 'yalla-flora' ) );
	return rest_ensure_response(
		array(
			'ok'     => true,
			'token'  => $token,
			'to'     => yf_auth_mask_phone( $phone ),
			'resend' => YF_AUTH_COOLDOWN,
			'length' => 6,
		)
	);
}

/**
 * Sends an email code.
 *
 * @param WP_REST_Request $request Request: email, website, redirect.
 * @return WP_REST_Response|WP_Error
 */
function yf_auth_rest_mail_send( $request ) {
	$pre = yf_auth_rest_precheck( $request, 'email' );
	if ( is_wp_error( $pre ) ) {
		return $pre;
	}
	if ( ! yf_auth_methods()['email_code'] ) {
		return yf_auth_err( 'yf_auth_off', __( 'Email codes are not available. Please sign in with your password.', 'yalla-flora' ), 403 );
	}
	$email = strtolower( sanitize_email( (string) $request->get_param( 'email' ) ) );
	if ( ! is_email( $email ) ) {
		return yf_auth_err( 'yf_auth_email', __( 'Enter a valid email address.', 'yalla-flora' ), 400 );
	}
	$user = get_user_by( 'email', $email );
	if ( ! $user && ! yf_auth_signup_open() ) {
		return yf_auth_err( 'yf_auth_nouser', __( 'No account uses this email address.', 'yalla-flora' ), 404 );
	}
	$lim = yf_auth_rest_target_limit( $email, 'email' );
	if ( is_wp_error( $lim ) ) {
		return $lim;
	}
	$code  = str_pad( (string) random_int( 0, 999999 ), 6, '0', STR_PAD_LEFT );
	$token = yf_auth_state_new(
		array(
			'ch'   => 'mail',
			'to'   => $email,
			'uid'  => $user ? (int) $user->ID : 0,
			'back' => wp_validate_redirect( esc_url_raw( (string) $request->get_param( 'redirect' ) ), '' ),
		)
	);
	$state         = yf_auth_state( $token );
	$state['hash'] = hash_hmac( 'sha256', $code, wp_salt( 'auth' ) . $token );
	$link          = '';
	if ( $user && yf_on( 'auth.email_magic' ) ) {
		$secret        = bin2hex( random_bytes( 16 ) );
		$state['link'] = hash_hmac( 'sha256', $secret, wp_salt( 'auth' ) . $token );
		$link          = add_query_arg( 'yf-auth-link', $token . $secret, home_url( '/' ) );
	}
	yf_auth_state_save( $token, $state );
	if ( ! yf_auth_send_email_code( $email, $token, $code, $link, $user ? $user : null ) ) {
		yf_auth_state_drop( $token );
		delete_transient( 'yf_auth_cool_' . md5( $email ) );
		yf_auth_log( 'failed', 'email', $email, false, __( 'The email could not be sent. See Emails › Log.', 'yalla-flora' ) );
		return yf_auth_err( 'yf_auth_send', __( 'We couldn’t send the email right now. Please try again in a moment.', 'yalla-flora' ), 502 );
	}
	yf_auth_log( 'sent', 'email', $email, true, $user ? __( 'Code sent to an existing account.', 'yalla-flora' ) : __( 'Code sent to a new address (sign-up).', 'yalla-flora' ) );
	return rest_ensure_response(
		array(
			'ok'     => true,
			'token'  => $token,
			'to'     => yf_auth_mask_email( $email ),
			'resend' => YF_AUTH_COOLDOWN,
			'length' => 6,
		)
	);
}

/**
 * What the profile step must ask.
 *
 * @param array $s State.
 * @return array
 */
function yf_auth_profile_needs( array $s ) {
	return array(
		'ok'    => true,
		'step'  => 'profile',
		'email' => 'wa' === $s['ch'],
		'phone' => 'mail' === $s['ch'] && yf_on( 'auth.phone_required' ),
		'terms' => (int) yf_opt( 'auth.terms', 0 ) > 0,
	);
}

/**
 * Checks a code (WhatsApp or email).
 *
 * @param WP_REST_Request $request Request: token, code.
 * @return WP_REST_Response|WP_Error
 */
function yf_auth_rest_verify( $request ) {
	if ( ! yf_rate_ok( 'yfauth:v:' . yf_ip(), 30, HOUR_IN_SECONDS ) ) {
		return yf_auth_err( 'yf_auth_slow', __( 'Too many attempts. Please wait a while and try again.', 'yalla-flora' ), 429 );
	}
	$route   = (string) $request->get_route();
	$channel = false !== strpos( $route, '/wa/' ) ? 'wa' : 'mail';
	$logch   = 'wa' === $channel ? 'whatsapp' : 'email';
	$token   = sanitize_key( (string) $request->get_param( 'token' ) );
	$s       = yf_auth_state( $token );
	$expired = __( 'This code has expired. Ask for a new one.', 'yalla-flora' );
	if ( ! $s || $s['ch'] !== $channel ) {
		return yf_auth_err( 'yf_auth_expired_code', $expired, 410 );
	}
	if ( ! empty( $s['ok'] ) ) {
		return rest_ensure_response( yf_auth_profile_needs( $s ) );
	}
	$code = yf_auth_digits( (string) $request->get_param( 'code' ) );
	if ( 6 !== strlen( $code ) ) {
		return yf_auth_err( 'yf_auth_code', __( 'Enter the 6 digits of the code.', 'yalla-flora' ), 400 );
	}
	if ( (int) $s['tries'] >= YF_AUTH_TRIES ) {
		yf_auth_state_drop( $token );
		return yf_auth_err( 'yf_auth_tries', __( 'Too many wrong codes. Ask for a new one.', 'yalla-flora' ), 429 );
	}
	++$s['tries'];
	yf_auth_state_save( $token, $s );
	$left = YF_AUTH_TRIES - (int) $s['tries'];

	if ( 'wa' === $channel ) {
		$r = yf_auth_waabek_verify( $s['otp'], $code );
		if ( ! $r['valid'] ) {
			$why = array(
				'invalid'  => __( 'Wrong code typed.', 'yalla-flora' ),
				'expired'  => __( 'Code expired before it was typed.', 'yalla-flora' ),
				'too_many' => __( 'Too many wrong codes.', 'yalla-flora' ),
				'used'     => __( 'Code already used.', 'yalla-flora' ),
				'error'    => yf_auth_waabek_explain( $r['status'], $r['code'] ),
			);
			yf_auth_log( 'failed', 'whatsapp', $s['to'], false, isset( $why[ $r['reason'] ] ) ? $why[ $r['reason'] ] : $why['invalid'] );
			if ( 'error' === $r['reason'] ) {
				--$s['tries'];
				yf_auth_state_save( $token, $s );
				return yf_auth_err( 'yf_auth_check', __( 'We couldn’t check the code right now. Please try again.', 'yalla-flora' ), 502 );
			}
			if ( 'invalid' !== $r['reason'] || $left <= 0 ) {
				yf_auth_state_drop( $token );
				return yf_auth_err( 'yf_auth_expired_code', 'too_many' === $r['reason'] || $left <= 0 ? __( 'Too many wrong codes. Ask for a new one.', 'yalla-flora' ) : $expired, 410 );
			}
			/* translators: %d: attempts left */
			return yf_auth_err( 'yf_auth_wrong', sprintf( _n( 'That code isn’t right. %d try left.', 'That code isn’t right. %d tries left.', $left, 'yalla-flora' ), $left ), 400 );
		}
		$user = yf_auth_user_by_phone( $s['to'] );
	} else {
		if ( empty( $s['hash'] ) || ! hash_equals( (string) $s['hash'], hash_hmac( 'sha256', $code, wp_salt( 'auth' ) . $token ) ) ) {
			yf_auth_log( 'failed', 'email', $s['to'], false, __( 'Wrong code typed.', 'yalla-flora' ) );
			if ( $left <= 0 ) {
				yf_auth_state_drop( $token );
				return yf_auth_err( 'yf_auth_expired_code', __( 'Too many wrong codes. Ask for a new one.', 'yalla-flora' ), 410 );
			}
			/* translators: %d: attempts left */
			return yf_auth_err( 'yf_auth_wrong', sprintf( _n( 'That code isn’t right. %d try left.', 'That code isn’t right. %d tries left.', $left, 'yalla-flora' ), $left ), 400 );
		}
		$user = get_user_by( 'email', $s['to'] );
	}

	yf_auth_log( 'verified', $logch, $s['to'], true, $user ? __( 'Signed in.', 'yalla-flora' ) : __( 'Number confirmed; creating an account.', 'yalla-flora' ) );
	if ( $user ) {
		if ( 'wa' === $channel && (string) get_user_meta( $user->ID, 'yf_phone', true ) !== $s['to'] ) {
			update_user_meta( $user->ID, 'yf_phone', $s['to'] );
		}
		$in = yf_auth_login( $user, 'wa' === $channel ? 'whatsapp' : 'email' );
		yf_auth_state_drop( $token );
		if ( is_wp_error( $in ) ) {
			return $in;
		}
		return rest_ensure_response(
			array(
				'ok'       => true,
				'step'     => 'done',
				'redirect' => yf_auth_redirect_url( (string) $s['back'] ),
			)
		);
	}
	if ( ! yf_auth_signup_open() ) {
		yf_auth_state_drop( $token );
		return yf_auth_err( 'yf_auth_nouser', __( 'No account uses this number yet.', 'yalla-flora' ), 404 );
	}
	$s['ok']  = true;
	$s['exp'] = time() + 15 * MINUTE_IN_SECONDS;
	yf_auth_state_save( $token, $s );
	return rest_ensure_response( yf_auth_profile_needs( $s ) );
}

/**
 * Creates the account after a confirmed code.
 *
 * @param WP_REST_Request $request Request: token, name, email, phone, country, terms.
 * @return WP_REST_Response|WP_Error
 */
function yf_auth_rest_complete( $request ) {
	if ( ! yf_rate_ok( 'yfauth:c:' . yf_ip(), 10, HOUR_IN_SECONDS ) ) {
		return yf_auth_err( 'yf_auth_slow', __( 'Too many attempts. Please wait a while and try again.', 'yalla-flora' ), 429 );
	}
	$token = sanitize_key( (string) $request->get_param( 'token' ) );
	$s     = yf_auth_state( $token );
	if ( ! $s || empty( $s['ok'] ) ) {
		return yf_auth_err( 'yf_auth_expired_code', __( 'This step has expired. Please start again.', 'yalla-flora' ), 410 );
	}
	if ( ! yf_auth_signup_open() ) {
		return yf_auth_err( 'yf_auth_closed', __( 'New accounts can’t be created right now.', 'yalla-flora' ), 403 );
	}
	$name = trim( sanitize_text_field( (string) $request->get_param( 'name' ) ) );
	if ( mb_strlen( $name ) < 2 ) {
		return yf_auth_err( 'yf_auth_name', __( 'Tell us your name, so the courier knows who to ask for.', 'yalla-flora' ), 400, array( 'field' => 'name' ) );
	}
	$name = mb_substr( $name, 0, 80 );
	if ( (int) yf_opt( 'auth.terms', 0 ) > 0 && ! rest_sanitize_boolean( $request->get_param( 'terms' ) ) ) {
		return yf_auth_err( 'yf_auth_terms', __( 'Please accept the terms to create your account.', 'yalla-flora' ), 400, array( 'field' => 'terms' ) );
	}
	$args = array(
		'name'    => $name,
		'channel' => 'wa' === $s['ch'] ? 'whatsapp' : 'email',
	);
	if ( 'wa' === $s['ch'] ) {
		$existing = yf_auth_user_by_phone( $s['to'] );
		$email    = strtolower( sanitize_email( (string) $request->get_param( 'email' ) ) );
		if ( '' !== trim( (string) $request->get_param( 'email' ) ) && ! is_email( $email ) ) {
			return yf_auth_err( 'yf_auth_email', __( 'This email address doesn’t look right.', 'yalla-flora' ), 400, array( 'field' => 'email' ) );
		}
		$args['phone'] = $s['to'];
		$args['email'] = $email;
	} else {
		$existing      = get_user_by( 'email', $s['to'] );
		$args['email'] = $s['to'];
		if ( yf_on( 'auth.phone_required' ) ) {
			$country = strtoupper( sanitize_key( (string) $request->get_param( 'country' ) ) );
			$phone   = yf_phone( sanitize_text_field( (string) $request->get_param( 'phone' ) ), yf_auth_dial( $country ? $country : yf_auth_default_country() ) );
			if ( '' === $phone ) {
				return yf_auth_err( 'yf_auth_phone', __( 'Add a phone number, so the courier can reach you.', 'yalla-flora' ), 400, array( 'field' => 'phone' ) );
			}
			$args['billing_phone'] = $phone;
		}
	}
	$user = $existing ? $existing : yf_auth_create_user( $args );
	if ( is_wp_error( $user ) ) {
		return $user;
	}
	if ( ! $existing ) {
		yf_auth_log( 'created', $args['channel'], $s['to'], true, __( 'New account created.', 'yalla-flora' ) );
	}
	$in = yf_auth_login( $user, $args['channel'] );
	yf_auth_state_drop( $token );
	if ( is_wp_error( $in ) ) {
		return $in;
	}
	return rest_ensure_response(
		array(
			'ok'       => true,
			'step'     => 'done',
			'redirect' => yf_auth_redirect_url( (string) $s['back'] ),
		)
	);
}
