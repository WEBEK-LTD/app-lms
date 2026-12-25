<?php
/**
 * Flora Admin: the theme's full-screen admin, in the same design as Yalla
 * LMS's admin (assets/admin/yl-admin.css is Yalla LMS's admin.css).
 *
 * Address: wp-admin/admin.php?page=yalla-flora&view=<view>&tab=<tab>
 *
 * A module adds a screen with yf_admin_view():
 *
 *     yf_admin_view( 'delivery', array(
 *         'title' => __( 'Delivery', 'yalla-flora' ),
 *         'icon'  => 'clock',            // inc/admin/icons-ui.php key
 *         'group' => 'store',            // shop | store | marketing | site | system
 *         'order' => 20,
 *         'intro' => __( 'Where you deliver, how much it costs and when.', 'yalla-flora' ),
 *         // Either settings tabs, saved by the framework into yf_settings…
 *         'tabs'  => array(
 *             'general' => array(
 *                 'title'    => __( 'General', 'yalla-flora' ),
 *                 'sections' => array(
 *                     array( 'title' => '…', 'desc' => '…', 'fields' => array( /* see inc/admin/fields.php *\/ ) ),
 *                 ),
 *             ),
 *             // …or a tab drawn by the module (its own form posting to admin-post.php):
 *             'zones' => array( 'title' => __( 'Zones', 'yalla-flora' ), 'render' => 'yf_delivery_zones_screen' ),
 *         ),
 *         // …or one screen drawn by the module:
 *         'render' => 'callable',
 *     ) );
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_ADMIN_PAGE = 'yalla-flora';

/**
 * Registers or reads the admin views.
 *
 * @param string|null $id   View id; null returns every view.
 * @param array|null  $args Definition.
 * @return array
 */
function yf_admin_view( $id = null, $args = null ) {
	static $views = array();
	if ( null !== $id && null !== $args ) {
		$views[ sanitize_key( $id ) ] = wp_parse_args(
			$args,
			array(
				'title' => $id,
				'icon'  => 'settings',
				'group' => 'site',
				'order' => 50,
				'intro' => '',
				'tabs'  => array(),
				'cap'   => 'manage_options',
				'head'  => true,
				'menu'  => true, // false: no line in the menu; a view's id: a screen that belongs to that line.
			)
		);
	}
	if ( null === $id ) {
		uasort(
			$views,
			function ( $a, $b ) {
				return $a['order'] <=> $b['order'];
			}
		);
		return $views;
	}
	return isset( $views[ $id ] ) ? $views[ $id ] : array();
}

/**
 * Registers the views once every module has loaded (modules hook here).
 */
function yf_admin_register_views() {
	/**
	 * Register Flora Admin screens here with yf_admin_view().
	 */
	do_action( 'yf_admin_views' );
}
add_action( 'admin_init', 'yf_admin_register_views', 1 );
add_action( 'admin_menu', 'yf_admin_register_views', 1 );

/**
 * Address of a view.
 *
 * @param string $view View id.
 * @param array  $args Extra query args (tab…).
 * @return string
 */
function yf_admin_url( $view = 'dashboard', array $args = array() ) {
	return add_query_arg( array_merge( array( 'page' => YF_ADMIN_PAGE, 'view' => $view ), $args ), admin_url( 'admin.php' ) );
}

/**
 * Admin icon (the Yalla LMS admin set).
 *
 * @param string $name      Key in inc/admin/icons-ui.php.
 * @param int    $size      Size.
 * @param string $css_class Class.
 * @return string
 */
function yf_ui_icon( $name, $size = 18, $css_class = '' ) {
	static $icons = null;
	if ( null === $icons ) {
		$icons = require YF_DIR . 'inc/admin/icons-ui.php';
	}
	$inner = isset( $icons[ $name ] ) ? $icons[ $name ] : '';
	return '<svg class="yl-ic ' . esc_attr( $css_class ) . '" width="' . (int) $size . '" height="' . (int) $size . '" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true">' . $inner . '</svg>';
}

/**
 * Echoes an admin icon.
 *
 * @param string $name      Key.
 * @param int    $size      Size.
 * @param string $css_class Class.
 */
function yf_ui_e_icon( $name, $size = 18, $css_class = '' ) {
	echo yf_ui_icon( $name, $size, $css_class ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG paths.
}

/**
 * Menu: one top-level item that opens Flora Admin.
 */
function yf_admin_menu() {
	$svg = 'data:image/svg+xml;base64,' . base64_encode( '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#a7aaad"><path d="M12 2c1.7 1.4 2.6 3 2.6 4.8 0 .6-.1 1.1-.3 1.6 1.5-.9 3.3-1.2 5.2-.8-.4 2.2-1.5 3.8-3.3 4.7 1.8.5 3.2 1.6 4.1 3.4-2 .9-3.9.9-5.6.1.6 1.6.5 3.3-.3 5-1.6-1.1-2.6-2.5-3-4.2-.4 1.7-1.4 3.1-3 4.2-.8-1.7-.9-3.4-.3-5-1.7.8-3.6.8-5.6-.1.9-1.8 2.3-2.9 4.1-3.4C4.8 11.4 3.7 9.8 3.3 7.6c1.9-.4 3.7-.1 5.2.8-.2-.5-.3-1-.3-1.6C8.2 5 9.2 3.4 12 2zm0 8.2a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6z"/></svg>' ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode -- menu icon.
	add_menu_page( __( 'Flora Admin', 'yalla-flora' ), __( 'Flora Admin', 'yalla-flora' ), 'edit_theme_options', YF_ADMIN_PAGE, 'yf_admin_page', $svg, 2 );
}
add_action( 'admin_menu', 'yf_admin_menu' );

/**
 * Whether this user lands on Flora Admin rather than the WordPress dashboard.
 *
 * @param WP_User|null $user User (the current one when null).
 * @return bool
 */
function yf_admin_lands_here( $user = null ) {
	$user = $user instanceof WP_User ? $user : wp_get_current_user();
	return $user->exists() && user_can( $user, 'edit_theme_options' ) && (bool) yf_opt( 'admin.first', true );
}

/**
 * After signing in to wp-admin: Flora Admin, unless a page was asked for.
 *
 * @param string           $to        Where WordPress would go.
 * @param string           $requested The redirect_to of the sign-in form.
 * @param WP_User|WP_Error $user      The user signing in.
 * @return string
 */
function yf_admin_login_redirect( $to, $requested, $user ) {
	if ( ! $user instanceof WP_User || ! yf_admin_lands_here( $user ) ) {
		return $to;
	}
	$home = array( '', untrailingslashit( admin_url() ), untrailingslashit( admin_url( 'index.php' ) ) );
	return in_array( untrailingslashit( (string) $requested ), $home, true ) ? yf_admin_url() : $to;
}
add_filter( 'login_redirect', 'yf_admin_login_redirect', 20, 3 );

/**
 * Opening wp-admin from outside it (a bookmark, the admin bar on the shop,
 * the sign-in page) lands on Flora Admin. The Dashboard link inside wp-admin
 * still opens the WordPress dashboard.
 */
function yf_admin_dashboard_redirect() {
	if ( wp_doing_ajax() || ! yf_admin_lands_here() || isset( $_GET['yf_wp'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only switch.
		return;
	}
	$from = (string) wp_get_raw_referer();
	if ( '' !== $from && 0 === strpos( $from, admin_url() ) && false === strpos( $from, 'wp-login.php' ) ) {
		return;
	}
	wp_safe_redirect( yf_admin_url() );
	exit;
}
add_action( 'load-index.php', 'yf_admin_dashboard_redirect' );

/**
 * The current view and tab, checked against what is registered.
 *
 * @return array{0:string,1:array,2:string}
 */
function yf_admin_current() {
	$views = yf_admin_view();
	$view  = isset( $_GET['view'] ) ? sanitize_key( wp_unslash( $_GET['view'] ) ) : 'dashboard'; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	if ( ! isset( $views[ $view ] ) ) {
		$view = 'dashboard';
	}
	$def = isset( $views[ $view ] ) ? $views[ $view ] : array();
	$tab = isset( $_GET['tab'] ) ? sanitize_key( wp_unslash( $_GET['tab'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	if ( ! empty( $def['tabs'] ) && ! isset( $def['tabs'][ $tab ] ) ) {
		$tab = (string) array_key_first( $def['tabs'] );
	}
	return array( $view, $def, $tab );
}

/**
 * Full-screen body class and assets on Flora Admin.
 *
 * @param string $hook Screen hook.
 */
function yf_admin_assets( $hook ) {
	if ( 'toplevel_page_' . YF_ADMIN_PAGE !== $hook ) {
		return;
	}
	wp_enqueue_media();
	wp_enqueue_style( 'yf-admin-fonts', 'https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;600;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap', array(), null ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion
	wp_enqueue_style( 'yf-admin', yf_asset( 'admin/yl-admin.css' ), array(), YF_VERSION );
	wp_enqueue_style( 'yf-admin-dashboard', yf_asset( 'admin/yl-dashboard.css' ), array( 'yf-admin' ), YF_VERSION );
	wp_enqueue_style( 'yf-admin-flora', yf_asset( 'admin/flora-admin.css' ), array( 'yf-admin' ), YF_VERSION );
	wp_enqueue_script( 'yf-admin', yf_asset( 'admin/flora-admin.js' ), array(), YF_VERSION, true );
	wp_localize_script(
		'yf-admin',
		'yfAdmin',
		array(
			'rest'  => esc_url_raw( rest_url() ),
			'nonce' => wp_create_nonce( 'wp_rest' ),
			'ajax'  => admin_url( 'admin-ajax.php' ),
			'langs' => array_keys( yf_langs() ),
			'i18n'  => array(
				'confirm' => __( 'Are you sure?', 'yalla-flora' ),
				'saved'   => __( 'Saved.', 'yalla-flora' ),
				'failed'  => __( 'Something went wrong. Please try again.', 'yalla-flora' ),
				'choose'  => __( 'Choose image', 'yalla-flora' ),
			),
		)
	);
	/**
	 * A module's own admin assets (enqueue after yf-admin).
	 *
	 * @param string $view Current view.
	 * @param string $tab  Current tab.
	 */
	list( $view, , $tab ) = yf_admin_current();
	do_action( 'yf_admin_assets', $view, $tab );
}
add_action( 'admin_enqueue_scripts', 'yf_admin_assets' );

/**
 * Body class: take over the screen.
 *
 * @param string $classes Classes.
 * @return string
 */
function yf_admin_body_class( $classes ) {
	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
	if ( $screen && 'toplevel_page_' . YF_ADMIN_PAGE === $screen->id ) {
		$classes .= ' yl-fullscreen';
	}
	return $classes;
}
add_filter( 'admin_body_class', 'yf_admin_body_class' );

/**
 * Navigation groups.
 *
 * @return array<string,string>
 */
function yf_admin_groups() {
	return array(
		''          => '',
		'store'     => __( 'Store', 'yalla-flora' ),
		'marketing' => __( 'Marketing', 'yalla-flora' ),
		'site'      => __( 'Site', 'yalla-flora' ),
		'system'    => __( 'System', 'yalla-flora' ),
	);
}

/**
 * Draws Flora Admin.
 */
function yf_admin_page() {
	list( $view, $def, $tab ) = yf_admin_current();
	if ( $def && ! current_user_can( $def['cap'] ) ) {
		wp_die( esc_html__( 'You are not allowed to open this screen.', 'yalla-flora' ) );
	}
	$flash = get_transient( 'yf_flash_' . get_current_user_id() );
	if ( $flash ) {
		delete_transient( 'yf_flash_' . get_current_user_id() );
	}
	$state = function_exists( 'yalla_theme_lic_state' ) ? yalla_theme_lic_state() : 'active';
	$user  = wp_get_current_user();
	$theme = (string) yf_opt( 'admin.theme', 'dark' );
	?>
	<div class="yl-root yf-admin" data-view="<?php echo esc_attr( $view ); ?>" data-yl-theme="<?php echo esc_attr( $theme ); ?>" dir="<?php echo is_rtl() ? 'rtl' : 'ltr'; ?>">
		<aside class="yl-side" id="yl-side" aria-label="<?php esc_attr_e( 'Flora Admin menu', 'yalla-flora' ); ?>">
			<div class="yl-brand">
				<?php
				$logo = (int) get_theme_mod( 'custom_logo' );
				if ( $logo ) {
					echo wp_get_attachment_image( $logo, 'thumbnail', false, array( 'class' => 'yl-brand-logo', 'alt' => '' ) );
				} else {
					echo '<span class="yf-admin-mark" aria-hidden="true">' . yf_ui_icon( 'sparkles', 20 ) . '</span>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
				}
				?>
				<div><b><?php echo esc_html( get_bloginfo( 'name' ) ); ?></b><span><?php esc_html_e( 'Yalla Flora · Admin', 'yalla-flora' ); ?></span></div>
			</div>
			<?php
			$groups = yf_admin_groups();
			$by     = array();
			foreach ( yf_admin_view() as $id => $v ) {
				if ( true === $v['menu'] && current_user_can( $v['cap'] ) ) {
					$by[ isset( $groups[ $v['group'] ] ) ? $v['group'] : 'site' ][ $id ] = $v;
				}
			}
			foreach ( $groups as $gk => $gname ) :
				if ( empty( $by[ $gk ] ) ) {
					continue;
				}
				if ( $gname ) :
					?>
					<h6><?php echo esc_html( $gname ); ?></h6>
				<?php endif; ?>
				<?php foreach ( $by[ $gk ] as $id => $v ) : ?>
					<a href="<?php echo esc_url( yf_admin_url( $id ) ); ?>" class="<?php echo $id === $view || $id === ( $def['menu'] ?? '' ) ? 'on' : ''; ?>"<?php echo $id === $view ? ' aria-current="page"' : ''; ?>><?php yf_ui_e_icon( $v['icon'], 17 ); ?><?php echo esc_html( $v['title'] ); ?></a>
				<?php endforeach; ?>
			<?php endforeach; ?>
			<h6><?php esc_html_e( 'WordPress', 'yalla-flora' ); ?></h6>
			<?php if ( yf_wc() ) : ?>
				<a href="<?php echo esc_url( admin_url( 'edit.php?post_type=shop_order' ) ); ?>"><?php yf_ui_e_icon( 'receipt', 17 ); ?><?php esc_html_e( 'Orders', 'yalla-flora' ); ?></a>
				<a href="<?php echo esc_url( admin_url( 'edit.php?post_type=product' ) ); ?>"><?php yf_ui_e_icon( 'package', 17 ); ?><?php esc_html_e( 'Products', 'yalla-flora' ); ?></a>
				<a href="<?php echo esc_url( admin_url( 'admin.php?page=wc-settings&tab=checkout' ) ); ?>"><?php yf_ui_e_icon( 'credit-card', 17 ); ?><?php esc_html_e( 'Payments', 'yalla-flora' ); ?></a>
			<?php endif; ?>
			<a href="<?php echo esc_url( admin_url( 'edit.php?post_type=page' ) ); ?>"><?php yf_ui_e_icon( 'file-text', 17 ); ?><?php esc_html_e( 'Pages', 'yalla-flora' ); ?></a>
			<a href="<?php echo esc_url( admin_url( 'nav-menus.php' ) ); ?>"><?php yf_ui_e_icon( 'list', 17 ); ?><?php esc_html_e( 'Menus', 'yalla-flora' ); ?></a>
			<a href="<?php echo esc_url( admin_url( 'index.php?yf_wp=1' ) ); ?>"><?php yf_ui_e_icon( 'arrow-left', 17, 'yl-flip' ); ?><?php esc_html_e( 'WordPress dashboard', 'yalla-flora' ); ?></a>
			<div class="foot">
				<?php
				$dot  = 'active' === $state ? '' : ( 'grace' === $state ? 'w' : 'b' );
				$text = array(
					'active'  => __( 'Activated with Yallapp', 'yalla-flora' ),
					'grace'   => __( 'Can’t reach Yallapp — still working', 'yalla-flora' ),
					'expired' => __( 'Yallapp plan ended', 'yalla-flora' ),
					'paused'  => __( 'Yallapp account paused', 'yalla-flora' ),
				);
				?>
				<i class="yl-dot <?php echo esc_attr( $dot ); ?>"></i><span><?php echo esc_html( isset( $text[ $state ] ) ? $text[ $state ] : __( 'Not activated yet', 'yalla-flora' ) ); ?></span>
			</div>
		</aside>
		<div class="yl-col">
			<header class="yl-top">
				<button class="yl-btn ghost yl-menu-btn" type="button" data-yl-menu aria-controls="yl-side" aria-expanded="false" aria-label="<?php esc_attr_e( 'Menu', 'yalla-flora' ); ?>"><?php yf_ui_e_icon( 'list', 18 ); ?></button>
				<label class="yl-cmd" for="yl-cmd"><?php yf_ui_e_icon( 'search', 16 ); ?><input id="yl-cmd" type="search" placeholder="<?php esc_attr_e( 'Search settings…', 'yalla-flora' ); ?>" data-yl-search></label>
				<span class="yl-grow"></span>
				<a class="yl-btn ghost" href="<?php echo esc_url( home_url( '/' ) ); ?>" target="_blank" rel="noopener"><?php yf_ui_e_icon( 'external-link', 15 ); ?><span class="yl-hide-sm"><?php esc_html_e( 'View site', 'yalla-flora' ); ?></span></a>
				<button class="yl-btn ghost" type="button" data-yl-theme-toggle aria-label="<?php esc_attr_e( 'Switch light or dark', 'yalla-flora' ); ?>"><?php yf_ui_e_icon( 'sun', 17, 'yl-ic-sun' ); ?><?php yf_ui_e_icon( 'moon', 17, 'yl-ic-moon' ); ?></button>
				<a class="yl-btn ghost" href="<?php echo esc_url( wp_logout_url( wp_login_url() ) ); ?>" aria-label="<?php esc_attr_e( 'Log out', 'yalla-flora' ); ?>"><?php yf_ui_e_icon( 'log-out', 17 ); ?></a>
				<?php
				$name = trim( $user->first_name . ' ' . $user->last_name );
				$name = '' !== $name ? $name : $user->display_name;
				$w    = preg_split( '/\s+/u', $name );
				$ini  = function_exists( 'mb_strtoupper' ) ? mb_strtoupper( mb_substr( (string) $w[0], 0, 1 ) . ( isset( $w[1] ) ? mb_substr( $w[1], 0, 1 ) : '' ) ) : strtoupper( substr( (string) $w[0], 0, 1 ) );
				?>
				<span class="yl-av" title="<?php echo esc_attr( $name ); ?>"><?php echo esc_html( $ini ); ?></span>
			</header>
			<main class="yl-main">
				<?php if ( in_array( $state, array( 'none', 'invalid' ), true ) ) : ?>
					<div class="yl-banner w" role="status"><?php yf_ui_e_icon( 'key-round', 18 ); ?><span style="flex:1"><?php esc_html_e( 'Activate the theme with your Yallapp code to open the Yalla Editor, updates and the template gallery. Until then visitors see a “Coming soon” page.', 'yalla-flora' ); ?></span><a class="yl-btn" href="<?php echo esc_url( admin_url( 'themes.php?page=' . YALLA_THEME_LIC_PAGE ) ); ?>"><?php esc_html_e( 'Activate', 'yalla-flora' ); ?></a></div>
				<?php elseif ( 'grace' === $state ) : ?>
					<div class="yl-banner w" role="status"><?php yf_ui_e_icon( 'triangle-alert', 18 ); ?><span><?php esc_html_e( 'Yalla Flora can’t reach Yallapp to confirm your plan. Everything keeps working while it retries.', 'yalla-flora' ); ?></span></div>
				<?php endif; ?>
				<?php if ( ! yf_wc() ) : ?>
					<div class="yl-banner w" role="status"><?php yf_ui_e_icon( 'shopping-bag', 18 ); ?><span style="flex:1"><?php esc_html_e( 'WooCommerce is not active. Install and activate it to sell: payments, orders and products come from WooCommerce.', 'yalla-flora' ); ?></span><a class="yl-btn" href="<?php echo esc_url( admin_url( 'plugin-install.php?s=woocommerce&tab=search&type=term' ) ); ?>"><?php esc_html_e( 'Install WooCommerce', 'yalla-flora' ); ?></a></div>
				<?php endif; ?>
				<?php if ( is_array( $flash ) ) : ?>
					<div class="yl-alert <?php echo esc_attr( 'b' === $flash[0] ? 'b' : 'ok' ); ?>" role="status"><?php yf_ui_e_icon( 'b' === $flash[0] ? 'triangle-alert' : 'circle-check', 17 ); ?><span><?php echo esc_html( $flash[1] ); ?></span></div>
				<?php endif; ?>
				<?php yf_admin_draw( $view, $def, $tab ); ?>
			</main>
		</div>
	</div>
	<?php
}

/**
 * Draws a view's heading, its tabs and its body.
 *
 * @param string $view View id.
 * @param array  $def  Definition.
 * @param string $tab  Tab id.
 */
function yf_admin_draw( $view, $def, $tab ) {
	if ( ! $def ) {
		echo '<div class="yl-empty"><b>' . esc_html__( 'Nothing here yet', 'yalla-flora' ) . '</b></div>';
		return;
	}
	if ( empty( $def['head'] ) && ! empty( $def['render'] ) && is_callable( $def['render'] ) ) {
		// A screen that draws its own heading (Demo's template gallery).
		call_user_func( $def['render'], $tab );
		return;
	}
	?>
	<div class="yl-hd">
		<div>
			<div class="yl-mut" style="font-size:13px"><?php echo esc_html( yf_admin_groups()[ $def['group'] ] ?? '' ); ?></div>
			<h1 class="yl-h1"><?php echo esc_html( $def['title'] ); ?></h1>
			<?php if ( $def['intro'] ) : ?>
				<p class="yl-mut" style="margin:8px 0 0;max-width:720px"><?php echo esc_html( $def['intro'] ); ?></p>
			<?php endif; ?>
		</div>
		<?php
		/**
		 * Buttons beside a view's heading.
		 *
		 * @param string $tab Current tab.
		 */
		do_action( 'yf_admin_head_actions_' . $view, $tab );
		?>
	</div>
	<?php
	if ( ! empty( $def['render'] ) && is_callable( $def['render'] ) ) {
		call_user_func( $def['render'], $tab );
		return;
	}
	if ( empty( $def['tabs'] ) ) {
		return;
	}
	$multi = count( $def['tabs'] ) > 1;
	if ( $multi ) :
		?>
		<div class="yl-set">
		<nav class="yl-tile yl-tabs" aria-label="<?php esc_attr_e( 'Tabs', 'yalla-flora' ); ?>">
			<?php foreach ( $def['tabs'] as $tid => $t ) : ?>
				<a href="<?php echo esc_url( yf_admin_url( $view, array( 'tab' => $tid ) ) ); ?>" class="<?php echo $tid === $tab ? 'on' : ''; ?>"<?php echo $tid === $tab ? ' aria-current="page"' : ''; ?>><?php yf_ui_e_icon( ! empty( $t['icon'] ) ? $t['icon'] : 'chevron-right', 17 ); ?><?php echo esc_html( $t['title'] ); ?></a>
			<?php endforeach; ?>
		</nav>
		<div class="yf-tabbody">
		<?php
	endif;
	$t = $def['tabs'][ $tab ];
	if ( ! empty( $t['render'] ) && is_callable( $t['render'] ) ) {
		call_user_func( $t['render'], $tab );
	} else {
		yf_admin_settings_form( $view, $tab, isset( $t['sections'] ) ? (array) $t['sections'] : array(), isset( $t['note'] ) ? (string) $t['note'] : '' );
	}
	if ( $multi ) {
		echo '</div></div>';
	}
}

/**
 * A settings form for a tab's sections. Saved by yf_admin_save().
 *
 * @param string $view     View id.
 * @param string $tab      Tab id.
 * @param array  $sections Sections with fields.
 * @param string $note     Save bar note.
 */
function yf_admin_settings_form( $view, $tab, array $sections, $note = '' ) {
	?>
	<form class="yl-tile yl-form yf-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" data-yl-settings>
		<input type="hidden" name="action" value="yf_save">
		<input type="hidden" name="view" value="<?php echo esc_attr( $view ); ?>">
		<input type="hidden" name="tab" value="<?php echo esc_attr( $tab ); ?>">
		<?php wp_nonce_field( 'yf_save_' . $view . '_' . $tab ); ?>
		<div class="yl-empty" data-yl-nomatch hidden><b><?php esc_html_e( 'No settings match', 'yalla-flora' ); ?></b></div>
		<?php foreach ( $sections as $sec ) : ?>
			<?php if ( ! empty( $sec['title'] ) ) : ?>
				<div class="yl-sec"><h2 class="yl-h2"><?php echo esc_html( $sec['title'] ); ?></h2><?php echo ! empty( $sec['desc'] ) ? '<div class="sd">' . esc_html( $sec['desc'] ) . '</div>' : ''; ?></div>
			<?php endif; ?>
			<?php
			foreach ( (array) ( $sec['fields'] ?? array() ) as $f ) {
				yf_field( $f );
			}
			?>
		<?php endforeach; ?>
		<div class="yl-savebar"><span class="note"><?php echo esc_html( '' !== $note ? $note : __( 'Changes apply to the whole site as soon as you save.', 'yalla-flora' ) ); ?></span><button class="yl-btn pri" type="submit"><?php esc_html_e( 'Save changes', 'yalla-flora' ); ?></button></div>
	</form>
	<?php
}

/**
 * Saves a settings tab: only the keys of the fields on that tab, each
 * sanitised by its field type.
 */
function yf_admin_save() {
	$view = isset( $_POST['view'] ) ? sanitize_key( wp_unslash( $_POST['view'] ) ) : '';
	$tab  = isset( $_POST['tab'] ) ? sanitize_key( wp_unslash( $_POST['tab'] ) ) : '';
	check_admin_referer( 'yf_save_' . $view . '_' . $tab );
	yf_admin_register_views();
	$def = yf_admin_view( $view );
	if ( ! $def || ! current_user_can( $def['cap'] ) || empty( $def['tabs'][ $tab ]['sections'] ) ) {
		wp_die( esc_html__( 'You are not allowed to change these settings.', 'yalla-flora' ) );
	}
	$in  = isset( $_POST['s'] ) && is_array( $_POST['s'] ) ? wp_unslash( $_POST['s'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitised per field below.
	$out = array();
	foreach ( (array) $def['tabs'][ $tab ]['sections'] as $sec ) {
		foreach ( (array) ( $sec['fields'] ?? array() ) as $f ) {
			$out = array_merge( $out, yf_field_values( $f, $in ) );
		}
	}
	yf_set_opts( $out );
	/**
	 * After a Flora Admin tab is saved.
	 *
	 * @param string $view   View.
	 * @param string $tab    Tab.
	 * @param array  $values Saved values.
	 */
	do_action( 'yf_admin_saved', $view, $tab, $out );
	yf_admin_flash( 'ok', __( 'Settings saved.', 'yalla-flora' ) );
	wp_safe_redirect( yf_admin_url( $view, array( 'tab' => $tab ) ) );
	exit;
}
add_action( 'admin_post_yf_save', 'yf_admin_save' );

/**
 * A message shown once on the next Flora Admin screen.
 *
 * @param string $kind ok | b (bad).
 * @param string $text Message.
 */
function yf_admin_flash( $kind, $text ) {
	set_transient( 'yf_flash_' . get_current_user_id(), array( $kind, (string) $text ), 120 );
}

/**
 * Admin bar shortcut to Flora Admin.
 *
 * @param WP_Admin_Bar $bar Bar.
 */
function yf_admin_bar( $bar ) {
	if ( ! current_user_can( 'edit_theme_options' ) ) {
		return;
	}
	$bar->add_node(
		array(
			'id'    => 'yf-admin',
			'title' => __( 'Flora Admin', 'yalla-flora' ),
			'href'  => yf_admin_url(),
		)
	);
}
add_action( 'admin_bar_menu', 'yf_admin_bar', 80 );
