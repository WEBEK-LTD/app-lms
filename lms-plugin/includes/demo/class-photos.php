<?php
/**
 * Demo photos: public-domain (CC0) photographs shipped with the plugin and
 * copied into the media library by the demo import. Credits are in
 * includes/demo/photos/CREDITS.md. A missing photo falls back to a drawn cover.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Demo;

defined( 'ABSPATH' ) || exit;

final class Photos {

	/** Folder, relative to the plugin. */
	const DIR = 'includes/demo/photos/';

	/**
	 * The file for a photo key, or '' when there is none.
	 *
	 * @param string $key Course, path or post slug, or hero, why, about-1, about-2.
	 * @return string
	 */
	public static function path( $key ) {
		$key = preg_replace( '/[^a-z0-9\-]/', '', strtolower( (string) $key ) );
		if ( '' === $key ) {
			return '';
		}
		$file = YALLA_LMS_DIR . self::DIR . $key . '.jpg';
		return is_readable( $file ) ? $file : '';
	}

	/**
	 * Copies a photo into the media library.
	 *
	 * @param string $key       Photo key.
	 * @param string $title     Attachment title.
	 * @param string $alt       Alt text.
	 * @param int    $parent_id Post it belongs to.
	 * @return int Attachment ID, or 0.
	 */
	public static function attach( $key, $title, $alt = '', $parent_id = 0 ) {
		$file = self::path( $key );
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
