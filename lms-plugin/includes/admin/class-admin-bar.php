<?php
/**
 * WordPress's toolbar (the bar with the site name and "Howdy, …" above the
 * site and wp-admin), redrawn to belong to the site: the active Yalla theme's
 * panel and brand colours, its fonts and corners (Yalla LMS's design settings
 * with another theme), Yalla's icons on every item and menu entry, the site's
 * mark, a Yalla Admin link, "Edit" as the main button, and an account card with
 * the user's photo or initials, name and role instead of "Howdy" and a
 * Gravatar. On the website with the Yalla theme the bar is a little taller.
 * Settings › Yalla Admin › Branded Toolbar.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Admin;

use YallaLMS\Core\Settings;
use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Admin_Bar {

	/** Toolbar height on the website with the Yalla theme (WordPress's is 32px). */
	const TALL = 48;

	/** Icons of the toolbar items (WordPress's own icons stay on phones). */
	const TOP_ICONS = array(
		'yalla-admin' => 'layout-dashboard',
		'customize'   => 'palette',
		'updates'     => 'refresh-cw',
		'comments'    => 'messages-square',
		'new-content' => 'plus',
		'edit'        => 'pencil',
		'view'        => 'eye',
		'search'      => 'search',
	);

	/** Icons of the menu entries. */
	const MENU_ICONS = array(
		'dashboard'             => 'layout-dashboard',
		'view-site'             => 'external-link',
		'view-store'            => 'shopping-bag',
		'themes'                => 'palette',
		'widgets'               => 'layers',
		'menus'                 => 'list',
		'background'            => 'image',
		'header'                => 'image',
		'edit-site'             => 'palette',
		'plugins'               => 'plug',
		'edit-profile'          => 'user-pen',
		'logout'                => 'log-out',
		'yl-account-admin'      => 'layout-dashboard',
		'new-post'              => 'pencil',
		'new-page'              => 'file-text',
		'new-media'             => 'image',
		'new-user'              => 'user-plus',
		'new-yl_course'         => 'book-open',
		'new-yl_lesson'         => 'notebook-pen',
		'new-yalla_path'        => 'layers',
		'new-product'           => 'package',
		'new-shop_order'        => 'receipt',
		'new-shop_coupon'       => 'ticket',
		'new-elementor_library' => 'folder',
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
		add_filter( 'body_class', array( $this, 'body_class' ) );
	}

	/** On the website with the Yalla theme: the taller bar. */
	private function tall() {
		return ! is_admin() && function_exists( 'yalla_theme_style' );
	}

	/**
	 * Body class for the taller bar.
	 *
	 * @param string[] $classes Classes.
	 * @return string[]
	 */
	public function body_class( $classes ) {
		if ( is_admin_bar_showing() && $this->tall() ) {
			$classes[] = 'yl-bar-tall';
		}
		return $classes;
	}

	/**
	 * The look of the site: brand, panel, corners and fonts of the Yalla theme,
	 * else Yalla LMS's design settings.
	 *
	 * @return array{brand:string,panel:string,radius:float,latin:string,arabic:string}
	 */
	public function palette() {
		$brand  = '';
		$panel  = '';
		$k      = 1.0;
		$latin  = '';
		$arabic = '';
		if ( function_exists( 'yalla_theme_style' ) && function_exists( 'yalla_theme_brand' ) ) {
			$style = yalla_theme_style();
			$brand = yalla_theme_brand();
			$mod   = sanitize_hex_color( (string) get_theme_mod( 'yalla_panel', '' ) );
			if ( 'yalla-academy' === $style ) {
				$panel = $mod ? $mod : '#0a2a47';
			} elseif ( 'noir' === $style ) {
				$panel = '#0b0b0c';
			} elseif ( 'fluent' === $style ) {
				$panel = '#141418';
			} else {
				$panel = function_exists( 'yalla_theme_panel' ) ? yalla_theme_panel() : '#0f3a32';
			}
			$k = function_exists( 'yalla_theme_corners' ) ? (float) yalla_theme_corners() : 1.0;
			if ( function_exists( 'yalla_theme_fonts' ) ) {
				$f      = yalla_theme_fonts();
				$latin  = $f['latin'];
				$arabic = $f['arabic'];
			}
		}
		if ( ! $brand ) {
			$brand = sanitize_hex_color( (string) $this->settings->get( 'design.brand_color', '' ) );
			$brand = $brand ? $brand : '#0b8a5a';
		}
		if ( ! $panel ) {
			$panel = '#0c0c0e';
			$map   = array(
				'Sharp' => 0.35,
				'Soft'  => 1.0,
				'Round' => 1.25,
			);
			$c     = (string) $this->settings->get( 'design.corner_style', 'Soft' );
			$k     = $map[ $c ] ?? 1.0;
		}
		$ok_latin  = array( 'Schibsted Grotesk', 'Alexandria', 'Hanken Grotesk', 'Readex Pro', 'Plus Jakarta Sans' );
		$ok_arabic = array( 'IBM Plex Sans Arabic', 'Alexandria', 'Noto Kufi Arabic', 'Readex Pro' );
		if ( ! in_array( $latin, $ok_latin, true ) ) {
			$latin = (string) $this->settings->get( 'design.latin_font', 'Schibsted Grotesk' );
			$latin = in_array( $latin, $ok_latin, true ) ? $latin : 'Schibsted Grotesk';
		}
		if ( ! in_array( $arabic, $ok_arabic, true ) ) {
			$arabic = (string) $this->settings->get( 'design.arabic_font', 'IBM Plex Sans Arabic' );
			$arabic = in_array( $arabic, $ok_arabic, true ) ? $arabic : 'IBM Plex Sans Arabic';
		}
		return array(
			'brand'  => $brand,
			'panel'  => self::deep( $panel ),
			'radius' => max( 0.35, min( 1.25, $k ) ),
			'latin'  => $latin,
			'arabic' => $arabic,
		);
	}

	/**
	 * A panel colour dark enough for light text (light panels are deepened).
	 *
	 * @param string $hex Colour.
	 * @return string
	 */
	private static function deep( $hex ) {
		$hex = ltrim( (string) $hex, '#' );
		if ( 6 !== strlen( $hex ) ) {
			return '#0c0c0e';
		}
		$rgb = array_map( 'hexdec', str_split( $hex, 2 ) );
		$lum = ( 0.2126 * $rgb[0] + 0.7152 * $rgb[1] + 0.0722 * $rgb[2] ) / 255;
		if ( $lum > 0.32 ) {
			$f   = 0.32 / $lum * 0.55;
			$rgb = array_map(
				function ( $v ) use ( $f ) {
					return (int) round( $v * $f );
				},
				$rgb
			);
		}
		return sprintf( '#%02x%02x%02x', $rgb[0], $rgb[1], $rgb[2] );
	}

	public function assets() {
		if ( ! is_admin_bar_showing() ) {
			return;
		}
		$p      = $this->palette();
		$family = function ( $name ) {
			return str_replace( ' ', '+', $name ) . ':wght@400;500;600;700';
		};
		wp_enqueue_style( 'yalla-bar-fonts', 'https://fonts.googleapis.com/css2?family=' . $family( $p['latin'] ) . '&family=' . $family( $p['arabic'] ) . '&display=swap', array(), null ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters
		wp_enqueue_style( 'yalla-admin-bar', UI::asset( 'css/admin-bar.css' ), array( 'admin-bar' ), YALLA_LMS_VERSION );
		$css = '#wpadminbar{--ylb-brand:' . $p['brand'] . ';--ylb-panel:' . $p['panel'] . ';--ylb-k:' . $p['radius'] . ";--ylb-font:'" . $p['latin'] . "','" . $p['arabic'] . "',system-ui,-apple-system,'Segoe UI',sans-serif;--ylb-font-ar:'" . $p['arabic'] . "','" . $p['latin'] . "',Tahoma,sans-serif}";
		if ( $this->tall() ) {
			$css .= '@media screen and (min-width:783px){html{margin-top:' . self::TALL . 'px!important;--wp-admin--admin-bar--height:' . self::TALL . 'px}html.yl-html-learn{margin-top:0!important}}';
		}
		wp_add_inline_style( 'yalla-admin-bar', $css );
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
	 * Icons, the site's mark, the main button and the account card.
	 *
	 * @param \WP_Admin_Bar $bar Toolbar.
	 */
	public function nodes( $bar ) {
		$user = wp_get_current_user();
		if ( ! $user->exists() ) {
			return;
		}

		// The site: its mark and name.
		$site = $bar->get_node( 'site-name' );
		if ( $site ) {
			$bar->add_node(
				array(
					'id'    => 'site-name',
					'title' => $this->site_mark() . '<span class="yl-bar-site-name">' . $site->title . '</span>',
					'meta'  => self::meta( $site, 'yl-bar-site' ),
				)
			);
		}

		// Toolbar items: an icon each; the count of updates and comments as a badge.
		foreach ( self::TOP_ICONS as $id => $icon ) {
			$node = $bar->get_node( $id );
			if ( ! $node || 'search' === $id ) {
				continue;
			}
			$extra = in_array( $id, array( 'updates', 'comments' ), true ) ? ' yl-bar-iconic' : '';
			$bar->add_node(
				array(
					'id'    => $id,
					'title' => self::icon( $icon ) . $node->title,
					'meta'  => self::meta( $node, 'yl-bar-has-ic' . $extra ),
				)
			);
		}

		// The main button: edit (or view, in wp-admin) what is on screen, beside the account.
		foreach ( array( 'edit', 'view' ) as $id ) {
			$node = $bar->get_node( $id );
			if ( $node && ! $node->parent ) {
				$bar->add_node(
					array(
						'id'     => $id,
						'parent' => 'top-secondary',
						'meta'   => self::meta( $node, 'yl-bar-cta' ),
					)
				);
			}
		}

		// Menu entries: an icon each.
		foreach ( (array) $bar->get_nodes() as $node ) {
			if ( ! $node->parent || 'top-secondary' === $node->parent || isset( self::TOP_ICONS[ $node->id ] ) ) {
				continue;
			}
			$icon = self::MENU_ICONS[ $node->id ] ?? ( 0 === strpos( $node->id, 'new-' ) ? 'plus' : '' );
			if ( '' === $icon || false !== strpos( (string) $node->title, 'yl-bar-ic' ) ) {
				continue;
			}
			$bar->add_node(
				array(
					'id'    => $node->id,
					'title' => self::icon( $icon ) . '<span class="yl-bar-tx">' . $node->title . '</span>',
				)
			);
		}

		// The account: a chip with the photo or initials and the name, and a card.
		$name = '' !== trim( $user->display_name ) ? $user->display_name : $user->user_login;
		if ( $bar->get_node( 'my-account' ) ) {
			$bar->add_node(
				array(
					'id'    => 'my-account',
					'title' => $this->face( $user, 'yl-bar-av' ) . '<span class="display-name">' . esc_html( $name ) . '</span>' . UI::icon( 'chevron-down', 14, 'yl-bar-chev' ),
					'meta'  => array(
						'class' => 'with-avatar yl-bar-account',
						'title' => '',
					),
				)
			);
		}
		if ( $bar->get_node( 'user-info' ) ) {
			$roles = array();
			foreach ( (array) $user->roles as $role ) {
				$obj = get_role( $role );
				if ( $obj ) {
					$names   = wp_roles()->get_names();
					$roles[] = translate_user_role( $names[ $role ] ?? $role );
				}
			}
			$bar->add_node(
				array(
					'id'    => 'user-info',
					'title' => $this->face( $user, 'yl-bar-av yl-bar-av-lg' ) . '<span class="yl-bar-who"><span class="display-name">' . esc_html( $name ) . '</span><span class="username">' . esc_html( $roles ? implode( ', ', $roles ) : $user->user_login ) . '</span></span>',
				)
			);
			// Yalla Admin in the card, and "Log out" last.
			if ( $this->settings->enabled( 'admin.use_yalla_admin' ) && $this->admin->user_can_use() ) {
				$out = $bar->get_node( 'logout' );
				if ( $out ) {
					$bar->remove_node( 'logout' );
				}
				$bar->add_node(
					array(
						'id'     => 'yl-account-admin',
						'parent' => 'user-actions',
						'title'  => self::icon( 'layout-dashboard' ) . '<span class="yl-bar-tx">' . esc_html__( 'Yalla Admin', 'yalla-lms' ) . '</span>',
						'href'   => Yalla_Admin::url(),
					)
				);
				if ( $out ) {
					$bar->add_node(
						array(
							'id'     => 'logout',
							'parent' => $out->parent,
							'title'  => $out->title,
							'href'   => $out->href,
							'meta'   => self::meta( $out, 'yl-bar-out' ),
						)
					);
				}
			}
		}
	}

	/**
	 * An icon for a toolbar title.
	 *
	 * @param string $name Icon.
	 * @return string
	 */
	private static function icon( $name ) {
		return '<span class="yl-bar-ic">' . UI::icon( $name, 18 ) . '</span>';
	}

	/**
	 * A node's meta with a class added.
	 *
	 * @param object $node      Node.
	 * @param string $css_class Class.
	 * @return array
	 */
	private static function meta( $node, $css_class ) {
		$meta          = (array) $node->meta;
		$meta['class'] = trim( ( $meta['class'] ?? '' ) . ' ' . $css_class );
		return $meta;
	}

	/** The site icon (Settings › General › Site Icon), else the Yalla mark. */
	private function site_mark() {
		$icon = get_site_icon_url( 64 );
		$src  = $icon ? $icon : UI::asset( 'img/yalla-icon.svg' );
		return '<span class="yl-bar-mark"><img src="' . esc_url( $src ) . '" alt="" width="20" height="20"></span>';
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
