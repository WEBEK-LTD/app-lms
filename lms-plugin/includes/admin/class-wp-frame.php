<?php
/**
 * WordPress screens inside Yalla Admin: pages, posts, media, menus, users,
 * plugins and the other WordPress screens keep the Yalla Admin side menu, and
 * their content takes Yalla Admin's light look (Settings › Yalla Admin ›
 * WordPress Screens in Yalla Admin). The editors that fill the screen (blocks,
 * Elementor, the Customizer) keep their own look. Phones keep WordPress's own
 * menu.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Admin;

use YallaLMS\Core\Settings;
use YallaLMS\License\License_Client;
use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class WP_Frame {

	/** User meta: this user chose "Classic WordPress" (cleared when they open Yalla Admin again). */
	const CLASSIC = 'yalla_lms_classic_wp';

	/** WordPress menus and the icon they get in the side menu. */
	const ICONS = array(
		'index.php'                            => 'layout-dashboard',
		'yallapp'                              => 'smartphone',
		'edit.php'                             => 'pencil',
		'upload.php'                           => 'image',
		'edit.php?post_type=page'              => 'file-text',
		'edit-comments.php'                    => 'messages-square',
		'themes.php'                           => 'palette',
		'plugins.php'                          => 'plug',
		'users.php'                            => 'users',
		'profile.php'                          => 'user',
		'tools.php'                            => 'sliders-horizontal',
		'options-general.php'                  => 'settings',
		'woocommerce'                          => 'shopping-bag',
		'edit.php?post_type=product'           => 'package',
		'wc-admin&path=/analytics/overview'    => 'bar-chart',
		'woocommerce-marketing'                => 'megaphone',
		'elementor'                            => 'layers',
		'elementor-home'                       => 'layers',
		'edit.php?post_type=elementor_library' => 'folder',
	);

	/** @var Yalla_Admin */
	private $admin;

	/** @var Settings */
	private $settings;

	/** @var License_Client */
	private $license;

	public function __construct( Yalla_Admin $admin, Settings $settings, License_Client $license ) {
		$this->admin    = $admin;
		$this->settings = $settings;
		$this->license  = $license;
	}

	public function register() {
		add_action( 'current_screen', array( $this, 'decide' ) );
	}

	/**
	 * Turns the frame on for this screen when it applies.
	 *
	 * @param \WP_Screen $screen Screen.
	 */
	public function decide( $screen ) {
		$this->remember_choice();
		if ( ! $this->wanted( $screen ) ) {
			return;
		}
		add_filter( 'admin_body_class', array( $this, 'body_class' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'assets' ), 5 );
		add_action( 'in_admin_header', array( $this, 'render' ), 0 );
	}

	/** The nonce action of the "Classic WordPress" link (templates/admin/side.php). */
	const CLASSIC_NONCE = 'yalla_lms_classic_wp';

	/**
	 * "Classic WordPress" turns the frame off for this user; opening Yalla Admin turns it back on.
	 * The choice is kept only from the link's own nonce, so another site can't switch a user's view.
	 */
	private function remember_choice() {
		$uid = get_current_user_id();
		if ( ! $uid ) {
			return;
		}
		// phpcs:disable WordPress.Security.NonceVerification -- the nonce is checked right here; the page check only clears a display preference.
		if ( ! empty( $_GET['classic'] ) ) {
			$nonce = isset( $_GET['_wpnonce'] ) ? sanitize_key( wp_unslash( $_GET['_wpnonce'] ) ) : '';
			if ( wp_verify_nonce( $nonce, self::CLASSIC_NONCE ) ) {
				update_user_meta( $uid, self::CLASSIC, 1 );
			}
		} elseif ( isset( $_GET['page'] ) && Yalla_Admin::SLUG === $_GET['page'] && get_user_meta( $uid, self::CLASSIC, true ) ) {
			delete_user_meta( $uid, self::CLASSIC );
		}
		// phpcs:enable
	}

	/**
	 * Whether this screen opens inside Yalla Admin.
	 *
	 * @param \WP_Screen $screen Screen.
	 * @return bool
	 */
	private function wanted( $screen ) {
		if ( wp_doing_ajax() || ( defined( 'IFRAME_REQUEST' ) && IFRAME_REQUEST ) || is_network_admin() || ! $screen ) {
			return false;
		}
		if ( ! $this->settings->enabled( 'admin.use_yalla_admin' ) || ! $this->settings->enabled( 'admin.wordpress_screens_in_yalla_admin' ) ) {
			return false;
		}
		if ( isset( $_GET['page'] ) && Yalla_Admin::SLUG === $_GET['page'] ) { // phpcs:ignore WordPress.Security.NonceVerification
			return false;
		}
		if ( ( method_exists( $screen, 'is_block_editor' ) && $screen->is_block_editor() ) || in_array( $screen->base, array( 'customize', 'site-editor' ), true ) ) {
			return false;
		}
		if ( get_user_meta( get_current_user_id(), self::CLASSIC, true ) || ! $this->admin->user_can_use() ) {
			return false;
		}
		return ! in_array( $this->license->state(), array( 'none', 'invalid' ), true );
	}

	/**
	 * Body class.
	 *
	 * @param string $classes Classes.
	 * @return string
	 */
	public function body_class( $classes ) {
		return $classes . ' yl-wpframe';
	}

	public function assets() {
		wp_enqueue_style( 'yalla-fonts', 'https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;600;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap', array(), null ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters
		wp_enqueue_style( 'yalla-admin', UI::asset( 'css/admin.css' ), array(), YALLA_LMS_VERSION );
		wp_enqueue_style( 'yalla-wp-frame', UI::asset( 'css/wp-frame.css' ), array( 'yalla-admin' ), YALLA_LMS_VERSION );
	}

	/** The side menu, printed at the top of the WordPress screen. */
	public function render() {
		$theme = strtolower( (string) $this->settings->get( 'admin.admin_theme', 'Dark' ) );
		$theme = in_array( $theme, array( 'light', 'dark', 'auto' ), true ) ? $theme : 'dark';
		$nav   = $this->admin->nav();
		$on    = $this->current_item( $nav );
		echo '<div class="yl-root yl-frame" data-yl-theme="' . esc_attr( $theme ) . '" dir="' . ( is_rtl() ? 'rtl' : 'ltr' ) . '">';
		UI::template(
			'admin/side',
			array(
				'settings' => $this->settings,
				'state'    => $this->license->state(),
				'nav'      => $nav,
				'frame'    => array(
					'on'      => $on,
					'wp'      => self::wordpress_menu( $nav, '' !== $on ),
					'classic' => $this->settings->enabled( 'admin.keep_classic_wordpress_reachable' ) && current_user_can( 'manage_options' ),
				),
			)
		);
		echo '</div>';
		// The light or dark choice made in Yalla Admin (same as admin.js), before the menu paints.
		wp_print_inline_script_tag( '(function(){var r=document.querySelector(".yl-frame");if(!r)return;var b=r.dataset.ylTheme,p=b;try{var s=JSON.parse(localStorage.getItem("yl-admin-theme")||"null");if(s&&s.base===b&&(s.theme==="light"||s.theme==="dark"))p=s.theme;}catch(e){}if(p==="auto")p=window.matchMedia&&matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";r.dataset.ylTheme=p;})();' );
	}

	/**
	 * The Yalla menu item that opens this screen: the same address, else the
	 * one for this screen's WordPress menu.
	 *
	 * @param array $nav Yalla_Admin::nav().
	 * @return string The item's address, or ''.
	 */
	private function current_item( array $nav ) {
		global $parent_file;
		$parent = (string) $parent_file;
		$best   = '';
		foreach ( $nav as $items ) {
			foreach ( $items as $it ) {
				if ( empty( $it[4] ) ) {
					continue;
				}
				$rel = self::relative( $it[4] );
				if ( $this->is_request( $rel ) ) {
					return $it[4];
				}
				if ( '' === $best && '' !== $parent && $rel === $parent ) {
					$best = $it[4];
				}
			}
		}
		return $best;
	}

	/**
	 * Whether a wp-admin address is the current request.
	 *
	 * @param string $rel Address relative to wp-admin/ (themes.php?page=x).
	 * @return bool
	 */
	private function is_request( $rel ) {
		global $pagenow;
		$parts = explode( '?', $rel, 2 );
		if ( $parts[0] !== $pagenow ) {
			return false;
		}
		parse_str( isset( $parts[1] ) ? $parts[1] : '', $want );
		foreach ( $want as $k => $v ) {
			$got = isset( $_GET[ $k ] ) ? (string) wp_unslash( $_GET[ $k ] ) : null; // phpcs:ignore WordPress.Security.NonceVerification, WordPress.Security.ValidatedSanitizedInput -- compared only.
			if ( (string) $v !== $got ) {
				return false;
			}
		}
		return true;
	}

	/**
	 * An admin address relative to wp-admin/.
	 *
	 * @param string $url Address.
	 * @return string
	 */
	private static function relative( $url ) {
		$base = admin_url();
		return 0 === strpos( $url, $base ) ? substr( $url, strlen( $base ) ) : $url;
	}

	/**
	 * The WordPress menus the Yalla menu doesn't already have, as WordPress
	 * shows them to this user (other plugins' menus too).
	 *
	 * @param array $nav        Yalla_Admin::nav().
	 * @param bool  $yalla_open Whether a Yalla item is this screen's.
	 * @return array[] { title, href, icon, count, on, subs[] }
	 */
	/**
	 * The other WordPress menus (core screens and every other plugin's, such as
	 * Yallapp's), minus what Yalla's own menu already links to. Shown under
	 * "WordPress" in the side menu, on WordPress screens and in Yalla Admin.
	 *
	 * @param array $nav        Yalla_Admin::nav().
	 * @param bool  $yalla_open Whether a Yalla screen is the current one (nothing here is marked current).
	 * @return array[]
	 */
	public static function wordpress_menu( array $nav, $yalla_open ) {
		global $menu, $submenu, $parent_file, $submenu_file, $plugin_page, $self;
		$have = array();
		foreach ( $nav as $items ) {
			foreach ( $items as $it ) {
				if ( ! empty( $it[4] ) ) {
					$have[] = self::relative( $it[4] );
				}
			}
		}
		$out = array();
		foreach ( (array) $menu as $item ) {
			if ( empty( $item[2] ) || empty( $item[0] ) || false !== strpos( (string) ( $item[4] ?? '' ), 'wp-menu-separator' ) || Yalla_Admin::SLUG === $item[2] ) {
				continue;
			}
			$slug = (string) $item[2];
			if ( 'index.php' === $slug ) {
				// The WordPress dashboard opens Yalla Admin; its Updates screen stays reachable.
				if ( current_user_can( 'update_core' ) || current_user_can( 'update_plugins' ) ) {
					$count = function_exists( 'wp_get_update_data' ) ? (int) wp_get_update_data()['counts']['total'] : 0;
					$out[] = array(
						'title' => __( 'Updates', 'yalla-lms' ),
						'href'  => admin_url( 'update-core.php' ),
						'icon'  => 'refresh-cw',
						'count' => $count,
						'on'    => ! $yalla_open && 'update-core.php' === $self,
						'subs'  => array(),
					);
				}
				continue;
			}
			$subs = isset( $submenu[ $slug ] ) ? array_values( (array) $submenu[ $slug ] ) : array();
			$href = $subs ? self::sub_href( $slug, $subs[0][2] ) : self::top_href( $slug );
			if ( in_array( $slug, $have, true ) || in_array( self::relative( $href ), $have, true ) ) {
				continue;
			}
			$on   = ! $yalla_open && ( $slug === $parent_file || ( empty( $parent_file ) && $slug === $self ) );
			$list = array();
			if ( $on && count( $subs ) > 1 ) {
				foreach ( $subs as $sub ) {
					if ( empty( $sub[0] ) || ! current_user_can( $sub[1] ) ) {
						continue;
					}
					$list[] = array(
						'title' => self::label( $sub[0] ),
						'href'  => self::sub_href( $slug, $sub[2] ),
						'on'    => ( isset( $submenu_file ) && $submenu_file === $sub[2] ) || ( empty( $submenu_file ) && ( $plugin_page === $sub[2] || $self === $sub[2] ) ),
					);
				}
			}
			$out[] = array(
				'title' => self::label( $item[0] ),
				'href'  => $href,
				'icon'  => self::ICONS[ $slug ] ?? 'circle-dot',
				'count' => preg_match( '/count-(\d+)/', (string) $item[0], $m ) ? (int) $m[1] : 0,
				'on'    => $on,
				'subs'  => $list,
			);
		}
		return $out;
	}

	/**
	 * A menu title without its count bubble.
	 *
	 * @param string $html Title.
	 * @return string
	 */
	private static function label( $html ) {
		$text = trim( wp_strip_all_tags( (string) preg_replace( '/<span\b.*$/s', '', (string) $html ) ) );
		return '' !== $text ? $text : trim( wp_strip_all_tags( (string) $html ) );
	}

	/**
	 * A top-level menu's address (as wp-admin/menu-header.php builds it).
	 *
	 * @param string $slug Menu slug.
	 * @return string
	 */
	private static function top_href( $slug ) {
		$file = explode( '?', $slug, 2 )[0];
		if ( get_plugin_page_hook( $slug, 'admin.php' ) || ( 'index.php' !== $slug && file_exists( WP_PLUGIN_DIR . '/' . $file ) && ! file_exists( ABSPATH . 'wp-admin/' . $file ) ) ) {
			return admin_url( 'admin.php?page=' . $slug );
		}
		return admin_url( $slug );
	}

	/**
	 * A submenu's address (as wp-admin/menu-header.php builds it).
	 *
	 * @param string $top  Parent slug.
	 * @param string $slug Submenu slug.
	 * @return string
	 */
	private static function sub_href( $top, $slug ) {
		$file = explode( '?', $slug, 2 )[0];
		if ( get_plugin_page_hook( $slug, $top ) || ( 'index.php' !== $slug && file_exists( WP_PLUGIN_DIR . '/' . $file ) && ! file_exists( ABSPATH . 'wp-admin/' . $file ) ) ) {
			$pfile = explode( '?', $top, 2 )[0];
			return file_exists( ABSPATH . 'wp-admin/' . $pfile ) ? add_query_arg( 'page', $slug, admin_url( $top ) ) : admin_url( 'admin.php?page=' . $slug );
		}
		return admin_url( $slug );
	}
}
