<?php
/**
 * Majorelle demo: Flora Admin › Demo offers it next to the Atelier demo
 * ("Majorelle — …" modes). It runs through the demo module's step runner
 * and log, so "Remove demo content" removes it too.
 *
 * Sources (docs/MAJORELLE.md):
 *   demo/catalog-full.json (demo/catalog.json while the full one is missing)
 *   demo/majorelle/pages/<key>.php, posts/<slug>.php, menus.php, home.php, settings.php
 *   demo/images/, demo/images/banners-hd/
 *
 * Pages keep their sections in `_yf_mj_sections`; their text is also written
 * as plain content (and its French and Arabic translations), so search,
 * feeds and the Atelier template still have it.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Whether a Majorelle import is being run (catalogue switch).
 *
 * @param bool|null $set Set.
 * @return bool
 */
function yf_mj_demo_running( $set = null ) {
	static $on = false;
	if ( null !== $set ) {
		$on = (bool) $set;
	}
	return $on;
}

/**
 * The full catalogue while Majorelle imports.
 *
 * @param string $file File.
 * @return string
 */
function yf_mj_demo_catalog_file( $file ) {
	if ( yf_mj_demo_running() && is_readable( YF_DIR . 'demo/catalog-full.json' ) ) {
		return YF_DIR . 'demo/catalog-full.json';
	}
	return $file;
}
add_filter( 'yf_demo_catalog_file', 'yf_mj_demo_catalog_file' );

/**
 * The Majorelle modes.
 *
 * @param array $modes Modes.
 * @return array
 */
function yf_mj_demo_modes( $modes ) {
	$modes['mj-all']  = __( 'Majorelle demo — everything (every product, every page)', 'yalla-flora' );
	$modes['mj-site'] = __( 'Majorelle demo — pages, journal, menus and settings', 'yalla-flora' );
	$modes['mj-shop'] = __( 'Majorelle demo — every product and photograph', 'yalla-flora' );
	return $modes;
}
add_filter( 'yf_demo_modes', 'yf_mj_demo_modes' );

/**
 * A Majorelle content file (demo/majorelle/<name>.php).
 *
 * @param string $name Name (a-z, 0-9, -, /).
 * @return array
 */
function yf_mj_demo_content( $name ) {
	$name = preg_replace( '#[^a-z0-9/_-]#', '', strtolower( (string) $name ) );
	$file = YF_DIR . 'demo/majorelle/' . $name . '.php';
	$v    = is_readable( $file ) ? include $file : array();
	return is_array( $v ) ? $v : array();
}

/**
 * Keys of the Majorelle pages (files in demo/majorelle/pages/), the home
 * page first and parents before their children.
 *
 * @return string[]
 */
function yf_mj_demo_page_keys() {
	$keys = array();
	foreach ( (array) glob( YF_DIR . 'demo/majorelle/pages/*.php' ) as $f ) {
		$keys[] = basename( $f, '.php' );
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
 * Slugs of the Majorelle posts.
 *
 * @return string[]
 */
function yf_mj_demo_post_keys() {
	$keys = array();
	foreach ( (array) glob( YF_DIR . 'demo/majorelle/posts/*.php' ) as $f ) {
		$keys[] = basename( $f, '.php' );
	}
	sort( $keys );
	return $keys;
}

/**
 * The plan of a Majorelle mode.
 *
 * @param array|null $plan Plan.
 * @param string     $mode Mode.
 * @return array|null
 */
function yf_mj_demo_plan( $plan, $mode ) {
	if ( 0 !== strpos( (string) $mode, 'mj-' ) ) {
		return $plan;
	}
	$was = yf_mj_demo_running();
	yf_mj_demo_running( true );
	$plan = yf_mj_demo_plan_steps( $mode );
	yf_mj_demo_running( $was );
	return $plan;
}
add_filter( 'yf_demo_plan', 'yf_mj_demo_plan', 10, 2 );

/**
 * The steps of a Majorelle mode (with the full catalogue counted).
 *
 * @param string $mode Mode.
 * @return array
 */
function yf_mj_demo_plan_steps( $mode ) {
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
			'mj_cutouts' => array(
				'label' => __( 'Cut-outs and colours', 'yalla-flora' ),
				'total' => count( yf_demo_products() ),
				'batch' => 12,
			),
		);
	}
	$site = array(
		'mj_pages'    => array(
			'label' => __( 'Pages', 'yalla-flora' ),
			'total' => max( 1, count( yf_mj_demo_page_keys() ) ),
			'batch' => 8,
		),
		'mj_posts'    => array(
			'label' => __( 'Journal', 'yalla-flora' ),
			'total' => max( 1, count( yf_mj_demo_post_keys() ) ),
			'batch' => 8,
		),
		'mj_menus'    => array(
			'label' => __( 'Menus', 'yalla-flora' ),
			'total' => 1,
			'batch' => 1,
		),
		'mj_settings' => array(
			'label' => __( 'Settings, delivery zones and the Majorelle template', 'yalla-flora' ),
			'total' => 1,
			'batch' => 1,
		),
		'marketing'   => array(
			'label' => __( 'Popups, flash sale and offers', 'yalla-flora' ),
			'total' => 1,
			'batch' => 1,
		),
	);
	$finish = array(
		'finish' => array(
			'label' => __( 'Finishing', 'yalla-flora' ),
			'total' => 1,
			'batch' => 1,
		),
	);
	if ( 'mj-shop' === $mode ) {
		return $shop + $finish;
	}
	if ( 'mj-site' === $mode ) {
		return $site + $finish;
	}
	return $shop + $site + $finish;
}

/**
 * Runs a Majorelle step (shared steps go back to the demo module, with the
 * full catalogue switched on).
 *
 * @param array|null $r      Result.
 * @param string     $step   Step.
 * @param int        $offset First unit.
 * @param array      $def    Definition.
 * @param string     $mode   Mode.
 * @return array|null
 */
function yf_mj_demo_step( $r, $step, $offset, $def, $mode ) {
	if ( 0 !== strpos( (string) $mode, 'mj-' ) ) {
		return $r;
	}
	yf_mj_demo_running( true );
	switch ( $step ) {
		case 'mj_cutouts':
			return yf_mj_demo_cutouts( $offset, (int) $def['batch'] );
		case 'mj_pages':
			return yf_mj_demo_pages( $offset, (int) $def['batch'] );
		case 'mj_posts':
			return yf_mj_demo_posts( $offset, (int) $def['batch'] );
		case 'mj_menus':
			return yf_mj_demo_menus();
		case 'mj_settings':
			return yf_mj_demo_settings();
		case 'finish':
			$res = yf_demo_finish( $mode );
			yf_mj_demo_finish();
			return $res;
	}
	return $r; // terms, products, images, marketing: the demo module's own.
}
add_filter( 'yf_demo_step', 'yf_mj_demo_step', 10, 5 );

/**
 * Builds the cut-out and reads the colour of every demo product, a batch
 * at a time (see inc/core/image-tools.php).
 *
 * @param int $offset First product.
 * @param int $batch  How many.
 * @return array{done:int,notes:string[]}
 */
function yf_mj_demo_cutouts( $offset, $batch ) {
	$ids = get_posts(
		array(
			'post_type'        => 'product',
			'post_status'      => 'any',
			'numberposts'      => $batch,
			'offset'           => $offset,
			'orderby'          => 'ID',
			'order'            => 'ASC',
			'fields'           => 'ids',
			'meta_key'         => '_yf_demo', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
			'suppress_filters' => true,
		)
	);
	$cut = 0;
	foreach ( $ids as $id ) {
		yf_img_rgb( (int) $id );
		$cut += yf_img_product_cutout( (int) $id, true ) ? 1 : 0;
	}
	return array(
		'done'  => max( 1, count( $ids ) ),
		'notes' => array(),
	);
}

/**
 * The text of a list of sections in one language, as plain HTML (the page's
 * content for search, feeds and the other template).
 *
 * @param array  $sections Sections.
 * @param string $lang     Language.
 * @return string
 */
function yf_mj_demo_flatten( array $sections, $lang ) {
	$t   = function ( $v ) use ( $lang ) {
		if ( is_array( $v ) ) {
			return isset( $v[ $lang ] ) ? (string) $v[ $lang ] : '';
		}
		return is_scalar( $v ) && 'en' === $lang ? (string) $v : '';
	};
	$out = '';
	foreach ( $sections as $s ) {
		if ( ! is_array( $s ) ) {
			continue;
		}
		$title = trim( str_replace( array( '{', '}' ), '', $t( $s['title'] ?? '' ) ) );
		if ( '' !== $title && 'hero' !== ( $s['type'] ?? '' ) ) {
			$out .= '<h2>' . esc_html( $title ) . "</h2>\n";
		}
		foreach ( array( 'lead', 'text' ) as $k ) {
			$v = trim( $t( $s[ $k ] ?? '' ) );
			if ( '' !== $v ) {
				$out .= '<p>' . esc_html( wp_strip_all_tags( $v ) ) . "</p>\n";
			}
		}
		$body = trim( $t( $s['body'] ?? '' ) );
		if ( '' !== $body ) {
			$out .= ( false === strpos( $body, '<' ) ? wpautop( $body ) : $body ) . "\n";
		}
		foreach ( (array) ( $s['items'] ?? array() ) as $it ) {
			if ( ! is_array( $it ) ) {
				continue;
			}
			if ( isset( $it['q'] ) ) {
				$out .= '<h3>' . esc_html( $t( $it['q'] ) ) . "</h3>\n" . wpautop( $t( $it['a'] ?? '' ) ) . "\n";
				continue;
			}
			$it_t = trim( str_replace( array( '{', '}' ), '', $t( $it['title'] ?? '' ) ) );
			$it_b = trim( wp_strip_all_tags( $t( $it['body'] ?? '' ) ) );
			if ( '' !== $it_t || '' !== $it_b ) {
				$out .= '<p>' . ( '' !== $it_t ? '<strong>' . esc_html( $it_t ) . '</strong>' . ( '' !== $it_b ? ' — ' : '' ) : '' ) . esc_html( $it_b ) . "</p>\n";
			}
		}
		if ( ! empty( $s['rows'] ) && is_array( $s['rows'] ) ) {
			$out .= "<table>\n";
			if ( ! empty( $s['head'] ) ) {
				$out .= '<thead><tr>' . implode( '', array_map( function ( $h ) use ( $t ) { return '<th>' . esc_html( $t( $h ) ) . '</th>'; }, (array) $s['head'] ) ) . "</tr></thead>\n"; // phpcs:ignore Generic.Functions.OpeningFunctionBraceKernighanRitchie
			}
			$out .= '<tbody>';
			foreach ( $s['rows'] as $row ) {
				$out .= '<tr>' . implode( '', array_map( function ( $c ) use ( $t ) { return '<td>' . esc_html( $t( $c ) ) . '</td>'; }, (array) $row ) ) . '</tr>'; // phpcs:ignore Generic.Functions.OpeningFunctionBraceKernighanRitchie
			}
			$out .= "</tbody></table>\n";
		}
	}
	return trim( $out );
}

/**
 * The first photograph a list of sections shows (for the featured image).
 *
 * @param array $sections Sections.
 * @return int
 */
function yf_mj_demo_first_image( array $sections ) {
	foreach ( $sections as $s ) {
		$refs = array();
		if ( ! empty( $s['image'] ) ) {
			$refs[] = $s['image'];
		}
		if ( ! empty( $s['images'] ) && is_array( $s['images'] ) ) {
			$refs = array_merge( $refs, $s['images'] );
		}
		foreach ( $refs as $ref ) {
			$id = yf_mj_image_id( $ref );
			if ( $id ) {
				return $id;
			}
		}
	}
	return 0;
}

/**
 * The SEO title and description of a page or post, in every language.
 *
 * @param int   $id  Post.
 * @param array $seo title, desc (language maps).
 */
function yf_mj_demo_seo( $id, array $seo ) {
	if ( ! empty( $seo['desc'] ) && is_array( $seo['desc'] ) ) {
		yf_demo_seo_desc( $id, $seo['desc'] );
	}
	if ( ! empty( $seo['title'] ) && is_array( $seo['title'] ) && function_exists( 'yf_seo_meta_key' ) ) {
		foreach ( $seo['title'] as $lang => $text ) {
			$text = trim( wp_strip_all_tags( (string) $text ) );
			if ( '' !== $text ) {
				update_post_meta( $id, yf_seo_meta_key( 'title', (string) $lang ), wp_slash( $text ) );
			}
		}
	}
}

/**
 * A batch of pages.
 *
 * @param int $offset First page.
 * @param int $limit  How many.
 * @return array{done:int,notes:string[]}
 */
function yf_mj_demo_pages( $offset, $limit ) {
	yf_demo_raise_limits();
	$notes = array();
	$keys  = yf_mj_demo_page_keys();
	$done  = 0;
	foreach ( array_slice( $keys, $offset, $limit ) as $i => $key ) {
		$c = yf_mj_demo_content( 'pages/' . $key );
		$t = isset( $c['title'] ) ? $c['title'] : array();
		if ( '' === yf_demo_text( $t, 'en' ) ) {
			/* translators: %s: file name */
			$notes[] = sprintf( __( 'demo/majorelle/pages/%s.php has no English title: skipped.', 'yalla-flora' ), $key );
			continue;
		}
		$sections = isset( $c['sections'] ) && is_array( $c['sections'] ) ? array_values( $c['sections'] ) : array();
		$shape    = array();
		foreach ( array_merge( array( 'en' ), yf_demo_extra_langs() ) as $lang ) {
			$shape[ $lang ] = array(
				'title'   => yf_demo_text( $t, $lang ),
				'slug'    => yf_demo_text( $c['slug'] ?? array(), $lang ),
				'excerpt' => yf_demo_text( $c['excerpt'] ?? array(), $lang ),
				'desc'    => yf_demo_text( $c['seo']['desc'] ?? ( $c['excerpt'] ?? array() ), $lang ),
				'content' => 'home' === $key ? '' : yf_mj_demo_flatten( $sections, $lang ),
			);
		}
		$id = yf_demo_upsert_page( $key, $shape, ( $offset + $i + 1 ) * 10, $notes );
		if ( ! $id ) {
			continue;
		}
		update_post_meta( $id, '_yf_mj_sections', wp_slash( $sections ) );
		yf_mj_demo_seo( $id, (array) ( $c['seo'] ?? array() ) );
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
		$img = yf_mj_demo_first_image( $sections );
		if ( $img ) {
			set_post_thumbnail( $id, $img );
		}
		++$done;
	}
	// Once every page is there: the front page, the journal, the policies.
	if ( $offset + $limit >= count( $keys ) ) {
		foreach ( $keys as $key ) {
			$c = yf_mj_demo_content( 'pages/' . $key );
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
 * A batch of journal posts.
 *
 * @param int $offset First post.
 * @param int $limit  How many.
 * @return array{done:int,notes:string[]}
 */
function yf_mj_demo_posts( $offset, $limit ) {
	$notes = array();
	if ( 0 === (int) $offset ) {
		yf_mj_demo_hide_hello();
	}
	$done  = 0;
	$keys  = yf_mj_demo_post_keys();
	foreach ( array_slice( $keys, $offset, $limit ) as $n => $slug ) {
		$c = yf_mj_demo_content( 'posts/' . $slug );
		$t = $c['title'] ?? array();
		if ( '' === yf_demo_text( $t, 'en' ) ) {
			continue;
		}
		$sections = isset( $c['sections'] ) && is_array( $c['sections'] ) ? array_values( $c['sections'] ) : array();
		$body     = function ( $lang ) use ( $c, $sections ) {
			$b = yf_demo_text( $c['body'] ?? array(), $lang );
			if ( '' === $b && $sections ) {
				$b = yf_mj_demo_flatten( $sections, $lang );
			}
			return $b;
		};
		$key  = 'post:' . sanitize_title( $slug );
		$id   = yf_demo_find_post( 'post', $key );
		$date = ! empty( $c['date'] ) && strtotime( (string) $c['date'] ) ? gmdate( 'Y-m-d 09:00:00', strtotime( (string) $c['date'] ) ) : gmdate( 'Y-m-d 09:00:00', time() - ( $offset + $n + 1 ) * 9 * DAY_IN_SECONDS );
		$post = array(
			'post_type'      => 'post',
			'post_status'    => 'publish',
			'post_title'     => yf_demo_text( $t, 'en' ),
			'post_name'      => sanitize_title( yf_demo_text( $c['slug'] ?? array(), 'en' ) ? yf_demo_text( $c['slug'], 'en' ) : $slug ),
			'post_content'   => $body( 'en' ),
			'post_excerpt'   => yf_demo_text( $c['excerpt'] ?? array(), 'en' ),
			'post_date'      => $date,
			'comment_status' => 'closed',
		);
		if ( $id ) {
			$post['ID'] = $id;
		}
		$res = $id ? wp_update_post( wp_slash( $post ), true ) : wp_insert_post( wp_slash( $post ), true );
		if ( is_wp_error( $res ) || ! $res ) {
			continue;
		}
		$id = (int) $res;
		update_post_meta( $id, '_yf_demo', $key );
		yf_demo_track_post( $id, 'post' );
		if ( $sections ) {
			update_post_meta( $id, '_yf_mj_sections', wp_slash( $sections ) );
		}
		$orig = (string) get_post_field( 'post_name', $id );
		foreach ( yf_demo_extra_langs() as $lang ) {
			yf_demo_tr_post_meta( $id, 'title', array( $lang => yf_demo_text( $t, $lang ) ) );
			yf_demo_tr_post_meta( $id, 'excerpt', array( $lang => yf_demo_text( $c['excerpt'] ?? array(), $lang ) ) );
			yf_demo_tr_post_meta( $id, 'content', array( $lang => $body( $lang ) ) );
			$want = yf_demo_text( $c['slug'] ?? array(), $lang );
			if ( '' !== $want ) {
				yf_demo_tr_post_meta( $id, 'slug', array( $lang => yf_demo_tr_slug( $want, $lang, 'post', $id, $orig ) ) );
			}
		}
		yf_mj_demo_seo( $id, (array) ( $c['seo'] ?? array() ) );
		// Category (a language map), made once.
		if ( ! empty( $c['category'] ) ) {
			$cat_en = yf_demo_text( $c['category'], 'en' );
			if ( '' !== $cat_en ) {
				$term = get_term_by( 'slug', sanitize_title( $cat_en ), 'category' );
				if ( ! $term ) {
					$made = wp_insert_term( $cat_en, 'category', array( 'slug' => sanitize_title( $cat_en ) ) );
					if ( ! is_wp_error( $made ) ) {
						update_term_meta( (int) $made['term_id'], '_yf_demo', 'category:' . sanitize_title( $cat_en ) );
						yf_demo_track_term( (int) $made['term_id'], 'category' );
						yf_demo_tr_term_meta( (int) $made['term_id'], 'name', (array) $c['category'] );
						$term = get_term( (int) $made['term_id'], 'category' );
					}
				}
				if ( $term instanceof WP_Term ) {
					wp_set_post_terms( $id, array( (int) $term->term_id ), 'category' );
				}
			}
		}
		$img = ! empty( $c['image'] ) ? yf_mj_image_id( $c['image'] ) : yf_mj_demo_first_image( $sections );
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
 * The menus (demo/majorelle/menus.php), links in the Majorelle syntax.
 *
 * @return array{done:int,notes:string[]}
 */
function yf_mj_demo_menus() {
	$notes = array();
	$done  = 0;
	$menus = yf_mj_demo_content( 'menus' );
	$locs  = get_theme_mod( 'nav_menu_locations', array() );
	$locs  = is_array( $locs ) ? $locs : array();
	foreach ( $menus as $loc => $m ) {
		if ( empty( $m['items'] ) || ! is_array( $m['items'] ) || ! is_string( $loc ) ) {
			continue;
		}
		$menu_id = yf_demo_menu( $loc, (string) ( $m['name'] ?? $loc ) );
		if ( ! $menu_id ) {
			continue;
		}
		$pos = 0;
		yf_mj_demo_menu_items( $menu_id, $m['items'], 0, $pos );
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
 * Adds menu items from Majorelle link references.
 *
 * @param int   $menu_id Menu.
 * @param array $items   Items.
 * @param int   $parent  Parent item.
 * @param int   $pos     Position (by reference).
 */
function yf_mj_demo_menu_items( $menu_id, array $items, $parent, &$pos ) {
	foreach ( $items as $it ) {
		if ( ! is_array( $it ) || empty( $it['link'] ) ) {
			continue;
		}
		$ref   = (string) $it['link'];
		$label = (array) ( $it['label'] ?? array() );
		$args  = array(
			'menu-item-title'     => yf_demo_text( $label, 'en' ),
			'menu-item-status'    => 'publish',
			'menu-item-parent-id' => (int) $parent,
			'menu-item-position'  => ++$pos,
		);
		$kind  = strstr( $ref, ':', true );
		$val   = false !== strpos( $ref, ':' ) ? substr( $ref, strpos( $ref, ':' ) + 1 ) : '';
		if ( 'page' === $kind ) {
			$pid = yf_demo_page_id( $val );
			if ( ! $pid ) {
				continue;
			}
			$args += array(
				'menu-item-type'      => 'post_type',
				'menu-item-object'    => 'page',
				'menu-item-object-id' => $pid,
			);
		} elseif ( 'wc' === $kind ) {
			$pid = function_exists( 'wc_get_page_id' ) ? (int) wc_get_page_id( $val ) : 0;
			if ( $pid <= 0 ) {
				continue;
			}
			$args += array(
				'menu-item-type'      => 'post_type',
				'menu-item-object'    => 'page',
				'menu-item-object-id' => $pid,
			);
		} elseif ( 'cat' === $kind || 'tag' === $kind ) {
			$tax  = 'cat' === $kind ? 'product_cat' : 'product_tag';
			$term = yf_demo_term( $val, $tax );
			if ( ! $term ) {
				continue;
			}
			$args += array(
				'menu-item-type'      => 'taxonomy',
				'menu-item-object'    => $tax,
				'menu-item-object-id' => (int) $term->term_id,
			);
		} elseif ( 'product' === $kind || 'post' === $kind ) {
			$pid = yf_demo_find_post( $kind, $kind . ':' . sanitize_title( $val ) );
			if ( ! $pid ) {
				continue;
			}
			$args += array(
				'menu-item-type'      => 'post_type',
				'menu-item-object'    => $kind,
				'menu-item-object-id' => $pid,
			);
		} else {
			$url = yf_mj_link( $ref );
			if ( '' === $url || '' === $args['menu-item-title'] ) {
				continue;
			}
			$args += array(
				'menu-item-type' => 'custom',
				'menu-item-url'  => esc_url_raw( $url ),
			);
		}
		$item_id = wp_update_nav_menu_item( $menu_id, 0, $args );
		if ( is_wp_error( $item_id ) || ! $item_id ) {
			continue;
		}
		foreach ( yf_demo_extra_langs() as $lang ) {
			$tx = yf_demo_text( $label, $lang );
			if ( '' !== $tx ) {
				update_post_meta( $item_id, '_yf_tr_' . $lang . '_title', wp_slash( $tx ) );
			}
		}
		if ( ! empty( $it['mega'] ) ) {
			update_post_meta( $item_id, '_yf_mega', 1 );
			update_post_meta( $item_id, '_yf_mega_cols', max( 2, min( 5, (int) $it['mega'] ) ) );
		}
		if ( ! empty( $it['image'] ) ) {
			$img = yf_mj_image_id( $it['image'] );
			if ( $img ) {
				update_post_meta( $item_id, '_yf_mega_image', $img );
			}
		}
		if ( ! empty( $it['children'] ) && is_array( $it['children'] ) ) {
			yf_mj_demo_menu_items( $menu_id, $it['children'], (int) $item_id, $pos );
		}
	}
}

/**
 * Settings: the Atelier demo's base (store, languages, delivery, zones,
 * WooCommerce), then Majorelle's own (demo/majorelle/settings.php) and the
 * template switch.
 *
 * @return array{done:int,notes:string[]}
 */
function yf_mj_demo_settings() {
	$r     = yf_demo_import_settings();
	$notes = (array) $r['notes'];
	$own   = yf_mj_demo_content( 'settings' );
	$keep  = array();
	$known = yf_defaults();
	foreach ( $own as $k => $v ) {
		$base = preg_replace( '/@[a-z_]+$/i', '', (string) $k );
		if ( array_key_exists( $base, $known ) || array_key_exists( (string) $k, $known ) ) {
			$keep[ (string) $k ] = $v;
		}
	}
	$keep['design.template'] = 'majorelle';
	yf_demo_set_opts( $keep );
	return array(
		'done'  => 1,
		'notes' => $notes,
	);
}

/**
 * After the import: caches of the template.
 */
function yf_mj_demo_finish() {
	if ( function_exists( 'yf_sections_cache_flush' ) ) {
		yf_sections_cache_flush();
	}
}

/**
 * WordPress's sample post ("Hello world!") would open the journal. It goes
 * to the trash during the import only while untouched (ID 1, its original
 * title and text, never edited); removing the demo brings it back.
 */
function yf_mj_demo_hide_hello() {
	$p = get_post( 1 );
	if ( ! $p || 'post' !== $p->post_type || 'publish' !== $p->post_status || 'hello-world' !== $p->post_name ) {
		return;
	}
	$untouched = in_array( $p->post_title, array( 'Hello world!', __( 'Hello world!' ) ), true ) // phpcs:ignore WordPress.WP.I18n.MissingArgDomain -- WordPress's own string.
		&& false !== strpos( (string) $p->post_content, 'Welcome to WordPress.' )
		&& $p->post_modified_gmt === $p->post_date_gmt;
	if ( ! $untouched ) {
		return;
	}
	if ( wp_trash_post( 1 ) ) {
		update_option( 'yf_mj_demo_trashed', array( 1 ), false );
	}
}

/**
 * Removing the demo brings back what the import put in the trash.
 */
function yf_mj_demo_restore_hello() {
	foreach ( (array) get_option( 'yf_mj_demo_trashed', array() ) as $id ) {
		if ( 'trash' === get_post_status( (int) $id ) ) {
			wp_untrash_post( (int) $id );
			wp_publish_post( (int) $id );
			// Back exactly as it was: its dates untouched, so it still counts as WordPress's sample.
			global $wpdb;
			$wpdb->query( $wpdb->prepare( "UPDATE {$wpdb->posts} SET post_modified = post_date, post_modified_gmt = post_date_gmt WHERE ID = %d", (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			clean_post_cache( (int) $id );
		}
	}
	delete_option( 'yf_mj_demo_trashed' );
}
add_action( 'yf_demo_removed', 'yf_mj_demo_restore_hello' );
