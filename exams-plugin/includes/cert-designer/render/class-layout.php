<?php
/**
 * Lays a certificate template out on its page: reads a template (format v2,
 * or the v1 builder format as is), fills the variables and turns every
 * element into simple drawing items in page points (y down) — paths, text
 * boxes, images and text on a circle. The HTML writer and the PDF writer
 * both draw these items, so the page and the PDF match.
 *
 * Geometry follows class-schema.php and assets/editor/render.js (the
 * editor): x, w in percent of the canvas width W; y, h in percent of its
 * height H; every other length (text size, stroke_w, line width, border_w,
 * radius, signature size) in percent of W; frame.width in thousandths of W,
 * frame.inset in percent of W; frames, patterns and seals drawn in the
 * editor's own unit boxes.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner\Render;

use Yalla\CertDesigner\Fonts\Fonts;
use Yalla\CertDesigner\Icons\Icons;
use Yalla\CertDesigner\Qr\Qr;
use Yalla\CertDesigner\Pdf\Text;
use Yalla\CertDesigner\Pdf\Ttf;

defined( 'ABSPATH' ) || exit;

final class Layout {

	const TYPES    = array( 'text', 'image', 'logo', 'icon', 'rect', 'ellipse', 'line', 'qr', 'signature', 'seal' );
	const PATTERNS = array( 'none', 'dots', 'lines', 'grid', 'guilloche', 'waves' );
	const FRAMES   = array( 'none', 'thin', 'double', 'corners', 'ornate', 'inset' );
	const VARS     = array( 'student_name', 'course_title', 'exam_title', 'title', 'date', 'grade', 'score', 'code', 'instructor', 'signature', 'site_name', 'verify_url', 'issue_date_long' );

	/** The seal's star (editor's 200 x 200 seal box). */
	const STAR = 'M100 62l10.6 23.6 25.7 2.6-19.3 17.2 5.5 25.3L100 117.8 77.5 130.7l5.5-25.3-19.3-17.2 25.7-2.6z';

	/** Page size in points [ w, h ]. */
	public static function page( array $t ) {
		$wh = 'letter' === ( $t['size'] ?? '' ) ? array( 612, 792 ) : array( 595.28, 841.89 );
		return 'portrait' === ( $t['orient'] ?? '' ) ? $wh : array( $wh[1], $wh[0] );
	}

	/* ------------------------------------------------------------- reading */

	private static function num( $v, $min, $max, $def ) {
		return is_numeric( $v ) && ! is_bool( $v ) ? max( $min, min( $max, (float) $v ) ) : $def;
	}

	private static function color( $v, $def ) {
		$v = is_string( $v ) ? trim( $v ) : '';
		if ( preg_match( '/^#[0-9a-f]{3}$/i', $v ) ) {
			$v = '#' . $v[1] . $v[1] . $v[2] . $v[2] . $v[3] . $v[3];
		}
		return preg_match( '/^#[0-9a-f]{6}$/i', $v ) ? strtoupper( $v ) : $def;
	}

	/** A colour, or '' for none. */
	private static function color_or_none( $v, $def = '' ) {
		if ( ! is_string( $v ) || '' === trim( $v ) || 'none' === $v || 'transparent' === $v ) {
			return '';
		}
		return self::color( $v, $def );
	}

	private static function flag( $v ) {
		return ! ( empty( $v ) || 'false' === $v || 'no' === $v );
	}

	/** A bundled design picture's file name, or ''. */
	private static function asset_name( $v ) {
		return is_string( $v ) && preg_match( '/^[a-z0-9][a-z0-9_-]{0,60}\.(svg|png|jpe?g|webp)$/', $v ) ? $v : '';
	}

	/**
	 * A ready design's texts for another language: its i18n props replace the
	 * element's own, and "_mirror" mirrors the layout.
	 *
	 * @param array  $t    Template with i18n.
	 * @param string $lang Language ("ar", "en").
	 * @return array
	 */
	public static function localize( array $t, $lang ) {
		$tr = $t['i18n'][ $lang ] ?? null;
		unset( $t['i18n'] );
		if ( ! is_array( $tr ) || ! isset( $t['elements'] ) || ! is_array( $t['elements'] ) ) {
			return $t;
		}
		$mirror = ! empty( $tr['_mirror'] );
		foreach ( $t['elements'] as &$e ) {
			if ( ! is_array( $e ) ) {
				continue;
			}
			if ( $mirror ) {
				$e['x'] = 100 - (float) ( $e['x'] ?? 0 ) - (float) ( $e['w'] ?? 0 );
				if ( isset( $e['rot'] ) ) {
					$e['rot'] = - (float) $e['rot'];
				}
				if ( isset( $e['align'] ) && in_array( $e['align'], array( 'left', 'right' ), true ) ) {
					$e['align'] = 'left' === $e['align'] ? 'right' : 'left';
				}
			}
			$id = (string) ( $e['id'] ?? '' );
			if ( '' !== $id && isset( $tr[ $id ] ) && is_array( $tr[ $id ] ) ) {
				foreach ( $tr[ $id ] as $k => $v ) {
					if ( ! in_array( $k, array( 'id', 'type' ), true ) ) {
						$e[ $k ] = $v;
					}
				}
			}
		}
		unset( $e );
		return $t;
	}

	/**
	 * A template in the v2 shape with every value in range (v1 builder
	 * templates are read as they are). Never trusts the input.
	 *
	 * @param array $in Template.
	 * @return array
	 */
	public static function normalize( array $in ) {
		$v1         = ! isset( $in['v'] ) || (int) $in['v'] < 2;
		$t          = array(
			'v'        => 2,
			'id'       => is_scalar( $in['id'] ?? null ) ? (string) $in['id'] : '',
			'name'     => is_scalar( $in['name'] ?? null ) ? (string) $in['name'] : '',
			'size'     => 'letter' === ( $in['size'] ?? '' ) ? 'letter' : 'a4',
			'orient'   => 'portrait' === ( $in['orient'] ?? '' ) ? 'portrait' : 'landscape',
			'bg'       => array(),
			'frame'    => array(),
			'fonts'    => array(),
			'elements' => array(),
		);
		$wh         = self::page( $t );
		$bg         = $v1 ? array(
			'color' => $in['bg'] ?? '#FFFFFF',
			'image' => $in['bg_image'] ?? 0,
		) : ( is_array( $in['bg'] ?? null ) ? $in['bg'] : array() );
		$t['bg']    = array(
			'color'           => self::color( $bg['color'] ?? '', '#FFFFFF' ),
			'image'           => absint( $bg['image'] ?? 0 ),
			'asset'           => self::asset_name( $bg['asset'] ?? '' ),
			'image_url'       => is_string( $bg['image_url'] ?? null ) ? $bg['image_url'] : '',
			'image_fit'       => 'contain' === ( $bg['image_fit'] ?? '' ) ? 'contain' : 'cover',
			'pattern'         => in_array( $bg['pattern'] ?? '', self::PATTERNS, true ) ? $bg['pattern'] : 'none',
			'pattern_color'   => self::color( $bg['pattern_color'] ?? '', '#141414' ),
			'pattern_opacity' => self::num( $bg['pattern_opacity'] ?? 8, 0, 100, 8 ),
		);
		$fr         = is_array( $in['frame'] ?? null ) ? $in['frame'] : array();
		$t['frame'] = array(
			'style' => in_array( $fr['style'] ?? '', self::FRAMES, true ) ? $fr['style'] : 'none',
			'color' => self::color( $fr['color'] ?? '', '#141414' ),
			'width' => self::num( $fr['width'] ?? 2, 0, 40, 2 ),
			'inset' => self::num( $fr['inset'] ?? 3, 0, 20, 3 ),
		);
		$fo         = is_array( $in['fonts'] ?? null ) ? $in['fonts'] : array();
		$t['fonts'] = array(
			'head' => Fonts::exists( $fo['head'] ?? '' ) ? $fo['head'] : 'playfair',
			'body' => Fonts::exists( $fo['body'] ?? '' ) ? $fo['body'] : 'inter',
		);
		$els        = is_array( $in['elements'] ?? null ) ? array_values( $in['elements'] ) : array();
		foreach ( array_slice( $els, 0, 200 ) as $i => $e ) {
			if ( ! is_array( $e ) ) {
				continue;
			}
			$e = $v1 ? self::from_v1( $e, $wh ) : $e;
			if ( ! in_array( $e['type'] ?? '', self::TYPES, true ) ) {
				continue;
			}
			$t['elements'][] = self::element( $e, $i, $t['fonts'] );
		}
		return $t;
	}

	/** One element with its props in range. */
	private static function element( array $e, $i, array $fonts ) {
		$o    = array(
			'id'      => is_scalar( $e['id'] ?? null ) && preg_match( '/^[A-Za-z0-9_-]{1,32}$/', (string) $e['id'] ) ? (string) $e['id'] : 'e' . $i,
			'type'    => $e['type'],
			'x'       => self::num( $e['x'] ?? 0, -100, 200, 0 ),
			'y'       => self::num( $e['y'] ?? 0, -100, 200, 0 ),
			'w'       => self::num( $e['w'] ?? 20, 0, 300, 20 ),
			'h'       => self::num( $e['h'] ?? 10, 0, 300, 10 ),
			'rot'     => self::num( $e['rot'] ?? 0, -3600, 3600, 0 ),
			'opacity' => self::num( $e['opacity'] ?? 100, 0, 100, 100 ),
			'z'       => (int) self::num( $e['z'] ?? $i, -9999, 9999, $i ),
			'hidden'  => self::flag( $e['hidden'] ?? false ),
		);
		$c    = function ( $k, $def ) use ( $e ) {
			return self::color( $e[ $k ] ?? '', $def );
		};
		$font = function ( $k, $def ) use ( $e ) {
			return Fonts::exists( $e[ $k ] ?? '' ) ? $e[ $k ] : $def;
		};
		switch ( $e['type'] ) {
			case 'text':
				$w            = (int) ( $e['weight'] ?? 400 );
				$o['text']    = is_scalar( $e['text'] ?? null ) ? str_replace( "\r", '', (string) $e['text'] ) : '';
				$o['font']    = $font( 'font', $fonts['body'] );
				$o['size']    = self::num( $e['size'] ?? 2.4, 0.2, 30, 2.4 );
				$o['weight']  = in_array( $w, array( 400, 500, 600, 700, 800 ), true ) ? $w : 400;
				$o['italic']  = self::flag( $e['italic'] ?? false );
				$o['color']   = $c( 'color', '#141414' );
				$o['align']   = in_array( $e['align'] ?? '', array( 'left', 'center', 'right', 'start', 'end' ), true ) ? $e['align'] : 'center';
				$o['valign']  = in_array( $e['valign'] ?? '', array( 'top', 'middle', 'bottom' ), true ) ? $e['valign'] : 'middle';
				$o['line']    = self::num( $e['line'] ?? 120, 70, 300, 120 );
				$o['spacing'] = self::num( $e['spacing'] ?? 0, -100, 1000, 0 );
				$o['upper']   = self::flag( $e['upper'] ?? false );
				$o['dir']     = in_array( $e['dir'] ?? '', array( 'rtl', 'ltr' ), true ) ? $e['dir'] : 'auto';
				break;
			case 'image':
			case 'logo':
				$o['attachment'] = absint( $e['attachment'] ?? 0 );
				$o['asset']      = self::asset_name( $e['asset'] ?? '' );
				$o['url']        = is_string( $e['url'] ?? null ) ? $e['url'] : '';
				$o['fit']        = 'cover' === ( $e['fit'] ?? '' ) ? 'cover' : 'contain';
				$o['radius']     = self::num( $e['radius'] ?? 0, 0, 50, 0 );
				$o['border_w']   = self::num( $e['border_w'] ?? 0, 0, 5, 0 );
				$o['border_c']   = $c( 'border_c', '#141414' );
				$o['grayscale']  = self::flag( $e['grayscale'] ?? false );
				break;
			case 'icon':
				$o['name']  = is_string( $e['name'] ?? null ) && Icons::exists( $e['name'] ) ? $e['name'] : 'workspace_premium';
				$o['color'] = $c( 'color', '#141414' );
				$o['fill']  = self::flag( $e['fill'] ?? false );
				break;
			case 'rect':
			case 'ellipse':
				$o['fill']     = self::color_or_none( $e['fill'] ?? '' );
				$o['stroke']   = self::color_or_none( $e['stroke'] ?? '' );
				$o['stroke_w'] = self::num( $e['stroke_w'] ?? 0.2, 0, 5, 0.2 );
				$o['radius']   = 'rect' === $e['type'] ? self::num( $e['radius'] ?? 0, 0, 50, 0 ) : 0;
				break;
			case 'line':
				$o['color'] = $c( 'color', '#141414' );
				$o['width'] = self::num( $e['width'] ?? 0.15, 0.02, 5, 0.15 );
				$o['style'] = in_array( $e['style'] ?? '', array( 'dashed', 'dotted' ), true ) ? $e['style'] : 'solid';
				break;
			case 'qr':
				$o['color'] = $c( 'color', '#141414' );
				$o['bg']    = self::color_or_none( $e['bg'] ?? '' );
				$o['quiet'] = self::flag( $e['quiet'] ?? false );
				break;
			case 'signature':
				$inv             = $e['invert'] ?? 'auto';
				$o['attachment'] = absint( $e['attachment'] ?? 0 );
				$o['url']        = is_string( $e['url'] ?? null ) ? $e['url'] : '';
				$o['name']       = is_scalar( $e['name'] ?? null ) ? (string) $e['name'] : '';
				$o['role']       = is_scalar( $e['role'] ?? null ) ? (string) $e['role'] : '';
				$o['font']       = $font( 'font', $fonts['body'] );
				$o['size']       = self::num( $e['size'] ?? 1.2, 0.3, 10, 1.2 );
				$o['color']      = $c( 'color', '#141414' );
				$o['rule']       = self::flag( $e['rule'] ?? true );
				$o['invert']     = 'auto' === $inv || null === $inv ? 'auto' : ( self::flag( $inv ) ? 'yes' : 'no' );
				break;
			case 'seal':
				$o['style'] = (int) self::num( $e['style'] ?? 1, 1, 6, 1 );
				$o['color'] = $c( 'color', '#B8862B' );
				$o['text']  = is_scalar( $e['text'] ?? null ) ? (string) $e['text'] : '';
				$o['font']  = $font( 'font', $fonts['head'] );
				break;
		}
		return $o;
	}

	/** A v1 builder element in the v2 shape (opacity 0-1 to percent; lengths were already percent of W). */
	private static function from_v1( array $e, array $wh ) {
		$o = array(
			'id'      => $e['id'] ?? '',
			'type'    => $e['type'] ?? '',
			'x'       => $e['x'] ?? 0,
			'y'       => $e['y'] ?? 0,
			'w'       => $e['w'] ?? 20,
			'h'       => $e['h'] ?? 10,
			'opacity' => 100 * (float) ( $e['opacity'] ?? 1 ),
		);
		switch ( $o['type'] ) {
			case 'text':
				$al = (string) ( $e['align'] ?? 'center' );
				$o += array(
					'text'   => str_replace( '{qr}', '{verify_url}', (string) ( $e['text'] ?? '' ) ),
					'font'   => Fonts::from_name( (string) ( $e['font'] ?? '' ) ),
					'size'   => $e['size'] ?? 3,
					'weight' => $e['weight'] ?? 400,
					'italic' => ! empty( $e['italic'] ),
					'color'  => $e['color'] ?? '#141414',
					'align'  => 'start' === $al ? 'start' : ( 'end' === $al ? 'end' : 'center' ),
					'line'   => 120,
				);
				break;
			case 'image':
				$src = (string) ( $e['src'] ?? 'logo' );
				$ref = min( (float) $o['w'] * $wh[0], (float) $o['h'] * $wh[1] ) / 100;
				$o  += array(
					'fit'    => $e['fit'] ?? 'contain',
					'radius' => (float) ( $e['radius'] ?? 0 ) / 100 * $ref / $wh[0] * 100,
				);
				if ( 'signature' === $src ) {
					$o['type'] = 'signature';
					$o['rule'] = false;
				} elseif ( 'media' === $src ) {
					$o['attachment'] = $e['media'] ?? 0;
				} else {
					$o['type'] = 'logo';
				}
				break;
			case 'signature':
				$o['rule'] = false;
				break;
			case 'line':
				$o += array(
					'color' => $e['stroke'] ?? '#141414',
					'width' => max( 0.05, (float) ( $e['sw'] ?? 0.2 ) ),
				);
				break;
			case 'rect':
			case 'ellipse':
				$o += array(
					'fill'     => $e['fill'] ?? '',
					'stroke'   => $e['stroke'] ?? '#141414',
					'stroke_w' => (float) ( $e['sw'] ?? 0.2 ),
					'radius'   => (float) ( $e['radius'] ?? 0 ),
				);
				break;
			case 'qr':
				$o['color'] = $e['color'] ?? '#141414';
				break;
		}
		return $o;
	}

	/* ------------------------------------------------------------ variables */

	/** Text with {variables} filled: a known variable without a value becomes empty; unknown ones stay as written. */
	public static function fill( $text, array $vars ) {
		return (string) preg_replace_callback(
			'/\{([a-z_]+)\}/',
			function ( $m ) use ( $vars ) {
				if ( isset( $vars[ $m[1] ] ) && is_scalar( $vars[ $m[1] ] ) ) {
					return (string) $vars[ $m[1] ];
				}
				return in_array( $m[1], self::VARS, true ) || array_key_exists( $m[1], $vars ) ? '' : $m[0];
			},
			(string) $text
		);
	}

	/** Has the text Arabic letters? */
	public static function arabic( $text ) {
		return (bool) preg_match( '/[\x{0600}-\x{06FF}\x{0750}-\x{077F}\x{08A0}-\x{08FF}\x{FB50}-\x{FDFF}\x{FE70}-\x{FEFF}]/u', (string) $text );
	}

	/** Is a colour dark (relative luminance under 0.4)? */
	public static function dark( $hex ) {
		$hex = ltrim( (string) $hex, '#' );
		if ( 6 !== strlen( $hex ) ) {
			return false;
		}
		$l = 0;
		foreach ( array( 0.2126, 0.7152, 0.0722 ) as $i => $k ) {
			$c  = hexdec( substr( $hex, 2 * $i, 2 ) ) / 255;
			$l += $k * ( $c <= 0.03928 ? $c / 12.92 : pow( ( $c + 0.055 ) / 1.055, 2.4 ) );
		}
		return $l < 0.18;
	}

	/* -------------------------------------------------------------- layout */

	/**
	 * Drawing items of a template.
	 *
	 * @param array    $t     Normalized template.
	 * @param array    $vars  Variable values.
	 * @param callable $asset fn( string $kind, array $element ) => [ url, file ] | null; kind: image, logo, signature, background.
	 * @param array    $opt   placeholders (bool: draw empty image slots), with_hidden (bool).
	 * @return array{w:float,h:float,bg:array,els:array}
	 */
	public static function build( array $t, array $vars, callable $asset, array $opt = array() ) {
		list( $w, $h ) = self::page( $t );
		$out           = array(
			'w'   => $w,
			'h'   => $h,
			'bg'  => self::background( $t, $w, $h, $asset ),
			'els' => array(),
		);
		$els           = $t['elements'];
		$order         = array_keys( $els );
		usort(
			$order,
			function ( $a, $b ) use ( $els ) {
				$d = $els[ $a ]['z'] <=> $els[ $b ]['z'];
				return 0 !== $d ? $d : $a <=> $b;
			}
		);
		// The main signature (id "sig", else the first) shows the site's signature when it has no picture of its own.
		$sigs = array_values(
			array_filter(
				$els,
				function ( $e ) {
					return 'signature' === $e['type'];
				}
			)
		);
		$main = '';
		foreach ( $sigs as $s ) {
			if ( 'sig' === $s['id'] ) {
				$main = 'sig';
			}
		}
		$ctx = array(
			'W'    => $w,
			'dark' => self::dark( $t['bg']['color'] ),
			'sig'  => '' !== $main ? $main : ( $sigs ? $sigs[0]['id'] : '' ),
		);
		foreach ( $order as $i ) {
			$e = $els[ $i ];
			if ( $e['hidden'] && empty( $opt['with_hidden'] ) ) {
				continue;
			}
			$g = array(
				'id'      => $e['id'],
				'type'    => $e['type'],
				'x'       => $e['x'] / 100 * $w,
				'y'       => $e['y'] / 100 * $h,
				'w'       => $e['w'] / 100 * $w,
				'h'       => $e['h'] / 100 * $h,
				'rot'     => $e['rot'],
				'opacity' => $e['opacity'] / 100,
				'items'   => array(),
			);
			if ( $g['w'] <= 0 || $g['h'] <= 0 || $g['opacity'] <= 0 ) {
				continue;
			}
			$g['items'] = self::items( $e, $g['w'], $g['h'], $ctx, $vars, $asset, $opt );
			if ( $g['items'] ) {
				$out['els'][] = $g;
			}
		}
		return $out;
	}

	/** Background colour, image, pattern and frame. */
	private static function background( array $t, $w, $h, callable $asset ) {
		$bg    = $t['bg'];
		$items = array(
			array(
				'k'    => 'path',
				'd'    => Path::rect( 0, 0, $w, $h ),
				'fill' => $bg['color'],
			),
		);
		if ( $bg['image'] || '' !== $bg['asset'] || '' !== $bg['image_url'] ) {
			$a = $asset(
				'background',
				array(
					'attachment' => $bg['image'],
					'asset'      => $bg['asset'],
					'url'        => $bg['image_url'],
				)
			);
			if ( $a ) {
				$items[] = array(
					'k'    => 'image',
					'x'    => 0,
					'y'    => 0,
					'w'    => $w,
					'h'    => $h,
					'url'  => $a['url'],
					'file' => $a['file'],
					'fit'  => $bg['image_fit'],
					'r'    => 0,
					'gray' => false,
				);
			}
		}
		// Patterns and frames use the editor's box: 1000 units wide.
		$hu = (int) round( 1000 * $h / $w );
		$m  = array( $w / 1000, 0, 0, $h / $hu, 0, 0 );
		$k  = $w / 1000;
		if ( 'none' !== $bg['pattern'] && $bg['pattern_opacity'] > 0 ) {
			$items[] = self::pattern( $bg, $hu, $m, $k );
		}
		foreach ( self::frame( $t['frame'], $hu, $m, $k ) as $it ) {
			$items[] = $it;
		}
		return $items;
	}

	/** A background pattern over the page. */
	private static function pattern( array $bg, $hu, array $m, $k ) {
		$p    = new Path();
		$fill = false;
		$lw   = 1;
		switch ( $bg['pattern'] ) {
			case 'dots':
				$fill = true;
				for ( $y = 10; $y < $hu; $y += 20 ) {
					for ( $x = 10; $x < 1000; $x += 20 ) {
						$p->add( Path::ellipse( $x, $y, 1.6, 1.6 ) );
					}
				}
				break;
			case 'lines':
				for ( $s = -$hu; $s < 1000; $s += 14 ) {
					$p->move( $s, $hu )->line( $s + $hu, 0 );
				}
				break;
			case 'grid':
				$lw = 0.8;
				for ( $x = 25; $x < 1000; $x += 25 ) {
					$p->move( $x, 0 )->line( $x, $hu );
				}
				for ( $y = 25; $y < $hu; $y += 25 ) {
					$p->move( 0, $y )->line( 1000, $y );
				}
				break;
			default: // Guilloche and waves.
				$gu   = 'guilloche' === $bg['pattern'];
				$step = $gu ? 60 : 24;
				$amp  = $gu ? 18 : 5;
				$lam  = $gu ? 120 : 80;
				$n    = $gu ? 6 : 1;
				$lw   = $gu ? 0.6 : 0.8;
				for ( $y = $step / 2; $y < $hu + $step; $y += $step ) {
					for ( $i = 0; $i < $n; $i++ ) {
						$ph = 2 * M_PI * $i / $n;
						$p->move( 0, round( $y + $amp * sin( $ph ), 1 ) );
						for ( $x = 5; $x <= 1000; $x += 5 ) {
							$p->line( $x, round( $y + $amp * sin( 2 * M_PI * $x / $lam + $ph ), 1 ) );
						}
					}
				}
		}
		return array(
			'k'      => 'path',
			'd'      => $p->transform( $m ),
			'fill'   => $fill ? $bg['pattern_color'] : '',
			'stroke' => $fill ? '' : $bg['pattern_color'],
			'lw'     => $lw * $k,
			'alpha'  => $bg['pattern_opacity'] / 100,
		);
	}

	/** Frame paths (the editor's frames, 1000 units wide). */
	private static function frame( array $f, $hu, array $m, $k ) {
		$w = max( 0, (float) $f['width'] );
		$o = (float) $f['inset'] * 10;
		$c = $f['color'];
		if ( ! $w || 'none' === $f['style'] ) {
			return array();
		}
		$box     = function ( $off, $sw ) use ( $hu, $m, $k, $c ) {
			$a = $off + $sw / 2;
			return array(
				'k'      => 'path',
				'd'      => Path::rect( $a, $a, max( 0, 1000 - 2 * $a ), max( 0, $hu - 2 * $a ) )->transform( $m ),
				'stroke' => $c,
				'lw'     => $sw * $k,
			);
		};
		$corners = function ( $off, $sw, $len ) use ( $hu, $m, $k, $c ) {
			$a = $off + $sw / 2;
			$p = Path::polyline( array( array( $a, $a + $len ), array( $a, $a ), array( $a + $len, $a ) ) )
				->add( Path::polyline( array( array( 1000 - $a - $len, $a ), array( 1000 - $a, $a ), array( 1000 - $a, $a + $len ) ) ) )
				->add( Path::polyline( array( array( 1000 - $a, $hu - $a - $len ), array( 1000 - $a, $hu - $a ), array( 1000 - $a - $len, $hu - $a ) ) ) )
				->add( Path::polyline( array( array( $a + $len, $hu - $a ), array( $a, $hu - $a ), array( $a, $hu - $a - $len ) ) ) );
			return array(
				'k'      => 'path',
				'd'      => $p->transform( $m ),
				'stroke' => $c,
				'lw'     => $sw * $k,
				'cap'    => 2,
			);
		};
		$out     = array();
		switch ( $f['style'] ) {
			case 'thin':
				$out[] = $box( $o, $w );
				break;
			case 'double':
				$out[] = $box( $o, $w );
				$out[] = $box( $o + $w * 2.5 + 4, max( 0.8, $w / 3 ) );
				break;
			case 'corners':
				$out[] = $corners( $o, $w, 80 );
				break;
			case 'inset':
				$out[] = $box( $o, $w );
				$out[] = $box( $o + $w + 6, max( 0.8, $w / 4 ) );
				break;
			case 'ornate':
				$in2   = $o + $w * 2.5 + 4;
				$s     = 6 + $w * 2;
				$out[] = $box( $o, $w );
				$out[] = $box( $in2, max( 0.8, $w / 3 ) );
				$out[] = $corners( $in2 + 10, max( 0.8, $w / 2 ), 50 );
				$d     = new Path();
				foreach ( array( array( $o + $w / 2, $o + $w / 2 ), array( 1000 - $o - $w / 2, $o + $w / 2 ), array( 1000 - $o - $w / 2, $hu - $o - $w / 2 ), array( $o + $w / 2, $hu - $o - $w / 2 ) ) as $p ) {
					$r = $s / sqrt( 2 );
					$d->add( Path::polygon( array( array( $p[0], $p[1] - $r ), array( $p[0] + $r, $p[1] ), array( $p[0], $p[1] + $r ), array( $p[0] - $r, $p[1] ) ) ) );
				}
				$out[] = array(
					'k'    => 'path',
					'd'    => $d->transform( $m ),
					'fill' => $c,
				);
				break;
		}
		return $out;
	}

	/**
	 * Items of one element in its own box (0, 0, w, h).
	 *
	 * @return array[]
	 */
	private static function items( array $e, $w, $h, array $ctx, array $vars, callable $asset, array $opt ) {
		$cw = $ctx['W'] / 100;
		switch ( $e['type'] ) {
			case 'text':
				$text = self::fill( $e['text'], $vars );
				if ( $e['upper'] ) {
					$text = mb_strtoupper( $text, 'UTF-8' );
				}
				if ( '' === trim( $text ) ) {
					return array();
				}
				return array(
					array(
						'k'      => 'text',
						'x'      => 0,
						'y'      => 0,
						'w'      => $w,
						'h'      => $h,
						'text'   => $text,
						'font'   => $e['font'],
						'size'   => $e['size'] * $cw,
						'weight' => $e['weight'],
						'italic' => $e['italic'],
						'color'  => $e['color'],
						'align'  => $e['align'],
						'valign' => $e['valign'],
						'lh'     => $e['line'] / 100,
						'ls'     => self::arabic( $text ) ? 0 : $e['spacing'] / 1000,
						'dir'    => $e['dir'],
					),
				);
			case 'image':
			case 'logo':
				$a = $asset( $e['type'], $e );
				if ( ! $a ) {
					return ! empty( $opt['placeholders'] ) ? self::placeholder( $w, $h, 'logo' === $e['type'] ? 'workspace_premium' : 'image' ) : array();
				}
				return self::image_items( $a, 0, 0, $w, $h, $e['fit'], $e['radius'] * $cw, $e['border_w'] * $cw, $e['border_c'], $e['grayscale'] );
			case 'icon':
				$i = Icons::get( $e['name'], $e['fill'] );
				if ( ! $i ) {
					return array();
				}
				return array(
					array(
						'k'    => 'path',
						'src'  => $i['d'],
						'm'    => Path::fit( $i['vb'], 0, 0, $w, $h ),
						'fill' => $e['color'],
					),
				);
			case 'rect':
			case 'ellipse':
				$sw = '' !== $e['stroke'] ? min( $e['stroke_w'] * $cw, $w / 2, $h / 2 ) : 0;
				if ( '' === $e['fill'] && $sw <= 0 ) {
					return array();
				}
				$d = 'rect' === $e['type']
					? Path::rect( $sw / 2, $sw / 2, $w - $sw, $h - $sw, max( 0, min( $e['radius'] * $cw, $w / 2, $h / 2 ) - $sw / 2 ) )
					: Path::ellipse( $w / 2, $h / 2, ( $w - $sw ) / 2, ( $h - $sw ) / 2 );
				return array(
					array(
						'k'      => 'path',
						'd'      => $d,
						'fill'   => $e['fill'],
						'stroke' => $sw > 0 ? $e['stroke'] : '',
						'lw'     => $sw,
					),
				);
			case 'line':
				$lw   = $e['width'] * $cw;
				$dash = array();
				$cap  = 0;
				if ( 'dashed' === $e['style'] ) {
					$dash = array( 3 * $lw, 2 * $lw );
				} elseif ( 'dotted' === $e['style'] ) {
					$dash = array( 0, 2 * $lw );
					$cap  = 1;
				}
				return array(
					array(
						'k'      => 'path',
						'd'      => ( new Path() )->move( 0, $h / 2 )->line( $w, $h / 2 ),
						'stroke' => $e['color'],
						'lw'     => $lw,
						'dash'   => $dash,
						'cap'    => $cap,
					),
				);
			case 'qr':
				return self::qr( (string) ( $vars['verify_url'] ?? '' ), $e, $w, $h );
			case 'signature':
				return self::signature( $e, $w, $h, $ctx, $vars, $asset, $opt );
			case 'seal':
				return self::seal( $e, $w, $h, $vars );
		}
		return array();
	}

	/** An empty image slot (editor previews). */
	private static function placeholder( $w, $h, $icon ) {
		$s   = min( $w, $h ) * 0.4;
		$i   = Icons::get( $icon );
		$out = array(
			array(
				'k'      => 'path',
				'd'      => Path::rect( 0.5, 0.5, $w - 1, $h - 1, 4 ),
				'fill'   => '#F1F1F1',
				'stroke' => '#C8C8C8',
				'lw'     => 1,
				'dash'   => array( 4, 3 ),
			),
		);
		if ( $i ) {
			$out[] = array(
				'k'    => 'path',
				'src'  => $i['d'],
				'm'    => Path::fit( $i['vb'], ( $w - $s ) / 2, ( $h - $s ) / 2, $s, $s ),
				'fill' => '#B0B0B0',
			);
		}
		return $out;
	}

	/** An image with its rounded clip and border. */
	private static function image_items( array $a, $x, $y, $w, $h, $fit, $r, $bw, $bc, $gray, $invert = false ) {
		$bw  = min( $bw, $w / 2, $h / 2 );
		$r   = min( $r, $w / 2, $h / 2 );
		$out = array(
			array(
				'k'      => 'image',
				'x'      => $x + $bw,
				'y'      => $y + $bw,
				'w'      => $w - 2 * $bw,
				'h'      => $h - 2 * $bw,
				'url'    => $a['url'],
				'file'   => $a['file'],
				'fit'    => $fit,
				'r'      => max( 0, $r - $bw ),
				'gray'   => (bool) $gray,
				'invert' => (bool) $invert,
			),
		);
		if ( $bw > 0 ) {
			$out[] = array(
				'k'      => 'path',
				'd'      => Path::rect( $x + $bw / 2, $y + $bw / 2, $w - $bw, $h - $bw, max( 0, $r - $bw / 2 ) ),
				'stroke' => $bc,
				'lw'     => $bw,
			);
		}
		return $out;
	}

	/** QR code squares, centred in the box. */
	private static function qr( $text, array $e, $w, $h ) {
		$q = '' !== $text ? Qr::encode( $text ) : null;
		if ( ! $q ) {
			$q = Qr::encode( 'https://' );
		}
		$quiet = $e['quiet'] ? 4 : 0;
		$side  = min( $w, $h );
		$mod   = $side / ( $q->size() + 2 * $quiet );
		$ox    = ( $w - $side ) / 2 + $quiet * $mod;
		$oy    = ( $h - $side ) / 2 + $quiet * $mod;
		$out   = array();
		if ( '' !== $e['bg'] ) {
			$out[] = array(
				'k'    => 'path',
				'd'    => Path::rect( ( $w - $side ) / 2, ( $h - $side ) / 2, $side, $side ),
				'fill' => $e['bg'],
			);
		}
		$p = new Path();
		foreach ( $q->runs() as $r ) {
			$p->add( Path::rect( $ox + $r[0] * $mod, $oy + $r[1] * $mod, $r[2] * $mod, $mod ) );
		}
		$out[] = array(
			'k'    => 'path',
			'd'    => $p,
			'fill' => $e['color'],
		);
		return $out;
	}

	/**
	 * Signature: the picture fills the box above a caption (a rule, the name in
	 * bold and the role, centred), as the editor draws it.
	 */
	private static function signature( array $e, $w, $h, array $ctx, array $vars, callable $asset, array $opt ) {
		$cw   = $ctx['W'] / 100;
		$name = trim( self::fill( $e['name'], $vars ) );
		$role = trim( self::fill( $e['role'], $vars ) );
		$size = $e['size'] * $cw;
		$cap  = '' !== $name || '' !== $role || $e['rule'];
		// The editor's caption: rule 0.08 % of W, then .3em, the name (600, line 1.25) and the role (.85em, 72 %).
		$capw = $e['rule'] ? 0.08 * $cw : 0;
		$nl   = '' !== $name ? self::lines( $name, $e['font'], true, $size, $w ) : 0;
		$rl   = '' !== $role ? self::lines( $role, $e['font'], false, 0.85 * $size, $w ) : 0;
		$caph = $cap ? $capw + 0.3 * $size + $nl * 1.25 * $size + $rl * 1.25 * 0.85 * $size : 0;
		$imgh = max( 0, $h - $caph );
		$out  = array();
		$a    = $asset( 'signature', $e + array( 'main' => $e['id'] === $ctx['sig'] ) );
		$inv  = 'yes' === $e['invert'] || ( 'auto' === $e['invert'] && $ctx['dark'] );
		if ( $a && $imgh > 1 ) {
			$out = self::image_items( $a, 0, 0, $w, $imgh, 'contain', 0, 0, '', false, $inv );
		} elseif ( ! $a && ! empty( $opt['placeholders'] ) && $imgh > 1 ) {
			$out = self::placeholder( $w, $imgh, 'draw' );
		}
		if ( ! $cap ) {
			return $out;
		}
		$top = $imgh;
		if ( $e['rule'] ) {
			$out[] = array(
				'k'    => 'path',
				'd'    => Path::rect( 0, $top, $w, $capw ),
				'fill' => $e['color'],
			);
		}
		$top += $capw + 0.3 * $size;
		$base = array(
			'k'      => 'text',
			'x'      => 0,
			'w'      => $w,
			'font'   => $e['font'],
			'italic' => false,
			'color'  => $e['color'],
			'align'  => 'center',
			'valign' => 'top',
			'ls'     => 0,
			'dir'    => 'auto',
		);
		if ( '' !== $name ) {
			$out[] = array(
				'y'      => $top,
				'h'      => $nl * 1.25 * $size,
				'text'   => $name,
				'size'   => $size,
				'weight' => 600,
				'lh'     => 1.25,
			) + $base;
			$top  += $nl * 1.25 * $size;
		}
		if ( '' !== $role ) {
			$out[] = array(
				'y'      => $top,
				'h'      => $rl * 1.25 * 0.85 * $size,
				'text'   => $role,
				'size'   => 0.85 * $size,
				'weight' => 400,
				'lh'     => 1.25,
				'alpha'  => 0.72,
			) + $base;
		}
		return $out;
	}

	/** Lines a text takes in a width (wrapped at spaces, like the writers). */
	private static function lines( $text, $font, $bold, $size, $w ) {
		$n = 0;
		foreach ( explode( "\n", $text ) as $para ) {
			$line = '';
			++$n;
			foreach ( explode( ' ', $para ) as $word ) {
				$try = '' === $line ? $word : $line . ' ' . $word;
				if ( '' !== $line && self::measure( $try, $font, $bold, $size ) > $w + 0.01 ) {
					++$n;
					$try = $word;
				}
				$line = $try;
			}
		}
		return max( 1, $n );
	}

	/**
	 * Width of a text in a font (points), shaped like the PDF writer shapes it.
	 *
	 * @param string $text Text.
	 * @param string $font Font key.
	 * @param bool   $bold Bold file.
	 * @param float  $size Size in points.
	 * @return float
	 */
	public static function measure( $text, $font, $bold, $size ) {
		$ttfs = array();
		foreach ( Fonts::chain( $font ) as $k ) {
			$ttfs[] = Ttf::load( Fonts::file( $k, $bold ) );
		}
		$w = 0;
		foreach ( Text::shape( Text::points( $text ), $ttfs ) as $it ) {
			$w += $it['a'];
		}
		return $w * $size / 1000;
	}

	/** Scalloped edge in the 200-unit seal box. */
	private static function scallop( $r, $n, $depth ) {
		$pts = array();
		for ( $i = 0; $i <= $n * 2; $i++ ) {
			$a     = M_PI * $i / $n - M_PI / 2;
			$rr    = $i % 2 ? $r - $depth : $r;
			$pts[] = array( 100 + $rr * cos( $a ), 100 + $rr * sin( $a ) );
		}
		return Path::polygon( $pts );
	}

	/** Seal: the editor's six badge styles (200-unit box, centred square); its text fitted around the top. */
	private static function seal( array $e, $w, $h, array $vars ) {
		$st    = $e['style'];
		$c     = $e['color'];
		$m     = Path::fit( array( 0, 0, 200, 200 ), 0, 0, $w, $h );
		$k     = $m[0];
		$out   = array();
		$tr    = 70;
		$white = '#FFFFFF';
		$ring  = function ( $r, $sw, $col, $extra = array() ) use ( $m, $k ) {
			return array(
				'k'      => 'path',
				'd'      => Path::ellipse( 100, 100, $r, $r )->transform( $m ),
				'stroke' => $col,
				'lw'     => $sw * $k,
			) + $extra;
		};
		$fill  = function ( Path $p, $col, $alpha = 1 ) use ( $m ) {
			return array(
				'k'     => 'path',
				'd'     => $p->transform( $m ),
				'fill'  => $col,
				'alpha' => $alpha,
			);
		};
		if ( 3 === $st ) {
			$out[] = $fill( Path::svg( 'M70 140 52 196l22-10 14 18 16-56z' ), $c, 0.85 );
			$out[] = $fill( Path::svg( 'M130 140l18 56-22-10-14 18-16-56z' ), $c, 0.85 );
		}
		if ( 2 === $st || 3 === $st ) {
			$out[] = $fill( self::scallop( 3 === $st ? 78 : 96, 24, 6 ), $c );
			$out[] = $ring( 3 === $st ? 64 : 80, 2, $white );
			$tr    = 3 === $st ? 0 : 66;
		} elseif ( 4 === $st ) {
			$out[] = $fill( self::scallop( 96, 16, 14 ), $c );
			$out[] = $ring( 72, 2, $white );
			$tr    = 58;
		} elseif ( 5 === $st ) {
			$out[] = $ring(
				94,
				3,
				$c,
				array(
					'dash' => array( 1 * $k, 6 * $k ),
					'cap'  => 1,
				)
			);
			$out[] = $ring( 86, 1.5, $c );
			$out[] = $ring( 54, 1.5, $c );
		} elseif ( 6 === $st ) {
			$out[] = $ring( 94, 6, $c );
			$out[] = $ring( 84, 1.5, $c );
			$out[] = $ring( 52, 1.5, $c );
		} else {
			$out[] = $ring( 95, 3, $c );
			$out[] = $ring( 87, 1, $c );
			$out[] = $ring( 54, 1, $c );
		}
		$light = in_array( $st, array( 2, 3, 4 ), true );
		$tc    = $light ? $white : $c;
		$star  = Path::svg( self::STAR );
		if ( 3 === $st ) {
			$star = $star->transform( array( 1.25, 0, 0, 1.25, -25, -25 ) );
		}
		$out[] = $fill( $star, $tc );
		$text  = trim( self::fill( $e['text'], $vars ) );
		if ( '' !== $text && $tr ) {
			$ar = self::arabic( $text );
			if ( ! $ar ) {
				$text = mb_strtoupper( $text, 'UTF-8' );
			}
			$size = 15;
			$ls   = $ar ? 0 : 2;
			$len  = self::measure( $text, $e['font'], true, $size ) + ( $ar ? 0 : mb_strlen( $text ) * $ls );
			$room = 2 * M_PI * $tr * 0.92;
			if ( $len > $room ) {
				$f     = $room / $len;
				$size *= $f;
				$ls   *= $f;
			}
			$out[] = array(
				'k'     => 'arctext',
				'cx'    => $m[0] * 100 + $m[4],
				'cy'    => $m[3] * 100 + $m[5],
				'r'     => $tr * $k,
				'text'  => $text,
				'font'  => $e['font'],
				'size'  => $size * $k,
				'ls'    => $ls * $k,
				'color' => $tc,
			);
		}
		return $out;
	}
}
