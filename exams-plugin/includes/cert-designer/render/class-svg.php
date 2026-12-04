<?php
/**
 * A small reader of simple SVG pictures (logos, signatures) for the PDF:
 * paths, rectangles, circles, ellipses, polygons and lines with fill,
 * stroke and opacity, inside groups with transforms. Anything else is
 * skipped. External references are never loaded.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner\Render;

defined( 'ABSPATH' ) || exit;

final class Svg {

	/**
	 * Shapes of an SVG file.
	 *
	 * @param string $xml SVG markup.
	 * @return array{vb:float[],shapes:array[]}|null
	 */
	public static function read( $xml ) {
		if ( '' === trim( (string) $xml ) || strlen( $xml ) > 2 * 1024 * 1024 || ! class_exists( 'DOMDocument' ) || false !== stripos( $xml, '<!ENTITY' ) ) {
			return null;
		}
		$doc  = new \DOMDocument();
		$prev = libxml_use_internal_errors( true );
		$ok   = $doc->loadXML( $xml, LIBXML_NONET | LIBXML_COMPACT );
		libxml_use_internal_errors( $prev );
		if ( ! $ok || ! $doc->documentElement || 'svg' !== strtolower( $doc->documentElement->localName ) ) { // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase -- DOM API.
			return null;
		}
		$root = $doc->documentElement; // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase -- DOM API.
		$vb   = preg_split( '/[\s,]+/', trim( (string) $root->getAttribute( 'viewBox' ) ) );
		if ( 4 !== count( $vb ) ) {
			$vb = array( 0, 0, (float) $root->getAttribute( 'width' ), (float) $root->getAttribute( 'height' ) );
		}
		$vb = array_map( 'floatval', $vb );
		if ( $vb[2] <= 0 || $vb[3] <= 0 ) {
			return null;
		}
		$shapes = array();
		self::walk(
			$root,
			array( 1, 0, 0, 1, 0, 0 ),
			array(
				'fill'   => '#000000',
				'stroke' => '',
				'lw'     => 1,
				'alpha'  => 1,
			),
			$shapes
		);
		return array(
			'vb'     => $vb,
			'shapes' => $shapes,
		);
	}

	private static function walk( \DOMElement $el, array $m, array $style, array &$out ) {
		foreach ( $el->childNodes as $c ) { // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase -- DOM API.
			if ( ! $c instanceof \DOMElement || count( $out ) > 2000 ) {
				continue;
			}
			$tag = strtolower( $c->localName ); // phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase -- DOM API.
			if ( in_array( $tag, array( 'defs', 'clippath', 'mask', 'pattern', 'symbol', 'style', 'script', 'title', 'desc', 'metadata', 'lineargradient', 'radialgradient', 'text', 'image', 'use', 'foreignobject' ), true ) ) {
				continue;
			}
			$st = self::style( $c, $style );
			$cm = self::mul( $m, self::transform( (string) $c->getAttribute( 'transform' ) ) );
			if ( 'g' === $tag || 'a' === $tag || 'svg' === $tag ) {
				self::walk( $c, $cm, $st, $out );
				continue;
			}
			$n = function ( $k ) use ( $c ) {
				return (float) $c->getAttribute( $k );
			};
			$p = null;
			switch ( $tag ) {
				case 'path':
					$p = Path::svg( (string) $c->getAttribute( 'd' ) );
					break;
				case 'rect':
					$rx = $c->hasAttribute( 'rx' ) ? $n( 'rx' ) : $n( 'ry' );
					$p  = Path::rect( $n( 'x' ), $n( 'y' ), $n( 'width' ), $n( 'height' ), $rx );
					break;
				case 'circle':
					$p = Path::ellipse( $n( 'cx' ), $n( 'cy' ), $n( 'r' ), $n( 'r' ) );
					break;
				case 'ellipse':
					$p = Path::ellipse( $n( 'cx' ), $n( 'cy' ), $n( 'rx' ), $n( 'ry' ) );
					break;
				case 'line':
					$p = Path::polyline( array( array( $n( 'x1' ), $n( 'y1' ) ), array( $n( 'x2' ), $n( 'y2' ) ) ) );
					break;
				case 'polygon':
				case 'polyline':
					$v   = array_map( 'floatval', preg_split( '/[\s,]+/', trim( (string) $c->getAttribute( 'points' ) ) ) );
					$pts = array();
					for ( $i = 0, $n = count( $v ); $i + 1 < $n; $i += 2 ) {
						$pts[] = array( $v[ $i ], $v[ $i + 1 ] );
					}
					$p = 'polygon' === $tag ? Path::polygon( $pts ) : Path::polyline( $pts );
					break;
			}
			if ( $p && ! $p->is_empty() ) {
				$scale = sqrt( abs( $cm[0] * $cm[3] - $cm[1] * $cm[2] ) );
				$out[] = array(
					'd'       => $p->transform( $cm ),
					'fill'    => $st['fill'],
					'stroke'  => $st['stroke'],
					'lw'      => $st['lw'] * $scale,
					'alpha'   => $st['alpha'],
					'evenodd' => ! empty( $st['evenodd'] ),
				);
			}
		}
	}

	/** Inherited fill, stroke, width, opacity and fill rule. */
	private static function style( \DOMElement $c, array $st ) {
		$props = array();
		foreach ( array( 'fill', 'stroke', 'stroke-width', 'opacity', 'fill-opacity', 'fill-rule', 'display' ) as $k ) {
			if ( $c->hasAttribute( $k ) ) {
				$props[ $k ] = trim( (string) $c->getAttribute( $k ) );
			}
		}
		foreach ( explode( ';', (string) $c->getAttribute( 'style' ) ) as $decl ) {
			$kv = explode( ':', $decl, 2 );
			if ( 2 === count( $kv ) ) {
				$props[ strtolower( trim( $kv[0] ) ) ] = trim( $kv[1] );
			}
		}
		if ( isset( $props['fill'] ) ) {
			$st['fill'] = self::color( $props['fill'] );
		}
		if ( isset( $props['stroke'] ) ) {
			$st['stroke'] = self::color( $props['stroke'] );
		}
		if ( isset( $props['stroke-width'] ) ) {
			$st['lw'] = (float) $props['stroke-width'];
		}
		foreach ( array( 'opacity', 'fill-opacity' ) as $k ) {
			if ( isset( $props[ $k ] ) && is_numeric( $props[ $k ] ) ) {
				$st['alpha'] *= max( 0, min( 1, (float) $props[ $k ] ) );
			}
		}
		if ( isset( $props['fill-rule'] ) ) {
			$st['evenodd'] = 'evenodd' === $props['fill-rule'];
		}
		if ( isset( $props['display'] ) && 'none' === $props['display'] ) {
			$st['alpha'] = 0;
		}
		return $st;
	}

	/** A colour as #RRGGBB, or '' (none or not understood). */
	private static function color( $v ) {
		$v     = strtolower( trim( (string) $v ) );
		$named = array(
			'black' => '#000000',
			'white' => '#ffffff',
			'red'   => '#ff0000',
			'green' => '#008000',
			'blue'  => '#0000ff',
			'gray'  => '#808080',
			'grey'  => '#808080',
		);
		if ( isset( $named[ $v ] ) ) {
			return $named[ $v ];
		}
		if ( preg_match( '/^#([0-9a-f])([0-9a-f])([0-9a-f])$/', $v, $m ) ) {
			return '#' . $m[1] . $m[1] . $m[2] . $m[2] . $m[3] . $m[3];
		}
		if ( preg_match( '/^#[0-9a-f]{6}$/', $v ) ) {
			return $v;
		}
		if ( preg_match( '/^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/', $v, $m ) ) {
			return sprintf( '#%02x%02x%02x', min( 255, (int) $m[1] ), min( 255, (int) $m[2] ), min( 255, (int) $m[3] ) );
		}
		return '';
	}

	/** Matrix of a transform attribute. */
	private static function transform( $s ) {
		$m = array( 1, 0, 0, 1, 0, 0 );
		if ( ! preg_match_all( '/(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/i', $s, $all, PREG_SET_ORDER ) ) {
			return $m;
		}
		foreach ( $all as $t ) {
			$v = array_map( 'floatval', preg_split( '/[\s,]+/', trim( $t[2] ) ) );
			switch ( strtolower( $t[1] ) ) {
				case 'matrix':
					$x = 6 === count( $v ) ? $v : $m;
					break;
				case 'translate':
					$x = array( 1, 0, 0, 1, $v[0], $v[1] ?? 0 );
					break;
				case 'scale':
					$x = array( $v[0], 0, 0, $v[1] ?? $v[0], 0, 0 );
					break;
				case 'rotate':
					$a = deg2rad( $v[0] );
					$x = array( cos( $a ), sin( $a ), -sin( $a ), cos( $a ), 0, 0 );
					if ( isset( $v[2] ) ) {
						$x = self::mul( self::mul( array( 1, 0, 0, 1, $v[1], $v[2] ), $x ), array( 1, 0, 0, 1, -$v[1], -$v[2] ) );
					}
					break;
				case 'skewx':
					$x = array( 1, 0, tan( deg2rad( $v[0] ) ), 1, 0, 0 );
					break;
				default:
					$x = array( 1, tan( deg2rad( $v[0] ) ), 0, 1, 0, 0 );
			}
			$m = self::mul( $m, $x );
		}
		return $m;
	}

	/** m1 · m2 (apply m2 first). */
	public static function mul( array $a, array $b ) {
		return array(
			$a[0] * $b[0] + $a[2] * $b[1],
			$a[1] * $b[0] + $a[3] * $b[1],
			$a[0] * $b[2] + $a[2] * $b[3],
			$a[1] * $b[2] + $a[3] * $b[3],
			$a[0] * $b[4] + $a[2] * $b[5] + $a[4],
			$a[1] * $b[4] + $a[3] * $b[5] + $a[5],
		);
	}
}
