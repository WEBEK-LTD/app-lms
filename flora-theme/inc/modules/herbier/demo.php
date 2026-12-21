<?php
/**
 * The Herbier demo (Flora Admin › Demo, modes hb-all, hb-site, hb-shop):
 * the full Kech Flora catalogue (demo/catalog-full.json, every product),
 * every page and journal entry of demo/majorelle/, its menus and settings,
 * then Spectrum (the colours of every photograph), the catalogue numbers,
 * and the shop switched to Herbier.
 *
 * Pages, journal, menus and settings are imported by the Majorelle demo's
 * steps (one content source for both templates: pages hold their sections
 * in _yf_mj_sections); Herbier adds its own steps around them. Without the
 * Majorelle module, Herbier's own page and journal steps are used.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_HB_DEMO_PREFIX = 'hb-';

/**
 * Is a Herbier demo import running in this request?
 *
 * @param bool|null $set Set the flag.
 * @return bool
 */
function yf_hb_demo_running( $set = null ) {
	static $on = false;
	if ( null !== $set ) {
		$on = (bool) $set;
	}
	return $on;
}

/**
 * The full catalogue while the Herbier demo runs.
 *
 * @param string $file Catalogue file.
 * @return string
 */
function yf_hb_demo_catalog_file( $file ) {
	if ( yf_hb_demo_running() && is_readable( YF_DIR . 'demo/catalog-full.json' ) ) {
		return YF_DIR . 'demo/catalog-full.json';
	}
	return $file;
}
add_filter( 'yf_demo_catalog_file', 'yf_hb_demo_catalog_file', 20 );

/**
 * The Herbier modes.
 *
 * @param array $modes Modes.
 * @return array
 */
function yf_hb_demo_modes( $modes ) {
	$modes['hb-all']  = __( 'Herbier demo — everything (every product, every page, Spectrum)', 'yalla-flora' );
	$modes['hb-site'] = __( 'Herbier demo — pages, journal, menus and settings', 'yalla-flora' );
	$modes['hb-shop'] = __( 'Herbier demo — every product, photograph and colour', 'yalla-flora' );
	return $modes;
}
add_filter( 'yf_demo_modes', 'yf_hb_demo_modes' );

/**
 * The plan of a Herbier mode.
 *
 * @param array|null $plan Plan.
 * @param string     $mode Mode.
 * @return array|null
 */
function yf_hb_demo_plan( $plan, $mode ) {
	if ( 0 !== strpos( (string) $mode, YF_HB_DEMO_PREFIX ) ) {
		return $plan;
	}
	yf_hb_demo_running( true );
	$kind = substr( (string) $mode, strlen( YF_HB_DEMO_PREFIX ) );
	$out  = array();
	if ( function_exists( 'yf_mj_demo_plan_steps' ) ) {
		$was = function_exists( 'yf_mj_demo_running' ) ? yf_mj_demo_running() : false;
		if ( function_exists( 'yf_mj_demo_running' ) ) {
			yf_mj_demo_running( true );
		}
		$base = yf_mj_demo_plan_steps( 'mj-' . $kind );
		if ( function_exists( 'yf_mj_demo_running' ) ) {
			yf_mj_demo_running( $was );
		}
		unset( $base['finish'], $base['mj_tones'] );
		foreach ( $base as $k => $v ) {
			$out[ $k ] = $v;
			if ( 'mj_settings' === $k ) {
				// The next step switches to Herbier: don't name Majorelle here.
				$out[ $k ]['label'] = __( 'Settings and delivery zones', 'yalla-flora' );
				$out['hb_settings'] = array(
					'label' => __( 'The Herbier template', 'yalla-flora' ),
					'total' => 1,
					'batch' => 1,
				);
			}
		}
	} else {
		$out = yf_hb_demo_own_plan( $kind );
	}
	if ( 'site' !== $kind && yf_wc() ) {
		$out['hb_spectrum'] = array(
			'label' => __( 'Spectrum: the colours of every photograph', 'yalla-flora' ),
			'total' => max( 1, count( yf_demo_products() ) ),
			'batch' => 12,
		);
		$out['hb_cutouts'] = array(
			'label' => __( 'Cut-outs: each bouquet lifted off its white or black ground', 'yalla-flora' ),
			'total' => max( 1, count( yf_demo_products() ) ),
			'batch' => 4,
		);
	}
	$out['finish'] = array(
		'label' => __( 'Finishing', 'yalla-flora' ),
		'total' => 1,
		'batch' => 1,
	);
	return $out;
}
add_filter( 'yf_demo_plan', 'yf_hb_demo_plan', 10, 2 );

/**
 * Herbier's own plan (when the Majorelle module is not there).
 *
 * @param string $kind all | site | shop.
 * @return array
 */
function yf_hb_demo_own_plan( $kind ) {
	$shop = array();
	if ( yf_wc() ) {
		$shop = array(
			'terms'    => array(
				'label' => __( 'Categories and occasions', 'yalla-flora' ),
				'total' => 1,
				'batch' => 1,
			),
			'products' => array(
				'label' => __( 'Products', 'yalla-flora' ),
				'total' => count( yf_demo_products() ),
				'batch' => YF_DEMO_PRODUCT_BATCH,
			),
			'images'   => array(
				'label' => __( 'Photographs', 'yalla-flora' ),
				'total' => yf_demo_image_units(),
				'batch' => YF_DEMO_IMAGE_BATCH,
			),
		);
	}
	$site = array(
		'hb_pages'    => array(
			'label' => __( 'Pages', 'yalla-flora' ),
			'total' => max( 1, count( yf_hb_demo_keys( 'pages' ) ) ),
			'batch' => 8,
		),
		'hb_posts'    => array(
			'label' => __( 'Journal', 'yalla-flora' ),
			'total' => max( 1, count( yf_hb_demo_keys( 'posts' ) ) ),
			'batch' => 8,
		),
		'hb_settings' => array(
			'label' => __( 'The Herbier template', 'yalla-flora' ),
			'total' => 1,
			'batch' => 1,
		),
		'marketing'   => array(
			'label' => __( 'Popups, flash sale and offers', 'yalla-flora' ),
			'total' => 1,
			'batch' => 1,
		),
	);
	if ( 'shop' === $kind ) {
		return $shop;
	}
	if ( 'site' === $kind ) {
		return $site;
	}
	return $shop + $site;
}

/**
 * Runs a Herbier step; Majorelle's content steps and the theme's shared
 * steps run as they are, with the full catalogue switched on.
 *
 * @param array|null $r      Result.
 * @param string     $step   Step.
 * @param int        $offset First unit.
 * @param array      $def    Definition.
 * @param string     $mode   Mode.
 * @return array|null
 */
function yf_hb_demo_step( $r, $step, $offset, $def, $mode ) {
	if ( 0 !== strpos( (string) $mode, YF_HB_DEMO_PREFIX ) ) {
		return $r;
	}
	yf_hb_demo_running( true );
	if ( function_exists( 'yf_mj_demo_running' ) ) {
		yf_mj_demo_running( true );
	}
	if ( 0 === strpos( (string) $step, 'mj_' ) && function_exists( 'yf_mj_demo_step' ) ) {
		return yf_mj_demo_step( $r, $step, $offset, $def, 'mj-' . substr( (string) $mode, strlen( YF_HB_DEMO_PREFIX ) ) );
	}
	switch ( $step ) {
		case 'hb_pages':
			return yf_hb_demo_pages( $offset, (int) $def['batch'] );
		case 'hb_posts':
			return yf_hb_demo_posts( $offset, (int) $def['batch'] );
		case 'hb_settings':
			return yf_hb_demo_settings();
		case 'hb_spectrum':
			$res = yf_hb_spectrum_rebuild( $offset, (int) $def['batch'] );
			return array(
				'done'  => (int) $res['done'],
				'notes' => array(),
			);
		case 'hb_cutouts':
			$res = yf_hb_cutout_rebuild( $offset, (int) $def['batch'] );
			return array(
				'done'  => (int) $res['done'],
				'notes' => array(),
			);
		case 'finish':
			$res = yf_demo_finish( $mode );
			yf_hb_number_products();
			yf_hb_demo_photo_only();
			delete_transient( 'yf_hb_strip' );
			if ( function_exists( 'yf_mj_demo_finish' ) ) {
				yf_mj_demo_finish();
			}
			return $res;
	}
	return $r; // terms, products, images, marketing: the demo module's own.
}
add_filter( 'yf_demo_step', 'yf_hb_demo_step', 9, 5 );

/**
 * Herbier on, and the shop's time zone set to Morocco's when the site still
 * runs on UTC (the living clock tells the shop's time).
 *
 * @return array{done:int,notes:string[]}
 */
function yf_hb_demo_settings() {
	$notes = array();
	if ( ! function_exists( 'yf_mj_demo_settings' ) ) {
		$r     = yf_demo_import_settings();
		$notes = (array) $r['notes'];
		$file  = YF_DIR . 'demo/majorelle/settings.php';
		$opts  = is_readable( $file ) ? (array) include $file : array();
		yf_demo_set_opts( $opts );
	}
	yf_demo_set_opts( array( 'design.template' => 'herbier' ) );
	$tz = (string) get_option( 'timezone_string' );
	if ( '' === $tz || 'UTC' === $tz ) {
		yf_demo_set_option( 'timezone_string', 'Africa/Casablanca' );
	}
	return array(
		'done'  => 1,
		'notes' => $notes,
	);
}

/* ------------------------------------------------- without the Majorelle module */

/**
 * Keys of the demo pages or posts (files in demo/majorelle/<kind>/).
 *
 * @param string $kind pages | posts.
 * @return string[]
 */
function yf_hb_demo_keys( $kind ) {
	$keys = array();
	foreach ( (array) glob( YF_DIR . 'demo/majorelle/' . ( 'posts' === $kind ? 'posts' : 'pages' ) . '/*.php' ) as $f ) {
		$keys[] = basename( (string) $f, '.php' );
	}
	usort(
		$keys,
		function ( $a, $b ) {
			return ( 'home' === $b ) - ( 'home' === $a ) ?: strcmp( $a, $b );
		}
	);
	return $keys;
}

/**
 * A content file in the theme importer's page shape.
 *
 * @param array  $c       Content file.
 * @param string $content Field holding the text ('' for none).
 * @return array
 */
function yf_hb_demo_shape( array $c, $content = '' ) {
	$out = array();
	foreach ( array( 'en', 'fr', 'ar' ) as $l ) {
		$out[ $l ] = array(
			'title'   => str_replace( array( '{', '}' ), '', yf_demo_text( $c['title'] ?? array(), $l ) ),
			'slug'    => yf_demo_text( $c['slug'] ?? array(), $l ),
			'excerpt' => yf_demo_text( $c['excerpt'] ?? array(), $l ),
			'desc'    => yf_demo_text( $c['seo']['desc'] ?? array(), $l ),
			'content' => '' !== $content ? yf_demo_text( $c[ $content ] ?? array(), $l ) : '',
		);
	}
	return $out;
}

/**
 * Pages (their sections stay in the files: the page keeps its demo key).
 *
 * @param int $offset Offset.
 * @param int $limit  Batch.
 * @return array{done:int,notes:string[]}
 */
function yf_hb_demo_pages( $offset, $limit ) {
	$notes = array();
	$keys  = yf_hb_demo_keys( 'pages' );
	$done  = 0;
	foreach ( array_slice( $keys, $offset, $limit ) as $i => $key ) {
		$c = yf_hb_content_file( 'pages', $key );
		if ( '' === yf_demo_text( $c['title'] ?? array(), 'en' ) ) {
			continue;
		}
		$id = yf_demo_upsert_page( $key, yf_hb_demo_shape( $c ), ( $offset + $i + 1 ) * 10, $notes );
		if ( ! $id ) {
			continue;
		}
		wp_update_post(
			array(
				'ID'           => $id,
				'post_content' => '',
			)
		);
		update_post_meta( $id, '_yf_mj_sections', isset( $c['sections'] ) ? array_values( (array) $c['sections'] ) : array() );
		++$done;
	}
	if ( $offset + $limit >= count( $keys ) ) {
		foreach ( $keys as $key ) {
			$c = yf_hb_content_file( 'pages', $key );
			if ( ! empty( $c['parent'] ) ) {
				$id     = yf_demo_page_id( $key );
				$parent = yf_demo_page_id( (string) $c['parent'] );
				if ( $id && $parent && $id !== $parent ) {
					wp_update_post(
						array(
							'ID'          => $id,
							'post_parent' => $parent,
						)
					);
				}
			}
		}
		foreach ( array(
			'page_on_front'              => 'home',
			'page_for_posts'             => 'journal',
			'wp_page_for_privacy_policy' => 'privacy',
		) as $opt => $key ) {
			$id = yf_demo_page_id( $key );
			if ( $id ) {
				yf_demo_set_option( $opt, $id );
			}
		}
		yf_demo_set_option( 'show_on_front', 'page' );
		if ( yf_wc() ) {
			yf_demo_wc_pages( $notes );
		}
	}
	return array(
		'done'  => $done,
		'notes' => $notes,
	);
}

/**
 * Journal entries.
 *
 * @param int $offset Offset.
 * @param int $limit  Batch.
 * @return array{done:int,notes:string[]}
 */
function yf_hb_demo_posts( $offset, $limit ) {
	$notes = array();
	$done  = 0;
	// WordPress's untouched "Hello world!" goes to the trash with the import
	// (Majorelle's own function; removing the demo brings it back).
	if ( 0 === (int) $offset && function_exists( 'yf_mj_demo_hide_hello' ) ) {
		yf_mj_demo_hide_hello();
	}
	foreach ( array_slice( yf_hb_demo_keys( 'posts' ), $offset, $limit ) as $key ) {
		$c     = yf_hb_content_file( 'posts', $key );
		$shape = yf_hb_demo_shape( $c, 'body' );
		if ( '' === $shape['en']['title'] ) {
			continue;
		}
		$id   = yf_demo_find_post( 'post', 'post:' . $key );
		$post = array(
			'post_type'    => 'post',
			'post_status'  => 'publish',
			'post_title'   => $shape['en']['title'],
			'post_name'    => sanitize_title( '' !== $shape['en']['slug'] ? $shape['en']['slug'] : $key ),
			'post_content' => $shape['en']['content'],
			'post_excerpt' => $shape['en']['excerpt'],
		);
		if ( ! empty( $c['date'] ) && preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $c['date'] ) ) {
			$post['post_date'] = $c['date'] . ' 09:00:00';
		}
		if ( $id ) {
			$post['ID'] = $id;
		}
		$res = $id ? wp_update_post( wp_slash( $post ), true ) : wp_insert_post( wp_slash( $post ), true );
		if ( is_wp_error( $res ) || ! $res ) {
			continue;
		}
		$id = (int) $res;
		update_post_meta( $id, '_yf_demo', 'post:' . $key );
		yf_demo_track_post( $id, 'post' );
		foreach ( array( 'title', 'excerpt', 'content' ) as $f ) {
			$map = array();
			foreach ( yf_demo_extra_langs() as $l ) {
				$map[ $l ] = $shape[ $l ][ $f ];
			}
			yf_demo_tr_post_meta( $id, $f, $map, true );
		}
		if ( ! empty( $c['sections'] ) ) {
			update_post_meta( $id, '_yf_mj_sections', array_values( (array) $c['sections'] ) );
		}
		$img = ! empty( $c['image'] ) ? yf_hb_image_id( $c['image'] ) : 0;
		if ( $img ) {
			set_post_thumbnail( $id, $img );
		}
		++$done;
	}
	return array(
		'done'  => $done,
		'notes' => $notes,
	);
}

/**
 * Demo products whose cut-out takes part of the bouquet with the ground
 * (white paper on a white ground) are shown as photographs on their own
 * ground: their "Photograph, not cut-out" box is ticked, which the owner can
 * untick. The rim score cannot tell these apart (white grounds all keep a
 * light rim), so the list is the demo's own.
 */
function yf_hb_demo_photo_only() {
	$slugs = (array) apply_filters( 'yf_hb_demo_photo_only', array( 'bouquet-of-25-red-roses' ) );
	foreach ( $slugs as $slug ) {
		$p = get_page_by_path( sanitize_title( $slug ), OBJECT, 'product' );
		if ( $p && '' === (string) get_post_meta( $p->ID, '_yf_hb_photo', true ) ) {
			update_post_meta( $p->ID, '_yf_hb_photo', '1' );
		}
	}
	yf_hb_rows_bump();
}
