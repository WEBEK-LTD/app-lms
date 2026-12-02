<?php
/**
 * Yalla Academy photos (yalla-academy/assets/media + manifest.json) imported into the Media Library.
 *
 * Every photo is imported once: the attachment carries the manifest key in `_yac_media_key`, so later
 * runs find it again instead of adding a copy. The page builders ask for photos by key.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Photos shipped with the theme: key => [ file, alt, title, caption, alt_ar, title_ar ].
 *
 * @return array<string, array>
 */
function yacp_media_manifest() {
	static $m = null;
	if ( null === $m ) {
		$file = YALLA_AC_DIR . '/assets/media/manifest.json';
		$m    = is_readable( $file ) ? json_decode( (string) file_get_contents( $file ), true ) : array(); // phpcs:ignore WordPress.WP.AlternativeFunctions
		$m    = is_array( $m ) ? $m : array();
	}
	return $m;
}

/**
 * Attachment that holds a manifest photo (0 when not imported yet).
 *
 * @param string $key Manifest key.
 * @return int
 */
function yacp_media_find( $key ) {
	$ids = get_posts(
		array(
			'post_type'        => 'attachment',
			'post_status'      => 'inherit',
			'numberposts'      => 1,
			'fields'           => 'ids',
			'orderby'          => 'ID',
			'order'            => 'ASC',
			'meta_key'         => '_yac_media_key', // phpcs:ignore WordPress.DB.SlowDBQuery
			'meta_value'       => $key, // phpcs:ignore WordPress.DB.SlowDBQuery
			'suppress_filters' => true,
		)
	);
	$id  = $ids ? (int) $ids[0] : 0;
	return ( $id && get_attached_file( $id ) && file_exists( get_attached_file( $id ) ) ) ? $id : 0;
}

/**
 * Import one manifest photo into the Media Library (or return the existing attachment).
 *
 * @param string $key Manifest key.
 * @return int|WP_Error Attachment ID.
 */
function yacp_media_import_one( $key ) {
	$m = yacp_media_manifest();
	if ( empty( $m[ $key ]['file'] ) ) {
		return new WP_Error( 'yacp_media', 'Unknown photo: ' . $key );
	}
	$e = $m[ $key ];
	// Arabic alt text and title when the pages are built in Arabic.
	foreach ( array( 'alt', 'title' ) as $f ) {
		if ( 'ar' === yacp_lang() && ! empty( $e[ $f . '_ar' ] ) ) {
			$e[ $f ] = $e[ $f . '_ar' ];
		}
	}
	$id = yacp_media_find( $key );
	if ( $id ) {
		/* Fill the alt text if someone emptied it; never overwrite the client's own wording. */
		if ( '' === trim( (string) get_post_meta( $id, '_wp_attachment_image_alt', true ) ) && ! empty( $e['alt'] ) ) {
			update_post_meta( $id, '_wp_attachment_image_alt', sanitize_text_field( $e['alt'] ) );
		}
		return $id;
	}
	$src = YALLA_AC_DIR . '/assets/media/' . basename( $e['file'] );
	if ( ! is_readable( $src ) ) {
		return new WP_Error( 'yacp_media', 'Missing file: ' . $e['file'] );
	}
	require_once ABSPATH . 'wp-admin/includes/file.php';
	require_once ABSPATH . 'wp-admin/includes/image.php';
	require_once ABSPATH . 'wp-admin/includes/media.php';

	$up = wp_upload_bits( basename( $e['file'] ), null, (string) file_get_contents( $src ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions
	if ( ! empty( $up['error'] ) ) {
		return new WP_Error( 'yacp_media', $up['error'] );
	}
	$type = wp_check_filetype( $up['file'] );
	$id   = wp_insert_attachment(
		array(
			'post_mime_type' => $type['type'] ? $type['type'] : 'image/jpeg',
			'post_title'     => sanitize_text_field( $e['title'] ?? $key ),
			'post_excerpt'   => sanitize_text_field( $e['caption'] ?? '' ),
			'post_content'   => '',
			'post_status'    => 'inherit',
		),
		$up['file'],
		0,
		true
	);
	if ( is_wp_error( $id ) ) {
		wp_delete_file( $up['file'] );
		return $id;
	}
	update_post_meta( $id, '_yac_media_key', $key );
	update_post_meta( $id, '_wp_attachment_image_alt', sanitize_text_field( $e['alt'] ?? '' ) );
	wp_update_attachment_metadata( $id, wp_generate_attachment_metadata( $id, $up['file'] ) );
	return (int) $id;
}

/**
 * Import every manifest photo that is not in the Media Library yet.
 *
 * @return array{ids:array<string,int>,added:int,errors:string[]}
 */
function yacp_media_import() {
	static $done = null;
	if ( null !== $done ) {
		return $done;
	}
	$out = array(
		'ids'    => array(),
		'added'  => 0,
		'errors' => array(),
	);
	foreach ( array_keys( yacp_media_manifest() ) as $key ) {
		$had = yacp_media_find( $key );
		$id  = $had ? $had : yacp_media_import_one( $key );
		if ( is_wp_error( $id ) ) {
			$out['errors'][] = $key . ': ' . $id->get_error_message();
			continue;
		}
		$out['ids'][ $key ] = (int) $id;
		$out['added']      += $had ? 0 : 1;
	}
	update_option( 'yac_setup_media', $out['ids'], false );
	$done = $out;
	return $out;
}

/**
 * Attachment ID of a photo by key (0 when it has not been imported).
 *
 * @param string $key Manifest key.
 * @return int
 */
function yacp_media_id( $key ) {
	$map = get_option( 'yac_setup_media', array() );
	$id  = is_array( $map ) ? (int) ( $map[ $key ] ?? 0 ) : 0;
	if ( $id && 'attachment' === get_post_type( $id ) ) {
		return $id;
	}
	return yacp_media_find( $key );
}

/**
 * Elementor MEDIA value for a photo (empty url/id when missing).
 *
 * @param string $key Manifest key.
 * @return array{url:string,id:int|string}
 */
function yacp_media_value( $key ) {
	$id = $key ? yacp_media_id( $key ) : 0;
	return array(
		'url' => $id ? (string) wp_get_attachment_image_url( $id, 'full' ) : '',
		'id'  => $id ? $id : '',
	);
}

/**
 * <img> of a photo with srcset/sizes (empty string when missing).
 *
 * @param string $key   Manifest key.
 * @param string $size  Image size.
 * @param array  $attr  Extra attributes (loading, sizes, class…).
 * @return string
 */
function yacp_media_img( $key, $size = 'large', $attr = array() ) {
	$id = yacp_media_id( $key );
	if ( ! $id ) {
		return '';
	}
	return wp_get_attachment_image(
		$id,
		$size,
		false,
		$attr + array(
			'loading'  => 'lazy',
			'decoding' => 'async',
		)
	);
}

/**
 * Status of the photos for the setup screen.
 *
 * @return array{total:int,imported:int,missing:string[]}
 */
function yacp_media_status() {
	$m       = yacp_media_manifest();
	$missing = array();
	foreach ( array_keys( $m ) as $key ) {
		if ( ! yacp_media_find( $key ) ) {
			$missing[] = $key;
		}
	}
	return array(
		'total'    => count( $m ),
		'imported' => count( $m ) - count( $missing ),
		'missing'  => $missing,
	);
}

/**
 * The sign-in page photo (Yalla LMS › Settings › Login › Sign-in Page Look),
 * when none is chosen yet.
 *
 * @return string[] Messages.
 */
function yacp_media_assign_extras() {
	$msgs = array();
	if ( ! function_exists( 'yalla_lms' ) || ! yalla_lms()->settings() ) {
		return $msgs;
	}
	$s = yalla_lms()->settings();
	if ( ! (int) $s->get( 'login.page_image', 0 ) ) {
		$id = yacp_media_id( 'learner-laptop' );
		if ( ! $id ) {
			$id = yacp_media_id( 'learner-phone' );
		}
		if ( $id ) {
			$s->update( array( 'login.page_image' => (int) $id ) );
			$msgs[] = __( 'Sign-in page photo set.', 'yalla' );
		}
	}
	return $msgs;
}

/**
 * Import the photos and assign the extras; messages for the setup screen.
 *
 * @return array{ok:bool,msgs:string[]}
 */
function yacp_media_run() {
	$r    = yacp_media_import();
	$msgs = array();
	/* translators: 1: photos added, 2: photos in the library. */
	$msgs[] = sprintf( __( 'Photos: %1$d added, %2$d in the Media Library.', 'yalla' ), (int) $r['added'], count( $r['ids'] ) );
	foreach ( $r['errors'] as $err ) {
		$msgs[] = $err;
	}
	return array(
		'ok'   => ! $r['errors'],
		'msgs' => array_merge( $msgs, yacp_media_assign_extras() ),
	);
}
