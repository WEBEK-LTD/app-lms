<?php
/**
 * What an email shows that is not written in its design: products and their
 * prices, coupons, reviews, dates, the shop's name and address. Both email
 * renderers (PHP and the editor's) ask for it by key:
 *
 *   p|402              A product.
 *   l|best|0|4         A list of products: best, new, sale, cat (with its id), flowers.
 *   c|SPRING20         A coupon.
 *   r|woo-12           A review ("r|" = the newest five-star one).
 *   d|2026-02-14       A day in words.
 *   m|2026-02-14T18:00 A moment in words.
 *   scene|… stage|…    Pictures: see pictures.php.
 *
 * Texts come back in every language, by code.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * What a key asks for.
 *
 * @param string $key Key.
 * @return array|null Null: a picture that is not drawn yet.
 */
function yf_cmp_fetch( $key ) {
	static $had = array();
	$key = (string) $key;
	if ( ! isset( $had[ $key ] ) ) {
		$a    = explode( '|', $key );
		$make = array(
			'p' => 'yf_cmp_fetch_product',
			'l' => 'yf_cmp_fetch_list',
			'c' => 'yf_cmp_fetch_coupon',
			'r' => 'yf_cmp_fetch_review',
			'd' => 'yf_cmp_fetch_day',
			'm' => 'yf_cmp_fetch_moment',
		);
		$got = isset( $make[ $a[0] ] ) ? $make[ $a[0] ]( $a ) : yf_cmp_pic( $key );
		if ( null === $got ) {
			return null;
		}
		$had[ $key ] = $got;
	}
	return $had[ $key ];
}

/**
 * Calls a function once per language, in that language.
 *
 * @param callable $fn ( string $lang ): mixed.
 * @return array<string,mixed>
 */
function yf_cmp_each_lang( callable $fn ) {
	$out = array();
	foreach ( array_keys( yf_all_langs() ) as $l ) {
		yf_switch_lang( $l );
		try {
			$out[ $l ] = $fn( $l );
		} finally {
			yf_restore_lang();
		}
	}
	return $out;
}

/**
 * Plain text out of HTML.
 *
 * @param string $html HTML.
 * @return string
 */
function yf_cmp_plain( $html ) {
	return trim( preg_replace( '/[ \t\x{00a0}]+/u', ' ', html_entity_decode( wp_strip_all_tags( (string) $html ), ENT_QUOTES, 'UTF-8' ) ) );
}

/**
 * An amount in the shop's own currency, as plain text.
 *
 * @param float $n Amount.
 * @return string
 */
function yf_cmp_money( $n ) {
	$args = array( 'currency' => yf_currency_base() );
	if ( function_exists( 'wc_get_price_decimals' ) && (float) $n === floor( (float) $n ) ) {
		$args['decimals'] = 0; // 390 MAD, not 390,00 MAD.
	}
	return str_replace( ' ', "\xc2\xa0", yf_cmp_plain( yf_money( (float) $n, $args ) ) );
}

/**
 * A product: its name, address and price per language.
 *
 * @param string[] $a Parts of the key.
 * @return array ok, att, cut, n, u, now, was.
 */
function yf_cmp_fetch_product( array $a ) {
	$id = absint( $a[1] ?? 0 );
	$p  = $id && function_exists( 'wc_get_product' ) ? wc_get_product( $id ) : null;
	if ( ! $p || 'publish' !== $p->get_status() ) {
		return array( 'ok' => 0 );
	}
	$att  = (int) $p->get_image_id();
	$from = false;
	if ( $p->is_type( 'variable' ) ) {
		$now  = (float) $p->get_variation_price( 'min', true );
		$was  = (float) $p->get_variation_regular_price( 'min', true );
		$from = $now < (float) $p->get_variation_price( 'max', true );
	} else {
		$now = (float) wc_get_price_to_display( $p );
		$was = '' !== (string) $p->get_regular_price() ? (float) wc_get_price_to_display( $p, array( 'price' => (float) $p->get_regular_price() ) ) : $now;
	}
	$text = yf_cmp_each_lang(
		function ( $l ) use ( $id, $p, $now, $was, $from ) {
			$name = (string) yf_tr_post( $id, 'title', $l );
			/* translators: %s: the lowest price of a bouquet sold in several sizes */
			$price = $now > 0 ? ( $from ? sprintf( __( 'From %s', 'yalla-flora' ), yf_cmp_money( $now ) ) : yf_cmp_money( $now ) ) : '';
			return array( yf_cmp_plain( '' !== $name ? $name : $p->get_name() ), yf_url( (string) get_permalink( $id ), $l ), $price, $was > $now && $now > 0 ? yf_cmp_money( $was ) : '' );
		}
	);
	return array(
		'ok'  => 1,
		'att' => $att,
		'cut' => $att && function_exists( 'yf_popup_cut' ) && yf_popup_cut( $att ) ? 1 : 0,
		'n'   => array_map( 'current', $text ),
		'u'   => array_combine( array_keys( $text ), array_column( $text, 1 ) ),
		'now' => array_combine( array_keys( $text ), array_column( $text, 2 ) ),
		'was' => array_combine( array_keys( $text ), array_column( $text, 3 ) ),
	);
}

/**
 * A list of products.
 *
 * @param string[] $a l, best | new | sale | cat | flowers, category id, how many.
 * @return int[]
 */
function yf_cmp_fetch_list( array $a ) {
	if ( ! function_exists( 'wc_get_products' ) ) {
		return array();
	}
	$src = (string) ( $a[1] ?? 'best' );
	$n   = max( 1, min( 12, (int) ( $a[3] ?? 4 ) ) );
	if ( 'flowers' === $src ) {
		return function_exists( 'yf_popup_best_flowers' ) ? yf_popup_best_flowers( $n ) : array();
	}
	$q = array(
		'status'       => 'publish',
		'visibility'   => 'catalog',
		'stock_status' => 'instock',
		'return'       => 'ids',
		'limit'        => $n,
		'orderby'      => 'new' === $src ? 'date' : 'popularity',
		'order'        => 'DESC',
	);
	if ( 'sale' === $src ) {
		$on = array_filter( array_map( 'absint', wc_get_product_ids_on_sale() ) );
		if ( ! $on ) {
			return array();
		}
		$q['include'] = array_values( $on );
	}
	if ( 'cat' === $src ) {
		$t = get_term( absint( $a[2] ?? 0 ), 'product_cat' );
		if ( ! $t instanceof WP_Term ) {
			return array();
		}
		$q['category'] = array( $t->slug );
	}
	return array_values( array_map( 'absint', (array) wc_get_products( $q ) ) );
}

/**
 * A coupon and what it gives.
 *
 * @param string[] $a Parts of the key.
 * @return array ok, gone, code, off, min, until (per language).
 */
function yf_cmp_fetch_coupon( array $a ) {
	$code = (string) ( $a[1] ?? '' );
	$c    = '' !== $code && class_exists( 'WC_Coupon' ) ? new WC_Coupon( $code ) : null;
	if ( ! $c || ! $c->get_id() || 'publish' !== get_post_status( $c->get_id() ) ) {
		return array( 'ok' => 0 );
	}
	$end  = $c->get_date_expires();
	$end  = $end ? $end->getTimestamp() : 0;
	$min  = (float) $c->get_minimum_amount();
	$text = yf_cmp_each_lang(
		function ( $l ) use ( $c, $min, $end ) {
			$n = (float) $c->get_amount();
			if ( $n > 0 ) {
				$num = rtrim( rtrim( number_format( $n, 2, '.', '' ), '0' ), '.' );
				$off = $c->is_type( 'percent' ) ? '-' . $num . ( 'fr' === $l ? "\xc2\xa0%" : '%' ) : '-' . yf_cmp_money( $n );
			} else {
				$off = $c->get_free_shipping() ? __( 'Free delivery', 'yalla-flora' ) : '';
			}
			return array(
				$off,
				/* translators: %s: smallest basket a coupon works with */
				$min > 0 ? sprintf( __( 'On baskets from %s.', 'yalla-flora' ), yf_cmp_money( $min ) ) : '',
				/* translators: %s: last day a coupon works, e.g. "14 February" */
				$end ? sprintf( __( 'Until %s.', 'yalla-flora' ), wp_date( _x( 'j F', 'day and month', 'yalla-flora' ), $end - 1 ) ) : '',
			);
		}
	);
	$left = $c->get_usage_limit() && $c->get_usage_count() >= $c->get_usage_limit();
	return array(
		'ok'    => 1,
		'gone'  => ( $end && $end < time() ) || $left ? 1 : 0,
		'end'   => $end,
		'code'  => strtoupper( $c->get_code() ),
		'off'   => array_map( 'current', $text ),
		'min'   => array_combine( array_keys( $text ), array_column( $text, 1 ) ),
		'until' => array_combine( array_keys( $text ), array_column( $text, 2 ) ),
	);
}

/**
 * The language some words are written in, as well as it shows without a
 * dictionary: by their letters, then by the small words French and English use.
 *
 * @param string $t Words.
 * @return string ar, fr or en.
 */
function yf_cmp_lang_of( $t ) {
	if ( preg_match_all( '/[\x{0600}-\x{06FF}]/u', $t ) > preg_match_all( '/[A-Za-z\x{00C0}-\x{024F}]/u', $t ) ) {
		return 'ar';
	}
	$fr = preg_match_all( '/(?<!\p{L})(?:[cdjlmnst]|qu)[\x{2019}\']\p{L}|(?<!\p{L})(?:les?|la|des?|du|une?|et|est|était|très|avec|pour|merci|je|nous|vous|mes|qui|que|sur|dans|pas|plus|au|aux|ce|cette)(?!\p{L})/iu', $t );
	$en = preg_match_all( '/(?<!\p{L})(?:the|and|was|were|is|are|very|with|for|thanks?|you|we|my|it|they|to|of|this|that|so|in|not|have|has|had|her|his)(?!\p{L})/iu', $t );
	return $fr > $en ? 'fr' : 'en';
}

/**
 * A customer's review. Left to itself, each language gets one written in it.
 *
 * @param string[] $a r, id ('' = the newest one with five stars and a few words).
 * @return array ok, and per language: by, city, stars, t (text), p (what they bought).
 */
function yf_cmp_fetch_review( array $a ) {
	if ( ! function_exists( 'yf_reviews' ) ) {
		return array( 'ok' => 0 );
	}
	$want = (string) ( $a[1] ?? '' );
	$out  = array( 'ok' => 0 );
	$rows = yf_cmp_each_lang(
		function ( $l ) {
			return yf_reviews(
				array(
					'lang'  => $l,
					'limit' => 0,
				)
			);
		}
	);
	foreach ( $rows as $l => $list ) {
		$got = null;
		foreach ( $list as $r ) {
			$len = function_exists( 'mb_strlen' ) ? mb_strlen( $r['text'] ) : strlen( $r['text'] );
			if ( '' !== $want ) {
				if ( $r['id'] === $want ) {
					$got = $r;
					break;
				}
			} elseif ( 5 === (int) $r['rating'] && $len > 24 && $len < 260 ) {
				$own = ( '' !== $r['lang'] ? $r['lang'] : yf_cmp_lang_of( $r['text'] ) ) === $l;
				if ( $own || ! $got ) {
					$got = $r;
				}
				if ( $own ) {
					break;
				}
			}
		}
		if ( $got ) {
			$out['ok']          = 1;
			$out['by'][ $l ]    = yf_cmp_plain( $got['author'] );
			$out['city'][ $l ]  = yf_cmp_plain( $got['city'] );
			$out['stars'][ $l ] = max( 0, min( 5, (int) $got['rating'] ) );
			$out['t'][ $l ]     = yf_cmp_plain( $got['text'] );
			$out['p'][ $l ]     = yf_cmp_plain( $got['product_name'] );
		}
	}
	return $out;
}

/**
 * A day in words.
 *
 * @param string[] $a Parts of the key.
 * @return array ok, d (number), m (month), w (weekday) per language.
 */
function yf_cmp_fetch_day( array $a ) {
	$at = preg_match( '/^\d{4}-\d\d-\d\d$/', $a[1] ?? '' ) ? date_create_immutable( $a[1] . ' 12:00', wp_timezone() ) : null;
	if ( ! $at ) {
		return array( 'ok' => 0 );
	}
	$ts   = $at->getTimestamp();
	$text = yf_cmp_each_lang(
		function () use ( $ts ) {
			return array( wp_date( 'F', $ts ), wp_date( 'l', $ts ) );
		}
	);
	return array(
		'ok' => 1,
		'ts' => $ts,
		'd'  => $at->format( 'j' ),
		'm'  => array_map( 'current', $text ),
		'w'  => array_combine( array_keys( $text ), array_column( $text, 1 ) ),
	);
}

/**
 * A moment in words.
 *
 * @param string[] $a Parts of the key.
 * @return array ok, ts, f (per language).
 */
function yf_cmp_fetch_moment( array $a ) {
	$at = preg_match( '/^\d{4}-\d\d-\d\dT\d\d:\d\d$/', $a[1] ?? '' ) ? date_create_immutable( $a[1], wp_timezone() ) : null;
	if ( ! $at ) {
		return array( 'ok' => 0 );
	}
	$ts = $at->getTimestamp();
	return array(
		'ok' => 1,
		'ts' => $ts,
		'f'  => yf_cmp_each_lang(
			function () use ( $ts ) {
				/* translators: a moment, see https://www.php.net/date — e.g. "Saturday 14 February, 18:00" */
				return wp_date( _x( 'l j F, H:i', 'day and time', 'yalla-flora' ), $ts );
			}
		),
	);
}

/**
 * What every email of the shop shares.
 *
 * @return array
 */
function yf_cmp_base() {
	static $b = null;
	if ( null !== $b ) {
		return $b;
	}
	$logo = (int) yf_opt( 'mail.logo', 0 );
	$logo = $logo ? $logo : (int) get_theme_mod( 'custom_logo' );
	$home = untrailingslashit( set_url_scheme( (string) get_option( 'home' ) ) );
	$text = yf_cmp_each_lang(
		function ( $l ) use ( $home ) {
			$site = yf_mail_site_name( $l );
			$addr = trim( (string) yf_opt_t( 'mail.address', '', $l ) );
			$addr = '' !== $addr ? $addr : trim( (string) yf_opt_t( 'store.address', '', $l ) );
			return array(
				'site'  => $site,
				'home'  => yf_url( $home . '/', $l ),
				'shop'  => yf_url( function_exists( 'wc_get_page_permalink' ) ? (string) wc_get_page_permalink( 'shop' ) : $home . '/', $l ),
				'addr'  => trim( wp_strip_all_tags( $addr ) ),
				'why'   => str_replace( '{site_name}', $site, (string) yf_opt_t( 'cmp.why', '', $l ) ),
				'unsub' => __( 'Unsubscribe', 'yalla-flora' ),
				'view'  => __( 'Read it in your browser', 'yalla-flora' ),
				'units' => array( _x( 'days', 'countdown', 'yalla-flora' ), _x( 'hours', 'countdown', 'yalla-flora' ), _x( 'minutes', 'countdown', 'yalla-flora' ), _x( 'seconds', 'countdown', 'yalla-flora' ) ),
				'code'  => __( 'Your code', 'yalla-flora' ),
				'scan'  => __( 'Point your phone’s camera here', 'yalla-flora' ),
				'app'   => array(
					'ios'        => __( 'Download on the', 'yalla-flora' ),
					'android'    => __( 'Get it on', 'yalla-flora' ),
					'appgallery' => __( 'Explore it on', 'yalla-flora' ),
				),
			);
		}
	);
	$social = array();
	foreach ( function_exists( 'yf_social_networks' ) ? yf_social_networks() : array() as $k => $label ) {
		$url = yf_cmp_url( (string) yf_opt( 'social.' . $k, '' ) );
		if ( '' !== $url && is_readable( YF_DIR . 'assets/mail/icons/' . $k . '.png' ) ) {
			$social[] = array( $k, $label, $url );
		}
	}
	$app = array(
		'name'  => '',
		'links' => array(),
		'url'   => array(),
	);
	if ( function_exists( 'yf_app_links' ) ) {
		$names = yf_app_stores();
		foreach ( yf_app_links() as $store => $url ) {
			$app['links'][] = array( $store, $names[ $store ] ?? $store, $url );
		}
		$app['name'] = yf_cmp_plain( yf_app_name() );
		foreach ( array_keys( yf_all_langs() ) as $l ) {
			$app['url'][ $l ] = yf_app_url( $l );
		}
	}
	$dirs = array();
	foreach ( yf_all_langs() as $l => $i ) {
		$dirs[ $l ] = 'rtl' === $i['dir'] ? 'rtl' : 'ltr';
	}
	$b = array(
		'root'   => $home,
		'dir'    => $dirs,
		'l'      => $text,
		'logo'   => $logo,
		'social' => $social,
		'app'    => $app,
		'fonts'  => yf_on( 'cmp.fonts' ),
	);
	return $b;
}
