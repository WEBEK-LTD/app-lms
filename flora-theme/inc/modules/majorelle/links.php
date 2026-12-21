<?php
/**
 * Majorelle: text, link and image references (docs/MAJORELLE.md › Links
 * and images), resolved when the page is drawn, in the visitor's language.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Text of a language map, or a plain string.
 *
 * @param mixed $v Map (en/fr/ar) or string.
 * @return string
 */
function yf_mj_t( $v ) {
	if ( is_array( $v ) ) {
		return trim( yf_pick( $v ) );
	}
	return is_scalar( $v ) ? trim( (string) $v ) : '';
}

/**
 * A heading: "{word}" in italics (escaped HTML).
 *
 * @param mixed  $v   Text or map.
 * @param string $cls Class of the accent.
 * @return string
 */
function yf_mj_title( $v, $cls = 'mj-em' ) {
	// Punctuation right after the hairline part stays with it ("{send}?" → "{send?}").
	$t = preg_replace( '/\}([.,!?؟…:;]+)/u', '$1}', yf_mj_t( $v ) );
	return yf_accent( $t, $cls );
}

/**
 * Rich text of a body/answer field: the tags the contract allows, and the
 * shop's details ([yf_store], [yf_store_if]).
 *
 * @param mixed $v Text or map.
 * @return string Safe HTML.
 */
function yf_mj_rich( $v ) {
	$html = yf_mj_t( $v );
	if ( '' === $html ) {
		return '';
	}
	if ( false === strpos( $html, '<' ) ) {
		$html = wpautop( $html );
	}
	$allowed = array(
		'p'          => array( 'class' => true ),
		'h2'         => array( 'id' => true ),
		'h3'         => array( 'id' => true ),
		'h4'         => array( 'id' => true ),
		'ul'         => array(),
		'ol'         => array(),
		'li'         => array(),
		'strong'     => array(),
		'b'          => array(),
		'em'         => array(),
		'i'          => array(),
		'br'         => array(),
		'blockquote' => array(),
		'table'      => array(),
		'thead'      => array(),
		'tbody'      => array(),
		'tr'         => array(),
		'th'         => array( 'scope' => true ),
		'td'         => array(),
		'a'          => array(
			'href'   => true,
			'target' => true,
			'rel'    => true,
		),
	);
	// Links inside text may use the reference syntax too: href="page:contact".
	$html = (string) preg_replace_callback(
		'/href="([a-z]+:[^"]*|wa|tel|mail)"/',
		function ( $m ) {
			if ( preg_match( '#^(https?|mailto|tel):#', $m[1] ) ) {
				return $m[0];
			}
			$u = yf_mj_link( html_entity_decode( $m[1] ) );
			return 'href="' . esc_url( '' !== $u ? $u : '#' ) . '"';
		},
		$html
	);
	$html = wp_kses( $html, $allowed );
	// The shop's own details ([yf_store], [yf_store_if]) come after the
	// cleaning: those tags print escaped HTML of their own.
	return function_exists( 'yf_store_tags' ) ? yf_store_tags( $html ) : $html;
}

/**
 * A page made by a demo, by its key (or a page with that slug).
 *
 * @param string $key Page key.
 * @return int
 */
function yf_mj_page_id( $key ) {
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
		if ( function_exists( 'yf_i18n_raw' ) ) {
			yf_i18n_raw( true );
		}
		$p  = get_page_by_path( $key );
		$id = $p instanceof WP_Post && 'publish' === $p->post_status ? (int) $p->ID : 0;
		if ( function_exists( 'yf_i18n_raw' ) ) {
			yf_i18n_raw( false );
		}
	}
	return $cache[ $key ] = $id; // phpcs:ignore Squiz.PHP.DisallowMultipleAssignments.Found
}

/**
 * A post by demo key or slug.
 *
 * @param string $type Post type.
 * @param string $slug Slug.
 * @return int
 */
function yf_mj_post_id( $type, $slug ) {
	static $cache = array();
	$slug = sanitize_title( $slug );
	$k    = $type . ':' . $slug;
	if ( isset( $cache[ $k ] ) ) {
		return $cache[ $k ];
	}
	$ids = get_posts(
		array(
			'post_type'        => $type,
			'post_status'      => 'publish',
			'meta_key'         => '_yf_demo', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
			'meta_value'       => $k, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
			'fields'           => 'ids',
			'numberposts'      => 1,
			'suppress_filters' => true,
			'no_found_rows'    => true,
		)
	);
	if ( ! $ids ) {
		$ids = get_posts(
			array(
				'post_type'        => $type,
				'post_status'      => 'publish',
				'name'             => $slug,
				'fields'           => 'ids',
				'numberposts'      => 1,
				'suppress_filters' => true,
				'no_found_rows'    => true,
			)
		);
	}
	return $cache[ $k ] = $ids ? (int) $ids[0] : 0; // phpcs:ignore Squiz.PHP.DisallowMultipleAssignments.Found
}

/**
 * A product term by slug.
 *
 * @param string $slug Slug.
 * @param string $tax  Taxonomy.
 * @return WP_Term|null
 */
function yf_mj_term( $slug, $tax = 'product_cat' ) {
	if ( ! taxonomy_exists( $tax ) ) {
		return null;
	}
	if ( function_exists( 'yf_i18n_raw' ) ) {
		yf_i18n_raw( true );
	}
	$t = get_term_by( 'slug', sanitize_title( $slug ), $tax );
	if ( function_exists( 'yf_i18n_raw' ) ) {
		yf_i18n_raw( false );
	}
	return $t instanceof WP_Term ? $t : null;
}

/**
 * The address of a link reference.
 *
 * @param mixed $ref page:<key>, wc:shop|cart|checkout|myaccount, cat:<slug>, tag:<slug>,
 *                   product:<slug>, post:<slug>, url:https://…, wa, tel, mail, an
 *                   address, or a builder link array (url).
 * @return string '' when it leads nowhere.
 */
function yf_mj_link( $ref ) {
	if ( is_array( $ref ) ) {
		$ref = isset( $ref['url'] ) ? (string) $ref['url'] : '';
	}
	$ref = trim( (string) $ref );
	if ( '' === $ref ) {
		return '';
	}
	if ( '#' === $ref[0] || '/' === $ref[0] || preg_match( '#^(https?:|mailto:|tel:)#', $ref ) ) {
		return '/' === $ref[0] && 0 !== strpos( $ref, '//' ) ? home_url( $ref ) : $ref;
	}
	if ( 'wa' === $ref ) {
		return function_exists( 'yf_layout_whatsapp_url' ) ? (string) yf_layout_whatsapp_url() : '';
	}
	if ( 'tel' === $ref ) {
		$p = function_exists( 'yf_phone' ) ? yf_phone( (string) yf_opt( 'store.phone', '' ) ) : '';
		return '' !== $p ? 'tel:' . $p : '';
	}
	if ( 'mail' === $ref ) {
		$m = sanitize_email( (string) yf_opt( 'store.email', '' ) );
		return $m ? 'mailto:' . $m : '';
	}
	$pos = strpos( $ref, ':' );
	if ( false === $pos ) {
		return '';
	}
	$kind = substr( $ref, 0, $pos );
	$val  = substr( $ref, $pos + 1 );
	$hash = '';
	if ( false !== strpos( $val, '#' ) ) {
		list( $val, $hash ) = explode( '#', $val, 2 );
		$hash               = '#' . sanitize_title( $hash );
	}
	$url = '';
	switch ( $kind ) {
		case 'page':
			$id  = yf_mj_page_id( $val );
			$url = $id ? (string) get_permalink( $id ) : '';
			break;
		case 'wc':
			if ( yf_wc() ) {
				$id  = wc_get_page_id( sanitize_key( $val ) );
				$url = $id > 0 ? (string) get_permalink( $id ) : ( 'shop' === $val ? (string) get_post_type_archive_link( 'product' ) : '' );
			}
			break;
		case 'cat':
		case 'tag':
			$t = yf_mj_term( $val, 'cat' === $kind ? 'product_cat' : 'product_tag' );
			$l = $t ? get_term_link( $t ) : '';
			$url = is_string( $l ) ? $l : '';
			break;
		case 'product':
		case 'post':
			$id  = yf_mj_post_id( $kind, $val );
			$url = $id ? (string) get_permalink( $id ) : '';
			break;
		case 'url':
			$url = esc_url_raw( $val );
			break;
	}
	return '' !== $url ? $url . $hash : '';
}

/**
 * The attachment of an image reference.
 *
 * @param mixed $ref product:<slug>[:n], banner:<name>, cat:<slug>, an ID, or a media array (id).
 * @return int 0 when none.
 */
function yf_mj_image_id( $ref ) {
	static $cache = array();
	if ( is_array( $ref ) ) {
		return isset( $ref['id'] ) ? (int) $ref['id'] : 0;
	}
	if ( is_numeric( $ref ) ) {
		return (int) $ref;
	}
	$ref = trim( (string) $ref );
	if ( '' === $ref || false === strpos( $ref, ':' ) ) {
		return 0;
	}
	if ( isset( $cache[ $ref ] ) ) {
		return $cache[ $ref ];
	}
	$parts = explode( ':', $ref );
	$kind  = $parts[0];
	$slug  = sanitize_title( $parts[1] ?? '' );
	$n     = max( 1, (int) ( $parts[2] ?? 1 ) );
	$id    = 0;
	$find  = function ( $key ) {
		$ids = get_posts(
			array(
				'post_type'        => 'attachment',
				'post_status'      => 'inherit',
				'meta_key'         => '_yf_demo', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
				'meta_value'       => $key, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
				'fields'           => 'ids',
				'numberposts'      => 1,
				'suppress_filters' => true,
				'no_found_rows'    => true,
			)
		);
		return $ids ? (int) $ids[0] : 0;
	};
	if ( 'product' === $kind ) {
		$id = $find( 'img:product:' . $slug . ':' . $n );
		if ( ! $id && yf_wc() ) {
			$pid = yf_mj_post_id( 'product', $slug );
			$p   = $pid ? wc_get_product( $pid ) : null;
			if ( $p ) {
				$all = array_merge( array( (int) $p->get_image_id() ), array_map( 'intval', $p->get_gallery_image_ids() ) );
				$id  = isset( $all[ $n - 1 ] ) ? (int) $all[ $n - 1 ] : (int) $p->get_image_id();
			}
		}
	} elseif ( 'banner' === $kind ) {
		$id = $find( 'img:banner:' . $slug );
	} elseif ( 'cat' === $kind ) {
		$t  = yf_mj_term( $slug );
		$id = $t ? (int) get_term_meta( $t->term_id, 'thumbnail_id', true ) : 0;
		if ( ! $id && $t ) {
			$id = yf_mj_term_cover( $t );
		}
	}
	return $cache[ $ref ] = $id; // phpcs:ignore Squiz.PHP.DisallowMultipleAssignments.Found
}

/**
 * A photograph for a category without its own: its best-selling product's.
 *
 * @param WP_Term $t Term.
 * @return int
 */
function yf_mj_term_cover( $t ) {
	$key = '_yf_mj_cover';
	$id  = (int) get_term_meta( $t->term_id, $key, true );
	if ( $id && wp_attachment_is_image( $id ) ) {
		return $id;
	}
	$ids = get_posts(
		array(
			'post_type'        => 'product',
			'post_status'      => 'publish',
			'numberposts'      => 6,
			'fields'           => 'ids',
			'suppress_filters' => true,
			'meta_key'         => 'total_sales', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
			'orderby'          => array(
				'meta_value_num' => 'DESC',
				'menu_order'     => 'ASC',
			),
			'tax_query'        => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
				array(
					'taxonomy' => $t->taxonomy,
					'terms'    => array( $t->term_id ),
				),
			),
		)
	);
	$id = 0;
	foreach ( $ids as $pid ) {
		$id = (int) get_post_thumbnail_id( $pid );
		if ( $id ) {
			break;
		}
	}
	if ( $id ) {
		update_term_meta( $t->term_id, $key, $id );
	}
	return $id;
}

/**
 * An <img> for an image reference.
 *
 * @param mixed  $ref   Reference.
 * @param string $size  Image size.
 * @param array  $attr  Attributes (class, sizes, loading, alt…).
 * @return string
 */
function yf_mj_img( $ref, $size = 'large', array $attr = array() ) {
	$id = yf_mj_image_id( $ref );
	// A photograph with a cut-out stands on the stage as the cut-out (§4),
	// unless the caller asks for the photograph itself ('photo' => true).
	$cut = $id && empty( $attr['photo'] ) && function_exists( 'yf_img_cutout' ) ? yf_mj_cut( $id ) : null;
	unset( $attr['photo'] );
	if ( $cut ) {
		$k = min( 1, 360 / max( 1, $cut['w'], $cut['h'] ) );
		return '<img class="mj-cut ' . esc_attr( (string) ( $attr['class'] ?? '' ) ) . '" src="' . esc_url( $cut['url'] ) . '" srcset="' . esc_url( $cut['url_sm'] ) . ' ' . (int) round( $cut['w'] * $k ) . 'w, ' . esc_url( $cut['url'] ) . ' ' . (int) $cut['w'] . 'w" sizes="' . esc_attr( (string) ( $attr['sizes'] ?? '(min-width: 900px) 40vw, 90vw' ) ) . '" width="' . (int) $cut['w'] . '" height="' . (int) $cut['h'] . '" alt="' . esc_attr( (string) ( $attr['alt'] ?? '' ) ) . '" loading="' . esc_attr( (string) ( $attr['loading'] ?? 'lazy' ) ) . '"' . ( ! empty( $attr['fetchpriority'] ) ? ' fetchpriority="' . esc_attr( (string) $attr['fetchpriority'] ) . '"' : '' ) . ' decoding="async">';
	}
	if ( $id ) {
		if ( '' === (string) get_post_meta( $id, '_yf_mj_tone', true ) ) {
			yf_mj_image_tone( $id );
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
	if ( is_array( $ref ) && ! empty( $ref['url'] ) ) {
		return '<img src="' . esc_url( $ref['url'] ) . '" alt="' . esc_attr( $attr['alt'] ?? '' ) . '" class="' . esc_attr( $attr['class'] ?? '' ) . '" loading="lazy" decoding="async">';
	}
	return '';
}

/**
 * The tone of an image reference: light | dark | photo.
 *
 * @param mixed $ref Reference.
 * @return string
 */
function yf_mj_tone_of( $ref ) {
	$id = yf_mj_image_id( $ref );
	return $id ? yf_mj_image_tone( $id ) : 'photo';
}

/**
 * Buttons of a section (a list of {label, link}).
 *
 * @param mixed  $cta   List.
 * @param string $first Class of the first button.
 * @param string $rest  Class of the others.
 * @return string
 */
function yf_mj_buttons( $cta, $first = 'mj-btn', $rest = 'mj-btn mj-btn--line' ) {
	if ( ! is_array( $cta ) ) {
		return '';
	}
	if ( isset( $cta['label'] ) ) {
		$cta = array( $cta );
	}
	$out = '';
	$i   = 0;
	foreach ( $cta as $b ) {
		if ( ! is_array( $b ) ) {
			continue;
		}
		$label = yf_mj_t( $b['label'] ?? '' );
		$url   = yf_mj_link( $b['link'] ?? ( $b['url'] ?? '' ) );
		if ( '' === $label || '' === $url ) {
			continue;
		}
		$ext  = 0 === strpos( $url, 'http' ) && false === strpos( $url, (string) wp_parse_url( home_url(), PHP_URL_HOST ) );
		$out .= '<a class="' . esc_attr( $i ? $rest : $first ) . '" href="' . esc_url( $url ) . '"' . ( $ext ? ' target="_blank" rel="noopener"' : '' ) . '><span>' . esc_html( $label ) . '</span>' . yf_mj_arrow() . '</a>';
		++$i;
	}
	return '' !== $out ? '<div class="mj-actions">' . $out . '</div>' : '';
}

/**
 * The thin arrow used on links and buttons (mirrored in Arabic by CSS).
 *
 * @return string
 */
function yf_mj_arrow() {
	return '<svg class="mj-arrow" viewBox="0 0 28 10" aria-hidden="true" focusable="false"><path d="M0 5h26M22 1l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1"/></svg>';
}

/**
 * A Material Symbols icon by name (the theme's set), or the Majorelle star.
 *
 * @param string $name Icon name.
 * @param int    $size Size.
 * @return string
 */
function yf_mj_icon( $name, $size = 24 ) {
	$map  = array(
		'local_shipping'  => 'truck',
		'local_florist'   => 'f-flower',
		'schedule'        => 'clock',
		'edit'            => 'draw',
		'edit_note'       => 'draw',
		'card_giftcard'   => 'gift',
		'redeem'          => 'gift',
		'favorite'        => 'heart',
		'call'            => 'phone',
		'mail'            => 'mail',
		'chat'            => 'chat',
		'location_on'     => 'pin',
		'place'           => 'pin',
		'event'           => 'calendar',
		'verified'        => 'verified',
		'shopping_bag'    => 'bag',
		'photo_camera'    => 'eye',
		'payments'        => 'wallet',
		'credit_card'     => 'card',
		'support_agent'   => 'support',
		'help'            => 'question',
		'water_drop'      => 'f-leaf',
		'content_cut'     => 'f-leaf',
		'spa'             => 'f-leaf',
		'eco'             => 'f-leaf',
		'deployed_code'   => 'box',
		'package_2'       => 'box',
		'inventory_2'     => 'box',
		'public'          => 'globe',
		'language'        => 'globe',
		'translate'       => 'globe',
		'timer'           => 'timer',
		'refresh'         => 'refresh',
		'autorenew'       => 'refresh',
		'home'            => 'home',
		'storefront'      => 'store',
		'check_circle'    => 'check-circle',
		'thumb_up'        => 'heart',
		'celebration'     => 'gift',
		'cake'            => 'gift',
		'diversity_1'     => 'users',
		'groups'          => 'users',
		'business_center' => 'store',
		'lock'            => 'lock',
		'shield'          => 'shield',
		'local_mall'      => 'bag',
		'search'          => 'search',
		'route'           => 'route',
		'two_wheeler'     => 'f-delivery-bike',
		'delivery_dining' => 'f-delivery-bike',
		'wb_sunny'        => 'sun',
		'light_mode'      => 'sun',
		'nights_stay'     => 'moon',
		'thermostat'      => 'sun',
		'calendar_month'  => 'calendar',
		'today'           => 'calendar',
		'info'            => 'info',
		'star'            => 'star',
	);
	$name = (string) $name;
	$key  = isset( $map[ $name ] ) ? $map[ $name ] : str_replace( '_', '-', $name );
	$svg  = yf_icon( $key, $size, 'mj-ic' );
	return $svg;
}
