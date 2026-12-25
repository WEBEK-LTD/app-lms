<?php
/**
 * How an email looks: its colours and its letters. Each look is light, has
 * its own display face in Latin and in Arabic, and falls back to letters
 * every mailbox has. The look of the shop's own template comes first.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

// Arabic letters and the spaces between them, for unicode-range.
const YF_CMP_ARABIC = 'U+20,U+A0,U+600-6FF,U+750-77F,U+8A0-8FF,U+200C-200F,U+2010-2011,U+FB50-FDFF,U+FE70-FEFF';

/**
 * The looks.
 *
 *   bg      Behind the email.          accent  Bands and marks; on = text on it.
 *   paper   Its sheet.                 acct    Accent words on the sheet.
 *   soft    A quiet panel.             btn     Buttons; btnt = their words.
 *   tint    A warmer panel.            petal   Three petal colours.
 *   ink, ink2, line                    em      How accent words read: light | italic | colour.
 *   r, br   Corners of pictures and panels, corners of buttons.
 *
 * @return array<string,array>
 */
function yf_cmp_looks() {
	static $looks = null;
	if ( null !== $looks ) {
		return $looks;
	}
	$looks = array(
		'stage'      => array(
			'name'   => __( 'Light stage', 'yalla-flora' ),
			'bg'     => '#fbeaed',
			'paper'  => '#fffdfc',
			'soft'   => '#ffeff2',
			'tint'   => '#ffd6e0',
			'ink'    => '#1c1418',
			'ink2'   => '#6b5a61',
			'line'   => '#f1dbe1',
			'accent' => '#e3245c',
			'acct'   => '#d01a50',
			'btn'    => '#e3245c',
			'btnt'   => '#ffffff',
			'petal'  => array( '#ffffff', '#ffb3c6', '#ff7a9c' ),
			'head'   => 'bricolage',
			'text'   => 'tight',
			'em'     => 'light',
			'r'      => 28,
			'br'     => 99,
		),
		'greenhouse' => array(
			'name'   => __( 'Greenhouse', 'yalla-flora' ),
			'bg'     => '#dfeae3',
			'paper'  => '#fbfdf9',
			'soft'   => '#eaf3ea',
			'tint'   => '#ffe3d6',
			'ink'    => '#15201a',
			'ink2'   => '#56635b',
			'line'   => '#d5e2d8',
			'accent' => '#ff6a4c',
			'acct'   => '#b83a1f',
			'btn'    => '#ff6a4c',
			'btnt'   => '#15201a',
			'petal'  => array( '#ffffff', '#ffd9cc', '#ff8a6f' ),
			'head'   => 'syne',
			'text'   => 'manrope',
			'em'     => 'colour',
			'r'      => 26,
			'br'     => 99,
		),
		'ribbon'     => array(
			'name'   => __( 'Ribbon', 'yalla-flora' ),
			'bg'     => '#ede5f6',
			'paper'  => '#fffefb',
			'soft'   => '#f6f0fa',
			'tint'   => '#ffdccb',
			'ink'    => '#2b1633',
			'ink2'   => '#5b4766',
			'line'   => '#e5daed',
			'accent' => '#ff8a5b',
			'acct'   => '#b8401f',
			'btn'    => '#2b1633',
			'btnt'   => '#fffefb',
			'petal'  => array( '#ffffff', '#ffd3bd', '#ff9d74' ),
			'head'   => 'iserif',
			'text'   => 'isans',
			'em'     => 'italic',
			'r'      => 18,
			'br'     => 99,
		),
		'atelier'    => array(
			'name'   => __( 'Atelier', 'yalla-flora' ),
			'bg'     => '#f4e9e0',
			'paper'  => '#fffaf5',
			'soft'   => '#faece6',
			'tint'   => '#f4d3d2',
			'ink'    => '#2a1a1e',
			'ink2'   => '#6b5559',
			'line'   => '#ead9d0',
			'accent' => '#8e2c48',
			'acct'   => '#8e2c48',
			'btn'    => '#8e2c48',
			'btnt'   => '#ffffff',
			'petal'  => array( '#fff6f2', '#f3bcc4', '#d9607c' ),
			'head'   => 'fraunces',
			'text'   => 'dm',
			'em'     => 'italic',
			'r'      => 22,
			'br'     => 99,
		),
		'citrus'     => array(
			'name'   => __( 'Citrus', 'yalla-flora' ),
			'bg'     => '#fff0b3',
			'paper'  => '#fffef7',
			'soft'   => '#fff8dc',
			'tint'   => '#ffe278',
			'ink'    => '#23240f',
			'ink2'   => '#626347',
			'line'   => '#f0e6b8',
			'accent' => '#ffc928',
			'acct'   => '#875600',
			'btn'    => '#23240f',
			'btnt'   => '#fff8dc',
			'petal'  => array( '#ffffff', '#ffe278', '#ffb53d' ),
			'head'   => 'bricolage',
			'text'   => 'tight',
			'em'     => 'light',
			'r'      => 32,
			'br'     => 16,
		),
		'sky'        => array(
			'name'   => __( 'Morning sky', 'yalla-flora' ),
			'bg'     => '#dde9fb',
			'paper'  => '#fcfdff',
			'soft'   => '#ebf3fe',
			'tint'   => '#ffdccf',
			'ink'    => '#10203f',
			'ink2'   => '#51607c',
			'line'   => '#d6e2f4',
			'accent' => '#2f62f0',
			'acct'   => '#2450cc',
			'btn'    => '#2f62f0',
			'btnt'   => '#ffffff',
			'petal'  => array( '#ffffff', '#ffd2c2', '#a9c5ff' ),
			'head'   => 'tight',
			'text'   => 'tight',
			'em'     => 'colour',
			'r'      => 24,
			'br'     => 14,
		),
		'peony'      => array(
			'name'   => __( 'Peony', 'yalla-flora' ),
			'bg'     => '#ffc4d4',
			'paper'  => '#fff8f9',
			'soft'   => '#ffe6ec',
			'tint'   => '#ff9fba',
			'ink'    => '#3a0c1f',
			'ink2'   => '#7a4458',
			'line'   => '#ffd5df',
			'accent' => '#dc1d66',
			'acct'   => '#c0135a',
			'btn'    => '#3a0c1f',
			'btnt'   => '#fff8f9',
			'petal'  => array( '#ffffff', '#ff9fba', '#dc1d66' ),
			'head'   => 'syne',
			'text'   => 'manrope',
			'em'     => 'colour',
			'r'      => 36,
			'br'     => 99,
		),
		'eucalyptus' => array(
			'name'   => __( 'Eucalyptus', 'yalla-flora' ),
			'bg'     => '#d9e9e3',
			'paper'  => '#fbfefc',
			'soft'   => '#e9f4ef',
			'tint'   => '#bfe1d5',
			'ink'    => '#0f2b26',
			'ink2'   => '#4a645e',
			'line'   => '#d0e3dc',
			'accent' => '#0f7a63',
			'acct'   => '#0b6450',
			'btn'    => '#0f7a63',
			'btnt'   => '#ffffff',
			'petal'  => array( '#ffffff', '#cfeadf', '#7cc2ab' ),
			'head'   => 'iserif',
			'text'   => 'isans',
			'em'     => 'italic',
			'r'      => 20,
			'br'     => 10,
		),
		'paper'      => array(
			'name'   => __( 'White paper', 'yalla-flora' ),
			'bg'     => '#ffffff',
			'paper'  => '#ffffff',
			'soft'   => '#f7f5f2',
			'tint'   => '#eeeae4',
			'ink'    => '#141414',
			'ink2'   => '#5f5b57',
			'line'   => '#e7e3dd',
			'accent' => '#141414',
			'acct'   => '#141414',
			'btn'    => '#141414',
			'btnt'   => '#ffffff',
			'petal'  => array( '#f7f5f2', '#ecd5d3', '#d8a7a7' ),
			'head'   => 'iserif',
			'text'   => 'isans',
			'em'     => 'italic',
			'r'      => 4,
			'br'     => 4,
		),
	);
	/**
	 * Filters the looks an email can take.
	 *
	 * @param array $looks id => look.
	 */
	$looks = (array) apply_filters( 'yf_cmp_looks', $looks );
	return $looks;
}

/**
 * The look of the shop's own template.
 *
 * @return string
 */
function yf_cmp_shop_look() {
	$of = array(
		'majorelle' => 'stage',
		'herbier'   => 'greenhouse',
		'ruban'     => 'ribbon',
	);
	return $of[ yf_template() ] ?? 'atelier';
}

/**
 * The letters.
 *
 *   css     Family list, ending in what every mailbox has.
 *   w, b    Normal and heavy weight (head = weight as a display face).
 *   k       Its size next to the others: the same number gives the same width.
 *   thin    Its light weight, for accent words; it = it has real italics.
 *   track   Letter spacing of a heading, in hundredths of an em.
 *   lh      Line height of a heading, in percent.
 *   ar      The Arabic face that goes with it.
 *   only    the signs its files are for (they hold a stray Latin letter).
 *   files   file key, weight, style, stretch for @font-face.
 *
 * @return array<string,array>
 */
function yf_cmp_fonts() {
	return array(
		'bricolage'  => array(
			'name'    => 'Bricolage Grotesque',
			'k'       => 100,
			'thin'    => 300,
			'css'     => "'Bricolage Grotesque','Arial Narrow','Helvetica Neue',Helvetica,Arial,sans-serif",
			'mso'     => "'Arial Narrow',Arial,sans-serif",
			'head'    => 800,
			'w'       => 400,
			'b'       => 700,
			'track'   => -2,
			'lh'      => 98,
			'stretch' => 78,
			'ar'      => 'readex',
			'files'   => array( array( 'bricolage', '200 800', 'normal', '75% 100%' ) ),
		),
		'syne'       => array(
			'name'  => 'Syne',
			'k'     => 50,
			'css'   => "Syne,'Arial Black','Helvetica Neue',Helvetica,Arial,sans-serif",
			'mso'   => "'Arial Black',Arial,sans-serif",
			'head'  => 800,
			'w'     => 700,
			'b'     => 800,
			'track' => -2,
			'lh'    => 104,
			'ar'    => 'alexandria',
			'files' => array( array( 'syne', '800', 'normal', '' ) ),
		),
		'iserif'     => array(
			'name'  => 'Instrument Serif',
			'k'     => 106,
			'it'    => true,
			'css'   => "'Instrument Serif',Georgia,'Times New Roman',serif",
			'mso'   => "Georgia,'Times New Roman',serif",
			'head'  => 400,
			'w'     => 400,
			'b'     => 400,
			'track' => -1,
			'lh'    => 104,
			'ar'    => 'almarai',
			'files' => array( array( 'iserif', '400', 'normal', '' ), array( 'iserif-i', '400', 'italic', '' ) ),
		),
		'fraunces'   => array(
			'name'  => 'Fraunces',
			'k'     => 92,
			'thin'  => 300,
			'it'    => true,
			'css'   => "Fraunces,Georgia,'Times New Roman',serif",
			'mso'   => "Georgia,'Times New Roman',serif",
			'head'  => 400,
			'w'     => 400,
			'b'     => 600,
			'track' => -2,
			'lh'    => 106,
			'ar'    => 'plex',
			'files' => array( array( 'fraunces', '100 900', 'normal', '' ), array( 'fraunces-i', '100 900', 'italic', '' ) ),
		),
		'tight'      => array(
			'name'  => 'Inter Tight',
			'k'     => 78,
			'thin'  => 300,
			'css'   => "'Inter Tight',-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',Arial,sans-serif",
			'mso'   => "'Segoe UI',Arial,sans-serif",
			'head'  => 700,
			'w'     => 400,
			'b'     => 600,
			'track' => -3,
			'lh'    => 104,
			'ar'    => 'readex',
			'files' => array( array( 'tight', '100 900', 'normal', '' ) ),
		),
		'manrope'    => array(
			'name'  => 'Manrope',
			'k'     => 74,
			'thin'  => 300,
			'css'   => "Manrope,-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',Arial,sans-serif",
			'mso'   => "'Segoe UI',Arial,sans-serif",
			'head'  => 700,
			'w'     => 400,
			'b'     => 700,
			'track' => -2,
			'lh'    => 110,
			'ar'    => 'alexandria',
			'files' => array( array( 'manrope', '200 800', 'normal', '' ) ),
		),
		'isans'      => array(
			'name'  => 'Instrument Sans',
			'k'     => 76,
			'css'   => "'Instrument Sans',-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',Arial,sans-serif",
			'mso'   => "'Segoe UI',Arial,sans-serif",
			'head'  => 600,
			'w'     => 400,
			'b'     => 600,
			'track' => -2,
			'lh'    => 108,
			'ar'    => 'almarai',
			'files' => array( array( 'isans', '400', 'normal', '' ), array( 'isans-b', '600', 'normal', '' ) ),
		),
		'dm'         => array(
			'name'  => 'DM Sans',
			'k'     => 74,
			'thin'  => 300,
			'css'   => "'DM Sans',-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',Arial,sans-serif",
			'mso'   => "'Segoe UI',Arial,sans-serif",
			'head'  => 600,
			'w'     => 400,
			'b'     => 600,
			'track' => -2,
			'lh'    => 108,
			'ar'    => 'plex',
			'files' => array( array( 'dm', '100 1000', 'normal', '' ) ),
		),
		'georgia'    => array(
			'name'  => 'Georgia',
			'k'     => 84,
			'it'    => true,
			'css'   => "Georgia,'Times New Roman',serif",
			'mso'   => "Georgia,'Times New Roman',serif",
			'head'  => 400,
			'w'     => 400,
			'b'     => 700,
			'track' => -1,
			'lh'    => 112,
			'ar'    => 'arabic',
			'files' => array(),
		),
		'plain'      => array(
			'name'  => 'Helvetica, Arial',
			'k'     => 74,
			'css'   => "'Helvetica Neue',Helvetica,Arial,sans-serif",
			'mso'   => 'Arial,sans-serif',
			'head'  => 700,
			'w'     => 400,
			'b'     => 700,
			'track' => -2,
			'lh'    => 108,
			'ar'    => 'arabic',
			'files' => array(),
		),
		// Arabic faces.
		'readex'     => array(
			'name'  => 'Readex Pro',
			'k'     => 88,
			'thin'  => 300,
			'css'   => "'Readex Pro','Segoe UI','Geeza Pro',Tahoma,Arial,sans-serif",
			'mso'   => "'Segoe UI',Tahoma,Arial,sans-serif",
			'head'  => 700,
			'w'     => 300,
			'b'     => 600,
			'lh'    => 128,
			'only'  => YF_CMP_ARABIC,
			'files' => array( array( 'readex', '160 700', 'normal', '' ) ),
		),
		'alexandria' => array(
			'name'  => 'Alexandria',
			'k'     => 82,
			'thin'  => 400,
			'css'   => "Alexandria,'Segoe UI','Geeza Pro',Tahoma,Arial,sans-serif",
			'mso'   => "'Segoe UI',Tahoma,Arial,sans-serif",
			'head'  => 700,
			'w'     => 400,
			'b'     => 700,
			'lh'    => 132,
			'only'  => YF_CMP_ARABIC,
			'files' => array( array( 'alexandria', '400', 'normal', '' ), array( 'alexandria-b', '700', 'normal', '' ) ),
		),
		'almarai'    => array(
			'name'  => 'Almarai',
			'k'     => 92,
			'thin'  => 400,
			'css'   => "Almarai,'Segoe UI','Geeza Pro',Tahoma,Arial,sans-serif",
			'mso'   => "'Segoe UI',Tahoma,Arial,sans-serif",
			'head'  => 800,
			'w'     => 400,
			'b'     => 800,
			'lh'    => 132,
			'only'  => YF_CMP_ARABIC,
			'files' => array( array( 'almarai', '400', 'normal', '' ), array( 'almarai-b', '800', 'normal', '' ) ),
		),
		'plex'       => array(
			'name'  => 'IBM Plex Sans Arabic',
			'k'     => 98,
			'thin'  => 400,
			'css'   => "'IBM Plex Sans Arabic','Segoe UI','Geeza Pro',Tahoma,Arial,sans-serif",
			'mso'   => "'Segoe UI',Tahoma,Arial,sans-serif",
			'head'  => 600,
			'w'     => 400,
			'b'     => 600,
			'lh'    => 134,
			'only'  => YF_CMP_ARABIC,
			'files' => array( array( 'plex', '400', 'normal', '' ), array( 'plex-b', '600', 'normal', '' ) ),
		),
		'arabic'     => array(
			'name'  => 'Tahoma',
			'k'     => 86,
			'css'   => "'Segoe UI','Geeza Pro',Tahoma,Arial,sans-serif",
			'mso'   => "'Segoe UI',Tahoma,Arial,sans-serif",
			'head'  => 700,
			'w'     => 400,
			'b'     => 700,
			'lh'    => 134,
			'files' => array(),
		),
	);
}

/**
 * The font files an email may load, by key.
 *
 * @return array<string,string> key => path in assets/.
 */
function yf_cmp_font_files() {
	return array(
		'bricolage'    => 'majorelle/fonts/bricolage-grotesque/bricolage-grotesque-latin-standard-normal.woff2',
		'syne'         => 'fonts/herbier/syne-latin-800-normal.woff2',
		'iserif'       => 'fonts/ruban/instrument-serif-latin-400-normal.woff2',
		'iserif-i'     => 'fonts/ruban/instrument-serif-latin-400-italic.woff2',
		'fraunces'     => 'fonts/fraunces/fraunces-latin-standard-normal.woff2',
		'fraunces-i'   => 'fonts/fraunces/fraunces-latin-standard-italic.woff2',
		'tight'        => 'majorelle/fonts/inter-tight/inter-tight-latin-wght-normal.woff2',
		'manrope'      => 'fonts/herbier/manrope-latin-wght-normal.woff2',
		'isans'        => 'fonts/ruban/instrument-sans-latin-400-normal.woff2',
		'isans-b'      => 'fonts/ruban/instrument-sans-latin-600-normal.woff2',
		'dm'           => 'fonts/dm-sans/dm-sans-latin-wght-normal.woff2',
		'readex'       => 'majorelle/fonts/readex-pro/readex-pro-arabic-wght-normal.woff2',
		'alexandria'   => 'fonts/herbier/alexandria-arabic-400-normal.woff2',
		'alexandria-b' => 'fonts/herbier/alexandria-arabic-700-normal.woff2',
		'almarai'      => 'fonts/ruban/almarai-arabic-400-normal.woff2',
		'almarai-b'    => 'fonts/ruban/almarai-arabic-800-normal.woff2',
		'plex'         => 'fonts/ibm-plex-sans-arabic/ibm-plex-sans-arabic-arabic-400-normal.woff2',
		'plex-b'       => 'fonts/ibm-plex-sans-arabic/ibm-plex-sans-arabic-arabic-600-normal.woff2',
	);
}

/**
 * Sends a font to a mailbox. Mailboxes only accept a font from another
 * address when its server says so, which a shop's hosting rarely does.
 *
 * @param string $key Font key.
 */
function yf_cmp_font( $key ) {
	$files = yf_cmp_font_files();
	$path  = isset( $files[ $key ] ) ? YF_DIR . 'assets/' . $files[ $key ] : '';
	if ( '' === $path || ! is_readable( $path ) ) {
		status_header( 404 );
		exit;
	}
	header( 'Content-Type: font/woff2' );
	header( 'Content-Length: ' . filesize( $path ) );
	header( 'Access-Control-Allow-Origin: *' );
	header( 'Cache-Control: public, max-age=31536000, immutable' );
	readfile( $path ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- one of the theme's own files.
	exit;
}

/**
 * Everything a design's look decides, ready to draw with, in a language.
 *
 * @param array  $d    Design.
 * @param string $lang Language.
 * @return array
 */
function yf_cmp_style( array $d, $lang ) {
	$looks = yf_cmp_looks();
	$s     = $looks[ $d['look'] ] ?? reset( $looks );
	unset( $s['name'] );
	foreach ( (array) ( $d['style'] ?? array() ) as $k => $v ) {
		if ( '' !== $v && null !== $v ) {
			$s[ $k ] = $v;
		}
	}
	$fonts = yf_cmp_fonts();
	$rtl   = 'rtl' === ( yf_all_langs()[ $lang ]['dir'] ?? 'ltr' );
	$h     = $fonts[ $s['head'] ] ?? $fonts['plain'];
	$t     = $fonts[ $s['text'] ] ?? $fonts['plain'];
	$s['faces'] = array_merge( $h['files'], $t['files'] );
	if ( $rtl ) {
		// The Arabic face first, then the Latin one for what is written in Latin letters.
		$s['faces'] = array_merge( $fonts[ $h['ar'] ]['files'], $fonts[ $t['ar'] ]['files'], $s['faces'] );
		$mix        = function ( $latin ) use ( $fonts ) {
			$ar        = $fonts[ $latin['ar'] ];
			$at        = strpos( $ar['css'], ',' );
			$ar['css'] = $latin['files'] ? substr( $ar['css'], 0, $at ) . ',' . strtok( $latin['css'], ',' ) . substr( $ar['css'], $at ) : $ar['css'];
			return $ar;
		};
		$h          = $mix( $h );
		$t          = $mix( $t );
	}
	$em = $s['em'];
	if ( 'italic' === $em && ( $rtl || empty( $h['it'] ) ) ) {
		$em = 'colour'; // Arabic is never slanted.
	}
	if ( ( 'light' === $em && empty( $h['thin'] ) ) || ( 'colour' === $em && $s['acct'] === $s['ink'] ) ) {
		$em = empty( $h['thin'] ) ? 'colour' : 'light';
	}
	$s['rtl'] = $rtl;
	$s['he']  = $em;
	$s['hh']  = $h['thin'] ?? 0;
	$s['hk']  = $h['k'];
	$s['hb']  = $h['b'];
	$s['hf']  = $h['css'];
	$s['hm']  = $h['mso'];
	$s['hw']  = $h['head'];
	$s['ht']  = $rtl ? 0 : $h['track'];
	$s['hl']  = $h['lh'];
	$s['hs']  = $h['stretch'] ?? 0;
	$s['tf']  = $t['css'];
	$s['tm']  = $t['mso'];
	$s['tw']  = $t['w'];
	$s['tb']  = $t['b'];
	return $s;
}

/**
 * A colour: one of the look's by its name, or a #rrggbb.
 *
 * @param string $v    Name or colour.
 * @param array  $s    Style.
 * @param string $else When empty.
 * @return string #rrggbb.
 */
function yf_cmp_color( $v, array $s, $else = '' ) {
	$v = (string) $v;
	if ( isset( $s[ $v ] ) && in_array( $v, array( 'bg', 'paper', 'soft', 'tint', 'ink', 'ink2', 'line', 'accent', 'acct', 'btn', 'btnt' ), true ) ) {
		return $s[ $v ];
	}
	return preg_match( '/^#[0-9a-f]{6}$/', $v ) ? $v : $else;
}

/**
 * The files of a style's faces, each once, with the family they belong to.
 *
 * @param array $s Style.
 * @return array[] family, file key, weight, style, stretch, signs.
 */
function yf_cmp_faces( array $s ) {
	$out = array();
	$of  = array();
	foreach ( yf_cmp_fonts() as $f ) {
		foreach ( $f['files'] as $x ) {
			$of[ $x[0] ] = $f;
		}
	}
	foreach ( $s['faces'] as $x ) {
		$out[ $x[0] ] = array_merge( array( $of[ $x[0] ]['name'] ), $x, array( $of[ $x[0] ]['only'] ?? '' ) );
	}
	return array_values( $out );
}

/**
 * The style rule of a face.
 *
 * @param array  $x   From yf_cmp_faces().
 * @param string $url Where its file is.
 * @return string CSS.
 */
function yf_cmp_face_css( array $x, $url ) {
	return "@font-face{font-family:'" . $x[0] . "';font-style:" . $x[3] . ';font-weight:' . $x[2] . ';' . ( '' !== $x[4] ? 'font-stretch:' . $x[4] . ';' : '' ) . 'font-display:swap;src:url(' . $url . ") format('woff2')" . ( '' !== $x[5] ? ';unicode-range:' . $x[5] : '' ) . '}';
}

/**
 * Red, green and blue of a #rrggbb.
 *
 * @param string $hex Colour.
 * @return int[]
 */
function yf_cmp_rgb( $hex ) {
	return array( hexdec( substr( $hex, 1, 2 ) ), hexdec( substr( $hex, 3, 2 ) ), hexdec( substr( $hex, 5, 2 ) ) );
}

/**
 * Does white read better than dark on this colour?
 *
 * @param string $hex Colour.
 * @return bool
 */
function yf_cmp_dark( $hex ) {
	$c = yf_cmp_rgb( $hex );
	return $c[0] * 299 + $c[1] * 587 + $c[2] * 114 < 140000;
}

/**
 * How light a colour is to the eye, 0 to 10000.
 *
 * @param string $hex Colour.
 * @return int
 */
function yf_cmp_luma( $hex ) {
	$of = array( 2126, 7152, 722 );
	$n  = 0;
	foreach ( yf_cmp_rgb( $hex ) as $i => $v ) {
		$n += $of[ $i ] * (int) round( pow( $v / 255, 2.2 ) * 10000 );
	}
	return intdiv( $n, 10000 );
}

/**
 * Do words in one colour read on the other?
 *
 * @param string $a    Colour.
 * @param string $b    Colour.
 * @param int    $need Contrast wanted, times ten: 45 for text, 30 for headings.
 * @return bool
 */
function yf_cmp_reads( $a, $b, $need = 45 ) {
	$x = yf_cmp_luma( $a ) + 500;
	$y = yf_cmp_luma( $b ) + 500;
	return max( $x, $y ) * 10 >= min( $x, $y ) * $need;
}

/**
 * Two colours mixed.
 *
 * @param string $a First.
 * @param string $b Second.
 * @param int    $p Percent of the first.
 * @return string #rrggbb.
 */
function yf_cmp_mix( $a, $b, $p ) {
	$x = yf_cmp_rgb( $a );
	$y = yf_cmp_rgb( $b );
	$o = '#';
	for ( $i = 0; $i < 3; $i++ ) {
		$o .= str_pad( dechex( intdiv( $x[ $i ] * $p + $y[ $i ] * ( 100 - $p ) + 50, 100 ) ), 2, '0', STR_PAD_LEFT );
	}
	return $o;
}

/**
 * The colours that read on a ground.
 *
 * @param string $bg Ground (#rrggbb).
 * @param array  $s  Style.
 * @return array ink, ink2, acct (accent in a text), big (accent in a heading), line, btn, btnt, bg.
 */
function yf_cmp_on( $bg, array $s ) {
	if ( yf_cmp_dark( $bg ) ) {
		$soft = yf_cmp_mix( '#ffffff', $bg, 82 );
		return array(
			'bg'   => $bg,
			'ink'  => '#ffffff',
			'ink2' => yf_cmp_reads( $soft, $bg ) ? $soft : '#ffffff',
			'acct' => '#ffffff',
			'big'  => '#ffffff',
			'line' => yf_cmp_mix( '#ffffff', $bg, 30 ),
			'btn'  => '#ffffff',
			'btnt' => yf_cmp_dark( $s['ink'] ) ? $s['ink'] : '#141414',
		);
	}
	$same = $bg === $s['btn'];
	return array(
		'bg'   => $bg,
		'ink'  => $s['ink'],
		'ink2' => $bg === $s['accent'] ? $s['ink'] : ( $bg === $s['tint'] ? yf_cmp_mix( $s['ink'], $bg, 80 ) : $s['ink2'] ),
		'acct' => yf_cmp_reads( $s['acct'], $bg ) ? $s['acct'] : $s['ink'],
		'big'  => yf_cmp_reads( $s['acct'], $bg, 30 ) ? $s['acct'] : $s['ink'],
		'line' => $bg === $s['paper'] || $bg === $s['bg'] ? $s['line'] : yf_cmp_mix( $s['ink'], $bg, 16 ),
		'btn'  => $same || $bg === $s['accent'] ? $s['ink'] : $s['btn'],
		'btnt' => $same || $bg === $s['accent'] ? '#ffffff' : $s['btnt'],
	);
}
