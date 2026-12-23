<?php
/**
 * The home page when it has no builder content: the sections in the order
 * and with the visibility chosen in Flora Admin › Pages › Home page
 * (setting "sections.home": a list of array( id, on )).
 *
 * front-page.php (layout module) calls yf_sections_home() — or fires
 * do_action( 'yf_home_sections' ) — when yf_sections_home_needed() is true.
 * When the theme has no front-page.php, the module's own small template
 * draws the home page.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Default of the home order.
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_sections_defaults( $d ) {
	$d['sections.home'] = array();
	return $d;
}
add_filter( 'yf_defaults', 'yf_sections_defaults' );

/**
 * The suggested home page, in order: id => shown.
 *
 * @return array<string,bool>
 */
function yf_sections_home_suggested() {
	return array(
		'hero-atelier'      => true,
		'features-strip'    => true,
		'occasions'         => true,
		'products'          => true,
		'categories-arches' => true,
		'flash-sale'        => true,
		'story'             => true,
		'how-it-works'      => true,
		'gift-addons'       => true,
		'delivery-cities'   => true,
		'testimonials'      => true,
		'app'               => true,
		'promo-duo'         => true,
		'banner-wide'       => false,
		'instagram-grid'    => true,
		'blog-posts'        => false,
		'faq'               => true,
		'newsletter'        => true,
		'rich-text'         => false,
		'cta'               => false,
	);
}

/**
 * Takes a section into a home order, shown, right after the section it
 * follows in the suggested order (or at the end when none of them is there).
 *
 * @param array[]  $rows  Rows: array( id, on ).
 * @param string   $id    Section.
 * @param string[] $order The suggested order.
 * @return array[]
 */
function yf_sections_home_insert( array $rows, $id, array $order ) {
	$at  = count( $rows );
	$ids = array_map(
		static function ( $r ) {
			return is_array( $r ) ? (string) ( $r['id'] ?? '' ) : '';
		},
		array_values( $rows )
	);
	$me  = array_search( $id, $order, true );
	for ( $i = false === $me ? -1 : $me - 1; $i >= 0; $i-- ) {
		$p = array_search( $order[ $i ], $ids, true );
		if ( false !== $p ) {
			$at = $p + 1;
			break;
		}
	}
	array_splice(
		$rows,
		$at,
		0,
		array(
			array(
				'id' => $id,
				'on' => true,
			),
		)
	);
	return array_values( $rows );
}

/**
 * The home sections in order with their visibility (saved order first;
 * sections added later are appended, hidden, unless they are registered with
 * 'home' => 'auto': those hide themselves until they have something to show,
 * and take their suggested place).
 *
 * @return array<int,array{id:string,on:bool}>
 */
function yf_sections_home_rows() {
	// Sections registered with 'home' => false (the Majorelle widgets) are for pages only.
	$all   = array_filter(
		yf_sections(),
		function ( $def ) {
			return ! isset( $def['home'] ) || false !== $def['home'];
		}
	);
	$saved = yf_opt( 'sections.home', array() );
	$rows  = array();
	$seen  = array();
	if ( is_array( $saved ) && $saved ) {
		foreach ( $saved as $r ) {
			$id = is_array( $r ) && isset( $r['id'] ) ? sanitize_key( $r['id'] ) : '';
			if ( '' === $id || ! isset( $all[ $id ] ) || isset( $seen[ $id ] ) ) {
				continue;
			}
			$seen[ $id ] = true;
			$rows[]      = array(
				'id' => $id,
				'on' => ! empty( $r['on'] ),
			);
		}
		foreach ( $all as $id => $def ) {
			if ( isset( $seen[ $id ] ) ) {
				continue;
			}
			if ( 'auto' === ( $def['home'] ?? true ) ) {
				$rows = yf_sections_home_insert( $rows, $id, array_keys( yf_sections_home_suggested() ) );
				continue;
			}
			$rows[] = array(
				'id' => $id,
				'on' => false,
			);
		}
		return $rows;
	}
	foreach ( yf_sections_home_suggested() as $id => $on ) {
		if ( isset( $all[ $id ] ) ) {
			$seen[ $id ] = true;
			$rows[]      = array(
				'id' => $id,
				'on' => $on,
			);
		}
	}
	foreach ( $all as $id => $def ) {
		if ( ! isset( $seen[ $id ] ) ) {
			$rows[] = array(
				'id' => $id,
				'on' => false,
			);
		}
	}
	return $rows;
}

/**
 * The page set as the home page (0 when the home page lists posts).
 *
 * @return int
 */
function yf_sections_front_id() {
	return 'page' === get_option( 'show_on_front' ) ? (int) get_option( 'page_on_front' ) : 0;
}

/**
 * Whether a page holds builder content (Yalla Editor, Elementor, or text).
 *
 * @param int $post_id Page.
 * @return string '' | yalla | elementor | content.
 */
function yf_sections_page_builder( $post_id ) {
	$post_id = (int) $post_id;
	if ( ! $post_id || ! get_post( $post_id ) ) {
		return '';
	}
	if ( function_exists( 'yalla_editor_is_built' ) && yalla_editor_is_built( $post_id ) ) {
		return 'yalla';
	}
	if ( 'builder' === get_post_meta( $post_id, '_elementor_edit_mode', true ) && did_action( 'elementor/loaded' ) ) {
		return 'elementor';
	}
	return '' !== trim( (string) get_post_field( 'post_content', $post_id ) ) ? 'content' : '';
}

/**
 * Whether the home page should be drawn from the sections (it has no
 * builder content of its own).
 *
 * @param int|null $post_id The home page (the front page when null).
 * @return bool
 */
function yf_sections_home_needed( $post_id = null ) {
	$post_id = null === $post_id ? yf_sections_front_id() : (int) $post_id;
	if ( function_exists( 'yalla_editor_preview_id' ) && $post_id && yalla_editor_preview_id() === $post_id ) {
		return false;
	}
	// A page of another language linked to the home page (i18n module) may hold the layout.
	if ( $post_id && function_exists( 'yf_lang' ) && yf_lang() !== yf_default_lang() ) {
		$tr = (int) get_post_meta( $post_id, '_yf_tr_' . yf_lang() . '_page', true );
		if ( $tr && '' !== yf_sections_page_builder( $tr ) ) {
			return false;
		}
	}
	return '' === yf_sections_page_builder( $post_id );
}

/**
 * Echoes the home sections (once a request).
 */
function yf_sections_home() {
	static $done = false;
	if ( $done ) {
		return;
	}
	$done = true;
	echo '<div class="yf-home">';
	foreach ( yf_sections_home_rows() as $r ) {
		if ( $r['on'] ) {
			yf_section( $r['id'], array(), array( 'builder' => 'home' ) );
		}
	}
	echo '</div>';
}
add_action( 'yf_home_sections', 'yf_sections_home' );

/**
 * When the theme has no front-page.php, the home page without builder
 * content is drawn by the module's template.
 *
 * @param string $template Template.
 * @return string
 */
function yf_sections_home_template( $template ) {
	if ( ! is_front_page() || is_paged() || locate_template( 'front-page.php' ) ) {
		return $template;
	}
	if ( ! yf_sections_home_needed() ) {
		return $template;
	}
	return YF_DIR . 'inc/modules/sections/home-template.php';
}
add_filter( 'template_include', 'yf_sections_home_template', 50 );

/**
 * The header is drawn transparent over the home page only when the home
 * stack opens on a full photograph (the hero's "panel" or "slideshow"
 * layout). Over the split hero, a light paper band, its light text would be
 * unreadable.
 *
 * @param array $state Header state.
 * @return array
 */
function yf_sections_header_over( $state ) {
	if ( empty( $state['over'] ) || ! is_front_page() || ! function_exists( 'yf_sections_home_needed' ) || ! yf_sections_home_needed() ) {
		return $state;
	}
	$first = null;
	foreach ( yf_sections_home_rows() as $r ) {
		if ( ! empty( $r['on'] ) ) {
			$first = $r['id'];
			break;
		}
	}
	$photo = false;
	if ( 'hero-atelier' === $first && ( $def = yf_section_def( $first ) ) ) { // phpcs:ignore Squiz.PHP.DisallowMultipleAssignments
		$s     = (array) apply_filters( 'yf_section_settings', yf_sections_normalize( $def, array() ), $first, array( 'builder' => 'home', 'edit' => false, 'el' => '' ) );
		$photo = isset( $s['variant'] ) && in_array( $s['variant'], array( 'panel', 'slideshow' ), true );
	}
	if ( ! $photo ) {
		$state['over'] = false;
	}
	return $state;
}
add_filter( 'yf_header_state', 'yf_sections_header_over' );
