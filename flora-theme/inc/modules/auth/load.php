<?php
/**
 * Module "auth": sign in and sign up with a WhatsApp code (Waabek) or with
 * email (password, or a one-time code), the account link of the header and
 * the login screen (My Account page and a modal).
 *
 * Public API:
 *   yf_account_link( $args = array() )   header account link (echoes; 'echo' => false returns)
 *   yf_auth_panel( $args = array() )     the sign-in panel (echoes)
 *   yf_auth_user_by_phone( $e164 )       WP_User|null
 * Hooks: action "yf_auth_user_created" ( $user_id, $channel ), action
 * "yf_auth_logged_in" ( $user_id, $channel ), filter "yf_auth_can_login" ( true, $user ).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

require __DIR__ . '/countries.php';
require __DIR__ . '/waabek.php';
require __DIR__ . '/service.php';
require __DIR__ . '/rest.php';
require __DIR__ . '/front.php';
require __DIR__ . '/mail-templates.php';
if ( is_admin() ) {
	require __DIR__ . '/admin.php';
}

/**
 * Defaults of the auth module.
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_auth_defaults( $d ) {
	return array_merge(
		$d,
		array(
			'auth.whatsapp'        => true,
			'auth.email_password'  => true,
			'auth.email_code'      => false,
			'auth.email_magic'     => true,
			'auth.first'           => 'whatsapp',
			'auth.waabek_key'      => '',
			'auth.instance'        => '',
			'auth.instance_manual' => '',
			'auth.brand'           => '',
			'auth.country'         => 'MA',
			'auth.signup'          => true,
			'auth.phone_required'  => false,
			'auth.redirect'        => 'back',
			'auth.redirect_url'    => '',
			'auth.terms'           => 0,
		)
	);
}
add_filter( 'yf_defaults', 'yf_auth_defaults' );

/**
 * The Waabek key is stored encrypted (Flora Admin saves what is typed; this
 * turns it into the stored form before it reaches the database).
 *
 * @param mixed $new New value of yf_settings.
 * @return mixed
 */
function yf_auth_encrypt_key_on_save( $new ) {
	if ( is_array( $new ) && ! empty( $new['auth.waabek_key'] ) && function_exists( 'yf_mail_encrypt' ) && ! yf_mail_is_encrypted( $new['auth.waabek_key'] ) ) {
		$new['auth.waabek_key'] = yf_mail_encrypt( trim( (string) $new['auth.waabek_key'] ) );
	}
	return $new;
}
add_filter( 'pre_update_option_' . YF_OPTION, 'yf_auth_encrypt_key_on_save' );
