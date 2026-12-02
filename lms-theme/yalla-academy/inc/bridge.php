<?php
/**
 * Bridge between the Yalla Academy look and the Yalla theme: which template
 * renders each page, the template parts, the theme's own front-end layers
 * that this look replaces, and the language, account and course links.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/* ------------------------------------------------------------ templates */

/**
 * Loads a template part from this look (WordPress's get_template_part()
 * looks in the theme root).
 *
 * @param string $slug Path without .php, such as template-parts/post-card.
 * @param string $name Optional variant.
 * @param array  $args Arguments for the part.
 * @return bool Whether a file was found.
 */
function yalla_ac_part( $slug, $name = null, $args = array() ) {
	$files = array();
	if ( $name ) {
		$files[] = $slug . '-' . $name . '.php';
	}
	$files[] = $slug . '.php';
	foreach ( $files as $file ) {
		$path = YALLA_AC_DIR . '/' . ltrim( $file, '/' );
		if ( is_readable( $path ) ) {
			load_template( $path, false, $args );
			return true;
		}
	}
	return false;
}

/**
 * The template file this look uses for the current request.
 *
 * @return string Relative file name.
 */
function yalla_ac_template_for_request() {
	if ( is_404() ) {
		return '404.php';
	}
	if ( is_search() ) {
		return 'yl_course' === get_query_var( 'post_type' ) ? 'archive-yl_course.php' : 'search.php';
	}
	if ( function_exists( 'is_woocommerce' ) && is_woocommerce() ) {
		return 'woocommerce.php';
	}
	if ( is_singular( 'yl_course' ) ) {
		return 'single-yl_course.php';
	}
	if ( is_post_type_archive( 'yl_course' ) || is_tax( array( 'yl_course_category', 'yl_course_tag' ) ) ) {
		return 'archive-yl_course.php';
	}
	if ( is_front_page() && is_home() ) {
		return 'home.php';
	}
	if ( is_home() ) {
		return 'home.php';
	}
	if ( is_page() ) {
		return 'page.php';
	}
	if ( is_singular() ) {
		return 'single.php';
	}
	if ( is_archive() ) {
		return 'archive.php';
	}
	return 'index.php';
}

/**
 * Templates from the theme root are swapped for this look's. Templates from
 * plugins (the Yalla LMS learning page, dashboard, sign-in page and so on)
 * stay as they are.
 *
 * @param string $template Template chosen so far.
 * @return string
 */
function yalla_ac_route( $template ) {
	$root = wp_normalize_path( YALLA_THEME_DIR );
	$path = wp_normalize_path( (string) $template );
	if ( '' !== $path && 0 !== strpos( $path, $root ) ) {
		return $template;
	}
	if ( 0 === strpos( $path, wp_normalize_path( YALLA_AC_DIR ) ) ) {
		return $template;
	}
	$file = YALLA_AC_DIR . '/' . yalla_ac_template_for_request();
	return is_readable( $file ) ? $file : $template;
}
add_filter( 'template_include', 'yalla_ac_route', 9990 );

/** WooCommerce templates: this look's copies first. */
add_filter(
	'woocommerce_locate_template',
	function ( $template, $name ) {
		$own = YALLA_AC_DIR . '/woocommerce/' . $name;
		return is_readable( $own ) ? $own : $template;
	},
	20,
	2
);
add_filter(
	'wc_get_template_part',
	function ( $template, $slug, $name ) {
		$file = YALLA_AC_DIR . '/woocommerce/' . $slug . ( $name ? '-' . $name : '' ) . '.php';
		return is_readable( $file ) ? $file : $template;
	},
	20,
	3
);

/** The search form of this look. */
add_filter(
	'get_search_form',
	function ( $form, $args = array() ) {
		ob_start();
		yalla_ac_part( 'searchform', null, (array) $args );
		$own = ob_get_clean();
		return '' !== trim( (string) $own ) ? $own : $form;
	},
	20,
	2
);

/** Comments use this look's template (WooCommerce keeps its product reviews). */
add_filter(
	'comments_template',
	function ( $file ) {
		return is_singular( 'product' ) ? $file : YALLA_AC_DIR . '/comments.php';
	},
	20
);

/* --------------------------------- the theme's layers this look replaces */

/** Removes the theme's own front-end styles, scripts and markup hooks. */
function yalla_ac_unhook_theme() {
	remove_action( 'wp_enqueue_scripts', 'yalla_theme_assets', 20 );
	remove_action( 'wp_enqueue_scripts', 'yalla_theme_course_assets', 30 );
	remove_action( 'wp_enqueue_scripts', 'yalla_theme_store_assets', 25 );
	remove_action( 'wp_head', 'yalla_theme_mode_script', 1 );
	remove_filter( 'language_attributes', 'yalla_theme_html_attributes' );
	remove_filter( 'wp_resource_hints', 'yalla_theme_resource_hints', 10 );
	remove_filter( 'body_class', 'yalla_theme_body_class' );
	remove_filter( 'excerpt_length', 'yalla_theme_excerpt_length' );
	remove_filter( 'excerpt_more', 'yalla_theme_excerpt_more' );
	remove_filter( 'nav_menu_item_id', 'yalla_theme_menu_item_id', 10 );
	remove_filter( 'nav_menu_css_class', 'yalla_theme_menu_current', 10 );
	remove_filter( 'template_include', 'yalla_theme_course_search_template', 20 );
	// WooCommerce look (the business rules in store.php stay: one cart, separate checkout, cash on delivery).
	remove_filter( 'woocommerce_locate_template', 'yalla_theme_woo_locate', 10 );
	remove_filter( 'wc_get_template_part', 'yalla_theme_woo_part', 10 );
	remove_filter( 'template_include', 'yalla_theme_woo_root_templates', 99 );
	remove_filter( 'woocommerce_enqueue_styles', 'yalla_theme_woo_styles' );
	remove_action( 'wp', 'yalla_theme_woo_hooks' );
	remove_filter( 'woocommerce_product_get_rating_html', 'yalla_theme_woo_rating', 10 );
	remove_filter( 'woocommerce_loop_add_to_cart_link', 'yalla_theme_woo_loop_button', 10 );
	remove_filter( 'woocommerce_add_to_cart_fragments', 'yalla_theme_woo_fragments' );
	remove_filter( 'loop_shop_per_page', 'yalla_theme_woo_per_page' );
	remove_action( 'wp_footer', 'yalla_theme_minicart_drawer', 5 );
	remove_filter( 'woocommerce_add_to_cart_fragments', 'yalla_theme_minicart_fragment' );
	remove_action( 'woocommerce_after_single_product_summary', 'yalla_theme_offer_on_product', 5 );
	remove_action( 'yalla_theme_course_after_grid', 'yalla_theme_offer_on_course' );
}
yalla_ac_unhook_theme();
// Hooks the theme adds on `wp` or later.
add_action( 'wp', 'yalla_ac_unhook_theme', 99 );

/* ------------------------------------------------------------- language */

if ( ! function_exists( 'yalla_ac_lang_current' ) ) {
	/**
	 * Current language, from the Yalla theme's language switcher.
	 *
	 * @return string
	 */
	function yalla_ac_lang_current() {
		return function_exists( 'yalla_theme_current_language' ) ? (string) yalla_theme_current_language() : '';
	}
}

if ( ! function_exists( 'yalla_ac_lang_switcher_items' ) ) {
	/**
	 * Language switcher items, from the Yalla theme (built-in languages,
	 * Polylang or WPML).
	 *
	 * @return array
	 */
	function yalla_ac_lang_switcher_items() {
		$out = array();
		foreach ( (array) yalla_theme_languages() as $l ) {
			$out[] = array(
				'code'    => strtolower( (string) $l['code'] ),
				'native'  => (string) $l['name'],
				'english' => (string) $l['name'],
				'dir'     => in_array( strtolower( (string) $l['code'] ), array( 'ar', 'ur', 'fa', 'he' ), true ) ? 'rtl' : 'ltr',
				'url'     => (string) $l['url'],
				'current' => ! empty( $l['active'] ),
			);
		}
		return $out;
	}
}

/* -------------------------------------------------------------- account */

/**
 * Where the header's sign-in button goes: the setting, else the Yalla LMS
 * sign-in page, else WordPress's.
 *
 * @return string
 */
function yalla_ac_login_url() {
	$url = trim( (string) yalla_ac_opt( 'login_url' ) );
	if ( '' !== $url ) {
		return 0 === strpos( $url, '/' ) ? home_url( $url ) : $url;
	}
	return wp_login_url( is_singular() ? (string) get_permalink() : home_url( '/' ) );
}

/**
 * Where the header's account button goes once signed in.
 *
 * @return string
 */
function yalla_ac_account_url() {
	return yalla_theme_account_url();
}

/**
 * The signed-in account menu in the header: the Yalla LMS dashboard sections.
 *
 * @return array<int,array{label:string,url:string,icon:string,out?:bool}>
 */
function yalla_ac_account_menu_items() {
	$tab   = function ( $t ) {
		return class_exists( '\YallaLMS\Courses\Dashboard' ) ? \YallaLMS\Courses\Dashboard::url( $t ) : yalla_theme_account_url();
	};
	$items = array(
		array(
			'label' => __( 'Dashboard', 'yalla' ),
			'url'   => $tab( '' ),
			'icon'  => 'grid',
		),
		array(
			'label' => __( 'My courses', 'yalla' ),
			'url'   => $tab( 'courses' ),
			'icon'  => 'book',
		),
		array(
			'label' => __( 'Certificates', 'yalla' ),
			'url'   => $tab( 'certificates' ),
			'icon'  => 'award',
		),
	);
	if ( function_exists( 'wc_get_page_permalink' ) ) {
		$items[] = array(
			'label' => __( 'Orders', 'yalla' ),
			'url'   => $tab( 'orders' ),
			'icon'  => 'bag',
		);
	}
	$items[] = array(
		'label' => __( 'Account settings', 'yalla' ),
		'url'   => $tab( 'settings' ),
		'icon'  => 'gear',
	);
	$items[] = array(
		'label' => __( 'Log out', 'yalla' ),
		'url'   => wp_logout_url( home_url( '/' ) ),
		'icon'  => 'out',
		'out'   => true,
	);
	/**
	 * Items of the Yalla Academy account menu.
	 *
	 * @param array $items Each: label, url, icon (a Yalla Academy icon name), out (a separator before it).
	 */
	return (array) apply_filters( 'yalla_ac_account_menu_items', $items );
}

/**
 * A person's picture: the photo chosen on their profile (Users › Profile ›
 * Photo), else their initials. No outside avatar service is asked.
 *
 * @param WP_User $user      User.
 * @param string  $css_class Class.
 * @return string HTML.
 */
function yalla_ac_account_avatar( $user, $css_class = '' ) {
	$photo = (int) get_user_meta( $user->ID, 'yalla_photo', true );
	if ( $photo && wp_attachment_is_image( $photo ) ) {
		return wp_get_attachment_image(
			$photo,
			'thumbnail',
			false,
			array(
				'class' => $css_class,
				'alt'   => '',
			)
		);
	}
	return '<span class="' . esc_attr( $css_class ) . ' yac-accm__ini" aria-hidden="true">' . esc_html( yalla_theme_initials( $user->display_name ) ) . '</span>';
}

/**
 * The contact page: the one using the Contact template, else a page with the
 * slug "contact", else the home page.
 *
 * @return string
 */
function yalla_ac_contact_page_url() {
	if ( function_exists( 'yalla_theme_template_url' ) ) {
		$url = yalla_theme_template_url( 'page-templates/contact.php' );
		if ( $url ) {
			return $url;
		}
	}
	$page = get_page_by_path( 'contact' );
	return $page ? (string) get_permalink( $page ) : home_url( '/' );
}
