<?php
/**
 * Yalla Academy pages: the designed pages (home, Studio, Publishing, about,
 * contact), the simple and policy pages, their photos and menus. Built from
 * Appearance › Yalla Academy pages, and when the Yalla Academy template's
 * content is imported.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

foreach ( array( 'render', 'media', 'registry', 'content', 'policies', 'pages', 'front', 'translations' ) as $yacp_file ) {
	if ( is_readable( YALLA_AC_DIR . '/inc/pages/' . $yacp_file . '.php' ) ) {
		require_once YALLA_AC_DIR . '/inc/pages/' . $yacp_file . '.php';
	}
}
unset( $yacp_file );
if ( ! function_exists( 'yacp_pages' ) ) {
	return;
}
if ( is_admin() ) {
	require_once YALLA_AC_DIR . '/inc/pages/admin.php';
}

/**
 * Builds the Yalla Academy pages after the template's content import: pages
 * the import made (or that are missing) get the Yalla Academy version and join
 * the template content; the site's own pages are never touched.
 *
 * @param string $slug Template.
 * @param string $lang en or ar.
 * @param bool   $el   Build designed pages with Elementor.
 */
function yacp_after_template_import( $slug, $lang, $el ) {
	if ( 'yalla-academy' !== $slug ) {
		return;
	}
	yacp_lang( $lang );
	$use_el = function () use ( $el ) {
		return (bool) $el && yacp_elementor_on();
	};
	add_filter( 'yalla_ac_setup_use_elementor', $use_el );
	$demo  = class_exists( '\YallaLMS\Demo\Demo' );
	$media = yacp_media_import();
	if ( $demo && $media['added'] ) {
		foreach ( $media['ids'] as $id ) {
			if ( ! get_post_meta( $id, '_yalla_lms_demo', true ) ) {
				\YallaLMS\Demo\Demo::adopt( 'attachment', $id );
			}
		}
	}
	foreach ( yacp_pages() as $key => $def ) {
		$st = yacp_status( $key );
		if ( 'skip' === $st['state'] || 'dashboard' === $key || 'posts' === $def['layout'] ) {
			continue;
		}
		$own = $st['post'] && ! ( $demo && \YallaLMS\Demo\Demo::is_demo( $st['post']->ID ) );
		if ( $own && 'wpdraft' !== $st['state'] ) {
			continue;
		}
		$r = yacp_create( $key, (bool) $st['post'] );
		$p = $r['ok'] ? yacp_find( $key ) : null;
		if ( $p && $demo && ! \YallaLMS\Demo\Demo::is_demo( $p->ID ) ) {
			\YallaLMS\Demo\Demo::adopt( 'post', $p->ID );
		}
	}
	// The Journal: the posts page the import made, else ours.
	if ( ! get_option( 'page_for_posts' ) ) {
		$r = yacp_create( 'journal', false );
		$p = $r['ok'] ? yacp_find( 'journal' ) : null;
		if ( $p && $demo && ! \YallaLMS\Demo\Demo::is_demo( $p->ID ) ) {
			\YallaLMS\Demo\Demo::adopt( 'post', $p->ID );
		}
	}
	$before = get_option( 'yac_setup_menus', array() );
	yacp_setup_menus( true, true );
	foreach ( (array) get_option( 'yac_setup_menus', array() ) as $loc => $mid ) {
		if ( $demo && ( empty( $before[ $loc ] ) || (int) $before[ $loc ] !== (int) $mid ) ) {
			\YallaLMS\Demo\Demo::adopt( 'menu', $mid );
		}
	}
	yacp_theme_defaults();
	yacp_media_assign_extras();
	yacp_lms_design();
	remove_filter( 'yalla_ac_setup_use_elementor', $use_el );
	update_option( 'yac_setup_last_run', time(), false );
	flush_rewrite_rules( false );
}
add_action( 'yalla_theme_tpl_content_imported', 'yacp_after_template_import', 10, 3 );

/**
 * The Yalla LMS pages (sign-in, learning page, student dashboard) in the Yalla
 * Academy colours: light, the red brand colour, and the sign-in page's
 * headline beside its photo. The values they replace are kept once in
 * yac_lms_design_before.
 */
function yacp_lms_design() {
	if ( ! function_exists( 'yalla_lms' ) || ! yalla_lms()->settings() ) {
		return;
	}
	$s   = yalla_lms()->settings();
	$new = array(
		'design.default_theme' => 'Light',
		'design.brand_color'   => '#D4202B',
		'login.page_theme'     => 'Light',
		'login.page_layout'    => 'Image beside the form',
		'login.page_headline'  => yacp_t( 'Your app journey continues here.', 'رحلة تطبيقك تكمل من هنا.' ),
		'login.page_subtitle'  => yacp_t( 'Your courses, exams and certificates, on the web and in the app.', 'كورساتك وامتحاناتك وشهاداتك، على الموقع وفي التطبيق.' ),
	);
	if ( ! get_option( 'yac_lms_design_before' ) ) {
		$before = array();
		foreach ( array_keys( $new ) as $key ) {
			$before[ $key ] = $s->get( $key );
		}
		update_option( 'yac_lms_design_before', $before, false );
	}
	$s->update( $new );
}
