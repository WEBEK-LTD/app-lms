<?php
/**
 * The page head: <title>, description, robots, canonical, hreflang,
 * previous/next, Open Graph, X cards, theme-color and verification codes.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The SEO title of the current view.
 *
 * @param string|null $lang Language; current when null.
 * @return string
 */
function yf_seo_title( $lang = null ) {
	$lang = null === $lang ? yf_seo_lang() : $lang;
	$ctx  = yf_seo_context();
	if ( '' === $ctx['type'] || ( 'front' === $ctx['type'] && ! $ctx['post'] ) ) {
		return yf_seo_render( yf_seo_tpl( 'front', $lang ), $ctx, $lang );
	}
	return yf_seo_title_of( $ctx, $lang, (bool) $ctx['obj'] );
}

/**
 * The meta description of the current view.
 *
 * @param string|null $lang Language.
 * @return string
 */
function yf_seo_description( $lang = null ) {
	$lang = null === $lang ? yf_seo_lang() : $lang;
	$ctx  = yf_seo_context();
	if ( $ctx['paged'] > 1 && ! is_singular() ) {
		return ''; // Later pages of a listing repeat page 1: no description rather than a duplicate.
	}
	return yf_seo_desc_of( $ctx, $lang );
}

/**
 * Robots rules of the current view.
 *
 * @return array{noindex:bool,nofollow:bool}
 */
function yf_seo_robots_rules() {
	static $r = null;
	if ( null !== $r && did_action( 'wp' ) ) {
		return $r;
	}
	$ctx  = yf_seo_context();
	$lang = yf_seo_lang();
	$no   = false;
	$nf   = false;
	$type = $ctx['type'];
	if ( '404' === $type || yf_seo_is_private() ) {
		$no = true;
	} elseif ( 'search' === $type ) {
		$no = (bool) yf_opt( 'seo.noindex_search', true );
	} elseif ( yf_seo_is_filtered() && yf_opt( 'seo.noindex_filtered', true ) ) {
		$no = true;
	} elseif ( ( 'date' === $type && yf_opt( 'seo.noindex_date', true ) ) || ( 'author' === $type && yf_opt( 'seo.noindex_author', true ) ) ) {
		$no = true;
	}
	if ( ! $no && $ctx['obj'] ) {
		$no = yf_seo_obj_flag( $ctx['obj'], 'noindex', $lang );
		$nf = yf_seo_obj_flag( $ctx['obj'], 'nofollow', $lang );
	}
	if ( ! $no && $ctx['post'] && post_password_required( $ctx['post'] ) ) {
		$no = true;
	}
	if ( ! $no && $ctx['term'] ) {
		$tax = $ctx['term']->taxonomy;
		if ( ( 'post_tag' === $tax && yf_opt( 'seo.noindex_post_tag', false ) ) || ( 'product_tag' === $tax && yf_opt( 'seo.noindex_product_tag', false ) ) ) {
			$no = true;
		} elseif ( yf_opt( 'seo.noindex_empty_terms', true ) && 0 === (int) $ctx['term']->count ) {
			$no = true;
		}
	}
	if ( ! $no && $ctx['paged'] > 1 && ! is_singular() && yf_opt( 'seo.noindex_paged', false ) ) {
		$no = true;
	}
	$r = array(
		'noindex'  => $no,
		'nofollow' => $nf,
	);
	return $r;
}

/**
 * The canonical address of the current view ('' when there is none).
 *
 * @param string|null $lang Language.
 * @return string
 */
function yf_seo_canonical( $lang = null ) {
	$lang = null === $lang ? yf_seo_lang() : $lang;
	$ctx  = yf_seo_context();
	if ( in_array( $ctx['type'], array( 'search', '404' ), true ) ) {
		return '';
	}
	if ( $ctx['obj'] ) {
		$custom = yf_seo_obj_get( $ctx['obj'], 'canonical', $lang );
		if ( '' !== $custom ) {
			return $custom;
		}
		if ( ! yf_seo_translated( $ctx['obj'], $lang ) ) {
			// Not translated yet: the main language's address is the one to keep.
			return yf_seo_view_url( yf_default_lang() );
		}
	}
	// Filtered and sorted copies point to the clean listing; later pages to themselves.
	return yf_seo_is_filtered() ? yf_seo_base_url( $lang ) : yf_seo_view_url( $lang );
}

/**
 * hreflang alternates of the current view: hreflang => address, with x-default.
 *
 * @return array<string,string>
 */
function yf_seo_hreflang() {
	if ( ! yf_seo_multilang() || count( yf_seo_langs() ) < 2 ) {
		return array();
	}
	$ctx = yf_seo_context();
	$out = array();
	$map = function_exists( 'yf_lang_urls' ) ? (array) yf_lang_urls( array( 'query' => false ) ) : array();
	foreach ( yf_seo_langs() as $code ) {
		if ( $ctx['obj'] && ! yf_seo_translated( $ctx['obj'], $code ) ) {
			continue;
		}
		if ( $ctx['obj'] && '' !== yf_seo_obj_get( $ctx['obj'], 'canonical', $code ) ) {
			continue; // Points elsewhere: not an alternate of this page.
		}
		if ( $ctx['obj'] && yf_seo_obj_flag( $ctx['obj'], 'noindex', $code ) ) {
			continue;
		}
		$url = yf_seo_view_url( $code );
		if ( '' === $url && isset( $map[ $code ] ) ) {
			$url = (string) $map[ $code ];
		}
		if ( '' !== $url ) {
			$info                      = yf_seo_lang_info( $code );
			$out[ $info['hreflang'] ] = $url;
		}
	}
	if ( count( $out ) < 2 ) {
		return array();
	}
	$main = yf_seo_lang_info( yf_default_lang() )['hreflang'];
	if ( isset( $out[ $main ] ) ) {
		$out['x-default'] = $out[ $main ];
	}
	return $out;
}

/**
 * The image for sharing: the object's social image (this language, then
 * the main one), its featured image, the default image, the logo.
 *
 * @param string|null $lang Language.
 * @return array|null
 */
function yf_seo_share_image( $lang = null ) {
	$lang = null === $lang ? yf_seo_lang() : $lang;
	$ctx  = yf_seo_context();
	$ids  = array();
	if ( $ctx['obj'] ) {
		$ids[] = (int) yf_seo_obj_get( $ctx['obj'], 'og_image', $lang );
		$ids[] = (int) yf_seo_obj_get( $ctx['obj'], 'og_image', yf_default_lang() );
	}
	if ( $ctx['post'] ) {
		$ids[] = (int) get_post_thumbnail_id( $ctx['post'] );
	}
	if ( $ctx['term'] ) {
		$ids[] = (int) get_term_meta( $ctx['term']->term_id, 'thumbnail_id', true );
	}
	$ids[] = (int) yf_opt( 'seo.og_image', 0 );
	$ids[] = (int) yf_opt( 'seo.org_image', 0 );
	$ids[] = yf_seo_logo_id();
	foreach ( $ids as $id ) {
		$img = $id ? yf_seo_image( $id ) : null;
		if ( $img ) {
			return $img;
		}
	}
	return null;
}

/**
 * A verification code from what was pasted (the code, or the whole meta tag).
 *
 * @param string $raw Pasted text.
 * @return string
 */
function yf_seo_verify_code( $raw ) {
	$raw = trim( (string) $raw );
	if ( preg_match( '/content=["\']([^"\']+)["\']/', $raw, $m ) ) {
		$raw = $m[1];
	}
	return preg_match( '/^[A-Za-z0-9_\-=.:+\/]{4,200}$/', $raw ) ? $raw : '';
}

/* ----------------------------------------------------------------- hooks */

/**
 * The document title.
 *
 * @param string $title Title from another filter.
 * @return string
 */
function yf_seo_document_title( $title ) {
	$t = yf_seo_title();
	return '' !== $t ? esc_html( $t ) : $title;
}

/**
 * Robots directives.
 *
 * @param array $robots Directives.
 * @return array
 */
function yf_seo_wp_robots( $robots ) {
	if ( ! yf_seo_public() ) {
		return $robots;
	}
	$r = yf_seo_robots_rules();
	if ( $r['noindex'] ) {
		unset( $robots['index'], $robots['max-image-preview'], $robots['max-snippet'], $robots['max-video-preview'] );
		$robots['noindex'] = true;
	} else {
		unset( $robots['noindex'] );
		$robots['index']             = true;
		$robots['max-image-preview'] = 'large';
		$robots['max-snippet']       = '-1';
		$robots['max-video-preview'] = '-1';
	}
	if ( $r['nofollow'] ) {
		unset( $robots['follow'] );
		$robots['nofollow'] = true;
	} else {
		unset( $robots['nofollow'] );
		$robots['follow'] = true;
	}
	return $robots;
}

/**
 * Prints the head tags.
 */
function yf_seo_print_head() {
	$lang    = yf_seo_lang();
	$ctx     = yf_seo_context();
	$rules   = yf_seo_robots_rules();
	$desc    = yf_seo_description( $lang );
	$canon   = yf_seo_canonical( $lang );
	$title   = yf_seo_title( $lang );
	$indexed = ! $rules['noindex'];

	echo "\n<!-- Yalla Flora SEO -->\n";
	if ( '' !== $desc ) {
		echo '<meta name="description" content="' . esc_attr( $desc ) . '">' . "\n";
	}
	if ( '' !== $canon && ( $indexed || yf_seo_is_filtered() ) ) {
		echo '<link rel="canonical" href="' . esc_url( $canon ) . '">' . "\n";
	}
	if ( $indexed ) {
		yf_seo_print_prev_next( $lang );
		$own = $ctx['obj'] ? yf_seo_obj_get( $ctx['obj'], 'canonical', $lang ) : '';
		if ( '' === $own && ( ! $ctx['obj'] || yf_seo_translated( $ctx['obj'], $lang ) ) ) {
			foreach ( yf_seo_hreflang() as $hl => $url ) {
				echo '<link rel="alternate" hreflang="' . esc_attr( $hl ) . '" href="' . esc_url( $url ) . '">' . "\n";
			}
		}
	}
	if ( yf_opt( 'seo.og', true ) ) {
		yf_seo_print_social( $title, $desc, '' !== $canon ? $canon : yf_seo_view_url( $lang ), $lang );
	}
	$color = sanitize_hex_color( (string) yf_opt( 'seo.theme_color', '#faf6f0' ) );
	if ( $color ) {
		echo '<meta name="theme-color" content="' . esc_attr( $color ) . '">' . "\n";
	}
	if ( is_front_page() || ! is_paged() ) {
		yf_seo_print_verification();
	}
	echo "<!-- / Yalla Flora SEO -->\n";
}

/**
 * <link rel="prev|next"> on listings.
 *
 * @param string $lang Language.
 */
function yf_seo_print_prev_next( $lang ) {
	if ( is_singular() || is_404() || is_search() || yf_seo_is_filtered() ) {
		return;
	}
	global $wp_query;
	$paged = max( 1, (int) get_query_var( 'paged' ) );
	$max   = isset( $wp_query->max_num_pages ) ? (int) $wp_query->max_num_pages : 0;
	$base  = yf_seo_base_url( $lang );
	if ( '' === $base ) {
		return;
	}
	if ( $paged > 1 ) {
		echo '<link rel="prev" href="' . esc_url( yf_seo_paged_url( $base, $paged - 1 ) ) . '">' . "\n";
	}
	if ( $max > $paged ) {
		echo '<link rel="next" href="' . esc_url( yf_seo_paged_url( $base, $paged + 1 ) ) . '">' . "\n";
	}
}

/**
 * Open Graph and X cards.
 *
 * @param string $title Title.
 * @param string $desc  Description.
 * @param string $url   Address.
 * @param string $lang  Language.
 */
function yf_seo_print_social( $title, $desc, $url, $lang ) {
	$ctx   = yf_seo_context();
	$post  = $ctx['post'];
	$info  = yf_seo_lang_info( $lang );
	$type  = 'website';
	$price = null;
	if ( 'post' === $ctx['type'] && $post ) {
		$type = 'article';
	} elseif ( 'product' === $ctx['type'] && $post && function_exists( 'wc_get_product' ) ) {
		$type    = 'product';
		$product = wc_get_product( $post->ID );
		if ( $product && '' !== (string) $product->get_price() ) {
			$amount = $product->is_type( 'variable' ) ? $product->get_variation_price( 'min', true ) : wc_get_price_to_display( $product );
			$price  = array(
				'amount'   => wc_format_decimal( $amount, wc_get_price_decimals() ),
				'currency' => function_exists( 'yf_currency' ) ? (string) yf_currency() : get_woocommerce_currency(),
				'stock'    => $product->is_in_stock() ? ( 'onbackorder' === $product->get_stock_status() ? 'preorder' : 'in stock' ) : 'out of stock',
				'text'     => yf_seo_price_text( $product ),
			);
		}
	}
	$img  = yf_seo_share_image( $lang );
	$tags = array(
		'og:locale'      => $info['og'],
		'og:type'        => $type,
		'og:site_name'   => yf_seo_site_name( $lang ),
		'og:title'       => $title,
		'og:description' => $desc,
		'og:url'         => $url,
	);
	foreach ( $tags as $k => $v ) {
		if ( '' !== (string) $v ) {
			echo '<meta property="' . esc_attr( $k ) . '" content="' . esc_attr( (string) $v ) . '">' . "\n";
		}
	}
	foreach ( yf_seo_langs() as $code ) {
		if ( $code !== $lang && ( ! $ctx['obj'] || yf_seo_translated( $ctx['obj'], $code ) ) ) {
			echo '<meta property="og:locale:alternate" content="' . esc_attr( yf_seo_lang_info( $code )['og'] ) . '">' . "\n";
		}
	}
	if ( $img ) {
		echo '<meta property="og:image" content="' . esc_url( $img['url'] ) . '">' . "\n";
		if ( 0 === strpos( $img['url'], 'https://' ) ) {
			echo '<meta property="og:image:secure_url" content="' . esc_url( $img['url'] ) . '">' . "\n";
		}
		if ( $img['w'] && $img['h'] ) {
			echo '<meta property="og:image:width" content="' . (int) $img['w'] . '">' . "\n";
			echo '<meta property="og:image:height" content="' . (int) $img['h'] . '">' . "\n";
		}
		$alt = '' !== $img['alt'] ? $img['alt'] : $title;
		echo '<meta property="og:image:alt" content="' . esc_attr( $alt ) . '">' . "\n";
	}
	if ( 'article' === $type && $post ) {
		echo '<meta property="article:published_time" content="' . esc_attr( (string) get_post_time( 'c', true, $post ) ) . '">' . "\n";
		echo '<meta property="article:modified_time" content="' . esc_attr( (string) get_post_modified_time( 'c', true, $post ) ) . '">' . "\n";
		$cat = yf_seo_primary_term( $post );
		if ( $cat ) {
			echo '<meta property="article:section" content="' . esc_attr( yf_seo_term_text( $cat, 'name', $lang ) ) . '">' . "\n";
		}
		$page = (string) yf_opt( 'seo.fb_page', '' );
		if ( '' === $page ) {
			$page = (string) yf_opt( 'social.facebook', '' );
		}
		if ( '' !== $page ) {
			echo '<meta property="article:publisher" content="' . esc_url( $page ) . '">' . "\n";
		}
	}
	if ( $price ) {
		echo '<meta property="product:price:amount" content="' . esc_attr( $price['amount'] ) . '">' . "\n";
		echo '<meta property="product:price:currency" content="' . esc_attr( $price['currency'] ) . '">' . "\n";
		echo '<meta property="product:availability" content="' . esc_attr( $price['stock'] ) . '">' . "\n";
		echo '<meta property="product:condition" content="new">' . "\n";
		echo '<meta property="product:retailer_item_id" content="' . esc_attr( (string) $post->ID ) . '">' . "\n";
	}
	$app = preg_replace( '/\D/', '', (string) yf_opt( 'seo.fb_app', '' ) );
	if ( '' !== $app ) {
		echo '<meta property="fb:app_id" content="' . esc_attr( $app ) . '">' . "\n";
	}
	if ( ! yf_opt( 'seo.twitter', true ) ) {
		return;
	}
	echo '<meta name="twitter:card" content="' . ( $img ? 'summary_large_image' : 'summary' ) . '">' . "\n";
	$handle = ltrim( trim( (string) yf_opt( 'seo.twitter_site', '' ) ), '@' );
	if ( preg_match( '/^[A-Za-z0-9_]{1,15}$/', $handle ) ) {
		echo '<meta name="twitter:site" content="@' . esc_attr( $handle ) . '">' . "\n";
	}
	echo '<meta name="twitter:title" content="' . esc_attr( $title ) . '">' . "\n";
	if ( '' !== $desc ) {
		echo '<meta name="twitter:description" content="' . esc_attr( yf_seo_cut( $desc, 200 ) ) . '">' . "\n";
	}
	if ( $img ) {
		echo '<meta name="twitter:image" content="' . esc_url( $img['url'] ) . '">' . "\n";
	}
	if ( $price ) {
		echo '<meta name="twitter:label1" content="' . esc_attr__( 'Price', 'yalla-flora' ) . '">' . "\n";
		echo '<meta name="twitter:data1" content="' . esc_attr( $price['text'] ) . '">' . "\n";
		echo '<meta name="twitter:label2" content="' . esc_attr__( 'Availability', 'yalla-flora' ) . '">' . "\n";
		echo '<meta name="twitter:data2" content="' . esc_attr( 'out of stock' === $price['stock'] ? __( 'Out of stock', 'yalla-flora' ) : __( 'In stock', 'yalla-flora' ) ) . '">' . "\n";
	}
}

/**
 * Site verification codes.
 */
function yf_seo_print_verification() {
	$codes = array(
		'google-site-verification'     => 'seo.verify_google',
		'msvalidate.01'                => 'seo.verify_bing',
		'yandex-verification'          => 'seo.verify_yandex',
		'p:domain_verify'              => 'seo.verify_pinterest',
		'facebook-domain-verification' => 'seo.verify_facebook',
		'baidu-site-verification'      => 'seo.verify_baidu',
	);
	foreach ( $codes as $name => $key ) {
		$code = yf_seo_verify_code( (string) yf_opt( $key, '' ) );
		if ( '' !== $code ) {
			echo '<meta name="' . esc_attr( $name ) . '" content="' . esc_attr( $code ) . '">' . "\n";
		}
	}
}

/**
 * Takes over the head when the module is in charge.
 */
function yf_seo_head_hooks() {
	if ( ! yf_seo_on() ) {
		return;
	}
	add_filter( 'pre_get_document_title', 'yf_seo_document_title', 99 );
	add_filter( 'wp_robots', 'yf_seo_wp_robots', 20 );
	add_action( 'wp_head', 'yf_seo_print_head', 2 );
	remove_action( 'wp_head', 'rel_canonical' );
	remove_action( 'wp_head', 'wp_shortlink_wp_head' );
	remove_action( 'wp_head', 'wp_generator' );
	remove_action( 'wp_head', 'wlwmanifest_link' );
	remove_action( 'wp_head', 'rsd_link' );
	remove_action( 'wp_head', 'adjacent_posts_rel_link_wp_head' );
	// Filtered shop pages and search results send the header too (files and crawlers that skip HTML).
	add_action(
		'template_redirect',
		function () {
			if ( yf_seo_public() && ! is_admin() && yf_seo_robots_rules()['noindex'] && ( yf_seo_is_filtered() || is_search() ) ) {
				header( 'X-Robots-Tag: noindex, follow', true );
			}
		},
		50
	);
}
add_action( 'after_setup_theme', 'yf_seo_head_hooks', 20 );
