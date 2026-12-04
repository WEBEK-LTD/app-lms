<?php
/**
 * The bundled certificate fonts (fonts.json): files for the PDF, @font-face
 * rules and font stacks for the page and the editor, so all three use the
 * same letters.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner\Fonts;

defined( 'ABSPATH' ) || exit;

final class Fonts {

	const DEFAULT_KEY = 'ibm-plex-sans-arabic';

	/** @var array|null fonts.json. */
	private static $all = null;

	/**
	 * Every font: key => label, regular, bold, scripts, css_family, style, fallback, license.
	 *
	 * @return array<string,array>
	 */
	public static function all() {
		if ( null === self::$all ) {
			$json      = json_decode( (string) file_get_contents( __DIR__ . '/fonts.json' ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- a bundled file.
			self::$all = is_array( $json ) ? $json : array();
		}
		return self::$all;
	}

	/** Is this a bundled font key? */
	public static function exists( $key ) {
		return isset( self::all()[ (string) $key ] );
	}

	/** A known key ('' or unknown: the default). */
	public static function key( $key ) {
		$key = (string) $key;
		if ( self::exists( $key ) ) {
			return $key;
		}
		$from = self::from_name( $key );
		return '' !== $from ? $from : self::DEFAULT_KEY;
	}

	/**
	 * The bundled font closest to a font family name (templates made before the
	 * designer used family names).
	 *
	 * @param string $name Family name.
	 * @return string Key or ''.
	 */
	public static function from_name( $name ) {
		$n = strtolower( trim( (string) $name, " '\"" ) );
		if ( '' === $n ) {
			return '';
		}
		foreach ( self::all() as $k => $f ) {
			if ( strtolower( $f['label'] ) === $n || $k === $n ) {
				return $k;
			}
		}
		$map = array(
			'naskh'      => 'noto-naskh-arabic',
			'amiri'      => 'amiri',
			'cairo'      => 'cairo',
			'playfair'   => 'playfair',
			'serif'      => 'playfair',
			'garamond'   => 'playfair',
			'georgia'    => 'playfair',
			'kufi'       => 'cairo',
			'alexandria' => 'cairo',
			'readex'     => 'cairo',
			'plex'       => 'ibm-plex-sans-arabic',
			'inter'      => 'inter',
			'grotesk'    => 'inter',
			'dejavu'     => 'dejavu',
		);
		foreach ( $map as $needle => $k ) {
			if ( false !== strpos( $n, $needle ) ) {
				return $k;
			}
		}
		return '';
	}

	/** Is this weight drawn with the bold file? (600 and up, as browsers pick it.) */
	public static function is_bold( $weight ) {
		return (int) $weight >= 600;
	}

	/** Local file of a font (regular or bold). */
	public static function file( $key, $bold = false ) {
		$f = self::all()[ self::key( $key ) ] ?? null;
		return $f ? __DIR__ . '/' . ( $bold ? $f['bold'] : $f['regular'] ) : '';
	}

	/**
	 * A font and its fallbacks, in the order the page's font stack uses them.
	 *
	 * @param string $key Font key.
	 * @return string[] Keys.
	 */
	public static function chain( $key ) {
		$key = self::key( $key );
		$out = array( $key );
		foreach ( (array) ( self::all()[ $key ]['fallback'] ?? array() ) as $k ) {
			if ( self::exists( $k ) && ! in_array( $k, $out, true ) ) {
				$out[] = $k;
			}
		}
		if ( ! in_array( 'dejavu', $out, true ) ) {
			$out[] = 'dejavu';
		}
		return $out;
	}

	/** CSS font-family list of a font and its fallbacks. */
	public static function stack( $key ) {
		$out = array();
		foreach ( self::chain( $key ) as $k ) {
			$out[] = "'" . self::all()[ $k ]['css_family'] . "'";
		}
		return implode( ',', $out );
	}

	/** Address of a font file. */
	public static function url( $key, $bold = false ) {
		$f = self::all()[ self::key( $key ) ] ?? null;
		if ( ! $f || ! function_exists( 'plugins_url' ) ) {
			return '';
		}
		return plugins_url( $bold ? $f['bold'] : $f['regular'], __FILE__ );
	}

	/**
	 * @font-face rules for fonts and their fallbacks.
	 *
	 * @param string[]|null $keys    Keys (null: every font).
	 * @param string        $display font-display value.
	 * @return string CSS.
	 */
	public static function css( $keys = null, $display = 'block' ) {
		$want = array();
		foreach ( null === $keys ? array_keys( self::all() ) : (array) $keys as $k ) {
			foreach ( self::chain( $k ) as $c ) {
				$want[ $c ] = true;
			}
		}
		$display = in_array( $display, array( 'auto', 'block', 'swap', 'fallback', 'optional' ), true ) ? $display : 'block';
		$css     = '';
		foreach ( array_keys( $want ) as $k ) {
			$f = self::all()[ $k ];
			foreach ( array(
				400 => false,
				700 => true,
			) as $w => $bold ) {
				$css .= "@font-face{font-family:'" . $f['css_family'] . "';src:url('" . esc_url_raw( self::url( $k, $bold ) ) . "') format('truetype');font-weight:" . $w . ';font-style:normal;font-display:' . $display . '}';
			}
		}
		return $css;
	}

	/**
	 * For pickers: key => [ label, scripts, style, css_family, stack, regular, bold ] (addresses).
	 *
	 * @return array<string,array>
	 */
	public static function choices() {
		$out = array();
		foreach ( self::all() as $k => $f ) {
			$out[ $k ] = array(
				'label'      => $f['label'],
				'scripts'    => $f['scripts'],
				'style'      => $f['style'],
				'css_family' => $f['css_family'],
				'stack'      => self::stack( $k ),
				'regular'    => self::url( $k, false ),
				'bold'       => self::url( $k, true ),
			);
		}
		return $out;
	}
}
