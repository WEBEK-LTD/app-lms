<?php
/**
 * Yalla theme activation and updates from Yallapp.
 *
 * The Yalla theme is for Yallapp customers. It is bought on Yallapp on its
 * own, together with Yalla LMS, or comes with the Yallapp Business plan; in
 * every case the customer gets one YLMS code, and Yallapp says which products
 * that code owns (yalla_lms, yalla_theme).
 *
 * - With Yalla LMS active and activated, the theme uses the same code: it is
 *   licensed when that code owns the theme. Nothing to type twice.
 * - Otherwise (or with a separate theme code) the code goes in
 *   Appearance › Yalla theme licence.
 *
 * What each state does:
 * - active: everything. Yallapp away (timeouts, DNS/TLS errors, 5xx, bad or
 *   empty answers): the last good state holds for as long as it takes.
 * - a code saved while Yallapp was away: the site stays open, a notice says
 *   it is waiting, and the next check activates it.
 * - expired or paused: the site keeps working for visitors; a notice asks
 *   to renew; no updates; the template gallery is closed.
 * - not activated, or Yallapp saying the code is unknown, not for this site,
 *   bound to another site, or without the theme: visitors see a "Coming soon"
 *   page; administrators see the site and a notice.
 *
 * Calls (https://yallapp.com.tr/api/v1, the same licence system as Yalla LMS):
 * POST /licenses/activate|check|deactivate with product "yalla_theme",
 * GET /theme/yalla/info for updates (another Yalla theme that shares this
 * file names its own release with YALLA_THEME_RELEASE_SLUG), GET /plugin/yalla-lms/offer for prices.
 * The code is only ever sent to Yallapp; it is never printed in a page.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

const YALLA_THEME_LIC_PRODUCT = 'yalla_theme';
const YALLA_THEME_LIC_KEY     = 'yalla_theme_license_key';
const YALLA_THEME_LIC_STATUS  = 'yalla_theme_license';
const YALLA_THEME_LIC_CRON    = 'yalla_theme_license_check';
const YALLA_THEME_LIC_PAGE    = 'yalla-license';
const YALLA_THEME_LIC_RELEASE = 'yalla_theme_release';

/**
 * Yallapp's API address.
 *
 * @return string
 */
function yalla_theme_lic_api() {
	if ( defined( 'YALLA_THEME_PLATFORM_URL' ) ) {
		return untrailingslashit( (string) YALLA_THEME_PLATFORM_URL );
	}
	return untrailingslashit( defined( 'YALLA_LMS_PLATFORM_URL' ) ? (string) YALLA_LMS_PLATFORM_URL : 'https://yallapp.com.tr/api/v1' );
}

/**
 * Yallapp's website (the API address without /api/v1).
 *
 * @return string
 */
function yalla_theme_lic_site() {
	return trailingslashit( (string) preg_replace( '#/api/v\d+$#', '', yalla_theme_lic_api() ) );
}

/**
 * This site's own address, never with a language code (the site's identity
 * for the licence and updates).
 *
 * @return string With a trailing slash.
 */
function yalla_theme_site_home() {
	return function_exists( 'yalla_lms_site_home' ) ? (string) yalla_lms_site_home() : home_url( '/' );
}

/** Development sites only (the same switch as Yalla LMS). */
function yalla_theme_lic_dev() {
	if ( ! ( ( defined( 'YALLA_THEME_DEV_LICENSE' ) && YALLA_THEME_DEV_LICENSE ) || ( defined( 'YALLA_LMS_DEV_LICENSE' ) && YALLA_LMS_DEV_LICENSE ) ) ) {
		return false;
	}
	// Only on a development environment at a local address: a public website can never switch the licence off.
	$host = strtolower( trim( (string) wp_parse_url( home_url(), PHP_URL_HOST ), '[]' ) );
	return function_exists( 'wp_get_environment_type' ) && in_array( wp_get_environment_type(), array( 'local', 'development' ), true )
		&& ( in_array( $host, array( 'localhost', '127.0.0.1', '::1' ), true ) || (bool) preg_match( '/\.(test|local|localhost)$/', $host ) );
}

/**
 * Whether two addresses are the same website (scheme and a leading www. aside).
 *
 * @param string $a Address.
 * @param string $b Address.
 * @return bool
 */
function yalla_theme_lic_same_site( $a, $b ) {
	$norm = function ( $u ) {
		$host = strtolower( (string) wp_parse_url( (string) $u, PHP_URL_HOST ) );
		$host = 0 === strpos( $host, 'www.' ) ? substr( $host, 4 ) : $host;
		$port = wp_parse_url( (string) $u, PHP_URL_PORT );
		return $host . ( $port ? ':' . $port : '' ) . untrailingslashit( strtolower( (string) wp_parse_url( (string) $u, PHP_URL_PATH ) ) );
	};
	return $norm( $a ) === $norm( $b );
}

/**
 * The Yalla LMS licence on this site, when the plugin is active and has a code.
 *
 * @return object|null YallaLMS\License\License_Client.
 */
function yalla_theme_lic_plugin() {
	return yalla_theme_lic_plugin_of( yalla_theme_lic_plugin_from() );
}

/**
 * Which plugin's code the theme can follow: Yalla LMS first, else Yalla
 * Exams on its own (a bundle code activated there may include the theme).
 *
 * @return string yalla_lms | yalla_exams | ''
 */
function yalla_theme_lic_plugin_from() {
	if ( yalla_theme_lic_plugin_of( 'yalla_lms' ) ) {
		return 'yalla_lms';
	}
	return yalla_theme_lic_plugin_of( 'yalla_exams' ) ? 'yalla_exams' : '';
}

/**
 * A plugin's licence object, when that plugin is active and has a code.
 *
 * @param string $from yalla_lms | yalla_exams.
 * @return object|null
 */
function yalla_theme_lic_plugin_of( $from ) {
	$fn = 'yalla_lms' === $from ? 'yalla_lms' : ( 'yalla_exams' === $from ? 'yalla_exams' : '' );
	if ( '' === $fn || ! function_exists( $fn ) || ! is_callable( array( $fn(), 'license' ) ) ) {
		return null;
	}
	$l = $fn()->license();
	return $l && method_exists( $l, 'owns' ) && method_exists( $l, 'has_key' ) && $l->has_key() ? $l : null;
}

/**
 * The theme's own code ('' when it uses the Yalla LMS code).
 *
 * @return string
 */
function yalla_theme_lic_own_key() {
	return (string) get_option( YALLA_THEME_LIC_KEY, '' );
}

/** Whether the theme follows the Yalla LMS code on this site. */
function yalla_theme_lic_shared() {
	return '' === yalla_theme_lic_own_key() && null !== yalla_theme_lic_plugin();
}

/**
 * The code the theme uses (never printed in a page).
 *
 * @return string
 */
function yalla_theme_lic_key() {
	$own = yalla_theme_lic_own_key();
	if ( '' !== $own ) {
		return $own;
	}
	$p = yalla_theme_lic_plugin();
	return $p ? (string) $p->key() : '';
}

/**
 * Tidies a pasted code. The code is Yallapp's: never derived or converted here.
 *
 * @param string $key Pasted code.
 * @return string YLMS-XXXX-XXXX-XXXX, or ''.
 */
function yalla_theme_lic_normalize( $key ) {
	$key = strtoupper( (string) preg_replace( '/[^A-Za-z0-9]/', '', (string) $key ) );
	if ( 16 !== strlen( $key ) || 0 !== strpos( $key, 'YLMS' ) ) {
		return '';
	}
	return 'YLMS-' . implode( '-', str_split( substr( $key, 4 ), 4 ) );
}

/**
 * The theme's stored licence status.
 *
 * @return array
 */
function yalla_theme_lic_status() {
	$s = get_option( YALLA_THEME_LIC_STATUS, array() );
	return array_merge(
		array(
			'status'     => 'none',
			'source'     => null,
			'products'   => array(),
			'expires_at' => null,
			'checked_at' => 0,
			'message'    => null,
			'site_url'   => '',
		),
		is_array( $s ) ? $s : array()
	);
}

/**
 * What an answer from Yallapp means for the licence.
 *
 * Only Yallapp saying so closes a site: the code is unknown (404), not for this
 * site or product, or bound to another site. Timeouts, DNS or TLS errors, 5xx,
 * other refusals and bad or empty answers are "transient": the last known
 * state stays, however long Yallapp is away.
 *
 * @param mixed $r Answer: decoded body, or WP_Error.
 * @return string ok | explicit | transient
 */
function yalla_theme_lic_classify( $r ) {
	if ( is_wp_error( $r ) ) {
		return in_array( $r->get_error_code(), array( 'license_not_found', 'license_not_for_site', 'license_in_use' ), true ) ? 'explicit' : 'transient';
	}
	return is_array( $r ) && isset( $r['status'] ) && in_array( $r['status'], array( 'active', 'expired', 'suspended', 'invalid' ), true ) ? 'ok' : 'transient';
}

/**
 * The state a stored status means (pure: no WordPress calls).
 *
 * @param array  $st       Stored status.
 * @param bool   $has_key  Whether a code is saved.
 * @param string $site_url This site's address.
 * @return string active | grace | pending | expired | suspended | invalid | none
 */
function yalla_theme_lic_state_of( array $st, $has_key, $site_url ) {
	if ( ! $has_key ) {
		return 'none';
	}
	$s = isset( $st['status'] ) ? (string) $st['status'] : 'none';
	// Saved, but Yallapp never answered yet: open, with the admin notice, until it does.
	if ( 'pending' === $s ) {
		return 'pending';
	}
	// One code, one website: activated for another address (a copy of this site), closed here.
	if ( 'none' !== $s && ! empty( $st['site_url'] ) && ! yalla_theme_lic_same_site( (string) $st['site_url'], (string) $site_url ) ) {
		return 'invalid';
	}
	if ( 'active' === $s ) {
		// An answer that doesn't include the theme is Yallapp saying so.
		if ( ! in_array( YALLA_THEME_LIC_PRODUCT, (array) ( isset( $st['products'] ) ? $st['products'] : array() ), true ) ) {
			return 'invalid';
		}
		// Yallapp away: the last good answer holds, for as long as it takes.
		return empty( $st['unreachable_since'] ) ? 'active' : 'grace';
	}
	return in_array( $s, array( 'expired', 'suspended', 'invalid' ), true ) ? $s : 'none';
}

/**
 * The theme's licence state.
 *
 * @return string active | grace | pending | expired | suspended | invalid | none
 */
function yalla_theme_lic_state() {
	if ( yalla_theme_lic_dev() ) {
		return 'active';
	}
	if ( yalla_theme_lic_shared() ) {
		$p = yalla_theme_lic_plugin();
		$s = $p->state();
		if ( in_array( $s, array( 'active', 'grace' ), true ) ) {
			return $p->owns( YALLA_THEME_LIC_PRODUCT ) ? $s : 'invalid';
		}
		return $s;
	}
	return yalla_theme_lic_state_of( yalla_theme_lic_status(), '' !== yalla_theme_lic_own_key(), yalla_theme_site_home() );
}

/** Whether the theme is licensed right now (updates, templates, no notice). */
function yalla_theme_licensed() {
	return in_array( yalla_theme_lic_state(), array( 'active', 'grace' ), true );
}

/**
 * Whether visitors may see the site: everything except "not activated" and
 * Yallapp's explicit "this code is not for this site". A licence that ended,
 * or a code Yallapp hasn't answered for yet, keeps the site running.
 *
 * @return bool
 */
function yalla_theme_lic_site_open() {
	return ! in_array( yalla_theme_lic_state(), array( 'none', 'invalid' ), true );
}

/**
 * A call to Yallapp.
 *
 * @param string     $method GET or POST.
 * @param string     $path   Path under the API.
 * @param array|null $body   JSON body.
 * @return array|WP_Error Decoded answer.
 */
function yalla_theme_lic_call( $method, $path, $body = null ) {
	$r = wp_remote_request(
		yalla_theme_lic_api() . $path,
		array(
			'method'  => $method,
			'timeout' => 15,
			'headers' => array(
				'Accept'       => 'application/json',
				'Content-Type' => 'application/json',
			),
			'body'    => null === $body ? null : wp_json_encode( $body ),
		)
	);
	if ( is_wp_error( $r ) ) {
		return new WP_Error( 'platform_unreachable', __( 'Could not reach yallapp.com.tr. Try again in a few minutes.', 'yalla' ) );
	}
	$code = (int) wp_remote_retrieve_response_code( $r );
	$data = json_decode( (string) wp_remote_retrieve_body( $r ), true );
	if ( $code >= 200 && $code < 300 ) {
		return is_array( $data ) ? $data : array();
	}
	if ( $code >= 500 ) {
		return new WP_Error( 'platform_unreachable', __( 'Yallapp is not answering right now. Try again in a few minutes.', 'yalla' ) );
	}
	if ( 429 === $code ) {
		// A code can be released 3 times in 30 days; a release after that is refused (never retried here).
		return new WP_Error( 'release_limit', __( 'This code was already released 3 times in the last 30 days, so Yallapp can’t release it again yet. It stays active on this site. After the wait, release it from your Yallapp dashboard.', 'yalla' ) );
	}
	$err      = yalla_theme_lic_error_code( $data );
	$messages = array(
		'license_not_found'    => __( 'This code was not found. Copy it again from your Yallapp dashboard.', 'yalla' ),
		'license_in_use'       => __( 'This code is active on another website. Release it there, or move it from your Yallapp dashboard.', 'yalla' ),
		'license_not_for_site' => __( 'This code is not valid for the Yalla theme on this site. Check it in your Yallapp dashboard, or get the theme below.', 'yalla' ),
		'platform_error'       => __( 'Yallapp could not check this code. Try again, or contact Yallapp support.', 'yalla' ),
	);
	return new WP_Error( $err, isset( $messages[ $err ] ) ? $messages[ $err ] : $messages['platform_error'] );
}

/**
 * The error a refusal names. Only Yallapp's own answer names one: a bare 404
 * or any page without a "code" (a proxy or CDN error page, a wrong API
 * address) says nothing about the code, so it counts as Yallapp being away.
 *
 * @param mixed $data Decoded body.
 * @return string
 */
function yalla_theme_lic_error_code( $data ) {
	return is_array( $data ) && ! empty( $data['code'] ) && is_string( $data['code'] ) ? sanitize_key( $data['code'] ) : 'platform_error';
}

/**
 * The body every licence call sends.
 *
 * @param string $key      Code.
 * @param string $site_url Site address (default: this site).
 * @return array
 */
function yalla_theme_lic_body( $key, $site_url = '' ) {
	return array(
		'license_key'    => $key,
		'site_url'       => '' !== $site_url ? $site_url : yalla_theme_site_home(),
		'product'        => YALLA_THEME_LIC_PRODUCT,
		'version'        => YALLA_THEME_VERSION,
		// Yallapp's licence API reads the installed version from plugin_version, as for Yalla LMS.
		'plugin_version' => YALLA_THEME_VERSION,
		'wp_version'     => get_bloginfo( 'version' ),
	);
}

/**
 * Stores what Yallapp answered.
 *
 * @param array $r Answer.
 * @return array Status.
 */
function yalla_theme_lic_save( array $r ) {
	$st = array(
		'status'     => isset( $r['status'] ) && in_array( $r['status'], array( 'active', 'expired', 'suspended', 'invalid' ), true ) ? $r['status'] : 'invalid',
		'source'     => isset( $r['source'] ) && in_array( $r['source'], array( 'plan', 'addon', 'purchase' ), true ) ? $r['source'] : null,
		'products'   => array_values( array_intersect( array( 'yalla_lms', 'yalla_theme', 'yalla_exams' ), array_map( 'strval', (array) ( isset( $r['products'] ) ? $r['products'] : array() ) ) ) ),
		'expires_at' => isset( $r['expires_at'] ) ? sanitize_text_field( (string) $r['expires_at'] ) : null,
		'checked_at' => time(),
		'message'    => null,
		'site_url'   => yalla_theme_site_home(),
	);
	update_option( YALLA_THEME_LIC_STATUS, $st, false );
	delete_transient( YALLA_THEME_LIC_RELEASE );
	return $st;
}

/**
 * Activates the theme with a code.
 *
 * @param string $key Pasted code.
 * @return array|WP_Error Status.
 */
function yalla_theme_lic_activate( $key ) {
	$key = yalla_theme_lic_normalize( $key );
	if ( '' === $key ) {
		return new WP_Error( 'invalid_request', __( 'Enter the code exactly as it appears in Yallapp: YLMS-XXXX-XXXX-XXXX.', 'yalla' ) );
	}
	$r = yalla_theme_lic_call( 'POST', '/licenses/activate', yalla_theme_lic_body( $key ) );
	switch ( yalla_theme_lic_classify( $r ) ) {
		case 'ok':
			update_option( YALLA_THEME_LIC_KEY, $key, false );
			return yalla_theme_lic_save( $r );
		case 'explicit':
			return $r;
	}
	// Yallapp couldn't be reached: keep the code and try again on the next check. The site stays open.
	if ( yalla_theme_lic_own_key() !== $key || ! in_array( yalla_theme_lic_state(), array( 'active', 'grace' ), true ) ) {
		update_option( YALLA_THEME_LIC_KEY, $key, false );
		update_option(
			YALLA_THEME_LIC_STATUS,
			array(
				'status'            => 'pending',
				'checked_at'        => time(),
				'unreachable_since' => time(),
				'site_url'          => yalla_theme_site_home(),
			),
			false
		);
	}
	return new WP_Error( 'platform_unreachable', __( 'Yallapp could not be reached. The code is saved and will be checked again automatically; the site stays open meanwhile.', 'yalla' ) );
}

/**
 * Checks the theme's own code (twice a day, and on "Check now").
 *
 * @return array|WP_Error Status.
 */
function yalla_theme_lic_check() {
	$key = yalla_theme_lic_own_key();
	if ( '' === $key ) {
		return yalla_theme_lic_status();
	}
	$st = yalla_theme_lic_status();
	// A code saved while Yallapp was away is activated, not just checked.
	$r = yalla_theme_lic_call( 'POST', 'pending' === $st['status'] ? '/licenses/activate' : '/licenses/check', yalla_theme_lic_body( $key ) );
	switch ( yalla_theme_lic_classify( $r ) ) {
		case 'ok':
			return yalla_theme_lic_save( $r );
		case 'explicit':
			// Yallapp says no: unknown code, not for this site or product, or bound to another site.
			$st['status']  = 'invalid';
			$st['message'] = $r->get_error_message();
			unset( $st['unreachable_since'] );
			update_option( YALLA_THEME_LIC_STATUS, $st, false );
			return $r;
	}
	// Away, or an answer that says nothing: the last known state stays as it is.
	if ( empty( $st['unreachable_since'] ) ) {
		$st['unreachable_since'] = time();
		update_option( YALLA_THEME_LIC_STATUS, $st, false );
	}
	return is_wp_error( $r ) ? $r : new WP_Error( 'platform_unreachable', __( 'Yallapp is not answering right now. Try again in a few minutes.', 'yalla' ) );
}

/**
 * Releases this site on Yallapp. Kept while Yalla LMS uses the same code
 * here (Yalla LMS releases it when it is deactivated itself).
 *
 * @param bool $forget Also forget the code here (only once Yallapp released it).
 * @return true|WP_Error
 */
function yalla_theme_lic_release( $forget ) {
	$key = yalla_theme_lic_own_key();
	if ( '' !== $key && ! ( yalla_theme_lic_plugin() && yalla_theme_lic_plugin()->key() === $key ) ) {
		$r = yalla_theme_lic_call( 'POST', '/licenses/deactivate', yalla_theme_lic_body( $key ) );
		// Not released (the 30-day limit, or Yallapp away): the code stays here and the site keeps working.
		if ( is_wp_error( $r ) && ! in_array( $r->get_error_code(), array( 'license_not_found', 'license_not_for_site' ), true ) ) {
			return 'release_limit' === $r->get_error_code() ? $r : new WP_Error( $r->get_error_code(), __( 'Yallapp could not release the code right now, so it stays active on this site. Try again in a few minutes.', 'yalla' ) );
		}
	}
	if ( $forget ) {
		delete_option( YALLA_THEME_LIC_KEY );
		delete_option( YALLA_THEME_LIC_STATUS );
		delete_transient( YALLA_THEME_LIC_RELEASE );
	}
	return true;
}

/* ------------------------------------------------------------------ hooks */

add_action( YALLA_THEME_LIC_CRON, 'yalla_theme_lic_check' );

add_action(
	'init',
	function () {
		if ( ! wp_next_scheduled( YALLA_THEME_LIC_CRON ) ) {
			wp_schedule_event( time() + HOUR_IN_SECONDS, 'twicedaily', YALLA_THEME_LIC_CRON );
		}
	}
);

// Switched to another theme: stop checking and release the site (unless Yalla LMS still uses the code here).
add_action(
	'switch_theme',
	function () {
		wp_clear_scheduled_hook( YALLA_THEME_LIC_CRON );
		yalla_theme_lic_release( false );
		update_option( 'yalla_theme_license_rebind', 1, false );
	}
);

// Switched back: bind the site again with the code kept here.
add_action(
	'after_switch_theme',
	function () {
		if ( get_option( 'yalla_theme_license_rebind' ) && '' !== yalla_theme_lic_own_key() ) {
			delete_option( 'yalla_theme_license_rebind' );
			$r = yalla_theme_lic_call( 'POST', '/licenses/activate', yalla_theme_lic_body( yalla_theme_lic_own_key() ) );
			if ( ! is_wp_error( $r ) ) {
				yalla_theme_lic_save( $r );
			}
		}
	}
);

// Visitors: "Coming soon" until the theme is activated for this site.
add_action(
	'template_redirect',
	function () {
		if ( yalla_theme_lic_site_open() || current_user_can( 'edit_theme_options' ) || wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || is_robots() ) {
			return;
		}
		status_header( 503 );
		header( 'Retry-After: 3600' );
		nocache_headers();
		yalla_theme_lic_coming_soon();
		exit;
	},
	0
);

/** The "Coming soon" page (no theme styles: the theme isn't activated). */
function yalla_theme_lic_coming_soon() {
	$name = get_bloginfo( 'name' );
	$dir  = is_rtl() ? 'rtl' : 'ltr';
	?>
<!doctype html>
<html <?php language_attributes(); ?>>
<head><meta charset="<?php bloginfo( 'charset' ); ?>"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title><?php echo esc_html( $name ); ?></title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b0c;color:#f4f4f5;font:16px/1.6 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;padding:24px}main{max-width:460px;text-align:center}h1{font-size:30px;line-height:1.2;margin:0 0 10px;letter-spacing:-.02em}p{margin:0;color:#a1a1aa}</style>
</head>
<body dir="<?php echo esc_attr( $dir ); ?>"><main><h1><?php echo esc_html( $name ); ?></h1><p><?php esc_html_e( 'Coming soon. We are getting everything ready.', 'yalla' ); ?></p></main></body>
</html>
	<?php
}

// Administrators: a notice until the theme is licensed.
add_action(
	'admin_notices',
	function () {
		if ( ! current_user_can( 'manage_options' ) || yalla_theme_licensed() ) {
			return;
		}
		$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		if ( $screen && 'appearance_page_' . YALLA_THEME_LIC_PAGE === $screen->id ) {
			return;
		}
		$state = yalla_theme_lic_state();
		$text  = 'pending' === $state ? __( 'Your Yalla theme code is saved, but Yallapp could not be reached to confirm it yet. It is checked again automatically; the site stays open.', 'yalla' ) : ( in_array( $state, array( 'expired', 'suspended' ), true )
			? __( 'Your Yalla theme licence has ended. The site keeps working, but updates and the template gallery are paused until you renew on Yallapp.', 'yalla' )
			: __( 'Activate the Yalla theme with your Yallapp code. Until then, visitors see a “Coming soon” page.', 'yalla' ) );
		echo '<div class="notice notice-warning"><p>' . esc_html( $text ) . ' <a href="' . esc_url( admin_url( 'themes.php?page=' . YALLA_THEME_LIC_PAGE ) ) . '">' . esc_html__( 'Open the theme licence', 'yalla' ) . '</a></p></div>';
	}
);

/* ---------------------------------------------------------------- updates */

/**
 * The latest theme release from Yallapp (12-hour cache), only for a licensed theme.
 *
 * @return array|null
 */
function yalla_theme_lic_release_info() {
	$key = yalla_theme_lic_key();
	if ( '' === $key || ! yalla_theme_licensed() ) {
		return null;
	}
	$hit = get_transient( YALLA_THEME_LIC_RELEASE );
	if ( is_array( $hit ) ) {
		return $hit ? $hit : null;
	}
	$r    = wp_remote_get(
		yalla_theme_lic_api() . '/theme/' . ( defined( 'YALLA_THEME_RELEASE_SLUG' ) ? YALLA_THEME_RELEASE_SLUG : 'yalla' ) . '/info?' . http_build_query(
			array(
				'license_key' => $key,
				'site_url'    => yalla_theme_site_home(),
				'version'     => YALLA_THEME_VERSION,
			)
		),
		array(
			'timeout' => 15,
			'headers' => array( 'Accept' => 'application/json' ),
		)
	);
	$data = null;
	if ( ! is_wp_error( $r ) && 200 === (int) wp_remote_retrieve_response_code( $r ) ) {
		$data = json_decode( (string) wp_remote_retrieve_body( $r ), true );
	}
	$ok = is_array( $data ) && ! empty( $data['version'] ) && preg_match( '/^\d+\.\d+\.\d+$/', (string) $data['version'] ) && ! empty( $data['download_url'] ) && 0 === strpos( (string) $data['download_url'], 'https://' );
	set_transient( YALLA_THEME_LIC_RELEASE, $ok ? $data : array(), is_wp_error( $r ) ? HOUR_IN_SECONDS : 12 * HOUR_IN_SECONDS );
	return $ok ? $data : null;
}

add_filter(
	'pre_set_site_transient_update_themes',
	function ( $transient ) {
		if ( ! is_object( $transient ) || empty( $transient->checked ) ) {
			return $transient;
		}
		$rel = yalla_theme_lic_release_info();
		if ( $rel && version_compare( (string) $rel['version'], YALLA_THEME_VERSION, '>' ) ) {
			$slug = get_template();
			if ( ! isset( $transient->response ) || ! is_array( $transient->response ) ) {
				$transient->response = array();
			}
			$transient->response[ $slug ] = array(
				'theme'        => $slug,
				'new_version'  => (string) $rel['version'],
				'url'          => yalla_theme_lic_site(),
				'package'      => (string) $rel['download_url'],
				'requires'     => isset( $rel['requires'] ) ? (string) $rel['requires'] : '',
				'requires_php' => isset( $rel['requires_php'] ) ? (string) $rel['requires_php'] : '',
			);
		}
		return $transient;
	}
);

/* ---------------------------------------------------------------- the screen */

add_action(
	'admin_menu',
	function () {
		add_theme_page( __( 'Yalla theme licence', 'yalla' ), __( 'Theme licence', 'yalla' ), 'manage_options', YALLA_THEME_LIC_PAGE, 'yalla_theme_lic_screen' );
	}
);

add_action(
	'admin_enqueue_scripts',
	function ( $hook ) {
		if ( 'appearance_page_' . YALLA_THEME_LIC_PAGE === $hook ) {
			wp_enqueue_style( 'yalla-license', YALLA_THEME_URI . 'assets/css/license.css', array(), YALLA_THEME_VERSION );
			// Asks before releasing the code (text from the button's data-ylic-ask).
			wp_register_script( 'yalla-license', false, array(), YALLA_THEME_VERSION, true );
			wp_enqueue_script( 'yalla-license' );
			wp_add_inline_script( 'yalla-license', 'document.addEventListener("click",function(e){var b=e.target.closest("[data-ylic-ask]");if(b&&!window.confirm(b.getAttribute("data-ylic-ask"))){e.preventDefault();}});' );
		}
	}
);

foreach ( array( 'activate', 'check', 'release' ) as $yalla_theme_lic_action ) {
	add_action( 'admin_post_yalla_theme_license_' . $yalla_theme_lic_action, 'yalla_theme_lic_handle' );
}
unset( $yalla_theme_lic_action );

/** Activate, check now, release (administrators, with a nonce). */
function yalla_theme_lic_handle() {
	$action = isset( $_POST['action'] ) ? sanitize_key( wp_unslash( $_POST['action'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification -- checked below.
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'Only administrators can do this.', 'yalla' ), 403 );
	}
	check_admin_referer( $action );
	$flash = array( 'success', '' );
	switch ( $action ) {
		case 'yalla_theme_license_activate':
			$code = isset( $_POST['code'] ) ? sanitize_text_field( wp_unslash( $_POST['code'] ) ) : '';
			$r    = yalla_theme_lic_activate( $code );
			if ( is_wp_error( $r ) ) {
				$flash = array( 'error', $r->get_error_message() );
				if ( 'license_not_for_site' === $r->get_error_code() ) {
					set_transient( 'yalla_theme_offer_key_' . get_current_user_id(), yalla_theme_lic_normalize( $code ), HOUR_IN_SECONDS );
				}
			} else {
				$flash = yalla_theme_licensed() ? array( 'success', __( 'The Yalla theme is active on this site.', 'yalla' ) ) : array( 'error', __( 'This code does not include the Yalla theme for this site. Get the theme below, or from your Yallapp dashboard.', 'yalla' ) );
			}
			break;
		case 'yalla_theme_license_check':
			$r     = yalla_theme_lic_shared() ? yalla_theme_lic_plugin()->check() : yalla_theme_lic_check();
			$flash = is_wp_error( $r ) ? array( 'error', $r->get_error_message() ) : array( 'success', __( 'Checked with Yallapp.', 'yalla' ) );
			break;
		case 'yalla_theme_license_release':
			$r     = yalla_theme_lic_release( true );
			$flash = is_wp_error( $r ) ? array( 'error', $r->get_error_message() ) : array( 'success', __( 'The code was released from this site.', 'yalla' ) );
			break;
	}
	yalla_theme_lic_forget_offer();
	set_transient( 'yalla_theme_lic_flash_' . get_current_user_id(), $flash, 60 );
	wp_safe_redirect( admin_url( 'themes.php?page=' . YALLA_THEME_LIC_PAGE ) );
	exit;
}

/**
 * Prices from Yallapp for this code ('' for list prices), cached for 6 hours.
 * Shown as Yallapp sends them: nothing is calculated here.
 *
 * @param string $key Code.
 * @return array|null
 */
function yalla_theme_lic_offer( $key ) {
	if ( class_exists( '\YallaLMS\License\Offer' ) ) {
		return \YallaLMS\License\Offer::get( $key );
	}
	$cache = 'yalla_theme_offer_' . md5( $key . '|' . yalla_theme_site_home() );
	$hit   = get_transient( $cache );
	if ( is_array( $hit ) ) {
		return $hit ? $hit : null;
	}
	$r     = wp_remote_get(
		yalla_theme_lic_api() . '/plugin/yalla-lms/offer' . ( '' !== $key ? '?' . http_build_query( array( 'license_key' => $key ) ) : '' ),
		array(
			'timeout' => 10,
			'headers' => array( 'Accept' => 'application/json' ),
		)
	);
	$data  = null;
	$items = array();
	if ( ! is_wp_error( $r ) && 200 === (int) wp_remote_retrieve_response_code( $r ) ) {
		$data = json_decode( (string) wp_remote_retrieve_body( $r ), true );
	}
	$money = function ( $m ) {
		return is_array( $m ) && isset( $m['amount'], $m['currency'] ) && preg_match( '/^\d{1,7}(\.\d{1,2})?$/', (string) $m['amount'] ) && preg_match( '/^[A-Z]{3}$/', strtoupper( (string) $m['currency'] ) )
			? array(
				'amount'   => (string) $m['amount'],
				'currency' => strtoupper( (string) $m['currency'] ),
			)
			: null;
	};
	$host  = (string) wp_parse_url( yalla_theme_lic_site(), PHP_URL_HOST );
	foreach ( is_array( $data ) && isset( $data['items'] ) && is_array( $data['items'] ) ? $data['items'] : array() as $it ) {
		if ( ! is_array( $it ) || ! isset( $it['product'] ) || ! in_array( $it['product'], array( 'bundle', 'yalla_lms', 'yalla_theme', 'yalla_exams' ), true ) ) {
			continue;
		}
		$price = $money( $it['price'] ?? null );
		$final = $money( $it['final'] ?? null );
		if ( ! $price || ! $final ) {
			continue;
		}
		$pct                     = isset( $it['discount']['percent'] ) && is_numeric( $it['discount']['percent'] ) ? (float) $it['discount']['percent'] : 0;
		$buy                     = isset( $it['buy_url'] ) ? esc_url_raw( (string) $it['buy_url'], array( 'https' ) ) : '';
		$bh                      = (string) wp_parse_url( $buy, PHP_URL_HOST );
		$price['billing']        = isset( $it['price']['billing'] ) && in_array( $it['price']['billing'], array( 'year', 'month', 'once' ), true ) ? $it['price']['billing'] : 'year';
		$items[ $it['product'] ] = array(
			'product'  => $it['product'],
			'owned'    => ! empty( $it['owned'] ),
			'included' => ! empty( $it['included'] ),
			'price'    => $price,
			'discount' => $pct > 0 && $pct < 100 ? array( 'percent' => round( $pct, 2 ) ) : null,
			'final'    => $final,
			'buy_url'  => '' !== $bh && ( $bh === $host || substr( $bh, -strlen( '.' . $host ) ) === '.' . $host ) ? $buy : '',
		);
	}
	$out = array();
	foreach ( array( 'bundle', 'yalla_theme', 'yalla_lms' ) as $p ) {
		if ( isset( $items[ $p ] ) ) {
			$out[] = $items[ $p ];
		}
	}
	$offer = $out ? array( 'items' => $out ) : null;
	set_transient( $cache, $offer ? $offer : array(), $offer ? 6 * HOUR_IN_SECONDS : HOUR_IN_SECONDS );
	return $offer;
}

/** Forgets cached prices (after an activation or a check). */
function yalla_theme_lic_forget_offer() {
	global $wpdb;
	// phpcs:ignore WordPress.DB -- this file's cache rows only.
	$wpdb->query( $wpdb->prepare( "DELETE FROM {$wpdb->options} WHERE option_name LIKE %s OR option_name LIKE %s", $wpdb->esc_like( '_transient_yalla_theme_offer_' ) . '%', $wpdb->esc_like( '_transient_timeout_yalla_theme_offer_' ) . '%' ) );
	if ( class_exists( '\YallaLMS\License\Offer' ) ) {
		\YallaLMS\License\Offer::forget();
	}
}

/**
 * A price as shown, Western digits: "400 USD", "359.10 USD".
 *
 * @param array $m { amount, currency }.
 * @return string
 */
function yalla_theme_lic_money( array $m ) {
	$a = preg_match( '/^(\d+)\.00?$/', (string) $m['amount'], $x ) ? $x[1] : (string) $m['amount'];
	return $a . ' ' . $m['currency'];
}

/** Appearance › Theme licence. */
function yalla_theme_lic_screen() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$flash = get_transient( 'yalla_theme_lic_flash_' . get_current_user_id() );
	delete_transient( 'yalla_theme_lic_flash_' . get_current_user_id() );
	$state   = yalla_theme_lic_state();
	$shared  = yalla_theme_lic_shared();
	$st      = $shared ? yalla_theme_lic_plugin()->status() : yalla_theme_lic_status();
	$labels  = array(
		'active'    => array( 'ok', __( 'Active', 'yalla' ) ),
		'grace'     => array( 'ok', __( 'Active — can’t reach Yallapp, retrying', 'yalla' ) ),
		'expired'   => array( 'warn', __( 'Licence ended', 'yalla' ) ),
		'suspended' => array( 'warn', __( 'Account paused', 'yalla' ) ),
		'invalid'   => array( 'bad', __( 'This code does not include the theme', 'yalla' ) ),
		'pending'   => array( 'warn', __( 'Saved — waiting for Yallapp to confirm', 'yalla' ) ),
		'none'      => array( 'bad', __( 'Not activated', 'yalla' ) ),
	);
	$sources = array(
		'plan'     => __( 'Included in your Yallapp plan', 'yalla' ),
		'addon'    => __( 'Bought as an add-on', 'yalla' ),
		'purchase' => __( 'Bought on Yallapp', 'yalla' ),
	);
	$names   = array(
		'yalla_lms'   => __( 'Yalla LMS', 'yalla' ),
		'yalla_theme' => __( 'Yalla theme', 'yalla' ),
		'yalla_exams' => __( 'Yalla Exams', 'yalla' ),
	);
	$lab     = isset( $labels[ $state ] ) ? $labels[ $state ] : $labels['none'];
	$key     = yalla_theme_lic_key();
	$offer   = yalla_theme_lic_offer( '' !== $key ? $key : (string) get_transient( 'yalla_theme_offer_key_' . get_current_user_id() ) );
	?>
<div class="wrap ylic" dir="<?php echo is_rtl() ? 'rtl' : 'ltr'; ?>">
	<h1><?php esc_html_e( 'Yalla theme licence', 'yalla' ); ?></h1>
	<p class="ylic-lead"><?php esc_html_e( 'The Yalla theme comes from Yallapp: with some app plans, with Yalla LMS, or on its own, with no app needed. It runs with the activation code from yallapp.com.tr › Your account › Downloads and codes.', 'yalla' ); ?></p>
	<?php if ( is_array( $flash ) && '' !== $flash[1] ) : ?>
	<div class="notice notice-<?php echo 'error' === $flash[0] ? 'error' : 'success'; ?>"><p><?php echo esc_html( $flash[1] ); ?></p></div>
	<?php endif; ?>

	<div class="ylic-card">
		<div class="ylic-row">
			<span class="ylic-tag is-<?php echo esc_attr( $lab[0] ); ?>"><?php echo esc_html( $lab[1] ); ?></span>
			<span class="ylic-host"><?php echo esc_html( (string) wp_parse_url( home_url(), PHP_URL_HOST ) ); ?></span>
		</div>
		<dl class="ylic-dl">
			<?php if ( $shared ) : ?>
				<?php if ( 'yalla_exams' === yalla_theme_lic_plugin_from() ) : ?>
			<dt><?php esc_html_e( 'Code', 'yalla' ); ?></dt><dd><?php esc_html_e( 'The Yalla Exams code on this site', 'yalla' ); ?>
					<?php if ( class_exists( '\\YallaExams\\Core\\Admin' ) ) : ?>
				· <a href="<?php echo esc_url( \YallaExams\Core\Admin::url( 'exams-license' ) ); ?>"><?php esc_html_e( 'Yalla Exams licence', 'yalla' ); ?></a>
					<?php endif; ?>
			</dd>
			<?php else : ?>
			<dt><?php esc_html_e( 'Code', 'yalla' ); ?></dt><dd><?php esc_html_e( 'The Yalla LMS code on this site', 'yalla' ); ?> · <a href="<?php echo esc_url( admin_url( 'admin.php?page=yalla&view=settings&tab=license' ) ); ?>"><?php esc_html_e( 'Yalla LMS licence', 'yalla' ); ?></a></dd>
			<?php endif; ?>
			<?php elseif ( '' !== $key ) : ?>
			<dt><?php esc_html_e( 'Code', 'yalla' ); ?></dt><dd dir="ltr"><?php echo esc_html( ( preg_match( '/^[A-Z]{4}-/', $key ) ? substr( $key, 0, 5 ) : 'YLMS-' ) . '••••-••••-' . substr( $key, -4 ) ); ?></dd>
			<?php endif; ?>
			<?php if ( ! empty( $st['source'] ) && isset( $sources[ $st['source'] ] ) ) : ?>
			<dt><?php esc_html_e( 'How you have it', 'yalla' ); ?></dt><dd><?php echo esc_html( $sources[ $st['source'] ] ); ?></dd>
			<?php endif; ?>
			<?php if ( array_filter( (array) $st['products'] ) ) : ?>
			<dt><?php esc_html_e( 'This code includes', 'yalla' ); ?></dt><dd><?php echo esc_html( implode( ' · ', array_map( fn( $p ) => $names[ $p ], array_intersect( array_keys( $names ), (array) $st['products'] ) ) ) ); ?></dd>
			<?php endif; ?>
			<?php if ( ! empty( $st['expires_at'] ) && strtotime( (string) $st['expires_at'] ) ) : ?>
			<dt><?php esc_html_e( 'Renews', 'yalla' ); ?></dt><dd><?php echo esc_html( wp_date( 'j M Y', strtotime( (string) $st['expires_at'] ) ) ); ?></dd>
			<?php endif; ?>
			<?php if ( ! empty( $st['checked_at'] ) ) : ?>
			<dt><?php esc_html_e( 'Last checked', 'yalla' ); ?></dt><dd>
				<?php
				/* translators: %s: time span */
				echo esc_html( sprintf( __( '%s ago', 'yalla' ), human_time_diff( (int) $st['checked_at'] ) ) );
				?>
			</dd>
			<?php endif; ?>
		</dl>
		<?php if ( $shared || '' !== $key ) : ?>
		<div class="ylic-acts">
			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>"><input type="hidden" name="action" value="yalla_theme_license_check"><?php wp_nonce_field( 'yalla_theme_license_check' ); ?><button class="button"><?php esc_html_e( 'Check now', 'yalla' ); ?></button></form>
			<?php if ( ! $shared ) : ?>
			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>"><input type="hidden" name="action" value="yalla_theme_license_release"><?php wp_nonce_field( 'yalla_theme_license_release' ); ?><button class="button ylic-quiet" data-ylic-ask="<?php esc_attr_e( 'Release the code from this site? Visitors see “Coming soon” until the theme is activated again.', 'yalla' ); ?>"><?php esc_html_e( 'Release from this site', 'yalla' ); ?></button></form>
			<?php endif; ?>
		</div>
		<?php endif; ?>

		<?php if ( ! yalla_theme_licensed() || ! $shared ) : ?>
		<form class="ylic-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="yalla_theme_license_activate"><?php wp_nonce_field( 'yalla_theme_license_activate' ); ?>
			<label for="ylic-code"><?php echo '' !== yalla_theme_lic_own_key() ? esc_html__( 'Use another code', 'yalla' ) : esc_html__( 'Activation code', 'yalla' ); ?></label>
			<div class="ylic-in"><input id="ylic-code" name="code" class="regular-text" dir="ltr" required autocomplete="off" spellcheck="false" placeholder="YLMS-____-____-____" pattern="\s*[Yy][Ll][Mm][Ss][\s\-]*[A-Za-z0-9]{4}[\s\-]*[A-Za-z0-9]{4}[\s\-]*[A-Za-z0-9]{4}\s*"><button class="button button-primary"><?php esc_html_e( 'Activate', 'yalla' ); ?></button></div>
			<p class="description"><?php esc_html_e( 'Find it in your Yallapp dashboard under License. If you bought Yalla LMS and the theme together, it is the same code.', 'yalla' ); ?></p>
		</form>
		<?php endif; ?>
	</div>

	<?php if ( $offer ) : ?>
	<div class="ylic-offer">
		<h2><?php esc_html_e( 'Get it from Yallapp', 'yalla' ); ?></h2>
		<p class="description"><?php esc_html_e( 'Prices come from Yallapp: some app plans include these, some give a discount.', 'yalla' ); ?></p>
		<div class="ylic-grid">
		<?php
		$pnames = array(
			'bundle'      => array( __( 'Yalla theme and Yalla LMS', 'yalla' ), __( 'The full academy: the theme with courses, exams, protection and payments.', 'yalla' ) ),
			'yalla_theme' => array( __( 'Yalla theme', 'yalla' ), __( 'The Noir and Academy looks with the ready-made academy templates.', 'yalla' ) ),
			'yalla_lms'   => array( __( 'Yalla LMS', 'yalla' ), __( 'Courses, exams, content protection, sign-in and payments.', 'yalla' ) ),
			'yalla_exams' => array( __( 'Yalla Exams', 'yalla' ), __( 'Advanced exams and quizzes, on their own or inside your courses.', 'yalla' ) ),
		);
		$per    = array(
			'year'  => __( 'a year', 'yalla' ),
			'month' => __( 'a month', 'yalla' ),
			'once'  => __( 'once', 'yalla' ),
		);
		foreach ( $offer['items'] as $it ) :
			$pn = $pnames[ $it['product'] ];
			?>
			<div class="ylic-item<?php echo 'bundle' === $it['product'] ? ' is-best' : ''; ?>">
				<b><?php echo esc_html( $pn[0] ); ?></b>
				<p><?php echo esc_html( $pn[1] ); ?></p>
				<?php if ( $it['included'] ) : ?>
				<span class="ylic-tag is-ok"><?php esc_html_e( 'Included in your plan', 'yalla' ); ?></span>
				<?php elseif ( $it['owned'] ) : ?>
				<span class="ylic-tag is-ok"><?php esc_html_e( 'You have it', 'yalla' ); ?></span>
				<?php else : ?>
				<div class="ylic-price"><?php echo $it['discount'] ? '<s><bdi>' . esc_html( yalla_theme_lic_money( $it['price'] ) ) . '</bdi></s> ' : ''; ?><strong><bdi><?php echo esc_html( yalla_theme_lic_money( $it['final'] ) ); ?></bdi></strong> <span><?php echo esc_html( $per[ $it['price']['billing'] ] ); ?></span></div>
					<?php if ( $it['discount'] ) : ?>
				<div class="ylic-off">
						<?php
						/* translators: %s: percent */
						echo esc_html( sprintf( __( '%s%% off with your Yallapp plan', 'yalla' ), rtrim( rtrim( number_format( $it['discount']['percent'], 2, '.', '' ), '0' ), '.' ) ) );
						?>
				</div>
					<?php endif; ?>
					<?php if ( '' !== $it['buy_url'] ) : ?>
				<a class="button<?php echo 'bundle' === $it['product'] ? ' button-primary' : ''; ?>" href="<?php echo esc_url( $it['buy_url'] ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'Buy on Yallapp', 'yalla' ); ?></a>
					<?php endif; ?>
				<?php endif; ?>
			</div>
		<?php endforeach; ?>
		</div>
	</div>
	<?php endif; ?>
</div>
	<?php
}
