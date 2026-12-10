<?php
/**
 * Front end of the sign-in module: assets, the header account link, the
 * sign-in panel (My Account page and modal), WooCommerce form hooks, the
 * one-tap email link, and the phone field on user profiles.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/* ------------------------------------------------------------------- assets */

/**
 * Styles (the account link is on every page) and, for visitors, the script.
 */
function yf_auth_assets() {
	$deps = wp_style_is( 'yf-base', 'registered' ) ? array( 'yf-base' ) : array();
	wp_enqueue_style( 'yf-auth', yf_asset( 'css/auth.css' ), $deps, YF_VERSION );
	if ( is_user_logged_in() ) {
		return;
	}
	wp_enqueue_script(
		'yf-auth',
		yf_asset( 'js/auth.js' ),
		array(),
		YF_VERSION,
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);
	wp_add_inline_script( 'yf-auth', 'window.yfAuth=' . wp_json_encode( yf_auth_js_config() ) . ';', 'before' );
}
add_action( 'wp_enqueue_scripts', 'yf_auth_assets', 20 );

/**
 * Settings and words for auth.js.
 *
 * @return array
 */
function yf_auth_js_config() {
	return array(
		'rest'   => esc_url_raw( rest_url( 'yalla-flora/v1/auth/' ) ),
		'nonce'  => wp_create_nonce( 'yf_auth' ),
		'length' => 6,
		'resend' => YF_AUTH_COOLDOWN,
		'i18n'   => array(
			'sending'   => __( 'Sending…', 'yalla-flora' ),
			'checking'  => __( 'Checking…', 'yalla-flora' ),
			'creating'  => __( 'Creating your account…', 'yalla-flora' ),
			'welcome'   => __( 'Welcome. Taking you on…', 'yalla-flora' ),
			/* translators: %s: seconds, like 0:42 */
			'resendIn'  => __( 'New code in %s', 'yalla-flora' ),
			'resent'    => __( 'A new code is on its way.', 'yalla-flora' ),
			'failed'    => __( 'Something went wrong. Please check your connection and try again.', 'yalla-flora' ),
			'phone'     => __( 'Enter your WhatsApp number.', 'yalla-flora' ),
			'email'     => __( 'Enter a valid email address.', 'yalla-flora' ),
			'digits'    => __( 'Enter the 6 digits of the code.', 'yalla-flora' ),
			'noMatch'   => __( 'No country matches.', 'yalla-flora' ),
			/* translators: 1: digit position, 2: total digits */
			'digit'     => __( 'Digit %1$s of %2$s', 'yalla-flora' ),
			'show'      => __( 'Show password', 'yalla-flora' ),
			'hide'      => __( 'Hide password', 'yalla-flora' ),
			'loading'   => __( 'Opening…', 'yalla-flora' ),
		),
	);
}

/* ------------------------------------------------------------- account link */

/**
 * Initials of a user ("SA" for Salma Alaoui).
 *
 * @param WP_User $u User.
 * @return string
 */
function yf_auth_initials( $u ) {
	$name = trim( $u->first_name . ' ' . $u->last_name );
	$name = '' !== $name ? $name : $u->display_name;
	$w    = preg_split( '/\s+/u', trim( $name ) );
	$ini  = mb_substr( (string) $w[0], 0, 1 ) . ( isset( $w[1] ) ? mb_substr( $w[1], 0, 1 ) : '' );
	return function_exists( 'mb_strtoupper' ) ? mb_strtoupper( $ini ) : strtoupper( $ini );
}

/**
 * The header account link: "Sign in" with an icon for visitors (opens the
 * sign-in modal when the layout's modal is there), initials linking to My
 * Account once signed in.
 *
 * @param array $args echo (bool), label (bool, show the text), class.
 * @return string HTML (also echoed unless echo is false).
 */
function yf_account_link( $args = array() ) {
	$a       = wp_parse_args(
		$args,
		array(
			'echo'  => true,
			'label' => true,
			'class' => '',
		)
	);
	$account = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : ( is_user_logged_in() ? admin_url( 'profile.php' ) : wp_login_url() );
	if ( function_exists( 'yf_url' ) ) {
		$account = yf_url( $account, yf_lang() );
	}
	$cls = trim( 'yf-account-link ' . $a['class'] );
	if ( is_user_logged_in() ) {
		$u     = wp_get_current_user();
		$first = '' !== $u->first_name ? $u->first_name : $u->display_name;
		/* translators: %s: first name */
		$aria = sprintf( __( 'Your account (%s)', 'yalla-flora' ), $first );
		$html = '<a class="' . esc_attr( $cls . ' is-in' ) . '" href="' . esc_url( $account ) . '" aria-label="' . esc_attr( $aria ) . '"><span class="yf-account-link__avatar" aria-hidden="true">' . esc_html( yf_auth_initials( $u ) ) . '</span>'
			. ( $a['label'] ? '<span class="yf-account-link__label" aria-hidden="true">' . esc_html__( 'Account', 'yalla-flora' ) . '</span>' : '' ) . '</a>';
	} else {
		$html = '<a class="' . esc_attr( $cls ) . '" href="' . esc_url( $account ) . '" data-yf-auth-open aria-haspopup="dialog"' . ( $a['label'] ? '' : ' aria-label="' . esc_attr__( 'Sign in', 'yalla-flora' ) . '"' ) . '>'
			. '<span class="yf-account-link__icon" aria-hidden="true">' . yf_icon( 'user', 22 ) . '</span>'
			. ( $a['label'] ? '<span class="yf-account-link__label">' . esc_html__( 'Sign in', 'yalla-flora' ) . '</span>' : '' ) . '</a>';
	}
	if ( $a['echo'] ) {
		echo $html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
	}
	return $html;
}

/* -------------------------------------------------------------------- panel */

/**
 * The sign-in panel's HTML.
 *
 * @param array $args id, context (page|modal), redirect.
 * @return string
 */
function yf_auth_panel_html( $args = array() ) {
	static $n = 0;
	++$n;
	$a = wp_parse_args(
		$args,
		array(
			'id'       => 'yf-auth-' . $n,
			'context'  => 'page',
			'redirect' => '',
		)
	);
	if ( '' === $a['redirect'] ) {
		$a['redirect'] = yf_auth_current_url();
	}
	return yf_get_part( 'auth/panel', $a );
}

/**
 * Echoes the sign-in panel.
 *
 * @param array $args See yf_auth_panel_html().
 */
function yf_auth_panel( $args = array() ) {
	echo yf_auth_panel_html( $args ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- template output.
}

/**
 * The address of the page being viewed.
 *
 * @return string
 */
function yf_auth_current_url() {
	$uri = isset( $_SERVER['REQUEST_URI'] ) ? esc_url_raw( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '/';
	return wp_validate_redirect( home_url( $uri ), home_url( '/' ) );
}

/**
 * Countries as JSON for the phone picker.
 *
 * @return string
 */
function yf_auth_countries_json() {
	return (string) wp_json_encode( yf_auth_countries(), JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP );
}

/**
 * The empty modal (filled by auth.js on first open) for visitors.
 */
function yf_auth_modal_shell() {
	if ( is_user_logged_in() || ( function_exists( 'is_account_page' ) && is_account_page() ) ) {
		return;
	}
	yf_part( 'auth/modal' );
}
add_action( 'wp_footer', 'yf_auth_modal_shell', 5 );

/* -------------------------------------------------------- WooCommerce forms */

/**
 * Phone field on WooCommerce registration forms (when required).
 */
function yf_auth_register_phone_field() {
	if ( ! yf_on( 'auth.phone_required' ) ) {
		return;
	}
	static $n = 0;
	++$n;
	$id  = 'yf-reg-phone-' . $n;
	$val = isset( $_POST['yf_reg_phone'] ) ? sanitize_text_field( wp_unslash( $_POST['yf_reg_phone'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- refilled after WooCommerce's own nonce check.
	echo '<p class="yf-field form-row form-row-wide"><label class="yf-label" for="' . esc_attr( $id ) . '">' . esc_html__( 'Phone', 'yalla-flora' ) . '&nbsp;<span class="required" aria-hidden="true">*</span></label>'
		. '<input type="tel" class="yf-input input-text" name="yf_reg_phone" id="' . esc_attr( $id ) . '" autocomplete="tel" inputmode="tel" required aria-required="true" value="' . esc_attr( $val ) . '" placeholder="+212 6 12 34 56 78"></p>';
}
add_action( 'woocommerce_register_form', 'yf_auth_register_phone_field', 5 );

/**
 * Checks the phone of a WooCommerce registration.
 *
 * @param WP_Error $errors Errors.
 * @return WP_Error
 */
function yf_auth_register_phone_check( $errors ) {
	if ( yf_on( 'auth.phone_required' ) ) {
		$raw = isset( $_POST['yf_reg_phone'] ) ? sanitize_text_field( wp_unslash( $_POST['yf_reg_phone'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- WooCommerce checked its nonce.
		if ( '' === yf_phone( $raw, yf_auth_dial( yf_auth_default_country() ) ) ) {
			$errors->add( 'yf_reg_phone', __( 'Add a phone number, so the courier can reach you.', 'yalla-flora' ) );
		}
	}
	return $errors;
}
add_filter( 'woocommerce_process_registration_errors', 'yf_auth_register_phone_check' );

/**
 * Saves the registration phone (as the billing phone; it is not verified).
 *
 * @param int $customer_id New customer.
 */
function yf_auth_register_phone_save( $customer_id ) {
	if ( isset( $_POST['yf_reg_phone'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing -- WooCommerce checked its nonce.
		$phone = yf_phone( sanitize_text_field( wp_unslash( $_POST['yf_reg_phone'] ) ), yf_auth_dial( yf_auth_default_country() ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		if ( '' !== $phone ) {
			update_user_meta( $customer_id, 'billing_phone', $phone );
		}
	}
	update_user_meta( $customer_id, 'yf_lang', yf_lang() );
}
add_action( 'woocommerce_created_customer', 'yf_auth_register_phone_save' );

/**
 * Where WooCommerce's password login and registration go afterwards.
 *
 * @param string $redirect WooCommerce's choice.
 * @return string
 */
function yf_auth_wc_redirect( $redirect ) {
	return yf_auth_redirect_url( (string) $redirect );
}
add_filter( 'woocommerce_login_redirect', 'yf_auth_wc_redirect', 20 );
add_filter( 'woocommerce_registration_redirect', 'yf_auth_wc_redirect', 20 );

/* ---------------------------------------------------------- one-tap link */

/**
 * Reads a one-tap link from the request.
 *
 * @return array{raw:string,token:string,state:array|null,valid:bool}
 */
function yf_auth_link_read() {
	$raw   = isset( $_REQUEST['yf-auth-link'] ) ? sanitize_key( wp_unslash( $_REQUEST['yf-auth-link'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$token = substr( $raw, 0, 32 );
	$s     = 64 === strlen( $raw ) && ctype_xdigit( $raw ) ? yf_auth_state( $token ) : null;
	$valid = $s && 'mail' === $s['ch'] && ! empty( $s['link'] ) && ! empty( $s['uid'] )
		&& hash_equals( (string) $s['link'], hash_hmac( 'sha256', substr( $raw, 32 ), wp_salt( 'auth' ) . $token ) );
	return array(
		'raw'   => $raw,
		'token' => $token,
		'state' => $s,
		'valid' => (bool) $valid,
	);
}

/**
 * One-tap link: a GET shows a "Sign me in" page (mail scanners open links,
 * they don't press buttons); the button POSTs and signs in.
 */
function yf_auth_link_route() {
	if ( empty( $_REQUEST['yf-auth-link'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		return;
	}
	nocache_headers();
	header( 'Referrer-Policy: no-referrer' );
	header( 'X-Robots-Tag: noindex, nofollow' );
	$account = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : home_url( '/' );
	if ( is_user_logged_in() ) {
		wp_safe_redirect( $account );
		exit;
	}
	$l = yf_auth_link_read();
	if ( 'POST' === ( isset( $_SERVER['REQUEST_METHOD'] ) ? $_SERVER['REQUEST_METHOD'] : '' ) ) { // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
		$nonce = isset( $_POST['_yf_link'] ) ? sanitize_text_field( wp_unslash( $_POST['_yf_link'] ) ) : '';
		$user  = $l['valid'] ? get_user_by( 'id', (int) $l['state']['uid'] ) : false;
		if ( $user && wp_verify_nonce( $nonce, 'yf_auth_link_' . $l['token'] ) && true === yf_auth_login( $user, 'link' ) ) {
			yf_auth_log( 'verified', 'email', $user->user_email, true, __( 'Signed in with the one-tap link.', 'yalla-flora' ) );
			yf_auth_state_drop( $l['token'] );
			wp_safe_redirect( yf_auth_redirect_url( (string) $l['state']['back'] ) );
			exit;
		}
		wp_safe_redirect( add_query_arg( 'yf-auth', 'expired', $account ) );
		exit;
	}
	if ( ! $l['valid'] ) {
		wp_safe_redirect( add_query_arg( 'yf-auth', 'expired', $account ) );
		exit;
	}
	$GLOBALS['yf_auth_link'] = $l; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
	add_filter(
		'template_include',
		function () {
			return YF_DIR . 'template-parts/auth/link.php';
		},
		99
	);
}
add_action( 'template_redirect', 'yf_auth_link_route', 1 );

/* ------------------------------------------------------ profile phone field */

/**
 * "WhatsApp sign-in number" on the user profile (for staff with edit_users).
 *
 * @param WP_User $user User.
 */
function yf_auth_profile_field( $user ) {
	if ( ! current_user_can( 'edit_users' ) ) {
		return;
	}
	?>
	<h2><?php esc_html_e( 'Flower shop sign-in', 'yalla-flora' ); ?></h2>
	<table class="form-table" role="presentation">
		<tr>
			<th><label for="yf_phone"><?php esc_html_e( 'WhatsApp sign-in number', 'yalla-flora' ); ?></label></th>
			<td>
				<input type="tel" name="yf_phone" id="yf_phone" class="regular-text" value="<?php echo esc_attr( (string) get_user_meta( $user->ID, 'yf_phone', true ) ); ?>" placeholder="+212 6 12 34 56 78">
				<p class="description"><?php esc_html_e( 'This person can sign in with a WhatsApp code sent to this number. Saved automatically after a WhatsApp sign-in.', 'yalla-flora' ); ?></p>
			</td>
		</tr>
	</table>
	<?php
}
add_action( 'show_user_profile', 'yf_auth_profile_field' );
add_action( 'edit_user_profile', 'yf_auth_profile_field' );

/**
 * Refuses a number another account already signs in with.
 *
 * @param WP_Error $errors Errors.
 * @param bool     $update Updating.
 * @param object   $user   User being saved.
 */
function yf_auth_profile_check( $errors, $update, $user ) {
	if ( ! current_user_can( 'edit_users' ) || ! isset( $_POST['yf_phone'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing -- core checked the profile nonce.
		return;
	}
	$raw = sanitize_text_field( wp_unslash( $_POST['yf_phone'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
	if ( '' === trim( $raw ) ) {
		return;
	}
	$phone = yf_phone( $raw, yf_auth_dial( yf_auth_default_country() ) );
	if ( '' === $phone ) {
		$errors->add( 'yf_phone', __( 'The WhatsApp sign-in number is not a valid phone number.', 'yalla-flora' ) );
		return;
	}
	$other = get_users(
		array(
			'meta_key'   => 'yf_phone', // phpcs:ignore WordPress.DB.SlowDBQuery
			'meta_value' => $phone, // phpcs:ignore WordPress.DB.SlowDBQuery
			'exclude'    => isset( $user->ID ) ? array( (int) $user->ID ) : array(),
			'number'     => 1,
			'fields'     => 'ID',
		)
	);
	if ( $other ) {
		$errors->add( 'yf_phone', __( 'Another account already signs in with this WhatsApp number.', 'yalla-flora' ) );
	}
}
add_action( 'user_profile_update_errors', 'yf_auth_profile_check', 10, 3 );

/**
 * Saves the profile number.
 *
 * @param int $user_id User.
 */
function yf_auth_profile_save( $user_id ) {
	if ( ! current_user_can( 'edit_users' ) || ! isset( $_POST['yf_phone'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing -- core checked the profile nonce.
		return;
	}
	$raw   = sanitize_text_field( wp_unslash( $_POST['yf_phone'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
	$phone = '' === trim( $raw ) ? '' : yf_phone( $raw, yf_auth_dial( yf_auth_default_country() ) );
	if ( '' === trim( $raw ) ) {
		delete_user_meta( $user_id, 'yf_phone' );
	} elseif ( '' !== $phone && ! yf_auth_user_by_phone_other( $phone, $user_id ) ) {
		update_user_meta( $user_id, 'yf_phone', $phone );
	}
}
add_action( 'personal_options_update', 'yf_auth_profile_save' );
add_action( 'edit_user_profile_update', 'yf_auth_profile_save' );

/**
 * Does another account sign in with this number?
 *
 * @param string $phone   E.164.
 * @param int    $user_id Account to ignore.
 * @return bool
 */
function yf_auth_user_by_phone_other( $phone, $user_id ) {
	return (bool) get_users(
		array(
			'meta_key'   => 'yf_phone', // phpcs:ignore WordPress.DB.SlowDBQuery
			'meta_value' => $phone, // phpcs:ignore WordPress.DB.SlowDBQuery
			'exclude'    => array( (int) $user_id ),
			'number'     => 1,
			'fields'     => 'ID',
		)
	);
}
