<?php
/**
 * Demo images: flat colour fields with one or two geometric shapes and one
 * initial, drawn with GD. No gradients, no effects, no text but the initial.
 *
 * layout(), mirror(), palette() and initial() are pure (unit tested);
 * png() draws, attach() stores the file in the media library.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Demo;

defined( 'ABSPATH' ) || exit;

final class Cover {

	/** Cover size (course, post and path images). */
	const WIDTH  = 1600;
	const HEIGHT = 1000;

	/** Portrait size (instructor photos). */
	const PORTRAIT_W = 1000;
	const PORTRAIT_H = 1200;

	/** Drawn this many times larger, then scaled down, for smooth edges. */
	const SUPERSAMPLE = 2;

	/** Neutral tones; "brand" is added by palette(). */
	const NEUTRALS = array(
		'paper' => '#efe9df',
		'sand'  => '#d9ccb6',
		'deep'  => '#173a33',
		'ink'   => '#22211f',
	);

	/* ---------------------------------------------------------------- pure */

	/**
	 * "#abc" or "#aabbcc" to [r, g, b]; anything else is black.
	 *
	 * @param string $hex Colour.
	 * @return int[]
	 */
	public static function rgb( $hex ) {
		$hex = ltrim( (string) $hex, '#' );
		if ( 3 === strlen( $hex ) ) {
			$hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
		}
		if ( ! preg_match( '/^[0-9a-f]{6}$/i', $hex ) ) {
			return array( 0, 0, 0 );
		}
		return array( hexdec( substr( $hex, 0, 2 ) ), hexdec( substr( $hex, 2, 2 ) ), hexdec( substr( $hex, 4, 2 ) ) );
	}

	/**
	 * Role => hex. The brand colour is used as given; a missing or invalid one
	 * falls back to a warm clay.
	 *
	 * @param string $brand Brand colour.
	 * @return array<string,string>
	 */
	public static function palette( $brand ) {
		$brand = preg_match( '/^#([0-9a-f]{3}|[0-9a-f]{6})$/i', (string) $brand ) ? strtolower( (string) $brand ) : '#c2561c';
		return array_merge(
			self::NEUTRALS,
			array(
				'brand'    => $brand,
				// Letters on the brand colour: dark on a light brand, light on a dark one.
				'on_brand' => self::luminance( $brand ) > 0.4 ? self::NEUTRALS['ink'] : self::NEUTRALS['paper'],
			)
		);
	}

	/**
	 * Relative luminance (WCAG), 0 for black to 1 for white.
	 *
	 * @param string $hex Colour.
	 * @return float
	 */
	public static function luminance( $hex ) {
		$c = array_map(
			function ( $v ) {
				$v /= 255;
				return $v <= 0.03928 ? $v / 12.92 : pow( ( $v + 0.055 ) / 1.055, 2.4 );
			},
			self::rgb( $hex )
		);
		return round( 0.2126 * $c[0] + 0.7152 * $c[1] + 0.0722 * $c[2], 4 );
	}

	/**
	 * The letter shown on a cover: the first letter of the title, skipping the
	 * Arabic article "ال" and a leading English article.
	 *
	 * @param string $title Title.
	 * @return string One character, upper case where the script has one.
	 */
	public static function initial( $title ) {
		$t = trim( (string) $title );
		$t = preg_replace( '/^(the|a|an)\s+/i', '', $t );
		$t = preg_replace( '/^ال(?=\X\X)/u', '', $t );
		if ( ! preg_match( '/\p{L}/u', $t, $m ) ) {
			return '';
		}
		return mb_strtoupper( $m[0], 'UTF-8' );
	}

	/**
	 * Initials of a person: first letters of the first two words.
	 *
	 * @param string $name Name.
	 * @return string[] Letters in reading order.
	 */
	public static function initials( $name ) {
		$out = array();
		foreach ( preg_split( '/\s+/u', trim( (string) $name ) ) as $word ) {
			if ( preg_match( '/\p{L}/u', $word, $m ) ) {
				$out[] = mb_strtoupper( $m[0], 'UTF-8' );
			}
			if ( 2 === count( $out ) ) {
				break;
			}
		}
		return $out;
	}

	/**
	 * The composition for one image: a background role, one or two shapes and
	 * where the initial sits. Four variants, picked by the seed.
	 *
	 * Shapes: circle { cx, cy, r } or rect { x, y, w, h }, each with a role.
	 * Shapes may run off the canvas (they are clipped): a circle centred on an
	 * edge reads as a half circle, one centred on a corner as a quarter.
	 * The initial: { margin, baseline, size, align (start|end), role }, where
	 * size is the cap height in pixels.
	 *
	 * @param int  $seed Picks the variant.
	 * @param int  $w    Width.
	 * @param int  $h    Height.
	 * @param bool $rtl  Mirror for right-to-left: shapes flip and the initial moves to the right.
	 * @return array
	 */
	public static function layout( $seed, $w, $h, $rtl = false ) {
		$w       = max( 1, (int) $w );
		$h       = max( 1, (int) $h );
		$variant = abs( (int) $seed ) % 4;
		$r       = function ( $v ) {
			return (int) round( $v );
		};
		switch ( $variant ) {
			case 0: // Paper, a large brand circle and a small deep square on its lower edge.
				$bg     = 'paper';
				$shapes = array(
					array(
						'type' => 'circle',
						'cx'   => $r( $w * 0.70 ),
						'cy'   => $r( $h * 0.46 ),
						'r'    => $r( $h * 0.34 ),
						'role' => 'brand',
					),
					array(
						'type' => 'rect',
						'x'    => $r( $w * 0.84 ),
						'y'    => $r( $h * 0.72 ),
						'w'    => $r( $h * 0.12 ),
						'h'    => $r( $h * 0.12 ),
						'role' => 'deep',
					),
				);
				$ink    = 'ink';
				break;
			case 1: // Deep, a brand half circle rising from the bottom edge and a sand bar.
				$bg     = 'deep';
				$shapes = array(
					array(
						'type' => 'circle',
						'cx'   => $r( $w * 0.68 ),
						'cy'   => $h,
						'r'    => $r( $h * 0.46 ),
						'role' => 'brand',
					),
					array(
						'type' => 'rect',
						'x'    => $r( $w * 0.56 ),
						'y'    => $r( $h * 0.18 ),
						'w'    => $r( $w * 0.24 ),
						'h'    => $r( $h * 0.03 ),
						'role' => 'sand',
					),
				);
				$ink    = 'paper';
				break;
			case 2: // Sand, a brand field on the far side and a paper circle on its edge.
				$bg     = 'sand';
				$shapes = array(
					array(
						'type' => 'rect',
						'x'    => $r( $w * 0.62 ),
						'y'    => 0,
						'w'    => $w - $r( $w * 0.62 ),
						'h'    => $h,
						'role' => 'brand',
					),
					array(
						'type' => 'circle',
						'cx'   => $r( $w * 0.62 ),
						'cy'   => $r( $h * 0.36 ),
						'r'    => $r( $h * 0.15 ),
						'role' => 'paper',
					),
				);
				$ink    = 'ink';
				break;
			default: // Ink, a brand quarter circle in the top corner and a small sand dot.
				$bg     = 'ink';
				$shapes = array(
					array(
						'type' => 'circle',
						'cx'   => $w,
						'cy'   => 0,
						'r'    => $r( $h * 0.62 ),
						'role' => 'brand',
					),
					array(
						'type' => 'circle',
						'cx'   => $r( $w * 0.56 ),
						'cy'   => $r( $h * 0.72 ),
						'r'    => $r( $h * 0.05 ),
						'role' => 'sand',
					),
				);
				$ink    = 'paper';
		}
		$out = array(
			'variant' => $variant,
			'bg'      => $bg,
			'shapes'  => $shapes,
			'initial' => array(
				'margin'   => $r( min( $w, $h ) * 0.09 ),
				'baseline' => $h - $r( min( $w, $h ) * 0.11 ),
				'size'     => $r( $h * 0.24 ),
				'align'    => 'start',
				'role'     => $ink,
			),
		);
		return $rtl ? self::mirror( $out, $w ) : $out;
	}

	/**
	 * Flips a layout horizontally.
	 *
	 * @param array $layout From layout().
	 * @param int   $w      Width.
	 * @return array
	 */
	public static function mirror( array $layout, $w ) {
		foreach ( $layout['shapes'] as $i => $s ) {
			if ( 'circle' === $s['type'] ) {
				$layout['shapes'][ $i ]['cx'] = $w - $s['cx'];
			} else {
				$layout['shapes'][ $i ]['x'] = $w - $s['x'] - $s['w'];
			}
		}
		$layout['initial']['align'] = 'start' === $layout['initial']['align'] ? 'end' : 'start';
		return $layout;
	}

	/**
	 * Composition for a portrait: a flat field, one shape behind and the
	 * initials centred low.
	 *
	 * @param int $seed Picks the colours.
	 * @param int $w    Width.
	 * @param int $h    Height.
	 * @return array Same shape as layout(); initial.align is "center".
	 */
	public static function portrait_layout( $seed, $w, $h ) {
		$pairs = array( array( 'sand', 'paper', 'ink' ), array( 'deep', 'brand', 'on_brand' ), array( 'paper', 'sand', 'ink' ), array( 'ink', 'deep', 'paper' ) );
		$p     = $pairs[ abs( (int) $seed ) % count( $pairs ) ];
		return array(
			'variant' => abs( (int) $seed ) % count( $pairs ),
			'bg'      => $p[0],
			'shapes'  => array(
				array(
					'type' => 'circle',
					'cx'   => (int) round( $w / 2 ),
					'cy'   => (int) round( $h * 0.44 ),
					'r'    => (int) round( $w * 0.30 ),
					'role' => $p[1],
				),
			),
			'initial' => array(
				'margin'   => 0,
				'baseline' => (int) round( $h * 0.44 + $w * 0.07 ),
				'size'     => (int) round( $w * 0.14 ),
				'align'    => 'center',
				'role'     => $p[2],
			),
		);
	}

	/* ------------------------------------------------------------- drawing */

	/** The bundled font (it has Latin and Arabic letters). */
	public static function font() {
		return (string) apply_filters( 'yalla_lms_demo_font', YALLA_LMS_DIR . 'assets/fonts/DejaVuSans-Bold.ttf' );
	}

	/** GD with FreeType is available. */
	public static function can_draw() {
		return function_exists( 'imagecreatetruecolor' ) && function_exists( 'imagettftext' ) && function_exists( 'imagepng' ) && is_readable( self::font() );
	}

	/**
	 * Draws a layout as PNG bytes.
	 *
	 * @param array    $layout  From layout() or portrait_layout().
	 * @param string[] $letters Letters to write, in reading order.
	 * @param array    $palette From palette().
	 * @param int      $w       Width.
	 * @param int      $h       Height.
	 * @param bool     $rtl     Letters are right-to-left (drawn in reverse order).
	 * @return string PNG bytes, '' when GD is missing.
	 */
	public static function png( array $layout, array $letters, array $palette, $w, $h, $rtl = false ) {
		if ( ! self::can_draw() ) {
			return '';
		}
		$k   = self::SUPERSAMPLE;
		$big = imagecreatetruecolor( $w * $k, $h * $k );
		$col = function ( $role ) use ( $big, $palette ) {
			$c = self::rgb( isset( $palette[ $role ] ) ? $palette[ $role ] : '#000000' );
			return imagecolorallocate( $big, $c[0], $c[1], $c[2] );
		};
		imagefilledrectangle( $big, 0, 0, $w * $k, $h * $k, $col( $layout['bg'] ) );
		foreach ( $layout['shapes'] as $s ) {
			if ( 'circle' === $s['type'] ) {
				imagefilledellipse( $big, $s['cx'] * $k, $s['cy'] * $k, $s['r'] * 2 * $k, $s['r'] * 2 * $k, $col( $s['role'] ) );
			} else {
				imagefilledrectangle( $big, $s['x'] * $k, $s['y'] * $k, ( $s['x'] + $s['w'] ) * $k - 1, ( $s['y'] + $s['h'] ) * $k - 1, $col( $s['role'] ) );
			}
		}
		$letters = array_values( array_filter( array_map( 'strval', $letters ), 'strlen' ) );
		if ( $letters ) {
			// Arabic letters are drawn one by one (no joining), so they get a space between them.
			$text = implode( $rtl ? ' ' : '', $rtl ? array_reverse( $letters ) : $letters );
			$font = self::font();
			$i    = $layout['initial'];
			// Font size that gives the wanted letter height.
			$probe = imagettfbbox( 100, 0, $font, $text );
			$tall  = max( 1, abs( $probe[7] - $probe[1] ) );
			$pt    = 100 * ( $i['size'] * $k ) / $tall;
			$box   = imagettfbbox( $pt, 0, $font, $text );
			$wide  = abs( $box[2] - $box[0] );
			if ( 'center' === $i['align'] ) {
				$x = ( $w * $k - $wide ) / 2 - $box[0];
			} elseif ( 'end' === $i['align'] ) {
				$x = $w * $k - $i['margin'] * $k - $wide - $box[0];
			} else {
				$x = $i['margin'] * $k - $box[0];
			}
			imagettftext( $big, $pt, 0, (int) round( $x ), (int) round( $i['baseline'] * $k - $box[1] ), $col( $i['role'] ), $font, $text );
		}
		$img = imagecreatetruecolor( $w, $h );
		imagecopyresampled( $img, $big, 0, 0, 0, 0, $w, $h, $w * $k, $h * $k );
		imagedestroy( $big );
		ob_start();
		imagepng( $img, null, 9 );
		$png = (string) ob_get_clean();
		imagedestroy( $img );
		return $png;
	}

	/**
	 * Stores PNG bytes in the media library.
	 *
	 * @param string $png      Bytes.
	 * @param string $filename File name without extension.
	 * @param string $title    Attachment title.
	 * @param string $alt      Alt text.
	 * @param int    $parent_id Post the image belongs to.
	 * @return int Attachment id, 0 on failure.
	 */
	public static function attach( $png, $filename, $title, $alt = '', $parent_id = 0 ) {
		if ( '' === $png ) {
			return 0;
		}
		$up = wp_upload_bits( sanitize_file_name( $filename ) . '.png', null, $png );
		if ( ! empty( $up['error'] ) ) {
			return 0;
		}
		$id = wp_insert_attachment(
			array(
				'post_mime_type' => 'image/png',
				'post_title'     => $title,
				'post_content'   => '',
				'post_status'    => 'inherit',
				'guid'           => $up['url'],
			),
			$up['file'],
			(int) $parent_id,
			true
		);
		if ( is_wp_error( $id ) ) {
			wp_delete_file( $up['file'] );
			return 0;
		}
		require_once ABSPATH . 'wp-admin/includes/image.php';
		wp_update_attachment_metadata( $id, wp_generate_attachment_metadata( $id, $up['file'] ) );
		if ( '' !== $alt ) {
			update_post_meta( $id, '_wp_attachment_image_alt', $alt );
		}
		return (int) $id;
	}
}
