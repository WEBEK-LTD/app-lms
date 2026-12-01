<?php
/**
 * Settings › Yalla Admin › Branded Admin Sign-in Page: wp-login.php (used by
 * admins with ?wp=1, the "session expired" box, the code step of "Also Protect
 * wp-login.php", password-reset links, and every sign-in when the Yalla LMS
 * login page is off) takes the site's logo, brand colour, fonts and the Yalla
 * look: a plain surface, a quiet card, no gradients or effects.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Auth;

use YallaLMS\Core\Design;
use YallaLMS\Core\Settings;

defined( 'ABSPATH' ) || exit;

final class Admin_Login_Brand {

	/** @var Settings */
	private $settings;

	public function __construct( Settings $settings ) {
		$this->settings = $settings;
	}

	public function register() {
		if ( ! $this->settings->enabled( 'admin.branded_admin_sign_in_page' ) ) {
			return;
		}
		add_action( 'login_enqueue_scripts', array( $this, 'styles' ) );
		add_filter( 'login_headerurl', array( $this, 'home' ) );
		add_filter( 'login_headertext', array( $this, 'name' ) );
		add_filter( 'login_body_class', array( $this, 'body_class' ) );
	}

	public function home() {
		return home_url( '/' );
	}

	public function name() {
		return get_bloginfo( 'name' );
	}

	public function body_class( $classes ) {
		$classes[] = 'yl-brand-login';
		$classes[] = 'yl-' . self::scheme();
		return $classes;
	}

	/** light or dark, from Settings › Design › Default Theme (auto follows the device). */
	public static function scheme() {
		$m = Design::mode();
		return 'auto' === $m ? 'auto' : $m;
	}

	/**
	 * The CSS for wp-login.php.
	 *
	 * @param string $brand Brand colour (hex).
	 * @param string $ink   Text colour on the brand colour.
	 * @param string $logo  Logo URL or ''.
	 * @param string $font  Font family or ''.
	 * @return string
	 */
	public static function css( $brand, $ink, $logo, $font ) {
		$light = '--yb-bg:#f6f6f3;--yb-card:#fff;--yb-ink:#0b0b0c;--yb-mut:rgba(11,11,12,.6);--yb-line:rgba(11,11,12,.12);--yb-input:#fff;';
		$dark  = '--yb-bg:#09090b;--yb-card:#111113;--yb-ink:#f5f5f4;--yb-mut:rgba(245,245,244,.6);--yb-line:rgba(255,255,255,.12);--yb-input:rgba(255,255,255,.04);';
		$css   = 'body.yl-brand-login{' . $light . '--yb-brand:' . $brand . ';--yb-on:' . $ink . ';background:var(--yb-bg);color:var(--yb-ink);' . ( $font ? "font-family:'" . $font . "',system-ui,-apple-system,'Segoe UI',sans-serif;" : '' ) . '}'
			. 'body.yl-brand-login.yl-dark{' . $dark . '}'
			. '@media (prefers-color-scheme:dark){body.yl-brand-login.yl-auto{' . $dark . '}}'
			. 'body.yl-brand-login #login{width:360px;max-width:calc(100% - 32px);padding:8vh 0 24px}'
			. 'body.yl-brand-login #login h1 a{' . ( $logo ? 'background:url("' . esc_url_raw( $logo ) . '") center/contain no-repeat;width:220px;height:64px;' : 'background:none;width:auto;height:auto;text-indent:0;font-size:24px;font-weight:700;letter-spacing:-.03em;color:var(--yb-ink);' ) . 'margin:0 auto 24px}'
			. 'body.yl-brand-login.login form{background:var(--yb-card);border:1px solid var(--yb-line);border-radius:16px;box-shadow:none;padding:28px 24px;color:var(--yb-ink)}'
			. 'body.yl-brand-login.login label{color:var(--yb-mut);font-size:13.5px}'
			. 'body.yl-brand-login.login form .input,body.yl-brand-login.login input[type=text],body.yl-brand-login.login input[type=password],body.yl-brand-login.login input[type=email]{background:var(--yb-input);color:var(--yb-ink);border:1px solid var(--yb-line);border-radius:10px;box-shadow:none;font-size:16px;min-height:44px;padding:6px 12px}'
			. 'body.yl-brand-login.login form .input:focus{border-color:var(--yb-brand);box-shadow:0 0 0 1px var(--yb-brand)}'
			. 'body.yl-brand-login.wp-core-ui .button-primary{background:var(--yb-brand);border-color:var(--yb-brand);color:var(--yb-on);border-radius:10px;box-shadow:none;text-shadow:none;min-height:40px;padding:0 18px;font-weight:600}'
			. 'body.yl-brand-login.wp-core-ui .button-primary:hover,body.yl-brand-login.wp-core-ui .button-primary:focus{background:var(--yb-brand);border-color:var(--yb-ink);color:var(--yb-on)}'
			. 'body.yl-brand-login.wp-core-ui .button-secondary,body.yl-brand-login .wp-hide-pw .dashicons{color:var(--yb-mut)}'
			. 'body.yl-brand-login.login input[type=checkbox]{background:var(--yb-input);border-color:var(--yb-line);border-radius:4px}'
			. 'body.yl-brand-login.login #nav a,body.yl-brand-login.login #backtoblog a,body.yl-brand-login .privacy-policy-link{color:var(--yb-mut)}'
			. 'body.yl-brand-login.login #nav a:hover,body.yl-brand-login.login #backtoblog a:hover{color:var(--yb-ink)}'
			. 'body.yl-brand-login.login .message,body.yl-brand-login.login .notice,body.yl-brand-login.login .success{background:var(--yb-card);color:var(--yb-ink);border:1px solid var(--yb-line);border-inline-start:4px solid var(--yb-brand);border-radius:12px;box-shadow:none}'
			. 'body.yl-brand-login.login #login_error{background:var(--yb-card);color:var(--yb-ink);border:1px solid var(--yb-line);border-inline-start:4px solid #d63638;border-radius:12px;box-shadow:none}'
			. 'body.yl-brand-login .language-switcher{display:none}';
		return $css;
	}

	public function styles() {
		Design::enqueue_fonts();
		$brand = Design::brand();
		$fonts = Design::fonts();
		$font  = is_rtl() ? $fonts['arabic'] : $fonts['latin'];
		$logo  = Design::logo_url( 'dark' === self::scheme(), 'medium' );
		wp_register_style( 'yalla-login-brand', false, array( 'login' ), YALLA_LMS_VERSION );
		wp_enqueue_style( 'yalla-login-brand' );
		wp_add_inline_style( 'yalla-login-brand', self::css( $brand, Design::ink( $brand ), $logo, preg_replace( '/[^A-Za-z0-9 \-]/', '', (string) $font ) ) );
	}
}
