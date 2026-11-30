<?php
/**
 * Draws watermark text with GD, including Arabic names.
 *
 * GD has no text shaping, so Arabic letters are mapped to their joined
 * presentation forms and runs are put in visual order before drawing.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Protection;

defined( 'ABSPATH' ) || exit;

final class Text_Renderer {

	/**
	 * Letter => [isolated, final, initial, medial]. Two forms means the
	 * letter joins only to the letter before it.
	 */
	const FORMS = array(
		0x0621 => array( 0xFE80 ),
		0x0622 => array( 0xFE81, 0xFE82 ),
		0x0623 => array( 0xFE83, 0xFE84 ),
		0x0624 => array( 0xFE85, 0xFE86 ),
		0x0625 => array( 0xFE87, 0xFE88 ),
		0x0626 => array( 0xFE89, 0xFE8A, 0xFE8B, 0xFE8C ),
		0x0627 => array( 0xFE8D, 0xFE8E ),
		0x0628 => array( 0xFE8F, 0xFE90, 0xFE91, 0xFE92 ),
		0x0629 => array( 0xFE93, 0xFE94 ),
		0x062A => array( 0xFE95, 0xFE96, 0xFE97, 0xFE98 ),
		0x062B => array( 0xFE99, 0xFE9A, 0xFE9B, 0xFE9C ),
		0x062C => array( 0xFE9D, 0xFE9E, 0xFE9F, 0xFEA0 ),
		0x062D => array( 0xFEA1, 0xFEA2, 0xFEA3, 0xFEA4 ),
		0x062E => array( 0xFEA5, 0xFEA6, 0xFEA7, 0xFEA8 ),
		0x062F => array( 0xFEA9, 0xFEAA ),
		0x0630 => array( 0xFEAB, 0xFEAC ),
		0x0631 => array( 0xFEAD, 0xFEAE ),
		0x0632 => array( 0xFEAF, 0xFEB0 ),
		0x0633 => array( 0xFEB1, 0xFEB2, 0xFEB3, 0xFEB4 ),
		0x0634 => array( 0xFEB5, 0xFEB6, 0xFEB7, 0xFEB8 ),
		0x0635 => array( 0xFEB9, 0xFEBA, 0xFEBB, 0xFEBC ),
		0x0636 => array( 0xFEBD, 0xFEBE, 0xFEBF, 0xFEC0 ),
		0x0637 => array( 0xFEC1, 0xFEC2, 0xFEC3, 0xFEC4 ),
		0x0638 => array( 0xFEC5, 0xFEC6, 0xFEC7, 0xFEC8 ),
		0x0639 => array( 0xFEC9, 0xFECA, 0xFECB, 0xFECC ),
		0x063A => array( 0xFECD, 0xFECE, 0xFECF, 0xFED0 ),
		0x0640 => array( 0x0640, 0x0640, 0x0640, 0x0640 ),
		0x0641 => array( 0xFED1, 0xFED2, 0xFED3, 0xFED4 ),
		0x0642 => array( 0xFED5, 0xFED6, 0xFED7, 0xFED8 ),
		0x0643 => array( 0xFED9, 0xFEDA, 0xFEDB, 0xFEDC ),
		0x0644 => array( 0xFEDD, 0xFEDE, 0xFEDF, 0xFEE0 ),
		0x0645 => array( 0xFEE1, 0xFEE2, 0xFEE3, 0xFEE4 ),
		0x0646 => array( 0xFEE5, 0xFEE6, 0xFEE7, 0xFEE8 ),
		0x0647 => array( 0xFEE9, 0xFEEA, 0xFEEB, 0xFEEC ),
		0x0648 => array( 0xFEED, 0xFEEE ),
		0x0649 => array( 0xFEEF, 0xFEF0 ),
		0x064A => array( 0xFEF1, 0xFEF2, 0xFEF3, 0xFEF4 ),
		0x067E => array( 0xFB56, 0xFB57, 0xFB58, 0xFB59 ),
		0x0686 => array( 0xFB7A, 0xFB7B, 0xFB7C, 0xFB7D ),
		0x0698 => array( 0xFB8A, 0xFB8B ),
		0x06A4 => array( 0xFB6A, 0xFB6B, 0xFB6C, 0xFB6D ),
		0x06A9 => array( 0xFB8E, 0xFB8F, 0xFB90, 0xFB91 ),
		0x06AF => array( 0xFB92, 0xFB93, 0xFB94, 0xFB95 ),
		0x06CC => array( 0xFBFC, 0xFBFD, 0xFBFE, 0xFBFF ),
	);

	/** Lam + alef ligatures: alef => [isolated, final]. */
	const LAM_ALEF = array(
		0x0622 => array( 0xFEF5, 0xFEF6 ),
		0x0623 => array( 0xFEF7, 0xFEF8 ),
		0x0625 => array( 0xFEF9, 0xFEFA ),
		0x0627 => array( 0xFEFB, 0xFEFC ),
	);

	public static function font() {
		return apply_filters( 'yalla_lms_watermark_font', YALLA_LMS_DIR . 'assets/fonts/DejaVuSans-Bold.ttf' );
	}

	public static function has_arabic( $text ) {
		return (bool) preg_match( '/[\x{0600}-\x{06FF}]/u', $text );
	}

	/**
	 * Returns the text in the order GD should draw it (left to right), with
	 * Arabic letters joined.
	 */
	public static function visual( $text ) {
		$text = trim( preg_replace( '/\s+/u', ' ', (string) $text ) );
		if ( ! self::has_arabic( $text ) ) {
			return $text;
		}
		// Watermark pieces ("name · email · ID") keep their left-to-right order;
		// only the Arabic piece itself is reordered.
		if ( false !== strpos( $text, '·' ) ) {
			return implode( '  ·  ', array_map( array( __CLASS__, 'visual' ), array_map( 'trim', explode( '·', $text ) ) ) );
		}
		$shaped = self::shape( $text );
		// Split into runs: Arabic (with the spaces inside it) vs everything else.
		preg_match_all( '/[\x{0600}-\x{06FF}\x{FB50}-\x{FDFF}\x{FE70}-\x{FEFF}]+(?:\s+[\x{0600}-\x{06FF}\x{FB50}-\x{FDFF}\x{FE70}-\x{FEFF}]+)*|[^\x{0600}-\x{06FF}\x{FB50}-\x{FDFF}\x{FE70}-\x{FEFF}]+/u', $shaped, $m );
		$runs = array();
		foreach ( $m[0] as $run ) {
			if ( preg_match( '/^[\x{0600}-\x{06FF}\x{FB50}-\x{FDFF}\x{FE70}-\x{FEFF}]/u', $run ) ) {
				$chars  = preg_split( '//u', $run, -1, PREG_SPLIT_NO_EMPTY );
				$runs[] = implode( '', array_reverse( $chars ) );
			} else {
				$runs[] = $run;
			}
		}
		// Paragraph direction follows the first strong letter.
		$rtl = (bool) preg_match( '/^[^\p{L}]*[\x{0600}-\x{06FF}\x{FB50}-\x{FDFF}\x{FE70}-\x{FEFF}]/u', $shaped );
		return trim( implode( '', $rtl ? array_reverse( $runs ) : $runs ) );
	}

	/** Maps Arabic letters to joined forms (logical order kept). */
	public static function shape( $text ) {
		$cps = array();
		foreach ( preg_split( '//u', $text, -1, PREG_SPLIT_NO_EMPTY ) as $ch ) {
			$cp = mb_ord( $ch, 'UTF-8' );
			// Drop harakat: GD would draw them as separate marks.
			if ( ( $cp >= 0x064B && $cp <= 0x065F ) || 0x0670 === $cp ) {
				continue;
			}
			$cps[] = $cp;
		}
		$out = '';
		$n   = count( $cps );
		for ( $i = 0; $i < $n; $i++ ) {
			$cp = $cps[ $i ];
			if ( ! isset( self::FORMS[ $cp ] ) ) {
				$out .= mb_chr( $cp, 'UTF-8' );
				continue;
			}
			$prev_joins = $i > 0 && isset( self::FORMS[ $cps[ $i - 1 ] ] ) && count( self::FORMS[ $cps[ $i - 1 ] ] ) === 4;
			// Lam followed by an alef becomes one ligature.
			if ( 0x0644 === $cp && $i + 1 < $n && isset( self::LAM_ALEF[ $cps[ $i + 1 ] ] ) ) {
				$out .= mb_chr( self::LAM_ALEF[ $cps[ $i + 1 ] ][ $prev_joins ? 1 : 0 ], 'UTF-8' );
				++$i;
				continue;
			}
			$forms      = self::FORMS[ $cp ];
			$next_joins = count( $forms ) === 4 && $i + 1 < $n && isset( self::FORMS[ $cps[ $i + 1 ] ] ) && count( self::FORMS[ $cps[ $i + 1 ] ] ) > 1;
			if ( count( $forms ) === 1 ) {
				$form = $forms[0];
			} elseif ( $prev_joins && $next_joins ) {
				$form = $forms[3];
			} elseif ( $prev_joins ) {
				$form = $forms[1];
			} elseif ( $next_joins ) {
				$form = $forms[2];
			} else {
				$form = $forms[0];
			}
			$out .= mb_chr( $form, 'UTF-8' );
		}
		return $out;
	}

	/**
	 * Draws one line of text on a transparent canvas, cropped to the text.
	 *
	 * @param string $text   Text (logical order).
	 * @param float  $px     Font size in pixels.
	 * @param int[]  $rgb    Colour.
	 * @param float  $alpha  0..1 opacity.
	 * @return \GdImage|resource|null
	 */
	public static function line( $text, $px, array $rgb, $alpha ) {
		if ( ! function_exists( 'imagettftext' ) ) {
			return null;
		}
		$font = self::font();
		$text = self::visual( $text );
		$pt   = $px * 0.75;
		$box  = imagettfbbox( $pt, 0, $font, $text );
		if ( ! $box ) {
			return null;
		}
		$w   = (int) ceil( max( $box[2], $box[4] ) - min( $box[0], $box[6] ) ) + 4;
		$h   = (int) ceil( max( $box[1], $box[3] ) - min( $box[5], $box[7] ) ) + 4;
		$img = imagecreatetruecolor( max( 1, $w ), max( 1, $h ) );
		imagealphablending( $img, false );
		imagesavealpha( $img, true );
		imagefill( $img, 0, 0, imagecolorallocatealpha( $img, $rgb[0], $rgb[1], $rgb[2], 127 ) );
		imagealphablending( $img, true );
		$a = (int) round( 127 - 127 * max( 0, min( 1, $alpha ) ) );
		imagettftext( $img, $pt, 0, 2 - min( $box[0], $box[6] ), 2 - min( $box[5], $box[7] ), imagecolorallocatealpha( $img, $rgb[0], $rgb[1], $rgb[2], $a ), $font, $text );
		return $img;
	}
}
