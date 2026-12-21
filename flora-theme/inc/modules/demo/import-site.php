<?php
/**
 * Demo import, site part: pages (English in the page, French and Arabic in
 * the i18n module's meta), the WooCommerce pages, menus, and settings
 * (shop identity, languages, delivery zones and slots, home sections, SEO).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The demo pages, in menu order (files demo/content/pages/<key>.php).
 *
 * @return string[]
 */
function yf_demo_page_keys() {
	return array( 'home', 'about', 'contact', 'faq', 'delivery', 'weddings', 'corporate', 'privacy', 'terms', 'refund', 'shipping', 'cookies' );
}

/**
 * Creates or updates the pages, then the WooCommerce pages, the front page
 * and the privacy and terms pages.
 *
 * @return array{done:int,notes:string[]}
 */
function yf_demo_import_pages() {
	$notes = array();
	$done  = 0;
	$order = 0;
	foreach ( yf_demo_page_keys() as $key ) {
		$c = yf_demo_content( 'pages/' . $key );
		if ( empty( $c['en']['title'] ) ) {
			continue;
		}
		$order += 10;
		$id     = yf_demo_upsert_page( $key, $c, $order, $notes );
		if ( $id ) {
			++$done;
		}
	}
	$home = yf_demo_page_id( 'home' );
	if ( $home ) {
		yf_demo_set_option( 'show_on_front', 'page' );
		yf_demo_set_option( 'page_on_front', $home );
	}
	$privacy = yf_demo_page_id( 'privacy' );
	if ( $privacy ) {
		yf_demo_set_option( 'wp_page_for_privacy_policy', $privacy );
	}
	if ( yf_wc() ) {
		$done += yf_demo_wc_pages( $notes );
		$terms = yf_demo_page_id( 'terms' );
		if ( $terms ) {
			yf_demo_set_option( 'woocommerce_terms_page_id', $terms );
		}
	}
	return array(
		'done'  => $done,
		'notes' => $notes,
	);
}

/**
 * Creates or updates one page from its content file.
 *
 * @param string $key   Page key.
 * @param array  $c     Content: en/fr/ar => title, slug, excerpt, desc, content; template.
 * @param int    $order Menu order.
 * @param array  $notes Notes (by reference).
 * @return int Page ID or 0.
 */
function yf_demo_upsert_page( $key, array $c, $order, array &$notes ) {
	$en   = $c['en'];
	$slug = sanitize_title( (string) ( $en['slug'] ?? $en['title'] ) );
	$id   = yf_demo_page_id( $key );
	if ( ! $id ) {
		$other = get_page_by_path( $slug, OBJECT, 'page' );
		if ( $other && ! yf_demo_is_ours( $other->ID ) && 'trash' !== $other->post_status ) {
			/* translators: %s: page title */
			$notes[] = sprintf( __( 'Kept your own page “%s” (same address); the demo page was not added.', 'yalla-flora' ), $other->post_title );
			return 0;
		}
	}
	$post = array(
		'post_type'      => 'page',
		'post_status'    => 'publish',
		'post_title'     => (string) $en['title'],
		'post_name'      => $slug,
		// The home page stays empty so the sections module draws it (yf_sections_home_needed()).
		'post_content'   => 'home' === $key ? '' : trim( (string) ( $en['content'] ?? '' ) ),
		'post_excerpt'   => (string) ( $en['excerpt'] ?? '' ),
		'menu_order'     => (int) $order,
		'comment_status' => 'closed',
		'ping_status'    => 'closed',
	);
	if ( $id ) {
		$post['ID'] = $id;
	}
	$res = $id ? wp_update_post( wp_slash( $post ), true ) : wp_insert_post( wp_slash( $post ), true );
	if ( is_wp_error( $res ) || ! $res ) {
		/* translators: 1: page title, 2: error */
		$notes[] = sprintf( __( 'Page “%1$s” was not saved: %2$s', 'yalla-flora' ), $en['title'], is_wp_error( $res ) ? $res->get_error_message() : '' );
		return 0;
	}
	$id = (int) $res;
	update_post_meta( $id, '_yf_demo', 'page:' . $key );
	if ( ! empty( $c['template'] ) ) {
		update_post_meta( $id, '_wp_page_template', sanitize_text_field( (string) $c['template'] ) );
	}
	yf_demo_track_post( $id, 'page' );
	yf_demo_page_translations( $id, $c, true );
	return $id;
}

/**
 * Writes a page's French and Arabic title, excerpt, content and slug, and
 * its SEO description in every language.
 *
 * @param int   $id   Page.
 * @param array $c    Content file.
 * @param bool  $ours Whether the demo made the page.
 */
function yf_demo_page_translations( $id, array $c, $ours ) {
	$orig = (string) get_post_field( 'post_name', $id );
	$map  = array(
		'title'   => array(),
		'excerpt' => array(),
		'content' => array(),
		'slug'    => array(),
	);
	foreach ( yf_demo_extra_langs() as $lang ) {
		$l                        = isset( $c[ $lang ] ) && is_array( $c[ $lang ] ) ? $c[ $lang ] : array();
		$map['title'][ $lang ]   = (string) ( $l['title'] ?? '' );
		$map['excerpt'][ $lang ] = (string) ( $l['excerpt'] ?? '' );
		$map['content'][ $lang ] = trim( (string) ( $l['content'] ?? '' ) );
		$want                     = (string) ( $l['slug'] ?? $l['title'] ?? '' );
		$map['slug'][ $lang ]    = '' !== $want ? yf_demo_tr_slug( $want, $lang, 'post', $id, $orig ) : '';
	}
	foreach ( $map as $field => $values ) {
		yf_demo_tr_post_meta( $id, $field, $values, $ours );
	}
	if ( $ours ) {
		$seo = array();
		foreach ( array_merge( array( 'en' ), yf_demo_extra_langs() ) as $lang ) {
			$seo[ $lang ] = (string) ( $c[ $lang ]['desc'] ?? '' );
		}
		yf_demo_seo_desc( $id, $seo );
	}
}

/**
 * The WooCommerce pages: kept when the shop has them (only missing
 * translations are added), created when missing.
 *
 * @param array $notes Notes (by reference).
 * @return int Pages handled.
 */
function yf_demo_wc_pages( array &$notes ) {
	$texts = yf_demo_content( 'wc-pages' );
	$pages = array(
		'shop'      => array( 'woocommerce_shop_page_id', '' ),
		'cart'      => array( 'woocommerce_cart_page_id', '[woocommerce_cart]' ),
		'checkout'  => array( 'woocommerce_checkout_page_id', '[woocommerce_checkout]' ),
		'myaccount' => array( 'woocommerce_myaccount_page_id', '[woocommerce_my_account]' ),
	);
	$done  = 0;
	foreach ( $pages as $k => $def ) {
		$c   = isset( $texts[ $k ] ) && is_array( $texts[ $k ] ) ? $texts[ $k ] : array();
		$pid = (int) get_option( $def[0] );
		if ( $pid && 'publish' === get_post_status( $pid ) && 'page' === get_post_type( $pid ) ) {
			$ours = yf_demo_is_ours( $pid );
			if ( $c ) {
				yf_demo_page_translations( $pid, $c, $ours );
			}
			++$done;
			continue;
		}
		if ( ! $c ) {
			continue;
		}
		$c['en']['content'] = $def[1];
		$id                 = yf_demo_upsert_page( 'wc-' . $k, $c, 0, $notes );
		if ( $id ) {
			yf_demo_set_option( $def[0], $id );
			++$done;
		}
	}
	return $done;
}

/* --------------------------------------------------------------------- menus */

/**
 * Creates or refills the demo menus and puts them in their places.
 *
 * @return array{done:int,notes:string[]}
 */
function yf_demo_import_menus() {
	$notes = array();
	$done  = 0;
	$menus = yf_demo_content( 'menus' );
	$locs  = get_theme_mod( 'nav_menu_locations', array() );
	$locs  = is_array( $locs ) ? $locs : array();
	foreach ( $menus as $loc => $m ) {
		if ( empty( $m['items'] ) || ! is_array( $m['items'] ) ) {
			continue;
		}
		$menu_id = yf_demo_menu( (string) $loc, (string) ( $m['name'] ?? $loc ) );
		if ( ! $menu_id ) {
			/* translators: %s: menu location */
			$notes[] = sprintf( __( 'The %s menu could not be created.', 'yalla-flora' ), $loc );
			continue;
		}
		yf_demo_menu_items( $menu_id, $m['items'], 0 );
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
 * The demo's menu for a location: found (and emptied) or created.
 *
 * @param string $loc  Location key.
 * @param string $name Menu name.
 * @return int Menu term ID.
 */
function yf_demo_menu( $loc, $name ) {
	$found = get_terms(
		array(
			'taxonomy'   => 'nav_menu',
			'hide_empty' => false,
			'fields'     => 'ids',
			'meta_query' => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query
				array(
					'key'   => '_yf_demo',
					'value' => 'menu:' . $loc,
				),
			),
		)
	);
	if ( ! is_wp_error( $found ) && $found ) {
		$menu_id = (int) $found[0];
		foreach ( (array) wp_get_nav_menu_items( $menu_id, array( 'post_status' => 'any' ) ) as $item ) {
			if ( is_object( $item ) ) {
				wp_delete_post( (int) $item->ID, true );
			}
		}
	} else {
		$menu_id = wp_create_nav_menu( $name );
		if ( is_wp_error( $menu_id ) ) {
			$menu_id = wp_create_nav_menu( $name . ' · ' . gmdate( 'His' ) );
		}
		if ( is_wp_error( $menu_id ) ) {
			return 0;
		}
		update_term_meta( (int) $menu_id, '_yf_demo', 'menu:' . $loc );
	}
	yf_demo_track_term( (int) $menu_id, 'nav_menu' );
	return (int) $menu_id;
}

/**
 * Adds menu items (and their children), with their labels in each language.
 * Items whose page or category does not exist are left out.
 *
 * @param int   $menu_id Menu.
 * @param array $items   Item definitions.
 * @param int   $parent  Parent item.
 * @param int   $pos     Running position in the whole menu (by reference).
 */
function yf_demo_menu_items( $menu_id, array $items, $parent, &$pos = 0 ) {
	foreach ( $items as $it ) {
		if ( ! is_array( $it ) ) {
			continue;
		}
		$label = (array) ( $it['label'] ?? array() );
		$args  = array(
			'menu-item-title'     => yf_demo_text( $label, 'en' ),
			'menu-item-status'    => 'publish',
			'menu-item-parent-id' => (int) $parent,
			'menu-item-position'  => ++$pos,
		);
		if ( ! empty( $it['page'] ) ) {
			$pid = yf_demo_page_id( (string) $it['page'] );
			if ( ! $pid ) {
				continue;
			}
			$args += array(
				'menu-item-type'      => 'post_type',
				'menu-item-object'    => 'page',
				'menu-item-object-id' => $pid,
			);
		} elseif ( ! empty( $it['wc'] ) ) {
			$pid = function_exists( 'wc_get_page_id' ) ? (int) wc_get_page_id( (string) $it['wc'] ) : 0;
			if ( $pid <= 0 || 'publish' !== get_post_status( $pid ) ) {
				continue;
			}
			$args += array(
				'menu-item-type'      => 'post_type',
				'menu-item-object'    => 'page',
				'menu-item-object-id' => $pid,
			);
		} elseif ( ! empty( $it['cat'] ) || ! empty( $it['tag'] ) ) {
			$tax  = ! empty( $it['cat'] ) ? 'product_cat' : 'product_tag';
			$term = yf_demo_term( (string) ( ! empty( $it['cat'] ) ? $it['cat'] : $it['tag'] ), $tax );
			if ( ! $term ) {
				continue;
			}
			$args += array(
				'menu-item-type'      => 'taxonomy',
				'menu-item-object'    => $tax,
				'menu-item-object-id' => (int) $term->term_id,
			);
		} elseif ( ! empty( $it['url'] ) ) {
			$args += array(
				'menu-item-type' => 'custom',
				'menu-item-url'  => esc_url_raw( (string) $it['url'] ),
			);
		} else {
			continue;
		}
		$item_id = wp_update_nav_menu_item( $menu_id, 0, $args );
		if ( is_wp_error( $item_id ) || ! $item_id ) {
			continue;
		}
		foreach ( yf_demo_extra_langs() as $lang ) {
			$t = yf_demo_text( $label, $lang );
			if ( '' !== $t ) {
				update_post_meta( $item_id, '_yf_tr_' . $lang . '_title', wp_slash( $t ) );
			}
		}
		if ( ! empty( $it['mega'] ) ) {
			update_post_meta( $item_id, '_yf_mega', 1 );
			update_post_meta( $item_id, '_yf_mega_cols', max( 2, min( 5, (int) $it['mega'] ) ) );
		}
		if ( ! empty( $it['children'] ) && is_array( $it['children'] ) ) {
			yf_demo_menu_items( $menu_id, $it['children'], (int) $item_id, $pos );
		}
	}
}

/* ------------------------------------------------------------------ settings */

/**
 * Shop identity, languages, delivery, the home sections, SEO and the
 * WooCommerce store options.
 *
 * @return array{done:int,notes:string[]}
 */
function yf_demo_import_settings() {
	$notes = array();
	$c     = yf_demo_content( 'settings' );
	$opts  = isset( $c['settings'] ) && is_array( $c['settings'] ) ? $c['settings'] : array();

	// Home sections: order and visibility, and their texts in three languages.
	$home = yf_demo_content( 'home' );
	if ( ! empty( $home['order'] ) && is_array( $home['order'] ) ) {
		$rows = array();
		foreach ( $home['order'] as $id => $on ) {
			$rows[] = array(
				'id' => sanitize_key( $id ),
				'on' => (bool) $on,
			);
		}
		$opts['sections.home'] = $rows;
	}
	if ( ! empty( $home['sections'] ) && is_array( $home['sections'] ) ) {
		yf_demo_set_data( 'demo_home', $home['sections'] );
	}

	// The social image: the catalogue's homepage hero, when it was imported.
	$og = yf_demo_find_post( 'attachment', 'img:banner:hero-home' );
	if ( $og ) {
		$opts['seo.og_image'] = $og;
	}
	// This is the Atelier demo: its pages and settings come with its template
	// (the other demos switch to theirs the same way; put back on removal).
	$opts['design.template'] = 'atelier';
	yf_demo_set_opts( $opts );

	// Delivery zones: the delivery module's own Morocco preset.
	if ( function_exists( 'yf_delivery_default_zones' ) ) {
		yf_demo_set_data( 'zones', yf_delivery_default_zones() );
	} else {
		$notes[] = __( 'The delivery module is not active: zones were not set.', 'yalla-flora' );
	}

	// WordPress and WooCommerce.
	foreach ( (array) ( $c['options'] ?? array() ) as $name => $value ) {
		yf_demo_set_option( (string) $name, $value );
	}
	if ( yf_wc() ) {
		foreach ( (array) ( $c['woocommerce'] ?? array() ) as $name => $value ) {
			yf_demo_set_option( (string) $name, $value );
		}
		// A new WooCommerce store starts in "Coming soon" mode, which hides the
		// shop pages the demo just filled. Open the store (put back on removal).
		if ( 'yes' === get_option( 'woocommerce_coming_soon' ) ) {
			yf_demo_set_option( 'woocommerce_coming_soon', 'no' );
		}
		// The demo's pages say "pay the courier in cash": with no payment
		// method enabled yet, cash on delivery is (put back on removal).
		if ( ! yf_demo_any_gateway_on() ) {
			$cod            = (array) get_option( 'woocommerce_cod_settings', array() );
			$cod['enabled'] = 'yes';
			$cod           += array(
				'title'       => __( 'Cash on delivery', 'yalla-flora' ),
				'description' => __( 'Pay the courier in cash when the flowers arrive.', 'yalla-flora' ),
			);
			yf_demo_set_option( 'woocommerce_cod_settings', $cod );
		}
	}
	return array(
		'done'  => 1,
		'notes' => $notes,
	);
}

/**
 * Last step: caches and address maps.
 *
 * @param string $mode Import mode.
 * @return array{done:int,notes:string[]}
 */
function yf_demo_finish( $mode ) {
	$log           = &yf_demo_log();
	$log['runs'][] = array(
		'time' => time(),
		'mode' => (string) $mode,
		'user' => get_current_user_id(),
	);
	$log['runs']   = array_slice( $log['runs'], -10 );
	yf_demo_flush_caches();
	/**
	 * After a demo import finished.
	 *
	 * @param string $mode all | site | shop.
	 */
	do_action( 'yf_demo_imported', $mode );
	return array(
		'done'  => 1,
		'notes' => array(),
	);
}

/**
 * Drops the caches the demo content touches.
 */
function yf_demo_flush_caches() {
	if ( function_exists( 'yf_i18n_flush_slugs' ) ) {
		yf_i18n_flush_slugs();
	}
	if ( function_exists( 'yf_sections_cache_flush' ) ) {
		yf_sections_cache_flush();
	}
	if ( function_exists( 'wc_delete_product_transients' ) ) {
		wc_delete_product_transients();
	}
	delete_transient( 'wc_products_onsale' );
	if ( function_exists( 'wc_recount_all_terms' ) ) {
		wc_recount_all_terms();
	}
	foreach ( array( 'flash', 'gifts', 'offers', 'popups' ) as $t ) {
		if ( function_exists( 'yf_marketing_items_flush' ) ) {
			yf_marketing_items_flush( $t );
		}
	}
	/**
	 * Fires once the demo is in, for each template to forget the lists it keeps
	 * (they may have been read half-way through the import).
	 */
	do_action( 'yf_demo_caches_flush' );
	flush_rewrite_rules( false );
}
