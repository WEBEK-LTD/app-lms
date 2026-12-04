<?php
/**
 * Made PDFs, kept so a certificate's PDF is drawn once per code and template
 * version, not on every request.
 *
 * Files live in uploads/yalla-cert-cache/ (closed to the web by .htaccess and
 * index.php) under a SHA-256 of everything that shapes the PDF: the code, the
 * template as saved, the values printed on it and this copy's version. A new
 * template version, name or title makes a new file; files not used for 30
 * days, and the oldest beyond 2000, are removed.
 *
 * @package YallaCertDesigner
 */

namespace Yalla\CertDesigner\Render;

defined( 'ABSPATH' ) || exit;

final class Pdf_Cache {

	const DIR   = 'yalla-cert-cache';
	const MAX   = 2000;
	const STALE = 2592000; // 30 days.

	/**
	 * The cache key of a PDF.
	 *
	 * @param array $parts Everything that shapes the file.
	 * @return string
	 */
	public static function key( array $parts ) {
		$parts[] = defined( 'YALLA_CERT_DESIGNER_VERSION' ) ? YALLA_CERT_DESIGNER_VERSION : '';
		return hash( 'sha256', (string) wp_json_encode( $parts ) );
	}

	/** The folder ('' when uploads can't be written). */
	private static function dir() {
		$up = wp_get_upload_dir();
		if ( ! empty( $up['error'] ) ) {
			return '';
		}
		$dir = trailingslashit( $up['basedir'] ) . self::DIR;
		if ( ! is_dir( $dir ) && ! wp_mkdir_p( $dir ) ) {
			return '';
		}
		if ( ! file_exists( $dir . '/index.php' ) ) {
			file_put_contents( $dir . '/index.php', "<?php\n// Silence is golden.\n" ); // phpcs:ignore WordPress.WP.AlternativeFunctions
			file_put_contents( $dir . '/.htaccess', "Require all denied\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n" ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		}
		return $dir;
	}

	/**
	 * A cached PDF, or ''.
	 *
	 * @param string $key Key from key().
	 * @return string
	 */
	public static function get( $key ) {
		if ( ! preg_match( '/^[a-f0-9]{64}$/', (string) $key ) ) {
			return '';
		}
		$dir  = self::dir();
		$file = '' !== $dir ? $dir . '/' . $key . '.pdf' : '';
		if ( '' === $file || ! is_readable( $file ) ) {
			return '';
		}
		$bytes = (string) file_get_contents( $file ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		if ( 0 !== strpos( $bytes, '%PDF-' ) ) {
			return '';
		}
		if ( filemtime( $file ) < time() - DAY_IN_SECONDS ) {
			touch( $file ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- still used: keep it.
		}
		return $bytes;
	}

	/**
	 * Keeps a PDF.
	 *
	 * @param string $key   Key from key().
	 * @param string $bytes PDF.
	 */
	public static function put( $key, $bytes ) {
		if ( ! preg_match( '/^[a-f0-9]{64}$/', (string) $key ) || 0 !== strpos( (string) $bytes, '%PDF-' ) ) {
			return;
		}
		$dir = self::dir();
		if ( '' === $dir ) {
			return;
		}
		$tmp = $dir . '/' . $key . '.' . wp_generate_password( 8, false ) . '.tmp';
		if ( false !== file_put_contents( $tmp, $bytes ) ) { // phpcs:ignore WordPress.WP.AlternativeFunctions
			rename( $tmp, $dir . '/' . $key . '.pdf' ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		}
		if ( ! get_transient( 'yalla_cert_cache_swept' ) ) {
			set_transient( 'yalla_cert_cache_swept', 1, HOUR_IN_SECONDS );
			self::sweep( $dir );
		}
	}

	/**
	 * A PDF from the cache, or made by $make and kept.
	 *
	 * @param array    $parts Everything that shapes the file.
	 * @param callable $make  Returns the PDF bytes ('' when it can't).
	 * @return string
	 */
	public static function remember( array $parts, callable $make ) {
		$key   = self::key( $parts );
		$bytes = self::get( $key );
		if ( '' !== $bytes ) {
			return $bytes;
		}
		$bytes = (string) call_user_func( $make );
		if ( '' !== $bytes ) {
			self::put( $key, $bytes );
		}
		return $bytes;
	}

	/** Removes stale files and the oldest beyond MAX. */
	private static function sweep( $dir ) {
		$files = array_merge( (array) glob( $dir . '/*.pdf' ), (array) glob( $dir . '/*.tmp' ) );
		if ( ! $files ) {
			return;
		}
		$times = array();
		foreach ( $files as $f ) {
			$t = (int) filemtime( $f );
			if ( $t < time() - ( substr( $f, -4 ) === '.tmp' ? HOUR_IN_SECONDS : self::STALE ) ) {
				wp_delete_file( $f );
				continue;
			}
			$times[ $f ] = $t;
		}
		if ( count( $times ) > self::MAX ) {
			asort( $times );
			foreach ( array_slice( array_keys( $times ), 0, count( $times ) - self::MAX ) as $f ) {
				wp_delete_file( $f );
			}
		}
	}

	/** Empties the cache (a template changed or was deleted: its files would no longer be used). */
	public static function clear() {
		$dir = self::dir();
		foreach ( '' !== $dir ? (array) glob( $dir . '/*.pdf' ) : array() as $f ) {
			wp_delete_file( $f );
		}
	}
}
