<?php
/**
 * Minimal PDF reader for stamping: cross-reference tables and streams,
 * object streams, and the object syntax. It never rewrites the original
 * bytes, so the stamper can append an incremental update.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Protection;

defined( 'ABSPATH' ) || exit;

/** A /Name, kept in its source spelling. */
final class Pdf_Name {
	public $v;
	public function __construct( $v ) {
		$this->v = $v;
	}
}

/** An indirect reference "n g R". */
final class Pdf_Ref {
	public $n;
	public $g;
	public function __construct( $n, $g ) {
		$this->n = (int) $n;
		$this->g = (int) $g;
	}
}

/** A string, kept exactly as written ((...) or <...>). */
final class Pdf_Raw {
	public $v;
	public function __construct( $v ) {
		$this->v = $v;
	}
}

/** A dictionary; stream data (if any) is kept beside it. */
final class Pdf_Dict {
	/** @var array<string,mixed> */
	public $v = array();
	/** @var string|null Raw (still encoded) stream bytes. */
	public $stream = null;

	public function get( $k ) {
		return isset( $this->v[ $k ] ) ? $this->v[ $k ] : null;
	}
}

final class Pdf_Reader {

	/** @var string */
	public $data;
	/** @var array<int,array{0:int,1:int,2:int}> n => [type, offset|stream, index] */
	public $xref = array();
	/** @var Pdf_Dict */
	public $trailer;
	/** @var int Offset of the newest cross-reference section. */
	public $startxref = 0;
	/** @var bool Newest section is a cross-reference stream. */
	public $xref_is_stream = false;

	/** @var array<int,mixed> */
	private $cache = array();
	/** @var array<int,array<int,int>> objstm => [n => offset] */
	private $objstm = array();
	/** @var array<int,string> */
	private $objstm_data = array();
	/** @var int */
	private $pos = 0;

	const WS    = " \t\r\n\f\0";
	const DELIM = '()<>[]{}/%';

	/**
	 * @param string $data PDF bytes.
	 * @throws \RuntimeException When the file cannot be read.
	 */
	public function __construct( $data ) {
		$this->data = $data;
		$tail       = substr( $data, -2048 );
		if ( ! preg_match_all( '/startxref\s+(\d+)/', $tail, $m ) ) {
			throw new \RuntimeException( 'No startxref' );
		}
		$this->startxref = (int) end( $m[1] );
		$seen            = array();
		$offset          = $this->startxref;
		$first           = true;
		while ( null !== $offset && ! isset( $seen[ $offset ] ) && count( $seen ) < 200 ) {
			$seen[ $offset ] = true;
			$trailer         = $this->read_section( $offset, $first );
			if ( $first ) {
				$this->trailer = $trailer;
				$first         = false;
			}
			if ( $trailer->get( 'XRefStm' ) !== null ) {
				$this->read_section( (int) $trailer->get( 'XRefStm' ), false );
			}
			$prev   = $trailer->get( 'Prev' );
			$offset = null !== $prev ? (int) $prev : null;
		}
		if ( ! $this->trailer || ! $this->trailer->get( 'Root' ) ) {
			throw new \RuntimeException( 'No document catalog' );
		}
	}

	/* ------------------------------------------------------------- xref */

	private function read_section( $offset, $is_newest ) {
		$this->pos = $offset;
		$this->skip_ws();
		if ( 'xref' === substr( $this->data, $this->pos, 4 ) ) {
			$this->pos += 4;
			while ( true ) {
				$this->skip_ws();
				if ( 'trailer' === substr( $this->data, $this->pos, 7 ) ) {
					$this->pos += 7;
					return $this->parse();
				}
				$start = (int) $this->token();
				$count = (int) $this->token();
				$this->skip_ws();
				for ( $i = 0; $i < $count; $i++ ) {
					$line = substr( $this->data, $this->pos, 20 );
					if ( ! preg_match( '/^(\d{10}) (\d{5}) ([nf])/', $line, $e ) ) {
						// Some writers use 19-byte lines; re-sync on the next entry.
						if ( preg_match( '/\G\s*(\d{10}) (\d{5}) ([nf])[ \r\n]*/', $this->data, $e2, 0, $this->pos ) ) {
							$this->pos += strlen( $e2[0] );
							$e          = $e2;
						} else {
							throw new \RuntimeException( 'Bad xref entry' );
						}
					} else {
						$this->pos += 20;
					}
					$n = $start + $i;
					if ( ! isset( $this->xref[ $n ] ) ) {
						$this->xref[ $n ] = 'n' === $e[3] ? array( 1, (int) $e[1], (int) $e[2] ) : array( 0, 0, 0 );
					}
				}
			}
		}
		// Cross-reference stream: "n g obj << /Type /XRef ... >> stream".
		if ( $is_newest ) {
			$this->xref_is_stream = true;
		}
		$this->token();
		$this->token();
		$kw = $this->token();
		if ( 'obj' !== $kw ) {
			throw new \RuntimeException( 'Bad xref offset' );
		}
		$dict = $this->parse_object_body();
		if ( ! $dict instanceof Pdf_Dict ) {
			throw new \RuntimeException( 'Bad xref stream' );
		}
		$raw  = $this->decode( $dict );
		$w    = $this->resolve( $dict->get( 'W' ) );
		$size = (int) $this->resolve( $dict->get( 'Size' ) );
		$idx  = $dict->get( 'Index' );
		$idx  = is_array( $idx ) ? array_map( 'intval', $idx ) : array( 0, $size );
		$w    = array_map( 'intval', (array) $w );
		$rowl = array_sum( $w );
		$p    = 0;
		for ( $k = 0; $k + 1 < count( $idx ); $k += 2 ) {
			for ( $i = 0; $i < $idx[ $k + 1 ]; $i++ ) {
				$f = array();
				$q = $p;
				foreach ( $w as $j => $len ) {
					$v = 0;
					for ( $b = 0; $b < $len; $b++ ) {
						$v = ( $v << 8 ) | ord( $raw[ $q++ ] ?? "\0" );
					}
					$f[ $j ] = 0 === $len && 0 === $j ? 1 : $v;
				}
				$p += $rowl;
				$n  = $idx[ $k ] + $i;
				if ( ! isset( $this->xref[ $n ] ) ) {
					$this->xref[ $n ] = array( (int) $f[0], (int) ( $f[1] ?? 0 ), (int) ( $f[2] ?? 0 ) );
				}
			}
		}
		return $dict;
	}

	/* ------------------------------------------------------------ objects */

	/** Follows references until a direct value. */
	public function resolve( $v, $depth = 0 ) {
		while ( $v instanceof Pdf_Ref && $depth++ < 32 ) {
			$v = $this->obj( $v->n );
		}
		return $v;
	}

	public function obj( $n ) {
		if ( array_key_exists( $n, $this->cache ) ) {
			return $this->cache[ $n ];
		}
		$this->cache[ $n ] = null;
		if ( ! isset( $this->xref[ $n ] ) ) {
			return null;
		}
		list( $type, $a, $b ) = $this->xref[ $n ];
		$val                  = null;
		if ( 1 === $type ) {
			$this->pos = $a;
			$this->token();
			$this->token();
			if ( 'obj' === $this->token() ) {
				$val = $this->parse_object_body();
			}
		} elseif ( 2 === $type ) {
			$val = $this->from_objstm( $a, $n );
		}
		$this->cache[ $n ] = $val;
		return $val;
	}

	private function from_objstm( $stm, $n ) {
		if ( ! isset( $this->objstm[ $stm ] ) ) {
			$s = $this->obj( $stm );
			if ( ! $s instanceof Pdf_Dict ) {
				return null;
			}
			$data  = $this->decode( $s );
			$count = (int) $this->resolve( $s->get( 'N' ) );
			$first = (int) $this->resolve( $s->get( 'First' ) );
			$nums  = preg_split( '/\s+/', trim( substr( $data, 0, $first ) ) );
			$map   = array();
			for ( $i = 0; $i < $count; $i++ ) {
				$map[ (int) $nums[ 2 * $i ] ] = $first + (int) $nums[ 2 * $i + 1 ];
			}
			$this->objstm[ $stm ]      = $map;
			$this->objstm_data[ $stm ] = $data;
		}
		if ( ! isset( $this->objstm[ $stm ][ $n ] ) ) {
			return null;
		}
		$saved                          = array( $this->data, $this->pos );
		$this->data                     = $this->objstm_data[ $stm ];
		$this->pos                      = $this->objstm[ $stm ][ $n ];
		$val                            = $this->parse();
		list( $this->data, $this->pos ) = $saved;
		return $val;
	}

	/** Parses a value and, when followed by "stream", its raw data. */
	private function parse_object_body() {
		$val  = $this->parse();
		$save = $this->pos;
		$this->skip_ws();
		if ( $val instanceof Pdf_Dict && 'stream' === substr( $this->data, $this->pos, 6 ) ) {
			$this->pos += 6;
			if ( "\r\n" === substr( $this->data, $this->pos, 2 ) ) {
				$this->pos += 2;
			} elseif ( "\n" === $this->data[ $this->pos ] || "\r" === $this->data[ $this->pos ] ) {
				++$this->pos;
			}
			$start = $this->pos;
			$len   = $val->get( 'Length' );
			if ( $len instanceof Pdf_Ref ) {
				$keep      = array( $this->pos );
				$len       = $this->resolve( $len );
				$this->pos = $keep[0];
			}
			$len = (int) $len;
			if ( $len <= 0 || false === strpos( substr( $this->data, $start + $len, 24 ), 'endstream' ) ) {
				// Wrong /Length: fall back to the "endstream" keyword.
				$end = strpos( $this->data, 'endstream', $start );
				$len = false === $end ? 0 : strlen( rtrim( substr( $this->data, $start, $end - $start ), "\r\n" ) );
			}
			$val->stream = substr( $this->data, $start, $len );
		} else {
			$this->pos = $save;
		}
		return $val;
	}

	/** Decoded stream data (FlateDecode with PNG predictors). */
	public function decode( Pdf_Dict $d ) {
		$data    = (string) $d->stream;
		$filters = $this->resolve( $d->get( 'Filter' ) );
		$filters = null === $filters ? array() : ( is_array( $filters ) ? $filters : array( $filters ) );
		$parms   = $this->resolve( $d->get( 'DecodeParms' ) );
		foreach ( $filters as $i => $f ) {
			$name = $f instanceof Pdf_Name ? $f->v : '';
			if ( 'FlateDecode' !== $name && 'Fl' !== $name ) {
				throw new \RuntimeException( esc_html( 'Unsupported filter ' . $name ) );
			}
			$out = @gzuncompress( $data ); // phpcs:ignore WordPress.PHP.NoSilencedErrors
			if ( false === $out ) {
				$out = @gzinflate( substr( $data, 2 ) ); // phpcs:ignore WordPress.PHP.NoSilencedErrors
			}
			if ( false === $out ) {
				throw new \RuntimeException( 'Bad compressed data' );
			}
			$data = $out;
			$p    = is_array( $parms ) ? $this->resolve( $parms[ $i ] ?? null ) : $parms;
			if ( $p instanceof Pdf_Dict && (int) $p->get( 'Predictor' ) >= 10 ) {
				$data = self::unpredict( $data, max( 1, (int) ( $p->get( 'Columns' ) ?? 1 ) ) );
			}
		}
		return $data;
	}

	private static function unpredict( $data, $cols ) {
		$out  = '';
		$prev = str_repeat( "\0", $cols );
		$row  = $cols + 1;
		for ( $i = 0; $i + $row <= strlen( $data ); $i += $row ) {
			$type = ord( $data[ $i ] );
			$line = substr( $data, $i + 1, $cols );
			$cur  = '';
			for ( $j = 0; $j < $cols; $j++ ) {
				$x = ord( $line[ $j ] );
				$a = $j > 0 ? ord( $cur[ $j - 1 ] ) : 0;
				$b = ord( $prev[ $j ] );
				$c = $j > 0 ? ord( $prev[ $j - 1 ] ) : 0;
				switch ( $type ) {
					case 1:
						$x += $a;
						break;
					case 2:
						$x += $b;
						break;
					case 3:
						$x += intdiv( $a + $b, 2 );
						break;
					case 4:
						$pa = abs( $b - $c );
						$pb = abs( $a - $c );
						$pc = abs( $a + $b - 2 * $c );
						$x += ( $pa <= $pb && $pa <= $pc ) ? $a : ( $pb <= $pc ? $b : $c );
						break;
				}
				$cur .= chr( $x & 255 );
			}
			$out .= $cur;
			$prev = $cur;
		}
		return $out;
	}

	/* -------------------------------------------------------------- lexer */

	private function skip_ws() {
		$len = strlen( $this->data );
		while ( $this->pos < $len ) {
			$c = $this->data[ $this->pos ];
			if ( '%' === $c ) {
				while ( $this->pos < $len && "\n" !== $this->data[ $this->pos ] && "\r" !== $this->data[ $this->pos ] ) {
					++$this->pos;
				}
			} elseif ( false !== strpos( self::WS, $c ) ) {
				++$this->pos;
			} else {
				break;
			}
		}
	}

	/** Next regular token (number, keyword). */
	private function token() {
		$this->skip_ws();
		$start = $this->pos;
		$len   = strlen( $this->data );
		while ( $this->pos < $len && false === strpos( self::WS . self::DELIM, $this->data[ $this->pos ] ) ) {
			++$this->pos;
		}
		return substr( $this->data, $start, $this->pos - $start );
	}

	/** Parses one value at the cursor. */
	public function parse() {
		$this->skip_ws();
		$d = $this->data;
		$c = $d[ $this->pos ] ?? '';
		if ( '<' === $c && '<' === ( $d[ $this->pos + 1 ] ?? '' ) ) {
			$this->pos += 2;
			$dict       = new Pdf_Dict();
			while ( true ) {
				$this->skip_ws();
				if ( '>' === ( $d[ $this->pos ] ?? '>' ) ) {
					$this->pos += 2;
					return $dict;
				}
				$key = $this->parse();
				if ( ! $key instanceof Pdf_Name ) {
					throw new \RuntimeException( 'Bad dictionary' );
				}
				$dict->v[ $key->v ] = $this->parse();
			}
		}
		if ( '[' === $c ) {
			++$this->pos;
			$arr = array();
			while ( true ) {
				$this->skip_ws();
				if ( ']' === ( $d[ $this->pos ] ?? ']' ) ) {
					++$this->pos;
					return $arr;
				}
				$arr[] = $this->parse();
			}
		}
		if ( '/' === $c ) {
			++$this->pos;
			$start = $this->pos;
			while ( $this->pos < strlen( $d ) && false === strpos( self::WS . self::DELIM, $d[ $this->pos ] ) ) {
				++$this->pos;
			}
			return new Pdf_Name( substr( $d, $start, $this->pos - $start ) );
		}
		if ( '(' === $c ) {
			$start = $this->pos++;
			$depth = 1;
			while ( $depth > 0 && $this->pos < strlen( $d ) ) {
				$ch = $d[ $this->pos++ ];
				if ( '\\' === $ch ) {
					++$this->pos;
				} elseif ( '(' === $ch ) {
					++$depth;
				} elseif ( ')' === $ch ) {
					--$depth;
				}
			}
			return new Pdf_Raw( substr( $d, $start, $this->pos - $start ) );
		}
		if ( '<' === $c ) {
			$end       = strpos( $d, '>', $this->pos );
			$raw       = substr( $d, $this->pos, $end - $this->pos + 1 );
			$this->pos = $end + 1;
			return new Pdf_Raw( $raw );
		}
		$tok = $this->token();
		if ( '' === $tok ) {
			++$this->pos;
			return null;
		}
		if ( is_numeric( $tok ) ) {
			// "n g R" reference?
			if ( ctype_digit( $tok ) ) {
				$save = $this->pos;
				$g    = $this->token();
				if ( ctype_digit( $g ) && 'R' === $this->token() ) {
					return new Pdf_Ref( $tok, $g );
				}
				$this->pos = $save;
				return (int) $tok;
			}
			return (float) $tok;
		}
		if ( 'true' === $tok || 'false' === $tok ) {
			return 'true' === $tok;
		}
		return null;
	}

	/* ------------------------------------------------------------ writing */

	public static function write( $v ) {
		if ( $v instanceof Pdf_Dict ) {
			$s = '<<';
			foreach ( $v->v as $k => $x ) {
				$s .= '/' . $k . ' ' . self::write( $x ) . ' ';
			}
			return $s . '>>';
		}
		if ( is_array( $v ) ) {
			return '[' . implode( ' ', array_map( array( __CLASS__, 'write' ), $v ) ) . ']';
		}
		if ( $v instanceof Pdf_Name ) {
			return '/' . $v->v;
		}
		if ( $v instanceof Pdf_Ref ) {
			return $v->n . ' ' . $v->g . ' R';
		}
		if ( $v instanceof Pdf_Raw ) {
			return $v->v;
		}
		if ( is_bool( $v ) ) {
			return $v ? 'true' : 'false';
		}
		if ( is_int( $v ) ) {
			return (string) $v;
		}
		if ( is_float( $v ) ) {
			return rtrim( rtrim( number_format( $v, 4, '.', '' ), '0' ), '.' );
		}
		return 'null';
	}
}
