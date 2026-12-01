<?php
/**
 * Certificate builder: custom certificate templates made in Yalla Admin ›
 * Certificates › Templates › Builder, saved as JSON and drawn on the
 * certificate page (and its PDF, printed from that page).
 *
 * A template: { id, name, size: a4|letter, orient: landscape|portrait, bg, bg_image,
 * elements: [ { id, type, x, y, w, h, … } ] } with positions and sizes in percent of
 * the canvas, and text sizes in percent of its width, so it draws the same at any
 * size. Element types: text, image, line, rect, ellipse, qr, signature.
 *
 * Text variables: {student_name} {course_title} {date} {grade} {code} {instructor}
 * {signature} (the signer's name) {qr} (the verification link) {site_name}.
 *
 * Templates are stored in the option yalla_lms_cert_templates; the default custom
 * template (Settings › Certificate › Default template › Custom (builder)) in
 * yalla_lms_cert_default_custom. Courses and exams pick one as "custom-{id}".
 *
 * API (manage_yalla_lms): yalla-lms/v1/builder/cert-templates[/{id}[/default]].
 *
 * @package YallaLMS
 */

namespace YallaLMS\Courses;

use WP_Error;
use WP_REST_Request;
use YallaLMS\Core\Design;

defined( 'ABSPATH' ) || exit;

final class Certificate_Builder {

	const OPTION  = 'yalla_lms_cert_templates';
	const DEFAULT = 'yalla_lms_cert_default_custom';
	const TYPES   = array( 'text', 'image', 'line', 'rect', 'ellipse', 'qr', 'signature' );
	const VARS    = array( 'student_name', 'course_title', 'date', 'grade', 'code', 'instructor', 'signature', 'qr', 'site_name' );

	public function register() {
		add_action( 'rest_api_init', array( $this, 'routes' ) );
	}

	/* ---------------------------------------------------------------- store */

	/** @return array<int,array> */
	public static function all() {
		$t = get_option( self::OPTION, array() );
		return is_array( $t ) ? $t : array();
	}

	public static function get( $id ) {
		$all = self::all();
		return isset( $all[ (int) $id ] ) ? $all[ (int) $id ] : null;
	}

	public static function default_id() {
		$id = (int) get_option( self::DEFAULT, 0 );
		if ( $id && self::get( $id ) ) {
			return $id;
		}
		$all = self::all();
		return $all ? (int) array_key_first( $all ) : 0;
	}

	/** Key => name, for template pickers. */
	public static function choices() {
		$out = array();
		foreach ( self::all() as $id => $t ) {
			$out[ 'custom-' . (int) $id ] = (string) $t['name'];
		}
		return $out;
	}

	/** A template with the image addresses the editor shows (bg_url, url). */
	public static function for_editor( array $t ) {
		$t['bg_url'] = ! empty( $t['bg_image'] ) ? (string) wp_get_attachment_image_url( (int) $t['bg_image'], 'large' ) : '';
		foreach ( $t['elements'] as &$e ) {
			if ( 'image' === $e['type'] && ! empty( $e['media'] ) ) {
				$e['url'] = (string) wp_get_attachment_image_url( (int) $e['media'], 'large' );
			}
		}
		unset( $e );
		return $t;
	}

	/** Every template, ready for the editor. */
	public static function for_editor_all() {
		return array_values( array_map( array( __CLASS__, 'for_editor' ), self::all() ) );
	}

	/** Every font of the plugin's font set (Latin and Arabic). */
	public static function fonts() {
		return array_values( array_unique( array_merge( Design::LATIN, Design::ARABIC ) ) );
	}

	/** Page size in mm: [ width, height ]. */
	public static function size( array $t ) {
		$wh = 'letter' === $t['size'] ? array( 215.9, 279.4 ) : array( 210, 297 );
		return 'portrait' === $t['orient'] ? $wh : array( $wh[1], $wh[0] );
	}

	private static function num( $v, $min, $max, $def = 0 ) {
		return is_numeric( $v ) ? round( max( $min, min( $max, (float) $v ) ), 2 ) : $def;
	}

	private static function color( $v, $def ) {
		$c = sanitize_hex_color( (string) $v );
		return $c ? $c : $def;
	}

	/**
	 * A clean template from the builder's JSON.
	 *
	 * @param array $in Posted template.
	 * @return array
	 */
	public static function clean( array $in ) {
		$t = array(
			'name'     => mb_substr( sanitize_text_field( (string) ( $in['name'] ?? '' ) ), 0, 80 ),
			'size'     => 'letter' === ( $in['size'] ?? '' ) ? 'letter' : 'a4',
			'orient'   => 'portrait' === ( $in['orient'] ?? '' ) ? 'portrait' : 'landscape',
			'bg'       => self::color( $in['bg'] ?? '', '#ffffff' ),
			'bg_image' => absint( $in['bg_image'] ?? 0 ),
			'elements' => array(),
		);
		if ( '' === $t['name'] ) {
			$t['name'] = __( 'Custom certificate', 'yalla-lms' );
		}
		if ( $t['bg_image'] && ! wp_attachment_is_image( $t['bg_image'] ) ) {
			$t['bg_image'] = 0;
		}
		$fonts = self::fonts();
		foreach ( array_slice( (array) ( $in['elements'] ?? array() ), 0, 80 ) as $i => $e ) {
			if ( ! is_array( $e ) || ! in_array( $e['type'] ?? '', self::TYPES, true ) ) {
				continue;
			}
			$o = array(
				'id'   => preg_match( '/^[a-z0-9]{1,16}$/', (string) ( $e['id'] ?? '' ) ) ? (string) $e['id'] : 'e' . $i,
				'type' => $e['type'],
				'x'    => self::num( $e['x'] ?? 0, -50, 150 ),
				'y'    => self::num( $e['y'] ?? 0, -50, 150 ),
				'w'    => self::num( $e['w'] ?? 20, 0.2, 200, 20 ),
				'h'    => self::num( $e['h'] ?? 10, 0.1, 200, 10 ),
			);
			switch ( $e['type'] ) {
				case 'text':
					$o['text']   = mb_substr( sanitize_textarea_field( (string) ( $e['text'] ?? '' ) ), 0, 500 );
					$o['font']   = in_array( $e['font'] ?? '', $fonts, true ) ? $e['font'] : $fonts[0];
					$o['size']   = self::num( $e['size'] ?? 3, 0.5, 20, 3 );
					$weight      = (int) ( $e['weight'] ?? 400 );
					$o['weight'] = in_array( $weight, array( 400, 500, 600, 700, 800 ), true ) ? $weight : 400;
					$o['align']  = in_array( $e['align'] ?? '', array( 'start', 'center', 'end' ), true ) ? $e['align'] : 'center';
					$o['color']  = self::color( $e['color'] ?? '', '#141414' );
					$o['italic'] = ! empty( $e['italic'] );
					break;
				case 'image':
					$src         = (string) ( $e['src'] ?? 'logo' );
					$o['src']    = in_array( $src, array( 'logo', 'signature', 'media' ), true ) ? $src : 'logo';
					$o['media']  = absint( $e['media'] ?? 0 );
					$o['fit']    = 'cover' === ( $e['fit'] ?? '' ) ? 'cover' : 'contain';
					$o['radius'] = self::num( $e['radius'] ?? 0, 0, 50 );
					if ( 'media' === $o['src'] && ! wp_attachment_is_image( $o['media'] ) ) {
						$o['media'] = 0;
					}
					break;
				case 'line':
				case 'rect':
				case 'ellipse':
					$o['fill']   = 'line' === $e['type'] ? '' : ( '' === (string) ( $e['fill'] ?? '' ) ? '' : self::color( $e['fill'], '' ) );
					$o['stroke'] = self::color( $e['stroke'] ?? '', '#141414' );
					$o['sw']     = self::num( $e['sw'] ?? 0.2, 0, 5, 0.2 );
					$o['radius'] = self::num( $e['radius'] ?? 0, 0, 50 );
					break;
				case 'qr':
					$o['color'] = self::color( $e['color'] ?? '', '#141414' );
					break;
				case 'signature':
					$o['fit'] = 'contain';
					break;
			}
			$o['opacity']    = self::num( $e['opacity'] ?? 1, 0, 1, 1 );
			$t['elements'][] = $o;
		}
		return $t;
	}

	/** Saves (creates when $id is 0). @return array The template with its id. */
	public static function save( $id, array $in ) {
		$all = self::all();
		$t   = self::clean( $in );
		if ( ! $id || ! isset( $all[ (int) $id ] ) ) {
			$id = $all ? max( array_keys( $all ) ) + 1 : 1;
		}
		$t['id']          = (int) $id;
		$t['updated']     = gmdate( 'c' );
		$all[ (int) $id ] = $t;
		update_option( self::OPTION, $all, false );
		if ( ! (int) get_option( self::DEFAULT, 0 ) ) {
			update_option( self::DEFAULT, (int) $id, false );
		}
		return $t;
	}

	/** A first template to start from: name, course, date, code, QR, signature. */
	public static function starter() {
		$f = Design::fonts();
		$l = $f['latin'] ? $f['latin'] : 'Schibsted Grotesk';
		return array(
			'name'     => __( 'Custom certificate', 'yalla-lms' ),
			'size'     => 'a4',
			'orient'   => 'landscape',
			'bg'       => '#ffffff',
			'elements' => array(
				array(
					'id'     => 'frame',
					'type'   => 'rect',
					'x'      => 3,
					'y'      => 4,
					'w'      => 94,
					'h'      => 92,
					'stroke' => '#141414',
					'sw'     => 0.3,
					'fill'   => '',
				),
				array(
					'id'   => 'logo',
					'type' => 'image',
					'src'  => 'logo',
					'x'    => 44,
					'y'    => 9,
					'w'    => 12,
					'h'    => 10,
				),
				array(
					'id'     => 'kick',
					'type'   => 'text',
					'text'   => __( 'Certificate of completion', 'yalla-lms' ),
					'x'      => 10,
					'y'      => 23,
					'w'      => 80,
					'h'      => 6,
					'size'   => 1.6,
					'weight' => 600,
					'font'   => $l,
					'color'  => '#555555',
				),
				array(
					'id'     => 'name',
					'type'   => 'text',
					'text'   => '{student_name}',
					'x'      => 10,
					'y'      => 33,
					'w'      => 80,
					'h'      => 12,
					'size'   => 5,
					'weight' => 700,
					'font'   => $l,
				),
				array(
					'id'     => 'l1',
					'type'   => 'line',
					'x'      => 30,
					'y'      => 47,
					'w'      => 40,
					'h'      => 0.4,
					'stroke' => '#141414',
					'sw'     => 0.15,
				),
				array(
					'id'     => 'crs',
					'type'   => 'text',
					'text'   => '{course_title}',
					'x'      => 10,
					'y'      => 51,
					'w'      => 80,
					'h'      => 8,
					'size'   => 2.6,
					'weight' => 600,
					'font'   => $l,
				),
				array(
					'id'    => 'meta',
					'type'  => 'text',
					'text'  => '{date} · {grade}',
					'x'     => 10,
					'y'     => 61,
					'w'     => 80,
					'h'     => 5,
					'size'  => 1.4,
					'font'  => $l,
					'color' => '#555555',
				),
				array(
					'id'   => 'sig',
					'type' => 'signature',
					'x'    => 10,
					'y'    => 70,
					'w'    => 22,
					'h'    => 10,
				),
				array(
					'id'     => 'signer',
					'type'   => 'text',
					'text'   => '{signature}',
					'x'      => 8,
					'y'      => 81,
					'w'      => 26,
					'h'      => 5,
					'size'   => 1.3,
					'weight' => 600,
					'font'   => $l,
				),
				array(
					'id'   => 'qr',
					'type' => 'qr',
					'x'    => 81,
					'y'    => 70,
					'w'    => 11,
					'h'    => 15.5,
				),
				array(
					'id'    => 'code',
					'type'  => 'text',
					'text'  => '{code}',
					'x'     => 70,
					'y'     => 87,
					'w'     => 22,
					'h'     => 4,
					'size'  => 1.1,
					'font'  => $l,
					'color' => '#555555',
					'align' => 'end',
				),
			),
		);
	}

	/* --------------------------------------------------------------- render */

	/**
	 * The script a builder template's own texts are written in (variables left out):
	 * arabic, turkish (Latin with Turkish letters), latin, or '' when it has no text.
	 *
	 * @param array $t Template.
	 * @return string
	 */
	public static function template_script( array $t ) {
		$text = '';
		foreach ( (array) ( $t['elements'] ?? array() ) as $e ) {
			if ( is_array( $e ) && 'text' === ( $e['type'] ?? '' ) ) {
				$text .= ' ' . preg_replace( '/\{[a-z_]+\}/', '', (string) ( $e['text'] ?? '' ) );
			}
		}
		if ( preg_match( '/\p{Arabic}/u', $text ) ) {
			return 'arabic';
		}
		if ( preg_match( '/[ğĞışŞİ]/u', $text ) ) {
			return 'turkish';
		}
		return preg_match( '/\p{Latin}/u', $text ) ? 'latin' : '';
	}

	/** An installed locale of a language ("ar", "tr"), or ''. */
	private static function installed( $lang ) {
		foreach ( array_merge( array( 'en_US' ), get_available_languages() ) as $l ) {
			if ( strtok( $l, '_' ) === $lang ) {
				return $l;
			}
		}
		return '';
	}

	/**
	 * The issue date in the certificate's language: an Arabic or Turkish template's own
	 * language; else the student's (their profile language, else the site's), unless that
	 * doesn't fit a Latin-script template.
	 *
	 * @param array      $row Certificate.
	 * @param array|null $t   Builder template.
	 * @return string
	 */
	public static function date_text( array $row, $t = null ) {
		$when    = strtotime( $row['issued_at'] . ' UTC' );
		$site    = \YallaLMS\Core\Emails::site_locale();
		$student = ! empty( $row['user_id'] ) ? \YallaLMS\Core\Emails::person_locale( (int) $row['user_id'] ) : $site;
		$script  = is_array( $t ) ? self::template_script( $t ) : '';
		$locale  = $student;
		if ( 'arabic' === $script ) {
			$locale = self::installed( 'ar' );
		} elseif ( 'turkish' === $script ) {
			$locale = self::installed( 'tr' );
		} elseif ( 'latin' === $script && 'ar' === strtok( $student, '_' ) ) {
			$locale = 'ar' !== strtok( $site, '_' ) ? $site : 'en_US';
		}
		$sw  = '' !== $locale && function_exists( 'switch_to_locale' ) && switch_to_locale( $locale );
		$out = wp_date( 'j F Y', $when );
		if ( $sw ) {
			restore_previous_locale();
		}
		return (string) $out;
	}

	/**
	 * Values for the text variables of an issued certificate.
	 *
	 * @param array      $row Certificate.
	 * @param array|null $t   The builder template it is drawn with (for the date's language).
	 * @return array
	 */
	public static function values( array $row, $t = null ) {
		$s      = yalla_lms()->settings();
		$author = get_userdata( (int) get_post_field( 'post_author', (int) $row['course_id'] ) );
		$facts  = Certificates::facts( $row );
		$grade  = '';
		foreach ( array( __( 'Score', 'yalla-lms' ), __( 'Final grade', 'yalla-lms' ) ) as $k ) {
			if ( isset( $facts[ $k ] ) ) {
				$grade = (string) $facts[ $k ];
			}
		}
		$signer = trim( (string) $s->get( 'certificate.signer_a', '' ) );
		return array(
			'student_name' => (string) $row['name'],
			'course_title' => get_the_title( (int) $row['course_id'] ),
			'date'         => self::date_text( $row, $t ),
			'grade'        => $grade,
			'code'         => (string) $row['code'],
			'instructor'   => $author ? Builder_Rest::user_name( $author ) : '',
			'signature'    => '' !== $signer ? $signer : get_bloginfo( 'name' ),
			'qr'           => Certificates::url( $row['code'] ),
			'site_name'    => get_bloginfo( 'name' ),
		);
	}

	/** Image addresses for logo, signature and background. */
	private static function images( array $t ) {
		$s   = yalla_lms()->settings();
		$sig = (int) $s->get( 'certificate.signature', 0 );
		return array(
			'logo'      => get_theme_mod( 'custom_logo' ) ? (string) wp_get_attachment_image_url( (int) get_theme_mod( 'custom_logo' ), 'medium' ) : \YallaLMS\UI::asset( 'img/yalla-icon.svg' ),
			'signature' => $sig ? (string) wp_get_attachment_image_url( $sig, 'medium' ) : '',
			'bg'        => $t['bg_image'] ? (string) wp_get_attachment_image_url( (int) $t['bg_image'], 'full' ) : '',
		);
	}

	/**
	 * The certificate drawn from a template.
	 *
	 * @param array $t    Template.
	 * @param array $vars Variable values.
	 * @return string HTML.
	 */
	public static function render( array $t, array $vars ) {
		$wh  = self::size( $t );
		$img = self::images( $t );
		$map = array();
		$out = '';
		foreach ( $vars as $k => $v ) {
			$map[ '{' . $k . '}' ] = (string) $v;
		}
		foreach ( $t['elements'] as $e ) {
			$box = 'left:' . $e['x'] . '%;top:' . $e['y'] . '%;width:' . $e['w'] . '%;height:' . $e['h'] . '%;opacity:' . $e['opacity'];
			switch ( $e['type'] ) {
				case 'text':
					$st   = $box . ';font-family:' . "'" . $e['font'] . "'," . Design::STACK_AR . ';font-size:' . $e['size'] . 'cqw;font-weight:' . $e['weight'] . ';color:' . $e['color'] . ';text-align:' . $e['align'] . ';justify-content:' . ( 'start' === $e['align'] ? 'flex-start' : ( 'end' === $e['align'] ? 'flex-end' : 'center' ) ) . ( $e['italic'] ? ';font-style:italic' : '' );
					$out .= '<div class="ycb-el ycb-text" dir="auto" style="' . esc_attr( $st ) . '"><span>' . nl2br( esc_html( strtr( $e['text'], $map ) ) ) . '</span></div>';
					break;
				case 'image':
				case 'signature':
					$src = 'signature' === $e['type'] ? $img['signature'] : ( 'media' === $e['src'] ? ( $e['media'] ? (string) wp_get_attachment_image_url( $e['media'], 'large' ) : '' ) : ( 'signature' === $e['src'] ? $img['signature'] : $img['logo'] ) );
					if ( '' !== $src ) {
						$out .= '<div class="ycb-el" style="' . esc_attr( $box ) . '"><img src="' . esc_url( $src ) . '" alt="" style="' . esc_attr( 'object-fit:' . ( $e['fit'] ?? 'contain' ) . ';border-radius:' . ( $e['radius'] ?? 0 ) . '%' ) . '"></div>';
					}
					break;
				case 'line':
					$out .= '<div class="ycb-el" style="' . esc_attr( $box ) . '"><i class="ycb-line" style="' . esc_attr( 'border-top:' . max( 0.05, $e['sw'] ) . 'cqw solid ' . $e['stroke'] ) . '"></i></div>';
					break;
				case 'rect':
				case 'ellipse':
					$st   = $box . ';border:' . $e['sw'] . 'cqw solid ' . $e['stroke'] . ';background:' . ( '' !== $e['fill'] ? $e['fill'] : 'transparent' ) . ';border-radius:' . ( 'ellipse' === $e['type'] ? '50%' : $e['radius'] . 'cqw' );
					$out .= '<div class="ycb-el" style="' . esc_attr( $st ) . '"></div>';
					break;
				case 'qr':
					$out .= '<div class="ycb-el ycb-qr" style="' . esc_attr( $box . ';color:' . $e['color'] ) . '"><div data-yl-qr="' . esc_attr( $vars['qr'] ?? '' ) . '"></div></div>';
					break;
			}
		}
		$bg = 'background:' . $t['bg'] . ( '' !== $img['bg'] ? ' url(' . esc_url_raw( $img['bg'] ) . ') center/cover no-repeat' : '' );
		return '<article class="ycb-canvas" id="yl-certificate" data-size="' . esc_attr( $t['size'] . '-' . $t['orient'] ) . '" style="' . esc_attr( 'aspect-ratio:' . $wh[0] . '/' . $wh[1] . ';--w:' . $wh[0] . 'mm;--h:' . $wh[1] . 'mm;' . $bg ) . '" aria-label="' . esc_attr__( 'Certificate', 'yalla-lms' ) . '">' . $out . '</article>';
	}

	/** Print rules for a template's page size (the PDF). */
	public static function print_css( array $t ) {
		$wh = self::size( $t );
		return '@media print{@page{size:' . $wh[0] . 'mm ' . $wh[1] . 'mm;margin:0}.ycb-canvas{width:' . $wh[0] . 'mm!important;height:' . $wh[1] . 'mm!important;max-width:none!important;aspect-ratio:auto!important;border-radius:0!important;box-shadow:none!important}}';
	}

	/* ----------------------------------------------------------------- REST */

	public function routes() {
		$admin = function () {
			return current_user_can( 'manage_yalla_lms' );
		};
		register_rest_route(
			'yalla-lms/v1',
			'/builder/cert-templates',
			array(
				array(
					'methods'             => 'GET',
					'permission_callback' => $admin,
					'callback'            => function () {
						return array(
							'templates' => self::for_editor_all(),
							'default'   => self::default_id(),
						);
					},
				),
				array(
					'methods'             => 'POST',
					'permission_callback' => $admin,
					'callback'            => array( $this, 'rest_save' ),
				),
			)
		);
		register_rest_route(
			'yalla-lms/v1',
			'/builder/cert-templates/(?P<id>\d+)',
			array(
				array(
					'methods'             => 'POST',
					'permission_callback' => $admin,
					'callback'            => array( $this, 'rest_save' ),
				),
				array(
					'methods'             => 'DELETE',
					'permission_callback' => $admin,
					'callback'            => function ( WP_REST_Request $r ) {
						if ( ! yalla_lms()->gate()->can_write() ) {
							return new WP_Error( 'read_only', __( 'Your Yallapp plan has ended, so certificates are read-only.', 'yalla-lms' ), array( 'status' => 403 ) );
						}
						$all = self::all();
						unset( $all[ (int) $r['id'] ] );
						update_option( self::OPTION, $all, false );
						if ( (int) get_option( self::DEFAULT, 0 ) === (int) $r['id'] ) {
							update_option( self::DEFAULT, $all ? (int) array_key_first( $all ) : 0, false );
						}
						return array( 'deleted' => true );
					},
				),
			)
		);
		register_rest_route(
			'yalla-lms/v1',
			'/builder/cert-templates/(?P<id>\d+)/default',
			array(
				'methods'             => 'POST',
				'permission_callback' => $admin,
				'callback'            => function ( WP_REST_Request $r ) {
					if ( ! self::get( (int) $r['id'] ) ) {
						return new WP_Error( 'not_found', __( 'Template not found.', 'yalla-lms' ), array( 'status' => 404 ) );
					}
					update_option( self::DEFAULT, (int) $r['id'], false );
					return array( 'default' => (int) $r['id'] );
				},
			)
		);
	}

	public function rest_save( WP_REST_Request $r ) {
		if ( ! yalla_lms()->gate()->can_write() ) {
			return new WP_Error( 'read_only', __( 'Your Yallapp plan has ended, so certificates are read-only.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		$in = (array) $r->get_json_params();
		return self::for_editor( self::save( (int) $r['id'], $in ) );
	}
}
