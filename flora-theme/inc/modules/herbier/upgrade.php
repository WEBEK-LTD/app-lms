<?php
/**
 * Herbier: upgrades. Herbier once made its own cut-outs as extra
 * attachments (meta `_yf_hb_cutout_of`); cut-outs now come from one core
 * pipeline (inc/core/image-tools.php) that stores files, not attachments.
 * The old extra attachments are deleted in small batches, from the admin
 * and from WP-Cron, and the original photographs are kept.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_HB_UPGRADE = 2;

/**
 * Deletes one batch of Herbier's old cut-out attachments.
 *
 * @param int $batch How many at most.
 * @return int How many are left after this batch.
 */
function yf_hb_upgrade_cutouts( $batch = 20 ) {
	global $wpdb;
	// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- one small lookup during an upgrade.
	$ids = $wpdb->get_col( $wpdb->prepare( "SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = '_yf_hb_cutout_of' LIMIT %d", (int) $batch ) );
	foreach ( array_map( 'intval', $ids ) as $id ) {
		$of = (int) get_post_meta( $id, '_yf_hb_cutout_of', true );
		if ( 'attachment' === get_post_type( $id ) ) {
			wp_delete_attachment( $id, true );
		}
		delete_post_meta( $id, '_yf_hb_cutout_of' );
		if ( $of ) {
			delete_post_meta( $of, '_yf_hb_cutout' );
			delete_post_meta( $of, '_yf_hb_cutout_v' );
			delete_post_meta( $of, '_yf_hb_cutout_note' );
		}
	}
	// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- one count during an upgrade.
	return (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$wpdb->postmeta} WHERE meta_key = '_yf_hb_cutout_of'" );
}

/**
 * Runs pending upgrades a batch at a time; schedules the next batch until
 * nothing is left, then records the version.
 */
function yf_hb_upgrade() {
	if ( (int) get_option( 'yf_hb_upgrade', 0 ) >= YF_HB_UPGRADE ) {
		return;
	}
	if ( get_transient( 'yf_hb_upgrading' ) ) {
		return;
	}
	set_transient( 'yf_hb_upgrading', 1, 60 );
	$left = yf_hb_upgrade_cutouts( 20 );
	if ( $left > 0 ) {
		if ( ! wp_next_scheduled( 'yf_hb_upgrade_event' ) ) {
			wp_schedule_single_event( time() + 30, 'yf_hb_upgrade_event' );
		}
	} else {
		global $wpdb;
		// Leftover marks on photographs whose cut-out was already gone.
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- one clean-up during an upgrade.
		$wpdb->query( "DELETE FROM {$wpdb->postmeta} WHERE meta_key IN ('_yf_hb_cutout','_yf_hb_cutout_v','_yf_hb_cutout_note')" );
		update_option( 'yf_hb_upgrade', YF_HB_UPGRADE, false );
	}
	delete_transient( 'yf_hb_upgrading' );
}
add_action( 'admin_init', 'yf_hb_upgrade' );
add_action( 'yf_hb_upgrade_event', 'yf_hb_upgrade' );
