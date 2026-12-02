<?php
/**
 * Theme setup: supports, menus, image sizes.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

yalla_ac_when(
	'after_setup_theme',
	function () {
		add_theme_support( 'title-tag' );
		add_theme_support( 'automatic-feed-links' );
		add_theme_support( 'post-thumbnails' );
		add_theme_support( 'responsive-embeds' );
		add_theme_support( 'align-wide' );
		add_theme_support( 'editor-styles' );
		add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script', 'navigation-widgets' ) );
		add_theme_support(
			'custom-logo',
			array(
				'height'      => 104,
				'width'       => 104,
				'flex-height' => true,
				'flex-width'  => true,
			)
		);

		add_editor_style( 'yalla-academy/assets/css/editor.css' );

		register_nav_menus(
			array(
				'footer_program' => __( 'Yalla Academy footer: column 1', 'yalla' ),
				'footer_academy' => __( 'Yalla Academy footer: column 2', 'yalla' ),
				'footer_support' => __( 'Yalla Academy footer: column 3', 'yalla' ),
				'footer_legal'   => __( 'Yalla Academy footer: bottom bar', 'yalla' ),
			)
		);
	}
);

/* Content width for embeds. */
$GLOBALS['content_width'] = 760; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- WordPress's own content width global.

/* Body classes. */
add_filter(
	'body_class',
	function ( $classes ) {
		$classes[] = 'yac';
		$classes[] = 'yac-header--' . yalla_ac_header_mode();
		return $classes;
	}
);

/* Excerpt tuning. */
add_filter(
	'excerpt_length',
	function () {
		return 24;
	}
);
add_filter(
	'excerpt_more',
	function () {
		return '…';
	}
);

/**
 * Fallback for the primary menu when none is assigned.
 */
function yalla_ac_menu_fallback() {
	$links = array(
		home_url( '/' ) => __( 'Home', 'yalla' ),
	);
	$blog  = (int) get_option( 'page_for_posts' );
	if ( $blog ) {
		$links[ get_permalink( $blog ) ] = get_the_title( $blog );
	}
	echo '<ul class="yac-nav__list">';
	foreach ( $links as $url => $label ) {
		echo '<li class="menu-item"><a href="' . esc_url( $url ) . '">' . esc_html( $label ) . '</a></li>';
	}
	echo '</ul>';
}

/*
 * Menu highlight for custom post types. WordPress marks the posts page ("Journal") as
 * current_page_parent on every non-page request, so a course or product would light up the blog item.
 * Keep that class for blog requests only, and mark the item that links to the post type's archive instead.
 */
add_filter(
	'nav_menu_css_class',
	function ( $classes, $item ) {
		$posts_page = (int) get_option( 'page_for_posts' );
		$is_blog    = is_home() || is_singular( 'post' ) || is_category() || is_tag() || is_author() || is_date();
		if ( ! $is_blog && $posts_page && 'post_type' === $item->type && $posts_page === (int) $item->object_id ) {
			$classes = array_values( array_diff( $classes, array( 'current_page_parent', 'current-menu-parent', 'current-menu-ancestor' ) ) );
		}

		static $archive_urls = null;
		if ( null === $archive_urls ) {
			$archive_urls = array();
			$type         = '';
			if ( is_singular() && ! is_singular( array( 'post', 'page', 'attachment' ) ) ) {
				$type = get_post_type();
			} elseif ( is_tax() ) {
				$tax  = get_taxonomy( get_queried_object()->taxonomy ?? '' );
				$type = $tax && ! empty( $tax->object_type[0] ) ? $tax->object_type[0] : '';
			}
			if ( $type && 'post' !== $type ) {
				$link = get_post_type_archive_link( $type );
				if ( $link ) {
					$archive_urls[] = untrailingslashit( $link );
				}
				if ( 'yl_course' === $type && function_exists( 'yalla_theme_courses_url' ) ) {
					$archive_urls[] = untrailingslashit( yalla_theme_courses_url() );
				}
			}
		}
		if ( $archive_urls && ! empty( $item->url ) && in_array( untrailingslashit( strtok( $item->url, '?#' ) ), $archive_urls, true ) && ! in_array( 'current_page_parent', $classes, true ) ) {
			$classes[] = 'current_page_parent';
		}
		return $classes;
	},
	20,
	2
);
