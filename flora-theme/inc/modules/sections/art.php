<?php
/**
 * The sections' line drawings: botanical studies (very light, behind text
 * and in empty frames), the three steps of an order, and small florist icons
 * for the promises strip. Single strokes in currentColor, drawn for the
 * theme; nothing generic.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Line drawings: name => array( viewBox, inner SVG ).
 *
 * @return array<string,array{0:string,1:string}>
 */
function yf_sec_art_set() {
	return array(
		// Botanical studies (200 × 200).
		'rose'       => array( '0 0 200 200', '<path d="M100 58c-15 0-26 11-26 24 0 12 10 21 24 21 12 0 21-8 21-19 0-9-7-16-16-16-8 0-13 6-13 12 0 5 4 9 10 9"/><path d="M70 78c-7 20 5 43 30 45 26-2 37-25 30-45"/><path d="M73 70c9-16 45-16 54 0"/><path d="M82 60c5-9 31-9 36 0"/><path d="M100 123v70"/><path d="M100 165c-15-2-25-11-29-24 15 0 25 9 29 24z"/><path d="M100 150c13-2 23-11 27-24-15 0-24 9-27 24z"/><path d="M100 180l-8 8M100 140l6-5"/>' ),
		'peony'      => array( '0 0 200 200', '<path d="M58 98c-7-21 8-40 26-38 4-15 29-15 33 0 17-2 32 17 25 38"/><path d="M58 98c4 23 25 36 42 36s38-13 42-36"/><path d="M78 92c0-12 10-21 22-21s22 9 22 21"/><path d="M88 96c2-7 7-11 12-11s10 4 12 11"/><path d="M66 106c10 8 22 12 34 12s24-4 34-12"/><path d="M100 134c-2 22 1 40 6 60"/><path d="M103 160c12-12 28-15 42-10-11 12-27 15-42 10z"/><path d="M102 176c-12-9-27-10-38-3 11 9 26 10 38 3z"/>' ),
		'eucalyptus' => array( '0 0 200 200', '<path d="M104 196c-6-40 2-80-6-120s2-56 8-70"/><ellipse cx="86" cy="168" rx="13" ry="9" transform="rotate(-28 86 168)"/><ellipse cx="118" cy="148" rx="13" ry="9" transform="rotate(28 118 148)"/><ellipse cx="84" cy="128" rx="12" ry="8.5" transform="rotate(-25 84 128)"/><ellipse cx="114" cy="106" rx="12" ry="8.5" transform="rotate(25 114 106)"/><ellipse cx="86" cy="84" rx="10.5" ry="7.5" transform="rotate(-22 86 84)"/><ellipse cx="112" cy="62" rx="10" ry="7" transform="rotate(22 112 62)"/><ellipse cx="92" cy="40" rx="8" ry="6" transform="rotate(-18 92 40)"/><ellipse cx="110" cy="20" rx="6.5" ry="5" transform="rotate(18 110 20)"/>' ),
		'ranunculus' => array( '0 0 200 200', '<circle cx="100" cy="74" r="34"/><path d="M100 50c-14 0-24 10-24 24"/><path d="M100 58c-9 0-16 7-16 16 0 8 7 14 15 14"/><path d="M100 66c-5 0-8 4-8 8s3 7 7 7 7-3 7-6"/><path d="M124 58c4 6 6 13 5 20"/><path d="M76 92c6 9 15 15 26 15"/><path d="M100 108c0 30-4 58 2 86"/><path d="M101 150c-14-6-30-3-40 6 14 6 29 3 40-6z"/>' ),
		'sprig'      => array( '0 0 200 200', '<path d="M40 170C80 140 120 90 168 30"/><path d="M78 138c-4-18 4-32 18-38 4 17-4 31-18 38zM78 138c-18 2-32-6-38-20 17-3 31 5 38 20z"/><path d="M110 100c-4-18 4-32 18-38 4 17-4 31-18 38zM110 100c-18 2-32-6-38-20 17-3 31 5 38 20z"/><path d="M140 64c-3-14 3-25 14-30 3 13-3 24-14 30zM140 64c-14 1-25-5-30-16 13-2 24 4 30 16z"/>' ),
		// The three steps of an order (120 × 120).
		'bouquet'    => array( '0 0 120 120', '<path d="M36 58l24 54 24-54"/><path d="M31 58h58"/><path d="M45 58l15 40 15-40"/><circle cx="47" cy="44" r="10"/><path d="M47 38c-3 0-6 3-6 6s3 5 6 5 5-2 5-5"/><circle cx="72" cy="40" r="12"/><path d="M72 33c-4 0-7 3-7 7s3 6 7 6 6-3 6-6-2-4-4-4"/><circle cx="60" cy="25" r="8"/><path d="M33 52c-9-2-13-9-13-16 9 0 13 7 13 16zM87 52c9-2 13-9 13-16-9 0-13 7-13 16z"/><path d="M52 80c4 3 12 3 16 0M60 82l-6 12M60 82l6 12"/>' ),
		'cardtag'    => array( '0 0 120 120', '<path d="M30 44l16-14h60v60H46L30 76z"/><circle cx="44" cy="60" r="4"/><path d="M40 60C26 60 18 48 8 40"/><path d="M58 50h36M58 60h30M58 70h22"/><path d="M84 82c3-4 7-4 9 0 2 4-3 6-4.5 8C87 88 82 86 84 82z"/>' ),
		'delivery'   => array( '0 0 120 120', '<circle cx="30" cy="86" r="16"/><circle cx="92" cy="86" r="16"/><path d="M30 86l20-28h28l14 28M50 58l14 28H30M78 58l-4-12h10"/><path d="M44 52h12"/><path d="M84 52h22l-3 14H88z"/><circle cx="91" cy="45" r="4.5"/><circle cx="101" cy="43" r="5.5"/><path d="M96 48c0-4 2-7 5-9"/>' ),
		'vase'       => array( '0 0 120 120', '<path d="M46 50h28c-2 8 10 16 10 34 0 14-10 24-24 24S36 98 36 84c0-18 12-26 10-34z"/><path d="M48 44h24"/><path d="M60 44V22M60 30c-8-2-12-8-12-14 8 0 12 6 12 14zM60 26c8-2 12-8 12-14-8 0-12 6-12 14z"/><path d="M40 78h40"/>' ),
		'ribbon'     => array( '0 0 120 120', '<path d="M60 56c-10-14-30-20-34-10s16 14 34 10zM60 56c10-14 30-20 34-10s-16 14-34 10z"/><circle cx="60" cy="56" r="5"/><path d="M57 61l-14 40 10-4 6 10 3-44M63 61l14 40-10-4-6 10"/>' ),
	);
}

/**
 * A line drawing.
 *
 * @param string $name  Drawing.
 * @param string $class Classes.
 * @return string
 */
function yf_sec_art( $name, $class = '' ) {
	$set = yf_sec_art_set();
	if ( ! isset( $set[ $name ] ) ) {
		return '';
	}
	return '<svg class="yf-s-art yf-s-art--' . esc_attr( $name ) . ( $class ? ' ' . esc_attr( $class ) : '' ) . '" viewBox="' . esc_attr( $set[ $name ][0] ) . '" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" aria-hidden="true" focusable="false">' . $set[ $name ][1] . '</svg>';
}

/**
 * Small florist icons (32 × 32, stroke) for promises and features.
 *
 * @return array<string,array{0:string,1:string}> key => array( label, inner SVG ).
 */
function yf_sec_icon_set() {
	return array(
		'bouquet'  => array( __( 'Hand-tied bouquet', 'yalla-flora' ), '<path d="M10 15l6 14 6-14M8.5 15h15"/><circle cx="12.5" cy="11" r="3.2"/><circle cx="19.5" cy="10" r="3.6"/><circle cx="16" cy="5.6" r="2.6"/><path d="M14 21c1.2.8 2.8.8 4 0"/>' ),
		'leaf'     => array( __( 'Fresh stems', 'yalla-flora' ), '<path d="M6 26C6 13 14 6 27 5c0 13-8 21-21 21z"/><path d="M6 26L19 13"/><path d="M12 20h5M15 16v-4"/>' ),
		'card'     => array( __( 'Card message', 'yalla-flora' ), '<path d="M5 12l5-5h18v18H10l-5-5z"/><circle cx="10" cy="16" r="1.4"/><path d="M15 13h9M15 17h7M15 21h4"/>' ),
		'cash'     => array( __( 'Pay on delivery', 'yalla-flora' ), '<rect x="3.5" y="9" width="25" height="15" rx="2"/><circle cx="16" cy="16.5" r="3.4"/><path d="M8 13v7M24 13v7"/>' ),
		'bike'     => array( __( 'Delivery by hand', 'yalla-flora' ), '<circle cx="8" cy="22" r="5"/><circle cx="24" cy="22" r="5"/><path d="M8 22l5-8h7l4 8M13 14l4 8H8M20 14l-1-3h3"/><path d="M22 11h6l-1 4h-4z"/>' ),
		'clock'    => array( __( 'Same day', 'yalla-flora' ), '<circle cx="16" cy="17" r="11"/><path d="M16 11v6l4 3M12 3.5h8"/>' ),
		'gift'     => array( __( 'Gift', 'yalla-flora' ), '<rect x="5" y="12" width="22" height="15" rx="1.5"/><path d="M3.5 12h25M16 12v15M16 12c-3-6-8-7-9-4s4 4 9 4zM16 12c3-6 8-7 9-4s-4 4-9 4z"/>' ),
		'vase'     => array( __( 'Vase', 'yalla-flora' ), '<path d="M12 12h8c-.6 2.5 3 5 3 10 0 4-3 7-7 7s-7-3-7-7c0-5 3.6-7.5 3-10z"/><path d="M16 12V4M16 7c-2.5-.5-4-2.5-4-4.5 2.5 0 4 2 4 4.5z"/>' ),
		'seal'     => array( __( 'Seal', 'yalla-flora' ), '<circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="7.5" stroke-dasharray="1.5 2"/><path d="M16 12.5l1.1 2.3 2.5.3-1.9 1.7.5 2.5L16 18l-2.2 1.3.5-2.5-1.9-1.7 2.5-.3z"/>' ),
		'heart'    => array( __( 'With love', 'yalla-flora' ), '<path d="M16 27S4 19.5 4 11.5A6 6 0 0 1 16 9a6 6 0 0 1 12 2.5C28 19.5 16 27 16 27z"/>' ),
		'pin'      => array( __( 'Place', 'yalla-flora' ), '<path d="M16 29s-9-9-9-16a9 9 0 0 1 18 0c0 7-9 16-9 16z"/><circle cx="16" cy="13" r="3"/>' ),
		'ribbon'   => array( __( 'Ribbon', 'yalla-flora' ), '<path d="M16 13c-3-4-9-6-10-3s5 4 10 3zM16 13c3-4 9-6 10-3s-5 4-10 3z"/><path d="M15 15l-4 12 3-1 2 3 1-14M17 15l4 12-3-1"/>' ),
		'phone'    => array( __( 'Call or WhatsApp', 'yalla-flora' ), '<rect x="9" y="3.5" width="14" height="25" rx="3"/><path d="M14 24.5h4"/>' ),
	);
}

/**
 * A florist icon: the theme's f-<key> icon when the core set has it,
 * otherwise the sections' own line icon.
 *
 * @param string $key  Icon key (without "f-").
 * @param int    $size Pixel size.
 * @return string
 */
function yf_sec_icon( $key, $size = 30 ) {
	$key = sanitize_key( (string) $key );
	$own = yf_icon( 'f-' . $key, $size, 'yf-s-icon' );
	if ( '' !== $own ) {
		return $own;
	}
	$set = yf_sec_icon_set();
	if ( ! isset( $set[ $key ] ) ) {
		$fallback = yf_icon( $key, $size, 'yf-s-icon' );
		return '' !== $fallback ? $fallback : yf_sec_icon( 'bouquet', $size );
	}
	return '<svg class="yf-s-icon" width="' . (int) $size . '" height="' . (int) $size . '" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' . $set[ $key ][1] . '</svg>';
}

/**
 * Icon choices for a select.
 *
 * @return array<string,string>
 */
function yf_sec_icon_options() {
	$out = array();
	foreach ( yf_sec_icon_set() as $k => $v ) {
		$out[ $k ] = $v[0];
	}
	return $out;
}
