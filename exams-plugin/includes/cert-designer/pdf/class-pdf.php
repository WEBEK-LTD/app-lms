<?php
/**
 * A small vector PDF writer for certificates. Units are points with the
 * origin at the top left and y going down (the page is flipped once), so it
 * shares coordinates with the HTML render.
 *
 * Draws paths (fill, stroke, dashes, clipping), images (JPEG as is, PNG
 * with alpha, GIF and WebP through GD, grey versions), text in any number of
 * TrueType fonts embedded as subsets with a ToUnicode map, transparency
 * (alpha and whole groups), transforms and tiling patterns.
 *
 * Started from Yalla Exams' certificate PDF writer.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner\Pdf;

defined( 'ABSPATH' ) || exit;

final class Pdf {

	public $w;
	public $h;

	/** @var string[] Content of each page. */
	private $pages = array();

	/** @var string[] Stack of open buffers (groups); the page is at the bottom. */
	private $stack = array();

	/** @var array<string,array> Fonts by file: ttf, n, used (gid => code points). */
	private $fonts = array();

	/** @var array<string,array> Images by key. */
	private $images = array();

	/** @var array<string,int> Graphics states by "ca/CA". */
	private $gstates = array();

	/** @var array<int,string> Form XObjects (groups): n => content. */
	private $forms = array();

	/** @var array<int,array> Tiling patterns: n => [ w, h, content ]. */
	private $patterns = array();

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
		return function_exists( 'gzcompress' ) && function_exists( 'mb_convert_encoding' );
	}

	public function set_title( $t ) {
		$this->title = (string) $t;
	}

	public function add_page() {
		$this->pages[] = '1 0 0 -1 0 ' . self::n( $this->h ) . " cm\n";
		return count( $this->pages );
	}

	/** Raw content operators. */
	public function out( $s ) {
		if ( ! $this->pages ) {
			$this->add_page();
		}
		if ( $this->stack ) {
			$this->stack[ count( $this->stack ) - 1 ] .= $s . "\n";
			return;
		}
		$this->pages[ count( $this->pages ) - 1 ] .= $s . "\n";
	}

	/* --------------------------------------------------------------- numbers */

	public static function n( $v ) {
		$s = rtrim( rtrim( sprintf( '%.3F', $v ), '0' ), '.' );
		return '-0' === $s ? '0' : $s;
	}

	/** '#RRGGBB' to PDF colour components. */
	public static function rgb( $hex ) {
		$hex = ltrim( (string) $hex, '#' );
		if ( 3 === strlen( $hex ) ) {
			$hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
		}
		if ( ! preg_match( '/^[0-9a-f]{6}$/i', $hex ) ) {
			$hex = '000000';
		}
		return self::n( hexdec( substr( $hex, 0, 2 ) ) / 255 ) . ' ' . self::n( hexdec( substr( $hex, 2, 2 ) ) / 255 ) . ' ' . self::n( hexdec( substr( $hex, 4, 2 ) ) / 255 );
	}

	/* ----------------------------------------------------- state, transforms */

	public function save() {
		$this->out( 'q' );
	}

	public function restore() {
		$this->out( 'Q' );
	}

	/** Multiplies the matrix [ a, b, c, d, e, f ] (x' = a x + c y + e, y' = b x + d y + f). */
	public function transform( array $m ) {
		$this->out( implode( ' ', array_map( array( __CLASS__, 'n' ), $m ) ) . ' cm' );
	}

	/** Rotation by degrees (clockwise on the page) around a point. */
	public static function rotation( $deg, $cx, $cy ) {
		$t = deg2rad( (float) $deg );
		$c = cos( $t );
		$s = sin( $t );
		return array( $c, $s, -$s, $c, $cx - $cx * $c + $cy * $s, $cy - $cx * $s - $cy * $c );
	}

	/** Fill and stroke alpha (0..1) for what follows in the current q/Q. */
	public function alpha( $fill, $stroke = null ) {
		$stroke = null === $stroke ? $fill : $stroke;
		$fill   = max( 0, min( 1, (float) $fill ) );
		$stroke = max( 0, min( 1, (float) $stroke ) );
		if ( $fill >= 1 && $stroke >= 1 ) {
			return;
		}
		$key = self::n( $fill ) . '/' . self::n( $stroke );
		if ( ! isset( $this->gstates[ $key ] ) ) {
			$this->gstates[ $key ] = count( $this->gstates ) + 1;
		}
		$this->out( '/GS' . $this->gstates[ $key ] . ' gs' );
	}

	/** Starts a group: what is drawn until end_group() is composited as one (for element opacity). */
	public function begin_group() {
		$this->stack[] = '';
	}

	/** Ends a group and paints it with an opacity. */
	public function end_group( $opacity = 1 ) {
		$content           = (string) array_pop( $this->stack );
		$n                 = count( $this->forms ) + 1;
		$this->forms[ $n ] = $content;
		$this->out( 'q' );
		$this->alpha( $opacity );
		$this->out( '/Fm' . $n . ' Do Q' );
	}

	/* ----------------------------------------------------------------- paths */

	/**
	 * Paints a path.
	 *
	 * @param string $ops  PDF path operators (y down).
	 * @param array  $opt  fill (#hex|''), stroke (#hex|''), lw, dash (float[]), cap (0 butt|1 round|2 square),
	 *                     join (0 miter|1 round), evenodd (bool), alpha (0..1).
	 */
	public function path( $ops, array $opt ) {
		$fill   = (string) ( $opt['fill'] ?? '' );
		$stroke = (string) ( $opt['stroke'] ?? '' );
		$lw     = (float) ( $opt['lw'] ?? 1 );
		if ( '' === trim( (string) $ops ) || ( '' === $fill && ( '' === $stroke || $lw <= 0 ) ) ) {
			return;
		}
		$s = 'q ';
		if ( isset( $opt['alpha'] ) && $opt['alpha'] < 1 ) {
			$this->out( 'q' );
			$this->alpha( $opt['alpha'] );
			$s = '';
		}
		if ( '' !== $fill ) {
			$s .= self::rgb( $fill ) . ' rg ';
		}
		if ( '' !== $stroke && $lw > 0 ) {
			$s .= self::rgb( $stroke ) . ' RG ' . self::n( $lw ) . ' w ' . (int) ( $opt['cap'] ?? 0 ) . ' J ' . (int) ( $opt['join'] ?? 0 ) . ' j ';
			if ( ! empty( $opt['dash'] ) ) {
				$s .= '[' . implode( ' ', array_map( array( __CLASS__, 'n' ), $opt['dash'] ) ) . '] 0 d ';
			}
		} else {
			$stroke = '';
		}
		$eo = ! empty( $opt['evenodd'] ) ? '*' : '';
		$op = '' !== $fill && '' !== $stroke ? 'B' . $eo : ( '' !== $fill ? 'f' . $eo : 'S' );
		$this->out( $s . $ops . ' ' . $op . ' Q' );
	}

	/** Clips what follows (inside the current q/Q) to a path. */
	public function clip( $ops, $evenodd = false ) {
		$this->out( $ops . ' W' . ( $evenodd ? '*' : '' ) . ' n' );
	}

	/* --------------------------------------------------------------- pattern */

	/**
	 * Fills a rectangle with a tiling pattern whose tile is drawn with y down from 0,0.
	 *
	 * @param string $tile  Content of one tile (path operators with colours).
	 * @param float  $tw    Tile width.
	 * @param float  $th    Tile height.
	 * @param string $area  Path operators of the area to fill.
	 * @param float  $alpha Opacity 0..1.
	 */
	public function pattern( $tile, $tw, $th, $area, $alpha = 1 ) {
		$n                    = count( $this->patterns ) + 1;
		$this->patterns[ $n ] = array( (float) $tw, (float) $th, (string) $tile );
		$this->out( 'q' );
		$this->alpha( $alpha );
		$this->out( '/Pattern cs /P' . $n . ' scn ' . $area . ' f Q' );
	}

	/* ---------------------------------------------------------------- images */

	/**
	 * Draws an image file in a box.
	 *
	 * @param string $file Local path.
	 * @param float  $x    Left.
	 * @param float  $y    Top.
	 * @param float  $w    Width.
	 * @param float  $h    Height.
	 * @param string $fit  fill | contain | cover.
	 * @param bool   $gray   Grey version.
	 * @param bool   $invert Inverted colours (dark signatures on dark paper).
	 * @return bool
	 */
	public function image( $file, $x, $y, $w, $h, $fit = 'contain', $gray = false, $invert = false ) {
		$img = $this->load_image( $file, $gray, $invert );
		if ( ! $img || $w <= 0 || $h <= 0 ) {
			return false;
		}
		$iw = $img['w'];
		$ih = $img['h'];
		$dw = $w;
		$dh = $h;
		if ( 'contain' === $fit || 'cover' === $fit ) {
			$s  = 'contain' === $fit ? min( $w / $iw, $h / $ih ) : max( $w / $iw, $h / $ih );
			$dw = $iw * $s;
			$dh = $ih * $s;
		}
		$dx = $x + ( $w - $dw ) / 2;
		$dy = $y + ( $h - $dh ) / 2;
		$s  = 'q ';
		if ( 'cover' === $fit ) {
			$s .= self::n( $x ) . ' ' . self::n( $y ) . ' ' . self::n( $w ) . ' ' . self::n( $h ) . ' re W n ';
		}
		$this->out( $s . self::n( $dw ) . ' 0 0 ' . self::n( -$dh ) . ' ' . self::n( $dx ) . ' ' . self::n( $dy + $dh ) . ' cm /Im' . $img['n'] . ' Do Q' );
		return true;
	}

	/** Image size in pixels [ w, h ] or null. */
	public function image_size( $file ) {
		$img = $this->load_image( $file, false, false );
		return $img ? array( $img['w'], $img['h'] ) : null;
	}

	private function load_image( $file, $gray, $invert ) {
		$key = md5( (string) $file ) . ( $gray ? 'g' : '' ) . ( $invert ? 'i' : '' );
		if ( isset( $this->images[ $key ] ) ) {
			return $this->images[ $key ];
		}
		if ( ! is_string( $file ) || ! is_readable( $file ) || filesize( $file ) > 16 * 1024 * 1024 ) {
			return null;
		}
		$info = @getimagesize( $file ); // phpcs:ignore WordPress.PHP.NoSilencedErrors -- an unreadable image is skipped.
		if ( ! $info ) {
			return null;
		}
		$n   = count( $this->images ) + 1;
		$raw = (string) file_get_contents( $file ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- a local media file.
		$img = null;
		if ( ! $gray && ! $invert && IMAGETYPE_JPEG === $info[2] && ( ! isset( $info['channels'] ) || in_array( (int) $info['channels'], array( 1, 3 ), true ) ) ) {
			$img = array(
				'w'     => $info[0],
				'h'     => $info[1],
				'data'  => $raw,
				'dict'  => '/ColorSpace /' . ( 1 === (int) ( $info['channels'] ?? 3 ) ? 'DeviceGray' : 'DeviceRGB' ) . ' /BitsPerComponent 8 /Filter /DCTDecode',
				'smask' => '',
			);
		} elseif ( ! $gray && ! $invert && IMAGETYPE_PNG === $info[2] ) {
			$img = self::png_direct( $raw );
		}
		if ( ! $img ) {
			$img = self::gd_image( $raw, $gray, $invert );
		}
		if ( ! $img ) {
			return null;
		}
		$img['n']             = $n;
		$this->images[ $key ] = $img;
		return $img;
	}

	/** An 8-bit PNG without transparency, its data used as is (PNG predictors). */
	private static function png_direct( $raw ) {
		if ( strlen( $raw ) < 33 || "\x89PNG\r\n\x1a\n" !== substr( $raw, 0, 8 ) ) {
			return null;
		}
		$w     = unpack( 'N', $raw, 16 )[1];
		$h     = unpack( 'N', $raw, 20 )[1];
		$depth = ord( $raw[24] );
		$type  = ord( $raw[25] );
		if ( 8 !== $depth || 0 !== ord( $raw[28] ) || ! in_array( $type, array( 0, 2 ), true ) ) {
			return null;
		}
		$p    = 8;
		$idat = '';
		$len  = strlen( $raw );
		while ( $p + 8 <= $len ) {
			$l = unpack( 'N', $raw, $p )[1];
			$t = substr( $raw, $p + 4, 4 );
			if ( 'IDAT' === $t ) {
				$idat .= substr( $raw, $p + 8, $l );
			} elseif ( 'tRNS' === $t ) {
				return null;
			} elseif ( 'IEND' === $t ) {
				break;
			}
			$p += 12 + $l;
		}
		if ( '' === $idat ) {
			return null;
		}
		$colors = 2 === $type ? 3 : 1;
		return array(
			'w'     => $w,
			'h'     => $h,
			'data'  => $idat,
			'dict'  => '/ColorSpace /' . ( 3 === $colors ? 'DeviceRGB' : 'DeviceGray' ) . ' /BitsPerComponent 8 /Filter /FlateDecode /DecodeParms <</Predictor 15 /Colors ' . $colors . ' /BitsPerComponent 8 /Columns ' . $w . '>>',
			'smask' => '',
		);
	}

	/** Any image GD reads, as RGB (or grey) with an alpha mask when it has transparency. */
	private static function gd_image( $raw, $gray, $invert = false ) {
		if ( ! function_exists( 'imagecreatefromstring' ) ) {
			return null;
		}
		$im = @imagecreatefromstring( $raw ); // phpcs:ignore WordPress.PHP.NoSilencedErrors -- an unreadable image is skipped.
		if ( ! $im ) {
			return null;
		}
		if ( ! imageistruecolor( $im ) ) {
			imagepalettetotruecolor( $im );
		}
		$w = imagesx( $im );
		$h = imagesy( $im );
		// Big images are scaled down to keep the PDF light.
		if ( $w > 1800 || $h > 1800 ) {
			$s = 1800 / max( $w, $h );
			imagealphablending( $im, false );
			$sc = imagescale( $im, max( 1, (int) round( $w * $s ) ), max( 1, (int) round( $h * $s ) ), IMG_BICUBIC );
			if ( $sc ) {
				imagedestroy( $im );
				$im = $sc;
			}
			$w = imagesx( $im );
			$h = imagesy( $im );
		}
		$px    = '';
		$alpha = '';
		$has_a = false;
		for ( $j = 0; $j < $h; $j++ ) {
			$row  = '';
			$arow = '';
			for ( $i = 0; $i < $w; $i++ ) {
				$c = imagecolorat( $im, $i, $j );
				$r = ( $c >> 16 ) & 0xFF;
				$g = ( $c >> 8 ) & 0xFF;
				$b = $c & 0xFF;
				$a = ( $c >> 24 ) & 0x7F;
				if ( $invert ) {
					$r = 255 - $r;
					$g = 255 - $g;
					$b = 255 - $b;
				}
				if ( $gray ) {
					$row .= chr( (int) round( 0.2126 * $r + 0.7152 * $g + 0.0722 * $b ) );
				} else {
					$row .= chr( $r ) . chr( $g ) . chr( $b );
				}
				if ( $a ) {
					$has_a = true;
				}
				$arow .= chr( 255 - (int) round( $a * 255 / 127 ) );
			}
			$px    .= $row;
			$alpha .= $arow;
		}
		imagedestroy( $im );
		return array(
			'w'     => $w,
			'h'     => $h,
			'data'  => gzcompress( $px ),
			'dict'  => '/ColorSpace /' . ( $gray ? 'DeviceGray' : 'DeviceRGB' ) . ' /BitsPerComponent 8 /Filter /FlateDecode',
			'smask' => $has_a ? gzcompress( $alpha ) : '',
		);
	}

	/* ------------------------------------------------------------------ text */

	/** A font file for text (loaded once). */
	public function ttf( $file ) {
		if ( ! isset( $this->fonts[ $file ] ) ) {
			$this->fonts[ $file ] = array(
				'ttf'  => Ttf::load( $file ),
				'used' => array(),
				'n'    => count( $this->fonts ) + 1,
			);
		}
		return $this->fonts[ $file ]['ttf'];
	}

	/**
	 * Draws positioned glyphs of one font.
	 *
	 * @param string  $file   Font file.
	 * @param float   $size   Size in points.
	 * @param string  $color  Hex colour.
	 * @param float   $base   Baseline (y, down).
	 * @param array[] $glyphs [ g (glyph), x (left of the glyph), u (code points) ].
	 * @param float   $skew   Slant (0.25 for a synthetic italic).
	 */
	public function glyphs( $file, $size, $color, $base, array $glyphs, $skew = 0.0 ) {
		if ( ! $glyphs ) {
			return;
		}
		// Glyphs raised or lowered (marks, cursive joins) go out in groups of one height.
		$groups = array();
		foreach ( $glyphs as $gl ) {
			$y = round( (float) ( $gl['y'] ?? $base ), 3 );
			if ( ! $groups || end( $groups )['y'] !== $y ) {
				$groups[] = array(
					'y' => $y,
					'g' => array(),
				);
			}
			$groups[ count( $groups ) - 1 ]['g'][] = $gl;
		}
		if ( count( $groups ) > 1 || round( (float) $base, 3 ) !== $groups[0]['y'] ) {
			foreach ( $groups as $gr ) {
				$one = array_map(
					function ( $gl ) {
						unset( $gl['y'] );
						return $gl;
					},
					$gr['g']
				);
				$this->glyphs( $file, $size, $color, $gr['y'], $one, $skew );
			}
			return;
		}
		$this->ttf( $file );
		$f   = &$this->fonts[ $file ];
		$ttf = $f['ttf'];
		$x0  = $glyphs[0]['x'];
		$pen = $x0;
		$tj  = '';
		foreach ( $glyphs as $gl ) {
			$adj = ( $gl['x'] - $pen ) * 1000 / $size;
			if ( abs( $adj ) > 0.01 ) {
				$tj .= ' ' . self::n( -$adj ) . ' ';
			}
			$g = (int) $gl['g'];
			if ( ! isset( $f['used'][ $g ] ) ) {
				$f['used'][ $g ] = $gl['u'];
			}
			$tj .= '<' . sprintf( '%04X', $g ) . '>';
			$pen = $gl['x'] + $ttf->gadvance( $g ) * $size / 1000;
		}
		$this->out( 'BT ' . self::rgb( $color ) . ' rg /F' . $f['n'] . ' ' . self::n( $size ) . ' Tf 1 0 ' . self::n( $skew ) . ' -1 ' . self::n( $x0 ) . ' ' . self::n( $base ) . ' Tm [' . $tj . '] TJ ET' );
	}

	/**
	 * Draws one glyph with its own text matrix (text on a curve).
	 *
	 * @param string $file  Font file.
	 * @param float  $size  Size in points.
	 * @param string $color Hex colour.
	 * @param int    $g     Glyph.
	 * @param int[]  $u     Code points (for copying).
	 * @param array  $m     Text matrix [ a, b, c, d, e, f ] in page space (y down).
	 */
	public function glyph_at( $file, $size, $color, $g, array $u, array $m ) {
		$this->ttf( $file );
		$f = &$this->fonts[ $file ];
		if ( ! isset( $f['used'][ (int) $g ] ) ) {
			$f['used'][ (int) $g ] = $u;
		}
		$this->out( 'BT ' . self::rgb( $color ) . ' rg /F' . $f['n'] . ' ' . self::n( $size ) . ' Tf ' . implode( ' ', array_map( array( __CLASS__, 'n' ), $m ) ) . ' Tm <' . sprintf( '%04X', (int) $g ) . '> Tj ET' );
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
		$res_id  = $add( '' );
		// Fonts.
		$font_refs = array();
		foreach ( $this->fonts as $file => $f ) {
			if ( ! $f['used'] ) {
				continue;
			}
			$ttf   = $f['ttf'];
			$used  = $f['used'];
			$scale = 1000 / $ttf->units;
			ksort( $used );
			$sub  = $add( $stream( '', $ttf->subset( array_keys( $used ) ) ) );
			$name = strtoupper( substr( md5( $file . implode( ',', array_keys( $used ) ) ), 0, 6 ) );
			$name = strtr( $name, '0123456789', 'GHIJKLMNOP' ) . '+' . $ttf->name;
			$bbox = implode(
				' ',
				array_map(
					function ( $v ) use ( $scale ) {
						return (int) round( $v * $scale );
					},
					$ttf->bbox
				)
			);
			$desc = $add( '<</Type /FontDescriptor /FontName /' . $name . ' /Flags 4 /FontBBox [' . $bbox . '] /ItalicAngle 0 /Ascent ' . (int) round( $ttf->ascent * $scale ) . ' /Descent ' . (int) round( $ttf->descent * $scale ) . ' /CapHeight ' . (int) round( $ttf->cap * $scale ) . ' /StemV 80 /FontFile2 ' . $sub . ' 0 R>>' );
			$w    = '';
			foreach ( $used as $g => $c ) {
				$w .= $g . ' [' . self::n( $ttf->gadvance( $g ) ) . '] ';
			}
			$cid  = $add( '<</Type /Font /Subtype /CIDFontType2 /BaseFont /' . $name . ' /CIDSystemInfo <</Registry (Adobe) /Ordering (Identity) /Supplement 0>> /FontDescriptor ' . $desc . ' 0 R /DW 0 /W [' . $w . '] /CIDToGIDMap /Identity>>' );
			$cmap = "/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo <</Registry (Adobe) /Ordering (UCS) /Supplement 0>> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n";
			foreach ( array_chunk( $used, 100, true ) as $chunk ) {
				$cmap .= count( $chunk ) . " beginbfchar\n";
				foreach ( $chunk as $g => $cps ) {
					$u     = mb_convert_encoding( Text::utf8( self::base_letters( (array) $cps ) ), 'UTF-16BE', 'UTF-8' );
					$cmap .= sprintf( '<%04X> <%s>', $g, strtoupper( bin2hex( $u ) ) ) . "\n";
				}
				$cmap .= "endbfchar\n";
			}
			$cmap                .= "endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend";
			$tu                   = $add( $stream( '', $cmap ) );
			$font_refs[ $f['n'] ] = $add( '<</Type /Font /Subtype /Type0 /BaseFont /' . $name . ' /Encoding /Identity-H /DescendantFonts [' . $cid . ' 0 R] /ToUnicode ' . $tu . ' 0 R>>' );
		}
		// Images.
		$xobj = array();
		foreach ( $this->images as $img ) {
			$smask = '';
			if ( '' !== $img['smask'] ) {
				$sm    = $add( $stream( '/Type /XObject /Subtype /Image /Width ' . $img['w'] . ' /Height ' . $img['h'] . ' /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode', $img['smask'], false ) );
				$smask = ' /SMask ' . $sm . ' 0 R';
			}
			$xobj[ 'Im' . $img['n'] ] = $add( $stream( '/Type /XObject /Subtype /Image /Width ' . $img['w'] . ' /Height ' . $img['h'] . ' ' . $img['dict'] . $smask, $img['data'], false ) );
		}
		// Groups.
		$big = self::n( -$this->w ) . ' ' . self::n( -$this->h ) . ' ' . self::n( 2 * $this->w ) . ' ' . self::n( 2 * $this->h );
		foreach ( $this->forms as $n => $content ) {
			$xobj[ 'Fm' . $n ] = $add( $stream( '/Type /XObject /Subtype /Form /BBox [' . $big . '] /Group <</S /Transparency /CS /DeviceRGB>> /Resources ' . $res_id . ' 0 R', $content ) );
		}
		// Patterns (tile space: y down from the top left of the page).
		$pat = array();
		foreach ( $this->patterns as $n => $p ) {
			$pat[ 'P' . $n ] = $add( $stream( '/Type /Pattern /PatternType 1 /PaintType 1 /TilingType 1 /BBox [0 0 ' . self::n( $p[0] ) . ' ' . self::n( $p[1] ) . '] /XStep ' . self::n( $p[0] ) . ' /YStep ' . self::n( $p[1] ) . ' /Matrix [1 0 0 -1 0 ' . self::n( $this->h ) . '] /Resources <<>>', $p[2] ) );
		}
		$dict = function ( array $refs, $prefix = '' ) {
			$s = '';
			foreach ( $refs as $k => $ref ) {
				$s .= '/' . $prefix . $k . ' ' . $ref . ' 0 R ';
			}
			return '<<' . $s . '>>';
		};
		$res  = '<</ProcSet [/PDF /Text /ImageB /ImageC]';
		if ( $font_refs ) {
			$res .= ' /Font ' . $dict( $font_refs, 'F' );
		}
		if ( $xobj ) {
			$res .= ' /XObject ' . $dict( $xobj );
		}
		if ( $pat ) {
			$res .= ' /Pattern ' . $dict( $pat );
		}
		if ( $this->gstates ) {
			$res .= ' /ExtGState <<';
			foreach ( $this->gstates as $key => $n ) {
				list( $ca, $sa ) = explode( '/', $key );
				$res            .= '/GS' . $n . ' <</Type /ExtGState /ca ' . $ca . ' /CA ' . $sa . '>> ';
			}
			$res .= '>>';
		}
		$res                .= '>>';
		$objs[ $res_id - 1 ] = $res;
		$kids                = array();
		foreach ( $this->pages ? $this->pages : array( '' ) as $content ) {
			$c      = $add( $stream( '', $content ) );
			$kids[] = $add( '<</Type /Page /Parent ' . $pages . ' 0 R /MediaBox [0 0 ' . self::n( $this->w ) . ' ' . self::n( $this->h ) . '] /Resources ' . $res_id . ' 0 R /Contents ' . $c . ' 0 R /Group <</S /Transparency /CS /DeviceRGB>>>>' );
		}
		$objs[ $pages - 1 ]   = '<</Type /Pages /Kids [' . implode( ' 0 R ', $kids ) . ' 0 R] /Count ' . count( $kids ) . '>>';
		$objs[ $catalog - 1 ] = '<</Type /Catalog /Pages ' . $pages . ' 0 R>>';
		$info                 = $add( '<</Producer (Yalla Certificates) /Title <FEFF' . strtoupper( bin2hex( (string) mb_convert_encoding( $this->title, 'UTF-16BE', 'UTF-8' ) ) ) . '> /CreationDate (D:' . gmdate( 'YmdHis' ) . 'Z)>>' );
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

	/** The letters behind Arabic presentation forms (for copying text). */
	private static function base_letters( array $cps ) {
		static $rev = null;
		if ( null === $rev ) {
			$rev = array();
			foreach ( Text::FORMS as $base => $forms ) {
				foreach ( $forms as $f ) {
					if ( $f !== $base ) {
						$rev[ $f ] = array( $base );
					}
				}
			}
			foreach ( Text::LAM_ALEF as $alef => $forms ) {
				foreach ( $forms as $f ) {
					$rev[ $f ] = array( 0x0644, $alef );
				}
			}
		}
		$out = array();
		foreach ( $cps as $c ) {
			foreach ( $rev[ $c ] ?? array( $c ) as $b ) {
				$out[] = $b;
			}
		}
		return $out;
	}
}
