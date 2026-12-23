<?php
/**
 * The app's settings and public functions.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Stores the app can be in, in display order: key => brand name. Huawei's
 * AppGallery is a hidden option: it counts once an administrator switches it
 * on in Flora Admin › App.
 *
 * @param bool $all Also the stores that are switched off.
 * @return array<string,string>
 */
function yf_app_stores( $all = false ) {
	$out = array(
		'ios'     => 'App Store',
		'android' => 'Google Play',
	);
	if ( $all || yf_on( 'app.appgallery' ) ) {
		$out['appgallery'] = 'AppGallery';
	}
	return $out;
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
	$d['app.appgallery']     = false;
	$d['app.appgallery_url'] = '';
	$d['app.soon_ios']       = false;
	$d['app.soon_android']   = false;
	$d['app.home']           = true;
	$d['app.perks']          = array();
	$d['app.shots']          = '';
	$d['app.rating_text']    = '';
	$d['app.downloads_text'] = '';
	$d['app.banner']         = false;
	foreach ( array_keys( yf_app_stores( true ) ) as $store ) {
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
	foreach ( array_intersect_key( $all, yf_app_stores() ) as $store => $url ) {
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
 * The stores the app is coming to: marked "coming soon" in Flora Admin › App
 * and without a link yet (a store with a link is simply open).
 *
 * @return string[] Store keys, in display order.
 */
function yf_app_soon() {
	$links = yf_app_links();
	$out   = array();
	foreach ( array( 'ios', 'android' ) as $store ) {
		if ( ! isset( $links[ $store ] ) && yf_on( 'app.soon_' . $store ) ) {
			$out[] = $store;
		}
	}
	return $out;
}

/**
 * Do visitors see anything about the app: a store link, or a coming store?
 *
 * @return bool
 */
function yf_app_public() {
	return yf_app_has_store() || (bool) yf_app_soon();
}

/**
 * Where the app stands for whoever is looking:
 *   live     at least one store link: buttons, QR code, the /app smart link;
 *   soon     no link yet, but a store marked as coming: the section with its
 *            stores named, nothing to tap;
 *   preview  nothing set: the finished section, for the shop's managers and
 *            the editors only, with a note that says so (yf_app_preview_note());
 *   ''       nothing set, for everyone else: nothing at all.
 *
 * @param bool $edit Drawn in an editor's canvas.
 * @return string
 */
function yf_app_state( $edit = false ) {
	if ( yf_app_has_store() ) {
		return 'live';
	}
	if ( yf_app_soon() ) {
		return 'soon';
	}
	return $edit || current_user_can( 'edit_theme_options' ) ? 'preview' : '';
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
 * Flora Admin › App, for those who can open it.
 *
 * @return string Address, or ''.
 */
function yf_app_settings_url() {
	return current_user_can( 'manage_options' ) && function_exists( 'yf_admin_url' ) ? yf_admin_url( 'app' ) : '';
}

/**
 * Store buttons: the shop's uploaded official badge for the language when
 * there is one, else the template's own button with the store's logo. A
 * coming store shows its logo and name, never a link, and never the
 * "download" badge. In a manager's preview the buttons look finished and
 * lead to the settings.
 *
 * @param array $args class (list class).
 * @return string Safe HTML ('' when nothing is set, outside a preview).
 */
function yf_app_store_buttons( array $args = array() ) {
	$links   = yf_app_links();
	$soon    = yf_app_soon();
	$preview = ! $links && ! $soon;
	if ( $preview && ! current_user_can( 'edit_posts' ) ) {
		return '';
	}
	$lines = array(
		'ios'        => __( 'Download on the', 'yalla-flora' ),
		'android'    => __( 'Get it on', 'yalla-flora' ),
		'appgallery' => __( 'Explore it on', 'yalla-flora' ),
	);
	$later = array(
		/* translators: on a store button, above the store's name: "Coming soon on the / App Store" */
		'ios'     => __( 'Coming soon on the', 'yalla-flora' ),
		/* translators: on a store button, above the store's name: "Coming soon on / Google Play" */
		'android' => __( 'Coming soon on', 'yalla-flora' ),
	);
	$logos = array(
		'ios'        => 'f-apple',
		'android'    => 'f-google-play',
		'appgallery' => 'f-appgallery',
	);
	$out   = '';
	foreach ( yf_app_stores() as $store => $name ) {
		$cls  = 'yf-app-store yf-app-store--' . $store;
		$logo = isset( $logos[ $store ] ) ? yf_icon( $logos[ $store ], 28, 'yf-app-store__i' ) : '';
		if ( isset( $links[ $store ] ) ) {
			$badge = (int) yf_opt_t( 'app.badge_' . $store, 0 );
			$img   = $badge ? wp_get_attachment_image( $badge, 'medium', false, array( 'class' => 'yf-app-store__badge', 'alt' => $lines[ $store ] . ' ' . $name, 'loading' => 'lazy' ) ) : '';
			$out  .= '<li><a class="' . esc_attr( '' !== $img ? 'yf-app-store yf-app-store--' . $store . ' has-badge' : $cls . ' yf-btn' ) . '" href="' . esc_url( $links[ $store ] ) . '" rel="noopener">';
			$out  .= '' !== $img ? $img : $logo . '<small>' . esc_html( $lines[ $store ] ) . '</small> <b>' . esc_html( $name ) . '</b>';
			$out  .= '</a></li>';
		} elseif ( in_array( $store, $soon, true ) ) {
			$out .= '<li><span class="' . esc_attr( $cls ) . ' is-soon">' . $logo . '<small>' . esc_html( $later[ $store ] ) . '</small> <b>' . esc_html( $name ) . '</b></span></li>';
		} elseif ( $preview && 'appgallery' !== $store ) {
			$inner = $logo . '<small>' . esc_html( $lines[ $store ] ) . '</small> <b>' . esc_html( $name ) . '</b>';
			$set   = yf_app_settings_url();
			$out  .= '<li>' . ( '' !== $set
				? '<a class="' . esc_attr( $cls ) . ' yf-btn is-preview" href="' . esc_url( $set ) . '">' . $inner . '<span class="screen-reader-text"> ' . esc_html__( '(add its link in Flora Admin)', 'yalla-flora' ) . '</span></a>'
				: '<span class="' . esc_attr( $cls ) . ' yf-btn is-preview">' . $inner . '</span>' ) . '</li>';
		}
	}
	return '' !== $out ? '<ul class="' . esc_attr( trim( 'yf-app-stores ' . ( $args['class'] ?? '' ) ) ) . '">' . $out . '</ul>' : '';
}

/**
 * The note over a manager's preview of the section: only they see it, what
 * makes visitors see it, and the way to the settings.
 *
 * @return string Safe HTML ('' once visitors see the section).
 */
function yf_app_preview_note() {
	if ( yf_app_public() || ! current_user_can( 'edit_posts' ) ) {
		return '';
	}
	$set = yf_app_settings_url();
	$go  = '' !== $set ? '<a class="yf-app-note__go" href="' . esc_url( $set ) . '">' . esc_html__( 'Set up the app', 'yalla-flora' ) . yf_icon( yf_rtl() ? 'arrow_back' : 'arrow_forward', 16 ) . '</a>' : '';
	return '<aside class="yf-app-note" aria-label="' . esc_attr__( 'Note for the shop’s managers', 'yalla-flora' ) . '">'
		. yf_icon( 'visibility_off', 18, 'yf-app-note__i' )
		. '<p><b>' . esc_html__( 'Only you see this.', 'yalla-flora' ) . '</b> <span>' . esc_html__( 'Visitors will, once you add a store link or mark a store as coming soon.', 'yalla-flora' ) . '</span></p>'
		. $go . '</aside>';
}

/**
 * The section's QR code, only where a scan leads somewhere: to /app once a
 * store is open. A preview shows the shop's own address in its place, so a
 * manager's scan never meets a missing page; a coming app has none.
 *
 * @param array $args class, fg, bg, label (see yf_app_qr_svg()).
 * @param bool  $edit Drawn in an editor's canvas.
 * @return string Safe SVG or ''.
 */
function yf_app_section_qr( array $args = array(), $edit = false ) {
	$state = yf_app_state( $edit );
	if ( 'live' !== $state && 'preview' !== $state ) {
		return '';
	}
	$home = function_exists( 'yf_url' ) ? yf_url( home_url( '/' ) ) : home_url( '/' );
	if ( empty( $args['label'] ) ) {
		/* translators: %s: app name */
		$args['label'] = sprintf( __( 'QR code: scan it with your phone to get the %s app', 'yalla-flora' ), yf_app_name() );
	}
	return yf_app_qr_svg( 'live' === $state ? yf_app_url() : $home, $args );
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
 * Front styles every app piece shares: the store buttons, the manager's
 * note, the /app page and the phone bar.
 */
function yf_app_enqueue() {
	wp_enqueue_style( 'yf-app', YF_URI . 'assets/css/app.css', array( 'yf-base' ), YF_VERSION );
}
