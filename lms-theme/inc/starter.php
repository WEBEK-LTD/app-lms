<?php
/**
 * Starter pages: one click creates the pages the theme's templates need (with
 * starter content to edit), the three menus and the home page settings.
 * Appearance › Yalla starter pages. Existing pages are kept, never duplicated.
 * With Elementor active, Home, About, Contact and Questions are made as
 * Elementor pages built from the Yalla widgets; an existing page is converted
 * only when someone presses its "Convert to Elementor" button.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/** Option that remembers the pages the importer made, by key. */
const YALLA_THEME_STARTER_OPTION = 'yalla_theme_starter_pages';

/**
 * The pages to create: key => title, slug, template, content.
 *
 * @return array[]
 */
function yalla_theme_starter_pages() {
	$pattern = function ( $name ) {
		$file = YALLA_THEME_DIR . 'inc/patterns/' . $name . '.php';
		$p    = is_readable( $file ) ? require $file : array();
		return is_array( $p ) && isset( $p['content'] ) ? (string) $p['content'] : '';
	};
	$legal   = function ( array $headings ) {
		$out = '';
		foreach ( $headings as $h ) {
			$out .= '<!-- wp:heading --><h2 class="wp-block-heading">' . esc_html( $h ) . '</h2><!-- /wp:heading -->';
			$out .= '<!-- wp:paragraph --><p>' . esc_html__( 'Write this part for your academy. Ask a lawyer to check the final text.', 'yalla' ) . '</p><!-- /wp:paragraph -->';
		}
		return $out;
	};
	return array(
		'home'         => array( __( 'Home', 'yalla' ), 'home', '', '' ),
		'journal'      => array( __( 'Journal', 'yalla' ), 'journal', '', '' ),
		'about'        => array( __( 'About', 'yalla' ), 'about', 'page-templates/about.php', $pattern( 'story' ) . $pattern( 'values' ) . $pattern( 'cta' ) ),
		'contact'      => array( __( 'Contact', 'yalla' ), 'contact', 'page-templates/contact.php', '' ),
		'faq'          => array( __( 'Questions', 'yalla' ), 'faq', 'page-templates/faq.php', yalla_theme_starter_faq_blocks( yalla_theme_starter_faq() ) ),
		'instructors'  => array( __( 'Instructors', 'yalla' ), 'instructors', 'page-templates/instructors.php', '' ),
		'free-lessons' => array( __( 'Free lessons', 'yalla' ), 'free-lessons', 'page-templates/free-lessons.php', '' ),
		'privacy'      => array( __( 'Privacy policy', 'yalla' ), 'privacy-policy', 'page-templates/legal.php', $legal( array( __( 'What we collect', 'yalla' ), __( 'How we use it', 'yalla' ), __( 'Who we share it with', 'yalla' ), __( 'Your rights', 'yalla' ), __( 'Contact us', 'yalla' ) ) ) ),
		'terms'        => array( __( 'Terms of use', 'yalla' ), 'terms', 'page-templates/legal.php', $legal( array( __( 'Your account', 'yalla' ), __( 'Courses and content', 'yalla' ), __( 'Payments', 'yalla' ), __( 'Acceptable use', 'yalla' ), __( 'Changes to these terms', 'yalla' ) ) ) ),
		'refunds'      => array( __( 'Refund policy', 'yalla' ), 'refunds', 'page-templates/legal.php', $legal( array( __( 'When you can ask for a refund', 'yalla' ), __( 'How to ask', 'yalla' ), __( 'What happens to your access', 'yalla' ) ) ) ),
	);
}

/** Admin screen under Appearance. */
function yalla_theme_starter_menu() {
	add_theme_page( __( 'Yalla starter pages', 'yalla' ), __( 'Yalla starter pages', 'yalla' ), 'edit_theme_options', 'yalla-starter', 'yalla_theme_starter_screen' );
}
add_action( 'admin_menu', 'yalla_theme_starter_menu' );

/** A notice after the theme is activated, until the pages exist. */
function yalla_theme_starter_notice() {
	if ( ! current_user_can( 'edit_theme_options' ) || get_option( YALLA_THEME_STARTER_OPTION ) ) {
		return;
	}
	// The templates welcome notice offers the same pages; one notice at a time.
	if ( function_exists( 'yalla_theme_tpl_welcome_due' ) && yalla_theme_tpl_welcome_due() ) {
		return;
	}
	$screen = get_current_screen();
	if ( $screen && in_array( $screen->id, array( 'appearance_page_yalla-starter', 'appearance_page_yalla-templates' ), true ) ) {
		return;
	}
	echo '<div class="notice notice-info"><p>' . esc_html__( 'Yalla theme: create the starter pages and menus in one click.', 'yalla' ) . ' <a class="button button-primary" href="' . esc_url( admin_url( 'themes.php?page=yalla-starter' ) ) . '">' . esc_html__( 'Set up pages', 'yalla' ) . '</a></p></div>';
}
add_action( 'admin_notices', 'yalla_theme_starter_notice' );

/**
 * The id of a page the importer made, or an existing page with the same slug or template.
 *
 * @param string $key  Page key.
 * @param array  $page Page definition.
 * @return int
 */
function yalla_theme_starter_find( $key, array $page ) {
	$made = (array) get_option( YALLA_THEME_STARTER_OPTION, array() );
	if ( ! empty( $made[ $key ] ) && 'trash' !== get_post_status( (int) $made[ $key ] ) && get_post( (int) $made[ $key ] ) ) {
		return (int) $made[ $key ];
	}
	// The site's privacy page, once it is published (WordPress makes it as a draft).
	$privacy = 'privacy' === $key ? (int) get_option( 'wp_page_for_privacy_policy' ) : 0;
	if ( $privacy && 'publish' === get_post_status( $privacy ) ) {
		return $privacy;
	}
	// Only published pages count: a draft would leave the menus pointing at a page visitors can't open.
	$by_slug = get_page_by_path( $page[1] );
	if ( $by_slug && 'publish' === $by_slug->post_status ) {
		return (int) $by_slug->ID;
	}
	if ( '' !== $page[2] && 'page-templates/legal.php' !== $page[2] && function_exists( 'yalla_theme_template_page' ) ) {
		return (int) yalla_theme_template_page( $page[2] );
	}
	return 0;
}

/**
 * Are new starter pages made as Elementor pages? Yes while Elementor runs,
 * unless a filter (a starter template imported without Elementor) says no.
 *
 * @return bool
 */
function yalla_theme_starter_elementor() {
	$on = yalla_theme_elementor_active();
	/**
	 * Build new Home, About, Contact and Questions pages with Elementor.
	 *
	 * @param bool $on Elementor is active.
	 */
	return $on && (bool) apply_filters( 'yalla_theme_starter_elementor', $on );
}

/** Creates what's missing: pages, home page settings and menus. */
function yalla_theme_starter_run() {
	$made = (array) get_option( YALLA_THEME_STARTER_OPTION, array() );
	$ids  = array();
	$new  = 0;
	foreach ( yalla_theme_starter_pages() as $key => $page ) {
		$id = yalla_theme_starter_find( $key, $page );
		if ( ! $id ) {
			// WordPress keeps its own draft privacy page on "privacy-policy": take a clean address instead of "privacy-policy-2".
			$slug = 'privacy' === $key && get_page_by_path( $page[1] ) && ! get_page_by_path( 'privacy' ) ? 'privacy' : $page[1];
			$id   = (int) wp_insert_post(
				array(
					'post_type'    => 'page',
					'post_status'  => 'publish',
					'post_title'   => $page[0],
					'post_name'    => $slug,
					'post_content' => $page[3],
				)
			);
			if ( $id && '' !== $page[2] ) {
				update_post_meta( $id, '_wp_page_template', $page[2] );
			}
			if ( $id && yalla_theme_starter_elementor() ) {
				yalla_theme_elementor_build( $id, $key );
			}
			++$new;
		}
		$ids[ $key ]  = $id;
		$made[ $key ] = $id;
	}
	update_option( YALLA_THEME_STARTER_OPTION, $made, false );

	// Home page and journal.
	if ( 'page' !== get_option( 'show_on_front' ) || ! get_option( 'page_on_front' ) ) {
		update_option( 'show_on_front', 'page' );
		update_option( 'page_on_front', $ids['home'] );
		update_option( 'page_for_posts', $ids['journal'] );
	}
	if ( 'publish' !== get_post_status( (int) get_option( 'wp_page_for_privacy_policy' ) ) ) {
		update_option( 'wp_page_for_privacy_policy', $ids['privacy'] );
	}

	// Menus, only where a location has none yet.
	$courses = get_post_type_archive_link( 'yl_course' );
	$paths   = post_type_exists( 'yalla_path' ) ? get_post_type_archive_link( 'yalla_path' ) : '';
	$shop    = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : '';
	$dash    = class_exists( '\YallaLMS\Courses\Dashboard' ) ? \YallaLMS\Courses\Dashboard::url() : '';
	$titles  = wp_list_pluck( yalla_theme_starter_pages(), 0 );
	$page    = function ( $key ) use ( $ids, $titles ) {
		return array( 'page', $ids[ $key ], $titles[ $key ] );
	};
	$link    = function ( $title, $url ) {
		return array( 'link', $url, $title );
	};
	// Archives and pages are menu items of their own type, not fixed addresses,
	// so the links follow a later switch between Plain and Post name links.
	$archive   = function ( $title, $type ) {
		return array( 'archive', $type, $title );
	};
	$shop_id   = function_exists( 'wc_get_page_id' ) ? (int) wc_get_page_id( 'shop' ) : 0;
	$dash_id   = class_exists( '\YallaLMS\Courses\Dashboard' ) ? (int) get_option( 'yalla_lms_dashboard_page_id' ) : 0;
	$to_shop   = function ( $title ) use ( $shop_id, $shop, $link ) {
		return $shop_id > 0 && 'publish' === get_post_status( $shop_id ) ? array( 'page', $shop_id, $title ) : $link( $title, $shop );
	};
	$to_dash   = function ( $title ) use ( $dash_id, $dash, $link ) {
		return $dash_id > 0 && 'publish' === get_post_status( $dash_id ) ? array( 'page', $dash_id, $title ) : $link( $title, $dash );
	};
	$menus     = array(
		'primary' => array(
			__( 'Main menu', 'yalla' ),
			array_filter(
				array(
					$courses ? $archive( __( 'Courses', 'yalla' ), 'yl_course' ) : null,
					$paths ? $archive( __( 'Paths', 'yalla' ), 'yalla_path' ) : null,
					$page( 'free-lessons' ),
					$page( 'instructors' ),
					$shop ? $to_shop( __( 'Shop', 'yalla' ) ) : null,
					$page( 'journal' ),
					$page( 'contact' ),
				)
			),
		),
		'footer'  => array(
			__( 'Footer', 'yalla' ),
			array(
				array( 'column', __( 'Learn', 'yalla' ), array_filter( array( $courses ? $archive( __( 'All courses', 'yalla' ), 'yl_course' ) : null, $paths ? $archive( __( 'Learning paths', 'yalla' ), 'yalla_path' ) : null, $page( 'free-lessons' ), $page( 'instructors' ) ) ) ),
				array( 'column', __( 'Academy', 'yalla' ), array_filter( array( $page( 'about' ), $page( 'journal' ), $shop ? $to_shop( __( 'Shop', 'yalla' ) ) : null ) ) ),
				array( 'column', __( 'Support', 'yalla' ), array_filter( array( $dash ? $to_dash( __( 'Student dashboard', 'yalla' ) ) : null, $page( 'faq' ), $page( 'contact' ), $page( 'refunds' ) ) ) ),
			),
		),
		'legal'   => array( __( 'Legal', 'yalla' ), array( $page( 'privacy' ), $page( 'terms' ), $page( 'refunds' ) ) ),
	);
	$locations = (array) get_theme_mod( 'nav_menu_locations', array() );
	$add       = function ( $menu_id, $item, $parent_id = 0 ) {
		if ( 'page' === $item[0] ) {
			$args = array(
				'menu-item-object-id' => (int) $item[1],
				'menu-item-object'    => 'page',
				'menu-item-type'      => 'post_type',
				'menu-item-status'    => 'publish',
				'menu-item-parent-id' => $parent_id,
			);
			// A page made earlier (by Yalla LMS or WooCommerce) keeps its own title: the menu shows the label in the menu's language.
			if ( get_the_title( (int) $item[1] ) !== $item[2] ) {
				$args['menu-item-title'] = $item[2];
			}
			return wp_update_nav_menu_item( $menu_id, 0, $args );
		}
		if ( 'archive' === $item[0] ) {
			return wp_update_nav_menu_item(
				$menu_id,
				0,
				array(
					'menu-item-title'     => $item[2],
					'menu-item-object'    => $item[1],
					'menu-item-type'      => 'post_type_archive',
					'menu-item-status'    => 'publish',
					'menu-item-parent-id' => $parent_id,
				)
			);
		}
		return wp_update_nav_menu_item(
			$menu_id,
			0,
			array(
				'menu-item-title'     => $item[2],
				'menu-item-url'       => $item[1],
				'menu-item-type'      => 'custom',
				'menu-item-status'    => 'publish',
				'menu-item-parent-id' => $parent_id,
			)
		);
	};
	foreach ( $menus as $loc => $def ) {
		if ( ! empty( $locations[ $loc ] ) && wp_get_nav_menu_object( $locations[ $loc ] ) ) {
			continue;
		}
		$name = $def[0];
		$obj  = wp_get_nav_menu_object( $name );
		$mid  = $obj ? (int) $obj->term_id : (int) wp_create_nav_menu( $name );
		if ( ! $mid || is_wp_error( $mid ) ) {
			continue;
		}
		if ( ! $obj ) {
			foreach ( $def[1] as $item ) {
				if ( 'column' === $item[0] ) {
					$col = $add( $mid, array( 'link', '#', $item[1] ) );
					foreach ( $item[2] as $child ) {
						$add( $mid, $child, is_wp_error( $col ) ? 0 : (int) $col );
					}
				} else {
					$add( $mid, $item );
				}
			}
		}
		$locations[ $loc ] = $mid;
	}
	set_theme_mod( 'nav_menu_locations', $locations );
	return $new;
}

/** Handles the button. */
function yalla_theme_starter_post() {
	if ( ! current_user_can( 'edit_theme_options' ) ) {
		wp_die( esc_html__( 'You can’t change the site’s pages.', 'yalla' ), 403 );
	}
	check_admin_referer( 'yalla_theme_starter' );
	$new = yalla_theme_starter_run();
	yalla_theme_fill_after_starter();
	wp_safe_redirect( add_query_arg( 'created', (int) $new, admin_url( 'themes.php?page=yalla-starter' ) ) );
	exit;
}
add_action( 'admin_post_yalla_theme_starter', 'yalla_theme_starter_post' );

/** Converts one existing starter page to an Elementor page (its button). */
function yalla_theme_starter_convert_post() {
	if ( ! current_user_can( 'edit_theme_options' ) ) {
		wp_die( esc_html__( 'You can’t change the site’s pages.', 'yalla' ), 403 );
	}
	check_admin_referer( 'yalla_theme_starter_convert' );
	$key   = isset( $_POST['page'] ) ? sanitize_key( wp_unslash( $_POST['page'] ) ) : '';
	$pages = yalla_theme_starter_pages();
	$done  = 0;
	if ( isset( $pages[ $key ] ) ) {
		$id = yalla_theme_starter_find( $key, $pages[ $key ] );
		if ( $id && current_user_can( 'edit_post', $id ) && ! yalla_theme_is_elementor_page( $id ) ) {
			$done = yalla_theme_elementor_build( $id, $key, true ) ? $id : 0;
		}
	}
	wp_safe_redirect( add_query_arg( 'converted', (int) $done, admin_url( 'themes.php?page=yalla-starter' ) ) );
	exit;
}
add_action( 'admin_post_yalla_theme_starter_convert', 'yalla_theme_starter_convert_post' );

/** Adds the Yalla sections to the Elementor library, or removes them. */
function yalla_theme_starter_library_post() {
	if ( ! current_user_can( 'edit_theme_options' ) ) {
		wp_die( esc_html__( 'You can’t change the site’s pages.', 'yalla' ), 403 );
	}
	check_admin_referer( 'yalla_theme_starter_library' );
	$remove = isset( $_POST['op'] ) && 'remove' === sanitize_key( wp_unslash( $_POST['op'] ) );
	$n      = $remove ? yalla_theme_elementor_library_remove() : yalla_theme_elementor_library_add();
	wp_safe_redirect( add_query_arg( $remove ? 'library_removed' : 'library_added', (int) $n, admin_url( 'themes.php?page=yalla-starter' ) ) );
	exit;
}
add_action( 'admin_post_yalla_theme_starter_library', 'yalla_theme_starter_library_post' );

/** The screen: what exists, the button, and where to edit each page. */
function yalla_theme_starter_screen() {
	$pages     = yalla_theme_starter_pages();
	$where     = array(
		'home'         => __( 'Appearance › Customize › Yalla theme › Front page sections: show, hide, order and write each section.', 'yalla' ),
		'journal'      => __( 'Your posts appear here. Write them in Posts › Add New.', 'yalla' ),
		'about'        => __( 'Edit the page: the story, values and call to action are blocks you can change.', 'yalla' ),
		'contact'      => __( 'Phone, WhatsApp, email, address, map and hours: Appearance › Customize › Yalla theme › Contact details.', 'yalla' ),
		'faq'          => __( 'Edit the page: each Heading (H2) is a topic, each Details block is a question.', 'yalla' ),
		'instructors'  => __( 'Filled in by itself from your instructors in Yalla LMS. Photo and bio: Users › Profile.', 'yalla' ),
		'free-lessons' => __( 'Filled in by itself: lessons marked as free preview in the course builder.', 'yalla' ),
		'privacy'      => __( 'Edit the page and write your own text. Each Heading (H2) becomes a link in “On this page”.', 'yalla' ),
		'terms'        => __( 'Edit the page and write your own text.', 'yalla' ),
		'refunds'      => __( 'Edit the page and write your own text.', 'yalla' ),
	);
	$elementor = yalla_theme_elementor_active();
	$el_where  = array(
		'home'    => __( 'Drag, drop and edit every section of the front page.', 'yalla' ),
		'about'   => __( 'Change the texts, images and sections of the page.', 'yalla' ),
		'contact' => __( 'Change the texts and the form. Contact details come from the Customizer unless you type them in the widget.', 'yalla' ),
		'faq'     => __( 'Add, change and remove questions in the Questions widget. Questions with the same topic share a tab.', 'yalla' ),
	);
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- display only, after the nonce-checked redirects.
	$created   = isset( $_GET['created'] ) ? absint( $_GET['created'] ) : null;
	$converted = isset( $_GET['converted'] ) ? absint( $_GET['converted'] ) : null;
	$lib_add   = isset( $_GET['library_added'] ) ? absint( $_GET['library_added'] ) : null;
	$lib_del   = isset( $_GET['library_removed'] ) ? absint( $_GET['library_removed'] ) : null;
	// phpcs:enable WordPress.Security.NonceVerification.Recommended
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Yalla starter pages', 'yalla' ); ?></h1>
		<p><?php esc_html_e( 'Creates the pages the theme uses, with starter text, plus the main, footer and legal menus, and sets Home as the front page. Pages you already have are kept as they are.', 'yalla' ); ?></p>
		<?php if ( null !== $created ) : ?>
			<div class="notice notice-success"><p><?php echo esc_html( sprintf( /* translators: %d: pages */ _n( '%d page created. Menus and the home page are set.', '%d pages created. Menus and the home page are set.', $created, 'yalla' ), $created ) ); ?></p></div>
		<?php endif; ?>
		<?php if ( null !== $converted ) : ?>
			<div class="notice <?php echo $converted ? 'notice-success' : 'notice-error'; ?>"><p>
			<?php
			if ( $converted ) {
				echo esc_html__( 'The page is now an Elementor page. Its own text was kept.', 'yalla' ) . ' <a href="' . esc_url( admin_url( 'post.php?post=' . $converted . '&action=elementor' ) ) . '">' . esc_html__( 'Edit with Elementor', 'yalla' ) . '</a>';
			} else {
				esc_html_e( 'The page could not be converted.', 'yalla' );
			}
			?>
			</p></div>
		<?php endif; ?>
		<?php if ( null !== $lib_add || null !== $lib_del ) : ?>
			<div class="notice notice-success"><p>
			<?php
			if ( null !== $lib_add ) {
				/* translators: %d: templates */
				echo esc_html( sprintf( _n( '%d Yalla section added to the Elementor library.', '%d Yalla sections added to the Elementor library.', $lib_add, 'yalla' ), $lib_add ) );
			} else {
				/* translators: %d: templates */
				echo esc_html( sprintf( _n( '%d Yalla section removed from the Elementor library.', '%d Yalla sections removed from the Elementor library.', $lib_del, 'yalla' ), $lib_del ) );
			}
			?>
			</p></div>
		<?php endif; ?>
		<?php if ( $elementor ) : ?>
			<p><?php esc_html_e( 'Elementor is active: new Home, About, Contact and Questions pages are made as Elementor pages built from the Yalla widgets. Pages that already exist stay as they are until you convert them.', 'yalla' ); ?></p>
		<?php endif; ?>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="yalla_theme_starter">
			<?php wp_nonce_field( 'yalla_theme_starter' ); ?>
			<?php submit_button( __( 'Create pages and menus', 'yalla' ) ); ?>
		</form>
		<p><a class="button" href="<?php echo esc_url( admin_url( 'themes.php?page=yalla-templates' ) ); ?>"><?php esc_html_e( 'Browse Yalla Templates', 'yalla' ); ?></a> <?php esc_html_e( 'Complete designs with sample courses and pages for different kinds of academies.', 'yalla' ); ?></p>
		<?php if ( class_exists( '\YallaLMS\Demo\Demo' ) && current_user_can( 'manage_options' ) ) : ?>
			<p><a href="<?php echo esc_url( admin_url( 'admin.php?page=yalla&view=demo' ) ); ?>"><?php esc_html_e( 'Import demo courses too', 'yalla' ); ?></a> · <?php esc_html_e( 'Yalla LMS can add sample courses, exams, instructors, a learning path and journal posts along with these pages, and remove them all again before you go live.', 'yalla' ); ?></p>
		<?php endif; ?>
		<table class="widefat striped" style="max-width:1100px">
			<thead><tr><th><?php esc_html_e( 'Page', 'yalla' ); ?></th><th><?php esc_html_e( 'Status', 'yalla' ); ?></th><th><?php esc_html_e( 'How to change it', 'yalla' ); ?></th></tr></thead>
			<tbody>
			<?php
			foreach ( $pages as $key => $page ) :
				$id = yalla_theme_starter_find( $key, $page );
				?>
				<tr>
					<td><strong><?php echo esc_html( $page[0] ); ?></strong></td>
					<td>
						<?php if ( $id ) : ?>
							<a href="<?php echo esc_url( get_permalink( $id ) ); ?>"><?php esc_html_e( 'View', 'yalla' ); ?></a> · <a href="<?php echo esc_url( (string) get_edit_post_link( $id ) ); ?>"><?php esc_html_e( 'Edit', 'yalla' ); ?></a>
						<?php else : ?>
							<?php esc_html_e( 'Not created yet', 'yalla' ); ?>
						<?php endif; ?>
					</td>
					<td>
						<?php if ( $id && yalla_theme_is_elementor_page( $id ) ) : ?>
							<a class="button button-primary" href="<?php echo esc_url( admin_url( 'post.php?post=' . $id . '&action=elementor' ) ); ?>"><?php esc_html_e( 'Edit with Elementor', 'yalla' ); ?></a>
							<?php echo esc_html( isset( $el_where[ $key ] ) ? $el_where[ $key ] : '' ); ?>
						<?php else : ?>
							<?php echo esc_html( $where[ $key ] ); ?>
							<?php if ( $id && $elementor && isset( $el_where[ $key ] ) && current_user_can( 'edit_post', $id ) ) : ?>
							<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="margin-top:6px">
								<input type="hidden" name="action" value="yalla_theme_starter_convert">
								<input type="hidden" name="page" value="<?php echo esc_attr( $key ); ?>">
								<?php wp_nonce_field( 'yalla_theme_starter_convert' ); ?>
								<button type="submit" class="button"><?php esc_html_e( 'Convert to Elementor', 'yalla' ); ?></button>
								<span class="description"><?php esc_html_e( 'Rebuilds the page with the Yalla widgets and keeps its text. Undo with “Back to WordPress Editor” in Elementor.', 'yalla' ); ?></span>
							</form>
							<?php endif; ?>
						<?php endif; ?>
					</td>
				</tr>
			<?php endforeach; ?>
			</tbody>
		</table>
		<?php if ( $elementor ) : ?>
			<?php $lib = yalla_theme_elementor_library_count(); ?>
			<h2><?php esc_html_e( 'Yalla sections in Elementor', 'yalla' ); ?></h2>
			<p><?php esc_html_e( 'Every Yalla section as a saved template, so you can insert it into any page from Elementor’s library (My Templates).', 'yalla' ); ?></p>
			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
				<input type="hidden" name="action" value="yalla_theme_starter_library">
				<?php wp_nonce_field( 'yalla_theme_starter_library' ); ?>
				<?php if ( $lib ) : ?>
					<p><?php echo esc_html( sprintf( /* translators: %d: templates */ _n( '%d Yalla section is in the library.', '%d Yalla sections are in the library.', $lib, 'yalla' ), $lib ) ); ?></p>
					<button type="submit" name="op" value="add" class="button"><?php esc_html_e( 'Add missing sections', 'yalla' ); ?></button>
					<button type="submit" name="op" value="remove" class="button"><?php esc_html_e( 'Remove Yalla sections from the library', 'yalla' ); ?></button>
				<?php else : ?>
					<button type="submit" name="op" value="add" class="button button-secondary"><?php esc_html_e( 'Add Yalla sections to the Elementor library', 'yalla' ); ?></button>
				<?php endif; ?>
			</form>
		<?php endif; ?>
		<p><?php esc_html_e( 'Menus: Appearance › Menus. Colours, fonts and the Academy or Noir style: Appearance › Customize › Yalla theme. Courses, exams and students are in Yalla Admin.', 'yalla' ); ?></p>
	</div>
	<?php
}
