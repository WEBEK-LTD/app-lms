<?php
/**
 * Draws a laid-out certificate (Layout::build) as HTML: one box with the
 * page's proportions, vector items as inline SVG in page points, texts as
 * absolutely placed blocks whose size is a share of the box width (cqw), and
 * pictures as images. Every text and attribute is escaped.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner\Render;

use Yalla\CertDesigner\Fonts\Fonts;

defined( 'ABSPATH' ) || exit;

final class Html {

	/** @var int Ids for SVG paths on one page. */
	private static $uid = 0;

	/** @var float Page width in points (for cqw sizes). */
	private $pw = 1;

	/**
	 * The certificate markup.
	 *
	 * @param array $l   Layout::build() result.
	 * @param array $opt id (element id attribute), label (aria-label), class (extra classes), size (data-size).
	 * @return string
	 */
	public static function render( array $l, array $opt = array() ) {
		$me     = new self();
		$me->pw = $l['w'];
		$out    = '<div class="ycd-cert' . ( ! empty( $opt['class'] ) ? ' ' . esc_attr( $opt['class'] ) : '' ) . '"'
			. ( ! empty( $opt['id'] ) ? ' id="' . esc_attr( $opt['id'] ) . '"' : '' )
			. ( ! empty( $opt['size'] ) ? ' data-size="' . esc_attr( $opt['size'] ) . '"' : '' )
			. ' role="img" aria-label="' . esc_attr( (string) ( $opt['label'] ?? '' ) ) . '"'
			. ' style="aspect-ratio:' . esc_attr( self::n( $l['w'] ) . '/' . self::n( $l['h'] ) ) . '"><div class="ycd-in">';
		$out   .= $me->layer( $l['bg'], $l['w'], $l['h'] );
		foreach ( $l['els'] as $g ) {
			$st = 'left:' . self::pc( $g['x'], $l['w'] ) . ';top:' . self::pc( $g['y'], $l['h'] ) . ';width:' . self::pc( $g['w'], $l['w'] ) . ';height:' . self::pc( $g['h'], $l['h'] );
			if ( $g['rot'] ) {
				$st .= ';transform:rotate(' . self::n( $g['rot'] ) . 'deg)';
			}
			if ( $g['opacity'] < 1 ) {
				$st .= ';opacity:' . self::n( $g['opacity'] );
			}
			$out .= '<div class="ycd-g ycd-' . esc_attr( $g['type'] ) . '" data-id="' . esc_attr( $g['id'] ) . '" style="' . esc_attr( $st ) . '">' . $me->layer( $g['items'], $g['w'], $g['h'] ) . '</div>';
		}
		return $out . '</div></div>';
	}

	public static function n( $v ) {
		$s = rtrim( rtrim( sprintf( '%.3F', $v ), '0' ), '.' );
		return '-0' === $s ? '0' : $s;
	}

	private static function pc( $v, $of ) {
		return self::n( $of ? $v / $of * 100 : 0 ) . '%';
	}

	/** Points to a share of the certificate's width (cqw). */
	private function cq( $pt ) {
		return self::n( $pt / $this->pw * 100 ) . 'cqw';
	}

	/** Items of one box: vector items share an SVG until a text or picture comes. */
	private function layer( array $items, $w, $h ) {
		$out = '';
		$svg = '';
		$vb  = self::n( $w ) . ' ' . self::n( $h );
		foreach ( $items as $it ) {
			if ( 'path' === $it['k'] || 'arctext' === $it['k'] ) {
				$svg .= 'path' === $it['k'] ? self::path( $it ) : $this->arctext( $it );
				continue;
			}
			if ( '' !== $svg ) {
				$out .= self::svg( $vb, $svg );
				$svg  = '';
			}
			$out .= 'text' === $it['k'] ? $this->text( $it, $w, $h ) : $this->image( $it, $w, $h );
		}
		if ( '' !== $svg ) {
			$out .= self::svg( $vb, $svg );
		}
		return $out;
	}

	private static function svg( $vb, $inner ) {
		return '<svg class="ycd-s" viewBox="0 0 ' . esc_attr( $vb ) . '" preserveAspectRatio="none" aria-hidden="true" focusable="false">' . $inner . '</svg>';
	}

	private static function path( array $it ) {
		$a = '';
		if ( isset( $it['src'] ) ) {
			$a .= ' transform="matrix(' . esc_attr( implode( ' ', array_map( array( __CLASS__, 'n' ), $it['m'] ) ) ) . ')" d="' . esc_attr( $it['src'] ) . '"';
		} else {
			$a .= ' d="' . esc_attr( $it['d']->d() ) . '"';
		}
		$fill   = (string) ( $it['fill'] ?? '' );
		$stroke = (string) ( $it['stroke'] ?? '' );
		$a     .= ' fill="' . esc_attr( '' !== $fill ? $fill : 'none' ) . '"';
		if ( ! empty( $it['evenodd'] ) ) {
			$a .= ' fill-rule="evenodd"';
		}
		if ( '' !== $stroke && ! empty( $it['lw'] ) ) {
			$a  .= ' stroke="' . esc_attr( $stroke ) . '" stroke-width="' . self::n( $it['lw'] ) . '" stroke-miterlimit="10"';
			$cap = (int) ( $it['cap'] ?? 0 );
			if ( $cap ) {
				$a .= ' stroke-linecap="' . ( 1 === $cap ? 'round' : 'square' ) . '"';
			}
			if ( ! empty( $it['dash'] ) ) {
				$a .= ' stroke-dasharray="' . esc_attr( implode( ' ', array_map( array( __CLASS__, 'n' ), $it['dash'] ) ) ) . '"';
			}
		}
		if ( isset( $it['alpha'] ) && $it['alpha'] < 1 ) {
			$a .= ' opacity="' . self::n( $it['alpha'] ) . '"';
		}
		return '<path' . $a . '/>';
	}

	/** Text around a circle, centred at the top, clockwise. */
	private function arctext( array $it ) {
		$id = 'ycd-arc-' . ( ++self::$uid ) . '-' . substr( md5( $it['text'] . $it['cx'] . $it['r'] ), 0, 6 );
		$cx = self::n( $it['cx'] );
		$r  = self::n( $it['r'] );
		$d  = 'M' . $cx . ' ' . self::n( $it['cy'] + $it['r'] ) . 'A' . $r . ' ' . $r . ' 0 1 1 ' . $cx . ' ' . self::n( $it['cy'] - $it['r'] ) . 'A' . $r . ' ' . $r . ' 0 1 1 ' . $cx . ' ' . self::n( $it['cy'] + $it['r'] );
		$st = 'font-family:' . Fonts::stack( $it['font'] ) . ';font-size:' . self::n( $it['size'] ) . 'px;font-weight:700;letter-spacing:' . self::n( $it['ls'] ) . 'px';
		return '<path id="' . esc_attr( $id ) . '" d="' . esc_attr( $d ) . '" fill="none"/><text class="ycd-arc" fill="' . esc_attr( $it['color'] ) . '" text-anchor="middle" dominant-baseline="middle" style="' . esc_attr( $st ) . '"><textPath href="#' . esc_attr( $id ) . '" startOffset="50%">' . esc_html( $it['text'] ) . '</textPath></text>';
	}

	private function text( array $it, $w, $h ) {
		$box = 'left:' . self::pc( $it['x'], $w ) . ';top:' . self::pc( $it['y'], $h ) . ';width:' . self::pc( $it['w'], $w ) . ';height:' . self::pc( $it['h'], $h )
			. ';justify-content:' . ( 'top' === $it['valign'] ? 'flex-start' : ( 'bottom' === $it['valign'] ? 'flex-end' : 'center' ) );
		$st  = 'font-family:' . Fonts::stack( $it['font'] ) . ';font-size:' . $this->cq( $it['size'] ) . ';font-weight:' . (int) $it['weight']
			. ';line-height:' . self::n( $it['lh'] ) . ';color:' . $it['color'] . ';text-align:' . $it['align'];
		if ( $it['italic'] ) {
			$st .= ';font-style:italic';
		}
		if ( ! empty( $it['ls'] ) ) {
			$st .= ';letter-spacing:' . self::n( $it['ls'] ) . 'em';
		}
		if ( isset( $it['alpha'] ) && $it['alpha'] < 1 ) {
			$st .= ';opacity:' . self::n( $it['alpha'] );
		}
		$dir = in_array( $it['dir'], array( 'rtl', 'ltr' ), true ) ? $it['dir'] : 'auto';
		return '<div class="ycd-t" style="' . esc_attr( $box ) . '"><div class="ycd-tx" dir="' . esc_attr( $dir ) . '" style="' . esc_attr( $st ) . '">' . esc_html( $it['text'] ) . '</div></div>';
	}

	private function image( array $it, $w, $h ) {
		$src = (string) ( $it['url'] ?? '' );
		if ( '' === $src ) {
			return '';
		}
		$box = 'left:' . self::pc( $it['x'], $w ) . ';top:' . self::pc( $it['y'], $h ) . ';width:' . self::pc( $it['w'], $w ) . ';height:' . self::pc( $it['h'], $h );
		if ( $it['r'] > 0 ) {
			$box .= ';border-radius:' . $this->cq( $it['r'] );
		}
		$st = 'object-fit:' . ( 'cover' === $it['fit'] ? 'cover' : ( 'fill' === $it['fit'] ? 'fill' : 'contain' ) );
		$f  = array();
		if ( ! empty( $it['gray'] ) ) {
			$f[] = 'grayscale(1)';
		}
		if ( ! empty( $it['invert'] ) ) {
			$f[] = 'invert(1)';
		}
		if ( $f ) {
			$st .= ';filter:' . implode( ' ', $f );
		}
		return '<div class="ycd-i" style="' . esc_attr( $box ) . '"><img src="' . esc_url( $src ) . '" alt="" decoding="async" style="' . esc_attr( $st ) . '"></div>';
	}

	/** Base CSS of a rendered certificate. */
	public static function css() {
		return '.ycd-cert{position:relative;width:100%;overflow:hidden;direction:ltr;text-align:left;-webkit-print-color-adjust:exact;print-color-adjust:exact;line-height:normal;letter-spacing:normal;word-spacing:normal}'
			. '.ycd-cert .ycd-in{position:absolute;inset:0;container-type:inline-size;overflow:hidden}'
			. '.ycd-cert .ycd-g,.ycd-cert .ycd-t,.ycd-cert .ycd-i{position:absolute;box-sizing:border-box;margin:0;padding:0}'
			. '.ycd-cert .ycd-s{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;display:block;max-width:none}'
			. '.ycd-cert .ycd-t{display:flex;flex-direction:column}'
			. '.ycd-cert .ycd-tx{display:block;width:100%;margin:0;padding:0;white-space:pre-wrap;overflow-wrap:anywhere;word-break:normal;font-kerning:normal;font-variant-ligatures:normal;font-feature-settings:normal;text-rendering:geometricPrecision;text-transform:none;text-indent:0;font-synthesis:weight style}'
			. '.ycd-cert .ycd-arc{font-kerning:normal;font-variant-ligatures:normal;text-rendering:geometricPrecision}'
			. '.ycd-cert .ycd-i{overflow:hidden}'
			. '.ycd-cert .ycd-i img{display:block;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;border-radius:0;box-shadow:none}';
	}
}
