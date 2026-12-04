<?php
/**
 * Runs when Yalla LMS is deleted from Plugins. Data is erased only when
 * Settings › Advanced › Erase upon uninstallation is on: tables, settings,
 * courses, lessons, exams, assignments, live classes, announcements, the
 * protected files folder, the Instructor role and Yalla LMS user data.
 * WooCommerce orders and products are left alone.
 *
 * @package YallaLMS
 */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

/**
 * Erases one site's Yalla LMS data when the admin asked for it.
 */
function yalla_lms_uninstall_site() {
	global $wpdb;
	$settings = get_option( 'yalla_lms_settings', array() );
	if ( ! is_array( $settings ) || empty( $settings['advanced.erase_upon_uninstallation'] ) ) {
		return;
	}

	// Content: every post of the plugin's types, with meta, comments (reviews) and terms.
	$types = array( 'yl_course', 'yl_lesson', 'yl_assignment', 'yl_live', 'yl_announcement', 'yl_plan', 'yl_campaign' );
	// Exams are shared with Yalla Exams: they stay while it is installed.
	if ( ! file_exists( WP_PLUGIN_DIR . '/yalla-exams/yalla-exams.php' ) ) {
		$types[] = 'yl_exam';
	}
	foreach ( $types as $type ) {
		$ids = $wpdb->get_col( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_type = %s", $type ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		foreach ( $ids as $id ) {
			wp_delete_post( (int) $id, true );
		}
	}
	foreach ( array( 'yl_course_category', 'yl_course_tag' ) as $tax ) {
		$terms = $wpdb->get_col( $wpdb->prepare( "SELECT term_id FROM {$wpdb->term_taxonomy} WHERE taxonomy = %s", $tax ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		foreach ( $terms as $term ) {
			$wpdb->delete( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
				$wpdb->term_taxonomy,
				array(
					'term_id'  => (int) $term,
					'taxonomy' => $tax,
				)
			); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			$wpdb->delete( $wpdb->terms, array( 'term_id' => (int) $term ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		}
	}

	// Pages the plugin made (sign-in, dashboard, delete your account).
	foreach ( array( 'yalla_lms_login_page_id', 'yalla_lms_dashboard_page_id', 'yalla_lms_delete_page_id' ) as $opt ) {
		$page = (int) get_option( $opt );
		if ( $page ) {
			wp_delete_post( $page, true );
		}
	}

	// Tables. Exams, questions, attempts and certificates are shared with Yalla Exams: they stay while it is installed.
	$exams_here = file_exists( WP_PLUGIN_DIR . '/yalla-exams/yalla-exams.php' );
	$tables     = array( 'codes', 'auth_log', 'devices', 'curriculum', 'enrolments', 'progress', 'submissions', 'qa', 'notifications', 'push_subs', 'earnings', 'withdrawals', 'memberships', 'campaign_queue' );
	if ( ! $exams_here ) {
		$tables = array_merge( $tables, array( 'certificates', 'questions', 'question_cats', 'attempts', 'question_reports' ) );
	}
	foreach ( $tables as $t ) {
		$wpdb->query( 'DROP TABLE IF EXISTS ' . $wpdb->prefix . 'yalla_' . $t ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.DirectDatabaseQuery.SchemaChange, WordPress.DB.PreparedSQL.NotPrepared -- fixed table names.
	}

	// Settings, caches and user data.
	$wpdb->query( "DELETE FROM {$wpdb->options} WHERE option_name LIKE 'yalla\\_lms\\_%' OR option_name LIKE '\\_transient\\_yalla\\_%' OR option_name LIKE '\\_transient\\_timeout\\_yalla\\_%' OR option_name LIKE 'yalla\\_dash\\_%' OR option_name LIKE 'yalla\\_report\\_%'" ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	$wpdb->query( "DELETE FROM {$wpdb->usermeta} WHERE meta_key LIKE '\\_yl\\_%' OR meta_key LIKE 'yalla\\_%' OR meta_key LIKE '\\_yalla\\_%'" ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	$wpdb->query( "DELETE FROM {$wpdb->postmeta} WHERE meta_key LIKE '\\_yl\\_%' OR meta_key = '_yalla_protected' OR meta_key = '_yalla_lms_demo'" ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	$wpdb->query( "DELETE FROM {$wpdb->termmeta} WHERE meta_key LIKE '\\_yl\\_%'" ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	// Certificate designs are shared with Yalla Exams: keep them while it is installed.
	if ( ! $exams_here ) {
		foreach ( array( 'yalla_cert_templates', 'yalla_cert_default', 'yalla_cert_v1_copied', 'yalla_cert_codes_v2', 'yalla_cert_codes_report', 'yalla_cert_legacy_codes', 'yalla_cert_codes_notice_seen' ) as $o ) {
			delete_option( $o );
		}
		// Kept PDFs of certificates.
		$cache = trailingslashit( wp_upload_dir( null, false )['basedir'] ) . 'yalla-cert-cache';
		if ( is_dir( $cache ) ) {
			foreach ( array_merge( (array) glob( $cache . '/*' ), array( $cache . '/.htaccess' ) ) as $f ) {
				if ( is_file( $f ) ) {
					wp_delete_file( $f );
				}
			}
			rmdir( $cache ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_rmdir
		}
	}

	// Protected files.
	$up  = wp_upload_dir( null, false );
	$dir = trailingslashit( $up['basedir'] ) . 'yalla-protected';
	if ( is_dir( $dir ) ) {
		$it = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $dir, FilesystemIterator::SKIP_DOTS ), RecursiveIteratorIterator::CHILD_FIRST );
		foreach ( $it as $f ) {
			$f->isDir() ? rmdir( $f->getPathname() ) : wp_delete_file( $f->getPathname() ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_rmdir
		}
		rmdir( $dir ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_rmdir
	}

	// Starter template photos downloaded by the demo import (uploads/yalla-lms/template-photos).
	$dir = trailingslashit( $up['basedir'] ) . 'yalla-lms/template-photos';
	if ( is_dir( $dir ) && ! is_link( $dir ) ) {
		$it = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $dir, FilesystemIterator::SKIP_DOTS ), RecursiveIteratorIterator::CHILD_FIRST );
		foreach ( $it as $f ) {
			$f->isDir() && ! $f->isLink() ? rmdir( $f->getPathname() ) : wp_delete_file( $f->getPathname() ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_rmdir
		}
		rmdir( $dir ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_rmdir
		if ( ! array_diff( (array) scandir( dirname( $dir ) ), array( '.', '..' ) ) ) {
			rmdir( dirname( $dir ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_rmdir
		}
	}

	// Roles and capabilities: team roles first (their members keep their account, as subscribers if nothing else is left).
	// Read from WordPress's role list: the options holding the team roles were deleted above.
	foreach ( array_keys( wp_roles()->roles ) as $yl_role ) {
		if ( 0 !== strpos( (string) $yl_role, 'yl_team_' ) ) {
			continue;
		}
		foreach ( get_users( array( 'role' => $yl_role ) ) as $yl_user ) {
			$yl_user->remove_role( $yl_role );
			if ( ! array_filter( (array) $yl_user->roles ) ) {
				$yl_user->add_role( 'subscriber' );
			}
		}
		remove_role( $yl_role );
	}
	delete_option( 'yalla_lms_team_roles' );
	delete_option( 'yalla_lms_team_caps' );
	remove_role( 'yalla_instructor' );
	foreach ( array( 'administrator', 'editor' ) as $name ) {
		$role = get_role( $name );
		if ( ! $role ) {
			continue;
		}
		foreach ( array_keys( $role->capabilities ) as $cap ) {
			if ( 'manage_yalla_lms' === $cap || 'teach_yalla_lms' === $cap || false !== strpos( $cap, 'yl_course' ) ) {
				$role->remove_cap( $cap );
			}
		}
	}
}

/**
 * Removes the plugin's scheduled jobs (kept data or not, nothing would run them).
 */
function yalla_lms_uninstall_cron() {
	foreach ( array( 'yalla_lms_license_check', 'yalla_lms_cleanup', 'yalla_lms_exam_sweep', 'yalla_lms_account_tasks', 'yalla_lms_membership_tasks', 'yalla_lms_drip_notices', 'yalla_lms_web_push', 'yalla_lms_service_job', 'yalla_lms_live_reminder', 'yalla_lms_live_recording', 'yalla_lms_rate_course_email' ) as $hook ) {
		wp_unschedule_hook( $hook );
	}
}

if ( is_multisite() ) {
	foreach ( get_sites( array( 'fields' => 'ids' ) ) as $yalla_lms_site ) {
		switch_to_blog( $yalla_lms_site );
		yalla_lms_uninstall_site();
		yalla_lms_uninstall_cron();
		restore_current_blog();
	}
} else {
	yalla_lms_uninstall_site();
	yalla_lms_uninstall_cron();
}
