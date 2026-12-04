<?php
/**
 * Yalla LMS v1 builder templates → v2.
 *
 * The v1 builder kept its templates in the option yalla_lms_cert_templates
 * (id => template). They are copied into the designer's store with the same
 * ids, so courses and exams that use "custom-{id}" keep working; the old
 * option is left untouched. Copying runs again only when the old option
 * changes, and never overwrites a template already in the store.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner;

defined( 'ABSPATH' ) || exit;

final class Migrate {

	const V1         = 'yalla_lms_cert_templates';
	const V1_DEFAULT = 'yalla_lms_cert_default_custom';
	const DONE       = 'yalla_cert_v1_copied';

	/** v1 font family => v2 font key. */
	const FONT_MAP = array(
		'IBM Plex Sans Arabic' => 'ibm-plex-sans-arabic',
		'Noto Kufi Arabic'     => 'cairo',
		'Noto Naskh Arabic'    => 'noto-naskh-arabic',
		'Alexandria'           => 'cairo',
		'Readex Pro'           => 'cairo',
		'Cairo'                => 'cairo',
		'Amiri'                => 'amiri',
		'Schibsted Grotesk'    => 'inter',
		'Hanken Grotesk'       => 'inter',
		'Inter'                => 'inter',
		'Playfair Display'     => 'playfair',
	);

	/** v1 variable => v2 variable. */
	const VAR_MAP = array(
		'{qr}' => '{verify_url}',
	);

	/**
	 * Copies new or changed v1 templates into the store. Safe to call on every request.
	 *
	 * @return int How many templates were copied.
	 */
	public static function maybe_run() {
		$v1 = get_option( self::V1, null );
		if ( ! is_array( $v1 ) || ! $v1 ) {
			return 0;
		}
		$hash = md5( (string) wp_json_encode( $v1 ) );
		if ( get_option( self::DONE, '' ) === $hash ) {
			return 0;
		}
		$n = self::run( $v1 );
		update_option( self::DONE, $hash, false );
		return $n;
	}

	/**
	 * Copies v1 templates that are not in the store yet.
	 *
	 * @param array $v1 v1 templates (id => template).
	 * @return int How many were copied.
	 */
	public static function run( array $v1 ) {
		$all = get_option( Store::OPTION, array() );
		$all = is_array( $all ) ? $all : array();
		$rtl = function_exists( 'is_rtl' ) && is_rtl();
		$sig = self::v1_signature();
		$n   = 0;
		foreach ( $v1 as $id => $t ) {
			$key = Schema::id( (string) (int) $id );
			if ( '' === $key || isset( $all[ $key ] ) || ! is_array( $t ) ) {
				continue;
			}
			$v2            = Schema::clean( self::convert( $t, $rtl, $sig ) );
			$v2['id']      = $key;
			$v2['v1']      = true;
			$v2['updated'] = gmdate( 'c' );
			$all[ $key ]   = $v2;
			++$n;
		}
		if ( $n ) {
			update_option( Store::OPTION, $all, false );
		}
		$def = (int) get_option( self::V1_DEFAULT, 0 );
		if ( $def && isset( $all[ (string) $def ] ) && ! Schema::id( get_option( Store::DEFAULT, '' ) ) ) {
			update_option( Store::DEFAULT, (string) $def, false );
		}
		return $n;
	}

	/** The signature picture of Yalla LMS's certificate settings (v1 signature elements drew it). */
	private static function v1_signature() {
		$s = get_option( 'yalla_lms_settings', array() );
		$a = is_array( $s ) && isset( $s['certificate.signature'] ) ? (int) $s['certificate.signature'] : 0;
		return $a > 0 ? $a : 0;
	}

	/**
	 * A v1 template in the v2 shape (not yet cleaned).
	 *
	 * @param array $t   v1 template.
	 * @param bool  $rtl Whether the site reads right to left (for "start"/"end" of texts without letters).
	 * @param int   $sig Signature picture (attachment id) for v1 signature elements.
	 * @return array
	 */
	public static function convert( array $t, $rtl = false, $sig = 0 ) {
		$size   = 'letter' === ( $t['size'] ?? '' ) ? 'letter' : 'a4';
		$orient = 'portrait' === ( $t['orient'] ?? '' ) ? 'portrait' : 'landscape';
		$wh     = 'letter' === $size ? array( 215.9, 279.4 ) : array( 210, 297 );
		$wh     = 'portrait' === $orient ? $wh : array( $wh[1], $wh[0] );
		$ratio  = $wh[1] / $wh[0]; // Canvas height in canvas widths.
		$out    = array(
			'name'     => (string) ( $t['name'] ?? '' ),
			'size'     => $size,
			'orient'   => $orient,
			'bg'       => array(
				'color'     => (string) ( $t['bg'] ?? '#FFFFFF' ),
				'image'     => (int) ( $t['bg_image'] ?? 0 ),
				'image_fit' => 'cover',
				'pattern'   => 'none',
			),
			'frame'    => array( 'style' => 'none' ),
			'fonts'    => array(),
			'elements' => array(),
		);
		$fonts  = array();
		foreach ( (array) ( $t['elements'] ?? array() ) as $i => $e ) {
			if ( ! is_array( $e ) ) {
				continue;
			}
			$o = array(
				'id'      => (string) ( $e['id'] ?? ( 'e' . $i ) ),
				'type'    => (string) ( $e['type'] ?? '' ),
				'x'       => $e['x'] ?? 0,
				'y'       => $e['y'] ?? 0,
				'w'       => $e['w'] ?? 20,
				'h'       => $e['h'] ?? 10,
				'opacity' => is_numeric( $e['opacity'] ?? null ) ? round( (float) $e['opacity'] * 100 ) : 100,
				'z'       => $i,
			);
			switch ( $o['type'] ) {
				case 'text':
					$text  = strtr( (string) ( $e['text'] ?? '' ), self::VAR_MAP );
					$font  = self::FONT_MAP[ (string) ( $e['font'] ?? '' ) ] ?? ( preg_match( '/arab|kufi|naskh/i', (string) ( $e['font'] ?? '' ) ) ? 'ibm-plex-sans-arabic' : 'inter' );
					$align = (string) ( $e['align'] ?? 'center' );
					if ( 'center' !== $align ) {
						// v1 aligned to the start or end of the text's own direction.
						$letters = preg_replace( '/\{[a-z_]+\}/', '', $text );
						$is_rtl  = preg_match( '/\p{Arabic}|\p{Hebrew}/u', $letters ) ? true : ( preg_match( '/\p{L}/u', $letters ) ? false : $rtl );
						$align   = ( 'start' === $align ) === $is_rtl ? 'right' : 'left';
					}
					$o             += array(
						'text'   => $text,
						'font'   => $font,
						'size'   => $e['size'] ?? 3,
						'weight' => $e['weight'] ?? 400,
						'italic' => ! empty( $e['italic'] ),
						'color'  => $e['color'] ?? '#141414',
						'align'  => $align,
						'valign' => 'middle',
						'line'   => 120,
						'dir'    => 'auto',
					);
					$fonts[ $font ] = ( $fonts[ $font ] ?? 0 ) + 1;
					break;
				case 'image':
					$src = (string) ( $e['src'] ?? 'logo' );
					// v1 radius: percent of the box; v2: percent of the canvas width.
					$short       = min( (float) $o['w'], (float) $o['h'] * $ratio );
					$o['radius'] = round( (float) ( $e['radius'] ?? 0 ) / 100 * $short, 2 );
					$o['fit']    = 'cover' === ( $e['fit'] ?? '' ) ? 'cover' : 'contain';
					if ( 'media' === $src ) {
						$o['attachment'] = (int) ( $e['media'] ?? 0 );
					} elseif ( 'signature' === $src ) {
						$o['type']       = 'signature';
						$o['attachment'] = $sig;
						$o['rule']       = false;
					} else {
						$o['type'] = 'logo';
					}
					break;
				case 'signature':
					$o['attachment'] = $sig;
					$o['rule']       = false;
					break;
				case 'line':
					$o['color'] = $e['stroke'] ?? '#141414';
					$o['width'] = max( 0.05, (float) ( $e['sw'] ?? 0.15 ) );
					$o['style'] = 'solid';
					break;
				case 'rect':
				case 'ellipse':
					$o['fill']     = (string) ( $e['fill'] ?? '' );
					$o['stroke']   = (float) ( $e['sw'] ?? 0 ) > 0 ? (string) ( $e['stroke'] ?? '#141414' ) : '';
					$o['stroke_w'] = $e['sw'] ?? 0.2;
					$o['radius']   = $e['radius'] ?? 0;
					break;
				case 'qr':
					$o['color'] = $e['color'] ?? '#141414';
					$o['bg']    = '';
					$o['quiet'] = false;
					break;
				default:
					continue 2;
			}
			$out['elements'][] = $o;
		}
		if ( $fonts ) {
			arsort( $fonts );
			$main                 = (string) array_key_first( $fonts );
			$out['fonts']['body'] = $main;
			$out['fonts']['head'] = $main;
		}
		return $out;
	}
}
