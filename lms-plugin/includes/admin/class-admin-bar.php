<?php
/**
 * WordPress's toolbar (the bar with the site name and "Howdy, …" above the
 * site and wp-admin) in the Yalla Admin look: a quiet dark bar, Yalla's fonts
 * and icons, the site icon, a link to Yalla Admin, and the user's name with
 * their photo or initials instead of "Howdy" and a Gravatar. Settings › Yalla
 * Admin › Branded Toolbar.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Admin;

use YallaLMS\Core\Settings;
use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Admin_Bar {

	/** Toolbar items and the icon each gets (WordPress's own icons stay on phones). */
	const ICONS = array(
		'site-name'   => '',
		'yalla-admin' => 'layout-dashboard',
		'customize'   => 'palette',
		'updates'     => 'refresh-cw',
		'comments'    => 'messages-square',
		'new-content' => 'plus',
		'edit'        => 'pencil',
		'view'        => 'eye',
		'search'      => 'search',
	);

	/** @var Settings */
	private $settings;

	/** @var Yalla_Admin */
	private $admin;

	public function __construct( Settings $settings, Yalla_Admin $admin ) {
		$this->settings = $settings;
		$this->admin    = $admin;
	}

	public function register() {
		if ( ! $this->settings->enabled( 'admin.branded_toolbar' ) ) {
			return;
		}
		add_action( 'admin_bar_menu', array( $this, 'yalla_item' ), 35 );
		add_action( 'admin_bar_menu', array( $this, 'nodes' ), 9999 );
		add_action( 'wp_enqueue_scripts', array( $this, 'assets' ), 20 );
		add_action( 'admin_enqueue_scripts', array( $this, 'assets' ), 20 );
	}

	public function assets() {
		if ( ! is_admin_bar_showing() ) {
			return;
		}
		wp_enqueue_style( 'yalla-bar-fonts', 'https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=swap', array(), null ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters
		wp_enqueue_style( 'yalla-admin-bar', UI::asset( 'css/admin-bar.css' ), array( 'admin-bar' ), YALLA_LMS_VERSION );
		$brand = (string) $this->settings->get( 'design.brand_color', '' );
		if ( preg_match( '/^#[0-9a-f]{6}$/i', $brand ) ) {
			wp_add_inline_style( 'yalla-admin-bar', '#wpadminbar{--ylb-brand:' . $brand . '}' );
		}
	}

	/**
	 * Yalla Admin, right after the site name (WordPress adds that at 30).
	 *
	 * @param \WP_Admin_Bar $bar Toolbar.
	 */
	public function yalla_item( $bar ) {
		if ( ! $this->settings->enabled( 'admin.use_yalla_admin' ) || ! $this->admin->user_can_use() || $bar->get_node( 'yalla-admin' ) ) {
			return;
		}
		$bar->add_node(
			array(
				'id'    => 'yalla-admin',
				'title' => esc_html__( 'Yalla Admin', 'yalla-lms' ),
				'href'  => Yalla_Admin::url(),
			)
		);
	}

	/**
	 * Icons, the site icon and the account.
	 *
	 * @param \WP_Admin_Bar $bar Toolbar.
	 */
	public function nodes( $bar ) {
		$user = wp_get_current_user();
		if ( ! $user->exists() ) {
			return;
		}

		foreach ( self::ICONS as $id => $icon ) {
			$node = $bar->get_node( $id );
			if ( ! $node || 'search' === $id ) {
				continue;
			}
			$mark = 'site-name' === $id ? $this->site_mark() : '<span class="yl-bar-ic">' . UI::icon( $icon, 16 ) . '</span>';
			$meta = (array) $node->meta;

			$meta['class'] = trim( ( $meta['class'] ?? '' ) . ' yl-bar-has-ic' );
			$bar->add_node(
				array(
					'id'    => $id,
					'title' => $mark . $node->title,
					'meta'  => $meta,
				)
			);
		}

		// The account: the name with a photo or initials, without "Howdy" or a Gravatar.
		$name = '' !== trim( $user->display_name ) ? $user->display_name : $user->user_login;
		$face = $this->face( $user, 'yl-bar-av' );
		if ( $bar->get_node( 'my-account' ) ) {
			$bar->add_node(
				array(
					'id'    => 'my-account',
					'title' => $face . '<span class="display-name">' . esc_html( $name ) . '</span>',
					'meta'  => array(
						'class' => 'with-avatar yl-bar-account',
						'title' => '',
					),
				)
			);
		}
		$info = $bar->get_node( 'user-info' );
		if ( $info ) {
			$bar->add_node(
				array(
					'id'    => 'user-info',
					'title' => $this->face( $user, 'yl-bar-av yl-bar-av-lg' ) . '<span class="display-name">' . esc_html( $name ) . '</span><span class="username">' . esc_html( $user->user_email ? $user->user_login : '' ) . '</span>',
				)
			);
		}
	}

	/** The site icon (Settings › General › Site Icon), else the Yalla mark. */
	private function site_mark() {
		$icon = get_site_icon_url( 64 );
		$src  = $icon ? $icon : UI::asset( 'img/yalla-icon.svg' );
		return '<img class="yl-bar-site" src="' . esc_url( $src ) . '" alt="" width="18" height="18">';
	}

	/**
	 * The user's Yalla LMS photo, else their initials.
	 *
	 * @param \WP_User $user      User.
	 * @param string   $css_class Class.
	 * @return string
	 */
	private function face( $user, $css_class ) {
		$photo = (int) get_user_meta( $user->ID, 'yalla_photo', true );
		if ( $photo && wp_attachment_is_image( $photo ) ) {
			$src = wp_get_attachment_image_url( $photo, 'thumbnail' );
			if ( $src ) {
				return '<img class="' . esc_attr( $css_class ) . '" src="' . esc_url( $src ) . '" alt="">';
			}
		}
		$name  = '' !== trim( $user->display_name ) ? $user->display_name : $user->user_login;
		$words = preg_split( '/\s+/u', trim( $name ) );
		$ini   = mb_strtoupper( mb_substr( (string) $words[0], 0, 1 ) . ( isset( $words[1] ) ? mb_substr( $words[1], 0, 1 ) : '' ) );
		return '<span class="' . esc_attr( $css_class ) . '" aria-hidden="true">' . esc_html( $ini ) . '</span>';
	}
}
