<?php
/**
 * Burns the student's watermark into an image (GD) and hides the trace code
 * in the file's metadata.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Protection;

defined( 'ABSPATH' ) || exit;

final class Image_Stamper {

	/**
	 * @param string $src      Source image path.
	 * @param string $dest     Where to write the stamped copy.
	 * @param string $text     Watermark text.
	 * @param float  $opacity  0..1.
	 * @param string $color    auto | light | dark.
	 * @param string $hidden   Trace text for the metadata ('' = none).
	 * @return string|\WP_Error Mime type written.
	 */
	public static function stamp( $src, $dest, $text, $opacity, $color = 'auto', $hidden = '' ) {
		if ( ! function_exists( 'imagecreatefromstring' ) ) {
			return new \WP_Error( 'no_gd', 'GD is not available' );
		}
		$info = @getimagesize( $src ); // phpcs:ignore WordPress.PHP.NoSilencedErrors
		if ( ! $info ) {
			return new \WP_Error( 'not_image', 'Not an image' );
		}
		$mime = $info['mime'];
		if ( 'image/gif' === $mime || $info[0] * $info[1] > 40000000 ) {
			return new \WP_Error( 'skip', 'Animated or very large image' );
		}
		$img = @imagecreatefromstring( (string) file_get_contents( $src ) ); // phpcs:ignore WordPress.PHP.NoSilencedErrors,WordPress.WP.AlternativeFunctions
		if ( ! $img ) {
			return new \WP_Error( 'decode', 'Image could not be read' );
		}
		if ( ! imageistruecolor( $img ) ) {
			imagepalettetotruecolor( $img );
		}
		imagealphablending( $img, true );
		imagesavealpha( $img, true );
		$w = imagesx( $img );
		$h = imagesy( $img );

		$rgb = self::pick_color( $img, $color );
		$px  = max( 11, min( 42, (int) round( min( $w, $h ) / 28 ) ) );
		self::tile( $img, $text, $px, $rgb, $opacity );

		ob_start();
		switch ( $mime ) {
			case 'image/png':
				imagepng( $img, null, 6 );
				break;
			case 'image/webp':
				imagewebp( $img, null, 86 );
				break;
			default:
				imagejpeg( $img, null, 88 );
				$mime = 'image/jpeg';
		}
		$bytes = (string) ob_get_clean();
		imagedestroy( $img );

		if ( '' !== $hidden ) {
			$bytes = self::embed_text( $bytes, $mime, $hidden );
		}
		file_put_contents( $dest, $bytes ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		return $mime;
	}

	/** Diagonal rows of the mark across the whole image. */
	public static function tile( $img, $text, $px, array $rgb, $opacity ) {
		$line = Text_Renderer::line( $text, $px, $rgb, 1 );
		if ( ! $line ) {
			return;
		}
		$deg = 24;
		$lw0 = imagesx( $line );
		$rot = imagerotate( $line, $deg, imagecolorallocatealpha( $line, 0, 0, 0, 127 ) );
		imagedestroy( $line );
		imagesavealpha( $rot, true );
		$rw  = imagesx( $rot );
		$rh  = imagesy( $rot );
		$w   = imagesx( $img );
		$h   = imagesy( $img );
		$a   = deg2rad( $deg );
		$d   = array( cos( $a ), -sin( $a ) ); // along the text (y grows downwards).
		$n   = array( sin( $a ), cos( $a ) );  // across rows.
		$gx  = $lw0 + $px * 4;
		$gy  = $px * 6;
		$pct = max( 1, min( 100, (int) round( $opacity * 100 ) ) );
		$us  = array();
		$vs  = array();
		foreach ( array( array( 0, 0 ), array( $w, 0 ), array( 0, $h ), array( $w, $h ) ) as $c ) {
			$us[] = $c[0] * $d[0] + $c[1] * $d[1];
			$vs[] = $c[0] * $n[0] + $c[1] * $n[1];
		}
		$row = 0;
		for ( $v = min( $vs ) - $gy; $v < max( $vs ) + $gy; $v += $gy ) {
			$shift = ( $row++ % 2 ) * $gx / 2;
			for ( $u = min( $us ) - $gx + $shift; $u < max( $us ) + $gx; $u += $gx ) {
				$cx = $u * $d[0] + $v * $n[0];
				$cy = $u * $d[1] + $v * $n[1];
				if ( $cx < -$rw || $cy < -$rh || $cx > $w + $rw || $cy > $h + $rh ) {
					continue;
				}
				self::merge_alpha( $img, $rot, (int) ( $cx - $rw / 2 ), (int) ( $cy - $rh / 2 ), $pct );
			}
		}
		imagedestroy( $rot );
	}

	/** imagecopymerge that keeps the overlay's own transparency. */
	private static function merge_alpha( $dst, $src, $x, $y, $pct ) {
		$sw  = imagesx( $src );
		$sh  = imagesy( $src );
		$cut = imagecreatetruecolor( $sw, $sh );
		imagecopy( $cut, $dst, 0, 0, $x, $y, $sw, $sh );
		imagecopy( $cut, $src, 0, 0, 0, 0, $sw, $sh );
		imagecopymerge( $dst, $cut, $x, $y, 0, 0, $sw, $sh, $pct );
		imagedestroy( $cut );
	}

	/** White marks on dark images, dark marks on light ones. */
	private static function pick_color( $img, $mode ) {
		if ( 'light' === $mode ) {
			return array( 255, 255, 255 );
		}
		if ( 'dark' === $mode ) {
			return array( 10, 10, 12 );
		}
		$w   = imagesx( $img );
		$h   = imagesy( $img );
		$sum = 0;
		$n   = 0;
		for ( $i = 0; $i < 64; $i++ ) {
			$c    = imagecolorat( $img, (int) ( ( $i % 8 + 0.5 ) * $w / 8 ), (int) ( ( intdiv( $i, 8 ) + 0.5 ) * $h / 8 ) );
			$sum += ( ( $c >> 16 ) & 255 ) * 0.299 + ( ( $c >> 8 ) & 255 ) * 0.587 + ( $c & 255 ) * 0.114;
			++$n;
		}
		return ( $sum / $n ) < 128 ? array( 255, 255, 255 ) : array( 10, 10, 12 );
	}

	/** Adds the trace text as a JPEG comment or a PNG tEXt chunk. */
	public static function embed_text( $bytes, $mime, $text ) {
		$text = substr( preg_replace( '/[^\x20-\x7E]/', '', $text ), 0, 200 );
		if ( 'image/jpeg' === $mime && "\xFF\xD8" === substr( $bytes, 0, 2 ) ) {
			return "\xFF\xD8\xFF\xFE" . pack( 'n', strlen( $text ) + 2 ) . $text . substr( $bytes, 2 );
		}
		if ( 'image/png' === $mime ) {
			$pos = strrpos( $bytes, 'IEND' );
			if ( false !== $pos ) {
				$data  = 'Comment' . "\0" . $text;
				$chunk = pack( 'N', strlen( $data ) ) . 'tEXt' . $data . pack( 'N', crc32( 'tEXt' . $data ) );
				return substr( $bytes, 0, $pos - 4 ) . $chunk . substr( $bytes, $pos - 4 );
			}
		}
		return $bytes;
	}
}
