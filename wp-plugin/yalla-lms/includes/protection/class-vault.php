<?php
/**
 * Protected storage: files moved out of reach of direct links.
 *
 * A protected attachment lives in uploads/yalla-protected/<random>/ and every
 * URL WordPress builds for it is replaced by a short-lived signed link for the
 * signed-in student. The folder refuses direct requests on Apache/LiteSpeed
 * (.htaccess) and IIS (web.config); on Nginx the folder name is random and the
 * docs give the one-line rule to add.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Protection;

use YallaLMS\Core\Settings;

defined( 'ABSPATH' ) || exit;

final class Vault {

	const META = '_yalla_protected';
	const DIR  = 'yalla-protected';

	/** @var Settings */
	private $settings;

	public function __construct( Settings $settings ) {
		$this->settings = $settings;
	}

	public function register() {
		add_filter( 'wp_get_attachment_url', array( $this, 'filter_url' ), 20, 2 );
		add_filter( 'image_downsize', array( $this, 'filter_downsize' ), 20, 3 );
		add_filter( 'wp_calculate_image_srcset', array( $this, 'filter_srcset' ), 20, 5 );
		add_filter( 'attachment_fields_to_edit', array( $this, 'field' ), 10, 2 );
		add_filter( 'attachment_fields_to_save', array( $this, 'save_field' ), 10, 2 );
		add_filter( 'bulk_actions-upload', array( $this, 'bulk_actions' ) );
		add_filter( 'handle_bulk_actions-upload', array( $this, 'handle_bulk' ), 10, 3 );
		add_filter( 'media_row_actions', array( $this, 'row_label' ), 10, 2 );
		add_action( 'delete_attachment', array( $this, 'on_delete' ) );
	}

	/* ---------------------------------------------------------------- storage */

	public static function base_dir() {
		$up = wp_upload_dir( null, false );
		return trailingslashit( $up['basedir'] ) . self::DIR;
	}

	/** Creates the folder and the files that refuse direct requests. */
	public static function ensure_dir() {
		$dir = self::base_dir();
		if ( ! is_dir( $dir ) ) {
			wp_mkdir_p( $dir );
		}
		$files = array(
			'.htaccess'  => "# Yalla LMS: files here are served only through signed links.\n<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nOrder deny,allow\nDeny from all\n</IfModule>\n",
			'web.config' => "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<configuration><system.webServer><authorization><deny users=\"*\" /></authorization></system.webServer></configuration>\n",
			'index.php'  => "<?php\n// Silence is golden.\n",
		);
		foreach ( $files as $name => $body ) {
			if ( ! file_exists( $dir . '/' . $name ) ) {
				file_put_contents( $dir . '/' . $name, $body ); // phpcs:ignore WordPress.WP.AlternativeFunctions
			}
		}
		return $dir;
	}

	public static function is_protected( $attachment_id ) {
		return (bool) get_post_meta( $attachment_id, self::META, true );
	}

	/** Absolute path of the original file (works for protected and normal files). */
	public static function path( $attachment_id ) {
		$file = get_attached_file( $attachment_id, true );
		return $file && file_exists( $file ) ? $file : '';
	}

	/** Absolute path of a generated image size, or the original. */
	public static function size_path( $attachment_id, $size ) {
		$file = self::path( $attachment_id );
		if ( ! $file || ! $size || 'full' === $size ) {
			return $file;
		}
		$meta = wp_get_attachment_metadata( $attachment_id );
		if ( ! empty( $meta['sizes'][ $size ]['file'] ) ) {
			$p = dirname( $file ) . '/' . $meta['sizes'][ $size ]['file'];
			if ( file_exists( $p ) ) {
				return $p;
			}
		}
		return $file;
	}

	/**
	 * Moves an attachment (and its image sizes) into protected storage.
	 *
	 * @return true|\WP_Error
	 */
	public static function protect( $attachment_id ) {
		if ( self::is_protected( $attachment_id ) ) {
			return true;
		}
		$file = self::path( $attachment_id );
		if ( ! $file ) {
			return new \WP_Error( 'no_file', __( 'The file for this item is missing.', 'yalla-lms' ) );
		}
		$dest_dir = trailingslashit( self::ensure_dir() ) . strtolower( wp_generate_password( 20, false ) );
		wp_mkdir_p( $dest_dir );
		$moved = self::move_set( $attachment_id, $file, $dest_dir );
		if ( is_wp_error( $moved ) ) {
			return $moved;
		}
		update_post_meta( $attachment_id, self::META, 1 );
		do_action( 'yalla_lms_file_protected', $attachment_id );
		return true;
	}

	/** Moves a protected attachment back into the normal uploads folder. */
	public static function unprotect( $attachment_id ) {
		if ( ! self::is_protected( $attachment_id ) ) {
			return true;
		}
		$file = self::path( $attachment_id );
		if ( ! $file ) {
			delete_post_meta( $attachment_id, self::META );
			return true;
		}
		$up    = wp_upload_dir();
		$moved = self::move_set( $attachment_id, $file, $up['path'] );
		if ( is_wp_error( $moved ) ) {
			return $moved;
		}
		$old_dir = dirname( $file );
		delete_post_meta( $attachment_id, self::META );
		if ( 0 === strpos( $old_dir, self::base_dir() . '/' ) ) {
			@rmdir( $old_dir ); // phpcs:ignore WordPress.PHP.NoSilencedErrors,WordPress.WP.AlternativeFunctions -- empty folder only.
		}
		return true;
	}

	/** Moves the main file plus image sizes and updates the attachment's paths. */
	private static function move_set( $attachment_id, $file, $dest_dir ) {
		$src_dir = dirname( $file );
		$meta    = wp_get_attachment_metadata( $attachment_id );
		$names   = array( basename( $file ) );
		if ( is_array( $meta ) ) {
			foreach ( isset( $meta['sizes'] ) ? (array) $meta['sizes'] : array() as $s ) {
				if ( ! empty( $s['file'] ) ) {
					$names[] = $s['file'];
				}
			}
			if ( ! empty( $meta['original_image'] ) ) {
				$names[] = $meta['original_image'];
			}
		}
		$main = wp_unique_filename( $dest_dir, basename( $file ) );
		foreach ( array_unique( $names ) as $i => $name ) {
			$from = $src_dir . '/' . $name;
			$to   = $dest_dir . '/' . ( 0 === $i ? $main : $name );
			if ( file_exists( $from ) && ! @rename( $from, $to ) ) { // phpcs:ignore WordPress.PHP.NoSilencedErrors,WordPress.WP.AlternativeFunctions
				return new \WP_Error( 'move_failed', __( 'The file could not be moved. Check the uploads folder permissions.', 'yalla-lms' ) );
			}
		}
		$new = $dest_dir . '/' . $main;
		update_attached_file( $attachment_id, $new );
		if ( is_array( $meta ) && isset( $meta['file'] ) ) {
			$meta['file'] = _wp_relative_upload_path( $new );
			wp_update_attachment_metadata( $attachment_id, $meta );
		}
		return true;
	}

	public function on_delete( $attachment_id ) {
		if ( self::is_protected( $attachment_id ) ) {
			// Core deletes the files; remove the random folder afterwards.
			$dir = dirname( (string) get_attached_file( $attachment_id, true ) );
			add_action(
				'deleted_post',
				function ( $id ) use ( $attachment_id, $dir ) {
					if ( (int) $id === (int) $attachment_id && 0 === strpos( $dir, self::base_dir() . '/' ) ) {
						@rmdir( $dir ); // phpcs:ignore WordPress.PHP.NoSilencedErrors,WordPress.WP.AlternativeFunctions
					}
				}
			);
		}
	}

	/* ------------------------------------------------------------ URL filters */

	/** Lifetime of a link in seconds. */
	public function ttl() {
		return max( 5, (int) $this->settings->get( 'protection.link_lifetime', 60 ) ) * MINUTE_IN_SECONDS;
	}

	public function signed( $attachment_id, $variant = 'view' ) {
		return Signed_Url::make( $attachment_id, get_current_user_id(), $this->ttl(), $variant );
	}

	public function filter_url( $url, $attachment_id ) {
		if ( ! self::is_protected( $attachment_id ) ) {
			return $url;
		}
		if ( ! is_user_logged_in() ) {
			return '';
		}
		return $this->signed( $attachment_id );
	}

	public function filter_downsize( $out, $attachment_id, $size ) {
		if ( ! self::is_protected( $attachment_id ) || ! wp_attachment_is_image( $attachment_id ) ) {
			return $out;
		}
		if ( ! is_user_logged_in() ) {
			return array( '', 0, 0, false );
		}
		$meta = wp_get_attachment_metadata( $attachment_id );
		$name = is_string( $size ) ? $size : 'full';
		if ( 'full' !== $name && ! empty( $meta['sizes'][ $name ] ) ) {
			return array( $this->signed( $attachment_id, $name ), (int) $meta['sizes'][ $name ]['width'], (int) $meta['sizes'][ $name ]['height'], true );
		}
		return array( $this->signed( $attachment_id ), isset( $meta['width'] ) ? (int) $meta['width'] : 0, isset( $meta['height'] ) ? (int) $meta['height'] : 0, false );
	}

	public function filter_srcset( $sources, $size_array, $image_src, $image_meta, $attachment_id ) {
		return self::is_protected( $attachment_id ) ? false : $sources;
	}

	/* ------------------------------------------------------- media library UI */

	public function field( $fields, $post ) {
		if ( ! current_user_can( 'upload_files' ) ) {
			return $fields;
		}
		$on                        = self::is_protected( $post->ID );
		$fields['yalla_protected'] = array(
			'label' => __( 'Yalla LMS', 'yalla-lms' ),
			'input' => 'html',
			'html'  => '<label><input type="checkbox" name="attachments[' . (int) $post->ID . '][yalla_protected]" value="1" ' . checked( $on, true, false ) . '> ' . esc_html__( 'Protect this file (students only, watermarked, no direct link)', 'yalla-lms' ) . '</label>',
		);
		return $fields;
	}

	public function save_field( $post, $attachment ) {
		if ( ! current_user_can( 'upload_files' ) || ! isset( $post['ID'] ) ) {
			return $post;
		}
		$want = ! empty( $attachment['yalla_protected'] );
		$r    = $want ? self::protect( $post['ID'] ) : self::unprotect( $post['ID'] );
		if ( is_wp_error( $r ) ) {
			$post['errors']['yalla_protected']['errors'][] = $r->get_error_message();
		}
		return $post;
	}

	public function bulk_actions( $actions ) {
		$actions['yalla_protect']   = __( 'Protect with Yalla LMS', 'yalla-lms' );
		$actions['yalla_unprotect'] = __( 'Remove Yalla LMS protection', 'yalla-lms' );
		return $actions;
	}

	public function handle_bulk( $redirect, $action, $ids ) {
		if ( ! in_array( $action, array( 'yalla_protect', 'yalla_unprotect' ), true ) || ! current_user_can( 'upload_files' ) ) {
			return $redirect;
		}
		$done = 0;
		foreach ( (array) $ids as $id ) {
			if ( current_user_can( 'edit_post', $id ) ) {
				$r     = 'yalla_protect' === $action ? self::protect( (int) $id ) : self::unprotect( (int) $id );
				$done += is_wp_error( $r ) ? 0 : 1;
			}
		}
		return add_query_arg( 'yalla_protected_done', $done, $redirect );
	}

	public function row_label( $actions, $post ) {
		if ( self::is_protected( $post->ID ) ) {
			$actions = array( 'yalla' => '<span style="color:#0b8a5a;font-weight:600">' . esc_html__( 'Protected', 'yalla-lms' ) . '</span>' ) + $actions;
		}
		return $actions;
	}
}
