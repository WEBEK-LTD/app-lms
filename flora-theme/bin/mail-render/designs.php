<?php
/**
 * Random email designs with the HTML the server makes of them, as JSON for
 * compare.js. Run by bin/check-mail-render.sh.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

yf_cmp_lib();
$seed = (int) getenv( 'SEED' );
$many = max( 1, (int) getenv( 'N' ) );
mt_srand( $seed );

$pick  = function ( array $a ) {
	return $a[ mt_rand( 0, count( $a ) - 1 ) ];
};
$ids   = function_exists( 'wc_get_products' ) ? wc_get_products( array( 'limit' => 9, 'return' => 'ids', 'status' => 'publish' ) ) : array();
$pics  = array_values( array_filter( array_map( 'get_post_thumbnail_id', $ids ) ) );
$ids   = $ids ? $ids : array( 1 );
$pics  = $pics ? $pics : array( 1 );
$codes = get_posts( array( 'post_type' => 'shop_coupon', 'numberposts' => 3, 'post_status' => 'publish' ) );
$codes = array_merge( array( '', 'nope' ), wp_list_pluck( $codes, 'post_title' ) );
$words = array( 'Peonies are <em>here</em>', 'L’atelier <strong>“fleurs”</strong> & <a href="https://ex.test/?a=1&amp;b=2">lien</a>', 'وصلت <em>الزهور</em> اليوم', '{hello} <span style="color:#aa3355">Buy</span><br>two <u>now</u>', '<ul><li>One</li><li>Two <em>x</em></li></ul>', '', 'It\'s 5 < 6 "quoted"' );

$value = function ( array $f ) use ( $pick, $words, $ids, $pics, $codes ) {
	switch ( $f[0] ) {
		case 'rich':
		case 'line':
			$o = array();
			foreach ( array( 'en', 'fr', 'ar' ) as $l ) {
				if ( mt_rand( 0, 4 ) ) {
					$o[ $l ] = $pick( $words );
				}
			}
			return $o;
		case 'html':
			return $pick( array( '', '<p style="color:red">Hi & bye</p>', '<table><tr><td>x</td></tr></table>' ) );
		case 'url':
			return $pick( array( '', '/shop/', 'https://ex.test/a?b=1&c=2', 'mailto:a@example.test' ) );
		case 'int':
			return mt_rand( $f[2], min( $f[3], 400 ) );
		case 'img':
			return $pick( array_merge( array( 0 ), $pics ) );
		case 'product':
			return $pick( array_merge( array( 0, 99999999 ), $ids ) );
		case 'products':
			return array_slice( $ids, mt_rand( 0, 4 ), mt_rand( 0, 5 ) );
		case 'pick':
			return $pick( $f[2] );
		case 'flag':
			return (bool) mt_rand( 0, 1 );
		case 'color':
			return $pick( array( '', 'none', 'bg', 'paper', 'soft', 'tint', 'ink', 'accent', 'acct', 'btn', 'line', '#123456', '#fff0aa', '#0f7a63' ) );
		case 'day':
			return $pick( array( '', '2026-02-14', '2026-12-31' ) );
		case 'moment':
			return $pick( array( '', '2027-02-14T18:00' ) );
		case 'code':
			return $pick( $codes );
		case 'review':
			return $pick( array( '', 'woo-1', 'shop-x' ) );
	}
	return $f[1];
};

// Pictures are not drawn: only the HTML is compared, so they get made-up addresses.
// Nor does every shop have reviews: these two are made up as well.
$three = array( 'en' => 'en', 'fr' => 'fr', 'ar' => 'ar' );
$had   = array(
	'r|'      => array(
		'ok'    => 1,
		'by'    => array( 'en' => 'Test & co', 'fr' => 'Essai', 'ar' => 'تجربة' ),
		'city'  => array( 'en' => '', 'fr' => 'Ville "x"', 'ar' => 'مدينة' ),
		'stars' => array( 'en' => 5, 'fr' => 4, 'ar' => 5 ),
		't'     => array( 'en' => 'It’s <good>.', 'fr' => 'Très bien, l’équipe !', 'ar' => 'جميل جداً، شكراً.' ),
		'p'     => $three,
	),
	'r|woo-1' => array(
		'ok'    => 1,
		'by'    => array_fill_keys( $three, 'Test' ),
		'city'  => array_fill_keys( $three, '' ),
		'stars' => array_fill_keys( $three, 5 ),
		't'     => array_fill_keys( $three, 'وصلت الباقة في الموعد.' ),
		'p'     => $three,
	),
);
$fetch = function ( $k ) use ( &$had ) {
	if ( ! isset( $had[ $k ] ) ) {
		$a = explode( '|', $k );
		if ( in_array( $a[0], array( 'p', 'l', 'c', 'r', 'd', 'm' ), true ) ) {
			$had[ $k ] = yf_cmp_fetch( $k );
		} elseif ( ! mt_rand( 0, 14 ) ) {
			$had[ $k ] = array( '', 0, 0 );
		} else {
			$w         = preg_match( '/\|(\d+)x(\d+)/', $k, $m ) ? (int) $m[1] : ( 'logo' === $a[0] ? (int) $a[2] : 640 );
			$had[ $k ] = array( 'https://ex.test/yf-mail/' . md5( $k ) . '.jpg?a=1&b=2', $w, 100 );
		}
	}
	return $had[ $k ];
};

$base           = yf_cmp_base();
$base['social'] = array( array( 'instagram', 'Instagram', 'https://instagram.com/x' ), array( 'facebook', 'Facebook', 'https://facebook.com/x?a&b' ) );
$base['app']['links'] = array( array( 'ios', 'App Store', 'https://apps.apple.com/x' ), array( 'android', 'Google Play', 'https://play.google.com/x' ), array( 'appgallery', 'AppGallery', 'https://appgallery.huawei.com/x' ) );
$fonts          = array();
foreach ( yf_cmp_fonts() as $k => $f ) {
	if ( isset( $f['ar'] ) ) {
		$fonts[] = $k;
	}
}
$out = array(
	'seed'  => $seed,
	'kit'   => array(
		'looks' => yf_cmp_looks(),
		'fonts' => yf_cmp_fonts(),
	),
	'cases' => array(),
);
for ( $i = 0; $i < $many; $i++ ) {
	$b          = $base;
	$b['fonts'] = (bool) mt_rand( 0, 3 );
	$b['logo']  = mt_rand( 0, 3 ) ? $b['logo'] : 0;
	$d          = array(
		'look'    => $pick( array_keys( yf_cmp_looks() ) ),
		'langs'   => $pick( array( array( 'en', 'fr', 'ar' ), array( 'ar', 'en' ), array( 'fr' ) ) ),
		'subject' => $value( array( 'line', '' ) ),
		'pre'     => $value( array( 'line', '' ) ),
		'motion'  => (bool) mt_rand( 0, 1 ),
		'foot'    => array(
			'social' => (bool) mt_rand( 0, 1 ),
			'note'   => $value( array( 'rich', '' ) ),
		),
		'style'   => mt_rand( 0, 1 ) ? array(
			'head' => $pick( $fonts ),
			'text' => $pick( $fonts ),
			'em'   => $pick( array( 'light', 'italic', 'colour' ) ),
			'r'    => mt_rand( 0, 40 ),
			'br'   => mt_rand( 0, 99 ),
			'tint' => $pick( array( '#ffe278', '#0b1e3f' ) ),
		) : array(),
		'rows'    => array(),
	);
	for ( $r = mt_rand( 1, 7 ); $r > 0; $r-- ) {
		$row = array( 'cols' => $pick( yf_cmp_columns() ) );
		foreach ( yf_cmp_row_fields() as $k => $f ) {
			$row[ $k ] = $value( $f );
		}
		foreach ( $row['cols'] as $c ) {
			$cell = array();
			for ( $q = mt_rand( 0, 3 ); $q > 0; $q-- ) {
				$t     = $pick( array_keys( yf_cmp_blocks() ) );
				$block = array(
					't'  => $t,
					'hm' => ! mt_rand( 0, 6 ),
				);
				foreach ( yf_cmp_blocks()[ $t ]['f'] as $k => $f ) {
					$block[ $k ] = $value( $f );
				}
				$cell[] = $block;
			}
			$row['cells'][] = $cell;
		}
		$d['rows'][] = $row;
	}
	$d    = yf_cmp_design_clean( $d );
	$l    = $pick( array( 'en', 'fr', 'ar' ) );
	$data = array(
		'base' => $b,
		'get'  => array(),
	);
	for ( $z = 0; $z < 6; $z++ ) {
		$x    = new YF_Cmp_Draw( $d, $l, $data );
		$html = $x->html();
		foreach ( array_keys( $x->want ) as $k ) {
			$data['get'][ $k ] = $fetch( $k );
		}
		if ( ! $x->want ) {
			break;
		}
	}
	$out['cases'][] = array(
		'd'    => $d,
		'l'    => $l,
		'data' => $data,
		'html' => $html,
	);
}
file_put_contents( getenv( 'OUT' ), wp_json_encode( $out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions
