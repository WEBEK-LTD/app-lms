<?php
/**
 * Stamps the student's watermark on every page of a PDF.
 *
 * Works by incremental update: the original bytes are kept and new page
 * objects, the watermark images and a new cross-reference section are
 * appended. Text is drawn as transparent images so Arabic names render
 * without embedding fonts.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Protection;

defined( 'ABSPATH' ) || exit;

final class Pdf_Stamper {

	/** @var Pdf_Reader */
	private $r;
	/** @var int Next free object number. */
	private $next;
	/** @var array<int,string> n => serialized object body */
	private $out = array();

	/**
	 * @param string $src  Source PDF path.
	 * @param string $dest Output path.
	 * @param array  $opts {
	 *     @type string $text    Diagonal mark.
	 *     @type string $footer  Footer line ('' = none).
	 *     @type float  $opacity 0..1.
	 *     @type string $color   auto | light | dark.
	 *     @type string $hidden  Trace code for the document info ('' = none).
	 * }
	 * @return true|\WP_Error
	 */
	public static function stamp( $src, $dest, array $opts ) {
		$data = (string) file_get_contents( $src ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		if ( '%PDF' !== substr( ltrim( substr( $data, 0, 1024 ) ), 0, 4 ) ) {
			return new \WP_Error( 'not_pdf', 'Not a PDF' );
		}
		try {
			$s   = new self( $data );
			$pdf = $s->run( $opts );
		} catch ( \Throwable $e ) {
			return new \WP_Error( 'pdf_stamp_failed', $e->getMessage() );
		}
		file_put_contents( $dest, $pdf ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		return true;
	}

	private function __construct( $data ) {
		$this->r    = new Pdf_Reader( $data );
		$this->next = max( (int) $this->r->resolve( $this->r->trailer->get( 'Size' ) ), $this->r->xref ? max( array_keys( $this->r->xref ) ) + 1 : 1 );
	}

	private function run( array $o ) {
		$r = $this->r;
		if ( null !== $r->trailer->get( 'Encrypt' ) ) {
			throw new \RuntimeException( 'Encrypted PDF' );
		}
		$catalog = $r->resolve( $r->trailer->get( 'Root' ) );
		if ( ! $catalog instanceof Pdf_Dict ) {
			throw new \RuntimeException( 'No catalog' );
		}
		$pages = array();
		$this->collect( $catalog->get( 'Pages' ), array(), $pages, 0 );
		if ( ! $pages ) {
			throw new \RuntimeException( 'No pages' );
		}

		$light   = 'light' === ( $o['color'] ?? 'auto' );
		$rgb     = $light ? array( 255, 255, 255 ) : array( 70, 70, 76 );
		$opacity = max( 0.05, min( 0.6, (float) ( $o['opacity'] ?? 0.18 ) ) );
		$scale   = 4; // image pixels per point, for crisp text.

		$mark = $this->image( Text_Renderer::line( (string) $o['text'], 13 * $scale, $rgb, 1 ), $opacity );
		$foot = ! empty( $o['footer'] ) ? $this->image( Text_Renderer::line( (string) $o['footer'], 7.5 * $scale, $rgb, 1 ), min( 0.85, $opacity * 3 ) ) : null;
		$keep = $this->stream( "q\n" );

		foreach ( $pages as $p ) {
			list( $ref, $page, $inh ) = $p;
			$box                      = $this->box( $page->get( 'CropBox' ) ?? ( $inh['CropBox'] ?? null ) ) ?? $this->box( $page->get( 'MediaBox' ) ?? ( $inh['MediaBox'] ?? null ) ) ?? array( 0, 0, 612, 792 );
			$rot                      = ( (int) $r->resolve( $page->get( 'Rotate' ) ?? ( $inh['Rotate'] ?? 0 ) ) % 360 + 360 ) % 360;

			$ops  = "Q\nq\n" . $this->base_matrix( $box, $rot ) . ' cm' . "\n";
			$vw   = in_array( $rot, array( 90, 270 ), true ) ? $box[3] - $box[1] : $box[2] - $box[0];
			$vh   = in_array( $rot, array( 90, 270 ), true ) ? $box[2] - $box[0] : $box[3] - $box[1];
			$ops .= $this->tile_ops( $mark, $vw, $vh, $scale );
			if ( $foot ) {
				$fw    = $foot['w'] / $scale;
				$fh    = $foot['h'] / $scale;
				$fw    = min( $fw, $vw - 24 );
				$ratio = $fw / ( $foot['w'] / $scale );
				$ops  .= sprintf( "q %s 0 0 %s %s %s cm /YlFoot Do Q\n", self::n( $fw ), self::n( $fh * $ratio ), self::n( ( $vw - $fw ) / 2 ), self::n( 10 ) );
			}
			$ops .= "Q\n";
			$wm   = $this->stream( $ops );

			$new      = new Pdf_Dict();
			$new->v   = $page->v;
			$contents = $page->get( 'Contents' );
			$list     = array( new Pdf_Ref( $keep, 0 ) );
			$cv       = $r->resolve( $contents );
			if ( is_array( $cv ) ) {
				foreach ( $cv as $c ) {
					$list[] = $c;
				}
			} elseif ( null !== $contents ) {
				$list[] = $contents;
			}
			$list[]             = new Pdf_Ref( $wm, 0 );
			$new->v['Contents'] = $list;

			$res             = $r->resolve( $page->get( 'Resources' ) ?? ( $inh['Resources'] ?? null ) );
			$res             = $res instanceof Pdf_Dict ? $this->copy( $res ) : new Pdf_Dict();
			$xo              = $r->resolve( $res->get( 'XObject' ) );
			$xo              = $xo instanceof Pdf_Dict ? $this->copy( $xo ) : new Pdf_Dict();
			$xo->v['YlMark'] = new Pdf_Ref( $mark['ref'], 0 );
			if ( $foot ) {
				$xo->v['YlFoot'] = new Pdf_Ref( $foot['ref'], 0 );
			}
			$res->v['XObject']    = $xo;
			$new->v['Resources']  = $res;
			$this->out[ $ref->n ] = Pdf_Reader::write( $new );
		}

		$info_ref = $r->trailer->get( 'Info' );
		if ( ! empty( $o['hidden'] ) ) {
			$info                 = $r->resolve( $info_ref );
			$info                 = $info instanceof Pdf_Dict ? $this->copy( $info ) : new Pdf_Dict();
			$info->v['YallaMark'] = new Pdf_Raw( '(' . preg_replace( '/[^A-Za-z0-9:._ -]/', '', (string) $o['hidden'] ) . ')' );
			$n                    = $this->next++;
			$this->out[ $n ]      = Pdf_Reader::write( $info );
			$info_ref             = new Pdf_Ref( $n, 0 );
		}
		return $this->finish( $info_ref );
	}

	/** Walks the page tree; inherits Resources, MediaBox, CropBox, Rotate. */
	private function collect( $node_ref, array $inh, array &$pages, $depth ) {
		if ( $depth > 64 || ! $node_ref instanceof Pdf_Ref ) {
			return;
		}
		$node = $this->r->resolve( $node_ref );
		if ( ! $node instanceof Pdf_Dict ) {
			return;
		}
		foreach ( array( 'Resources', 'MediaBox', 'CropBox', 'Rotate' ) as $k ) {
			if ( null !== $node->get( $k ) ) {
				$inh[ $k ] = $node->get( $k );
			}
		}
		$type = $node->get( 'Type' );
		$kids = $this->r->resolve( $node->get( 'Kids' ) );
		if ( is_array( $kids ) && ( ! $type instanceof Pdf_Name || 'Page' !== $type->v ) ) {
			foreach ( $kids as $k ) {
				$this->collect( $k, $inh, $pages, $depth + 1 );
			}
			return;
		}
		$pages[] = array( $node_ref, $node, $inh );
	}

	private function box( $v ) {
		$v = $this->r->resolve( $v );
		if ( ! is_array( $v ) || count( $v ) < 4 ) {
			return null;
		}
		$v = array_map(
			function ( $x ) {
				return (float) $this->r->resolve( $x );
			},
			array_slice( $v, 0, 4 )
		);
		return array( min( $v[0], $v[2] ), min( $v[1], $v[3] ), max( $v[0], $v[2] ), max( $v[1], $v[3] ) );
	}

	/** Maps the visible (rotated) page onto user space. */
	private function base_matrix( array $b, $rot ) {
		$w = $b[2] - $b[0];
		$h = $b[3] - $b[1];
		switch ( $rot ) {
			case 90:
				$m = array( 0, 1, -1, 0, $b[0] + $w, $b[1] );
				break;
			case 180:
				$m = array( -1, 0, 0, -1, $b[0] + $w, $b[1] + $h );
				break;
			case 270:
				$m = array( 0, -1, 1, 0, $b[0], $b[1] + $h );
				break;
			default:
				$m = array( 1, 0, 0, 1, $b[0], $b[1] );
		}
		return implode( ' ', array_map( array( __CLASS__, 'n' ), $m ) );
	}

	/** Diagonal rows of the mark across the page, laid out in rotated space. */
	private function tile_ops( array $img, $vw, $vh, $scale ) {
		$w   = $img['w'] / $scale;
		$h   = $img['h'] / $scale;
		$a   = deg2rad( 28 );
		$cos = cos( $a );
		$sin = sin( $a );
		$gx  = $w + 60;
		$gy  = 96;
		// Page corners in rotated coordinates.
		$us = array();
		$vs = array();
		foreach ( array( array( 0, 0 ), array( $vw, 0 ), array( 0, $vh ), array( $vw, $vh ) ) as $c ) {
			$us[] = $c[0] * $cos + $c[1] * $sin;
			$vs[] = -$c[0] * $sin + $c[1] * $cos;
		}
		$ops = sprintf( "q %s %s %s %s 0 0 cm\n", self::n( $cos ), self::n( $sin ), self::n( -$sin ), self::n( $cos ) );
		$row = 0;
		for ( $v = min( $vs ) - $h; $v < max( $vs ) + $h; $v += $gy ) {
			$shift = ( $row++ % 2 ) * $gx / 2;
			for ( $u = min( $us ) - $w + $shift; $u < max( $us ) + $w; $u += $gx ) {
				$ops .= sprintf( "q %s 0 0 %s %s %s cm /YlMark Do Q\n", self::n( $w ), self::n( $h ), self::n( $u ), self::n( $v ) );
			}
		}
		return $ops . "Q\n";
	}

	/**
	 * Turns a GD image (with alpha) into an image XObject + soft mask.
	 *
	 * @return array{ref:int,w:int,h:int}
	 */
	private function image( $gd, $opacity ) {
		if ( ! $gd ) {
			throw new \RuntimeException( 'Watermark text could not be drawn' );
		}
		$w   = imagesx( $gd );
		$h   = imagesy( $gd );
		$rgb = '';
		$al  = '';
		for ( $y = 0; $y < $h; $y++ ) {
			for ( $x = 0; $x < $w; $x++ ) {
				$c    = imagecolorat( $gd, $x, $y );
				$rgb .= chr( ( $c >> 16 ) & 255 ) . chr( ( $c >> 8 ) & 255 ) . chr( $c & 255 );
				$al  .= chr( (int) round( ( 127 - ( ( $c >> 24 ) & 127 ) ) / 127 * 255 * $opacity ) );
			}
		}
		imagedestroy( $gd );
		$mask               = $this->next++;
		$this->out[ $mask ] = $this->stream_body( "<</Type/XObject/Subtype/Image/Width $w/Height $h/ColorSpace/DeviceGray/BitsPerComponent 8/Filter/FlateDecode", gzcompress( $al, 6 ) );
		$img                = $this->next++;
		$this->out[ $img ]  = $this->stream_body( "<</Type/XObject/Subtype/Image/Width $w/Height $h/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/FlateDecode/SMask $mask 0 R", gzcompress( $rgb, 6 ) );
		return array(
			'ref' => $img,
			'w'   => $w,
			'h'   => $h,
		);
	}

	private function stream( $content ) {
		$n               = $this->next++;
		$z               = gzcompress( $content, 6 );
		$this->out[ $n ] = $this->stream_body( '<</Filter/FlateDecode', $z );
		return $n;
	}

	private function stream_body( $dict_open, $bytes ) {
		return $dict_open . '/Length ' . strlen( $bytes ) . ">>\nstream\n" . $bytes . "\nendstream";
	}

	private function copy( Pdf_Dict $d ) {
		$c    = new Pdf_Dict();
		$c->v = $d->v;
		return $c;
	}

	/** Appends the new objects and a cross-reference section. */
	private function finish( $info_ref ) {
		$r    = $this->r;
		$body = $r->data;
		if ( "\n" !== substr( $body, -1 ) ) {
			$body .= "\n";
		}
		ksort( $this->out );
		$offsets = array();
		foreach ( $this->out as $n => $obj ) {
			$offsets[ $n ] = strlen( $body );
			$body         .= $n . " 0 obj\n" . $obj . "\nendobj\n";
		}
		$size = max( $this->next, max( array_keys( $this->out ) ) + 1 );
		$root = Pdf_Reader::write( $r->trailer->get( 'Root' ) );
		$id   = $r->trailer->get( 'ID' );
		$tail = '/Size ' . $size . ' /Root ' . $root . ' /Prev ' . $r->startxref;
		if ( $info_ref ) {
			$tail .= ' /Info ' . Pdf_Reader::write( $info_ref );
		}
		if ( $id ) {
			$tail .= ' /ID ' . Pdf_Reader::write( $id );
		}

		$xref_at = strlen( $body );
		if ( $r->xref_is_stream ) {
			// Uncompressed cross-reference stream, W [1 4 2].
			$xn             = $size;
			$offsets[ $xn ] = $xref_at;
			$index          = array();
			$rows           = '';
			foreach ( $offsets as $n => $off ) {
				$index[] = $n . ' 1';
				$rows   .= chr( 1 ) . pack( 'N', $off ) . pack( 'n', 0 );
			}
			$tail  = str_replace( '/Size ' . $size, '/Size ' . ( $size + 1 ), $tail );
			$body .= $xn . " 0 obj\n<</Type/XRef " . $tail . ' /W [1 4 2] /Index [' . implode( ' ', $index ) . '] /Length ' . strlen( $rows ) . ">>\nstream\n" . $rows . "\nendstream\nendobj\n";
		} else {
			$body .= "xref\n";
			foreach ( $offsets as $n => $off ) {
				$body .= $n . " 1\n" . sprintf( '%010d 00000 n', $off ) . " \n";
			}
			$body .= 'trailer' . "\n<<" . $tail . ">>\n";
		}
		$body .= "startxref\n" . $xref_at . "\n%%EOF\n";
		return $body;
	}

	private static function n( $v ) {
		$s = rtrim( rtrim( number_format( (float) $v, 3, '.', '' ), '0' ), '.' );
		return '' === $s || '-0' === $s ? '0' : $s;
	}
}
