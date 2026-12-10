<?php
/**
 * Module "mail": SMTP sending, the theme's email templates and design
 * (also applied to WooCommerce emails), automations (delivery photo,
 * recipient notice, review request, abandoned basket) and the email log.
 *
 * Public API:
 *   yf_mail( $to, $template_id, $vars = array(), $lang = null ) → bool
 *   yf_mail_templates()            every registered template (filter "yf_mail_templates")
 *   yf_mail_render( $id, $vars, $lang ) → array{subject,html,text}
 *   yf_mail_encrypt() / yf_mail_decrypt()  small secret store (AUTH_KEY based)
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_MAIL_DB_VERSION = '1';

require __DIR__ . '/crypto.php';
require __DIR__ . '/templates.php';
require __DIR__ . '/templates-default.php';
require __DIR__ . '/render.php';
require __DIR__ . '/send.php';
require __DIR__ . '/log.php';
require __DIR__ . '/smtp.php';
require __DIR__ . '/woocommerce.php';
require __DIR__ . '/carts.php';
if ( is_admin() ) {
	require __DIR__ . '/admin.php';
	require __DIR__ . '/admin-templates.php';
	require __DIR__ . '/admin-log.php';
}

/**
 * Defaults of the mail module.
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_mail_defaults( $d ) {
	return array_merge(
		$d,
		array(
			// Sending.
			'mail.mailer'             => 'php',
			'mail.smtp_host'          => '',
			'mail.smtp_port'          => 587,
			'mail.smtp_enc'           => 'tls',
			'mail.smtp_auth'          => true,
			'mail.smtp_user'          => '',
			'mail.from_name'          => '',
			'mail.from_email'         => '',
			'mail.force_from'         => false,
			'mail.reply_to'           => '',
			// Design.
			'mail.layout'             => 'atelier',
			'mail.brand'              => '#8e2c48',
			'mail.logo'               => 0,
			'mail.header_image'       => 0,
			'mail.footer'             => 'Hand-tied with care in our atelier. Reply to this email and a florist will answer.',
			'mail.footer@fr'          => 'Composé avec soin dans notre atelier. Répondez à cet e-mail : une fleuriste vous lira.',
			'mail.footer@ar'          => 'نُنسّق باقاتنا بعناية في مشغلنا. ردّوا على هذه الرسالة وسيجيبكم أحد منسّقي الزهور.',
			'mail.address'            => '',
			'mail.social'             => true,
			'mail.wc_wrap'            => true,
			// Shop notifications.
			'mail.admin_date_subject' => true,
			'mail.admin_recipients'   => '',
			// Automations (all optional, off unless said otherwise).
			'mail.on_the_way'         => false,
			'mail.delivered_photo'    => true,
			'mail.review'             => false,
			'mail.review_days'        => 3,
			'mail.cart'               => false,
			'mail.cart_hours'         => 3,
			// Log.
			'mail.log_all'            => true,
			'mail.log_days'           => 90,
		)
	);
}
add_filter( 'yf_defaults', 'yf_mail_defaults' );

/**
 * Creates or updates the module's tables.
 */
function yf_mail_install() {
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$charset = $wpdb->get_charset_collate();
	dbDelta(
		"CREATE TABLE {$wpdb->prefix}yf_mail_log (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			sent_at datetime NOT NULL,
			to_email varchar(320) NOT NULL DEFAULT '',
			template varchar(64) NOT NULL DEFAULT '',
			lang varchar(8) NOT NULL DEFAULT '',
			subject varchar(255) NOT NULL DEFAULT '',
			status varchar(12) NOT NULL DEFAULT '',
			error text NULL,
			object_id bigint(20) unsigned NOT NULL DEFAULT 0,
			data longtext NULL,
			PRIMARY KEY  (id),
			KEY sent_at (sent_at),
			KEY template (template),
			KEY status (status)
		) $charset;"
	);
	dbDelta(
		"CREATE TABLE {$wpdb->prefix}yf_mail_carts (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			token char(32) NOT NULL DEFAULT '',
			email varchar(190) NOT NULL DEFAULT '',
			first_name varchar(100) NOT NULL DEFAULT '',
			lang varchar(8) NOT NULL DEFAULT '',
			items longtext NULL,
			user_id bigint(20) unsigned NOT NULL DEFAULT 0,
			status varchar(12) NOT NULL DEFAULT 'open',
			created_at datetime NOT NULL,
			updated_at datetime NOT NULL,
			reminded_at datetime NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY token (token),
			KEY email (email),
			KEY status_updated (status,updated_at)
		) $charset;"
	);
	update_option( 'yf_db_version_mail', YF_MAIL_DB_VERSION, true );
}
add_action( 'after_switch_theme', 'yf_mail_install' );

/**
 * Installs on first run and after an update of the table definitions.
 */
function yf_mail_maybe_install() {
	if ( YF_MAIL_DB_VERSION !== get_option( 'yf_db_version_mail' ) ) {
		yf_mail_install();
	}
}
add_action( 'init', 'yf_mail_maybe_install', 5 );

/**
 * Schedules the module's cron events.
 */
function yf_mail_schedule() {
	if ( ! wp_next_scheduled( 'yf_mail_daily' ) ) {
		wp_schedule_event( time() + HOUR_IN_SECONDS, 'daily', 'yf_mail_daily' );
	}
	if ( ! wp_next_scheduled( 'yf_mail_hourly' ) ) {
		wp_schedule_event( time() + 10 * MINUTE_IN_SECONDS, 'hourly', 'yf_mail_hourly' );
	}
}
add_action( 'init', 'yf_mail_schedule' );

/**
 * Removes the cron events when another theme is activated.
 */
function yf_mail_unschedule() {
	wp_clear_scheduled_hook( 'yf_mail_daily' );
	wp_clear_scheduled_hook( 'yf_mail_hourly' );
}
add_action( 'switch_theme', 'yf_mail_unschedule' );
