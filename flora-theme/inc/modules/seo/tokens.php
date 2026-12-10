<?php
/**
 * Title and description templates: tokens, rendering, and the titles and
 * descriptions of any object in any language (used by the head, the SEO
 * box, the sitemaps and the audit).
 *
 * Tokens: %title% %sitename% %tagline% %sep% %city% %category% %price%
 * %sku% %excerpt% %page% %search% %date% %year% %count%.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The tokens, with their help text (Flora Admin).
 *
 * @return array<string,string>
 */
function yf_seo_token_help() {
	return array(
		'%title%'    => __( 'Name of the product, page, post or category', 'yalla-flora' ),
		'%sitename%' => __( 'Shop name', 'yalla-flora' ),
		'%tagline%'  => __( 'Tagline', 'yalla-flora' ),
		'%sep%'      => __( 'Separator', 'yalla-flora' ),
		'%city%'     => __( 'Your city (Knowledge graph)', 'yalla-flora' ),
		'%category%' => __( 'Main category of a product or post', 'yalla-flora' ),
		'%price%'    => __( 'Product price', 'yalla-flora' ),
		'%sku%'      => __( 'Product SKU', 'yalla-flora' ),
		'%excerpt%'  => __( 'Short description', 'yalla-flora' ),
		'%count%'    => __( 'Number of products in a category', 'yalla-flora' ),
		'%page%'     => __( '“Page 2” on later pages of a listing', 'yalla-flora' ),
		'%search%'   => __( 'Search words', 'yalla-flora' ),
		'%date%'     => __( 'Date of a date archive', 'yalla-flora' ),
		'%year%'     => __( 'Current year', 'yalla-flora' ),
	);
}

/**
 * A view description for an object (the same shape as yf_seo_context()).
 *
 * @param WP_Post|WP_Term $obj Object.
 * @return array
 */
function yf_seo_subject( $obj ) {
	$s = array(
		'type'  => 'page',
		'post'  => null,
		'term'  => null,
		'user'  => null,
		'paged' => 1,
		'obj'   => $obj,
	);
	if ( $obj instanceof WP_Post ) {
		$s['post'] = $obj;
		$front     = 'page' === get_option( 'show_on_front' ) && (int) get_option( 'page_on_front' ) === (int) $obj->ID;
		$shop      = function_exists( 'wc_get_page_id' ) && (int) wc_get_page_id( 'shop' ) === (int) $obj->ID;
		$s['type'] = $front ? 'front' : ( $shop ? 'shop' : ( in_array( $obj->post_type, array( 'product', 'post' ), true ) ? $obj->post_type : 'page' ) );
	} elseif ( $obj instanceof WP_Term ) {
		$s['term'] = $obj;
		$s['type'] = in_array( $obj->taxonomy, array( 'product_cat', 'product_tag' ), true ) ? $obj->taxonomy : 'term';
	}
	return $s;
}

/**
 * The main category of a product (the one chosen in the SEO box, else the deepest) or of a post.
 *
 * @param WP_Post $post Post.
 * @return WP_Term|null
 */
function yf_seo_primary_term( $post ) {
	$post = get_post( $post );
	if ( ! $post ) {
		return null;
	}
	$tax   = 'product' === $post->post_type ? 'product_cat' : ( 'post' === $post->post_type ? 'category' : '' );
	$terms = $tax ? get_the_terms( $post, $tax ) : false;
	if ( ! $terms || is_wp_error( $terms ) ) {
		return null;
	}
	$want = (int) get_post_meta( $post->ID, '_yf_seo_primary_cat', true );
	if ( $want ) {
		foreach ( $terms as $t ) {
			if ( (int) $t->term_id === $want ) {
				return $t;
			}
		}
	}
	$best  = null;
	$depth = -1;
	foreach ( $terms as $t ) {
		if ( 'uncategorized' === $t->slug ) {
			continue;
		}
		$d = count( get_ancestors( $t->term_id, $tax, 'taxonomy' ) );
		if ( $d > $depth ) {
			$best  = $t;
			$depth = $d;
		}
	}
	return $best ? $best : $terms[0];
}

/**
 * A product's price as plain text in the current currency ("350 MAD").
 *
 * @param WC_Product $product Product.
 * @return string
 */
function yf_seo_price_text( $product ) {
	if ( ! $product || ! is_object( $product ) || '' === (string) $product->get_price() ) {
		return '';
	}
	$amount = $product->is_type( 'variable' ) ? (float) $product->get_variation_price( 'min', true ) : (float) wc_get_price_to_display( $product );
	$html   = function_exists( 'yf_money' ) ? (string) yf_money( $amount ) : (string) wc_price( $amount );
	return trim( preg_replace( '/\s+/u', ' ', html_entity_decode( wp_strip_all_tags( $html ), ENT_QUOTES, 'UTF-8' ) ) );
}

/**
 * The plain name of the subject in a language (what %title% stands for).
 *
 * @param array  $s    Subject.
 * @param string $lang Language.
 * @return string
 */
function yf_seo_subject_name( array $s, $lang ) {
	if ( $s['post'] ) {
		return wp_strip_all_tags( yf_seo_post_text( $s['post'], 'title', $lang ) );
	}
	if ( $s['term'] ) {
		return wp_strip_all_tags( yf_seo_term_text( $s['term'], 'name', $lang ) );
	}
	if ( $s['user'] ) {
		return (string) $s['user']->display_name;
	}
	if ( 'search' === $s['type'] ) {
		return get_search_query( false );
	}
	if ( 'archive' === $s['type'] ) {
		$pt = get_queried_object();
		return $pt && isset( $pt->labels->name ) ? (string) $pt->labels->name : '';
	}
	if ( 'front' === $s['type'] ) {
		return yf_seo_site_name( $lang );
	}
	return '';
}

/**
 * The values of every token for a subject in a language.
 *
 * @param array  $s    Subject.
 * @param string $lang Language.
 * @return array<string,string>
 */
function yf_seo_tokens( array $s, $lang ) {
	$sep  = yf_seo_sep();
	$post = $s['post'];
	$term = $s['term'];
	$map  = array(
		'%title%'    => yf_seo_subject_name( $s, $lang ),
		'%sitename%' => yf_seo_site_name( $lang ),
		'%tagline%'  => yf_seo_tagline( $lang ),
		'%sep%'      => $sep,
		'%city%'     => yf_seo_city( $lang ),
		'%category%' => '',
		'%price%'    => '',
		'%sku%'      => '',
		'%excerpt%'  => '',
		'%count%'    => '',
		/* translators: %d: page number */
		'%page%'     => $s['paged'] > 1 ? $sep . ' ' . sprintf( __( 'Page %d', 'yalla-flora' ), (int) $s['paged'] ) : '',
		'%search%'   => 'search' === $s['type'] ? get_search_query( false ) : '',
		'%date%'     => '',
		'%year%'     => wp_date( 'Y' ),
	);
	if ( $post ) {
		$cat = yf_seo_primary_term( $post );
		if ( $cat ) {
			$map['%category%'] = wp_strip_all_tags( yf_seo_term_text( $cat, 'name', $lang ) );
		}
		$map['%excerpt%'] = yf_seo_cut( yf_seo_plain( yf_seo_post_text( $post, 'excerpt', $lang ) ), 150 );
		if ( 'product' === $post->post_type && function_exists( 'wc_get_product' ) ) {
			$product = wc_get_product( $post->ID );
			if ( $product ) {
				$map['%price%'] = yf_seo_price_text( $product );
				$map['%sku%']   = (string) $product->get_sku();
			}
		}
	}
	if ( $term ) {
		$map['%count%'] = (string) (int) $term->count;
	}
	if ( 'date' === $s['type'] ) {
		$y = (int) get_query_var( 'year' );
		$m = (int) get_query_var( 'monthnum' );
		$d = (int) get_query_var( 'day' );
		if ( $y && $m && $d ) {
			$map['%date%'] = date_i18n( (string) get_option( 'date_format' ), mktime( 0, 0, 0, $m, $d, $y ) );
		} elseif ( $y && $m ) {
			$map['%date%'] = date_i18n( 'F Y', mktime( 0, 0, 0, $m, 1, $y ) );
		} elseif ( $y ) {
			$map['%date%'] = (string) $y;
		}
	}
	return $map;
}

/**
 * Renders a template.
 *
 * @param string $tpl  Template with tokens.
 * @param array  $s    Subject.
 * @param string $lang Language.
 * @return string Plain text.
 */
function yf_seo_render( $tpl, array $s, $lang ) {
	$tpl = (string) $tpl;
	if ( false === strpos( $tpl, '%' ) ) {
		return trim( wp_strip_all_tags( $tpl ) );
	}
	$out = strtr( $tpl, yf_seo_tokens( $s, $lang ) );
	$out = preg_replace( '/%[a-z_]+%/', '', $out ); // Unknown tokens.
	return yf_seo_tidy( $out );
}

/**
 * Tidies a rendered title: no doubled or dangling separators, one space.
 *
 * @param string $t Text.
 * @return string
 */
function yf_seo_tidy( $t ) {
	$sep = preg_quote( yf_seo_sep(), '/' );
	$set = '(?:' . $sep . '|[–—|·•~])';
	$t   = wp_strip_all_tags( (string) $t );
	$t   = preg_replace( '/\s+/u', ' ', $t );
	$t   = preg_replace( '/\s*' . $set . '\s*([.,;:،])/u', '$1', $t );     // "Roses – ." → "Roses."
	$t   = preg_replace( '/(' . $set . ')(\s*' . $set . ')+/u', '$1', $t ); // "a – – b" → "a – b".
	$t   = preg_replace( '/^[\s.,;:]*' . $set . '\s*|\s*' . $set . '[\s]*$/u', '', $t );
	$t   = preg_replace( '/\s+([.,;:])/u', '$1', $t );
	$t   = preg_replace( '/([.,;:،])\1+/u', '$1', $t );
	return trim( (string) $t, " \t\n\r\0\x0B,;:" );
}

/**
 * The title template of a page type in a language.
 *
 * @param string $type Type.
 * @param string $lang Language.
 * @return string
 */
function yf_seo_tpl( $type, $lang ) {
	$t = (string) yf_opt_t( 'seo.tpl_' . $type, '', $lang );
	return '' !== trim( $t ) ? $t : '%title% %sep% %sitename%';
}

/**
 * The SEO title of a subject in a language (own title, else the template).
 *
 * @param array  $s    Subject.
 * @param string $lang Language.
 * @param bool   $own  Use the object's own SEO title when it has one.
 * @return string
 */
function yf_seo_title_of( array $s, $lang, $own = true ) {
	$custom = $own && $s['obj'] ? yf_seo_obj_get( $s['obj'], 'title', $lang ) : '';
	if ( '' !== $custom ) {
		return yf_seo_render( $custom, $s, $lang );
	}
	return yf_seo_render( yf_seo_tpl( $s['type'], $lang ), $s, $lang );
}

/**
 * The automatic description of a post in a language (excerpt or short
 * description, then the content, then the type's template).
 *
 * @param array  $s    Subject.
 * @param string $lang Language.
 * @return string
 */
function yf_seo_auto_desc( array $s, $lang ) {
	$text = '';
	if ( $s['post'] ) {
		$post = $s['post'];
		$text = yf_seo_plain( yf_seo_post_text( $post, 'excerpt', $lang ) );
		if ( '' === $text && 'shop' !== $s['type'] ) {
			$text = yf_seo_plain( yf_seo_post_text( $post, 'content', $lang ) );
		}
	} elseif ( $s['term'] ) {
		$text = yf_seo_plain( yf_seo_term_text( $s['term'], 'description', $lang ) );
	}
	if ( '' === $text && 'front' === $s['type'] ) {
		$text = (string) yf_opt_t( 'seo.front_desc', '', $lang );
		$text = '' !== trim( $text ) ? $text : yf_seo_tagline( $lang );
	}
	if ( mb_strlen( $text ) < 40 && in_array( $s['type'], array( 'product', 'product_cat', 'shop' ), true ) ) {
		$tpl = (string) yf_opt_t( 'seo.dtpl_' . $s['type'], '', $lang );
		if ( '' !== trim( $tpl ) ) {
			$text = trim( $text . ' ' . yf_seo_render( $tpl, $s, $lang ) );
		}
	}
	return yf_seo_cut( $text, 158 );
}

/**
 * The meta description of a subject in a language.
 *
 * @param array  $s    Subject.
 * @param string $lang Language.
 * @return string
 */
function yf_seo_desc_of( array $s, $lang ) {
	$custom = $s['obj'] ? yf_seo_obj_get( $s['obj'], 'desc', $lang ) : '';
	if ( '' !== $custom ) {
		return yf_seo_cut( yf_seo_render( $custom, $s, $lang ), 300 );
	}
	if ( 'front' === $s['type'] ) {
		$front = (string) yf_opt_t( 'seo.front_desc', '', $lang );
		if ( '' !== trim( $front ) ) {
			return yf_seo_cut( yf_seo_render( $front, $s, $lang ), 300 );
		}
	}
	if ( 'shop' === $s['type'] && ! yf_seo_obj_get( $s['obj'], 'desc', $lang ) ) {
		$auto = $s['post'] ? yf_seo_plain( yf_seo_post_text( $s['post'], 'excerpt', $lang ) ) : '';
		return '' !== $auto ? yf_seo_cut( $auto, 158 ) : yf_seo_cut( yf_seo_render( (string) yf_opt_t( 'seo.dtpl_shop', '', $lang ), $s, $lang ), 158 );
	}
	if ( in_array( $s['type'], array( 'search', '404', 'date' ), true ) ) {
		return '';
	}
	if ( 'author' === $s['type'] && $s['user'] ) {
		return yf_seo_cut( yf_seo_plain( (string) $s['user']->description ), 158 );
	}
	return yf_seo_auto_desc( $s, $lang );
}
