<?php
/**
 * The certificate designer: autoloading, hosts and start-up.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner;

defined( 'ABSPATH' ) || exit;

final class Module {

	/** @var Host[] Plugins that carry the designer, by id. */
	private static $hosts = array();

	/** @var bool */
	private static $booted = false;

	/** Register the class loader of the running copy. */
	public static function load() {
		spl_autoload_register( array( __CLASS__, 'autoload' ) );
		require_once __DIR__ . '/class-host.php';
	}

	/**
	 * Yalla\CertDesigner\Sub\Class_Name => sub/class-class-name.php in this folder.
	 *
	 * @param string $class_name Class.
	 */
	public static function autoload( $class_name ) {
		$ns = __NAMESPACE__ . '\\';
		if ( 0 !== strpos( $class_name, $ns ) ) {
			return;
		}
		$parts = explode( '\\', substr( $class_name, strlen( $ns ) ) );
		$name  = array_pop( $parts );
		$dir   = $parts ? strtolower( implode( '/', $parts ) ) . '/' : '';
		$file  = __DIR__ . '/' . $dir . 'class-' . strtolower( str_replace( '_', '-', $name ) ) . '.php';
		if ( is_readable( $file ) ) {
			require_once $file;
		}
	}

	/**
	 * Start the designer.
	 *
	 * @param Host[] $hosts Plugins that carry it, by id.
	 */
	public static function boot( array $hosts ) {
		if ( self::$booted || ! $hosts ) {
			return;
		}
		self::$booted = true;
		self::$hosts  = $hosts;
		add_action( 'init', array( __CLASS__, 'textdomain' ), 1 );
		Codes::register();
		Rest::register( self::host() );
	}

	/** The module's own translations (text domain yalla-cert). */
	public static function textdomain() {
		$locale = determine_locale();
		$file   = __DIR__ . '/languages/yalla-cert-' . $locale . '.mo';
		if ( ! is_readable( $file ) && false !== strpos( $locale, '_' ) ) {
			$file = __DIR__ . '/languages/yalla-cert-' . strtok( $locale, '_' ) . '.mo';
		}
		if ( is_readable( $file ) ) {
			load_textdomain( 'yalla-cert', $file, $locale );
		}
	}

	/**
	 * The host that owns the screens: Yalla LMS when present, else the first.
	 *
	 * @param string $id A host id to prefer ('lms', 'exams').
	 * @return Host|null
	 */
	public static function host( $id = '' ) {
		if ( '' !== $id && isset( self::$hosts[ $id ] ) ) {
			return self::$hosts[ $id ];
		}
		if ( isset( self::$hosts['lms'] ) ) {
			return self::$hosts['lms'];
		}
		$first = reset( self::$hosts );
		return $first ? $first : null;
	}

	/**
	 * Whether a host plugin is present.
	 *
	 * @param string $id Host id.
	 * @return bool
	 */
	public static function has( $id ) {
		return isset( self::$hosts[ $id ] );
	}

	/**
	 * An issued certificate from any host.
	 *
	 * @param string $code Certificate code.
	 * @return array|null
	 */
	public static function issued( $code ) {
		$code = strtoupper( sanitize_text_field( (string) $code ) );
		if ( '' === $code ) {
			return null;
		}
		foreach ( self::$hosts as $h ) {
			$row = $h->issued( $code );
			if ( is_array( $row ) ) {
				return $row;
			}
		}
		/** Lets other plugins find certificates they issued. */
		$row = apply_filters( 'yalla_cert_lookup', null, $code );
		return is_array( $row ) ? $row : null;
	}

	/** Folder of the running copy. */
	public static function dir() {
		return __DIR__ . '/';
	}
}
