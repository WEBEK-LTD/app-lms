<?php
/**
 * Herbier helpers: translated text, the link and image syntax of the
 * content contract (docs/MAJORELLE.md), template parts and small formatters.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Text in the visitor's language from a translated map (or a plain string).
 *
 * @param mixed $v Map en/fr/ar or string.
 * @return string
 */
function yf_hb_t( $v ) {
	if ( is_array( $v ) ) {
		return yf_pick( $v );
	}
	return is_scalar( $v ) ? (string) $v : '';
}

/**
 * A headline with its {braced} word set in italics (escaped).
 *
 * @param mixed $v Map or string.
 * @return string Safe HTML.
 */
function yf_hb_title( $v ) {
	return yf_accent( yf_hb_t( $v ), 'hb-it' );
}

/**
 * A headline without its braces (plain text).
 *
 * @param mixed $v Map or string.
 * @return string
 */
function yf_hb_plain( $v ) {
	return str_replace( array( '{', '}' ), '', yf_hb_t( $v ) );
}

/**
 * HTML allowed in the long fields (body, a, text) of the content files.
 *
 * @return array
 */
function yf_hb_kses_tags() {
	$a = array(
		'class' => true,
		'id'    => true,
	);
	return array(
		'p'          => $a,
		'h2'         => $a,
		'h3'         => $a,
		'h4'         => $a,
		'ul'         => $a,
		'ol'         => $a,
		'li'         => $a,
		'strong'     => array(),
		'b'          => array(),
		'em'         => array(),
		'i'          => array(),
		'a'          => array(
			'href'   => true,
			'target' => true,
			'rel'    => true,
			'class'  => true,
		),
		'br'         => array(),
		'blockquote' => $a,
		'table'      => $a,
		'thead'      => array(),
		'tbody'      => array(),
		'tr'         => array(),
		'th'         => array( 'scope' => true ),
		'td'         => array(),
		'span'       => $a,
		'small'      => array(),
		'abbr'       => array( 'title' => true ),
	);
}

/**
 * Long translated HTML, cleaned, with the content links resolved
 * (href="page:about" works inside the text).
 *
 * @param mixed $v Map or string.
 * @return string Safe HTML.
 */
function yf_hb_html( $v ) {
	$html = yf_hb_t( $v );
	$html = (string) preg_replace_callback(
		'/href="((?:page|wc|cat|tag|product|post):[^"]+|wa|tel|mail)"/',
		function ( $m ) {
			return 'href="' . esc_url( yf_hb_link( $m[1] ) ) . '"';
		},
		$html
	);
	return wp_kses( $html, yf_hb_kses_tags() );
}

/**
 * A page the demo made, by its key (page:about), cached per request.
 *
 * @param string $key Page key.
 * @return int
 */
function yf_hb_page_id( $key ) {
	static $cache = array();
	$key = sanitize_key( $key );
	if ( isset( $cache[ $key ] ) ) {
		return $cache[ $key ];
	}
	$ids = get_posts(
		array(
			'post_type'        => 'page',
			'post_status'      => 'publish',
			'meta_key'         => '_yf_demo', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
			'meta_value'       => 'page:' . $key, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
			'fields'           => 'ids',
			'numberposts'      => 1,
			'suppress_filters' => true,
			'no_found_rows'    => true,
		)
	);
	$id = $ids ? (int) $ids[0] : 0;
	if ( ! $id ) {
		$p  = get_page_by_path( $key );
		$id = $p ? (int) $p->ID : 0;
	}
	$cache[ $key ] = $id;
	return $id;
}

/**
 * A post by its (English) slug.
 *
 * @param string $type Post type.
 * @param string $slug Slug.
 * @return int
 */
function yf_hb_post_id( $type, $slug ) {
	static $cache = array();
	$k = $type . ':' . $slug;
	if ( ! isset( $cache[ $k ] ) ) {
		$ids         = get_posts(
			array(
				'post_type'        => $type,
				'name'             => sanitize_title( $slug ),
				'post_status'      => 'publish',
				'fields'           => 'ids',
				'numberposts'      => 1,
				'suppress_filters' => true,
				'no_found_rows'    => true,
			)
		);
		$cache[ $k ] = $ids ? (int) $ids[0] : 0;
	}
	return $cache[ $k ];
}

/**
 * A term by slug, without the language filter on slugs.
 *
 * @param string $slug Slug.
 * @param string $tax  Taxonomy.
 * @return WP_Term|null
 */
function yf_hb_term( $slug, $tax = 'product_cat' ) {
	static $cache = array();
	$k = $tax . ':' . $slug;
	if ( ! array_key_exists( $k, $cache ) ) {
		if ( ! taxonomy_exists( $tax ) ) {
			return null;
		}
		$t           = get_term_by( 'slug', sanitize_title( $slug ), $tax );
		$cache[ $k ] = $t instanceof WP_Term ? $t : null;
	}
	return $cache[ $k ];
}

/**
 * Resolves a content link ('page:about', 'wc:shop', 'cat:roses', 'wa'…).
 *
 * @param string $link Link.
 * @return string URL ('' when it points nowhere).
 */
function yf_hb_link( $link ) {
	if ( is_array( $link ) ) {
		$link = isset( $link['url'] ) ? (string) $link['url'] : '';
	}
	$link = trim( (string) $link );
	if ( '' === $link ) {
		return '';
	}
	// A plain address typed in a builder.
	if ( '#' === $link[0] || '/' === $link[0] || preg_match( '#^(https?:|mailto:|tel:)#', $link ) ) {
		return '/' === $link[0] && 0 !== strpos( $link, '//' ) ? home_url( $link ) : $link;
	}
	if ( 'wa' === $link ) {
		return function_exists( 'yf_layout_whatsapp_url' ) ? (string) yf_layout_whatsapp_url() : '';
	}
	if ( 'tel' === $link ) {
		$p = preg_replace( '/[^0-9+]/', '', (string) yf_opt( 'store.phone' ) );
		return $p ? 'tel:' . $p : '';
	}
	if ( 'mail' === $link ) {
		$e = sanitize_email( (string) yf_opt( 'store.email' ) );
		return $e ? 'mailto:' . $e : '';
	}
	$parts = explode( ':', $link, 2 );
	$kind  = $parts[0];
	$v     = isset( $parts[1] ) ? $parts[1] : '';
	switch ( $kind ) {
		case 'url':
			return esc_url_raw( $v );
		case 'page':
			$id = yf_hb_page_id( $v );
			if ( ! $id && 'journal' === $v && get_option( 'page_for_posts' ) ) {
				$id = (int) get_option( 'page_for_posts' );
			}
			return $id ? (string) get_permalink( $id ) : '';
		case 'wc':
			if ( ! yf_wc() ) {
				return '';
			}
			$u = wc_get_page_permalink( $v );
			return $u ? (string) $u : '';
		case 'cat':
		case 'tag':
			$t = yf_hb_term( $v, 'cat' === $kind ? 'product_cat' : 'product_tag' );
			if ( ! $t ) {
				return '';
			}
			$u = get_term_link( $t );
			return is_wp_error( $u ) ? '' : (string) $u;
		case 'product':
			$id = yf_hb_post_id( 'product', $v );
			return $id ? (string) get_permalink( $id ) : '';
		case 'post':
			$id = yf_hb_post_id( 'post', $v );
			return $id ? (string) get_permalink( $id ) : '';
	}
	return '';
}

/**
 * Resolves a content image ('product:slug', 'product:slug:2', 'banner:name',
 * 'cat:slug', an attachment id) to an attachment id.
 *
 * @param mixed $img Image reference.
 * @return int 0 when none.
 */
function yf_hb_image_id( $img ) {
	if ( is_numeric( $img ) ) {
		return (int) $img;
	}
	if ( is_array( $img ) ) {
		return isset( $img['id'] ) ? (int) $img['id'] : 0;
	}
	$img = (string) $img;
	if ( '' === $img ) {
		return 0;
	}
	$p = explode( ':', $img );
	switch ( $p[0] ) {
		case 'product':
			$id = yf_hb_post_id( 'product', isset( $p[1] ) ? $p[1] : '' );
			if ( ! $id ) {
				return 0;
			}
			$n = isset( $p[2] ) ? max( 1, (int) $p[2] ) : 1;
			if ( 1 === $n ) {
				return (int) get_post_thumbnail_id( $id );
			}
			$gallery = array_filter( array_map( 'intval', explode( ',', (string) get_post_meta( $id, '_product_image_gallery', true ) ) ) );
			$gallery = array_values( $gallery );
			return isset( $gallery[ $n - 2 ] ) ? (int) $gallery[ $n - 2 ] : (int) get_post_thumbnail_id( $id );
		case 'cat':
			$t = yf_hb_term( isset( $p[1] ) ? $p[1] : '' );
			if ( ! $t ) {
				return 0;
			}
			$tid = (int) get_term_meta( $t->term_id, 'thumbnail_id', true );
			if ( $tid ) {
				return $tid;
			}
			$first = get_posts(
				array(
					'post_type'   => 'product',
					'numberposts' => 1,
					'fields'      => 'ids',
					'tax_query'   => array( array( 'taxonomy' => 'product_cat', 'terms' => $t->term_id ) ), // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
					'meta_key'    => '_thumbnail_id', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
				)
			);
			return $first ? (int) get_post_thumbnail_id( $first[0] ) : 0;
		case 'banner':
			$ids = get_posts(
				array(
					'post_type'   => 'attachment',
					'post_status' => 'inherit',
					'numberposts' => 1,
					'fields'      => 'ids',
					'meta_key'    => '_yf_demo', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
					'meta_value'  => 'img:banner:' . ( isset( $p[1] ) ? $p[1] : '' ), // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
				)
			);
			return $ids ? (int) $ids[0] : 0;
	}
	return 0;
}

/**
 * An <img> for a content image reference.
 *
 * @param mixed  $img   Reference.
 * @param string $size  Image size.
 * @param array  $attr  Attributes.
 * @return string Safe HTML ('' when none).
 */
function yf_hb_img( $img, $size = 'large', array $attr = array() ) {
	$id = yf_hb_image_id( $img );
	if ( ! $id ) {
		return '';
	}
	$attr = wp_parse_args(
		$attr,
		array(
			'loading'  => 'lazy',
			'decoding' => 'async',
		)
	);
	return (string) wp_get_attachment_image( $id, $size, false, $attr );
}

/**
 * Loads a Herbier template part (template-parts/herbier/<slug>.php).
 *
 * @param string $slug Path under template-parts/herbier/.
 * @param array  $args Arguments.
 */
function yf_hb_part( $slug, array $args = array() ) {
	get_template_part( 'template-parts/' . YF_HB_PARTS . $slug, null, $args );
}

/**
 * A Herbier template part's output.
 *
 * @param string $slug Path.
 * @param array  $args Arguments.
 * @return string
 */
function yf_hb_get_part( $slug, array $args = array() ) {
	ob_start();
	yf_hb_part( $slug, $args );
	return (string) ob_get_clean();
}

/**
 * A catalogue number as the plates print it: "017".
 *
 * @param int $n Number.
 * @return string
 */
function yf_hb_no( $n ) {
	return str_pad( (string) max( 0, (int) $n ), 3, '0', STR_PAD_LEFT );
}

/**
 * An inline icon (Material Symbols, the theme's set).
 *
 * @param string $name Icon key.
 * @param int    $size Size.
 * @return string Safe HTML.
 */
function yf_hb_icon( $name, $size = 18 ) {
	return yf_icon( $name, $size, 'hb-i' );
}

/**
 * The plain-text money amount in the visitor's currency.
 *
 * @param float $amount Amount in the base currency.
 * @return string
 */
function yf_hb_money_text( $amount ) {
	if ( function_exists( 'yf_shop_money_text' ) ) {
		return yf_shop_money_text( (float) $amount );
	}
	return trim( html_entity_decode( wp_strip_all_tags( wc_price( (float) $amount ) ), ENT_QUOTES, 'UTF-8' ) );
}

/**
 * Section label: "§ 03" style numbering for a page's sections.
 *
 * @param int|null $set Set the counter (null increments).
 * @return string
 */
function yf_hb_section_no( $set = null ) {
	static $n = 0;
	if ( null !== $set ) {
		$n = (int) $set;
		return '';
	}
	++$n;
	return str_pad( (string) $n, 2, '0', STR_PAD_LEFT );
}

/**
 * Strings the scripts read (window.hbConfig).
 *
 * @return array
 */
function yf_hb_js_strings() {
	return array(
		'left'      => __( 'left', 'yalla-flora' ),
		/* translators: %s: time left, like "2 h 14 min" */
		'sameDay'   => __( 'Same-day: %s left', 'yalla-flora' ),
		/* translators: %s: a time like 09:00 */
		'tomorrow'  => __( 'Tomorrow from %s', 'yalla-flora' ),
		/* translators: %s: a day and time */
		'nextFrom'  => __( 'Next delivery %s', 'yalla-flora' ),
		'h'         => _x( 'h', 'hours, short', 'yalla-flora' ),
		'min'       => _x( 'min', 'minutes, short', 'yalla-flora' ),
		'plates'    => __( 'Plates', 'yalla-flora' ),
		'index'     => __( 'Index', 'yalla-flora' ),
		'added'     => __( 'Added to your basket.', 'yalla-flora' ),
		'error'     => __( 'Something went wrong. Please try again.', 'yalla-flora' ),
		'card'      => __( 'Your words will appear here, written by hand on the card.', 'yalla-flora' ),
		'from'      => __( 'From', 'yalla-flora' ),
		'anonymous' => __( 'A secret admirer', 'yalla-flora' ),
		'copied'    => __( 'Copied', 'yalla-flora' ),
	);
}

/**
 * The next figure number of the page (Fig. 1, Fig. 2…).
 *
 * @return int
 */
function yf_hb_fig_no() {
	static $n = 0;
	return ++$n;
}

/**
 * Adds the Material Symbols Herbier uses to the theme's icon set (the
 * shared set keeps its own drawings where a name exists in both).
 *
 * @param array $icons Icons.
 * @return array
 */
function yf_hb_icons( $icons ) {
	static $own = null;
	if ( null === $own ) {
		$own = (array) require YF_HB_DIR . 'icons.php';
	}
	return (array) $icons + $own;
}
add_filter( 'yf_icons', 'yf_hb_icons', 20 );

/**
 * Herbier's own French and Arabic strings (languages/herbier-<locale>.mo)
 * join the theme's text domain whenever the theme's file for that locale
 * is loaded.
 *
 * @param string $domain Text domain.
 * @param string $mofile File being loaded.
 */
function yf_hb_load_translations( $domain, $mofile ) {
	static $busy = false;
	if ( 'yalla-flora' !== $domain || $busy ) {
		return;
	}
	$locale = basename( (string) $mofile, '.mo' );
	$locale = (string) preg_replace( '/^yalla-flora-/', '', $locale );
	$file   = YF_DIR . 'languages/herbier-' . $locale . '.mo';
	if ( false !== strpos( (string) $mofile, 'herbier-' ) || ! is_readable( $file ) ) {
		return;
	}
	$busy = true;
	load_textdomain( 'yalla-flora', $file );
	$busy = false;
}
add_action( 'load_textdomain', 'yf_hb_load_translations', 10, 2 );
