<?php
/**
 * Clean up WordPress clutter (Settings › Yalla Admin › Clean up WordPress).
 *
 * @package YallaLMS
 */

namespace YallaLMS\Admin;

use YallaLMS\Core\Settings;

defined( 'ABSPATH' ) || exit;

final class Cleanup {

	/** @var Settings */
	private $settings;

	public function __construct( Settings $settings ) {
		$this->settings = $settings;
	}

	public function register() {
		if ( $this->settings->enabled( 'admin.hide_wordpress_news_and_welcome_panel' ) ) {
			add_action( 'wp_dashboard_setup', array( $this, 'dashboard_widgets' ), 99 );
			remove_action( 'welcome_panel', 'wp_welcome_panel' );
		}
		if ( $this->settings->enabled( 'admin.hide_update_notices_for_non_admins' ) ) {
			add_action( 'admin_head', array( $this, 'update_nags' ), 1 );
		}
		if ( $this->settings->enabled( 'admin.hide_admin_bar_on_the_website_for_students' ) ) {
			add_filter( 'show_admin_bar', array( $this, 'admin_bar' ) );
		} else {
			// Off: students get WordPress's toolbar back, which WooCommerce would otherwise hide from customers.
			add_filter( 'woocommerce_disable_admin_bar', '__return_false', 20 );
		}
		if ( $this->settings->enabled( 'admin.hide_unused_menus_comments_tools' ) ) {
			add_action( 'admin_menu', array( $this, 'menus' ), 999 );
		}
		if ( $this->settings->enabled( 'admin.hide_wordpress_logo_and_footer_text' ) ) {
			add_action( 'admin_bar_menu', array( $this, 'wp_logo' ), 999 );
			add_filter( 'admin_footer_text', '__return_empty_string', 99 );
			add_filter( 'update_footer', '__return_empty_string', 99 );
		}
	}

	public function dashboard_widgets() {
		remove_meta_box( 'dashboard_primary', 'dashboard', 'side' );
		remove_meta_box( 'dashboard_quick_press', 'dashboard', 'side' );
		remove_meta_box( 'dashboard_site_health', 'dashboard', 'normal' );
		remove_meta_box( 'dashboard_activity', 'dashboard', 'normal' );
	}

	public function update_nags() {
		if ( ! current_user_can( 'update_core' ) ) {
			remove_action( 'admin_notices', 'update_nag', 3 );
			remove_action( 'network_admin_notices', 'update_nag', 3 );
		}
	}

	public function admin_bar( $show ) {
		return current_user_can( 'edit_posts' ) || current_user_can( 'teach_yalla_lms' ) ? $show : false;
	}

	public function menus() {
		if ( ! current_user_can( 'manage_options' ) ) {
			remove_menu_page( 'edit-comments.php' );
			remove_menu_page( 'tools.php' );
		}
	}

	public function wp_logo( $bar ) {
		$bar->remove_node( 'wp-logo' );
	}
}
