<?php
/**
 * Small helpers used across templates.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Inline SVG icon set (stroke icons, 24px grid).
 *
 * @param string $name Icon name.
 * @param int    $size Pixel size.
 * @return string
 */
function yalla_ac_icon( $name, $size = 18 ) {
	$paths = array(
		'cart'     => '<path d="M5 7h14l-1.2 12.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9L5 7z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
		'user'     => '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/>',
		'menu'     => '<path d="M4 9h16M4 15h16"/>',
		'close'    => '<path d="M6 6l12 12M18 6L6 18"/>',
		'arrow'    => '<path d="M5 12h14M13 6l6 6-6 6"/>',
		'arrow-l'  => '<path d="M19 12H5M11 6l-6 6 6 6"/>',
		'arrow-ur' => '<path d="M7 17L17 7M9 7h8v8"/>',
		'chev'     => '<path d="M9 6l6 6-6 6"/>',
		'search'   => '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
		'lock'     => '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
		'screen'   => '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8"/>',
		'check'    => '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
		'play'     => '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
		'camera'   => '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="12" cy="12" r="3.2"/>',
		'users'    => '<circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="9" r="2.4"/><path d="M3 19c.8-3 3.2-4.6 6-4.6s5.2 1.6 6 4.6M15 15.2c2.6-.4 5 .9 6 3.8"/>',
		'award'    => '<circle cx="12" cy="9" r="5"/><path d="M9 13.5L8 21l4-2 4 2-1-7.5"/>',
		'monitor'  => '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
		'bulb'     => '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z"/>',
		'spark'    => '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
		'link'     => '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
		'book'     => '<path d="M4 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7z"/>',
		'clock'    => '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
		'plus'     => '<path d="M12 5v14M5 12h14"/>',
		'grid'     => '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
		'bag'      => '<path d="M5 7h14l-1.2 12.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9L5 7z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
		'gear'     => '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14.2 3h-4l-.4 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2l.4 2.6h4l.4-2.6a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z"/>',
		'out'      => '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 16l-4-4 4-4"/><path d="M6 12h10"/>',
	);
	if ( ! isset( $paths[ $name ] ) ) {
		return '';
	}
	return sprintf(
		'<svg class="yac-ico yac-ico--%1$s" width="%2$d" height="%2$d" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">%3$s</svg>',
		esc_attr( $name ),
		(int) $size,
		$paths[ $name ]
	);
}

/**
 * Brand logo (custom logo if set, otherwise the bundled crest + wordmark).
 *
 * @param string $context header|footer.
 */
function yalla_ac_brand( $context = 'header' ) {
	$name = get_bloginfo( 'name' );
	echo '<a class="yac-brand yac-brand--' . esc_attr( $context ) . '" href="' . esc_url( home_url( '/' ) ) . '" rel="home" aria-label="' . esc_attr( $name ) . '">';
	if ( has_custom_logo() ) {
		$logo_id = get_theme_mod( 'custom_logo' );
		echo wp_get_attachment_image(
			$logo_id,
			'full',
			false,
			array(
				'class' => 'yac-brand__img',
				'alt'   => '',
			)
		);
	} else {
		echo '<img class="yac-brand__img" src="' . esc_url( YALLA_AC_URI . '/assets/img/emblem.svg' ) . '" alt="" width="52" height="52">';
	}
	$l1 = yalla_ac_opt( 'brand_line1' );
	$l2 = yalla_ac_opt( 'brand_line2' );
	if ( $l1 || $l2 ) {
		echo '<span class="yac-brand__text"><span class="yac-brand__l1">' . esc_html( $l1 ) . '</span><span class="yac-brand__l2">' . esc_html( $l2 ) . '</span></span>';
	}
	echo '</a>';
}

/**
 * Estimated reading time in minutes.
 *
 * @param int|WP_Post|null $post Post.
 * @return int
 */
function yalla_ac_reading_time( $post = null ) {
	$post  = get_post( $post );
	$words = $post ? str_word_count( wp_strip_all_tags( strip_shortcodes( $post->post_content ) ) ) : 0;
	return max( 1, (int) ceil( $words / 220 ) );
}

/**
 * Print a pill-style breadcrumb trail (schema is printed separately in seo.php).
 */
function yalla_ac_breadcrumbs() {
	$items = yalla_ac_breadcrumb_items();
	if ( count( $items ) < 2 ) {
		return;
	}
	echo '<nav class="yac-crumbs" aria-label="' . esc_attr__( 'Breadcrumb', 'yalla' ) . '"><ol>';
	$last = count( $items ) - 1;
	foreach ( $items as $i => $item ) {
		if ( $i === $last || empty( $item['url'] ) ) {
			echo '<li aria-current="page">' . esc_html( $item['name'] ) . '</li>';
		} else {
			echo '<li><a href="' . esc_url( $item['url'] ) . '">' . esc_html( $item['name'] ) . '</a></li>';
		}
	}
	echo '</ol></nav>';
}

/**
 * Breadcrumb items for the current view.
 *
 * @return array<int, array{name:string,url:string}>
 */
function yalla_ac_breadcrumb_items() {
	$items    = array(
		array(
			'name' => __( 'Home', 'yalla' ),
			'url'  => home_url( '/' ),
		),
	);
	$blog_id  = (int) get_option( 'page_for_posts' );
	$blog_url = $blog_id ? get_permalink( $blog_id ) : home_url( '/' );
	$blog_nm  = $blog_id ? get_the_title( $blog_id ) : __( 'Journal', 'yalla' );

	if ( is_singular( 'post' ) ) {
		$items[] = array(
			'name' => $blog_nm,
			'url'  => $blog_url,
		);
		$cat     = yalla_ac_primary_category();
		if ( $cat ) {
			$items[] = array(
				'name' => $cat->name,
				'url'  => get_category_link( $cat ),
			);
		}
		$items[] = array(
			'name' => get_the_title(),
			'url'  => '',
		);
	} elseif ( is_category() || is_tag() || ( is_tax() && ! is_tax( array( 'yl_course_category', 'yl_course_tag' ) ) ) ) {
		if ( is_category() || is_tag() ) {
			$items[] = array(
				'name' => $blog_nm,
				'url'  => $blog_url,
			);
		}
		$items[] = array(
			'name' => single_term_title( '', false ),
			'url'  => '',
		);
	} elseif ( is_home() ) {
		$items[] = array(
			'name' => $blog_nm,
			'url'  => '',
		);
	} elseif ( is_singular( 'yl_course' ) || is_post_type_archive( 'yl_course' ) || is_tax( array( 'yl_course_category', 'yl_course_tag' ) ) ) {
		$items[] = array(
			'name' => __( 'Courses', 'yalla' ),
			'url'  => is_post_type_archive( 'yl_course' ) ? '' : yalla_theme_courses_url(),
		);
		if ( is_tax() ) {
			$items[] = array(
				'name' => single_term_title( '', false ),
				'url'  => '',
			);
			return apply_filters( 'yalla_ac_breadcrumb_items', $items );
		}
		if ( is_post_type_archive() ) {
			return apply_filters( 'yalla_ac_breadcrumb_items', $items );
		}
		$cats = get_the_terms( get_the_ID(), 'yl_course_category' );
		if ( $cats && ! is_wp_error( $cats ) ) {
			$items[] = array(
				'name' => $cats[0]->name,
				'url'  => get_term_link( $cats[0] ),
			);
		}
		$items[] = array(
			'name' => get_the_title(),
			'url'  => '',
		);
	} elseif ( is_page() ) {
		$anc = array_reverse( get_post_ancestors( get_the_ID() ) );
		foreach ( $anc as $a ) {
			$items[] = array(
				'name' => get_the_title( $a ),
				'url'  => get_permalink( $a ),
			);
		}
		$items[] = array(
			'name' => get_the_title(),
			'url'  => '',
		);
	} elseif ( is_search() ) {
		$items[] = array(
			/* translators: %s: search query. */
			'name' => sprintf( __( 'Search: %s', 'yalla' ), get_search_query() ),
			'url'  => '',
		);
	} elseif ( is_singular() ) {
		$items[] = array(
			'name' => get_the_title(),
			'url'  => '',
		);
	}
	return apply_filters( 'yalla_ac_breadcrumb_items', $items );
}

/**
 * Primary category for a post (article setting, falls back to first category).
 *
 * @param int|null $post_id Post ID.
 * @return WP_Term|null
 */
function yalla_ac_primary_category( $post_id = null ) {
	$post_id = $post_id ? $post_id : get_the_ID();
	$primary = (int) get_post_meta( $post_id, '_yac_primary_cat', true );
	if ( $primary ) {
		$term = get_term( $primary, 'category' );
		if ( $term && ! is_wp_error( $term ) ) {
			return $term;
		}
	}
	$cats = get_the_category( $post_id );
	return $cats ? $cats[0] : null;
}

/**
 * Whether the current post's content was built with a page builder
 * (Elementor, or the theme's Yalla Editor).
 *
 * @param int|null $post_id Post ID.
 * @return bool
 */
function yalla_ac_is_elementor( $post_id = null ) {
	$post_id = $post_id ? $post_id : get_the_ID();
	if ( ! $post_id ) {
		return false;
	}
	if ( function_exists( 'yalla_editor_shows' ) && yalla_editor_shows( $post_id ) ) {
		return true;
	}
	if ( ! did_action( 'elementor/loaded' ) ) {
		return false;
	}
	return 'builder' === get_post_meta( $post_id, '_elementor_edit_mode', true );
}

/**
 * Image placeholder (used when a card has no image yet).
 *
 * @param string $css_class Extra class.
 */
function yalla_ac_placeholder( $css_class = '' ) {
	echo '<span class="yac-ph ' . esc_attr( $css_class ) . '">' . yalla_ac_icon( 'camera', 32 ) . '</span>'; // phpcs:ignore WordPress.Security.EscapeOutput
}

/**
 * The line illustration in the hero when there is no photo: a phone showing an app.
 *
 * @return string SVG.
 */
function yalla_ac_device_svg() {
	return '<svg class="yac-molar" viewBox="0 0 420 540" role="img" aria-label="' . esc_attr__( 'Line illustration of a phone showing an app', 'yalla' ) . '"><defs><pattern id="yacHatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="#4B89BC" stroke-width=".8" stroke-opacity=".7"/></pattern></defs><g fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="118" y="48" width="184" height="444" rx="34" fill="rgba(255,255,255,.04)" stroke="#FFFFFF" stroke-width="1.6"/><rect x="132" y="80" width="156" height="380" rx="18" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="1"/><path d="M190 64h40" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="2"/><rect x="146" y="98" width="128" height="96" rx="12" fill="url(#yacHatch)" stroke="#4B89BC" stroke-width="1.3"/><path d="M146 214h96M146 230h70" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="1.4"/><rect x="146" y="254" width="60" height="60" rx="10" stroke="#4B89BC" stroke-width="1.2"/><rect x="214" y="254" width="60" height="60" rx="10" stroke="#4B89BC" stroke-width="1.2"/><rect x="146" y="322" width="60" height="60" rx="10" stroke="#4B89BC" stroke-width="1.2"/><rect x="214" y="322" width="60" height="60" rx="10" fill="url(#yacHatch)" stroke="#4B89BC" stroke-width="1.2"/><rect x="146" y="402" width="128" height="36" rx="18" stroke="#FFFFFF" stroke-opacity=".8" stroke-width="1.3"/><path d="M60 244 C82 238 98 238 112 242 M308 242 C322 238 338 238 360 244" stroke="#FFFFFF" stroke-opacity=".3" stroke-dasharray="3 5"/></g></svg>';
}

/**
 * Badge of a floating hero card: an icon (written exam / practical exam) or a short text.
 * Older cards saved with the text "P1" / "P2" (or none) get the matching icon.
 *
 * @param array $c     Card (badge, icon).
 * @param int   $index Position (0 = first card).
 * @return string
 */
function yalla_ac_float_badge( $c, $index = 0 ) {
	$badge = isset( $c['badge'] ) ? (string) $c['badge'] : 'text';
	$text  = isset( $c['icon'] ) ? trim( (string) $c['icon'] ) : '';
	if ( 'text' === $badge || '' === $badge ) {
		$up = strtoupper( $text );
		if ( 'P1' === $up ) {
			$badge = 'doc';
		} elseif ( 'P2' === $up ) {
			$badge = 'tooth';
		} elseif ( '' === $text ) {
			$badge = $index ? 'tooth' : 'doc';
		}
	}
	$paths = array(
		'doc'   => '<path d="M7 3h7l4 4v14H6V3z"/><path d="M14 3v4h4"/><path d="M9 13l2 2 4-4"/>',
		'tooth' => '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
	);
	if ( isset( $paths[ $badge ] ) ) {
		return '<span class="yac-float__ico yac-float__ico--svg" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">' . $paths[ $badge ] . '</svg></span>';
	}
	return '<span class="yac-float__ico">' . esc_html( $text ) . '</span>';
}
