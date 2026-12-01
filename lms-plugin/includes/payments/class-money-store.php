<?php
/**
 * Tables for the marketplace and memberships, created and upgraded on their
 * own version so they don't depend on the core installer:
 *
 * - yalla_earnings: the instructors' ledger. One row per instructor per sold
 *   course (kind "sale", positive), and one per reversal (kind "refund",
 *   negative, ref_id = the sale row). available_at is when it can be withdrawn.
 * - yalla_withdrawals: payout requests (pending, approved, rejected, paid).
 * - yalla_memberships: one row per student and plan.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Payments;

use YallaLMS\Core\Installer;

defined( 'ABSPATH' ) || exit;

final class Money_Store {

	const VERSION = 1;
	const OPTION  = 'yalla_lms_money_db';

	public static function maybe_install() {
		if ( (int) get_option( self::OPTION, 0 ) >= self::VERSION ) {
			return;
		}
		global $wpdb;
		require_once ABSPATH . 'wp-admin/includes/upgrade.php';
		$c = $wpdb->get_charset_collate();
		dbDelta(
			'CREATE TABLE ' . Installer::table( 'earnings' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			instructor_id bigint(20) unsigned NOT NULL,
			course_id bigint(20) unsigned NOT NULL DEFAULT 0,
			order_id bigint(20) unsigned NOT NULL DEFAULT 0,
			item_id bigint(20) unsigned NOT NULL DEFAULT 0,
			kind varchar(20) NOT NULL DEFAULT 'sale',
			base decimal(14,4) NOT NULL DEFAULT 0,
			rate decimal(7,3) NOT NULL DEFAULT 0,
			share decimal(7,3) NOT NULL DEFAULT 0,
			amount decimal(14,4) NOT NULL DEFAULT 0,
			currency char(3) NOT NULL DEFAULT '',
			ref_id bigint(20) unsigned NOT NULL DEFAULT 0,
			note varchar(190) NOT NULL DEFAULT '',
			created_at datetime NOT NULL,
			available_at datetime NOT NULL,
			PRIMARY KEY  (id),
			KEY instructor_id (instructor_id),
			KEY order_id (order_id)
			) {$c};"
		);
		dbDelta(
			'CREATE TABLE ' . Installer::table( 'withdrawals' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			user_id bigint(20) unsigned NOT NULL,
			amount decimal(14,4) NOT NULL DEFAULT 0,
			currency char(3) NOT NULL DEFAULT '',
			method varchar(40) NOT NULL DEFAULT '',
			details longtext NULL,
			status varchar(20) NOT NULL DEFAULT 'pending',
			note text NULL,
			reference varchar(190) NOT NULL DEFAULT '',
			processed_by bigint(20) unsigned NOT NULL DEFAULT 0,
			created_at datetime NOT NULL,
			updated_at datetime NOT NULL,
			PRIMARY KEY  (id),
			KEY user_id (user_id),
			KEY status (status)
			) {$c};"
		);
		dbDelta(
			'CREATE TABLE ' . Installer::table( 'memberships' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			user_id bigint(20) unsigned NOT NULL,
			plan_id bigint(20) unsigned NOT NULL,
			status varchar(20) NOT NULL DEFAULT 'active',
			started_at datetime NOT NULL,
			expires_at datetime NULL,
			last_order_id bigint(20) unsigned NOT NULL DEFAULT 0,
			renewal_order_id bigint(20) unsigned NOT NULL DEFAULT 0,
			subscription_id bigint(20) unsigned NOT NULL DEFAULT 0,
			reminded_at datetime NULL,
			created_at datetime NOT NULL,
			updated_at datetime NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY user_plan (user_id,plan_id),
			KEY status (status),
			KEY expires_at (expires_at)
			) {$c};"
		);
		update_option( self::OPTION, self::VERSION, true );
	}
}
