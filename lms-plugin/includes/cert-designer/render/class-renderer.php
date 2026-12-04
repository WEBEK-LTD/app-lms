<?php
/**
 * The module's rendering entry point: a template (a reference such as
 * "custom-{id}" / "design-{slug}", or the template itself) drawn as HTML for
 * pages and previews, or as a PDF, with the same layout. Also maps an issued
 * certificate (Host::issued()) to the template's variables and finds the
 * pictures the template uses (media library, the design's own pictures, the
 * host's logo and signature) as addresses for HTML and local files for PDF.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner\Render;

use Yalla\CertDesigner\Fonts\Fonts;
use Yalla\CertDesigner\Host;
use Yalla\CertDesigner\Pdf\Writer;
use Yalla\CertDesigner\Store;

defined( 'ABSPATH' ) || exit;

final class Renderer {

	/** @var bool The base CSS went out with a render in this request. */
	private static $css_sent = false;

	/** @var Host|null The host whose logo and signature fill templates. */
	private static $host = null;

	/**
	 * Sets the host used for the logo and the signature picture (the module boot does this).
	 *
	 * @param Host|null $host Host.
	 */
	public static function set_host( $host ) {
		self::$host = $host instanceof Host ? $host : null;
	}

	/** The host set, else the module's primary host. */
	private static function host() {
		if ( self::$host ) {
			return self::$host;
		}
		return class_exists( \Yalla\CertDesigner\Module::class ) ? \Yalla\CertDesigner\Module::host() : null;
	}

	/* ------------------------------------------------------------ templates */

	/**
	 * The language ready designs are drawn in on issued certificates: the site's ("ar"/"en").
	 *
	 * @return string
	 */
	public static function lang() {
		$loc  = function_exists( 'get_locale' ) ? (string) get_locale() : 'en_US';
		$lang = 0 === strpos( $loc, 'ar' ) ? 'ar' : 'en';
		/**
		 * Language of ready designs on certificates ("ar" or "en").
		 *
		 * @param string $lang Language.
		 */
		$lang = function_exists( 'apply_filters' ) ? apply_filters( 'yalla_cert_lang', $lang ) : $lang;
		return 'ar' === $lang ? 'ar' : 'en';
	}

	/**
	 * Is a template reference one of the designer's ("custom-{id}" or "design-{slug}") and does it exist?
	 *
	 * @param string $ref Reference.
	 * @return bool
	 */
	public static function exists( $ref ) {
		return null !== self::template( $ref );
	}

	/**
	 * The template a reference names, ready to draw, or null.
	 *
	 * @param string|array $ref  "custom-{id}", "design-{slug}", or a template.
	 * @param string|null  $lang Language of a ready design (null: the site's).
	 * @return array|null
	 */
	public static function template( $ref, $lang = null ) {
		if ( is_array( $ref ) ) {
			return $ref;
		}
		$ref = (string) $ref;
		if ( 0 !== strpos( $ref, 'custom-' ) && 0 !== strpos( $ref, 'design-' ) ) {
			return null;
		}
		if ( ! class_exists( Store::class ) ) {
			return null;
		}
		$t = Store::resolve( $ref, null !== $lang ? $lang : self::lang() );
		return is_array( $t ) ? $t : null;
	}

	/** A template in the layout's shape (ready designs in their language). */
	private static function prepare( array $t, $lang ) {
		if ( isset( $t['i18n'] ) && is_array( $t['i18n'] ) ) {
			$t = Layout::localize( $t, $lang );
		}
		return Layout::normalize( $t );
	}

	/**
	 * The drawing of a template.
	 *
	 * @param array|string $t    Template or reference.
	 * @param array        $vars Variable values.
	 * @param array        $opt  lang, placeholders (bool), with_hidden (bool).
	 * @return array|null Layout::build() result.
	 */
	public static function layout( $t, array $vars = array(), array $opt = array() ) {
		$lang = isset( $opt['lang'] ) && 'ar' === $opt['lang'] ? 'ar' : ( isset( $opt['lang'] ) ? 'en' : self::lang() );
		$t    = self::template( $t, $lang );
		if ( ! $t ) {
			return null;
		}
		$vars = array_map(
			function ( $v ) {
				return is_scalar( $v ) ? (string) $v : '';
			},
			$vars
		);
		return Layout::build(
			self::prepare( $t, $lang ),
			$vars,
			array( __CLASS__, 'asset' ),
			array(
				'placeholders' => ! empty( $opt['placeholders'] ),
				'with_hidden'  => ! empty( $opt['with_hidden'] ),
			)
		);
	}

	/* ----------------------------------------------------------------- HTML */

	/**
	 * A template drawn as HTML (escaped). With the base CSS and the fonts it
	 * uses in a style tag, the first time in a request (or always: css => true).
	 *
	 * @param array|string $t    Template or reference.
	 * @param array        $vars Variable values.
	 * @param array|string $opt  Options (or the language): lang, css (bool|"auto"), placeholders, id, label, class.
	 * @return string
	 */
	public static function html( $t, array $vars = array(), $opt = array() ) {
		$opt = is_array( $opt ) ? $opt : array( 'lang' => (string) $opt );
		$l   = self::layout( $t, $vars, $opt );
		if ( ! $l ) {
			return '';
		}
		$css = $opt['css'] ?? 'auto';
		$out = '';
		if ( true === $css || ( 'auto' === $css && ! self::$css_sent ) ) {
			self::$css_sent = true;
			$out           .= '<style>' . self::css( $l ) . '</style>';
		}
		return $out . Html::render(
			$l,
			array(
				'id'    => $opt['id'] ?? '',
				'label' => $opt['label'] ?? ( function_exists( '__' ) ? __( 'Certificate', 'yalla-cert' ) : 'Certificate' ),
				'class' => $opt['class'] ?? '',
				'size'  => ( $l['w'] > $l['h'] ? 'landscape' : 'portrait' ),
			)
		);
	}

	/**
	 * The CSS a rendered certificate needs: base rules and @font-face for its fonts.
	 *
	 * @param array|null $l A layout (its fonts), or null for every bundled font.
	 * @return string
	 */
	public static function css( $l = null ) {
		return Html::css() . Fonts::css( is_array( $l ) ? self::fonts( $l ) : null );
	}

	/**
	 * Font keys a layout's texts use.
	 *
	 * @param array $l Layout.
	 * @return string[]
	 */
	public static function fonts( array $l ) {
		$keys = array();
		foreach ( array_merge( array( array( 'items' => $l['bg'] ) ), $l['els'] ) as $g ) {
			foreach ( $g['items'] as $it ) {
				if ( isset( $it['font'] ) ) {
					$keys[ $it['font'] ] = true;
				}
			}
		}
		return array_keys( $keys );
	}

	/* ------------------------------------------------------------------ PDF */

	/**
	 * A template drawn as a PDF (bytes), or '' when it can't be.
	 *
	 * @param array|string $t     Template or reference.
	 * @param array        $vars  Variable values.
	 * @param array        $opt   lang, title.
	 * @return string
	 */
	public static function pdf( $t, array $vars = array(), array $opt = array() ) {
		$l = self::layout( $t, $vars, $opt );
		if ( ! $l || ! \Yalla\CertDesigner\Pdf\Pdf::available() ) {
			return '';
		}
		return Writer::render( $l, (string) ( $opt['title'] ?? '' ) );
	}

	/**
	 * Sends a PDF to the browser and ends the request.
	 *
	 * @param string $bytes    PDF.
	 * @param string $filename File name.
	 * @param bool   $download Save rather than show.
	 */
	public static function send_pdf( $bytes, $filename, $download = false ) {
		$filename = preg_replace( '/[^A-Za-z0-9._-]+/', '-', (string) $filename );
		$filename = '' !== trim( (string) $filename, '-.' ) ? $filename : 'certificate.pdf';
		nocache_headers();
		header( 'Content-Type: application/pdf' );
		header( 'Content-Disposition: ' . ( $download ? 'attachment' : 'inline' ) . '; filename="' . $filename . '"' );
		header( 'Content-Length: ' . strlen( $bytes ) );
		header( 'X-Content-Type-Options: nosniff' );
		echo $bytes; // phpcs:ignore WordPress.Security.EscapeOutput -- PDF bytes.
		exit;
	}

	/* ----------------------------------------------------------------- page */

	/**
	 * The public verification page of a code, from a host (for hosts without a page of their own).
	 *
	 * @param string    $code Certificate code.
	 * @param Host|null $host Host (null: the module's primary host).
	 * @return array Arguments for page().
	 */
	public static function page_args( $code, $host = null ) {
		$host = $host instanceof Host ? $host : self::host();
		$code = strtoupper( preg_replace( '/[^A-Za-z0-9-]/', '', (string) $code ) );
		$row  = null;
		if ( '' !== $code ) {
			// A public lookup: whole codes only, limited per visitor (Codes::find()).
			$find = function ( $c ) use ( $host ) {
				return class_exists( \Yalla\CertDesigner\Module::class ) ? \Yalla\CertDesigner\Module::issued( $c ) : ( $host ? $host->issued( $c ) : null );
			};
			$row  = \Yalla\CertDesigner\Codes::find( $code, $find );
			if ( is_array( $row ) && ! empty( $row['moved'] ) ) {
				$code = (string) $row['code'];
				$row  = $find( $code );
			}
		}
		$url = $host && '' !== $code ? (string) $host->verify_url( $code ) : '';
		return array(
			'code'      => $code,
			'issued'    => is_array( $row ) ? $row : null,
			'url'       => $url,
			'pdf_url'   => '' !== $url ? add_query_arg( 'pdf', 1, $url ) : '',
			'check_url' => $host ? (string) $host->verify_url( 'YCDCODE' ) : '',
			'host'      => $host,
		);
	}

	/**
	 * Prints the public verification page (templates/page.php): verified banner, the certificate,
	 * its details, PDF download, share, copy link and a form to check another code; revoked and
	 * not-found states.
	 *
	 * @param array $args code, issued (Host::issued() row or null), url (this page), pdf_url,
	 *                    check_url (address with "YCDCODE" in place of a code), host, template
	 *                    (reference, default: the row's), vars (default: from the row), status (HTTP).
	 */
	public static function page( array $args ) {
		$args = wp_parse_args(
			$args,
			array(
				'code'      => '',
				'issued'    => null,
				'url'       => '',
				'pdf_url'   => '',
				'check_url' => '',
				'host'      => null,
				'template'  => null,
				'vars'      => null,
			)
		);
		if ( ! headers_sent() ) {
			status_header( $args['issued'] ? 200 : 404 );
			nocache_headers();
			header( 'X-Robots-Tag: noindex' );
		}
		$ycd = $args;
		include dirname( __DIR__ ) . '/templates/page.php';
	}

	/**
	 * Sends the PDF of an issued certificate (Host::issued() row) and ends the request; false when it can't be made.
	 *
	 * @param array      $row      Issued certificate.
	 * @param array|null $vars     Variables (default: from the row).
	 * @param bool       $download Save rather than show.
	 * @return false
	 */
	public static function send_issued( array $row, $vars = null, $download = false ) {
		$tpl = self::template( (string) ( $row['template'] ?? '' ) );
		if ( ! $tpl ) {
			return false;
		}
		$vars = is_array( $vars ) ? $vars : self::vars( $row );
		// Drawn once per code, template version and printed values (Pdf_Cache), not on every request.
		$bytes = Pdf_Cache::remember(
			array( 'issued', (string) ( $row['code'] ?? '' ), $tpl, $vars, self::lang() ),
			function () use ( $tpl, $vars ) {
				return self::pdf(
					$tpl,
					$vars,
					array( 'title' => trim( $vars['student_name'] . ' · ' . $vars['title'], ' ·' ) )
				);
			}
		);
		if ( '' === $bytes ) {
			return false;
		}
		self::send_pdf( $bytes, 'certificate-' . strtolower( (string) ( $row['code'] ?? '' ) ) . '.pdf', $download );
		return false;
	}

	/* ------------------------------------------------------------ variables */

	/**
	 * The template variables of an issued certificate.
	 *
	 * @param array     $row  Host::issued() row: code, name, title, kind, date, grade, score, instructor.
	 * @param Host|null $host Host (site name, verification address); null: the one set.
	 * @return array<string,string>
	 */
	public static function vars( array $row, $host = null ) {
		$host  = $host instanceof Host ? $host : self::host();
		$code  = (string) ( $row['code'] ?? '' );
		$kind  = 'exam' === ( $row['kind'] ?? '' ) ? 'exam' : 'course';
		$title = (string) ( $row['title'] ?? '' );
		$ts    = ! empty( $row['date'] ) ? strtotime( $row['date'] . ' UTC' ) : false;
		$date  = $ts ? self::date( 'j F Y', $ts ) : '';
		$site  = $host ? (string) $host->site_name() : ( function_exists( 'get_bloginfo' ) ? (string) get_bloginfo( 'name' ) : '' );
		$vars  = array(
			'student_name'    => (string) ( $row['name'] ?? '' ),
			'title'           => $title,
			'course_title'    => 'course' === $kind ? $title : '',
			'exam_title'      => 'exam' === $kind ? $title : '',
			'date'            => $date,
			'issue_date_long' => $ts ? self::date( 'l, j F Y', $ts ) : '',
			'grade'           => (string) ( $row['grade'] ?? '' ),
			'score'           => (string) ( $row['score'] ?? '' ),
			'code'            => $code,
			'instructor'      => (string) ( $row['instructor'] ?? '' ),
			'signature'       => (string) ( $row['instructor'] ?? '' ),
			'site_name'       => $site,
			'verify_url'      => $host && '' !== $code ? (string) $host->verify_url( $code ) : '',
		);
		/**
		 * The variables a certificate's template is filled with.
		 *
		 * @param array $vars Name => value.
		 * @param array $row  Issued certificate.
		 */
		return function_exists( 'apply_filters' ) ? (array) apply_filters( 'yalla_cert_vars', $vars, $row ) : $vars;
	}

	/** A date in the site's language, with Western digits. */
	private static function date( $format, $ts ) {
		$s = function_exists( 'wp_date' ) ? (string) wp_date( $format, $ts ) : gmdate( $format, $ts );
		return strtr( $s, array_combine( array( '٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩' ), range( '0', '9' ) ) );
	}

	/* --------------------------------------------------------------- assets */

	/**
	 * A picture of the template: [ url, file ] (file '' when there is no local copy), or null.
	 *
	 * @param string $kind image | logo | signature | background.
	 * @param array  $e    The element (attachment, asset, url).
	 * @return array|null
	 */
	public static function asset( $kind, array $e ) {
		$att = (int) ( $e['attachment'] ?? 0 );
		if ( $att > 0 ) {
			return self::attachment( $att );
		}
		$name = (string) ( $e['asset'] ?? '' );
		if ( '' !== $name && preg_match( '/^[a-z0-9][a-z0-9_-]{0,60}\.(svg|png|jpe?g|webp)$/', $name ) ) {
			$file = dirname( __DIR__ ) . '/designs/assets/' . $name;
			if ( is_readable( $file ) ) {
				return array(
					'url'  => class_exists( Store::class ) ? Store::asset_url( $name ) : '',
					'file' => $file,
				);
			}
		}
		if ( 'logo' === $kind ) {
			$h = self::host();
			return self::from_url( $h ? (string) $h->logo_url() : '' );
		}
		if ( 'signature' === $kind ) {
			return ! empty( $e['main'] ) ? self::signature() : null;
		}
		if ( 'background' === $kind && ! empty( $e['url'] ) ) {
			return self::from_url( (string) $e['url'] );
		}
		return null;
	}

	/** The site's own signature picture (when a signature element has none of its own). */
	private static function signature() {
		$url = '';
		$h   = self::host();
		if ( $h && method_exists( $h, 'signature_url' ) ) {
			$url = (string) $h->signature_url();
		}
		if ( '' === $url && function_exists( 'get_option' ) ) {
			// Yalla LMS certificate settings › Signature (the picture the old builder drew).
			$s   = get_option( 'yalla_lms_settings', array() );
			$att = is_array( $s ) && isset( $s['certificate.signature'] ) ? (int) $s['certificate.signature'] : 0;
			if ( $att > 0 ) {
				return self::attachment( $att );
			}
		}
		/**
		 * Address of the signature picture of signature elements without their own.
		 *
		 * @param string $url Address ('' for none).
		 */
		$url = function_exists( 'apply_filters' ) ? (string) apply_filters( 'yalla_cert_signature_url', $url ) : $url;
		return self::from_url( $url );
	}

	/** A media library picture (large size). */
	private static function attachment( $id ) {
		if ( ! function_exists( 'wp_get_attachment_image_src' ) || ! wp_attachment_is_image( $id ) ) {
			return null;
		}
		$src = wp_get_attachment_image_src( $id, 'large' );
		if ( ! $src ) {
			return null;
		}
		$file = self::file_of( (string) $src[0] );
		if ( '' === $file ) {
			$file = (string) get_attached_file( $id );
			$file = self::allowed( $file ) ? $file : '';
		}
		return array(
			'url'  => (string) $src[0],
			'file' => $file,
		);
	}

	/** A picture by address (local file when the address is on this site). */
	private static function from_url( $url ) {
		$url = function_exists( 'esc_url_raw' ) ? esc_url_raw( $url ) : $url;
		if ( '' === $url ) {
			return null;
		}
		return array(
			'url'  => $url,
			'file' => self::file_of( $url ),
		);
	}

	/**
	 * The local file of an address on this site (uploads, plugins, content), or ''.
	 *
	 * @param string $url Address.
	 * @return string
	 */
	public static function file_of( $url ) {
		// Only this site's own addresses (or a bare path), and the path as it will be read.
		$host = strtolower( (string) wp_parse_url( $url, PHP_URL_HOST ) );
		if ( '' !== $host && ! in_array( $host, self::own_hosts(), true ) ) {
			return '';
		}
		$path = rawurldecode( (string) wp_parse_url( $url, PHP_URL_PATH ) );
		if ( '' === $path || false !== strpos( $path, '..' ) || false !== strpos( $path, "\0" ) || false !== strpos( $path, '\\' ) || ! preg_match( '/\.(png|jpe?g|gif|webp|svg)$/i', $path ) ) {
			return '';
		}
		$roots = array();
		$up    = wp_get_upload_dir();
		if ( empty( $up['error'] ) ) {
			$roots[ $up['baseurl'] ] = $up['basedir'];
		}
		$roots[ plugins_url() ] = WP_PLUGIN_DIR;
		$roots[ content_url() ] = WP_CONTENT_DIR;
		$roots[ site_url() ]    = ABSPATH;
		foreach ( $roots as $base => $dir ) {
			$bp = (string) wp_parse_url( $base, PHP_URL_PATH );
			$bp = rtrim( $bp, '/' ) . '/';
			if ( 0 === strpos( $path, $bp ) || '/' === $bp ) {
				$file = rtrim( $dir, '/' ) . '/' . substr( $path, strlen( $bp ) );
				if ( self::allowed( $file ) ) {
					return $file;
				}
			}
		}
		return '';
	}

	/** Hosts of this site's own addresses (home, site, uploads, content, plugins). */
	private static function own_hosts() {
		$hosts = array();
		$up    = wp_get_upload_dir();
		foreach ( array( home_url(), site_url(), content_url(), plugins_url(), empty( $up['error'] ) ? $up['baseurl'] : '' ) as $u ) {
			$h = strtolower( (string) wp_parse_url( (string) $u, PHP_URL_HOST ) );
			if ( '' !== $h ) {
				$hosts[ $h ] = $h;
			}
		}
		return array_values( $hosts );
	}

	/** Is a file a readable picture inside the site's folders? */
	private static function allowed( $file ) {
		$real = '' !== $file ? realpath( $file ) : false;
		if ( ! $real || ! is_file( $real ) || ! preg_match( '/\.(png|jpe?g|gif|webp|svg)$/i', $real ) ) {
			return false;
		}
		foreach ( array( WP_CONTENT_DIR, ABSPATH, dirname( __DIR__ ) ) as $root ) {
			$r = realpath( $root );
			if ( $r && 0 === strpos( $real, rtrim( $r, '/' ) . '/' ) ) {
				return true;
			}
		}
		return false;
	}
}
