<?php
/**
 * The bundled icon set (icons.json): Material Symbols Rounded paths for
 * certificate icons and seals, with search tags.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner\Icons;

defined( 'ABSPATH' ) || exit;

final class Icons {

	/** @var array|null icons.json. */
	private static $all = null;

	/**
	 * Every icon: name => d (outlined path), f (filled path, when different), vb (view box), tags.
	 *
	 * @return array<string,array>
	 */
	public static function all() {
		if ( null === self::$all ) {
			$json      = json_decode( (string) file_get_contents( __DIR__ . '/icons.json' ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- a bundled file.
			self::$all = is_array( $json ) ? $json : array();
		}
		return self::$all;
	}

	/** Icon names. */
	public static function names() {
		return array_keys( self::all() );
	}

	public static function exists( $name ) {
		return isset( self::all()[ (string) $name ] );
	}

	/**
	 * One icon's path and view box.
	 *
	 * @param string $name Icon name.
	 * @param bool   $fill Filled form.
	 * @return array{d:string,vb:float[]}|null
	 */
	public static function get( $name, $fill = false ) {
		$i = self::all()[ (string) $name ] ?? null;
		if ( ! $i ) {
			return null;
		}
		return array(
			'd'  => $fill && ! empty( $i['f'] ) ? $i['f'] : $i['d'],
			'vb' => array_map( 'floatval', preg_split( '/[\s,]+/', trim( $i['vb'] ) ) ),
		);
	}

	/**
	 * Names whose name or tags contain a word.
	 *
	 * @param string $q Search words.
	 * @return string[]
	 */
	public static function search( $q ) {
		$q = strtolower( trim( (string) $q ) );
		if ( '' === $q ) {
			return self::names();
		}
		$out = array();
		foreach ( self::all() as $name => $i ) {
			$hay = $name . ' ' . implode( ' ', (array) ( $i['tags'] ?? array() ) );
			if ( false !== strpos( $hay, $q ) ) {
				$out[] = $name;
			}
		}
		return $out;
	}

	/**
	 * An icon as SVG markup.
	 *
	 * @param string $name  Icon name.
	 * @param string $color Colour (#RRGGBB or currentColor).
	 * @param bool   $fill  Filled form.
	 * @return string
	 */
	public static function svg( $name, $color = 'currentColor', $fill = false ) {
		$i = self::get( $name, $fill );
		if ( ! $i ) {
			return '';
		}
		$c = preg_match( '/^#[0-9a-f]{6}$/i', (string) $color ) ? $color : 'currentColor';
		return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' . esc_attr( implode( ' ', $i['vb'] ) ) . '" aria-hidden="true" focusable="false"><path fill="' . esc_attr( $c ) . '" d="' . esc_attr( $i['d'] ) . '"/></svg>';
	}

	/**
	 * A page UI icon (ui.json: verified, download, share, link, content_copy, search, mail…) as inline SVG.
	 *
	 * @param string $name Icon name.
	 * @param int    $size Size in pixels.
	 * @param bool   $fill Filled form.
	 * @return string
	 */
	public static function ui( $name, $size = 20, $fill = false ) {
		static $ui = null;
		if ( null === $ui ) {
			$json = json_decode( (string) file_get_contents( __DIR__ . '/ui.json' ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- a bundled file.
			$ui   = is_array( $json ) ? $json : array();
		}
		$i = $ui[ (string) $name ] ?? ( self::all()[ (string) $name ] ?? null );
		if ( ! $i ) {
			return '';
		}
		$d = $fill && ! empty( $i['f'] ) ? $i['f'] : $i['d'];
		return '<svg class="ycd-ic" width="' . (int) $size . '" height="' . (int) $size . '" viewBox="' . esc_attr( $i['vb'] ) . '" aria-hidden="true" focusable="false"><path fill="currentColor" d="' . esc_attr( $d ) . '"/></svg>';
	}
}
