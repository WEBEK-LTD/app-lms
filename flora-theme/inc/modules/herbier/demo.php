<?php
/**
 * The Herbier demo: the full Kech Flora catalogue (demo/catalog-full.json,
 * every product), every page and journal entry of demo/majorelle/, its
 * menus and settings, then Spectrum (the colours of every photograph) and
 * the catalogue numbers. It is offered in Flora Admin › Demo as its own
 * mode and switches the shop to the Herbier template at the end.
 *
 * It reuses the theme's import steps (products, images, marketing) through
 * the yf_demo_modes / yf_demo_plan / yf_demo_run_step filters; when the
 * shared per-template importer lands, these become its "herbier" entry.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_HB_DEMO = 'herbier';

/**
 * Is a Herbier demo import running in this request?
 *
 * @param bool|null $set Set the flag (CLI and tests).
 * @return bool
 */
function yf_hb_demo_running( $set = null ) {
	static $on = false;
	if ( null !== $set ) {
		$on = (bool) $set;
	}
	// phpcs:ignore WordPress.Security.NonceVerification.Missing -- checked by the demo module before any step runs.
	return $on || ( wp_doing_ajax() && isset( $_POST['mode'] ) && YF_HB_DEMO === sanitize_key( wp_unslash( $_POST['mode'] ) ) );
}

/**
 * The Herbier demo in the list of import modes.
 *
 * @param array $modes Modes.
 * @return array
 */
function yf_hb_demo_modes( $modes ) {
	$modes[ YF_HB_DEMO ] = __( 'Herbier template — the full catalogue, every page and journal entry', 'yalla-flora' );
	return $modes;
}
add_filter( 'yf_demo_modes', 'yf_hb_demo_modes' );

/**
 * The full catalogue replaces the short one while the Herbier demo runs.
 *
 * @param array $cat Catalogue.
 * @return array
 */
function yf_hb_demo_catalog( $cat ) {
	if ( ! yf_hb_demo_running() ) {
		return $cat;
	}
	$file = YF_DIR . 'demo/catalog-full.json';
	$raw  = is_readable( $file ) ? file_get_contents( $file ) : ''; // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- local theme file.
	$full = $raw ? json_decode( $raw, true ) : null;
	if ( ! is_array( $full ) ) {
		return $cat;
	}
	foreach ( array( 'categories', 'products', 'banners', 'occasions' ) as $k ) {
		$full[ $k ] = isset( $full[ $k ] ) && is_array( $full[ $k ] ) ? array_values( $full[ $k ] ) : array();
	}
	return $full;
}
add_filter( 'yf_demo_catalog', 'yf_hb_demo_catalog', 5 );

/**
 * Keys of the Herbier demo pages (every file in demo/majorelle/pages/),
 * parents first.
 *
 * @return string[]
 */
function yf_hb_demo_page_keys() {
	$keys = array();
	foreach ( (array) glob( YF_DIR . 'demo/majorelle/pages/*.php' ) as $f ) {
		$keys[] = basename( (string) $f, '.php' );
	}
	$order = array( 'home', 'about', 'atelier', 'occasions' );
	usort(
		$keys,
		function ( $a, $b ) use ( $order ) {
			$ia = array_search( $a, $order, true );
			$ib = array_search( $b, $order, true );
			$ia = false === $ia ? 99 : $ia;
			$ib = false === $ib ? 99 : $ib;
			return $ia === $ib ? strcmp( $a, $b ) : $ia <=> $ib;
		}
	);
	return $keys;
}

/**
 * Journal entries of the demo.
 *
 * @return string[]
 */
function yf_hb_demo_post_keys() {
	$keys = array();
	foreach ( (array) glob( YF_DIR . 'demo/majorelle/posts/*.php' ) as $f ) {
		$keys[] = basename( (string) $f, '.php' );
	}
	sort( $keys );
	return $keys;
}

/**
 * The Herbier demo's steps.
 *
 * @param array  $plan Plan.
 * @param string $mode Mode.
 * @return array
 */
function yf_hb_demo_plan( $plan, $mode ) {
	if ( YF_HB_DEMO !== $mode ) {
		return $plan;
	}
	$out = array();
	foreach ( array( 'terms', 'products', 'images' ) as $k ) {
		if ( isset( $plan[ $k ] ) ) {
			$out[ $k ] = $plan[ $k ];
		}
	}
	$out['hb_pages']    = array(
		'label' => __( 'Pages (Herbier)', 'yalla-flora' ),
		'total' => count( yf_hb_demo_page_keys() ),
		'batch' => 8,
	);
	$out['hb_posts']    = array(
		'label' => __( 'Journal', 'yalla-flora' ),
		'total' => max( 1, count( yf_hb_demo_post_keys() ) ),
		'batch' => 5,
	);
	$out['hb_menus']    = array(
		'label' => __( 'Menus', 'yalla-flora' ),
		'total' => 1,
		'batch' => 1,
	);
	$out['hb_settings'] = array(
		'label' => __( 'Settings and delivery', 'yalla-flora' ),
		'total' => 1,
		'batch' => 1,
	);
	if ( isset( $plan['marketing'] ) || function_exists( 'yf_demo_import_marketing' ) ) {
		$out['marketing'] = array(
			'label' => __( 'Popups, flash sale and offers', 'yalla-flora' ),
			'total' => 1,
			'batch' => 1,
		);
	}
	if ( yf_wc() ) {
		$out['hb_spectrum'] = array(
			'label' => __( 'Spectrum: the colours of every photograph', 'yalla-flora' ),
			'total' => max( 1, (int) wp_count_posts( 'product' )->publish + 200 ),
			'batch' => 12,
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
 * Runs the Herbier steps.
 *
 * @param array|null $r      Result.
 * @param string     $step   Step.
 * @param int        $offset Offset.
 * @param array      $def    Definition.
 * @param string     $mode   Mode.
 * @return array|null
 */
function yf_hb_demo_run_step( $r, $step, $offset, $def, $mode ) {
	if ( null !== $r || YF_HB_DEMO !== $mode ) {
		return $r;
	}
	yf_hb_demo_running( true );
	switch ( $step ) {
		case 'hb_pages':
			return yf_hb_demo_import_pages( $offset, (int) $def['batch'] );
		case 'hb_posts':
			return yf_hb_demo_import_posts( $offset, (int) $def['batch'] );
		case 'hb_menus':
			return yf_hb_demo_import_menus();
		case 'hb_settings':
			return yf_hb_demo_import_settings();
		case 'hb_spectrum':
			$res = yf_hb_spectrum_rebuild( $offset, (int) $def['batch'] );
			yf_hb_number_products();
			return array(
				'done'  => $res['done'],
				'notes' => array(),
			);
		case 'finish':
			yf_hb_demo_finish();
			return null; // The theme's own finishing runs too.
	}
	return null;
}
add_filter( 'yf_demo_run_step', 'yf_hb_demo_run_step', 10, 5 );

/**
 * Converts a content file (pages/posts) to the shape the theme's page
 * importer reads: en/fr/ar => title, slug, excerpt, desc, content.
 *
 * @param array  $c       Content file.
 * @param string $content Field holding the text ('' for none).
 * @return array
 */
function yf_hb_demo_shape( array $c, $content = '' ) {
	$out = array();
	foreach ( array( 'en', 'fr', 'ar' ) as $l ) {
		$out[ $l ] = array(
			'title'   => isset( $c['title'][ $l ] ) ? str_replace( array( '{', '}' ), '', (string) $c['title'][ $l ] ) : '',
			'slug'    => isset( $c['slug'][ $l ] ) ? (string) $c['slug'][ $l ] : '',
			'excerpt' => isset( $c['excerpt'][ $l ] ) ? (string) $c['excerpt'][ $l ] : '',
			'desc'    => isset( $c['seo']['desc'][ $l ] ) ? (string) $c['seo']['desc'][ $l ] : '',
			'content' => '' !== $content && isset( $c[ $content ][ $l ] ) ? (string) $c[ $content ][ $l ] : '',
		);
	}
	return $out;
}

/**
 * Imports a batch of pages.
 *
 * @param int $offset Offset.
 * @param int $limit  Batch.
 * @return array{done:int,notes:string[]}
 */
function yf_hb_demo_import_pages( $offset, $limit ) {
	$notes = array();
	$keys  = yf_hb_demo_page_keys();
	$done  = 0;
	foreach ( array_slice( $keys, $offset, $limit ) as $i => $key ) {
		$c = yf_hb_content_file( 'pages', $key );
		if ( empty( $c['title']['en'] ) ) {
			continue;
		}
		$shape = yf_hb_demo_shape( $c );
		$id    = yf_demo_upsert_page( $key, $shape, ( $offset + $i + 1 ) * 10, $notes );
		if ( ! $id ) {
			continue;
		}
		// The page is drawn from its sections: no text of another template stays in it.
		wp_update_post(
			array(
				'ID'           => $id,
				'post_content' => '',
			)
		);
		foreach ( yf_demo_extra_langs() as $lang ) {
			delete_post_meta( $id, '_yf_tr_' . $lang . '_content' );
		}
		update_post_meta( $id, '_yf_page_key', $key );
		update_post_meta( $id, '_yf_sections_src', 'majorelle' );
		if ( ! empty( $c['seo']['title'] ) && is_array( $c['seo']['title'] ) ) {
			foreach ( array( 'en', 'fr', 'ar' ) as $lang ) {
				if ( ! empty( $c['seo']['title'][ $lang ] ) ) {
					$mk = function_exists( 'yf_seo_meta_key' ) ? yf_seo_meta_key( 'title', $lang ) : ( 'en' === $lang ? '_yf_seo_title' : '_yf_seo_title_' . $lang );
					update_post_meta( $id, $mk, wp_slash( (string) $c['seo']['title'][ $lang ] ) );
				}
			}
		}
		if ( ! empty( $c['parent'] ) ) {
			$parent = yf_demo_page_id( (string) $c['parent'] );
			if ( $parent && $parent !== $id ) {
				wp_update_post(
					array(
						'ID'          => $id,
						'post_parent' => $parent,
					)
				);
			}
		}
		$img = ! empty( $c['image'] ) ? yf_hb_image_id( $c['image'] ) : 0;
		if ( $img ) {
			set_post_thumbnail( $id, $img );
		}
		++$done;
	}
	if ( $offset + $limit >= count( $keys ) ) {
		// Second pass for parents created after their children, the front page, the journal and the WooCommerce pages.
		foreach ( $keys as $key ) {
			$c = yf_hb_content_file( 'pages', $key );
			if ( ! empty( $c['parent'] ) ) {
				$id     = yf_demo_page_id( $key );
				$parent = yf_demo_page_id( (string) $c['parent'] );
				if ( $id && $parent && (int) wp_get_post_parent_id( $id ) !== $parent ) {
					wp_update_post(
						array(
							'ID'          => $id,
							'post_parent' => $parent,
						)
					);
				}
			}
		}
		$home = yf_demo_page_id( 'home' );
		if ( $home ) {
			yf_demo_set_option( 'show_on_front', 'page' );
			yf_demo_set_option( 'page_on_front', $home );
		}
		$journal = yf_demo_page_id( 'journal' );
		if ( $journal ) {
			yf_demo_set_option( 'page_for_posts', $journal );
		}
		$privacy = yf_demo_page_id( 'privacy' );
		if ( $privacy ) {
			yf_demo_set_option( 'wp_page_for_privacy_policy', $privacy );
		}
		if ( yf_wc() ) {
			yf_demo_wc_pages( $notes );
			$terms = yf_demo_page_id( 'terms' );
			if ( $terms ) {
				yf_demo_set_option( 'woocommerce_terms_page_id', $terms );
			}
		}
	}
	return array(
		'done'  => $done,
		'notes' => $notes,
	);
}

/**
 * The journal's category for an entry (created with its translations).
 *
 * @param array $name Translated name.
 * @return int Term id.
 */
function yf_hb_demo_category( array $name ) {
	$en = isset( $name['en'] ) ? (string) $name['en'] : '';
	if ( '' === $en ) {
		return 0;
	}
	$t = get_term_by( 'slug', sanitize_title( $en ), 'category' );
	if ( ! $t ) {
		$res = wp_insert_term( $en, 'category', array( 'slug' => sanitize_title( $en ) ) );
		if ( is_wp_error( $res ) ) {
			return 0;
		}
		$tid = (int) $res['term_id'];
		update_term_meta( $tid, '_yf_demo', 'cat:' . sanitize_title( $en ) );
		yf_demo_track_term( $tid, 'category' );
	} else {
		$tid = (int) $t->term_id;
	}
	yf_demo_tr_term_meta( $tid, 'name', $name, true );
	return $tid;
}

/**
 * Imports a batch of journal entries.
 *
 * @param int $offset Offset.
 * @param int $limit  Batch.
 * @return array{done:int,notes:string[]}
 */
function yf_hb_demo_import_posts( $offset, $limit ) {
	$notes = array();
	$done  = 0;
	foreach ( array_slice( yf_hb_demo_post_keys(), $offset, $limit ) as $key ) {
		$c = yf_hb_content_file( 'posts', $key );
		if ( empty( $c['title']['en'] ) ) {
			continue;
		}
		$shape = yf_hb_demo_shape( $c, 'body' );
		$id    = yf_demo_find_post( 'post', 'post:' . $key );
		$post  = array(
			'post_type'      => 'post',
			'post_status'    => 'publish',
			'post_title'     => $shape['en']['title'],
			'post_name'      => sanitize_title( '' !== $shape['en']['slug'] ? $shape['en']['slug'] : $key ),
			'post_content'   => $shape['en']['content'],
			'post_excerpt'   => $shape['en']['excerpt'],
			'comment_status' => 'closed',
		);
		if ( ! empty( $c['date'] ) && preg_match( '/^\d{4}-\d{2}-\d{2}$/', (string) $c['date'] ) ) {
			$post['post_date'] = $c['date'] . ' 09:00:00';
		}
		if ( $id ) {
			$post['ID'] = $id;
		}
		$res = $id ? wp_update_post( wp_slash( $post ), true ) : wp_insert_post( wp_slash( $post ), true );
		if ( is_wp_error( $res ) || ! $res ) {
			/* translators: %s: title */
			$notes[] = sprintf( __( 'Journal entry “%s” was not saved.', 'yalla-flora' ), $shape['en']['title'] );
			continue;
		}
		$id = (int) $res;
		update_post_meta( $id, '_yf_demo', 'post:' . $key );
		yf_demo_track_post( $id, 'post' );
		$orig = (string) get_post_field( 'post_name', $id );
		foreach ( array( 'title', 'excerpt', 'content' ) as $f ) {
			$map = array();
			foreach ( yf_demo_extra_langs() as $l ) {
				$map[ $l ] = $shape[ $l ][ $f ];
			}
			yf_demo_tr_post_meta( $id, $f, $map, true );
		}
		$slugs = array();
		foreach ( yf_demo_extra_langs() as $l ) {
			$slugs[ $l ] = '' !== $shape[ $l ]['slug'] ? yf_demo_tr_slug( $shape[ $l ]['slug'], $l, 'post', $id, $orig ) : '';
		}
		yf_demo_tr_post_meta( $id, 'slug', $slugs, true );
		$seo = array();
		foreach ( array( 'en', 'fr', 'ar' ) as $l ) {
			$seo[ $l ] = $shape[ $l ]['desc'];
		}
		yf_demo_seo_desc( $id, $seo );
		if ( ! empty( $c['category'] ) && is_array( $c['category'] ) ) {
			$tid = yf_hb_demo_category( $c['category'] );
			if ( $tid ) {
				wp_set_post_categories( $id, array( $tid ) );
			}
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
 * A Majorelle menu item in the theme importer's shape.
 *
 * @param array $it Item.
 * @return array|null
 */
function yf_hb_demo_menu_item( array $it ) {
	$link = isset( $it['link'] ) ? (string) $it['link'] : '';
	$out  = array(
		'label' => isset( $it['label'] ) ? (array) $it['label'] : array(),
	);
	if ( ! empty( $it['mega'] ) ) {
		$out['mega'] = (int) $it['mega'];
	}
	$p = explode( ':', $link, 2 );
	switch ( $p[0] ) {
		case 'page':
			$out['page'] = $p[1];
			break;
		case 'wc':
			$out['wc'] = $p[1];
			break;
		case 'cat':
			$out['cat'] = $p[1];
			break;
		case 'tag':
			$out['tag'] = $p[1];
			break;
		default:
			$url = yf_hb_link( $link );
			if ( '' === $url ) {
				return null;
			}
			$out['url'] = $url;
	}
	if ( ! empty( $it['children'] ) && is_array( $it['children'] ) ) {
		$out['children'] = array_values( array_filter( array_map( 'yf_hb_demo_menu_item', $it['children'] ) ) );
	}
	return $out;
}

/**
 * The demo's menus.
 *
 * @return array{done:int,notes:string[]}
 */
function yf_hb_demo_import_menus() {
	$file  = YF_DIR . 'demo/majorelle/menus.php';
	$menus = is_readable( $file ) ? (array) include $file : array();
	$locs  = get_theme_mod( 'nav_menu_locations', array() );
	$locs  = is_array( $locs ) ? $locs : array();
	$done  = 0;
	$notes = array();
	foreach ( $menus as $loc => $m ) {
		if ( empty( $m['items'] ) || ! is_array( $m['items'] ) ) {
			continue;
		}
		$menu_id = yf_demo_menu( (string) $loc, (string) ( $m['name'] ?? $loc ) );
		if ( ! $menu_id ) {
			continue;
		}
		yf_demo_menu_items( $menu_id, array_values( array_filter( array_map( 'yf_hb_demo_menu_item', $m['items'] ) ) ), 0 );
		$locs[ $loc ] = $menu_id;
		++$done;
	}
	if ( $done ) {
		yf_demo_set_mod( 'nav_menu_locations', $locs );
	}
	return array(
		'done'  => $done,
		'notes' => $notes,
	);
}

/**
 * Settings: the theme's demo settings (shop identity, WooCommerce,
 * delivery zones), then the Majorelle demo's, then Herbier on, the shop's
 * time zone set to Morocco's when the site still runs on UTC.
 *
 * @return array{done:int,notes:string[]}
 */
function yf_hb_demo_import_settings() {
	$r    = yf_demo_import_settings();
	$file = YF_DIR . 'demo/majorelle/settings.php';
	$opts = is_readable( $file ) ? (array) include $file : array();
	$opts['design.template'] = 'herbier';
	yf_demo_set_opts( $opts );
	$tz = (string) get_option( 'timezone_string' );
	if ( '' === $tz || 'UTC' === $tz ) {
		yf_demo_set_option( 'timezone_string', 'Africa/Casablanca' );
	}
	return array(
		'done'  => 1,
		'notes' => (array) $r['notes'],
	);
}

/**
 * Last step: the catalogue numbers and the colour strip.
 */
function yf_hb_demo_finish() {
	yf_hb_number_products();
	delete_transient( 'yf_hb_strip' );
}
