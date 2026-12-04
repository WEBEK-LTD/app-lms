<?php
/**
 * Draws a laid-out certificate (Render\Layout::build) into a PDF with the
 * same geometry as the HTML render: text lines wrapped, aligned and placed
 * on the baseline the way a browser places them (the font's line metrics,
 * half-leading), shapes and icons as vector paths, pictures with their
 * clips, element rotation and opacity.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner\Pdf;

use Yalla\CertDesigner\Fonts\Fonts;
use Yalla\CertDesigner\Render\Path;
use Yalla\CertDesigner\Render\Svg;

defined( 'ABSPATH' ) || exit;

final class Writer {

	/** Slant of a synthetic italic (as browsers draw it). */
	const SKEW = 0.25;

	/** @var Pdf */
	private $pdf;

	/**
	 * The PDF of a layout.
	 *
	 * @param array  $l     Layout::build() result.
	 * @param string $title Document title.
	 * @return string PDF bytes.
	 */
	public static function render( array $l, $title = '' ) {
		$me      = new self();
		$me->pdf = new Pdf( $l['w'], $l['h'] );
		$me->pdf->set_title( $title );
		$me->pdf->add_page();
		$me->items( $l['bg'] );
		foreach ( $l['els'] as $g ) {
			$group = $g['opacity'] < 1;
			if ( $group ) {
				$me->pdf->begin_group();
			}
			$me->pdf->save();
			if ( $g['rot'] ) {
				$me->pdf->transform( Pdf::rotation( $g['rot'], $g['x'] + $g['w'] / 2, $g['y'] + $g['h'] / 2 ) );
			}
			$me->pdf->transform( array( 1, 0, 0, 1, $g['x'], $g['y'] ) );
			$me->items( $g['items'] );
			$me->pdf->restore();
			if ( $group ) {
				$me->pdf->end_group( $g['opacity'] );
			}
		}
		return $me->pdf->output();
	}

	private function items( array $items ) {
		foreach ( $items as $it ) {
			switch ( $it['k'] ) {
				case 'path':
					$this->path( $it );
					break;
				case 'image':
					$this->image( $it );
					break;
				case 'text':
					$this->text( $it );
					break;
				case 'arctext':
					$this->arctext( $it );
					break;
			}
		}
	}

	private function path( array $it ) {
		$p = isset( $it['src'] ) ? Path::svg( $it['src'] )->transform( $it['m'] ) : $it['d'];
		$this->pdf->path(
			$p->pdf(),
			array(
				'fill'    => $it['fill'] ?? '',
				'stroke'  => $it['stroke'] ?? '',
				'lw'      => $it['lw'] ?? 1,
				'dash'    => $it['dash'] ?? array(),
				'cap'     => $it['cap'] ?? 0,
				'evenodd' => ! empty( $it['evenodd'] ),
				'alpha'   => $it['alpha'] ?? 1,
			)
		);
	}

	private function image( array $it ) {
		$file = (string) ( $it['file'] ?? '' );
		if ( '' === $file || ! is_readable( $file ) || $it['w'] <= 0 || $it['h'] <= 0 ) {
			return;
		}
		$this->pdf->save();
		$this->pdf->clip( Path::rect( $it['x'], $it['y'], $it['w'], $it['h'], $it['r'] )->pdf() );
		if ( preg_match( '/\.svg$/i', $file ) ) {
			$this->svg_image( $file, $it );
		} else {
			$this->pdf->image( $file, $it['x'], $it['y'], $it['w'], $it['h'], $it['fit'], ! empty( $it['gray'] ), ! empty( $it['invert'] ) );
		}
		$this->pdf->restore();
	}

	/** A simple SVG picture drawn as paths. */
	private function svg_image( $file, array $it ) {
		$svg = Svg::read( (string) file_get_contents( $file ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- a local media file.
		if ( ! $svg ) {
			return;
		}
		$vb = $svg['vb'];
		$s  = 'cover' === $it['fit'] ? max( $it['w'] / $vb[2], $it['h'] / $vb[3] ) : min( $it['w'] / $vb[2], $it['h'] / $vb[3] );
		$m  = array( $s, 0, 0, $s, $it['x'] + ( $it['w'] - $vb[2] * $s ) / 2 - $vb[0] * $s, $it['y'] + ( $it['h'] - $vb[3] * $s ) / 2 - $vb[1] * $s );
		foreach ( $svg['shapes'] as $sh ) {
			$fill   = $sh['fill'];
			$stroke = $sh['stroke'];
			if ( ! empty( $it['invert'] ) || ! empty( $it['gray'] ) ) {
				$fill   = self::tone( $fill, ! empty( $it['gray'] ), ! empty( $it['invert'] ) );
				$stroke = self::tone( $stroke, ! empty( $it['gray'] ), ! empty( $it['invert'] ) );
			}
			$this->pdf->path(
				$sh['d']->transform( $m )->pdf(),
				array(
					'fill'    => $fill,
					'stroke'  => $stroke,
					'lw'      => $sh['lw'] * $s,
					'alpha'   => $sh['alpha'],
					'evenodd' => $sh['evenodd'],
					'join'    => 0,
				)
			);
		}
	}

	private static function tone( $hex, $gray, $invert ) {
		if ( '' === $hex ) {
			return '';
		}
		$r = hexdec( substr( $hex, 1, 2 ) );
		$g = hexdec( substr( $hex, 3, 2 ) );
		$b = hexdec( substr( $hex, 5, 2 ) );
		if ( $gray ) {
			$r = (int) round( 0.2126 * $r + 0.7152 * $g + 0.0722 * $b );
			$g = $r;
			$b = $r;
		}
		if ( $invert ) {
			$r = 255 - $r;
			$g = 255 - $g;
			$b = 255 - $b;
		}
		return sprintf( '#%02X%02X%02X', $r, $g, $b );
	}

	/* ------------------------------------------------------------------ text */

	/** Font files and fonts of a key's chain. */
	private function chain( $font, $bold ) {
		$files = array();
		$ttfs  = array();
		foreach ( Fonts::chain( $font ) as $k ) {
			$f       = Fonts::file( $k, $bold );
			$files[] = $f;
			$ttfs[]  = $this->pdf->ttf( $f );
		}
		return array( $files, $ttfs );
	}

	/** Advance of an item with letter spacing, in points. */
	private static function adv( array $it, $size, $ls ) {
		return $it['m'] ? 0 : $it['a'] * $size / 1000 + $ls;
	}

	/** Width of items (trailing spaces left out). */
	private static function width( array $items, $size, $ls ) {
		while ( $items && 0x20 === end( $items )['c'] ) {
			array_pop( $items );
		}
		$w = 0;
		foreach ( $items as $it ) {
			$w += self::adv( $it, $size, $ls );
		}
		return $w;
	}

	/**
	 * Lines of one paragraph wrapped to a width: breaks after spaces and after
	 * a hyphen between letters; a word longer than the line breaks anywhere.
	 *
	 * @return array[] Lines of items (logical order).
	 */
	private static function wrap( array $items, $max, $size, $ls ) {
		$words = array();
		$cur   = array();
		$n     = count( $items );
		foreach ( $items as $i => $it ) {
			$cur[] = $it;
			$next  = $items[ $i + 1 ] ?? null;
			$brk   = 0x20 === $it['c'] && ( ! $next || 0x20 !== $next['c'] );
			if ( 0x2D === $it['c'] && $i > 0 && $next && ctype_alpha( chr( min( 127, $items[ $i - 1 ]['c'] ) ) ) && 0x20 !== $next['c'] && ! ( $next['c'] >= 0x30 && $next['c'] <= 0x39 ) ) {
				$brk = true;
			}
			if ( $brk || $i === $n - 1 ) {
				$words[] = $cur;
				$cur     = array();
			}
		}
		$lines = array();
		$line  = array();
		foreach ( $words as $w ) {
			$try = array_merge( $line, $w );
			if ( $line && self::width( $try, $size, $ls ) > $max + 0.01 ) {
				$lines[] = $line;
				$line    = array();
				$try     = $w;
			}
			while ( count( $try ) > 1 && self::width( $try, $size, $ls ) > $max + 0.01 ) { // phpcs:ignore Squiz.PHP.DisallowSizeFunctionsInLoops.Found -- the loop shortens $try.
				$cut = array();
				foreach ( $try as $it ) {
					if ( $cut && ! $it['m'] && self::width( array_merge( $cut, array( $it ) ), $size, $ls ) > $max + 0.01 ) {
						break;
					}
					$cut[] = $it;
				}
				$lines[] = $cut;
				$try     = array_slice( $try, count( $cut ) );
			}
			$line = $try;
		}
		$lines[] = $line;
		return $lines;
	}

	private function text( array $it ) {
		$bold                 = Fonts::is_bold( $it['weight'] );
		list( $files, $ttfs ) = $this->chain( $it['font'], $bold );
		$size                 = (float) $it['size'];
		$ls                   = (float) ( $it['ls'] ?? 0 ) * $size;
		$text                 = str_replace( array( "\t", "\u{00A0}" ), ' ', (string) $it['text'] );
		$rtl                  = 'rtl' === $it['dir'] ? true : ( 'ltr' === $it['dir'] ? false : Text::rtl( $text ) );
		$lines                = array();
		foreach ( explode( "\n", $text ) as $para ) {
			$items = Text::shape( Text::points( $para ), $ttfs, 0.0 === $ls );
			foreach ( $items ? self::wrap( $items, $it['w'], $size, $ls ) : array( array() ) as $l ) {
				$lines[] = $l;
			}
		}
		$p     = $ttfs[0];
		$asc   = $p->line_ascent / $p->units * $size;
		$desc  = $p->line_descent / $p->units * $size;
		$lh    = $it['lh'] * $size;
		$block = count( $lines ) * $lh;
		$y0    = $it['y'] + ( 'top' === $it['valign'] ? 0 : ( 'bottom' === $it['valign'] ? $it['h'] - $block : ( $it['h'] - $block ) / 2 ) );
		$align = $it['align'];
		if ( 'start' === $align || 'end' === $align ) {
			$align = ( 'start' === $align ) !== $rtl ? 'left' : 'right';
		}
		$alpha = isset( $it['alpha'] ) && $it['alpha'] < 1;
		if ( $alpha ) {
			$this->pdf->save();
			$this->pdf->alpha( $it['alpha'] );
		}
		foreach ( $lines as $i => $line ) {
			while ( $line && 0x20 === end( $line )['c'] ) {
				array_pop( $line );
			}
			if ( ! $line ) {
				continue;
			}
			$vis  = Text::visual( $line, $rtl, $ttfs );
			$w    = self::width( $vis, $size, $ls );
			$x    = $it['x'] + ( 'right' === $align ? $it['w'] - $w : ( 'center' === $align ? ( $it['w'] - $w ) / 2 : 0 ) );
			$base = $y0 + $i * $lh + ( $lh - ( $asc + $desc ) ) / 2 + $asc;
			$this->line( $vis, $x, $base, $size, $ls, $files, $ttfs, $it['color'], $it['italic'] ? self::SKEW : 0 );
		}
		if ( $alpha ) {
			$this->pdf->restore();
		}
	}

	/** Places a visual line's glyphs (marks over their letters) and draws them per font. */
	private function line( array $vis, $x, $base, $size, $ls, array $files, array $ttfs, $color, $skew ) {
		$pen  = $x;
		$runs = array();
		$prev = null;
		foreach ( $vis as $v ) {
			if ( ! empty( $v['p'] ) ) {
				$g    = array(
					'g' => $v['g'],
					'x' => $pen + $v['dx'] * $size / 1000 + ( $skew ? $skew * $v['dy'] * $size / 1000 : 0 ),
					'y' => $base - $v['dy'] * $size / 1000,
					'u' => $v['u'],
				);
				$pen += self::adv( $v, $size, $ls );
				if ( $runs && end( $runs )['f'] === $v['f'] ) {
					$runs[ count( $runs ) - 1 ]['g'][] = $g;
				} else {
					$runs[] = array(
						'f' => $v['f'],
						'g' => array( $g ),
					);
				}
				continue;
			}
			if ( $v['m'] && $prev ) {
				$bb = $ttfs[ $prev['f'] ]->gbox( $prev['g'] );
				$mb = $ttfs[ $v['f'] ]->gbox( $v['g'] );
				$gx = $prev['x'] + ( ( $bb[0] + $bb[2] ) / 2 - ( $mb[0] + $mb[2] ) / 2 ) * $size / 1000;
			} else {
				$gx  = $pen;
				$pen = $pen + self::adv( $v, $size, $ls );
			}
			$g = array(
				'g' => $v['g'],
				'x' => $gx,
				'u' => $v['u'],
			);
			if ( ! $v['m'] ) {
				$prev = $v + array( 'x' => $gx );
			}
			if ( $runs && end( $runs )['f'] === $v['f'] ) {
				$runs[ count( $runs ) - 1 ]['g'][] = $g;
			} else {
				$runs[] = array(
					'f' => $v['f'],
					'g' => array( $g ),
				);
			}
		}
		foreach ( $runs as $r ) {
			$this->pdf->glyphs( $files[ $r['f'] ], $size, $color, $base, $r['g'], $skew );
		}
	}

	/** Text around a circle, centred at the top, clockwise (like an SVG textPath). */
	private function arctext( array $it ) {
		list( $files, $ttfs ) = $this->chain( $it['font'], true );
		$size                 = (float) $it['size'];
		$ls                   = (float) $it['ls'];
		$vis                  = Text::visual( Text::shape( Text::points( $it['text'] ), $ttfs, 0.0 === $ls ), null, $ttfs );
		$len                  = 0;
		foreach ( $vis as $v ) {
			$len += self::adv( $v, $size, $ls );
		}
		// The letters' middle (half the x-height above the baseline) sits on the circle, as in the editor.
		$p0  = $ttfs[0];
		$r   = (float) $it['r'] - ( $p0->xheight > 0 ? $p0->xheight : $p0->units / 2 ) / $p0->units * $size / 2;
		$pos = -$len / 2;
		$th  = -M_PI / 2;
		foreach ( $vis as $v ) {
			$adv = $v['a'] * $size / 1000;
			if ( ! empty( $v['p'] ) ) {
				$th   = -M_PI / 2 + ( $pos + $adv / 2 ) / $r;
				$pos += self::adv( $v, $size, $ls );
			} elseif ( ! $v['m'] ) {
				$th   = -M_PI / 2 + ( $pos + $adv / 2 ) / $r;
				$pos += self::adv( $v, $size, $ls );
			}
			$ux = -sin( $th );
			$uy = cos( $th );
			$ox = cos( $th );
			$oy = sin( $th );
			$px = $it['cx'] + $r * $ox - $adv / 2 * $ux;
			$py = $it['cy'] + $r * $oy - $adv / 2 * $uy;
			if ( ! empty( $v['p'] ) ) {
				// Offsets along the letter's own axes (right, and up = away from the centre).
				$px += ( $v['dx'] * $ux + $v['dy'] * $ox ) * $size / 1000;
				$py += ( $v['dx'] * $uy + $v['dy'] * $oy ) * $size / 1000;
			}
			$this->pdf->glyph_at( $files[ $v['f'] ], $size, $it['color'], $v['g'], $v['u'], array( $ux, $uy, $ox, $oy, $px, $py ) );
		}
	}
}
