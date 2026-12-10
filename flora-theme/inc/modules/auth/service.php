<?php
/**
 * Sign-in logic: finding people by phone or email, creating accounts,
 * logging in, the short-lived code state (server-side only) and the log of
 * code attempts.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_AUTH_TTL      = 600; // Codes live 10 minutes.
const YF_AUTH_TRIES    = 5;   // Five tries per code.
const YF_AUTH_COOLDOWN = 60;  // A new code for the same number/address after 60 s.

/* ------------------------------------------------------------------ methods */

/**
 * Which ways to sign in are offered now.
 *
 * @return array{whatsapp:bool,email_password:bool,email_code:bool}
 */
function yf_auth_methods() {
	$m = array(
		'whatsapp'       => yf_auth_whatsapp_ready(),
		'email_password' => yf_on( 'auth.email_password' ),
		'email_code'     => yf_on( 'auth.email_code' ),
	);
	if ( ! array_filter( $m ) ) {
		// Never lock everybody out: passwords stay available.
		$m['email_password'] = true;
	}
	return $m;
}

/**
 * Can visitors create an account?
 *
 * @return bool
 */
function yf_auth_signup_open() {
	return yf_on( 'auth.signup' );
}

/* --------------------------------------------------------------------- users */

/**
 * The account that uses a phone number: first the verified number saved at
 * sign-in (user meta "yf_phone"), then WooCommerce's billing phone for
 * customer accounts (staff accounts sign in by phone only once the number is
 * set on their profile).
 *
 * @param string $e164 "+2126…".
 * @return WP_User|null
 */
function yf_auth_user_by_phone( $e164 ) {
	$e164 = (string) $e164;
	if ( '' === $e164 ) {
		return null;
	}
	$ids = get_users(
		array(
			'meta_key'   => 'yf_phone', // phpcs:ignore WordPress.DB.SlowDBQuery
			'meta_value' => $e164, // phpcs:ignore WordPress.DB.SlowDBQuery
			'number'     => 1,
			'fields'     => 'ID',
			'orderby'    => 'ID',
			'order'      => 'ASC',
		)
	);
	if ( $ids ) {
		$u = get_user_by( 'id', (int) $ids[0] );
		return $u ? $u : null;
	}
	global $wpdb;
	$digits = preg_replace( '/\D+/', '', $e164 );
	$tail   = substr( $digits, -4 );
	$cands  = $wpdb->get_col( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$wpdb->prepare(
			"SELECT user_id FROM {$wpdb->usermeta} WHERE meta_key = 'billing_phone' AND meta_value LIKE %s LIMIT 50",
			'%' . $wpdb->esc_like( $tail ) . '%'
		)
	);
	$match = array();
	$cc    = yf_auth_dial( yf_auth_default_country() );
	foreach ( (array) $cands as $uid ) {
		$raw = (string) get_user_meta( (int) $uid, 'billing_phone', true );
		if ( yf_phone( $raw, $cc ) !== $e164 ) {
			continue;
		}
		$u = get_user_by( 'id', (int) $uid );
		if ( $u && ! user_can( $u, 'edit_posts' ) ) {
			$match[ (int) $uid ] = $u;
		}
	}
	return 1 === count( $match ) ? reset( $match ) : null;
}

/**
 * Logs a person in.
 *
 * @param WP_User $user    User.
 * @param string  $channel whatsapp|email|link.
 * @return true|WP_Error
 */
function yf_auth_login( $user, $channel ) {
	/**
	 * Lets a module refuse a sign-in (banned account…).
	 *
	 * @param bool|WP_Error $ok      True to allow.
	 * @param WP_User       $user    User.
	 * @param string        $channel Channel.
	 */
	$ok = apply_filters( 'yf_auth_can_login', true, $user, $channel );
	if ( true !== $ok ) {
		return is_wp_error( $ok ) ? $ok : new WP_Error( 'yf_auth_refused', __( 'This account cannot sign in here. Please contact the shop.', 'yalla-flora' ), array( 'status' => 403 ) );
	}
	wp_clear_auth_cookie();
	wp_set_current_user( $user->ID );
	wp_set_auth_cookie( $user->ID, true, is_ssl() );
	do_action( 'wp_login', $user->user_login, $user ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals -- core hook.
	update_user_meta( $user->ID, 'yf_lang', yf_lang() );
	/**
	 * After a sign-in through the theme.
	 *
	 * @param int    $user_id User.
	 * @param string $channel whatsapp|email|link.
	 */
	do_action( 'yf_auth_logged_in', $user->ID, $channel );
	return true;
}

/**
 * A free username built from a name or an email.
 *
 * @param string $name  Name.
 * @param string $email Email.
 * @param string $phone Phone.
 * @return string
 */
function yf_auth_username( $name, $email, $phone ) {
	$base = '';
	if ( '' !== $email ) {
		$base = sanitize_user( strtolower( strstr( $email, '@', true ) ), true );
	}
	if ( '' === $base ) {
		$base = sanitize_user( strtolower( str_replace( ' ', '.', remove_accents( $name ) ) ), true );
	}
	$base = trim( (string) preg_replace( '/[^a-z0-9._-]/', '', $base ), '.-_' );
	if ( strlen( $base ) < 3 ) {
		$base = 'client' . substr( preg_replace( '/\D+/', '', $phone ), -4 );
	}
	$base = substr( $base, 0, 50 );
	$try  = $base;
	$n    = 1;
	while ( username_exists( $try ) ) {
		++$n;
		$try = $base . $n;
		if ( $n > 50 ) {
			$try = $base . wp_rand( 1000, 99999 );
		}
	}
	return $try;
}

/**
 * Creates a customer account.
 *
 * @param array $a name, email, phone (verified E.164 or ''), billing_phone, channel.
 * @return WP_User|WP_Error
 */
function yf_auth_create_user( array $a ) {
	$a     = wp_parse_args(
		$a,
		array(
			'name'          => '',
			'email'         => '',
			'phone'         => '',
			'billing_phone' => '',
			'channel'       => 'whatsapp',
		)
	);
	$name  = trim( preg_replace( '/\s+/u', ' ', (string) $a['name'] ) );
	$parts = explode( ' ', $name, 2 );
	$first = $parts[0];
	$last  = isset( $parts[1] ) ? $parts[1] : '';
	$email = (string) $a['email'];
	if ( '' !== $email && email_exists( $email ) ) {
		return new WP_Error( 'yf_auth_email_taken', __( 'This email already has an account. Sign in with it on the Email tab.', 'yalla-flora' ), array( 'status' => 409 ) );
	}
	$role = get_role( 'customer' ) ? 'customer' : (string) get_option( 'default_role', 'subscriber' );
	$id   = wp_insert_user(
		array(
			'user_login'   => yf_auth_username( $name, $email, (string) $a['phone'] ),
			'user_pass'    => wp_generate_password( 32, true, true ),
			'user_email'   => $email,
			'first_name'   => $first,
			'last_name'    => $last,
			'display_name' => '' !== $name ? $name : $first,
			'nickname'     => '' !== $first ? $first : $name,
			'role'         => $role,
		)
	);
	if ( is_wp_error( $id ) ) {
		return new WP_Error( 'yf_auth_create', __( 'We couldn’t create your account. Please try again.', 'yalla-flora' ), array( 'status' => 500 ) );
	}
	$phone = '' !== (string) $a['phone'] ? (string) $a['phone'] : (string) $a['billing_phone'];
	if ( '' !== (string) $a['phone'] ) {
		update_user_meta( $id, 'yf_phone', (string) $a['phone'] );
	}
	if ( '' !== $phone ) {
		update_user_meta( $id, 'billing_phone', $phone );
	}
	update_user_meta( $id, 'billing_first_name', $first );
	update_user_meta( $id, 'billing_last_name', $last );
	if ( '' !== $email ) {
		update_user_meta( $id, 'billing_email', $email );
	}
	update_user_meta( $id, 'yf_lang', yf_lang() );
	/**
	 * After an account was created by the theme's sign-in.
	 *
	 * @param int    $user_id User.
	 * @param string $channel whatsapp|email.
	 */
	do_action( 'yf_auth_user_created', $id, (string) $a['channel'] );
	if ( '' !== $email && function_exists( 'yf_mail' ) ) {
		yf_mail(
			$email,
			'welcome',
			array(
				'customer_name' => $first,
			)
		);
	}
	return get_user_by( 'id', $id );
}

/* ---------------------------------------------------------------- redirects */

/**
 * Where to go after signing in.
 *
 * @param string $back The page the visitor came from (validated).
 * @return string
 */
function yf_auth_redirect_url( $back = '' ) {
	$account = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : admin_url( 'profile.php' );
	switch ( (string) yf_opt( 'auth.redirect', 'back' ) ) {
		case 'account':
			$url = $account;
			break;
		case 'home':
			$url = home_url( '/' );
			break;
		case 'shop':
			$url = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
			break;
		case 'custom':
			$url = (string) yf_opt( 'auth.redirect_url', '' );
			break;
		default:
			$url = (string) $back;
	}
	$url = wp_validate_redirect( $url, '' );
	if ( '' === $url || false !== strpos( $url, 'wp-login.php' ) ) {
		$url = $account;
	}
	if ( function_exists( 'yf_url' ) ) {
		$url = yf_url( $url, yf_lang() );
	}
	/**
	 * Filters where visitors go after signing in through the theme.
	 *
	 * @param string $url  Address.
	 * @param string $back The page they came from.
	 */
	return (string) apply_filters( 'yf_auth_redirect', $url, $back );
}

/* -------------------------------------------------------------------- state */

/**
 * Creates the server-side state of a code and returns its token.
 *
 * @param array $state Data (never sent to the browser).
 * @return string Token.
 */
function yf_auth_state_new( array $state ) {
	$token          = bin2hex( random_bytes( 16 ) );
	$state['exp']   = time() + YF_AUTH_TTL;
	$state['tries'] = 0;
	$state['ok']    = false;
	$state['ip']    = wp_hash( yf_ip() );
	set_transient( 'yf_auth_s_' . $token, $state, YF_AUTH_TTL + 300 );
	return $token;
}

/**
 * Reads a state.
 *
 * @param string $token Token.
 * @return array|null
 */
function yf_auth_state( $token ) {
	$token = (string) $token;
	if ( 32 !== strlen( $token ) || ! ctype_xdigit( $token ) ) {
		return null;
	}
	$s = get_transient( 'yf_auth_s_' . $token );
	if ( ! is_array( $s ) || empty( $s['exp'] ) || $s['exp'] < time() ) {
		return null;
	}
	return $s;
}

/**
 * Saves a state.
 *
 * @param string $token Token.
 * @param array  $state Data.
 */
function yf_auth_state_save( $token, array $state ) {
	set_transient( 'yf_auth_s_' . $token, $state, max( 60, (int) $state['exp'] - time() + 300 ) );
}

/**
 * Forgets a state.
 *
 * @param string $token Token.
 */
function yf_auth_state_drop( $token ) {
	delete_transient( 'yf_auth_s_' . (string) $token );
}

/**
 * Turns typed digits (Arabic-Indic and Persian included) into ASCII digits.
 *
 * @param string $code Typed.
 * @return string Digits only.
 */
function yf_auth_digits( $code ) {
	$code = strtr(
		(string) $code,
		array(
			'٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4', '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9', // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing
			'۰' => '0', '۱' => '1', '۲' => '2', '۳' => '3', '۴' => '4', '۵' => '5', '۶' => '6', '۷' => '7', '۸' => '8', '۹' => '9', // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing
		)
	);
	return (string) preg_replace( '/\D+/', '', $code );
}

/* ---------------------------------------------------------------- masking */

/**
 * "+212 6•• ••• •42".
 *
 * @param string $e164 Phone.
 * @return string
 */
function yf_auth_mask_phone( $e164 ) {
	$d = preg_replace( '/\D+/', '', (string) $e164 );
	if ( strlen( $d ) < 6 ) {
		return '•••';
	}
	$cc   = '';
	$dial = array();
	foreach ( yf_auth_countries_raw() as $c ) {
		$dial[ $c[1] ] = true;
	}
	for ( $i = 4; $i >= 1; $i-- ) {
		if ( isset( $dial[ substr( $d, 0, $i ) ] ) ) {
			$cc = substr( $d, 0, $i );
			break;
		}
	}
	$rest = substr( $d, strlen( $cc ) );
	$show = substr( $rest, 0, 1 ) . str_repeat( '•', max( 0, strlen( $rest ) - 3 ) ) . substr( $rest, -2 );
	$chars = preg_split( '//u', $show, -1, PREG_SPLIT_NO_EMPTY );
	return '+' . $cc . ' ' . implode( ' ', array_map( 'implode', array_chunk( (array) $chars, 3 ) ) );
}

/**
 * "s•••@gmail.com".
 *
 * @param string $email Email.
 * @return string
 */
function yf_auth_mask_email( $email ) {
	$at = strpos( (string) $email, '@' );
	if ( false === $at ) {
		return '•••';
	}
	return mb_substr( $email, 0, 1 ) . '•••' . substr( $email, $at );
}

/* ---------------------------------------------------------------------- log */

/**
 * Adds a line to the sign-in log (last 100 attempts; never codes).
 *
 * @param string $event   sent|verified|failed|blocked|created|login.
 * @param string $channel whatsapp|email|link.
 * @param string $to      Phone or email (masked before saving).
 * @param bool   $ok      Success.
 * @param string $reason  Plain-English reason.
 */
function yf_auth_log( $event, $channel, $to, $ok, $reason = '' ) {
	$log = get_option( 'yf_auth_log', array() );
	$log = is_array( $log ) ? $log : array();
	$ip  = yf_ip();
	if ( false !== strpos( $ip, ':' ) ) {
		$ip = implode( ':', array_slice( explode( ':', $ip ), 0, 3 ) ) . ':…';
	} elseif ( '' !== $ip ) {
		$ip = implode( '.', array_slice( explode( '.', $ip ), 0, 2 ) ) . '.x.x';
	}
	array_unshift(
		$log,
		array(
			't'  => time(),
			'ev' => sanitize_key( $event ),
			'ch' => sanitize_key( $channel ),
			'to' => 'email' === $channel || false !== strpos( (string) $to, '@' ) ? yf_auth_mask_email( (string) $to ) : yf_auth_mask_phone( (string) $to ),
			'ok' => (bool) $ok,
			'r'  => mb_substr( (string) $reason, 0, 300 ),
			'ip' => $ip,
		)
	);
	update_option( 'yf_auth_log', array_slice( $log, 0, 100 ), false );
}

/* ---------------------------------------------------------------- email code */

/**
 * Sends an email sign-in code (and, for existing accounts, a one-tap link).
 *
 * @param string       $email Address.
 * @param string       $token State token.
 * @param string       $code  Six digits.
 * @param string       $link  One-tap link or ''.
 * @param WP_User|null $user  Account, when it exists.
 * @return bool
 */
function yf_auth_send_email_code( $email, $token, $code, $link, $user ) {
	$minutes = (string) (int) ( YF_AUTH_TTL / 60 );
	$shown   = substr( $code, 0, 3 ) . ' ' . substr( $code, 3 );
	$name    = $user ? (string) $user->first_name : '';
	if ( function_exists( 'yf_mail' ) ) {
		return yf_mail(
			$email,
			'' !== $link ? 'magic_link' : 'otp_code',
			array(
				'code'          => $shown,
				'minutes'       => $minutes,
				'link'          => $link,
				'customer_name' => $name,
			)
		);
	}
	/* translators: 1: code, 2: minutes */
	$text = sprintf( __( 'Your sign-in code is %1$s. It works for %2$s minutes.', 'yalla-flora' ), $shown, $minutes );
	if ( '' !== $link ) {
		$text .= "\n\n" . __( 'Or sign in with one tap:', 'yalla-flora' ) . ' ' . $link;
	}
	return wp_mail( $email, __( 'Your sign-in code', 'yalla-flora' ), $text );
}
