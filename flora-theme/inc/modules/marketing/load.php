<?php
/**
 * Marketing module: flash sales, free gifts and paid add-ons, offers
 * (bundles, buy X get Y, quantity tiers, spend & save, free delivery, first
 * order, coupon showcase) and popups with lead capture.
 *
 * Data (each its own option through yf_data(), not autoloaded):
 *   flash_sales  id => campaign
 *   gifts        id => rule (kind gift | addon)
 *   offers       id => offer (kind bundle | bxgy | tiers | spend | freeship | first | coupons)
 *   popups       id => popup
 *   popup_stats  id => { views, clicks, conversions }
 * Leads: table {$wpdb->prefix}yf_leads.
 *
 * Every amount an admin types is in the shop's base currency and is shown
 * with yf_money(). Thresholds are compared with cart amounts after
 * yf_marketing_from_base() (the cart is in the visitor's currency when the
 * currency module converts). Discount fees are computed from the cart, so
 * they are added in the cart's currency with 'yf_currency' => yf_currency()
 * and the currency module leaves them alone. Flash prices are base prices
 * (price filters at priority 20; the currency module converts at 50).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_MARKETING_DB = '1';

$yf_mk_dir = __DIR__ . '/';
require $yf_mk_dir . 'helpers.php';
require $yf_mk_dir . 'flash.php';
require $yf_mk_dir . 'gifts.php';
require $yf_mk_dir . 'offers.php';
require $yf_mk_dir . 'popups.php';
require $yf_mk_dir . 'popup-art.php';
require $yf_mk_dir . 'render.php';
require $yf_mk_dir . 'rest.php';
if ( is_admin() ) {
	require $yf_mk_dir . 'admin.php';
	require $yf_mk_dir . 'admin-fields.php';
	require $yf_mk_dir . 'admin-schemas.php';
	require $yf_mk_dir . 'admin-leads.php';
	require $yf_mk_dir . 'popup-starters.php';
}
unset( $yf_mk_dir );

/**
 * Module defaults.
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_marketing_defaults( $d ) {
	return array_merge(
		$d,
		array(
			'marketing.max_discount'    => 35,   // % of the cart subtotal that offers may take off at most.
			'marketing.combine'         => true, // Several cart offers at once (within the cap).
			'marketing.addons_yallapp'  => true, // Offer products ticked "add-on" in the Yallapp plugin too.
			'marketing.progress_cart'   => true,
			'marketing.progress_mini'   => true,
			'marketing.leads_retention' => 0,    // Days; 0 keeps leads until deleted.
		)
	);
}
add_filter( 'yf_defaults', 'yf_marketing_defaults' );

/**
 * Is any popup switched on (or being previewed)? Their styles load only then.
 *
 * @return bool
 */
function yf_popups_any_live() {
	if ( yf_popup_preview() ) {
		return true;
	}
	foreach ( yf_marketing_items( 'popups' ) as $p ) {
		if ( yf_marketing_live( yf_popup_normalize( $p ) ) ) {
			return true;
		}
	}
	return false;
}

/**
 * Front-end styles and script.
 */
function yf_marketing_assets() {
	if ( is_admin() ) {
		return;
	}
	$deps = wp_style_is( 'yf-base', 'registered' ) ? array( 'yf-base' ) : array();
	wp_enqueue_style( 'yf-marketing', yf_asset( 'css/marketing.css' ), $deps, YF_VERSION );
	if ( yf_popups_any_live() ) {
		wp_enqueue_style( 'yf-popups', yf_asset( 'css/popups.css' ), array( 'yf-marketing' ), YF_VERSION );
	}
	wp_enqueue_script(
		'yf-marketing',
		yf_asset( 'js/marketing.js' ),
		array(),
		YF_VERSION,
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);
	wp_localize_script(
		'yf-marketing',
		'yfMarketing',
		array(
			'rest'    => esc_url_raw( rest_url( 'yalla-flora/v1/marketing/' ) ),
			'nonce'   => is_user_logged_in() ? wp_create_nonce( 'wp_rest' ) : '',
			'cartUrl' => yf_wc() ? wc_get_cart_url() : '',
			'added'   => (bool) did_action( 'woocommerce_add_to_cart' ),
			'i18n'    => array(
				'd'       => _x( 'd', 'countdown unit: days', 'yalla-flora' ),
				'h'       => _x( 'h', 'countdown unit: hours', 'yalla-flora' ),
				'm'       => _x( 'min', 'countdown unit: minutes', 'yalla-flora' ),
				's'       => _x( 's', 'countdown unit: seconds', 'yalla-flora' ),
				'ended'   => __( 'This offer has ended', 'yalla-flora' ),
				'copied'  => __( 'Copied', 'yalla-flora' ),
				'copy'    => __( 'Copy code', 'yalla-flora' ),
				'sending' => __( 'One moment…', 'yalla-flora' ),
				'failed'  => __( 'That didn’t go through. Please try again.', 'yalla-flora' ),
				'email'   => __( 'Please enter a valid email address.', 'yalla-flora' ),
				'phone'   => __( 'Please enter a valid WhatsApp number.', 'yalla-flora' ),
				'consent' => __( 'Please tick the box to continue.', 'yalla-flora' ),
			),
		)
	);
}
add_action( 'wp_enqueue_scripts', 'yf_marketing_assets', 20 );

/**
 * Creates or upgrades the leads table.
 */
function yf_marketing_install() {
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$table   = $wpdb->prefix . 'yf_leads';
	$charset = $wpdb->get_charset_collate();
	dbDelta(
		"CREATE TABLE {$table} (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			created datetime NOT NULL,
			popup_id varchar(40) NOT NULL DEFAULT '',
			email varchar(190) NOT NULL DEFAULT '',
			phone varchar(32) NOT NULL DEFAULT '',
			lang varchar(8) NOT NULL DEFAULT '',
			consent tinyint(1) NOT NULL DEFAULT 0,
			consent_text text NULL,
			coupon varchar(64) NOT NULL DEFAULT '',
			user_id bigint(20) unsigned NOT NULL DEFAULT 0,
			source varchar(255) NOT NULL DEFAULT '',
			ip_hash char(32) NOT NULL DEFAULT '',
			PRIMARY KEY  (id),
			KEY popup_id (popup_id),
			KEY email (email),
			KEY phone (phone),
			KEY created (created)
		) {$charset};"
	);
	update_option( 'yf_db_version_marketing', YF_MARKETING_DB, false );
}
add_action( 'after_switch_theme', 'yf_marketing_install' );

/**
 * Installs the table when the stored version is behind.
 */
function yf_marketing_maybe_install() {
	if ( YF_MARKETING_DB !== get_option( 'yf_db_version_marketing' ) ) {
		yf_marketing_install();
	}
}
add_action( 'admin_init', 'yf_marketing_maybe_install' );
