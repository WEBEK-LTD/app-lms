<?php
/**
 * Demo import, shop part: product categories and occasion tags, products
 * (simple, or variable with a Size / Option attribute when the catalogue
 * lists variants), and their photographs.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Catalogue categories the demo leaves out ("All Products" duplicates the shop page).
 *
 * @return string[]
 */
function yf_demo_skip_categories() {
	return array( 'all-products' );
}

/* --------------------------------------------------------------- categories */

/**
 * Creates or updates the product categories and the occasion tags.
 *
 * @return array{done:int,notes:string[]}
 */
function yf_demo_import_terms() {
	$notes = array();
	$texts = yf_demo_content( 'categories' );
	$done  = 0;
	$i     = 0;
	foreach ( yf_demo_catalog()['categories'] as $c ) {
		$slug = isset( $c['slug'] ) ? sanitize_title( $c['slug'] ) : '';
		if ( '' === $slug || in_array( $slug, yf_demo_skip_categories(), true ) ) {
			continue;
		}
		$own  = isset( $texts[ $slug ] ) && is_array( $texts[ $slug ] ) ? $texts[ $slug ] : array();
		$name = array();
		$desc = array();
		foreach ( array_merge( array( 'en' ), yf_demo_extra_langs() ) as $lang ) {
			$name[ $lang ] = yf_demo_text( $own['name'] ?? array(), $lang );
			if ( '' === $name[ $lang ] ) {
				$name[ $lang ] = yf_demo_text( $c['name'] ?? array(), $lang );
			}
			$desc[ $lang ] = yf_demo_text( $own['description'] ?? array(), $lang );
			if ( '' === $desc[ $lang ] ) {
				$desc[ $lang ] = yf_demo_text( $c['description'] ?? array(), $lang );
			}
		}
		if ( '' === $name['en'] ) {
			$name['en'] = ucfirst( str_replace( '-', ' ', $slug ) );
		}
		$slugs = isset( $own['slug'] ) && is_array( $own['slug'] ) ? $own['slug'] : array();
		$id    = yf_demo_upsert_term( 'product_cat', $slug, $name, $desc, $slugs, ++$i, $notes );
		if ( $id ) {
			++$done;
		}
	}
	// Occasion tags, only those at least one product carries (an empty tag page helps no one).
	$tags = yf_demo_content( 'occasions' );
	$used = array();
	foreach ( yf_demo_products() as $p ) {
		foreach ( (array) ( $p['occasions'] ?? array() ) as $o ) {
			$used[ (string) $o ] = true;
		}
	}
	foreach ( yf_demo_occasion_map() as $label => $slug ) {
		if ( ! isset( $tags[ $slug ], $used[ $label ] ) ) {
			continue;
		}
		$t = $tags[ $slug ];
		if ( yf_demo_upsert_term( 'product_tag', $slug, (array) ( $t['name'] ?? array() ), (array) ( $t['description'] ?? array() ), (array) ( $t['slug'] ?? array() ), 0, $notes ) ) {
			++$done;
		}
	}
	return array(
		'done'  => $done,
		'notes' => $notes,
	);
}

/**
 * Catalogue occasion label => product tag slug. Labels not listed here
 * (e.g. "Same-day delivery", a category of its own) get no tag.
 *
 * @return array<string,string>
 */
function yf_demo_occasion_map() {
	return array(
		'Anniversary'          => 'anniversary',
		'Birthday'             => 'birthday',
		'Corporate'            => 'corporate',
		'Get Well'             => 'get-well',
		'Love & Romance'       => 'love',
		'New Baby'             => 'new-baby',
		'Seasonal / Christmas' => 'seasonal',
		'Thank you'            => 'thank-you',
		'Weddings & Events'    => 'wedding',
	);
}

/**
 * Creates a term or updates the one the demo made; a term the shop already
 * had keeps its name and gets only missing translations.
 *
 * @param string $tax   Taxonomy.
 * @param string $slug  Slug.
 * @param array  $name  lang => name.
 * @param array  $desc  lang => description.
 * @param array  $slugs lang => translated slug.
 * @param int    $order Menu order (categories).
 * @param array  $notes Notes (by reference).
 * @return int Term ID or 0.
 */
function yf_demo_upsert_term( $tax, $slug, array $name, array $desc, array $slugs, $order, array &$notes ) {
	if ( ! taxonomy_exists( $tax ) ) {
		return 0;
	}
	$en_name = yf_demo_text( $name, 'en' );
	$en_desc = yf_demo_text( $desc, 'en' );
	$term    = yf_demo_term( $slug, $tax );
	$ours    = $term && '' !== (string) get_term_meta( $term->term_id, '_yf_demo', true );
	if ( ! $term ) {
		$res = wp_insert_term(
			'' !== $en_name ? $en_name : $slug,
			$tax,
			array(
				'slug'        => $slug,
				'description' => $en_desc,
			)
		);
		if ( is_wp_error( $res ) ) {
			/* translators: 1: term slug, 2: error */
			$notes[] = sprintf( __( 'Category “%1$s” was not created: %2$s', 'yalla-flora' ), $slug, $res->get_error_message() );
			return 0;
		}
		$id   = (int) $res['term_id'];
		$ours = true;
		update_term_meta( $id, '_yf_demo', $tax . ':' . $slug );
	} else {
		$id = (int) $term->term_id;
		if ( $ours ) {
			wp_update_term(
				$id,
				$tax,
				array(
					'name'        => '' !== $en_name ? $en_name : $term->name,
					'description' => $en_desc,
				)
			);
		}
	}
	if ( $ours ) {
		yf_demo_track_term( $id, $tax );
		if ( 'product_cat' === $tax && $order ) {
			update_term_meta( $id, 'order', (int) $order );
		}
	}
	yf_demo_tr_term_meta( $id, 'name', $name, $ours );
	yf_demo_tr_term_meta( $id, 'description', $desc, $ours );
	$tr = array();
	foreach ( yf_demo_extra_langs() as $lang ) {
		$want        = '' !== yf_demo_text( $slugs, $lang ) ? yf_demo_text( $slugs, $lang ) : yf_demo_text( $name, $lang );
		$tr[ $lang ] = '' !== $want ? yf_demo_tr_slug( $want, $lang, 'term', $id, $slug ) : '';
	}
	yf_demo_tr_term_meta( $id, 'slug', $tr, $ours );
	return $id;
}

/* ----------------------------------------------------------------- products */

/**
 * Imports a batch of products.
 *
 * @param int $offset First product.
 * @param int $limit  How many.
 * @return array{done:int,notes:string[]}
 */
function yf_demo_import_products( $offset, $limit ) {
	$notes = array();
	$done  = 0;
	if ( ! function_exists( 'wc_get_product' ) ) {
		return array(
			'done'  => 0,
			'notes' => array( __( 'WooCommerce is not active: products were skipped.', 'yalla-flora' ) ),
		);
	}
	yf_demo_raise_limits();
	wp_defer_term_counting( true );
	foreach ( array_slice( yf_demo_products(), (int) $offset, (int) $limit ) as $p ) {
		$res = yf_demo_import_product( $p );
		if ( is_wp_error( $res ) ) {
			$notes[] = $res->get_error_message();
		} else {
			++$done;
		}
	}
	wp_defer_term_counting( false );
	return array(
		'done'  => $done,
		'notes' => $notes,
	);
}

/**
 * The catalogue's variants as one attribute: name and options with prices.
 *
 * @param array $p Catalogue product.
 * @return array{name:string,options:array<string,float>}|null Null for a simple product.
 */
function yf_demo_variants( array $p ) {
	$rows = isset( $p['variants'] ) && is_array( $p['variants'] ) ? $p['variants'] : array();
	$opts = array();
	$kind = '';
	foreach ( $rows as $v ) {
		$label = isset( $v['label'] ) ? trim( (string) $v['label'] ) : '';
		$price = isset( $v['price'] ) ? (float) $v['price'] : 0.0;
		if ( '' === $label || $price <= 0 ) {
			continue;
		}
		$pos   = strpos( $label, ':' );
		$left  = false === $pos ? '' : strtolower( trim( substr( $label, 0, $pos ) ) );
		$value = trim( false === $pos ? $label : substr( $label, $pos + 1 ) );
		if ( '' === $kind ) {
			$kind = ( false !== strpos( $left, 'colo' ) ) ? 'option' : 'size';
		}
		$value = yf_demo_variant_value( $value );
		if ( '' !== $value && ! isset( $opts[ $value ] ) ) {
			$opts[ $value ] = $price;
		}
	}
	if ( count( $opts ) < 2 ) {
		return null;
	}
	return array(
		'name'    => 'option' === $kind ? 'Option' : 'Size',
		'options' => $opts,
	);
}

/**
 * Tidies a variant value: "30CM" → "30 cm", "1 kilo" → "1 kg", "#FFFFFF" → "White box".
 *
 * @param string $v Value.
 * @return string
 */
function yf_demo_variant_value( $v ) {
	$v       = trim( preg_replace( '/\s+/', ' ', (string) $v ) );
	$colours = array(
		'#ffffff' => 'White box',
		'#000000' => 'Black box',
		'#00acff' => 'Blue box',
		'#ffc0cb' => 'Pink box',
	);
	if ( isset( $colours[ strtolower( $v ) ] ) ) {
		return $colours[ strtolower( $v ) ];
	}
	$v = preg_replace( '/^(\d+(?:[.,]\d+)?)\s*ml$/i', '$1 ml', $v );
	$v = preg_replace( '/^(\d+(?:[.,]\d+)?)\s*cm$/i', '$1 cm', $v );
	$v = preg_replace( '/^(\d+(?:[.,]\d+)?)\s*kilos?$/i', '$1 kg', $v );
	$v = preg_replace( '/^(\d+)\s*pieces?$/i', '$1 pieces', $v );
	return (string) $v;
}

/**
 * The ribbon of a product from its categories.
 *
 * @param string[] $cats Category slugs.
 * @return string
 */
function yf_demo_ribbon( array $cats ) {
	if ( in_array( 'best-sellers', $cats, true ) ) {
		return 'best';
	}
	if ( in_array( 'seasonal-gifts', $cats, true ) ) {
		return 'season';
	}
	if ( in_array( 'add-to-gifts', $cats, true ) ) {
		return 'gift';
	}
	return '';
}

/**
 * Creates or updates one product.
 *
 * @param array $p Catalogue product.
 * @return int|WP_Error Product ID.
 */
function yf_demo_import_product( array $p ) {
	$slug = sanitize_title( (string) $p['slug'] );
	$key  = 'product:' . $slug;
	$id   = yf_demo_find_post( 'product', $key );
	if ( ! $id ) {
		$other = get_page_by_path( $slug, OBJECT, 'product' );
		if ( $other && ! yf_demo_is_ours( $other->ID ) ) {
			/* translators: %s: product name */
			return new WP_Error( 'yf_demo_exists', sprintf( __( 'Kept your own product “%s” (same address); the demo one was not added.', 'yalla-flora' ), $other->post_title ) );
		}
	}
	$variants = yf_demo_variants( $p );
	$type     = $variants ? 'variable' : 'simple';
	$cats     = array_values( array_diff( array_map( 'sanitize_title', (array) ( $p['categories'] ?? array() ) ), yf_demo_skip_categories() ) );
	$tag_map  = yf_demo_occasion_map();
	$tags     = array();
	foreach ( (array) ( $p['occasions'] ?? array() ) as $o ) {
		if ( isset( $tag_map[ $o ] ) ) {
			$tags[] = $tag_map[ $o ];
		}
	}
	if ( $id ) {
		$current = WC_Product_Factory::get_product_type( $id );
		if ( $current && $current !== $type ) {
			if ( 'variable' === $current ) {
				foreach ( get_children( array( 'post_parent' => $id, 'post_type' => 'product_variation', 'fields' => 'ids' ) ) as $vid ) {
					wp_delete_post( (int) $vid, true );
				}
			}
			wp_set_object_terms( $id, $type, 'product_type' );
			if ( function_exists( 'wc_delete_product_transients' ) ) {
				wc_delete_product_transients( $id );
			}
			clean_post_cache( $id );
		}
	}
	$product = 'variable' === $type ? new WC_Product_Variable( $id ) : new WC_Product_Simple( $id );
	$en_desc = yf_demo_text( $p['description'] ?? '', 'en' );
	$product->set_name( yf_demo_text( $p['name'], 'en' ) );
	$product->set_slug( $slug );
	$product->set_status( 'publish' );
	$product->set_catalog_visibility( 'visible' );
	$product->set_description( yf_demo_paras( $en_desc ) );
	$product->set_short_description( yf_demo_paras( yf_demo_first_para( '' !== $en_desc ? $en_desc : yf_demo_text( $p['short'] ?? '', 'en' ) ) ) );
	$product->set_category_ids( yf_demo_term_ids( $cats, 'product_cat' ) );
	$product->set_tag_ids( yf_demo_term_ids( $tags, 'product_tag' ) );
	$product->set_featured( in_array( 'best-sellers', $cats, true ) );
	$product->set_manage_stock( false );
	$product->set_stock_status( 'instock' );
	$product->set_virtual( false );
	$product->set_reviews_allowed( true );
	if ( 'simple' === $type ) {
		$price = isset( $p['price'] ) ? (float) $p['price'] : 0.0;
		if ( $price <= 0 && ! empty( $p['variants'][0]['price'] ) ) {
			$price = (float) $p['variants'][0]['price'];
		}
		$product->set_regular_price( wc_format_decimal( $price ) );
		$product->set_sale_price( '' ); // The catalogue's sale price was a temporary store-wide offer.
		$product->set_attributes( array() );
	} else {
		$attr = new WC_Product_Attribute();
		$attr->set_id( 0 );
		$attr->set_name( $variants['name'] );
		$attr->set_options( array_map( 'strval', array_keys( $variants['options'] ) ) );
		$attr->set_position( 0 );
		$attr->set_visible( true );
		$attr->set_variation( true );
		$product->set_attributes( array( $attr ) );
	}
	$product->update_meta_data( '_yf_demo', $key );
	$product->update_meta_data( '_yf_ribbon', yf_demo_ribbon( $cats ) );
	$id = (int) $product->save();
	if ( ! $id ) {
		/* translators: %s: product slug */
		return new WP_Error( 'yf_demo_save', sprintf( __( 'Product “%s” could not be saved.', 'yalla-flora' ), $slug ) );
	}
	wp_set_object_terms( $id, $type, 'product_type' );
	yf_demo_track_post( $id, 'product' );
	if ( 'variable' === $type ) {
		yf_demo_sync_variations( $id, $variants );
		yf_demo_variant_translations( $id, $p );
	}
	// Translations.
	$titles = array();
	$descs  = array();
	$shorts = array();
	$slugs  = array();
	$seo    = array( 'en' => yf_demo_text( $p['short'] ?? '', 'en' ) );
	foreach ( yf_demo_extra_langs() as $lang ) {
		$t              = yf_demo_text( $p['name'], $lang );
		$d              = yf_demo_text( $p['description'] ?? '', $lang );
		$titles[ $lang ] = $t;
		$descs[ $lang ]  = yf_demo_paras( $d );
		$shorts[ $lang ] = '' !== $d ? yf_demo_paras( yf_demo_first_para( $d ) ) : '';
		$slugs[ $lang ]  = '' !== $t ? yf_demo_tr_slug( $t, $lang, 'post', $id, $slug ) : '';
		$seo[ $lang ]    = yf_demo_text( $p['short'] ?? '', $lang );
	}
	yf_demo_tr_post_meta( $id, 'title', $titles );
	yf_demo_tr_post_meta( $id, 'content', $descs );
	yf_demo_tr_post_meta( $id, 'excerpt', $shorts );
	yf_demo_tr_post_meta( $id, 'slug', $slugs );
	yf_demo_seo_desc( $id, $seo );
	return $id;
}

/**
 * Stores the translated variant values (and the attribute names Size /
 * Option) so the i18n module can show them in French and Arabic.
 *
 * @param int   $id Product.
 * @param array $p  Catalogue product.
 */
function yf_demo_variant_translations( $id, array $p ) {
	$per = array();
	foreach ( (array) ( $p['variants'] ?? array() ) as $v ) {
		$label = isset( $v['label'] ) ? trim( (string) $v['label'] ) : '';
		if ( '' === $label || empty( $v['label_i18n'] ) || ! is_array( $v['label_i18n'] ) ) {
			continue;
		}
		$pos   = strpos( $label, ':' );
		$value = yf_demo_variant_value( trim( false === $pos ? $label : substr( $label, $pos + 1 ) ) );
		foreach ( yf_demo_extra_langs() as $lang ) {
			$tr = isset( $v['label_i18n'][ $lang ] ) ? trim( (string) $v['label_i18n'][ $lang ] ) : '';
			if ( '' === $tr || '' === $value ) {
				continue;
			}
			$cut = mb_strpos( $tr, ':' );
			$val = trim( false === $cut ? $tr : mb_substr( $tr, $cut + 1 ) );
			if ( '' !== $val ) {
				$per[ $lang ][ $value ] = sanitize_text_field( $val );
			}
		}
	}
	foreach ( yf_demo_extra_langs() as $lang ) {
		if ( ! empty( $per[ $lang ] ) ) {
			update_post_meta( $id, '_yf_tr_' . $lang . '_attr_values', $per[ $lang ] );
		}
	}
	$names = (array) yf_data( 'i18n_attrs', array() );
	$add   = array(
		'size'   => array( 'fr' => 'Taille', 'ar' => 'المقاس' ),
		'option' => array( 'fr' => 'Option', 'ar' => 'الخيار' ),
	);
	$changed = false;
	foreach ( $add as $key => $langs ) {
		foreach ( $langs as $lang => $label ) {
			if ( empty( $names[ $key ][ $lang ] ) ) {
				$names[ $key ][ $lang ] = $label;
				$changed                = true;
			}
		}
	}
	if ( $changed ) {
		yf_set_data( 'i18n_attrs', $names );
	}
}

/**
 * Creates, updates and prunes the variations of a variable product.
 *
 * @param int   $id       Product.
 * @param array $variants name + options (value => price).
 */
function yf_demo_sync_variations( $id, array $variants ) {
	$attr_key = sanitize_title( $variants['name'] );
	$existing = array();
	foreach ( get_children( array( 'post_parent' => $id, 'post_type' => 'product_variation', 'post_status' => array( 'publish', 'private' ), 'fields' => 'ids' ) ) as $vid ) {
		$val = (string) get_post_meta( (int) $vid, 'attribute_' . $attr_key, true );
		if ( '' !== $val && ! isset( $existing[ $val ] ) ) {
			$existing[ $val ] = (int) $vid;
		} else {
			wp_delete_post( (int) $vid, true );
		}
	}
	$menu = 0;
	foreach ( $variants['options'] as $value => $price ) {
		$value = (string) $value;
		$var   = new WC_Product_Variation( isset( $existing[ $value ] ) ? $existing[ $value ] : 0 );
		$var->set_parent_id( $id );
		$var->set_attributes( array( $attr_key => $value ) );
		$var->set_regular_price( wc_format_decimal( $price ) );
		$var->set_sale_price( '' );
		$var->set_status( 'publish' );
		$var->set_manage_stock( false );
		$var->set_stock_status( 'instock' );
		$var->set_menu_order( $menu++ );
		$var->save();
		unset( $existing[ $value ] );
	}
	foreach ( $existing as $vid ) {
		wp_delete_post( (int) $vid, true );
	}
	WC_Product_Variable::sync( $id );
	if ( function_exists( 'wc_delete_product_transients' ) ) {
		wc_delete_product_transients( $id );
	}
}

/* ----------------------------------------------------------------- photographs */

/**
 * Number of image units: one per product, plus one for categories and banners.
 *
 * @return int
 */
function yf_demo_image_units() {
	return count( yf_demo_products() ) + 1;
}

/**
 * Imports the photographs of a batch of products (the last unit does the
 * category photographs and the banners).
 *
 * @param int $offset First unit.
 * @param int $limit  How many.
 * @return array{done:int,notes:string[]}
 */
function yf_demo_import_images( $offset, $limit ) {
	$notes    = array();
	$done     = 0;
	$products = yf_demo_products();
	$total    = count( $products ) + 1;
	yf_demo_raise_limits();
	for ( $i = (int) $offset; $i < min( $total, (int) $offset + (int) $limit ); $i++ ) {
		if ( $i < count( $products ) ) {
			if ( function_exists( 'wc_get_product' ) ) {
				yf_demo_product_images( $products[ $i ], $notes );
			}
		} else {
			yf_demo_site_images( $notes );
		}
		++$done;
	}
	return array(
		'done'  => $done,
		'notes' => $notes,
	);
}

/**
 * The image sources of a catalogue product: local files first, then remote.
 *
 * @param array $p Catalogue product.
 * @return array<int,string> n => path or URL.
 */
function yf_demo_product_sources( array $p ) {
	$slug  = sanitize_title( (string) $p['slug'] );
	$local = array();
	foreach ( (array) ( $p['images'] ?? array() ) as $n => $rel ) {
		$file = YF_DIR . 'demo/' . ltrim( str_replace( '..', '', (string) $rel ), '/' );
		if ( '' !== (string) $rel && is_readable( $file ) ) {
			$local[ $n + 1 ] = $file;
		}
	}
	for ( $n = 1; $n <= 6; $n++ ) {
		$file = YF_DIR . 'demo/images/' . $slug . '-' . $n . '.webp';
		if ( ! isset( $local[ $n ] ) && is_readable( $file ) ) {
			$local[ $n ] = $file;
		}
	}
	if ( $local ) {
		ksort( $local );
		return $local;
	}
	$out = array();
	foreach ( (array) ( $p['remote_images'] ?? array() ) as $n => $url ) {
		if ( is_string( $url ) && 0 === strpos( $url, 'https://' ) ) {
			$out[ $n + 1 ] = $url;
		}
	}
	return $out;
}

/**
 * Attaches a product's photographs (main image + gallery).
 *
 * @param array $p     Catalogue product.
 * @param array $notes Notes (by reference).
 */
function yf_demo_product_images( array $p, array &$notes ) {
	$slug = sanitize_title( (string) $p['slug'] );
	$id   = yf_demo_find_post( 'product', 'product:' . $slug );
	if ( ! $id ) {
		return;
	}
	$name = yf_demo_text( $p['name'], 'en' );
	$ids  = array();
	foreach ( yf_demo_product_sources( $p ) as $n => $src ) {
		$aid = yf_demo_attach( 'img:product:' . $slug . ':' . $n, $src, $slug . '-' . $n, $id, $name, $notes );
		if ( $aid ) {
			$ids[] = $aid;
		}
	}
	if ( ! $ids ) {
		return;
	}
	$product = wc_get_product( $id );
	if ( ! $product ) {
		return;
	}
	$product->set_image_id( array_shift( $ids ) );
	$product->set_gallery_image_ids( $ids );
	$product->save();
}

/**
 * Category photographs and the homepage banners.
 *
 * @param array $notes Notes (by reference).
 */
function yf_demo_site_images( array &$notes ) {
	$cat = yf_demo_catalog();
	foreach ( $cat['categories'] as $c ) {
		$slug = isset( $c['slug'] ) ? sanitize_title( $c['slug'] ) : '';
		$term = '' !== $slug ? yf_demo_term( $slug, 'product_cat' ) : null;
		if ( ! $term ) {
			continue;
		}
		$src  = '';
		$file = YF_DIR . 'demo/images/categories/' . $slug . '.webp';
		if ( ! empty( $c['image'] ) && is_readable( YF_DIR . 'demo/' . ltrim( str_replace( '..', '', (string) $c['image'] ), '/' ) ) ) {
			$src = YF_DIR . 'demo/' . ltrim( str_replace( '..', '', (string) $c['image'] ), '/' );
		} elseif ( is_readable( $file ) ) {
			$src = $file;
		} elseif ( ! empty( $c['remote_image'] ) && 0 === strpos( (string) $c['remote_image'], 'https://' ) ) {
			$src = (string) $c['remote_image'];
		}
		if ( '' === $src ) {
			continue;
		}
		$aid = yf_demo_attach( 'img:cat:' . $slug, $src, 'category-' . $slug, 0, $term->name, $notes );
		if ( $aid ) {
			$ours = '' !== (string) get_term_meta( $term->term_id, '_yf_demo', true );
			if ( $ours || ! (int) get_term_meta( $term->term_id, 'thumbnail_id', true ) ) {
				if ( ! $ours ) {
					yf_demo_track_meta( 'term', $term->term_id, 'thumbnail_id' );
				}
				update_term_meta( $term->term_id, 'thumbnail_id', $aid );
			}
		}
	}
	foreach ( $cat['banners'] as $b ) {
		$name = isset( $b['name'] ) ? sanitize_title( $b['name'] ) : '';
		// The parallax picture looks like a Wix stock image: not shipped until its licence is checked.
		if ( '' === $name || false !== strpos( $name, 'parallax' ) ) {
			continue;
		}
		$file = ! empty( $b['file'] ) && is_readable( YF_DIR . 'demo/' . ltrim( str_replace( '..', '', (string) $b['file'] ), '/' ) )
			? YF_DIR . 'demo/' . ltrim( str_replace( '..', '', (string) $b['file'] ), '/' )
			: YF_DIR . 'demo/images/banners/' . $name . '.webp';
		$src  =is_readable( $file ) ? $file : ( ! empty( $b['remote_image'] ) && 0 === strpos( (string) $b['remote_image'], 'https://' ) ? (string) $b['remote_image'] : '' );
		if ( '' !== $src ) {
			yf_demo_attach( 'img:banner:' . $name, $src, 'banner-' . $name, 0, 'Kech Flora', $notes );
		}
	}
}

/**
 * Copies a local file or downloads a remote one into the media library.
 * Failures are noted and skipped: the import goes on.
 *
 * @param string $key    Demo key of the attachment.
 * @param string $src    Local path or https URL.
 * @param string $base   File name without extension.
 * @param int    $parent Post it belongs to.
 * @param string $alt    Alt text.
 * @param array  $notes  Notes (by reference).
 * @return int Attachment ID or 0.
 */
function yf_demo_attach( $key, $src, $base, $parent, $alt, array &$notes ) {
	$found = yf_demo_find_post( 'attachment', $key );
	if ( $found ) {
		return $found;
	}
	require_once ABSPATH . 'wp-admin/includes/file.php';
	require_once ABSPATH . 'wp-admin/includes/media.php';
	require_once ABSPATH . 'wp-admin/includes/image.php';
	$remote = 0 === strpos( $src, 'https://' );
	$path   = (string) wp_parse_url( $src, PHP_URL_PATH );
	$ext    = strtolower( pathinfo( $remote ? $path : $src, PATHINFO_EXTENSION ) );
	$ext    = in_array( $ext, array( 'jpg', 'jpeg', 'png', 'webp', 'gif' ), true ) ? $ext : 'jpg';
	if ( $remote ) {
		$tmp = download_url( $src, 45 );
		if ( is_wp_error( $tmp ) ) {
			/* translators: 1: file name, 2: error */
			$notes[] = sprintf( __( 'Photo %1$s could not be downloaded (%2$s). Skipped.', 'yalla-flora' ), $base, $tmp->get_error_message() );
			return 0;
		}
	} else {
		$tmp = wp_tempnam( $base . '.' . $ext );
		if ( ! $tmp || ! @copy( $src, $tmp ) ) { // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
			/* translators: %s: file name */
			$notes[] = sprintf( __( 'Photo %s could not be copied. Skipped.', 'yalla-flora' ), $base );
			return 0;
		}
	}
	$file = array(
		'name'     => sanitize_file_name( $base . '.' . $ext ),
		'tmp_name' => $tmp,
	);
	$aid  = media_handle_sideload( $file, (int) $parent, $alt );
	if ( is_wp_error( $aid ) ) {
		wp_delete_file( $tmp );
		/* translators: 1: file name, 2: error */
		$notes[] = sprintf( __( 'Photo %1$s was not added (%2$s). Skipped.', 'yalla-flora' ), $base, $aid->get_error_message() );
		return 0;
	}
	update_post_meta( $aid, '_yf_demo', $key );
	update_post_meta( $aid, '_wp_attachment_image_alt', sanitize_text_field( $alt ) );
	yf_demo_track_post( $aid, 'attachment' );
	return (int) $aid;
}
