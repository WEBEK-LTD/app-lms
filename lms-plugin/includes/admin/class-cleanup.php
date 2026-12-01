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
		if ( $this->settings->enabled( 'admin.hide_plugin_ads_and_promo_notices' ) || $this->settings->enabled( 'admin.hide_plugin_ads_everywhere' ) ) {
			add_action( 'in_admin_header', array( $this, 'plugin_notices' ), PHP_INT_MAX );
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

	/**
	 * Hide › Plugin ads and promo notices: other plugins' notices leave Yalla
	 * Admin screens (and, with "on every WordPress screen too", all of wp-admin).
	 * WordPress's own notices (errors, updates, maintenance) and Yalla LMS's stay.
	 */
	public function plugin_notices() {
		$yalla = isset( $_GET['page'] ) && Yalla_Admin::SLUG === $_GET['page']; // phpcs:ignore WordPress.Security.NonceVerification -- which screen this is.
		if ( ! $yalla && ! $this->settings->enabled( 'admin.hide_plugin_ads_everywhere' ) ) {
			return;
		}
		global $wp_filter;
		foreach ( array( 'admin_notices', 'all_admin_notices', 'network_admin_notices', 'user_admin_notices' ) as $hook ) {
			if ( empty( $wp_filter[ $hook ] ) || ! $wp_filter[ $hook ] instanceof \WP_Hook ) {
				continue;
			}
			foreach ( $wp_filter[ $hook ]->callbacks as $priority => $list ) {
				foreach ( $list as $cb ) {
					if ( ! self::keep_notice( self::callback_file( $cb['function'] ), ABSPATH, YALLA_LMS_DIR ) ) {
						remove_action( $hook, $cb['function'], $priority );
					}
				}
			}
		}
	}

	/**
	 * The file a callback is defined in ('' when unknown).
	 *
	 * @param callable $cb Callback.
	 * @return string
	 */
	private static function callback_file( $cb ) {
		try {
			if ( is_string( $cb ) && false !== strpos( $cb, '::' ) ) {
				$cb = explode( '::', $cb, 2 );
			}
			if ( is_array( $cb ) && 2 === count( $cb ) ) {
				$r = new \ReflectionMethod( $cb[0], $cb[1] );
			} elseif ( $cb instanceof \Closure || ( is_string( $cb ) && function_exists( $cb ) ) ) {
				$r = new \ReflectionFunction( $cb );
			} elseif ( is_object( $cb ) && method_exists( $cb, '__invoke' ) ) {
				$r = new \ReflectionMethod( $cb, '__invoke' );
			} else {
				return '';
			}
			return (string) $r->getFileName();
		} catch ( \ReflectionException $e ) {
			return '';
		}
	}

	/**
	 * Keep a notice? WordPress's own (wp-admin, wp-includes) and Yalla LMS's
	 * stay; anything from another plugin or a theme goes.
	 *
	 * @param string $file    File the callback lives in.
	 * @param string $abspath WordPress root.
	 * @param string $own     Yalla LMS's folder.
	 * @return bool
	 */
	public static function keep_notice( $file, $abspath, $own ) {
		$norm = function ( $path ) {
			return str_replace( '\\', '/', (string) $path );
		};
		$file = $norm( $file );
		if ( '' === $file ) {
			return true; // Unknown: leave it alone.
		}
		$root = rtrim( $norm( $abspath ), '/' ) . '/';
		foreach ( array( $root . 'wp-admin/', $root . 'wp-includes/', rtrim( $norm( $own ), '/' ) . '/' ) as $keep ) {
			if ( 0 === strpos( $file, $keep ) ) {
				return true;
			}
		}
		return false;
	}

	public function wp_logo( $bar ) {
		$bar->remove_node( 'wp-logo' );
	}
}
