<?php
/**
 * Runs when Yalla Exams is deleted from Plugins.
 *
 * Settings › General › Keep exams and results when the plugin is deleted
 * (keep_data_on_uninstall, on by default) keeps everything. When it is off,
 * this plugin's own data goes: its settings, its own tables, chains, popups,
 * summaries, requests and exam categories, and its capabilities.
 *
 * Exams, questions, results and certificates are stored under Yalla LMS's
 * names, so they also go only when Yalla LMS isn't on the site any more
 * (its plugin folder is gone and it left no settings behind).
 *
 * @package YallaExams
 */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

/**
 * Erases one site's Yalla Exams data when the admin asked for it.
 */
function yalla_exams_uninstall_site() {
	global $wpdb;
	foreach ( array( 'yalla_exams_license_check', 'yalla_exams_cleanup', 'yalla_exams_sweep' ) as $yalla_exams_hook ) {
		wp_clear_scheduled_hook( $yalla_exams_hook );
	}
	$settings = get_option( 'yalla_exams_settings', array() );
	$keep     = ! is_array( $settings ) || ! array_key_exists( 'keep_data_on_uninstall', $settings ) || ! empty( $settings['keep_data_on_uninstall'] );
	if ( $keep ) {
		return;
	}
	$lms_here = file_exists( WP_PLUGIN_DIR . '/yalla-lms/yalla-lms.php' ) || false !== get_option( 'yalla_lms_settings', false );

	// Content only this plugin makes.
	$types = array( 'yl_exam_chain', 'yl_exam_popup', 'yl_exam_summary', 'yl_exam_request' );
	if ( ! $lms_here ) {
		$types[] = 'yl_exam';
	}
	foreach ( $types as $type ) {
		$ids = $wpdb->get_col( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_type = %s", $type ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		foreach ( $ids as $id ) {
			wp_delete_post( (int) $id, true );
		}
	}
	$terms = $wpdb->get_col( $wpdb->prepare( "SELECT term_id FROM {$wpdb->term_taxonomy} WHERE taxonomy = %s", 'yl_exam_cat' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	foreach ( $terms as $term ) {
		$wpdb->delete( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			$wpdb->term_taxonomy,
			array(
				'term_id'  => (int) $term,
				'taxonomy' => 'yl_exam_cat',
			)
		);
		$wpdb->delete( $wpdb->terms, array( 'term_id' => (int) $term ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}

	// Tables: this plugin's own, plus the shared ones when Yalla LMS is gone.
	$tables = array( 'question_tags', 'exam_fields', 'attempt_answers', 'exam_reviews', 'exam_orders', 'exam_events', 'flashcard_progress' );
	if ( ! $lms_here ) {
		$tables = array_merge( $tables, array( 'questions', 'question_cats', 'attempts', 'question_reports', 'certificates' ) );
	}
	foreach ( $tables as $t ) {
		$wpdb->query( 'DROP TABLE IF EXISTS ' . $wpdb->prefix . 'yalla_' . $t ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.DirectDatabaseQuery.SchemaChange, WordPress.DB.PreparedSQL.NotPrepared -- fixed table names.
	}

	// Settings and caches.
	$wpdb->query( "DELETE FROM {$wpdb->options} WHERE option_name LIKE 'yalla\\_exams\\_%' OR option_name LIKE '\\_transient\\_yalla\\_exams\\_%' OR option_name LIKE '\\_transient\\_timeout\\_yalla\\_exams\\_%'" ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery

	// Certificate designs are shared with Yalla LMS: keep them while it is here.
	if ( ! $lms_here ) {
		foreach ( array( 'yalla_cert_templates', 'yalla_cert_default', 'yalla_cert_v1_copied', 'yalla_cert_codes_v2', 'yalla_cert_codes_report', 'yalla_cert_legacy_codes', 'yalla_cert_codes_notice_seen' ) as $o ) {
			delete_option( $o );
		}
		// Kept PDFs of certificates.
		$yalla_exams_cache = trailingslashit( wp_upload_dir( null, false )['basedir'] ) . 'yalla-cert-cache';
		foreach ( is_dir( $yalla_exams_cache ) ? array_merge( (array) glob( $yalla_exams_cache . '/*' ), array( $yalla_exams_cache . '/.htaccess' ) ) : array() as $yalla_exams_f ) {
			if ( is_file( $yalla_exams_f ) ) {
				wp_delete_file( $yalla_exams_f );
			}
		}
		if ( is_dir( $yalla_exams_cache ) ) {
			rmdir( $yalla_exams_cache ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_rmdir
		}
	}

	// Capabilities (Yalla LMS keeps its own exam capabilities while it is here).
	if ( ! $lms_here ) {
		$caps = array( 'manage_yalla_exams', 'edit_yalla_exams', 'edit_yl_exams', 'edit_others_yl_exams', 'publish_yl_exams', 'read_private_yl_exams', 'delete_yl_exams', 'delete_private_yl_exams', 'delete_published_yl_exams', 'delete_others_yl_exams', 'edit_private_yl_exams', 'edit_published_yl_exams' );
		foreach ( wp_roles()->role_objects as $role ) {
			foreach ( $caps as $cap ) {
				$role->remove_cap( $cap );
			}
		}
	} else {
		foreach ( wp_roles()->role_objects as $role ) {
			$role->remove_cap( 'manage_yalla_exams' );
			$role->remove_cap( 'edit_yalla_exams' );
		}
	}
}

if ( is_multisite() ) {
	foreach ( get_sites(
		array(
			'fields' => 'ids',
			'number' => 0,
		)
	) as $yalla_exams_site ) {
		switch_to_blog( (int) $yalla_exams_site );
		yalla_exams_uninstall_site();
		restore_current_blog();
	}
} else {
	yalla_exams_uninstall_site();
}
