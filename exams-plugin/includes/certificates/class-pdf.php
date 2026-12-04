<?php
/**
 * A small PDF writer made for this plugin: pages, filled and stroked
 * shapes with rounded corners, lines, images (JPEG, PNG, GIF, WebP through
 * GD) and text in the bundled DejaVu Sans (regular and bold), embedded as a
 * subset with a ToUnicode map so the text can be searched and copied.
 * Arabic is joined and laid out right to left. Units are points, from the
 * top left corner.
 *
 * Package WP4 (results) owns this file.
 *
 * @package YallaExams
 */

namespace YallaExams\Certificates;

defined( 'ABSPATH' ) || exit;

final class Pdf {

	public $w;
	public $h;

	/** @var string[] Content of each page. */
	private $pages = array();

	/** @var array<string,array> Fonts: key => ttf, used glyphs (gid => code point). */
	private $fonts = array();

	/** @var array[] Images: data, w, h, kind, smask. */
	private $images = array();

	private $font  = 'regular';
	private $size  = 12;
	private $title = '';

	/**
	 * @param float $w Page width in points (A4 portrait: 595.28).
	 * @param float $h Page height in points (A4 portrait: 841.89).
	 */
	public function __construct( $w = 595.28, $h = 841.89 ) {
		$this->w = (float) $w;
		$this->h = (float) $h;
	}

	/** Can this server make PDFs? */
	public static function available() {
		return function_exists( 'gzcompress' ) && function_exists( 'mb_convert_encoding' ) && is_readable( self::font_file( 'regular' ) );
	}

	private static function font_file( $key ) {
		$file = 'bold' === $key ? 'DejaVuSans-Bold.ttf' : 'DejaVuSans.ttf';
		/**
		 * The TrueType file of a PDF font.
		 *
		 * @param string $path Bundled DejaVu Sans file.
		 * @param string $key  regular | bold.
		 */
		return (string) apply_filters( 'yalla_exams_pdf_font', __DIR__ . '/fonts/' . $file, $key );
	}

	public function set_title( $t ) {
		$this->title = (string) $t;
	}

	public function add_page() {
		$this->pages[] = '';
		return count( $this->pages );
	}

	public function page_count() {
		return count( $this->pages );
	}

	/** Draw on an earlier page (for footers). */
	public function on_page( $n ) {
		$this->current = max( 0, min( count( $this->pages ) - 1, (int) $n - 1 ) );
	}

	/** @var int|null Page being drawn on (null: the last). */
	private $current = null;

	private function out( $s ) {
		if ( ! $this->pages ) {
			$this->add_page();
		}
		$i                  = null === $this->current ? count( $this->pages ) - 1 : $this->current;
		$this->pages[ $i ] .= $s . "\n";
	}

	public function end_page_edit() {
		$this->current = null;
	}

	/* --------------------------------------------------------------- colours */

	private static function rgb( $hex ) {
		$hex = ltrim( (string) $hex, '#' );
		if ( 3 === strlen( $hex ) ) {
			$hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
		}
		if ( ! preg_match( '/^[0-9a-f]{6}$/i', $hex ) ) {
			$hex = '000000';
		}
		return sprintf( '%.3F %.3F %.3F', hexdec( substr( $hex, 0, 2 ) ) / 255, hexdec( substr( $hex, 2, 2 ) ) / 255, hexdec( substr( $hex, 4, 2 ) ) / 255 );
	}

	private static function n( $v ) {
		return rtrim( rtrim( sprintf( '%.2F', $v ), '0' ), '.' );
	}

	/* ---------------------------------------------------------------- shapes */

	/**
	 * A rectangle.
	 *
	 * @param float  $x      Left.
	 * @param float  $y      Top.
	 * @param float  $w      Width.
	 * @param float  $h      Height.
	 * @param string $fill   Hex colour or ''.
	 * @param string $stroke Hex colour or ''.
	 * @param float  $r      Corner radius.
	 * @param float  $lw     Line width.
	 */
	public function rect( $x, $y, $w, $h, $fill = '', $stroke = '', $r = 0, $lw = 1 ) {
		if ( '' === $fill && '' === $stroke ) {
			return;
		}
		$ops = '';
		if ( '' !== $fill ) {
			$ops .= self::rgb( $fill ) . ' rg ';
		}
		if ( '' !== $stroke ) {
			$ops .= self::rgb( $stroke ) . ' RG ' . self::n( $lw ) . ' w ';
		}
		$by = $this->h - $y - $h;
		$r  = min( (float) $r, $w / 2, $h / 2 );
		if ( $r <= 0 ) {
			$ops .= self::n( $x ) . ' ' . self::n( $by ) . ' ' . self::n( $w ) . ' ' . self::n( $h ) . ' re';
		} else {
			$k    = 0.5523 * $r;
			$x2   = $x + $w;
			$y2   = $by + $h;
			$p    = function ( ...$v ) {
				return implode( ' ', array_map( array( __CLASS__, 'n' ), $v ) );
			};
			$ops .= $p( $x + $r, $by ) . ' m ' . $p( $x2 - $r, $by ) . ' l ' . $p( $x2 - $r + $k, $by, $x2, $by + $r - $k, $x2, $by + $r ) . ' c ';
			$ops .= $p( $x2, $y2 - $r ) . ' l ' . $p( $x2, $y2 - $r + $k, $x2 - $r + $k, $y2, $x2 - $r, $y2 ) . ' c ';
			$ops .= $p( $x + $r, $y2 ) . ' l ' . $p( $x + $r - $k, $y2, $x, $y2 - $r + $k, $x, $y2 - $r ) . ' c ';
			$ops .= $p( $x, $by + $r ) . ' l ' . $p( $x, $by + $r - $k, $x + $r - $k, $by, $x + $r, $by ) . ' c h';
		}
		$ops .= '' !== $fill && '' !== $stroke ? ' B' : ( '' !== $fill ? ' f' : ' S' );
		$this->out( 'q ' . $ops . ' Q' );
	}

	public function line( $x1, $y1, $x2, $y2, $color = '#000000', $lw = 1, $dash = '' ) {
		$this->out( 'q ' . self::rgb( $color ) . ' RG ' . self::n( $lw ) . ' w ' . ( '' !== $dash ? '[' . $dash . '] 0 d ' : '' ) . '1 J ' . self::n( $x1 ) . ' ' . self::n( $this->h - $y1 ) . ' m ' . self::n( $x2 ) . ' ' . self::n( $this->h - $y2 ) . ' l S Q' );
	}

	/** A circle or ring arc (for score rings): from angle a1 to a2 in degrees, clockwise from the top. */
	public function arc( $cx, $cy, $r, $a1, $a2, $color, $lw ) {
		$steps = max( 1, (int) ceil( abs( $a2 - $a1 ) / 30 ) );
		$pts   = '';
		$step  = ( $a2 - $a1 ) / $steps;
		$to    = function ( $deg ) use ( $cx, $cy, $r ) {
			$t = deg2rad( $deg - 90 );
			return array( $cx + $r * cos( $t ), $this->h - ( $cy + $r * sin( $t ) ) );
		};
		$start = $to( $a1 );
		$pts  .= self::n( $start[0] ) . ' ' . self::n( $start[1] ) . ' m ';
		for ( $i = 0; $i < $steps; $i++ ) {
			$s0   = deg2rad( $a1 + $i * $step - 90 );
			$s1   = deg2rad( $a1 + ( $i + 1 ) * $step - 90 );
			$k    = 4 / 3 * tan( ( $s1 - $s0 ) / 4 ) * $r;
			$p1   = array( $cx + $r * cos( $s0 ) - $k * sin( $s0 ), $cy + $r * sin( $s0 ) + $k * cos( $s0 ) );
			$p2   = array( $cx + $r * cos( $s1 ) + $k * sin( $s1 ), $cy + $r * sin( $s1 ) - $k * cos( $s1 ) );
			$p3   = array( $cx + $r * cos( $s1 ), $cy + $r * sin( $s1 ) );
			$pts .= self::n( $p1[0] ) . ' ' . self::n( $this->h - $p1[1] ) . ' ' . self::n( $p2[0] ) . ' ' . self::n( $this->h - $p2[1] ) . ' ' . self::n( $p3[0] ) . ' ' . self::n( $this->h - $p3[1] ) . ' c ';
		}
		$this->out( 'q ' . self::rgb( $color ) . ' RG ' . self::n( $lw ) . ' w 1 J ' . $pts . 'S Q' );
	}

	/* ---------------------------------------------------------------- images */

	/**
	 * Draws an image file.
	 *
	 * @param string $file Local path.
	 * @param float  $x    Left.
	 * @param float  $y    Top.
	 * @param float  $w    Width (0: from height).
	 * @param float  $h    Height (0: from width).
	 * @param string $fit  '' (stretch) | contain | cover.
	 * @return bool
	 */
	public function image( $file, $x, $y, $w = 0, $h = 0, $fit = '' ) {
		$img = $this->load_image( $file );
		if ( ! $img ) {
			return false;
		}
		$iw = $img['w'];
		$ih = $img['h'];
		if ( ! $w && ! $h ) {
			$w = $iw * 0.75;
			$h = $ih * 0.75;
		} elseif ( ! $w ) {
			$w = $h * $iw / $ih;
		} elseif ( ! $h ) {
			$h = $w * $ih / $iw;
		} elseif ( 'contain' === $fit ) {
			$s  = min( $w / $iw, $h / $ih );
			$x += ( $w - $iw * $s ) / 2;
			$y += ( $h - $ih * $s ) / 2;
			$w  = $iw * $s;
			$h  = $ih * $s;
		} elseif ( 'cover' === $fit ) {
			$s    = max( $w / $iw, $h / $ih );
			$clip = self::n( $x ) . ' ' . self::n( $this->h - $y - $h ) . ' ' . self::n( $w ) . ' ' . self::n( $h ) . ' re W n ';
			$nx   = $x + ( $w - $iw * $s ) / 2;
			$ny   = $y + ( $h - $ih * $s ) / 2;
			$this->out( 'q ' . $clip . self::n( $iw * $s ) . ' 0 0 ' . self::n( $ih * $s ) . ' ' . self::n( $nx ) . ' ' . self::n( $this->h - $ny - $ih * $s ) . ' cm /Im' . $img['n'] . ' Do Q' );
			return true;
		}
		$this->out( 'q ' . self::n( $w ) . ' 0 0 ' . self::n( $h ) . ' ' . self::n( $x ) . ' ' . self::n( $this->h - $y - $h ) . ' cm /Im' . $img['n'] . ' Do Q' );
		return true;
	}

	private function load_image( $file ) {
		$key = md5( (string) $file );
		if ( isset( $this->images[ $key ] ) ) {
			return $this->images[ $key ];
		}
		if ( ! is_string( $file ) || ! is_readable( $file ) || filesize( $file ) > 12 * 1024 * 1024 ) {
			return null;
		}
		$info = @getimagesize( $file ); // phpcs:ignore WordPress.PHP.NoSilencedErrors -- an unreadable image is skipped.
		if ( ! $info ) {
			return null;
		}
		$n = count( $this->images ) + 1;
		if ( IMAGETYPE_JPEG === $info[2] && ( ! isset( $info['channels'] ) || 3 === (int) $info['channels'] ) ) {
			$this->images[ $key ] = array(
				'n'     => $n,
				'w'     => $info[0],
				'h'     => $info[1],
				'data'  => (string) file_get_contents( $file ), // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- a local media file.
				'kind'  => 'jpeg',
				'smask' => '',
			);
			return $this->images[ $key ];
		}
		if ( ! function_exists( 'imagecreatefromstring' ) ) {
			return null;
		}
		$im = @imagecreatefromstring( (string) file_get_contents( $file ) ); // phpcs:ignore WordPress.PHP.NoSilencedErrors,WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- a local media file.
		if ( ! $im ) {
			return null;
		}
		$w = imagesx( $im );
		$h = imagesy( $im );
		// Big images are scaled down to keep the PDF light.
		if ( $w > 2400 || $h > 2400 ) {
			$s  = 2400 / max( $w, $h );
			$im = imagescale( $im, (int) round( $w * $s ), (int) round( $h * $s ) );
			$w  = imagesx( $im );
			$h  = imagesy( $im );
		}
		$rgb   = '';
		$alpha = '';
		$has_a = false;
		for ( $j = 0; $j < $h; $j++ ) {
			for ( $i = 0; $i < $w; $i++ ) {
				$c      = imagecolorsforindex( $im, imagecolorat( $im, $i, $j ) );
				$rgb   .= chr( $c['red'] ) . chr( $c['green'] ) . chr( $c['blue'] );
				$a      = 255 - (int) round( $c['alpha'] * 255 / 127 );
				$alpha .= chr( $a );
				$has_a  = $has_a || $a < 255;
			}
		}
		imagedestroy( $im );
		$this->images[ $key ] = array(
			'n'     => $n,
			'w'     => $w,
			'h'     => $h,
			'data'  => gzcompress( $rgb ),
			'kind'  => 'flate',
			'smask' => $has_a ? gzcompress( $alpha ) : '',
		);
		return $this->images[ $key ];
	}

	/* ------------------------------------------------------------------ text */

	public function font( $key = 'regular', $size = 12 ) {
		$this->font = 'bold' === $key ? 'bold' : 'regular';
		$this->size = (float) $size;
		return $this;
	}

	private function ttf( $key ) {
		if ( ! isset( $this->fonts[ $key ] ) ) {
			$this->fonts[ $key ] = array(
				'ttf'  => Ttf::load( self::font_file( $key ) ),
				'used' => array(),
				'n'    => count( $this->fonts ) + 1,
			);
		}
		return $this->fonts[ $key ]['ttf'];
	}

	/** Logical text, shaped (Arabic joined), as code points. */
	private function shaped( $text ) {
		$ttf = $this->ttf( $this->font );
		$cps = Text::points( str_replace( array( "\r", "\t", "\u{00A0}" ), array( '', ' ', ' ' ), (string) $text ) );
		return Text::shape(
			$cps,
			function ( $c ) use ( $ttf ) {
				return $ttf->has( $c );
			}
		);
	}

	/** Width of shaped code points at the current size. */
	private function cp_width( array $cps ) {
		$ttf = $this->ttf( $this->font );
		$w   = 0;
		foreach ( $cps as $c ) {
			$w += $ttf->has( $c ) ? $ttf->advance( $c ) : $ttf->advance( 0x3F );
		}
		return $w * $this->size / 1000;
	}

	/** Width of a text at the current font and size. */
	public function width( $text ) {
		return $this->cp_width( $this->shaped( $text ) );
	}

	/**
	 * Lines of a text wrapped to a width (logical order, shaped).
	 *
	 * @return int[][]
	 */
	private function wrap_cps( $text, $max ) {
		$lines = array();
		foreach ( preg_split( '/\n/', (string) $text ) as $para ) {
			$cps   = $this->shaped( $para );
			$words = array();
			$cur   = array();
			foreach ( $cps as $c ) {
				$cur[] = $c;
				if ( 0x20 === $c ) {
					$words[] = $cur;
					$cur     = array();
				}
			}
			if ( $cur ) {
				$words[] = $cur;
			}
			$line = array();
			foreach ( $words as $w ) {
				$try = array_merge( $line, $w );
				if ( $line && $this->cp_width( self::rtrim_cps( $try ) ) > $max ) {
					$lines[] = self::rtrim_cps( $line );
					$line    = array();
					$try     = $w;
				}
				// A word longer than the line is cut.
				while ( isset( $try[1] ) && $this->cp_width( self::rtrim_cps( $try ) ) > $max ) {
					$cut = array();
					foreach ( $try as $c ) {
						if ( $cut && $this->cp_width( array_merge( $cut, array( $c ) ) ) > $max ) {
							break;
						}
						$cut[] = $c;
					}
					$lines[] = $cut;
					$try     = array_slice( $try, count( $cut ) );
				}
				$line = $try;
			}
			$lines[] = self::rtrim_cps( $line );
		}
		return $lines;
	}

	private static function rtrim_cps( array $cps ) {
		while ( $cps && 0x20 === end( $cps ) ) {
			array_pop( $cps );
		}
		return $cps;
	}

	/**
	 * Writes one line.
	 *
	 * @param float     $x     Left (align l), centre (c) or right edge (r).
	 * @param float     $y     Top of the line.
	 * @param string    $text  Text.
	 * @param string    $color Hex colour.
	 * @param string    $align l | c | r.
	 * @param bool|null $rtl   Paragraph direction (null: from the text).
	 * @return float Width drawn.
	 */
	public function text( $x, $y, $text, $color = '#000000', $align = 'l', $rtl = null ) {
		return $this->draw_cps( $x, $y, $this->shaped( $text ), $color, $align, $rtl );
	}

	private function draw_cps( $x, $y, array $logical, $color, $align, $rtl ) {
		if ( ! $logical ) {
			return 0;
		}
		$cps = Text::visual( $logical, $rtl );
		$w   = $this->cp_width( $cps );
		if ( 'c' === $align ) {
			$x -= $w / 2;
		} elseif ( 'r' === $align ) {
			$x -= $w;
		}
		$f   = &$this->fonts[ $this->font ];
		$ttf = $f['ttf'];
		$hex = '';
		foreach ( $cps as $c ) {
			if ( ! $ttf->has( $c ) ) {
				$c = 0x3F;
			}
			$g               = $ttf->cmap[ $c ];
			$f['used'][ $g ] = $c;
			$hex            .= sprintf( '%04X', $g );
		}
		$base = $this->h - $y - $this->size * $ttf->ascent / $ttf->units;
		$this->out( 'BT ' . self::rgb( $color ) . ' rg /F' . $f['n'] . ' ' . self::n( $this->size ) . ' Tf ' . self::n( $x ) . ' ' . self::n( $base ) . ' Td <' . $hex . '> Tj ET' );
		return $w;
	}

	/** Line height at the current size. */
	public function lh( $factor = 1.45 ) {
		return $this->size * $factor;
	}

	/**
	 * Writes wrapped text.
	 *
	 * @param float     $x     Left of the box.
	 * @param float     $y     Top.
	 * @param float     $w     Box width.
	 * @param string    $text  Text (new lines kept).
	 * @param string    $color Hex colour.
	 * @param string    $align l | c | r | auto (start side of the text's direction).
	 * @param float     $lh    Line height factor.
	 * @param bool|null $rtl   Paragraph direction (null: from the text).
	 * @return float Height used.
	 */
	public function para( $x, $y, $w, $text, $color = '#000000', $align = 'auto', $lh = 1.45, $rtl = null ) {
		$rtl   = null === $rtl ? Text::rtl( $text ) : (bool) $rtl;
		$lines = $this->wrap_cps( $text, $w );
		$step  = $this->size * $lh;
		$a     = 'auto' === $align ? ( $rtl ? 'r' : 'l' ) : $align;
		$ax    = 'c' === $a ? $x + $w / 2 : ( 'r' === $a ? $x + $w : $x );
		foreach ( $lines as $i => $l ) {
			$this->draw_cps( $ax, $y + $i * $step, $l, $color, $a, $rtl );
		}
		return count( $lines ) * $step;
	}

	/** Height wrapped text would take. */
	public function para_height( $w, $text, $lh = 1.45 ) {
		return count( $this->wrap_cps( $text, $w ) ) * $this->size * $lh;
	}

	/* ---------------------------------------------------------------- output */

	/** The PDF file. */
	public function output() {
		$objs    = array();
		$add     = function ( $body ) use ( &$objs ) {
			$objs[] = $body;
			return count( $objs );
		};
		$stream  = function ( $dict, $data, $compress = true ) {
			if ( $compress ) {
				$data  = gzcompress( $data );
				$dict .= ' /Filter /FlateDecode';
			}
			return '<<' . $dict . ' /Length ' . strlen( $data ) . ">>\nstream\n" . $data . "\nendstream";
		};
		$catalog = $add( '' );
		$pages   = $add( '' );
		// Fonts.
		$font_refs = array();
		foreach ( $this->fonts as $key => $f ) {
			if ( ! $f['used'] ) {
				continue;
			}
			$ttf  = $f['ttf'];
			$used = $f['used'];
			ksort( $used );
			$scale = 1000 / $ttf->units;
			$file  = $add( $stream( '', $ttf->subset( array_keys( $used ) ) ) );
			$name  = 'YE' . strtoupper( substr( md5( $key . implode( ',', array_keys( $used ) ) ), 0, 4 ) ) . '+DejaVuSans' . ( 'bold' === $key ? '-Bold' : '' );
			$desc  = $add(
				'<</Type /FontDescriptor /FontName /' . $name . ' /Flags 32 /FontBBox [' . implode(
					' ',
					array_map(
						function ( $v ) use ( $scale ) {
							return (int) round( $v * $scale );
						},
						$ttf->bbox
					)
				) . '] /ItalicAngle 0 /Ascent ' . (int) round( $ttf->ascent * $scale ) . ' /Descent ' . (int) round( $ttf->descent * $scale ) . ' /CapHeight ' . (int) round( $ttf->cap * $scale ) . ' /StemV ' . ( 'bold' === $key ? 120 : 80 ) . ' /FontFile2 ' . $file . ' 0 R>>'
			); // phpcs:ignore Universal.FunctionDeclarations.NoLongClosures
			$w     = '';
			foreach ( $used as $g => $c ) {
				$w .= $g . ' [' . (int) round( $ttf->widths[ $g ] * $scale ) . '] ';
			}
			$cid  = $add( '<</Type /Font /Subtype /CIDFontType2 /BaseFont /' . $name . ' /CIDSystemInfo <</Registry (Adobe) /Ordering (Identity) /Supplement 0>> /FontDescriptor ' . $desc . ' 0 R /DW 500 /W [' . $w . '] /CIDToGIDMap /Identity>>' );
			$cmap = "/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo <</Registry (Adobe) /Ordering (UCS) /Supplement 0>> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n";
			foreach ( array_chunk( $used, 100, true ) as $chunk ) {
				$cmap .= count( $chunk ) . " beginbfchar\n";
				foreach ( $chunk as $g => $c ) {
					$u     = mb_convert_encoding( Text::utf8( self::base_letter( $c ) ), 'UTF-16BE', 'UTF-8' );
					$cmap .= sprintf( '<%04X> <%s>', $g, strtoupper( bin2hex( $u ) ) ) . "\n";
				}
				$cmap .= "endbfchar\n";
			}
			$cmap                .= "endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend";
			$tu                   = $add( $stream( '', $cmap ) );
			$font_refs[ $f['n'] ] = $add( '<</Type /Font /Subtype /Type0 /BaseFont /' . $name . ' /Encoding /Identity-H /DescendantFonts [' . $cid . ' 0 R] /ToUnicode ' . $tu . ' 0 R>>' );
		}
		// Images.
		$img_refs = array();
		foreach ( $this->images as $img ) {
			$smask = '';
			if ( '' !== $img['smask'] ) {
				$sm    = $add( $stream( '/Type /XObject /Subtype /Image /Width ' . $img['w'] . ' /Height ' . $img['h'] . ' /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode', $img['smask'], false ) );
				$smask = ' /SMask ' . $sm . ' 0 R';
			}
			$filter                = 'jpeg' === $img['kind'] ? '/DCTDecode' : '/FlateDecode';
			$img_refs[ $img['n'] ] = $add( $stream( '/Type /XObject /Subtype /Image /Width ' . $img['w'] . ' /Height ' . $img['h'] . ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter ' . $filter . $smask, $img['data'], false ) );
		}
		$res = '<</ProcSet [/PDF /Text /ImageB /ImageC]';
		if ( $font_refs ) {
			$res .= ' /Font <<';
			foreach ( $font_refs as $n => $ref ) {
				$res .= '/F' . $n . ' ' . $ref . ' 0 R ';
			}
			$res .= '>>';
		}
		if ( $img_refs ) {
			$res .= ' /XObject <<';
			foreach ( $img_refs as $n => $ref ) {
				$res .= '/Im' . $n . ' ' . $ref . ' 0 R ';
			}
			$res .= '>>';
		}
		$res .= '>>';
		$kids = array();
		foreach ( $this->pages ? $this->pages : array( '' ) as $content ) {
			$c      = $add( $stream( '', $content ) );
			$kids[] = $add( '<</Type /Page /Parent ' . $pages . ' 0 R /MediaBox [0 0 ' . self::n( $this->w ) . ' ' . self::n( $this->h ) . '] /Resources ' . $res . ' /Contents ' . $c . ' 0 R>>' );
		}
		$objs[ $pages - 1 ]   = '<</Type /Pages /Kids [' . implode(
			' ',
			array_map(
				function ( $k ) {
					return $k . ' 0 R';
				},
				$kids
			)
		) . '] /Count ' . count( $kids ) . '>>'; // phpcs:ignore Universal.FunctionDeclarations.NoLongClosures
		$objs[ $catalog - 1 ] = '<</Type /Catalog /Pages ' . $pages . ' 0 R>>';
		$info                 = $add( '<</Producer (Yalla Exams) /Title <FEFF' . strtoupper( bin2hex( mb_convert_encoding( $this->title, 'UTF-16BE', 'UTF-8' ) ) ) . '> /CreationDate (D:' . gmdate( 'YmdHis' ) . 'Z)>>' );
		$pdf                  = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
		$offsets              = array();
		foreach ( $objs as $i => $body ) {
			$offsets[ $i + 1 ] = strlen( $pdf );
			$pdf              .= ( $i + 1 ) . " 0 obj\n" . $body . "\nendobj\n";
		}
		$xref = strlen( $pdf );
		$pdf .= "xref\n0 " . ( count( $objs ) + 1 ) . "\n0000000000 65535 f \n";
		foreach ( $offsets as $o ) {
			$pdf .= sprintf( "%010d 00000 n \n", $o );
		}
		$pdf .= "trailer\n<</Size " . ( count( $objs ) + 1 ) . ' /Root ' . $catalog . ' 0 R /Info ' . $info . " 0 R>>\nstartxref\n" . $xref . "\n%%EOF";
		return $pdf;
	}

	/** The letters behind an Arabic presentation form (for copying text). */
	private static function base_letter( $c ) {
		static $rev = null;
		if ( null === $rev ) {
			$rev = array();
			foreach ( Text::FORMS as $base => $forms ) {
				foreach ( $forms as $f ) {
					$rev[ $f ] = array( $base );
				}
			}
			foreach ( Text::LAM_ALEF as $alef => $forms ) {
				foreach ( $forms as $f ) {
					$rev[ $f ] = array( 0x0644, $alef );
				}
			}
		}
		return $rev[ $c ] ?? array( $c );
	}
}
