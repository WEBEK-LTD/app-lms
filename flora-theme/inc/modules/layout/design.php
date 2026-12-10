<?php
/**
 * Global design: the admin's colours, font pair, shapes and widths,
 * printed as CSS variables after base.css (yf_design_css()).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The bundled font pairs (assets/fonts). Arabic always uses Amiri and IBM
 * Plex Sans Arabic, except with "system".
 *
 * @return array<string,array{label:string,desc:string,display:string,body:string,preload:string[]}>
 */
function yf_layout_font_pairs() {
	$serif = '"Fraunces","Iowan Old Style","Palatino Linotype",Georgia,serif';
	$sans  = '"DM Sans","Helvetica Neue",Arial,sans-serif';
	return array(
		'atelier' => array(
			'label'   => __( 'Atelier — Fraunces and DM Sans', 'yalla-flora' ),
			'desc'    => __( 'Soft display serif with italic accents, clean sans for reading. The house style.', 'yalla-flora' ),
			'display' => $serif,
			'body'    => $sans,
			'preload' => array( 'fraunces/fraunces-latin-standard-normal.woff2', 'dm-sans/dm-sans-latin-wght-normal.woff2' ),
		),
		'gazette' => array(
			'label'   => __( 'Gazette — Fraunces throughout', 'yalla-flora' ),
			'desc'    => __( 'Serif headlines and serif text, like a printed journal.', 'yalla-flora' ),
			'display' => $serif,
			'body'    => $serif,
			'preload' => array( 'fraunces/fraunces-latin-standard-normal.woff2' ),
		),
		'heritage' => array(
			'label'   => __( 'Heritage — Amiri and DM Sans', 'yalla-flora' ),
			'desc'    => __( 'A classical book face for headlines; the same family as the Arabic headlines.', 'yalla-flora' ),
			'display' => '"Amiri",Georgia,"Times New Roman",serif',
			'body'    => $sans,
			'preload' => array( 'amiri/amiri-latin-400-normal.woff2', 'dm-sans/dm-sans-latin-wght-normal.woff2' ),
		),
		'modern'  => array(
			'label'   => __( 'Modern — DM Sans throughout', 'yalla-flora' ),
			'desc'    => __( 'One quiet sans-serif family; accents stay in serif italic.', 'yalla-flora' ),
			'display' => $sans,
			'body'    => $sans,
			'preload' => array( 'dm-sans/dm-sans-latin-wght-normal.woff2' ),
		),
		'system'  => array(
			'label'   => __( 'System fonts', 'yalla-flora' ),
			'desc'    => __( 'The fonts of each visitor’s device. Nothing to download.', 'yalla-flora' ),
			'display' => 'ui-serif,"Iowan Old Style","Palatino Linotype",Georgia,serif',
			'body'    => 'system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif',
			'preload' => array(),
		),
	);
}

/**
 * The current font pair key.
 *
 * @return string
 */
function yf_layout_font_pair() {
	$pair = (string) yf_opt( 'design.fonts', 'atelier' );
	return isset( yf_layout_font_pairs()[ $pair ] ) ? $pair : 'atelier';
}

/**
 * Font files to preload on this request (relative to assets/fonts/).
 *
 * @return string[]
 */
function yf_layout_font_preloads() {
	$pair = yf_layout_font_pair();
	if ( 'system' === $pair ) {
		$files = array();
	} elseif ( yf_rtl() ) {
		$files = array( 'amiri/amiri-arabic-400-normal.woff2', 'ibm-plex-sans-arabic/ibm-plex-sans-arabic-arabic-400-normal.woff2' );
	} else {
		$files = yf_layout_font_pairs()[ $pair ]['preload'];
	}
	/**
	 * Font files to preload: paths under assets/fonts/, or full addresses.
	 *
	 * @param string[] $files Files.
	 */
	return (array) apply_filters( 'yf_font_preloads', $files );
}

/**
 * Hex colour to RGB.
 *
 * @param string $hex #rrggbb.
 * @return int[]|null
 */
function yf_layout_rgb( $hex ) {
	$hex = ltrim( (string) $hex, '#' );
	if ( 3 === strlen( $hex ) ) {
		$hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
	}
	if ( ! preg_match( '/^[0-9a-f]{6}$/i', $hex ) ) {
		return null;
	}
	return array( hexdec( substr( $hex, 0, 2 ) ), hexdec( substr( $hex, 2, 2 ) ), hexdec( substr( $hex, 4, 2 ) ) );
}

/**
 * Mixes two colours.
 *
 * @param string $a      First colour.
 * @param string $b      Second colour.
 * @param float  $weight Share of the second colour (0–1).
 * @return string #rrggbb
 */
function yf_layout_mix( $a, $b, $weight ) {
	$x = yf_layout_rgb( $a );
	$y = yf_layout_rgb( $b );
	if ( ! $x || ! $y ) {
		return (string) $a;
	}
	$out = '#';
	for ( $i = 0; $i < 3; $i++ ) {
		$out .= sprintf( '%02x', (int) round( $x[ $i ] * ( 1 - $weight ) + $y[ $i ] * $weight ) );
	}
	return $out;
}

/**
 * Colour as "r,g,b" for rgba().
 *
 * @param string $hex Colour.
 * @return string
 */
function yf_layout_rgb_list( $hex ) {
	$c = yf_layout_rgb( $hex );
	return $c ? implode( ',', $c ) : '0,0,0';
}

/**
 * A colour setting, or '' when it is the token's own value or invalid.
 *
 * @param string $key Setting key.
 * @return string
 */
function yf_layout_color( $key ) {
	$v = sanitize_hex_color( (string) yf_opt( $key, '' ) );
	if ( ! $v ) {
		return '';
	}
	$d = yf_defaults();
	return ( isset( $d[ $key ] ) && strtolower( $d[ $key ] ) === strtolower( $v ) ) ? '' : $v;
}

/**
 * The CSS of the Design, Header and Footer settings: token overrides,
 * fonts, shapes, widths, header/footer colours, then the custom CSS.
 * Printed inline after base.css.
 *
 * @return string
 */
function yf_design_css() {
	static $css = null;
	if ( null !== $css ) {
		return $css;
	}
	$v = array();

	// Colours: only what differs from the atelier palette, plus derived tones.
	$rose = yf_layout_color( 'design.rose' );
	if ( $rose ) {
		$v['--yf-rose']   = $rose;
		$v['--yf-rose-2'] = yf_layout_mix( $rose, '#ffffff', .16 );
		$v['--yf-focus']  = '0 0 0 3px rgba(' . yf_layout_rgb_list( $rose ) . ',.28)';
	}
	foreach ( array( 'moss', 'pollen', 'wine', 'blush' ) as $k ) {
		$c = yf_layout_color( 'design.' . $k );
		if ( $c ) {
			$v[ '--yf-' . $k ] = $c;
		}
	}
	$paper = yf_layout_color( 'design.paper' );
	$ink   = yf_layout_color( 'design.ink' );
	if ( $paper ) {
		$v['--yf-paper']   = $paper;
		$v['--yf-paper-2'] = yf_layout_mix( $paper, '#8a6a46', .07 );
		$v['--yf-paper-3'] = yf_layout_mix( $paper, '#8a6a46', .14 );
	}
	if ( $ink || $paper ) {
		$i = $ink ? $ink : (string) yf_opt( 'design.ink', '#1f1a17' );
		$p = $paper ? $paper : (string) yf_opt( 'design.paper', '#faf6f0' );
		if ( $ink ) {
			$v['--yf-ink'] = $ink;
		}
		$v['--yf-ink-2']  = yf_layout_mix( $i, $p, .3 );
		$v['--yf-ink-3']  = yf_layout_mix( $i, $p, .48 );
		$v['--yf-line']   = 'rgba(' . yf_layout_rgb_list( $i ) . ',.12)';
		$v['--yf-line-2'] = 'rgba(' . yf_layout_rgb_list( $i ) . ',.07)';
	}

	// Type.
	$pair  = yf_layout_font_pair();
	$pairs = yf_layout_font_pairs();
	if ( 'atelier' !== $pair ) {
		$v['--yf-font-display'] = $pairs[ $pair ]['display'];
		$v['--yf-font-body']    = $pairs[ $pair ]['body'];
	}
	if ( 'system' === $pair ) {
		$v['--yf-font-accent'] = $pairs['system']['display'];
	}

	// Shape.
	if ( 'sharp' === yf_opt( 'design.radius', 'soft' ) ) {
		$v['--yf-radius-sm'] = '2px';
		$v['--yf-radius']    = '4px';
		$v['--yf-radius-lg'] = '8px';
	}
	$btn = array(
		'pill'    => 'var(--yf-pill)',
		'rounded' => '10px',
		'square'  => '0px',
	);
	$b   = (string) yf_opt( 'design.buttons', 'pill' );
	if ( isset( $btn[ $b ] ) && 'pill' !== $b ) {
		$v['--yf-btn-radius'] = $btn[ $b ];
	}
	$ratio = array(
		'4-5' => '4/5',
		'1-1' => '1/1',
		'3-4' => '3/4',
	);
	$r     = (string) yf_opt( 'design.card_ratio', '4-5' );
	if ( isset( $ratio[ $r ] ) && '4-5' !== $r ) {
		$v['--yf-card-ratio'] = $ratio[ $r ];
	}
	$wrap = (int) yf_opt( 'design.wrap', 1320 );
	if ( $wrap && 1320 !== $wrap ) {
		$v['--yf-wrap'] = max( 960, min( 1760, $wrap ) ) . 'px';
	}

	// Header and footer.
	$v['--yf-h-h']       = max( 56, min( 140, (int) yf_opt( 'header.height', 84 ) ) ) . 'px';
	$v['--yf-h-h-stuck'] = max( 48, min( 120, (int) yf_opt( 'header.height_stuck', 64 ) ) ) . 'px';
	$v['--yf-logo-w']    = max( 60, min( 360, (int) yf_opt( 'header.logo_width', 150 ) ) ) . 'px';
	$v['--yf-logo-w-m']  = max( 50, min( 260, (int) yf_opt( 'header.logo_width_m', 112 ) ) ) . 'px';
	$areas               = array(
		'header.bg'        => '--yf-h-bg',
		'header.fg'        => '--yf-h-fg',
		'header.nav_bg'    => '--yf-nav-bg',
		'header.topbar_bg' => '--yf-tb-bg',
		'header.topbar_fg' => '--yf-tb-fg',
		'footer.bg'        => '--yf-f-bg',
		'footer.fg'        => '--yf-f-fg',
	);
	foreach ( $areas as $key => $var ) {
		$c = sanitize_hex_color( (string) yf_opt( $key, '' ) );
		if ( $c ) {
			$v[ $var ] = $c;
		}
	}

	$out = ':root{';
	foreach ( $v as $name => $value ) {
		$out .= $name . ':' . $value . ';';
	}
	$out .= '}';
	if ( 'system' === $pair ) {
		$out .= ':root[dir="rtl"],html[lang^="ar"],[dir="rtl"]{--yf-font-display:' . $pairs['system']['display'] . ';--yf-font-body:' . $pairs['system']['body'] . ';--yf-font-accent:' . $pairs['system']['display'] . '}';
	}

	$custom = trim( (string) yf_opt( 'design.css', '' ) );
	if ( '' !== $custom ) {
		$out .= "\n/* Custom CSS */\n" . str_ireplace( '</style', '<\/style', wp_strip_all_tags( $custom ) );
	}

	/**
	 * Filters the design CSS printed after base.css.
	 *
	 * @param string $out CSS.
	 */
	$css = (string) apply_filters( 'yf_design_css', $out );
	return $css;
}

/**
 * Body classes of the design settings.
 *
 * @param string[] $classes Classes.
 * @return string[]
 */
function yf_layout_design_body_class( $classes ) {
	$classes[] = 'yf-fonts-' . yf_layout_font_pair();
	$classes[] = 'yf-btns-' . sanitize_html_class( (string) yf_opt( 'design.buttons', 'pill' ) );
	if ( ! yf_on( 'design.motion' ) ) {
		$classes[] = 'yf-no-motion';
	}
	if ( ! yf_on( 'design.grain' ) ) {
		$classes[] = 'yf-no-grain';
	}
	return $classes;
}
add_filter( 'body_class', 'yf_layout_design_body_class' );
