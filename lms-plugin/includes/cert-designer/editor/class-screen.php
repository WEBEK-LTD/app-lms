<?php
/**
 * The designer screen: the gallery of templates and ready designs, and the editor.
 *
 * The host plugin draws it inside its own admin view:
 *
 *     Screen::enqueue( $host );   // on admin_enqueue_scripts of that view (optional, render() does it too)
 *     Screen::render( $host );    // where the view's content goes
 *
 * Everything on the screen is drawn by assets/editor.js from the boot data below.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner\Editor;

use Yalla\CertDesigner\Fonts\Fonts;
use Yalla\CertDesigner\Host;
use Yalla\CertDesigner\Rest;
use Yalla\CertDesigner\Schema;
use Yalla\CertDesigner\Store;

defined( 'ABSPATH' ) || exit;

final class Screen {

	/** @var bool */
	private static $enqueued = false;

	/** The module's version, for asset URLs. */
	private static function version() {
		return defined( 'YALLA_CERT_DESIGNER_VERSION' ) ? (string) YALLA_CERT_DESIGNER_VERSION : '1.0.0';
	}

	/**
	 * Address of a file in the module folder.
	 *
	 * @param string $path Path inside cert-designer/.
	 * @return string
	 */
	public static function url( $path ) {
		return plugins_url( $path, dirname( __DIR__ ) . '/class-schema.php' );
	}

	/**
	 * The bundled fonts with their files: [ key, name, serif, files: { 400|700: url } ].
	 * Reads fonts/fonts.json when present ({ key: { name, regular, bold } }), else looks for
	 * fonts/{key}-regular.ttf / fonts/{key}-bold.ttf (or fonts/{key}/…); fonts without files are
	 * still listed (the browser falls back).
	 *
	 * @return array[]
	 */
	public static function fonts() {
		$dir      = dirname( __DIR__ ) . '/fonts/';
		$manifest = array();
		if ( is_readable( $dir . 'fonts.json' ) ) {
			$m        = json_decode( (string) file_get_contents( $dir . 'fonts.json' ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- a bundled file.
			$manifest = is_array( $m ) ? $m : array();
		}
		$out = array();
		foreach ( Schema::font_keys() as $key ) {
			$m     = isset( $manifest[ $key ] ) && is_array( $manifest[ $key ] ) ? $manifest[ $key ] : array();
			$files = array();
			foreach ( array(
				400 => array( 'regular', 'Regular' ),
				700 => array( 'bold', 'Bold' ),
			) as $weight => $names ) {
				$file = '';
				if ( isset( $m[ $names[0] ] ) && is_string( $m[ $names[0] ] ) && preg_match( '/^[A-Za-z0-9_\/.-]+\.(ttf|otf|woff2?)$/', $m[ $names[0] ] ) && false === strpos( $m[ $names[0] ], '..' ) ) {
					$file = $m[ $names[0] ];
				} else {
					foreach ( array( $key . '-' . $names[0], $key . '-' . $names[1], $key . '/' . $names[0], $key . '/' . $key . '-' . $names[1] ) as $base ) {
						foreach ( array( 'woff2', 'ttf', 'otf' ) as $ext ) {
							if ( is_file( $dir . $base . '.' . $ext ) ) {
								$file = $base . '.' . $ext;
								break 2;
							}
						}
					}
				}
				if ( '' !== $file && is_file( $dir . $file ) ) {
					$files[ $weight ] = self::url( 'fonts/' . $file );
				}
			}
			$out[] = array(
				'key'   => $key,
				'name'  => self::font_label( $m, $key ),
				'serif' => in_array( $key, array( 'amiri', 'noto-naskh-arabic', 'playfair' ), true ),
				'files' => $files,
			);
		}
		return $out;
	}

	/**
	 * A font's display name from its manifest entry (label or name), else the built-in list.
	 *
	 * @param array  $m   Manifest entry.
	 * @param string $key Font key.
	 * @return string
	 */
	private static function font_label( array $m, $key ) {
		foreach ( array( 'label', 'name' ) as $k ) {
			if ( isset( $m[ $k ] ) && is_string( $m[ $k ] ) && '' !== trim( $m[ $k ] ) ) {
				return sanitize_text_field( $m[ $k ] );
			}
		}
		return Schema::FONTS[ $key ] ?? $key;
	}

	/** @font-face rules for the bundled fonts (families "ycd-{key}"). */
	public static function font_css() {
		$css = '';
		foreach ( self::fonts() as $f ) {
			foreach ( $f['files'] as $weight => $src ) {
				$fmt  = preg_match( '/\.woff2$/', $src ) ? 'woff2' : ( preg_match( '/\.woff$/', $src ) ? 'woff' : ( preg_match( '/\.otf$/', $src ) ? 'opentype' : 'truetype' ) );
				$css .= "@font-face{font-family:'ycd-" . $f['key'] . "';src:url(" . esc_url( $src ) . ") format('" . $fmt . "');font-weight:" . (int) $weight . ';font-style:normal;font-display:swap}';
			}
		}
		return $css;
	}

	/**
	 * Styles and scripts of the screen.
	 *
	 * @param Host $host The plugin that runs the designer.
	 */
	public static function enqueue( Host $host ) {
		if ( self::$enqueued || ! $host->can_design() ) {
			return;
		}
		self::$enqueued = true;
		$v              = self::version();
		wp_enqueue_style( 'yalla-cert-editor', self::url( 'assets/editor.css' ), array(), $v );
		wp_add_inline_style( 'yalla-cert-editor', self::font_css() );
		wp_enqueue_script( 'yalla-cert-render', self::url( 'assets/editor/render.js' ), array(), $v, true );
		wp_enqueue_script( 'yalla-cert-editor', self::url( 'assets/editor.js' ), array( 'yalla-cert-render', 'wp-i18n' ), $v, true );
		wp_set_script_translations( 'yalla-cert-editor', 'yalla-cert', dirname( __DIR__ ) . '/languages' );
		if ( current_user_can( 'upload_files' ) ) {
			wp_enqueue_media();
		}
		wp_add_inline_script( 'yalla-cert-editor', 'window.yallaCertDesigner = ' . wp_json_encode( self::boot( $host ), JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE ) . ';', 'before' );
	}

	/**
	 * What the screen starts with.
	 *
	 * @param Host $host The plugin that runs the designer.
	 * @return array
	 */
	public static function boot( Host $host ) {
		$brand = array();
		foreach ( (array) $host->brand() as $k => $c ) {
			$c = Schema::color( $c, '' );
			if ( '' !== $c && ! in_array( $c, $brand, true ) ) {
				$brand[ sanitize_key( (string) $k ) ] = $c;
			}
		}
		$sample = array();
		foreach ( array( 'en', 'ar' ) as $lang ) {
			$sample[ $lang ] = array();
			foreach ( (array) $host->sample( $lang ) as $k => $val ) {
				if ( is_scalar( $val ) ) {
					$sample[ $lang ][ sanitize_key( (string) $k ) ] = (string) $val;
				}
			}
		}
		$ui = array();
		if ( is_readable( dirname( __DIR__ ) . '/assets/editor/ui-icons.json' ) ) {
			$ui = json_decode( (string) file_get_contents( dirname( __DIR__ ) . '/assets/editor/ui-icons.json' ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- a bundled file.
		}
		return array(
			'rest'       => esc_url_raw( rest_url( Rest::NS . '/' ) ),
			'nonce'      => wp_create_nonce( 'wp_rest' ),
			'host'       => (string) $host->id(),
			'rtl'        => is_rtl(),
			'lang'       => 0 === strpos( determine_locale(), 'ar' ) ? 'ar' : 'en',
			'readOnly'   => method_exists( $host, 'can_write' ) ? ! $host->can_write() : false,
			'media'      => current_user_can( 'upload_files' ),
			'templates'  => array_values( array_map( array( Store::class, 'for_editor' ), Store::all() ) ),
			'designs'    => array(
				'en' => array_values( array_map( array( Store::class, 'for_editor' ), Store::designs( 'en' ) ) ),
				'ar' => array_values( array_map( array( Store::class, 'for_editor' ), Store::designs( 'ar' ) ) ),
			),
			'designLang' => Store::lang(),
			'signature'  => method_exists( $host, 'signature_url' ) ? esc_url_raw( (string) $host->signature_url() ) : '',
			'default'    => Store::default_id(),
			'fonts'      => self::fonts(),
			'fontChains' => self::chains(),
			'icons'      => is_readable( dirname( __DIR__ ) . '/icons/icons.json' ) ? self::url( 'icons/icons.json' ) : '',
			'ui'         => is_array( $ui ) ? $ui : array(),
			'logo'       => esc_url_raw( (string) $host->logo_url() ),
			'site'       => (string) $host->site_name(),
			'brand'      => $brand,
			'sample'     => $sample,
			'vars'       => Schema::VARS,
			'blank'      => self::blank(),
		);
	}

	/**
	 * Each font's fallbacks, as the page and the PDF use them.
	 *
	 * @return array<string,string[]>
	 */
	public static function chains() {
		$out = array();
		if ( class_exists( Fonts::class ) ) {
			foreach ( array_keys( Fonts::choices() ) as $k ) {
				$out[ $k ] = Fonts::chain( $k );
			}
		}
		return $out;
	}

	/** A new template: name, title, course, date, code, QR and a signature line. */
	public static function blank() {
		$t = array(
			'name'     => '',
			'size'     => 'a4',
			'orient'   => 'landscape',
			'bg'       => array( 'color' => '#FFFFFF' ),
			'frame'    => array(
				'style' => 'double',
				'color' => '#1F2937',
				'width' => 3,
				'inset' => 3,
			),
			'fonts'    => array(
				'head' => 'playfair',
				'body' => 'inter',
			),
			'elements' => array(
				array(
					'id'      => 'kicker',
					'type'    => 'text',
					'text'    => __( 'Certificate of completion', 'yalla-cert' ),
					'x'       => 15,
					'y'       => 18,
					'w'       => 70,
					'h'       => 7,
					'size'    => 1.5,
					'weight'  => 600,
					'spacing' => 200,
					'upper'   => true,
					'color'   => '#6B7280',
					'font'    => 'inter',
				),
				array(
					'id'     => 'name',
					'type'   => 'text',
					'text'   => '{student_name}',
					'x'      => 10,
					'y'      => 30,
					'w'      => 80,
					'h'      => 16,
					'size'   => 5.2,
					'weight' => 700,
					'font'   => 'playfair',
				),
				array(
					'id'    => 'for',
					'type'  => 'text',
					'text'  => __( 'has successfully completed', 'yalla-cert' ),
					'x'     => 20,
					'y'     => 48,
					'w'     => 60,
					'h'     => 6,
					'size'  => 1.4,
					'color' => '#4B5563',
					'font'  => 'inter',
				),
				array(
					'id'     => 'title',
					'type'   => 'text',
					'text'   => '{title}',
					'x'      => 12,
					'y'      => 55,
					'w'      => 76,
					'h'      => 9,
					'size'   => 2.6,
					'weight' => 600,
					'font'   => 'inter',
				),
				array(
					'id'   => 'sig',
					'type' => 'signature',
					'x'    => 10,
					'y'    => 70,
					'w'    => 24,
					'h'    => 16,
					'name' => '{instructor}',
					'role' => __( 'Instructor', 'yalla-cert' ),
					'size' => 1.1,
					'rule' => true,
					'font' => 'inter',
				),
				array(
					'id'    => 'date',
					'type'  => 'text',
					'text'  => '{date}',
					'x'     => 38,
					'y'     => 78,
					'w'     => 24,
					'h'     => 5,
					'size'  => 1.2,
					'color' => '#4B5563',
					'font'  => 'inter',
				),
				array(
					'id'   => 'qr',
					'type' => 'qr',
					'x'    => 79,
					'y'    => 68,
					'w'    => 10,
					'h'    => 14,
				),
				array(
					'id'    => 'code',
					'type'  => 'text',
					'text'  => '{code}',
					'x'     => 70,
					'y'     => 83,
					'w'     => 28,
					'h'     => 4,
					'size'  => 0.9,
					'color' => '#6B7280',
					'font'  => 'inter',
				),
			),
		);
		return Schema::clean( $t );
	}

	/**
	 * Draws the screen.
	 *
	 * @param Host  $host The plugin that runs the designer.
	 * @param array $args header (bool, default true): show the screen's own title row.
	 */
	public static function render( Host $host, array $args = array() ) {
		if ( ! $host->can_design() ) {
			echo '<p>' . esc_html__( 'You can’t design certificates.', 'yalla-cert' ) . '</p>';
			return;
		}
		self::enqueue( $host );
		$header = ! isset( $args['header'] ) || $args['header'];
		echo '<div id="ycd-app" class="ycd" data-header="' . ( $header ? '1' : '0' ) . '" aria-busy="true">';
		echo '<p class="ycd-loading">' . esc_html__( 'Loading certificate designer…', 'yalla-cert' ) . '</p>';
		echo '<noscript><p>' . esc_html__( 'The certificate designer needs JavaScript.', 'yalla-cert' ) . '</p></noscript>';
		echo '</div>';
	}
}
