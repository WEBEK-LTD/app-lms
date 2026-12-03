<?php
/**
 * The theme's own pages in the site's other languages: with Yalla LMS's
 * content translation, the starter pages (their blocks or Elementor
 * layout), their menus and a starter template's front page texts get their
 * wording in each language from the theme's own translations (Arabic for an
 * English site, English for an Arabic one, and any language the theme has).
 * Only what still says the theme's own words is filled; whatever someone
 * changed or translated is kept.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * The template language (en or ar) for a locale, or '' when there is none.
 *
 * @param string $locale Locale.
 * @return string
 */
function yalla_theme_fill_lang( $locale ) {
	if ( 0 === strpos( (string) $locale, 'ar' ) ) {
		return 'ar';
	}
	return 0 === strpos( (string) $locale, 'en' ) ? 'en' : '';
}

/**
 * Whether two texts (or two Elementor layouts) say the same words.
 *
 * @param string $a Text.
 * @param string $b Text.
 * @return bool
 */
function yalla_theme_fill_same( $a, $b ) {
	return class_exists( '\YallaLMS\I18n\Content' ) && \YallaLMS\I18n\Content::same_words( (string) $a, (string) $b );
}

/**
 * Remembers which template wrote the front page texts, and in which language.
 *
 * @param string $slug Template.
 * @param string $lang en or ar.
 */
function yalla_theme_fill_remember_template( $slug, $lang ) {
	update_option( 'yalla_theme_tpl_copy', array( (string) $slug, (string) $lang ), false );
}
add_action( 'yalla_theme_tpl_applied', 'yalla_theme_fill_remember_template', 10, 2 );

/**
 * Fills the theme's texts in a language (yalla_lms_fill_translations).
 *
 * @param int    $n      Items filled so far.
 * @param string $locale Locale.
 * @return int
 */
function yalla_theme_fill_translations( $n, $locale ) {
	if ( ! function_exists( 'yalla_lms_fill_translation' ) || ! function_exists( 'yalla_lms_in_locale' ) ) {
		return $n;
	}
	$n += yalla_theme_fill_template_texts( $locale );
	$n += yalla_theme_fill_starter_pages( $locale );
	return (int) $n;
}
add_filter( 'yalla_lms_fill_translations', 'yalla_theme_fill_translations', 20, 2 );

/**
 * The front page texts a starter template wrote, in the other template
 * language, where the setting still holds the template's text.
 *
 * @param string $locale Locale.
 * @return int
 */
function yalla_theme_fill_template_texts( $locale ) {
	$was  = get_option( 'yalla_theme_tpl_copy' );
	$lang = yalla_theme_fill_lang( $locale );
	if ( ! is_array( $was ) || 2 !== count( $was ) || '' === $lang || $was[1] === $lang || ! function_exists( 'yalla_lms_fill_site_translation' ) ) {
		return 0;
	}
	$tpl = yalla_theme_tpl( (string) $was[0] );
	if ( ! $tpl ) {
		return 0;
	}
	$now  = yalla_theme_tpl_mods( $tpl, (string) $was[1] );
	$then = yalla_theme_tpl_mods( $tpl, $lang );
	$put  = array();
	foreach ( array_keys( yalla_theme_translatable_mods() ) as $mod ) {
		if ( ! isset( $now[ $mod ], $then[ $mod ] ) || ! is_string( $now[ $mod ] ) || '' === trim( (string) $then[ $mod ] ) ) {
			continue;
		}
		if ( get_theme_mod( $mod, null ) === $now[ $mod ] && $then[ $mod ] !== $now[ $mod ] ) {
			$put[ $mod ] = (string) $then[ $mod ];
		}
	}
	return $put ? (int) yalla_lms_fill_site_translation( $locale, $put ) : 0;
}

/**
 * The menu labels the starter writes (the page titles come from the pages).
 *
 * @return string[]
 */
function yalla_theme_fill_menu_labels() {
	return array(
		__( 'Courses', 'yalla' ),
		__( 'Paths', 'yalla' ),
		__( 'Shop', 'yalla' ),
		__( 'Learn', 'yalla' ),
		__( 'All courses', 'yalla' ),
		__( 'Learning paths', 'yalla' ),
		__( 'Academy', 'yalla' ),
		__( 'Support', 'yalla' ),
		__( 'Student dashboard', 'yalla' ),
	);
}

/**
 * The starter pages (title, blocks or Elementor layout) and the starter
 * menus' labels in a language.
 *
 * @param string $locale Locale.
 * @return int
 */
function yalla_theme_fill_starter_pages( $locale ) {
	$made = (array) get_option( YALLA_THEME_STARTER_OPTION, array() );
	if ( ! $made ) {
		return 0;
	}
	$now  = yalla_theme_starter_pages();
	$then = yalla_lms_in_locale( $locale, 'yalla_theme_starter_pages' );
	$n    = 0;
	$map  = array();
	foreach ( $made as $key => $id ) {
		$post = get_post( (int) $id );
		// A page the Yalla Academy pages rebuilt is theirs to fill.
		if ( ! $post || 'page' !== $post->post_type || ! isset( $now[ $key ], $then[ $key ] ) || get_post_meta( $post->ID, '_yac_setup_key', true ) ) {
			continue;
		}
		$put = array();
		$own = yalla_theme_fill_same( $post->post_title, $now[ $key ][0] );
		if ( $own && $then[ $key ][0] !== $now[ $key ][0] ) {
			$put['title']           = $then[ $key ][0];
			$map[ $now[ $key ][0] ] = $then[ $key ][0];
		}
		if ( '' !== $now[ $key ][3] && yalla_theme_fill_same( $post->post_content, $now[ $key ][3] ) ) {
			$put['content'] = $then[ $key ][3];
		}
		if ( yalla_theme_is_elementor_page( $post->ID ) && in_array( $key, YALLA_THEME_ELEMENTOR_PAGES, true ) ) {
			$stored = (string) get_post_meta( $post->ID, '_elementor_data', true );
			if ( yalla_theme_fill_same( $stored, (string) wp_json_encode( yalla_theme_elementor_layout( $key, $post->ID ) ) ) ) {
				$title            = isset( $put['title'] ) ? $put['title'] : '';
				$put['elementor'] = (string) wp_json_encode( yalla_theme_fill_layout_in( $locale, $key, $post->ID, $title ) );
			}
		}
		if ( $put && yalla_lms_fill_translation( $post->ID, $locale, $put ) ) {
			++$n;
		}
	}
	$labels = yalla_theme_fill_menu_labels();
	$other  = yalla_lms_in_locale( $locale, 'yalla_theme_fill_menu_labels' );
	foreach ( $labels as $i => $label ) {
		if ( isset( $other[ $i ] ) && $other[ $i ] !== $label ) {
			$map[ $label ] = $other[ $i ];
		}
	}
	$menus = array();
	foreach ( (array) get_theme_mod( 'nav_menu_locations', array() ) as $loc => $mid ) {
		if ( in_array( $loc, array( 'primary', 'footer', 'legal' ), true ) && $mid ) {
			$menus[] = (int) $mid;
		}
	}
	return $n + yalla_theme_fill_menus( $menus, $map, $locale );
}

/**
 * Menu items whose own label is one of the theme's: their label in a language.
 *
 * @param int[]                $menus  Menus.
 * @param array<string,string> $map    Label => label in the language.
 * @param string               $locale Locale.
 * @return int
 */
function yalla_theme_fill_menus( array $menus, array $map, $locale ) {
	$n = 0;
	if ( ! $map ) {
		return 0;
	}
	foreach ( array_unique( $menus ) as $mid ) {
		foreach ( (array) wp_get_nav_menu_items( $mid, array( 'post_status' => 'any' ) ) as $item ) {
			$raw = $item ? html_entity_decode( (string) get_post_field( 'post_title', $item->ID, 'raw' ), ENT_QUOTES, 'UTF-8' ) : '';
			if ( '' !== $raw && isset( $map[ $raw ] ) && yalla_lms_fill_translation( $item->ID, $locale, array( 'title' => $map[ $raw ] ) ) ) {
				++$n;
			}
		}
	}
	return $n;
}

/**
 * A starter page's Elementor layout in another language: the theme's texts
 * in that language, and the page title and the site's texts as translated.
 *
 * @param string $locale Locale.
 * @param string $key    Page key.
 * @param int    $id     Page.
 * @param string $title  The page title in that language ('' for the original).
 * @return array
 */
function yalla_theme_fill_layout_in( $locale, $key, $id, $title ) {
	$site    = function_exists( 'yalla_lms_site_translation' ) ? (array) yalla_lms_site_translation( $locale ) : array();
	$filters = array();
	foreach ( array_keys( yalla_theme_translatable_mods() ) as $mod ) {
		$k = sanitize_key( $mod );
		if ( isset( $site[ $k ] ) && '' !== $site[ $k ] ) {
			$value                          = $site[ $k ];
			$filters[ 'theme_mod_' . $mod ] = function () use ( $value ) {
				return $value;
			};
		}
	}
	if ( ! empty( $site['blogdescription'] ) ) {
		$value                             = $site['blogdescription'];
		$filters['option_blogdescription'] = function () use ( $value ) {
			return $value;
		};
	}
	$filters['the_title'] = function ( $t, $post_id = 0 ) use ( $id, $title ) {
		return '' !== $title && (int) $post_id === (int) $id ? $title : $t;
	};
	foreach ( $filters as $tag => $cb ) {
		add_filter( $tag, $cb, 99, 2 );
	}
	$out = yalla_lms_in_locale(
		$locale,
		function () use ( $key, $id ) {
			return yalla_theme_elementor_layout( $key, $id );
		}
	);
	foreach ( $filters as $tag => $cb ) {
		remove_filter( $tag, $cb, 99 );
	}
	return is_array( $out ) ? $out : array();
}

/**
 * After the starter pages were made from Appearance › Yalla starter pages:
 * the site's other language comes with them.
 */
function yalla_theme_fill_after_starter() {
	if ( function_exists( 'yalla_lms_fill_translations' ) ) {
		yalla_lms_fill_translations();
	}
}
