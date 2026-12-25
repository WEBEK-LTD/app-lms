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
 * (href="page:about" works inside the text) and the shop's details
 * ([yf_store], [yf_store_if]) filled in.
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
	$html = wp_kses( $html, yf_hb_kses_tags() );
	// The shop's own details ([yf_store], [yf_store_if]) come after the
	// cleaning: those tags print escaped HTML of their own.
	return function_exists( 'yf_store_tags' ) ? yf_store_tags( $html ) : $html;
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
		'plates'    => __( 'Panes', 'yalla-flora' ),
		/* translators: %s: a colour family, like "Reds" */
		'seeAll'    => __( 'See all the %s', 'yalla-flora' ),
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
	if ( preg_match( '/^(herbier|ruban)-/', $locale ) || ! is_readable( $file ) ) {
		return;
	}
	$busy = true;
	yf_load_template_words( 'herbier', $file, (string) $mofile );
	$busy = false;
}
add_action( 'load_textdomain', 'yf_hb_load_translations', 10, 2 );

/* ── Cut-outs: one pipeline, in core (inc/core/image-tools.php) ───── */

/**
 * The cut-out of an attachment (core's). Kept for code written against
 * Herbier's earlier pipeline.
 *
 * @param int  $att     Attachment id.
 * @param bool $compute Make it now when missing.
 * @return array|null See yf_img_cutout().
 */
function yf_hb_cutout( $att, $compute = false ) {
	return yf_hb_cut_ok( function_exists( 'yf_img_cutout' ) ? yf_img_cutout( (int) $att, (bool) $compute ) : null, (int) $att );
}

/**
 * Main photographs whose product asks for the photograph, not the cut-out
 * (the product's "Show the photograph" box: a cut that ate part of the
 * subject, such as white paper on a white ground).
 *
 * @return int[] Attachment ids.
 */
function yf_hb_photo_only() {
	static $ids = null;
	if ( null === $ids ) {
		global $wpdb;
		$ids = array_map( 'intval', (array) $wpdb->get_col( "SELECT t.meta_value FROM {$wpdb->postmeta} t INNER JOIN {$wpdb->postmeta} f ON f.post_id = t.post_id AND f.meta_key = '_yf_hb_photo' AND f.meta_value = '1' WHERE t.meta_key = '_thumbnail_id'" ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}
	return $ids;
}

/**
 * Whether a cut-out may stand on Herbier's light pages (the same rule as
 * Majorelle's): one made from a black ground is used only while its rim is
 * clean, since a fringed edge would show dark on sage; that picture keeps
 * its own ground in a glass pane instead. White-ground rims are light and
 * read as part of the cut-out. The `yf_hb_use_cutout` filter can refuse
 * any other cut-out (return false) and the photograph is shown instead.
 *
 * @param array|null $cut Cut-out (see yf_img_cutout()).
 * @param int        $att Attachment.
 * @return array|null The cut-out, or null to show the photograph.
 */
function yf_hb_cut_ok( $cut, $att = 0 ) {
	if ( ! $cut ) {
		return null;
	}
	$ok = ! ( 'black' === $cut['kind'] && empty( $cut['own'] ) && (float) $cut['rim'] > (float) apply_filters( 'yf_hb_black_rim_max', 0.12 ) );
	if ( $ok && $att && empty( $cut['own'] ) && in_array( (int) $att, yf_hb_photo_only(), true ) ) {
		$ok = false;
	}
	/**
	 * Filters whether Herbier shows a cut-out or the photograph on its ground.
	 *
	 * @param bool  $ok  Use the cut-out.
	 * @param array $cut Cut-out.
	 * @param int   $att Attachment.
	 */
	return apply_filters( 'yf_hb_use_cutout', $ok, $cut, (int) $att ) ? $cut : null;
}

/**
 * The cut-out of a product's main photograph (core's).
 *
 * @param int  $product_id Product id.
 * @param bool $compute    Make it now when missing.
 * @return array|null See yf_img_cutout().
 */
function yf_hb_product_cutout( $product_id, $compute = false ) {
	$att = (int) get_post_thumbnail_id( (int) $product_id );
	return $att ? yf_hb_cutout( $att, $compute ) : null;
}

/**
 * Makes (or remakes) the cut-out of one attachment (core's).
 *
 * @param int $att Attachment id.
 * @return array Stored meta.
 */
function yf_hb_cutout_make( $att ) {
	return function_exists( 'yf_img_cutout_make' ) ? yf_img_cutout_make( (int) $att ) : array();
}

/**
 * Cut-outs (and colours) for a batch of products, through core.
 *
 * @param int $offset Offset.
 * @param int $limit  Batch size (0: all).
 * @return array{done:int,total:int,made:int}
 */
function yf_hb_cutout_rebuild( $offset = 0, $limit = 0 ) {
	$ids   = get_posts(
		array(
			'post_type'      => 'product',
			'post_status'    => array( 'publish', 'private', 'draft' ),
			'fields'         => 'ids',
			'posts_per_page' => -1,
			'orderby'        => 'ID',
			'order'          => 'ASC',
		)
	);
	$total = count( $ids );
	$slice = $limit ? array_slice( $ids, (int) $offset, (int) $limit ) : $ids;
	$made  = function_exists( 'yf_img_rebuild' ) ? (int) yf_img_rebuild( $slice ) : 0;
	return array(
		'done'  => min( $total, (int) $offset + count( $slice ) ),
		'total' => $total,
		'made'  => $made,
	);
}

/**
 * A product's picture for the light: its cut-out when there is one,
 * otherwise its photograph framed in a glass pane (never a bare rectangle).
 *
 * @param int    $product_id Product id.
 * @param string $size       'sm' (lists, 360 px) or 'lg' (stages, 900 px).
 * @param array  $attr       Extra attributes for the img (class, loading, sizes, alt).
 * @return string HTML.
 */
function yf_hb_cut_img( $product_id, $size = 'sm', $attr = array() ) {
	$product_id = (int) $product_id;
	$cut        = yf_hb_product_cutout( $product_id );
	$alt        = isset( $attr['alt'] ) ? (string) $attr['alt'] : get_the_title( $product_id );
	$cls        = isset( $attr['class'] ) ? (string) $attr['class'] : '';
	$loading    = isset( $attr['loading'] ) ? (string) $attr['loading'] : 'lazy';
	if ( $cut ) {
		$url = 'lg' === $size ? $cut['url'] : $cut['url_sm'];
		$w   = (int) $cut['w'];
		$h   = (int) $cut['h'];
		if ( 'lg' !== $size && $w > 0 ) {
			$k = min( 1, 360 / max( $w, $h ) );
			$w = (int) round( $w * $k );
			$h = (int) round( $h * $k );
		}
		return '<img class="hb-cut ' . esc_attr( $cls ) . '" src="' . esc_url( $url ) . '" width="' . $w . '" height="' . $h . '" alt="' . esc_attr( $alt ) . '" loading="' . esc_attr( $loading ) . '" decoding="async">';
	}
	$att = (int) get_post_thumbnail_id( $product_id );
	if ( ! $att ) {
		return '<span class="hb-pane-ph ' . esc_attr( $cls ) . '" aria-hidden="true"></span>';
	}
	$img = wp_get_attachment_image(
		$att,
		'lg' === $size ? 'large' : 'medium',
		false,
		array(
			'alt'      => $alt,
			'loading'  => $loading,
			'decoding' => 'async',
		)
	);
	return '<span class="hb-pane-ph ' . esc_attr( $cls ) . '">' . $img . '</span>';
}

/* ── Colour tokens (Design › Herbier) ───────────────────────────────── */

/**
 * Relative luminance of a hex colour (WCAG 2).
 *
 * @param string $hex #rrggbb.
 * @return float
 */
function yf_hb_lum( $hex ) {
	$hex = ltrim( (string) $hex, '#' );
	if ( 3 === strlen( $hex ) ) {
		$hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
	}
	$c = array();
	foreach ( array( 0, 2, 4 ) as $i ) {
		$v   = hexdec( substr( $hex, $i, 2 ) ) / 255;
		$c[] = $v <= 0.03928 ? $v / 12.92 : pow( ( $v + 0.055 ) / 1.055, 2.4 );
	}
	return 0.2126 * $c[0] + 0.7152 * $c[1] + 0.0722 * $c[2];
}

/**
 * Contrast ratio of two colours.
 *
 * @param string $a Hex.
 * @param string $b Hex.
 * @return float
 */
function yf_hb_contrast( $a, $b ) {
	$x = yf_hb_lum( $a );
	$y = yf_hb_lum( $b );
	return ( max( $x, $y ) + 0.05 ) / ( min( $x, $y ) + 0.05 );
}

/**
 * The colour darkened step by step (same hue) until small text in it
 * reaches $ratio on every one of $grounds.
 *
 * @param string   $hex     Colour.
 * @param string[] $grounds Grounds it is read on.
 * @param float    $ratio   Target.
 * @return string Hex.
 */
function yf_hb_text_tone( $hex, $grounds, $ratio = 4.6 ) {
	$hex = ltrim( (string) $hex, '#' );
	$rgb = array( hexdec( substr( $hex, 0, 2 ) ), hexdec( substr( $hex, 2, 2 ) ), hexdec( substr( $hex, 4, 2 ) ) );
	for ( $k = 1.0; $k > 0.05; $k -= 0.02 ) {
		$out = sprintf( '#%02x%02x%02x', (int) round( $rgb[0] * $k ), (int) round( $rgb[1] * $k ), (int) round( $rgb[2] * $k ) );
		$ok  = true;
		foreach ( (array) $grounds as $g ) {
			if ( yf_hb_contrast( $out, $g ) < $ratio ) {
				$ok = false;
				break;
			}
		}
		if ( $ok ) {
			return $out;
		}
	}
	return '#000000';
}

/**
 * The colour tokens from Design › Herbier, with the text tones computed so
 * every combination stays readable (WCAG AA).
 *
 * @return array<string,string> Custom property => value.
 */
function yf_hb_tokens() {
	$hex = function ( $k, $d ) {
		$v = sanitize_hex_color( (string) yf_opt( 'herbier.' . $k, $d ) );
		return $v ? strtolower( $v ) : strtolower( $d );
	};
	$bg    = $hex( 'c_bg', '#F3F5EF' );
	$ink   = $hex( 'c_ink', '#15201A' );
	$mute  = $hex( 'c_mute', '#7A867E' );
	$poppy = $hex( 'c_poppy', '#FF4D2E' );
	$leaf  = $hex( 'c_leaf', '#2E6B4E' );
	// Small text is read on the paper, the footer's sage, the sky and the sale's apricot.
	$grounds = array( $bg, '#e3ece4', '#d6e8f3', '#ffe3d6', '#e9e2f0' );
	return array(
		'--hb-bg'       => $bg,
		'--hb-ink'      => $ink,
		'--hb-mute'     => $mute,
		'--hb-mute-t'   => yf_hb_text_tone( $mute, $grounds ),
		'--hb-poppy'    => $poppy,
		'--hb-poppy-t'  => yf_hb_text_tone( $poppy, $grounds ),
		'--hb-poppy-d'  => yf_hb_text_tone( $poppy, $grounds, 3.1 ),
		'--hb-on-poppy' => yf_hb_contrast( '#ffffff', $poppy ) >= 4.5 ? '#ffffff' : $ink,
		'--hb-leaf'     => $leaf,
		'--hb-leaf-t'   => yf_hb_text_tone( $leaf, $grounds ),
	);
}

/**
 * Any picture for the light, with wp_get_attachment_image()'s arguments: its
 * cut-out when core has one (standing in space), otherwise the photograph in
 * a rounded glass pane. Never a bare white rectangle.
 *
 * @param int          $att  Attachment id.
 * @param string|int[] $size Size.
 * @param bool         $icon Unused (signature of wp_get_attachment_image()).
 * @param array        $attr Attributes.
 * @return string HTML.
 */
function yf_hb_att_img( $att, $size = 'large', $icon = false, $attr = array() ) {
	$att  = (int) $att;
	$attr = is_array( $attr ) ? $attr : array();
	if ( ! $att ) {
		return '';
	}
	$cut = yf_hb_cutout( $att );
	if ( $cut ) {
		$small = in_array( $size, array( 'thumbnail', 'medium', 'woocommerce_thumbnail', 'woocommerce_gallery_thumbnail' ), true );
		$w     = (int) $cut['w'];
		$h     = (int) $cut['h'];
		if ( $small && $w > 0 ) {
			$k = min( 1, 360 / max( $w, $h ) );
			$w = (int) round( $w * $k );
			$h = (int) round( $h * $k );
		}
		$alt = isset( $attr['alt'] ) ? (string) $attr['alt'] : (string) get_post_meta( $att, '_wp_attachment_image_alt', true );
		$out = '<img class="hb-cut' . ( ! empty( $attr['class'] ) ? ' ' . esc_attr( $attr['class'] ) : '' ) . '" src="' . esc_url( $small ? $cut['url_sm'] : $cut['url'] ) . '" width="' . $w . '" height="' . $h . '" alt="' . esc_attr( $alt ) . '"';
		$out .= ' loading="' . esc_attr( isset( $attr['loading'] ) ? (string) $attr['loading'] : 'lazy' ) . '" decoding="async"';
		if ( ! empty( $attr['fetchpriority'] ) ) {
			$out .= ' fetchpriority="' . esc_attr( $attr['fetchpriority'] ) . '"';
		}
		return $out . '>';
	}
	return '<span class="hb-pane-ph">' . wp_get_attachment_image( $att, $size, false, $attr ) . '</span>';
}
