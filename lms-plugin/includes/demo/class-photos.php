<?php
/**
 * Demo photos: public-domain (CC0) photographs copied into the media library
 * by the demo import. Each folder has its CREDITS.md.
 *
 * - The default template's photos ship with the plugin, in includes/demo/photos/.
 * - Every other starter template's photos are in the source at
 *   includes/demo/templates/<slug>/photos/, but the plugin zip leaves them out
 *   (bin/build-zip.sh) to stay small. bin/build-template-photos.sh makes one
 *   zip per template, which Yallapp hosts at
 *   {platform}/plugin/yalla-lms/template-photos/<slug>.zip. The import
 *   downloads it, checks its sha256 against includes/demo/templates/photos-manifest.php
 *   (shipped in the plugin, so a download can't be swapped) and unzips it into
 *   uploads/yalla-lms/template-photos/<slug>/, keeping only .jpg, .webp and .md
 *   files under a size cap. The plugin folder is never written to (updates replace it).
 *
 * Lookups try the bundled folder first, then the downloaded one. A missing
 * photo falls back to a drawn cover (Cover).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Demo;

use WP_Error;
use YallaLMS\License\License_Client;

defined( 'ABSPATH' ) || exit;

final class Photos {

	/** Folder, relative to the plugin. */
	const DIR = 'includes/demo/photos/';

	/** Folder of the starter templates, relative to the plugin. */
	const TEMPLATES = 'includes/demo/templates/';

	/** Downloaded photos, relative to the uploads folder. */
	const UPLOADS = 'yalla-lms/template-photos/';

	/** Option: templates whose photos were downloaded, slug => sha256 of the zip. */
	const OPTION = 'yalla_lms_template_photos';

	/** Largest photo accepted from a download, in bytes. */
	const MAX_PHOTO = 2097152;

	/** Largest text file (CREDITS.md) accepted from a download, in bytes. */
	const MAX_TEXT = 65536;

	/** @var array|null The manifest, once read. */
	private static $manifest = null;

	/**
	 * A template slug as used in folder names ('' for the default template).
	 *
	 * @param string $template Slug.
	 * @return string
	 */
	private static function slug( $template ) {
		$template = preg_replace( '/[^a-z0-9\-]/', '', strtolower( (string) $template ) );
		return Demo::DEFAULT_TEMPLATE === $template ? '' : $template;
	}

	/**
	 * The plugin's own folder for a template's photos.
	 *
	 * @param string $template Template slug.
	 * @return string Absolute path with a trailing slash.
	 */
	public static function bundled_dir( $template = '' ) {
		$slug = self::slug( $template );
		return '' === $slug ? YALLA_LMS_DIR . self::DIR : YALLA_LMS_DIR . self::TEMPLATES . $slug . '/photos/';
	}

	/**
	 * Where a template's downloaded photos go: uploads/yalla-lms/template-photos/<slug>/.
	 *
	 * @param string $template Template slug ('' for the parent folder).
	 * @return string Absolute path with a trailing slash, or '' outside WordPress.
	 */
	public static function downloaded_dir( $template = '' ) {
		if ( ! function_exists( 'wp_upload_dir' ) ) {
			return '';
		}
		$up = wp_upload_dir( null, false );
		if ( empty( $up['basedir'] ) ) {
			return '';
		}
		$slug = self::slug( $template );
		return trailingslashit( $up['basedir'] ) . self::UPLOADS . ( '' === $slug ? '' : $slug . '/' );
	}

	/**
	 * Whether the plugin itself holds a template's photos (always for the default template).
	 *
	 * @param string $template Template slug.
	 * @return bool
	 */
	public static function is_bundled( $template = '' ) {
		if ( '' === self::slug( $template ) ) {
			return true;
		}
		$bundled = (bool) glob( self::bundled_dir( $template ) . '*.jpg' );
		/**
		 * Filters whether the plugin folder holds a starter template's photos.
		 * The installable zip doesn't; a development copy that does can return
		 * false to try the download as a site with the zip would.
		 *
		 * @param bool   $bundled  Whether the photos are in the plugin folder.
		 * @param string $template Template slug.
		 */
		return function_exists( 'apply_filters' ) ? (bool) apply_filters( 'yalla_lms_template_photos_bundled', $bundled, self::slug( $template ) ) : $bundled;
	}

	/**
	 * The folder holding a template's photos: the bundled one when it has
	 * photos, else the downloaded one.
	 *
	 * @param string $template Template slug; '' or the default template uses the main folder.
	 * @return string Absolute path with a trailing slash.
	 */
	public static function dir( $template = '' ) {
		if ( self::is_bundled( $template ) ) {
			return self::bundled_dir( $template );
		}
		$down = self::downloaded_dir( $template );
		return '' !== $down ? $down : self::bundled_dir( $template );
	}

	/**
	 * The file for a photo key, or '' when there is none.
	 *
	 * @param string $key      Course, path or post slug, or hero, why, about-1, about-2.
	 * @param string $template Starter template slug ('' for the default).
	 * @return string
	 */
	public static function path( $key, $template = '' ) {
		$key = preg_replace( '/[^a-z0-9\-]/', '', strtolower( (string) $key ) );
		if ( '' === $key ) {
			return '';
		}
		$bundled = self::is_bundled( $template );
		foreach ( array( $bundled ? self::bundled_dir( $template ) : '', '' === self::slug( $template ) ? '' : self::downloaded_dir( $template ) ) as $dir ) {
			if ( '' !== $dir && is_readable( $dir . $key . '.jpg' ) ) {
				return $dir . $key . '.jpg';
			}
		}
		return '';
	}

	/* ------------------------------------------------------------ downloads */

	/**
	 * The photo zips Yallapp hosts, from includes/demo/templates/photos-manifest.php
	 * (written by bin/build-template-photos.sh): slug => file, sha256, size, photos.
	 *
	 * @return array<string,array>
	 */
	public static function manifest() {
		if ( null === self::$manifest ) {
			$file           = YALLA_LMS_DIR . self::TEMPLATES . 'photos-manifest.php';
			$data           = is_readable( $file ) ? require $file : array();
			self::$manifest = is_array( $data ) ? $data : array();
		}
		return self::$manifest;
	}

	/**
	 * A template's entry in the manifest, or null.
	 *
	 * @param string $template Template slug.
	 * @return array|null
	 */
	public static function entry( $template ) {
		$m    = self::manifest();
		$slug = self::slug( $template );
		return '' !== $slug && isset( $m[ $slug ]['sha256'], $m[ $slug ]['size'] ) && preg_match( '/^[a-f0-9]{64}$/', (string) $m[ $slug ]['sha256'] ) ? $m[ $slug ] : null;
	}

	/**
	 * Whether a template's photos are on this site (bundled, or downloaded and
	 * still matching the manifest).
	 *
	 * @param string $template Template slug.
	 * @return bool
	 */
	public static function have( $template ) {
		if ( self::is_bundled( $template ) ) {
			return true;
		}
		$entry = self::entry( $template );
		$got   = function_exists( 'get_option' ) ? (array) get_option( self::OPTION, array() ) : array();
		$slug  = self::slug( $template );
		return $entry && isset( $got[ $slug ] ) && hash_equals( (string) $entry['sha256'], (string) $got[ $slug ] ) && (bool) glob( self::downloaded_dir( $template ) . '*.jpg' );
	}

	/**
	 * What the gallery and the import screens say about a template's photos.
	 *
	 * @param string $template Template slug.
	 * @return array{bundled:bool,present:bool,size:int}
	 */
	public static function info( $template ) {
		$entry = self::entry( $template );
		return array(
			'bundled' => self::is_bundled( $template ),
			'present' => self::have( $template ),
			'size'    => $entry ? (int) $entry['size'] : 0,
		);
	}

	/**
	 * Where a template's photos zip is downloaded from: the Yallapp platform the
	 * updater and the licence use, with the licence key the way the updater sends it.
	 *
	 * @param string $template Template slug.
	 * @return string
	 */
	public static function url( $template ) {
		$slug  = self::slug( $template );
		$url   = License_Client::base_url() . '/plugin/yalla-lms/template-photos/' . rawurlencode( $slug ) . '.zip';
		$key   = (string) get_option( License_Client::KEY_OPTION, '' );
		$query = array( 'version' => YALLA_LMS_VERSION );
		if ( '' !== $key ) {
			$query = array(
				'license_key' => $key,
				'site_url'    => home_url( '/' ),
				'version'     => YALLA_LMS_VERSION,
			);
		}
		/**
		 * Filters where a starter template's photos zip is downloaded from.
		 *
		 * @param string $url  Address, with the licence key and site when the site has a key.
		 * @param string $slug Template slug.
		 */
		return (string) apply_filters( 'yalla_lms_template_photos_url', $url . '?' . http_build_query( $query ), $slug );
	}

	/**
	 * Makes sure a template's photos are on the site, downloading them when needed.
	 *
	 * @param string $template Template slug.
	 * @return true|WP_Error
	 */
	public static function ensure( $template ) {
		if ( self::have( $template ) ) {
			return true;
		}
		if ( ! self::entry( $template ) ) {
			return new WP_Error( 'photos_unknown', __( 'This template has no photos to download.', 'yalla-lms' ) );
		}
		return self::download( $template );
	}

	/**
	 * Downloads, checks and unzips a template's photos into the uploads folder.
	 *
	 * @param string $template Template slug.
	 * @return true|WP_Error
	 */
	public static function download( $template ) {
		$slug  = self::slug( $template );
		$entry = self::entry( $slug );
		$dest  = self::downloaded_dir( $slug );
		if ( ! $entry || '' === $dest ) {
			return new WP_Error( 'photos_unknown', __( 'This template has no photos to download.', 'yalla-lms' ) );
		}
		require_once ABSPATH . 'wp-admin/includes/file.php';
		$tmp = download_url( self::url( $slug ), 120 );
		if ( is_wp_error( $tmp ) ) {
			return new WP_Error( 'photos_download', __( 'The photos could not be downloaded from Yallapp.', 'yalla-lms' ), array( 'reason' => $tmp->get_error_code() ) );
		}
		$stage = self::downloaded_dir() . '.unzip-' . $slug . '-' . wp_generate_password( 8, false, false ) . '/';
		try {
			if ( (int) filesize( $tmp ) !== (int) $entry['size'] || ! hash_equals( (string) $entry['sha256'], (string) hash_file( 'sha256', $tmp ) ) ) {
				return new WP_Error( 'photos_hash', __( 'The downloaded photos did not match this version of Yalla LMS, so they were not used.', 'yalla-lms' ) );
			}
			if ( ! wp_mkdir_p( $stage ) || ! WP_Filesystem( false, $stage, true ) ) {
				return new WP_Error( 'photos_write', __( 'The photos could not be saved in the uploads folder.', 'yalla-lms' ) );
			}
			$done = unzip_file( $tmp, $stage );
			if ( is_wp_error( $done ) ) {
				return new WP_Error( 'photos_unzip', __( 'The photos could not be unpacked.', 'yalla-lms' ), array( 'reason' => $done->get_error_code() ) );
			}
			self::delete_dir( $dest );
			wp_mkdir_p( $dest );
			$kept = 0;
			$it   = new \RecursiveIteratorIterator( new \RecursiveDirectoryIterator( $stage, \FilesystemIterator::SKIP_DOTS ) );
			foreach ( $it as $f ) {
				if ( ! $f->isFile() || $f->isLink() ) {
					continue;
				}
				$name = $f->getFilename();
				$ext  = strtolower( pathinfo( $name, PATHINFO_EXTENSION ) );
				$cap  = 'md' === $ext ? self::MAX_TEXT : self::MAX_PHOTO;
				if ( ! in_array( $ext, array( 'jpg', 'webp', 'md' ), true ) || ! preg_match( '/^[A-Za-z0-9][A-Za-z0-9._-]*$/', $name ) || $f->getSize() > $cap || $f->getSize() < 1 ) {
					continue;
				}
				if ( 'md' !== $ext ) {
					// A real JPEG or WebP image: its signature first, then its size.
					$head = (string) file_get_contents( $f->getPathname(), false, null, 0, 12 ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- a local file.
					$sig  = 'jpg' === $ext ? "\xFF\xD8\xFF" === substr( $head, 0, 3 ) : ( 'RIFF' === substr( $head, 0, 4 ) && 'WEBP' === substr( $head, 8, 4 ) );
					$img  = $sig ? wp_getimagesize( $f->getPathname() ) : false;
					if ( ! $img || empty( $img[0] ) ) {
						continue;
					}
					++$kept;
				}
				copy( $f->getPathname(), $dest . $name );
			}
			if ( ! $kept ) {
				self::delete_dir( $dest );
				return new WP_Error( 'photos_empty', __( 'The download held no photos.', 'yalla-lms' ) );
			}
			$got          = (array) get_option( self::OPTION, array() );
			$got[ $slug ] = (string) $entry['sha256'];
			update_option( self::OPTION, $got, false );
			return true;
		} finally {
			wp_delete_file( $tmp );
			self::delete_dir( $stage );
		}
	}

	/**
	 * Deletes every downloaded template's photos (demo remove, uninstall).
	 */
	public static function forget_downloads() {
		$dir = self::downloaded_dir();
		if ( '' !== $dir ) {
			self::delete_dir( $dir );
			$parent = dirname( $dir );
			if ( is_dir( $parent ) && ! array_diff( (array) scandir( $parent ), array( '.', '..' ) ) ) {
				rmdir( $parent ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_rmdir -- our own empty folder.
			}
		}
		delete_option( self::OPTION );
	}

	/**
	 * Deletes a folder of ours under uploads/yalla-lms/template-photos/ with what it holds.
	 *
	 * @param string $dir Folder.
	 */
	private static function delete_dir( $dir ) {
		$root = self::downloaded_dir();
		$dir  = untrailingslashit( (string) $dir );
		if ( '' === $root || '' === $dir || 0 !== strpos( $dir . '/', $root ) || ! is_dir( $dir ) || is_link( $dir ) ) {
			return;
		}
		$it = new \RecursiveIteratorIterator( new \RecursiveDirectoryIterator( $dir, \FilesystemIterator::SKIP_DOTS ), \RecursiveIteratorIterator::CHILD_FIRST );
		foreach ( $it as $f ) {
			if ( $f->isDir() && ! $f->isLink() ) {
				rmdir( $f->getPathname() ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_rmdir -- our own folder.
			} else {
				wp_delete_file( $f->getPathname() );
			}
		}
		rmdir( $dir ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_rmdir -- our own folder.
	}

	/* ---------------------------------------------------------------- media */

	/**
	 * Copies a photo into the media library.
	 *
	 * @param string $key       Photo key.
	 * @param string $title     Attachment title.
	 * @param string $alt       Alt text.
	 * @param int    $parent_id Post it belongs to.
	 * @param string $template  Starter template slug ('' for the default).
	 * @return int Attachment ID, or 0.
	 */
	public static function attach( $key, $title, $alt = '', $parent_id = 0, $template = '' ) {
		$file = self::path( $key, $template );
		if ( '' === $file ) {
			return 0;
		}
		$bytes = file_get_contents( $file ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- a local file in the plugin.
		if ( false === $bytes || '' === $bytes ) {
			return 0;
		}
		$up = wp_upload_bits( 'yalla-demo-' . basename( $file ), null, $bytes );
		if ( ! empty( $up['error'] ) ) {
			return 0;
		}
		$id = wp_insert_attachment(
			array(
				'post_mime_type' => 'image/jpeg',
				'post_title'     => $title,
				'post_content'   => '',
				'post_status'    => 'inherit',
				'guid'           => $up['url'],
			),
			$up['file'],
			(int) $parent_id,
			true
		);
		if ( is_wp_error( $id ) ) {
			wp_delete_file( $up['file'] );
			return 0;
		}
		require_once ABSPATH . 'wp-admin/includes/image.php';
		wp_update_attachment_metadata( $id, wp_generate_attachment_metadata( $id, $up['file'] ) );
		if ( '' !== $alt ) {
			update_post_meta( $id, '_wp_attachment_image_alt', $alt );
		}
		return (int) $id;
	}
}
