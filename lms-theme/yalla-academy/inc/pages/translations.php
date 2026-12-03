<?php
/**
 * Yalla Academy pages in the site's other language: every page is written in
 * English and Arabic (yacp_t()), so with Yalla LMS's content translation a
 * page built in one gets its title, excerpt, search texts and content (blocks
 * or Elementor) in the other, and the Yalla Academy menus their labels.
 * Only what still says the built words is filled; whatever someone changed
 * or translated is kept.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * A page as built in one language: title, excerpt, SEO title and
 * description, blocks and Elementor data (JSON, '' without Elementor).
 *
 * @param string $key  Page key.
 * @param string $lang en or ar.
 * @return array|null
 */
function yacp_fill_build( $key, $lang ) {
	$was = yacp_lang();
	yacp_lang( $lang );
	$def = yacp_pages()[ $key ] ?? null;
	$out = null;
	if ( $def ) {
		list( $blocks, $el ) = yacp_build_content( $key );
		$out                 = array(
			'title'     => (string) $def['title'],
			'excerpt'   => (string) ( 'policy' === $def['layout'] ? yacp_policy_excerpt( $key ) : ( $def['excerpt'] ?? '' ) ),
			'seo_title' => (string) ( $def['seo'][0] ?? '' ),
			'seo_desc'  => (string) ( $def['seo'][1] ?? '' ),
			'content'   => (string) $blocks,
			'elementor' => null !== $el ? (string) wp_json_encode( $el ) : '',
		);
	}
	yacp_lang( $was );
	return $out;
}

/**
 * Fills the Yalla Academy pages and menus in a language (yalla_lms_fill_translations).
 *
 * @param int    $n      Items filled so far.
 * @param string $locale Locale.
 * @return int
 */
function yacp_fill_translations( $n, $locale ) {
	$target = function_exists( 'yalla_theme_fill_lang' ) ? yalla_theme_fill_lang( $locale ) : '';
	$map    = get_option( 'yac_setup_map', array() );
	if ( '' === $target || ! is_array( $map ) || ! $map || ! function_exists( 'yalla_lms_fill_translation' ) ) {
		return $n;
	}
	$source = 'ar' === $target ? 'en' : 'ar';
	$built  = '';
	foreach ( $map as $key => $id ) {
		$post = get_post( (int) $id );
		if ( ! $post || 'page' !== $post->post_type || (string) get_post_meta( $post->ID, '_yac_setup_key', true ) !== (string) $key ) {
			continue;
		}
		$from = yacp_fill_build( $key, $source );
		if ( ! $from ) {
			continue;
		}
		$stored_el = 'builder' === get_post_meta( $post->ID, '_elementor_edit_mode', true ) ? (string) get_post_meta( $post->ID, '_elementor_data', true ) : '';
		$same_text = '' !== trim( $from['content'] ) && yalla_theme_fill_same( $post->post_content, $from['content'] );
		$same_el   = '' !== $stored_el && '' !== $from['elementor'] && yalla_theme_fill_same( $stored_el, $from['elementor'] );
		// Built in the other language (or changed since): nothing to fill from here.
		if ( ! yalla_theme_fill_same( $post->post_title, $from['title'] ) && ! $same_text && ! $same_el ) {
			continue;
		}
		$built = $source;
		$to    = yalla_lms_in_locale(
			$locale,
			function () use ( $key, $target ) {
				return yacp_fill_build( $key, $target );
			}
		);
		if ( ! $to ) {
			continue;
		}
		$put = array();
		if ( yalla_theme_fill_same( $post->post_title, $from['title'] ) ) {
			$put['title'] = $to['title'];
		}
		if ( yalla_theme_fill_same( $post->post_excerpt, $from['excerpt'] ) ) {
			$put['excerpt'] = $to['excerpt'];
		}
		if ( yalla_theme_fill_same( (string) get_post_meta( $post->ID, '_yac_seo_title', true ), $from['seo_title'] ) ) {
			$put['seo_title'] = $to['seo_title'];
		}
		if ( yalla_theme_fill_same( (string) get_post_meta( $post->ID, '_yac_meta_desc', true ), $from['seo_desc'] ) ) {
			$put['seo_desc'] = $to['seo_desc'];
		}
		if ( $same_text ) {
			$put['content'] = $to['content'];
		}
		if ( $same_el && '' !== $to['elementor'] ) {
			$put['elementor'] = $to['elementor'];
		}
		if ( yalla_lms_fill_translation( $post->ID, $locale, $put ) ) {
			++$n;
		}
	}
	if ( '' === $built ) {
		return $n;
	}

	// The menus: label by label, in the same places.
	$was = yacp_lang();
	yacp_lang( $source );
	$from_menus = yacp_menus();
	yacp_lang( $target );
	$to_menus = yacp_menus();
	yacp_lang( $was );
	$labels = array();
	foreach ( $from_menus as $loc => $m ) {
		foreach ( $m['items'] as $i => $row ) {
			if ( isset( $to_menus[ $loc ]['items'][ $i ][0] ) && $to_menus[ $loc ]['items'][ $i ][0] !== $row[0] ) {
				$labels[ $row[0] ] = $to_menus[ $loc ]['items'][ $i ][0];
			}
		}
	}
	$ids = get_option( 'yac_setup_menus', array() );
	return $n + yalla_theme_fill_menus( is_array( $ids ) ? array_map( 'intval', $ids ) : array(), $labels, $locale );
}
add_filter( 'yalla_lms_fill_translations', 'yacp_fill_translations', 25, 2 );
