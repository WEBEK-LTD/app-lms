<?php
/**
 * After the Fluent template's sample content was imported: the look's own
 * pages (Levels, Placement test, Pricing) in the menus, and what the tickets
 * and the teachers' cards say. Everything made here joins the template
 * content, so "Remove template content" removes it too.
 *
 * @package Yalla
 */

use YallaLMS\Demo\Demo;

defined( 'ABSPATH' ) || exit;

/**
 * Finishes the import.
 *
 * @param string $slug Template.
 * @param string $lang en or ar.
 */
function yalla_fl_after_import( $slug, $lang ) {
	if ( 'fluent' !== $slug || ! class_exists( Demo::class ) || 'fluent' !== Demo::current_template() ) {
		return;
	}
	$switched = function_exists( 'switch_to_locale' ) && ( 'ar' === $lang ) !== ( 0 === strpos( determine_locale(), 'ar' ) ) && switch_to_locale( 'ar' === $lang ? 'ar' : 'en_US' );
	$data     = Demo::data( $lang, 'fluent' );
	$record   = Demo::record();
	$items    = isset( $record['items'] ) ? $record['items'] : array();

	// The tickets.
	$order = 0;
	foreach ( $data['courses'] as $name => $c ) {
		++$order;
		foreach ( isset( $items['posts']['yl_course'] ) ? $items['posts']['yl_course'] : array() as $id ) {
			// An import beside a course of the same address gets a number after it.
			if ( ! preg_match( '/^' . preg_quote( $name, '/' ) . '(-\d+)?$/', (string) get_post_field( 'post_name', $id ) ) ) {
				continue;
			}
			wp_update_post(
				array(
					'ID'         => $id,
					'menu_order' => $order,
				)
			);
			foreach ( isset( $c['ticket'] ) ? $c['ticket'] : array() as $k => $v ) {
				if ( '' !== $v ) {
					update_post_meta( $id, '_yalla_fl_' . $k, $v );
				}
			}
		}
	}

	// The teachers: their hello and tags, and their initials in the look's own type.
	foreach ( isset( $items['users'] ) ? $items['users'] : array() as $uid ) {
		$u = get_userdata( $uid );
		foreach ( $u ? $data['instructors'] : array() as $p ) {
			if ( $u->first_name === $p['first'] && $u->last_name === $p['last'] ) {
				update_user_meta( $uid, 'yalla_fl_hello', $p['hello'] );
				update_user_meta( $uid, 'yalla_fl_tags', $p['tags'] );
				delete_user_meta( $uid, 'yalla_photo' );
			}
		}
	}

	// The pages.
	$pages = array();
	yalla_theme_template_page_forget();
	foreach ( array(
		'levels'  => array( __( 'Levels', 'yalla' ), 'levels' ),
		'test'    => array( __( 'Placement test', 'yalla' ), 'placement-test' ),
		'pricing' => array( __( 'Pricing', 'yalla' ), 'pricing' ),
	) as $key => $p ) {
		$id = yalla_theme_template_page( 'yalla-fluent/page-' . $key . '.php' );
		if ( ! $id ) {
			$id = (int) wp_insert_post(
				array(
					'post_type'   => 'page',
					'post_status' => 'publish',
					'post_title'  => $p[0],
					'post_name'   => $p[1],
				)
			);
			if ( $id ) {
				update_post_meta( $id, '_wp_page_template', 'yalla-fluent/page-' . $key . '.php' );
				Demo::adopt( 'post', $id );
			}
		}
		$pages[ $key ] = array( $id, $p[0] );
	}
	yalla_theme_template_page_forget();

	// The menus the import made: these pages in place of the ones they carry by default.
	$locations = get_nav_menu_locations();
	$made      = array_map( 'intval', isset( $items['menus'] ) ? $items['menus'] : array() );
	$add       = function ( $menu, $page, $at, $parent_id = 0 ) {
		if ( $page[0] ) {
			wp_update_nav_menu_item(
				$menu,
				0,
				array(
					'menu-item-object-id' => $page[0],
					'menu-item-object'    => 'page',
					'menu-item-type'      => 'post_type',
					'menu-item-status'    => 'publish',
					'menu-item-title'     => $page[1],
					'menu-item-position'  => $at,
					'menu-item-parent-id' => $parent_id,
				)
			);
		}
	};
	if ( ! empty( $locations['primary'] ) && in_array( (int) $locations['primary'], $made, true ) ) {
		$menu    = (int) $locations['primary'];
		$teach   = yalla_theme_template_page( 'page-templates/instructors.php' );
		$journal = (int) get_option( 'page_for_posts' );
		foreach ( (array) wp_get_nav_menu_items( $menu ) as $it ) {
			if ( 'yl_course' !== $it->object ) {
				wp_delete_post( $it->ID, true );
			}
		}
		$add( $menu, $pages['levels'], 2 );
		$add( $menu, $pages['test'], 3 );
		$add( $menu, array( $teach, __( 'Teachers', 'yalla' ) ), 4 );
		$add( $menu, $pages['pricing'], 5 );
		$add( $menu, array( $journal, get_the_title( $journal ) ), 6 );
	}
	if ( ! empty( $locations['footer'] ) && in_array( (int) $locations['footer'], $made, true ) ) {
		foreach ( (array) wp_get_nav_menu_items( (int) $locations['footer'] ) as $it ) {
			if ( ! $it->menu_item_parent ) {
				$add( (int) $locations['footer'], $pages['levels'], 50, $it->ID );
				$add( (int) $locations['footer'], $pages['test'], 51, $it->ID );
				$add( (int) $locations['footer'], $pages['pricing'], 52, $it->ID );
				break;
			}
		}
	}
	delete_transient( 'yalla_theme_instructors' );
	yalla_fl_lms_design();
	if ( $switched ) {
		restore_previous_locale();
	}
}
add_action( 'yalla_theme_tpl_content_imported', 'yalla_fl_after_import', 10, 2 );

/**
 * The Yalla LMS pages (sign-in, learning page, student dashboard) in Fluent's
 * colours: light, the blue, and the sign-in page's headline beside its photo.
 * The values they replace are kept once in yalla_fl_lms_before.
 */
function yalla_fl_lms_design() {
	if ( ! function_exists( 'yalla_lms' ) || ! yalla_lms()->settings() ) {
		return;
	}
	$s   = yalla_lms()->settings();
	$new = array(
		'design.default_theme' => 'Light',
		'design.brand_color'   => '#2B3DE0',
		'login.page_theme'     => 'Light',
		'login.page_layout'    => 'Image beside the form',
		'login.page_headline'  => __( 'Welcome back. Say hello.', 'yalla' ),
		'login.page_subtitle'  => __( 'Your classes, your daily practice and your certificates are here.', 'yalla' ),
	);
	if ( ! get_option( 'yalla_fl_lms_before' ) ) {
		$before = array();
		foreach ( array_keys( $new ) as $key ) {
			$before[ $key ] = $s->get( $key );
		}
		update_option( 'yalla_fl_lms_before', $before, false );
	}
	$s->update( $new );
}

/**
 * Another template was applied, or the earlier design came back: the Yalla LMS
 * settings Fluent changed go back to what they were.
 *
 * @param string $slug Template.
 */
function yalla_fl_lms_restore( $slug = '' ) {
	$before = get_option( 'yalla_fl_lms_before' );
	if ( 'fluent' === $slug || ! is_array( $before ) || ! function_exists( 'yalla_lms' ) || ! yalla_lms()->settings() ) {
		return;
	}
	yalla_lms()->settings()->update( $before );
	delete_option( 'yalla_fl_lms_before' );
}
add_action( 'yalla_theme_tpl_applied', 'yalla_fl_lms_restore' );
add_action(
	'yalla_theme_tpl_restored',
	function () {
		yalla_fl_lms_restore();
	}
);
