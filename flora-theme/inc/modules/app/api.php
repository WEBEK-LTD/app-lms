<?php
/**
 * The app's settings and public functions.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Stores the app can be in, in display order: key => brand name.
 *
 * @return array<string,string>
 */
function yf_app_stores() {
	return array(
		'ios'        => 'App Store',
		'android'    => 'Google Play',
		'appgallery' => 'AppGallery',
	);
}

/**
 * Defaults.
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_app_defaults( $d ) {
	$d['app.name']           = '';
	$d['app.icon']           = 0;
	$d['app.ios_url']        = '';
	$d['app.ios_id']         = '';
	$d['app.android_url']    = '';
	$d['app.appgallery_url'] = '';
	$d['app.perks']          = array();
	$d['app.shots']          = '';
	$d['app.rating_text']    = '';
	$d['app.downloads_text'] = '';
	$d['app.banner']         = false;
	foreach ( array_keys( yf_app_stores() ) as $store ) {
		$d[ 'app.badge_' . $store ] = 0;
	}
	return $d;
}
add_filter( 'yf_defaults', 'yf_app_defaults' );

/**
 * The App Store id (digits only), or ''.
 *
 * @return string
 */
function yf_app_ios_id() {
	$id = preg_replace( '/\D+/', '', (string) yf_opt( 'app.ios_id', '' ) );
	return '' !== $id ? $id : '';
}

/**
 * A store address from the settings when it is a web address, or ''.
 *
 * @param string $key Setting.
 * @return string
 */
function yf_app_clean_link( $key ) {
	$url = trim( (string) yf_opt( $key, '' ) );
	return '' !== $url && in_array( wp_parse_url( $url, PHP_URL_SCHEME ), array( 'http', 'https' ), true ) ? $url : '';
}

/**
 * The store links the shop has set: store => address (only those set).
 *
 * @return array<string,string>
 */
function yf_app_links() {
	$out = array();
	$ios = yf_app_clean_link( 'app.ios_url' );
	if ( '' === $ios && '' !== yf_app_ios_id() ) {
		$ios = 'https://apps.apple.com/app/id' . yf_app_ios_id();
	}
	$all = array(
		'ios'        => $ios,
		'android'    => yf_app_clean_link( 'app.android_url' ),
		'appgallery' => yf_app_clean_link( 'app.appgallery_url' ),
	);
	foreach ( $all as $store => $url ) {
		if ( '' !== $url ) {
			$out[ $store ] = $url;
		}
	}
	/**
	 * The app's store links.
	 *
	 * @param array<string,string> $out store => address.
	 */
	return (array) apply_filters( 'yf_app_links', $out );
}

/**
 * Is the app in at least one store?
 *
 * @return bool
 */
function yf_app_has_store() {
	return (bool) yf_app_links();
}

/**
 * The app's name: the setting, else the site's name.
 *
 * @return string
 */
function yf_app_name() {
	$n = trim( (string) yf_opt( 'app.name', '' ) );
	return '' !== $n ? $n : (string) get_bloginfo( 'name' );
}

/**
 * The /app smart link in a language.
 *
 * @param string|null $lang Language (current when null).
 * @return string
 */
function yf_app_url( $lang = null ) {
	$url = home_url( user_trailingslashit( 'app' ) );
	return function_exists( 'yf_url' ) ? yf_url( $url, $lang ) : $url;
}

/**
 * The store for a browser, from its user agent: ios | android | appgallery | ''.
 *
 * @param string|null $ua User agent (the request's when null).
 * @return string
 */
function yf_app_store_for( $ua = null ) {
	$ua    = null === $ua ? ( isset( $_SERVER['HTTP_USER_AGENT'] ) ? (string) wp_unslash( $_SERVER['HTTP_USER_AGENT'] ) : '' ) : (string) $ua; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- only matched.
	$links = yf_app_links();
	if ( preg_match( '/iPhone|iPad|iPod/i', $ua ) ) {
		return isset( $links['ios'] ) ? 'ios' : '';
	}
	if ( preg_match( '/Android/i', $ua ) ) {
		if ( isset( $links['appgallery'] ) && preg_match( '/HUAWEI|HuaweiBrowser|HMSCore|HarmonyOS|Honor/i', $ua ) ) {
			return 'appgallery';
		}
		if ( isset( $links['android'] ) ) {
			return 'android';
		}
		return isset( $links['appgallery'] ) ? 'appgallery' : '';
	}
	return '';
}

/**
 * Store buttons: the shop's uploaded official badge for the language when
 * there is one, else a plain text button (never a drawn lookalike).
 *
 * @param array $args class (list class).
 * @return string Safe HTML ('' without store links).
 */
function yf_app_store_buttons( array $args = array() ) {
	$links = yf_app_links();
	if ( ! $links ) {
		return '';
	}
	$lines = array(
		'ios'        => __( 'Download on the', 'yalla-flora' ),
		'android'    => __( 'Get it on', 'yalla-flora' ),
		'appgallery' => __( 'Explore it on', 'yalla-flora' ),
	);
	$names = yf_app_stores();
	$out   = '<ul class="' . esc_attr( trim( 'yf-app-stores ' . ( $args['class'] ?? '' ) ) ) . '">';
	foreach ( $links as $store => $url ) {
		if ( ! isset( $names[ $store ] ) ) {
			continue;
		}
		$label = $lines[ $store ] . ' ' . $names[ $store ];
		$badge = (int) yf_opt_t( 'app.badge_' . $store, 0 );
		$img   = $badge ? wp_get_attachment_image( $badge, 'medium', false, array( 'class' => 'yf-app-store__badge', 'alt' => $label, 'loading' => 'lazy' ) ) : '';
		$out  .= '<li><a class="yf-app-store yf-app-store--' . esc_attr( $store ) . ( '' !== $img ? ' has-badge' : ' yf-btn' ) . '" href="' . esc_url( $url ) . '" rel="noopener">';
		$out  .= '' !== $img ? $img : '<small>' . esc_html( $lines[ $store ] ) . '</small> <b>' . esc_html( $names[ $store ] ) . '</b>';
		$out  .= '</a></li>';
	}
	return $out . '</ul>';
}

/**
 * The app's perks in the visitor's language: list of { icon, title, text }.
 *
 * @return array<int,array{icon:string,title:string,text:string}>
 */
function yf_app_perks() {
	$out = array();
	foreach ( (array) yf_opt( 'app.perks', array() ) as $row ) {
		if ( ! is_array( $row ) ) {
			continue;
		}
		$title = yf_pick( is_array( $row['title'] ?? null ) ? $row['title'] : array( 'en' => (string) ( $row['title'] ?? '' ) ) );
		$text  = yf_pick( is_array( $row['text'] ?? null ) ? $row['text'] : array( 'en' => (string) ( $row['text'] ?? '' ) ) );
		if ( '' === trim( $title ) && '' === trim( $text ) ) {
			continue;
		}
		$out[] = array(
			'icon'  => sanitize_key( (string) ( $row['icon'] ?? '' ) ),
			'title' => $title,
			'text'  => $text,
		);
	}
	return $out;
}

/**
 * The phone screenshots: attachment ids.
 *
 * @return int[]
 */
function yf_app_shots() {
	$v = yf_opt( 'app.shots', '' );
	return array_values( array_filter( array_map( 'absint', is_array( $v ) ? $v : explode( ',', (string) $v ) ) ) );
}

/**
 * Front styles of the app pieces (section, page, phone bar).
 */
function yf_app_enqueue() {
	wp_enqueue_style( 'yf-app', YF_URI . 'assets/css/app.css', array( 'yf-base' ), YF_VERSION );
}
