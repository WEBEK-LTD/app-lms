<?php
/**
 * Certificate template format (v2) and its validation.
 *
 * Every template that is saved, copied from a ready design or migrated from
 * the Yalla LMS v1 builder goes through Schema::clean(): unknown keys are
 * dropped, numbers are clamped and rounded, colours must be #RRGGBB, ids and
 * keys must match fixed patterns, images must be image attachments and texts
 * are plain text (no HTML).
 *
 * Geometry (the editor's canvas, the HTML renderer and the PDF all follow it;
 * assets/editor/render.js is the reference implementation):
 *
 * - Canvas: A4 210 × 297 mm or Letter 215.9 × 279.4 mm, turned by orient.
 *   W and H below are the canvas width and height.
 * - x, w are percent of W; y, h are percent of H. The box is drawn from its
 *   top-left corner, then turned by rot degrees (clockwise) around its centre.
 * - Every other length is percent of W ("cw"): text size, stroke_w, line
 *   width, border_w, radius (rect and image corners), signature text size.
 * - opacity 0..100. Elements are drawn by z, then by their order; hidden
 *   elements are not drawn.
 * - text: block of lines inside the box, wrapped at the box width, aligned
 *   left|center|right, placed top|middle|bottom (valign). line is the line
 *   height × 100 (120 = 1.2), spacing is letter spacing in thousandths of the
 *   font size, upper = upper case. dir auto takes the first strong letter.
 * - rect / ellipse: fill and stroke ('' = none); the stroke sits inside the box.
 * - line: a stroke of width cw across the middle of the box, along its width.
 * - image / logo / signature image: fit contain|cover inside the box.
 * - icon / qr / seal: a square of the box's shorter side, centred.
 * - frame.width is in thousandths of W (0..40), frame.inset in percent of W.
 * - bg.pattern_opacity 0..100.
 *
 * Ready designs may point at their bundled pictures with "asset" (a file name
 * in designs/assets/) on bg and on image elements instead of an attachment.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner;

defined( 'ABSPATH' ) || exit;

final class Schema {

	const VERSION = 2;

	const TYPES = array( 'text', 'image', 'logo', 'icon', 'rect', 'ellipse', 'line', 'qr', 'signature', 'seal' );

	const VARS = array( 'student_name', 'course_title', 'exam_title', 'title', 'date', 'grade', 'score', 'code', 'instructor', 'signature', 'site_name', 'verify_url', 'issue_date_long' );

	/** Bundled fonts: key => name. More may come from fonts/fonts.json. */
	const FONTS = array(
		'ibm-plex-sans-arabic' => 'IBM Plex Sans Arabic',
		'noto-naskh-arabic'    => 'Noto Naskh Arabic',
		'amiri'                => 'Amiri',
		'cairo'                => 'Cairo',
		'inter'                => 'Inter',
		'playfair'             => 'Playfair Display',
		'dejavu'               => 'DejaVu Sans',
	);

	const PATTERNS = array( 'none', 'dots', 'lines', 'grid', 'guilloche', 'waves' );

	const FRAMES = array( 'none', 'thin', 'double', 'corners', 'ornate', 'inset' );

	const MAX_ELEMENTS = 200;

	/**
	 * Font keys a template may use.
	 *
	 * @return string[]
	 */
	public static function font_keys() {
		static $keys = null;
		if ( null === $keys ) {
			$keys = array_keys( self::FONTS );
			$file = __DIR__ . '/fonts/fonts.json';
			if ( is_readable( $file ) ) {
				$list = json_decode( (string) file_get_contents( $file ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- a bundled file.
				if ( is_array( $list ) ) {
					foreach ( array_keys( $list ) as $k ) {
						if ( is_string( $k ) && preg_match( '/^[a-z0-9-]{2,40}$/', $k ) && ! in_array( $k, $keys, true ) ) {
							$keys[] = $k;
						}
					}
				}
			}
		}
		return $keys;
	}

	/**
	 * Names of the bundled icon set (empty when the set is not installed).
	 *
	 * @return array<string,bool>
	 */
	public static function icon_names() {
		static $names = null;
		if ( null === $names ) {
			$names = array();
			$file  = __DIR__ . '/icons/icons.json';
			if ( is_readable( $file ) ) {
				$list = json_decode( (string) file_get_contents( $file ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- a bundled file.
				if ( is_array( $list ) ) {
					foreach ( array_keys( $list ) as $k ) {
						$names[ (string) $k ] = true;
					}
				}
			}
		}
		return $names;
	}

	/* ------------------------------------------------------------ helpers */

	/**
	 * A number clamped to [min, max] and rounded, or the default.
	 *
	 * @param mixed     $v   Value.
	 * @param float     $min Lowest.
	 * @param float     $max Highest.
	 * @param float|int $def Default when not a number.
	 * @param int       $dec Decimals.
	 * @return float|int
	 */
	public static function num( $v, $min, $max, $def, $dec = 2 ) {
		if ( is_bool( $v ) || ! is_numeric( $v ) || ! is_finite( (float) $v ) ) {
			return $def;
		}
		$n = round( max( (float) $min, min( (float) $max, (float) $v ) ), $dec );
		return 0 === $dec ? (int) $n : $n;
	}

	/**
	 * A colour as #RRGGBB (upper case), or the default. With $allow_empty, '' is kept (none).
	 *
	 * @param mixed  $v     Value.
	 * @param string $def   Default.
	 * @param bool   $allow_empty Whether '' (no colour) is allowed.
	 * @return string
	 */
	public static function color( $v, $def, $allow_empty = false ) {
		if ( ! is_string( $v ) ) {
			return $def;
		}
		$v = trim( $v );
		if ( $allow_empty && ( '' === $v || 'none' === $v || 'transparent' === $v ) ) {
			return '';
		}
		if ( preg_match( '/^#([0-9a-fA-F]{3})$/', $v, $m ) ) {
			$v = '#' . $m[1][0] . $m[1][0] . $m[1][1] . $m[1][1] . $m[1][2] . $m[1][2];
		}
		return preg_match( '/^#[0-9a-fA-F]{6}$/', $v ) ? strtoupper( $v ) : $def;
	}

	/**
	 * Plain text: no tags, no control characters (new lines kept when $lines), valid UTF-8, cut to $max.
	 *
	 * @param mixed $v     Value.
	 * @param int   $max   Characters.
	 * @param bool  $lines Keep new lines.
	 * @return string
	 */
	public static function text( $v, $max, $lines = false ) {
		if ( ! is_scalar( $v ) || is_bool( $v ) ) {
			return '';
		}
		$s = (string) $v;
		if ( ! preg_match( '//u', $s ) ) {
			$s = (string) iconv( 'UTF-8', 'UTF-8//IGNORE', $s );
		}
		$s = preg_replace( '@<(script|style)[^>]*?>.*?</\\1>@si', '', $s );
		$s = strip_tags( (string) $s ); // phpcs:ignore WordPress.WP.AlternativeFunctions.strip_tags_strip_tags -- also runs without WordPress (tests); script/style bodies are removed above.
		$s = str_replace( array( "\r\n", "\r" ), "\n", $s );
		$s = preg_replace( $lines ? '/[\x00-\x09\x0B-\x1F\x7F]/u' : '/[\x00-\x1F\x7F]/u', $lines ? '' : ' ', $s );
		$s = $lines ? preg_replace( "/\n{4,}/", "\n\n\n", (string) $s ) : preg_replace( '/\s{2,}/u', ' ', (string) $s );
		$s = trim( (string) $s );
		return function_exists( 'mb_substr' ) ? mb_substr( $s, 0, $max ) : substr( $s, 0, $max );
	}

	/**
	 * A yes/no value.
	 *
	 * @param mixed $v Value.
	 * @return bool
	 */
	public static function flag( $v ) {
		return ! ( empty( $v ) || 'false' === $v || 'no' === $v );
	}

	/**
	 * One of a fixed list, or the default.
	 *
	 * @param mixed $v    Value.
	 * @param array $allowed Allowed values.
	 * @param mixed $def  Default.
	 * @return mixed
	 */
	public static function pick( $v, array $allowed, $def ) {
		foreach ( $allowed as $ok ) {
			if ( is_scalar( $v ) && (string) $ok === (string) $v ) {
				return $ok;
			}
		}
		return $def;
	}

	/**
	 * A template id: "t_" and 5–16 letters/digits (new), or digits (migrated from v1).
	 *
	 * @param mixed $v Value.
	 * @return string '' when not valid.
	 */
	public static function id( $v ) {
		$v = is_scalar( $v ) ? (string) $v : '';
		return preg_match( '/^(t_[a-z0-9]{5,16}|[1-9][0-9]{0,8})$/', $v ) ? $v : '';
	}

	/**
	 * A ready design's slug.
	 *
	 * @param mixed $v Value.
	 * @return string '' when not valid.
	 */
	public static function slug( $v ) {
		$v = is_scalar( $v ) ? (string) $v : '';
		return preg_match( '/^[a-z0-9][a-z0-9-]{0,39}$/', $v ) ? $v : '';
	}

	/**
	 * A bundled design picture's file name, when it exists.
	 *
	 * @param mixed $v   Value.
	 * @param array $ctx Context (asset_exists callable).
	 * @return string
	 */
	private static function asset( $v, array $ctx ) {
		$v = is_string( $v ) ? $v : '';
		if ( ! preg_match( '/^[a-z0-9][a-z0-9_-]{0,60}\.(svg|png|jpe?g|webp)$/', $v ) ) {
			return '';
		}
		return call_user_func( $ctx['asset_exists'], $v ) ? $v : '';
	}

	/**
	 * An image attachment id, or 0.
	 *
	 * @param mixed $v   Value.
	 * @param array $ctx Context (is_image callable).
	 * @return int
	 */
	private static function attachment( $v, array $ctx ) {
		$id = is_numeric( $v ) ? (int) $v : 0;
		return $id > 0 && call_user_func( $ctx['is_image'], $id ) ? $id : 0;
	}

	/**
	 * The checks clean() uses, with defaults from WordPress.
	 *
	 * @param array $args Overrides: is_image, asset_exists, icon_exists, fonts.
	 * @return array
	 */
	private static function context( array $args ) {
		return array(
			'is_image'     => isset( $args['is_image'] ) && is_callable( $args['is_image'] ) ? $args['is_image'] : function ( $id ) {
				return function_exists( 'wp_attachment_is_image' ) && wp_attachment_is_image( (int) $id );
			},
			'asset_exists' => isset( $args['asset_exists'] ) && is_callable( $args['asset_exists'] ) ? $args['asset_exists'] : function ( $file ) {
				return is_file( __DIR__ . '/designs/assets/' . $file );
			},
			'icon_exists'  => isset( $args['icon_exists'] ) && is_callable( $args['icon_exists'] ) ? $args['icon_exists'] : function ( $name ) {
				$names = self::icon_names();
				return $names ? isset( $names[ $name ] ) : true;
			},
			'fonts'        => isset( $args['fonts'] ) && is_array( $args['fonts'] ) ? array_values( $args['fonts'] ) : self::font_keys(),
		);
	}

	/* ------------------------------------------------------------- clean */

	/**
	 * A clean v2 template (without id; the store sets it).
	 *
	 * @param mixed $in   Posted or stored template.
	 * @param array $args Overrides for the checks (tests): is_image, asset_exists, icon_exists, fonts.
	 * @return array
	 */
	public static function clean( $in, array $args = array() ) {
		$in    = is_array( $in ) ? $in : array();
		$ctx   = self::context( $args );
		$fonts = $ctx['fonts'];
		$bg    = isset( $in['bg'] ) && is_array( $in['bg'] ) ? $in['bg'] : array();
		$fr    = isset( $in['frame'] ) && is_array( $in['frame'] ) ? $in['frame'] : array();
		$fo    = isset( $in['fonts'] ) && is_array( $in['fonts'] ) ? $in['fonts'] : array();
		$head  = self::pick( $fo['head'] ?? '', $fonts, in_array( 'playfair', $fonts, true ) ? 'playfair' : $fonts[0] );
		$body  = self::pick( $fo['body'] ?? '', $fonts, in_array( 'inter', $fonts, true ) ? 'inter' : $fonts[0] );

		$t      = array(
			'v'        => self::VERSION,
			'name'     => self::text( $in['name'] ?? '', 80 ),
			'design'   => null,
			'size'     => self::pick( $in['size'] ?? '', array( 'a4', 'letter' ), 'a4' ),
			'orient'   => self::pick( $in['orient'] ?? '', array( 'landscape', 'portrait' ), 'landscape' ),
			'bg'       => array(
				'color'           => self::color( $bg['color'] ?? '', '#FFFFFF' ),
				'image'           => self::attachment( $bg['image'] ?? 0, $ctx ),
				'asset'           => self::asset( $bg['asset'] ?? '', $ctx ),
				'image_fit'       => self::pick( $bg['image_fit'] ?? '', array( 'cover', 'contain' ), 'cover' ),
				'pattern'         => self::pick( $bg['pattern'] ?? '', self::PATTERNS, 'none' ),
				'pattern_color'   => self::color( $bg['pattern_color'] ?? '', '#141414' ),
				'pattern_opacity' => self::num( $bg['pattern_opacity'] ?? 8, 0, 100, 8, 0 ),
			),
			'frame'    => array(
				'style' => self::pick( $fr['style'] ?? '', self::FRAMES, 'none' ),
				'color' => self::color( $fr['color'] ?? '', '#141414' ),
				'width' => self::num( $fr['width'] ?? 2, 0, 40, 2, 1 ),
				'inset' => self::num( $fr['inset'] ?? 3, 0, 20, 3, 2 ),
			),
			'fonts'    => array(
				'head' => $head,
				'body' => $body,
			),
			'elements' => array(),
		);
		$design = self::slug( $in['design'] ?? '' );
		if ( '' !== $design ) {
			$t['design'] = $design;
		}

		$els  = isset( $in['elements'] ) && is_array( $in['elements'] ) ? array_values( $in['elements'] ) : array();
		$seen = array();
		foreach ( array_slice( $els, 0, self::MAX_ELEMENTS ) as $i => $e ) {
			$o = self::element( $e, $i, $ctx, $body );
			if ( ! $o ) {
				continue;
			}
			if ( isset( $seen[ $o['id'] ] ) ) {
				$o['id'] = substr( $o['id'], 0, 18 ) . '_' . $i;
			}
			$seen[ $o['id'] ] = true;
			$t['elements'][]  = $o;
		}
		return $t;
	}

	/**
	 * One clean element, or null when its type is unknown.
	 *
	 * @param mixed  $e    Element.
	 * @param int    $i    Its position.
	 * @param array  $ctx  Checks.
	 * @param string $body Template's body font.
	 * @return array|null
	 */
	public static function element( $e, $i, array $ctx, $body = 'inter' ) {
		if ( ! is_array( $e ) || ! in_array( $e['type'] ?? '', self::TYPES, true ) ) {
			return null;
		}
		$id    = is_scalar( $e['id'] ?? null ) && preg_match( '/^[A-Za-z0-9_-]{1,24}$/', (string) $e['id'] ) ? (string) $e['id'] : 'e' . (int) $i;
		$fonts = $ctx['fonts'];
		$font  = in_array( $body, $fonts, true ) ? $body : $fonts[0];
		$rot   = self::num( $e['rot'] ?? 0, -3600, 3600, 0, 1 );
		$rot   = fmod( $rot, 360.0 );
		$rot   = $rot > 180 ? $rot - 360 : ( $rot <= -180 ? $rot + 360 : $rot );

		$o     = array(
			'id'      => $id,
			'type'    => $e['type'],
			'x'       => self::num( $e['x'] ?? 0, -100, 200, 0 ),
			'y'       => self::num( $e['y'] ?? 0, -100, 200, 0 ),
			'w'       => self::num( $e['w'] ?? 20, 0.2, 300, 20 ),
			'h'       => self::num( $e['h'] ?? 10, 0.1, 300, 10 ),
			'rot'     => round( $rot, 1 ),
			'opacity' => self::num( $e['opacity'] ?? 100, 0, 100, 100, 0 ),
			'z'       => self::num( $e['z'] ?? $i, 0, 9999, (int) $i, 0 ),
			'locked'  => self::flag( $e['locked'] ?? false ),
			'hidden'  => self::flag( $e['hidden'] ?? false ),
		);
		$label = self::text( $e['label'] ?? '', 60 );
		if ( '' !== $label ) {
			$o['label'] = $label;
		}

		switch ( $e['type'] ) {
			case 'text':
				$o['text']    = self::text( $e['text'] ?? '', 2000, true );
				$o['font']    = self::pick( $e['font'] ?? '', $fonts, $font );
				$o['size']    = self::num( $e['size'] ?? 2.4, 0.3, 20, 2.4 );
				$o['weight']  = self::pick( (int) ( $e['weight'] ?? 400 ), array( 400, 500, 600, 700, 800 ), 400 );
				$o['italic']  = self::flag( $e['italic'] ?? false );
				$o['color']   = self::color( $e['color'] ?? '', '#141414' );
				$o['align']   = self::pick( $e['align'] ?? '', array( 'left', 'center', 'right' ), 'center' );
				$o['valign']  = self::pick( $e['valign'] ?? '', array( 'top', 'middle', 'bottom' ), 'middle' );
				$o['line']    = self::num( $e['line'] ?? 120, 70, 300, 120, 0 );
				$o['spacing'] = self::num( $e['spacing'] ?? 0, -100, 800, 0, 0 );
				$o['upper']   = self::flag( $e['upper'] ?? false );
				$o['dir']     = self::pick( $e['dir'] ?? '', array( 'auto', 'rtl', 'ltr' ), 'auto' );
				break;
			case 'image':
			case 'logo':
				if ( 'image' === $e['type'] ) {
					$o['attachment'] = self::attachment( $e['attachment'] ?? 0, $ctx );
					$o['asset']      = self::asset( $e['asset'] ?? '', $ctx );
				}
				$o['fit']       = self::pick( $e['fit'] ?? '', array( 'contain', 'cover' ), 'contain' );
				$o['radius']    = self::num( $e['radius'] ?? 0, 0, 50, 0 );
				$o['border_w']  = self::num( $e['border_w'] ?? 0, 0, 5, 0 );
				$o['border_c']  = self::color( $e['border_c'] ?? '', '#141414' );
				$o['grayscale'] = self::flag( $e['grayscale'] ?? false );
				break;
			case 'icon':
				$name       = is_string( $e['name'] ?? null ) && preg_match( '/^[a-z0-9_-]{1,48}$/', $e['name'] ) ? $e['name'] : '';
				$o['name']  = '' !== $name && call_user_func( $ctx['icon_exists'], $name ) ? $name : 'workspace_premium';
				$o['color'] = self::color( $e['color'] ?? '', '#141414' );
				$o['fill']  = self::flag( $e['fill'] ?? 0 ) ? 1 : 0;
				break;
			case 'rect':
			case 'ellipse':
				$o['fill']     = self::color( $e['fill'] ?? '', '', true );
				$o['stroke']   = self::color( $e['stroke'] ?? '', '', true );
				$o['stroke_w'] = self::num( $e['stroke_w'] ?? 0.2, 0, 5, 0.2 );
				if ( 'rect' === $e['type'] ) {
					$o['radius'] = self::num( $e['radius'] ?? 0, 0, 50, 0 );
				}
				break;
			case 'line':
				$o['color'] = self::color( $e['color'] ?? '', '#141414' );
				$o['width'] = self::num( $e['width'] ?? 0.15, 0.02, 5, 0.15 );
				$o['style'] = self::pick( $e['style'] ?? '', array( 'solid', 'dashed', 'dotted' ), 'solid' );
				break;
			case 'qr':
				$o['color'] = self::color( $e['color'] ?? '', '#141414' );
				$o['bg']    = self::color( $e['bg'] ?? '', '', true );
				$o['quiet'] = self::flag( $e['quiet'] ?? false );
				break;
			case 'signature':
				$o['attachment'] = self::attachment( $e['attachment'] ?? 0, $ctx );
				$o['name']       = self::text( $e['name'] ?? '', 120 );
				$o['role']       = self::text( $e['role'] ?? '', 120 );
				$o['font']       = self::pick( $e['font'] ?? '', $fonts, $font );
				$o['size']       = self::num( $e['size'] ?? 1.2, 0.3, 10, 1.2 );
				$o['color']      = self::color( $e['color'] ?? '', '#141414' );
				$o['rule']       = self::flag( $e['rule'] ?? true );
				$o['invert']     = self::pick( $e['invert'] ?? '', array( 'auto', 'yes', 'no' ), 'auto' );
				break;
			case 'seal':
				$o['style'] = self::num( $e['style'] ?? 1, 1, 6, 1, 0 );
				$o['color'] = self::color( $e['color'] ?? '', '#B8862B' );
				$o['text']  = self::text( $e['text'] ?? '', 120 );
				$o['font']  = self::pick( $e['font'] ?? '', $fonts, $font );
				break;
		}
		return $o;
	}
}
