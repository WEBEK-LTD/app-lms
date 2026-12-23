<?php
/**
 * The "app" section (Yalla Editor, Elementor, every template's home): a
 * phone that shows the shop's own products, the store buttons, the QR code
 * of /app on computers, and the perks and screenshots set in Flora Admin ›
 * App. Each template draws it in its own world, with
 * template-parts/<template>/sections/app.php; Atelier's is the theme's own,
 * template-parts/sections/app.php.
 *
 * What it shows follows yf_app_state(): open stores, coming stores, or a
 * preview that only the shop's managers see. With nothing set, visitors get
 * no markup at all, which is why every home holds the section by default.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The heading the section starts with, in the active template's own words.
 *
 * @return string With the accent in {braces}.
 */
function yf_app_section_title() {
	/**
	 * A template's heading for the app section.
	 *
	 * @param string $title Heading; the words in {braces} take the template's accent.
	 */
	return (string) apply_filters( 'yf_app_section_title', __( 'From your phone {to our bench}', 'yalla-flora' ) );
}

/**
 * Registers the section.
 */
function yf_app_register_section() {
	if ( ! function_exists( 'yf_register_section' ) || ! function_exists( 'yf_sec_t' ) ) {
		return;
	}
	yf_register_section(
		'app',
		array(
			'title'    => __( 'App download', 'yalla-flora' ),
			'desc'     => __( 'Your phone app: a phone showing your own gifts, the store buttons, a QR code to scan from a computer, and your perks and screenshots (Flora Admin › App). Visitors see it once a store link is set or a store is marked as coming soon; until then only you do.', 'yalla-flora' ),
			'icon'     => 'smartphone',
			'eicon'    => 'eicon-device-mobile',
			'keywords' => array( 'flora', 'app', 'download', 'mobile', 'application', 'store', 'qr' ),
			// It hides itself until there is an app to show: a home order saved without it takes it in, shown, at its place.
			'home'     => 'auto',
			'controls' => array(
				'title'       => yf_sec_t( __( 'Heading', 'yalla-flora' ), yf_app_section_title(), 'text', array( 'help' => __( 'Put one word in {braces} for the italic accent.', 'yalla-flora' ) ) ),
				'lead'        => yf_sec_t( __( 'Text', 'yalla-flora' ), '', 'textarea', array( 'help' => __( 'Empty: no text under the heading.', 'yalla-flora' ) ) ),
				'show_perks'  => yf_sec_c( 'toggle', __( 'Show the perks', 'yalla-flora' ), true ),
				'show_shots'  => yf_sec_c( 'toggle', __( 'Show the screenshots', 'yalla-flora' ), true ),
				'show_qr'     => yf_sec_c( 'toggle', __( 'Show the QR code', 'yalla-flora' ), true, array( 'help' => __( 'Shown on computers; it opens /app, which sends each phone to its store.', 'yalla-flora' ) ) ),
				'show_rating' => yf_sec_c( 'toggle', __( 'Show the rating and downloads text', 'yalla-flora' ), true ),
			),
		)
	);
}
add_action( 'yf_sections_register', 'yf_app_register_section', 12 );

/* ------------------------------------------------------------------ */
/* Files                                                               */
/* ------------------------------------------------------------------ */

/**
 * The section's own stylesheet and script: the active template's, else
 * Atelier's. Only pages that draw the section load them.
 */
function yf_app_section_enqueue() {
	yf_app_enqueue();
	/**
	 * The files of the active template's app section.
	 *
	 * @param array $files css, js: address or ''; css_after, js_after: handles they follow.
	 */
	$f = (array) apply_filters(
		'yf_app_section_files',
		array(
			'css'       => yf_asset( 'css/app-section.css' ),
			'js'        => yf_asset( 'js/app-section.js' ),
			'css_after' => array( 'yf-app', 'yf-sections' ),
			'js_after'  => array(),
		)
	);
	if ( ! empty( $f['css'] ) ) {
		wp_enqueue_style( 'yf-app-section', $f['css'], (array) ( $f['css_after'] ?? array( 'yf-app' ) ), YF_VERSION );
	}
	if ( ! empty( $f['js'] ) ) {
		$late = array(
			'in_footer' => true,
			'strategy'  => 'defer',
		);
		wp_enqueue_script( 'yf-app-scene', yf_asset( 'js/app-scene.js' ), array(), YF_VERSION, $late );
		wp_enqueue_script( 'yf-app-section', $f['js'], array_merge( array( 'yf-app-scene' ), (array) ( $f['js_after'] ?? array() ) ), YF_VERSION, $late );
	}
}

/**
 * Loads them whenever the section is drawn and has something to show.
 *
 * @param array  $s   Settings.
 * @param string $id  Section id.
 * @param array  $ctx Context.
 * @return array
 */
function yf_app_section_settings( $s, $id, $ctx = array() ) {
	if ( 'app' === $id && '' !== yf_app_state( ! empty( $ctx['edit'] ) ) ) {
		yf_app_section_enqueue();
	}
	return $s;
}
add_filter( 'yf_section_settings', 'yf_app_section_settings', 10, 3 );

/**
 * On the home page, and on a page made in an editor that holds the section,
 * they load in the head, so the section never flashes unstyled.
 */
function yf_app_head_enqueue() {
	if ( '' === yf_app_state() ) {
		return;
	}
	$id = is_singular() ? (int) get_queried_object_id() : 0;
	$by = $id && function_exists( 'yf_sections_page_builder' ) ? yf_sections_page_builder( $id ) : '';
	if ( 'yalla' === $by || 'elementor' === $by ) {
		$raw = get_post_meta( $id, 'yalla' === $by ? '_yalla_editor_data' : '_elementor_data', true );
		if ( is_string( $raw ) && false !== strpos( $raw, '"flora-app"' ) ) {
			yf_app_section_enqueue();
		}
		return;
	}
	/**
	 * Does the active template's home hold the app section?
	 *
	 * @param bool $on Whether it does.
	 */
	if ( is_front_page() && apply_filters( 'yf_app_on_home', true ) ) {
		yf_app_section_enqueue();
	}
}
add_action( 'wp_enqueue_scripts', 'yf_app_head_enqueue', 45 );

/**
 * Whether Atelier's home shows it: the home drawn from the sections (Flora
 * Admin › Pages › Home page), with this one on.
 *
 * @param bool $on On.
 * @return bool
 */
function yf_app_on_atelier_home( $on ) {
	if ( 'atelier' !== yf_template() || ! function_exists( 'yf_sections_home_rows' ) ) {
		return $on;
	}
	return yf_sections_home_needed() && in_array(
		array(
			'id' => 'app',
			'on' => true,
		),
		yf_sections_home_rows(),
		true
	);
}
add_filter( 'yf_app_on_home', 'yf_app_on_atelier_home' );

/**
 * A builder's canvas draws a section dropped in (or changed) later over Ajax
 * or REST, where nothing can be enqueued: the canvas has the files from the
 * start. In the Yalla Editor's canvas, and in Elementor's preview.
 */
function yf_app_yalla_canvas_enqueue() {
	if ( function_exists( 'yalla_editor_preview_id' ) && yalla_editor_preview_id() ) {
		yf_app_section_enqueue();
	}
}
add_action( 'wp_enqueue_scripts', 'yf_app_yalla_canvas_enqueue', 45 );
add_action( 'elementor/preview/enqueue_styles', 'yf_app_section_enqueue' );

/* ------------------------------------------------------------------ */
/* What the phone shows                                                */
/* ------------------------------------------------------------------ */

/**
 * The gifts on the phone's screen, as plain data a template can draw: what
 * the shop has sold most, then the products it marked as featured, then its
 * newest. Those with a large cut-out come first: the scenes stand them in
 * space.
 *
 * @param int $limit How many.
 * @return array<int,array{id:int,name:string,url:string,price:string,att:int,cut:array|null}>
 */
function yf_app_gifts( $limit = 4 ) {
	if ( ! function_exists( 'yf_wc' ) || ! yf_wc() || ! function_exists( 'yf_sections_query_products' ) ) {
		return array();
	}
	$ids  = array();
	$rows = array( array(), array(), array() ); // Large cut-out, small cut-out, photo.
	foreach ( array( 'best', 'featured' ) as $source ) {
		$ids[ $source ] = yf_sections_query_products(
			array(
				'source' => $source,
				'limit'  => $limit + 8,
			)
		);
	}
	$sold = array_filter(
		$ids['best'],
		static function ( $id ) {
			return (int) get_post_meta( $id, 'total_sales', true ) > 0;
		}
	);
	foreach ( array_unique( array_merge( $sold, $ids['featured'], $ids['best'] ) ) as $id ) {
		$p = wc_get_product( $id );
		if ( ! $p || ! $p->is_visible() || ! $p->get_image_id() || ! $p->is_in_stock() ) {
			continue;
		}
		$cut  = function_exists( 'yf_img_product_cutout' ) ? yf_img_product_cutout( $id ) : null;
		$rank = ! $cut ? 2 : ( max( (int) $cut['w'], (int) $cut['h'] ) < 440 ? 1 : 0 );

		$rows[ $rank ][] = array(
			'id'    => (int) $id,
			'name'  => trim( html_entity_decode( wp_strip_all_tags( $p->get_name() ), ENT_QUOTES, 'UTF-8' ) ),
			'url'   => (string) get_permalink( $id ),
			'price' => '' === $p->get_price() ? '' : trim( html_entity_decode( wp_strip_all_tags( wc_price( wc_get_price_to_display( $p ) ) ), ENT_QUOTES, 'UTF-8' ) ),
			'att'   => (int) $p->get_image_id(),
			'cut'   => $cut ? $cut : null,
		);
		if ( count( $rows[0] ) >= $limit ) {
			break;
		}
	}
	return array_slice( array_merge( ...$rows ), 0, $limit );
}

/**
 * A gift's picture in a scene: its cut-out, else its photo.
 *
 * @param array  $gift      One of yf_app_gifts().
 * @param string $css_class Class ('is-photo' is added for a photo).
 * @return string Safe HTML (decorative: the name stands beside it).
 */
function yf_app_gift_img( array $gift, $css_class ) {
	if ( ! empty( $gift['cut'] ) ) {
		return '<img class="' . esc_attr( $css_class ) . '" src="' . esc_url( $gift['cut']['url'] ) . '" width="' . (int) $gift['cut']['w'] . '" height="' . (int) $gift['cut']['h'] . '" alt="" loading="lazy" decoding="async">';
	}
	return (string) wp_get_attachment_image( (int) $gift['att'], 'medium_large', false, array( 'class' => $css_class . ' is-photo', 'alt' => '', 'loading' => 'lazy' ) );
}

/**
 * The heading's tag: on /app the section is the whole page, and its heading
 * the page's title.
 *
 * @return string h1 or h2.
 */
function yf_app_heading_tag() {
	return yf_app_is_route() ? 'h1' : 'h2';
}

/**
 * The shop's name as it stands on the phone.
 *
 * @return string
 */
function yf_app_shop_name() {
	$n = trim( (string) yf_opt_t( 'general.shop_name', '' ) );
	return '' !== $n ? $n : (string) get_bloginfo( 'name' );
}

/**
 * The scene's pause button: every scene turns by itself, so every scene can
 * be stopped.
 *
 * @param string $css_class Class.
 * @return string Safe HTML.
 */
function yf_app_pause_button( $css_class = '' ) {
	return '<button type="button" class="' . esc_attr( trim( 'yf-app-pause ' . $css_class ) ) . '" data-yf-app-pause aria-pressed="false" aria-label="' . esc_attr__( 'Pause the movement', 'yalla-flora' ) . '"><i aria-hidden="true"></i></button>';
}

/**
 * The shop's address on paper: "example.com/app".
 *
 * @return string
 */
function yf_app_short_url() {
	return (string) preg_replace( '#^https?://(www\.)?#i', '', untrailingslashit( yf_app_url() ) );
}

/**
 * The proof line's texts, as the owner typed them.
 *
 * @param array $s Section settings.
 * @return array{rating:string,downloads:string}
 */
function yf_app_proof( array $s ) {
	$on = ! empty( $s['show_rating'] );
	return array(
		'rating'    => $on ? trim( (string) yf_opt_t( 'app.rating_text', '' ) ) : '',
		'downloads' => $on ? trim( (string) yf_opt_t( 'app.downloads_text', '' ) ) : '',
	);
}

/* ------------------------------------------------------------------ */
/* The home order                                                      */
/* ------------------------------------------------------------------ */

/**
 * Orders of Atelier's home saved before this release list the section as
 * hidden: it used to be added that way, and nobody chose it. It hides itself
 * until the shop has an app to show, so it moves to its suggested place and
 * is switched on, once. A shop that hides it from here on keeps it hidden.
 */
function yf_app_home_upgrade() {
	if ( 'v1' === get_option( 'yf_app_home' ) ) {
		return;
	}
	update_option( 'yf_app_home', 'v1', true );
	$saved = yf_opt( 'sections.home', array() );
	if ( ! is_array( $saved ) || ! $saved || ! function_exists( 'yf_sections_home_insert' ) ) {
		return;
	}
	$rows = array();
	$off  = false;
	foreach ( $saved as $r ) {
		if ( is_array( $r ) && 'app' === ( $r['id'] ?? '' ) && empty( $r['on'] ) ) {
			$off = true;
			continue;
		}
		$rows[] = $r;
	}
	if ( $off ) {
		yf_set_opts( array( 'sections.home' => yf_sections_home_insert( $rows, 'app', array_keys( yf_sections_home_suggested() ) ) ) );
	}
}
add_action( 'init', 'yf_app_home_upgrade', 30 );
