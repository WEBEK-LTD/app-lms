<?php
/**
 * Yalla Academy pages: lookup, creation and rebuild, site options and menus.
 * The page list is yacp_pages() in registry.php; the texts are in content.php.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Is a requirement met?
 *
 * @param string $req woo|lms|''.
 * @return bool
 */
function yacp_requirement_met( $req ) {
	if ( 'woo' === $req ) {
		return class_exists( 'WooCommerce' );
	}
	if ( 'lms' === $req ) {
		return function_exists( 'yalla_theme_lms' ) && yalla_theme_lms();
	}
	return true;
}

/**
 * Is Elementor loaded and able to build pages?
 *
 * @return bool
 */
function yacp_elementor_on() {
	return did_action( 'elementor/loaded' ) && class_exists( '\Elementor\Plugin' );
}

/**
 * The option that stores a page's ID (WordPress, WooCommerce or Yalla LMS), if any.
 *
 * @param string $key Page key.
 * @return int
 */
function yacp_option_page_id( $key ) {
	$def = yacp_pages()[ $key ] ?? array();
	switch ( $key ) {
		case 'home':
			return 'page' === get_option( 'show_on_front' ) ? (int) get_option( 'page_on_front' ) : 0;
		case 'journal':
			return (int) get_option( 'page_for_posts' );
		case 'privacy':
			return (int) get_option( 'wp_page_for_privacy_policy' );
		case 'dashboard':
			return class_exists( '\YallaLMS\Courses\Dashboard' ) ? (int) \YallaLMS\Courses\Dashboard::page_id() : 0;
	}
	if ( ! empty( $def['woo'] ) && class_exists( 'WooCommerce' ) ) {
		return (int) get_option( 'woocommerce_' . $def['woo'] . '_page_id' );
	}
	return 0;
}

/**
 * Find the existing page for a key (our record, then the site option, then the slug).
 *
 * @param string $key Page key.
 * @return WP_Post|null
 */
function yacp_find( $key ) {
	$def = yacp_pages()[ $key ] ?? null;
	if ( ! $def ) {
		return null;
	}
	$ok  = function ( $id ) {
		$p = $id ? get_post( $id ) : null;
		return ( $p && 'page' === $p->post_type && 'trash' !== $p->post_status ) ? $p : null;
	};
	$map = get_option( 'yac_setup_map', array() );
	$p   = $ok( (int) ( $map[ $key ] ?? 0 ) );
	if ( ! $p ) {
		$p = $ok( yacp_option_page_id( $key ) );
	}
	if ( ! $p ) {
		$p = get_page_by_path( $def['slug'] );
		$p = $p ? $ok( $p->ID ) : null;
	}
	return $p;
}

/**
 * Public URL of a page (the real permalink when it exists, else its planned address).
 *
 * @param string $key Page key.
 * @return string
 */
function yacp_page_url( $key ) {
	$p = yacp_find( $key );
	if ( $p && 'publish' === $p->post_status ) {
		return get_permalink( $p );
	}
	$def = yacp_pages()[ $key ] ?? array( 'slug' => '' );
	return home_url( '/' . $def['slug'] . '/' );
}

/**
 * Is this page WordPress's untouched sample privacy page (a draft we may fill in)?
 *
 * @param WP_Post $p Page.
 * @return bool
 */
function yacp_is_wp_privacy_draft( $p ) {
	return $p && 'draft' === $p->post_status && (int) get_option( 'wp_page_for_privacy_policy' ) === (int) $p->ID && false !== strpos( $p->post_content, 'privacy-policy-tutorial' );
}

/**
 * Status of a page for the admin list.
 *
 * @param string $key Page key.
 * @return array{state:string,label:string,kind:string,post:?WP_Post,builder:string}
 */
function yacp_status( $key ) {
	$def = yacp_pages()[ $key ];
	$p   = yacp_find( $key );
	$out = array(
		'post'    => $p,
		'builder' => '',
	);
	if ( ! empty( $def['requires'] ) && ! yacp_requirement_met( $def['requires'] ) && ! $p ) {
		return $out + array(
			'state' => 'skip',
			'label' => 'woo' === $def['requires'] ? __( 'Needs WooCommerce', 'yalla' ) : __( 'Needs Yalla LMS', 'yalla' ),
			'kind'  => 'mute',
		);
	}
	if ( ! $p ) {
		return $out + array(
			'state' => 'missing',
			'label' => __( 'Missing', 'yalla' ),
			'kind'  => 'err',
		);
	}
	if ( 'builder' === get_post_meta( $p->ID, '_elementor_edit_mode', true ) ) {
		$out['builder'] = 'Elementor';
	} elseif ( has_blocks( $p->post_content ) ) {
		$out['builder'] = __( 'Blocks', 'yalla' );
	} else {
		$out['builder'] = __( 'Classic', 'yalla' );
	}
	if ( yacp_is_wp_privacy_draft( $p ) ) {
		return $out + array(
			'state' => 'wpdraft',
			'label' => __( 'WordPress sample draft', 'yalla' ),
			'kind'  => 'warn',
		);
	}
	if ( 'publish' !== $p->post_status ) {
		return $out + array(
			'state' => 'draft',
			/* translators: %s: post status. */
			'label' => sprintf( __( 'Exists (%s)', 'yalla' ), $p->post_status ),
			'kind'  => 'warn',
		);
	}
	if ( 'Elementor' === $out['builder'] ) {
		return $out + array(
			'state' => 'exists',
			'label' => __( 'Built with Elementor', 'yalla' ),
			'kind'  => 'ok',
		);
	}
	return $out + array(
		'state' => 'exists',
		'label' => __( 'Exists', 'yalla' ),
		'kind'  => 'ok',
	);
}

/**
 * Content for a page: [ post_content, elementor data|null ].
 *
 * @param string $key Page key.
 * @return array
 */
function yacp_build_content( $key ) {
	$def = yacp_pages()[ $key ];
	if ( 'designed' === $def['layout'] ) {
		$fn       = 'yacp_content_' . $key;
		$sections = function_exists( $fn ) ? call_user_func( $fn ) : array();
		$blocks   = yacp_sections_to_blocks( $sections );
		/* Filter lets a site keep designed pages in blocks even with Elementor active. */
		$el = apply_filters( 'yalla_ac_setup_use_elementor', yacp_elementor_on(), $key ) ? yacp_sections_to_elementor( $sections ) : null;
		return array( $blocks, $el );
	}
	if ( 'policy' === $def['layout'] ) {
		return array( yacp_prose_to_blocks( yacp_policy_doc( $key ) ), null );
	}
	if ( 'woo' === $def['layout'] || 'simple' === $def['layout'] ) {
		return array( yacp_simple_content( $key ), null );
	}
	return array( '', null );
}

/**
 * Create a page, or rebuild an existing one.
 *
 * @param string $key     Page key.
 * @param bool   $rebuild Replace the content of the existing page.
 * @return array{ok:bool,msg:string}
 */
function yacp_create( $key, $rebuild = false ) {
	$defs = yacp_pages();
	if ( ! isset( $defs[ $key ] ) ) {
		return array(
			'ok'  => false,
			'msg' => __( 'Unknown page.', 'yalla' ),
		);
	}
	$def = $defs[ $key ];
	if ( ! empty( $def['requires'] ) && ! yacp_requirement_met( $def['requires'] ) ) {
		return array(
			'ok'  => false,
			/* translators: %s: page title. */
			'msg' => sprintf( __( '%s skipped: the plugin it needs is not active.', 'yalla' ), $def['title'] ),
		);
	}
	$existing = yacp_find( $key );
	$fill     = $existing && yacp_is_wp_privacy_draft( $existing );
	if ( $existing && ! $rebuild && ! $fill ) {
		yacp_link_options( $key, $existing->ID );
		return array(
			'ok'  => true,
			/* translators: %s: page title. */
			'msg' => sprintf( __( '%s already exists — left unchanged.', 'yalla' ), $def['title'] ),
		);
	}

	if ( 'designed' === $def['layout'] && function_exists( 'yacp_media_import' ) ) {
		/* The academy photos go into the Media Library first, so the page can use them. */
		yacp_media_import();
	}
	list( $content, $el ) = yacp_build_content( $key );
	$postarr              = array(
		'post_type'      => 'page',
		'post_status'    => 'publish',
		'post_title'     => $def['title'],
		'post_content'   => wp_slash( $content ),
		'post_excerpt'   => wp_slash( 'policy' === $def['layout'] ? yacp_policy_excerpt( $key ) : ( $def['excerpt'] ?? '' ) ),
		'comment_status' => 'closed',
		'ping_status'    => 'closed',
	);
	if ( $existing ) {
		$postarr['ID'] = $existing->ID;
		if ( ! $fill ) {
			/* Keep the title and address the client may have changed. */
			unset( $postarr['post_title'] );
		}
		$id = wp_update_post( $postarr, true );
	} else {
		$postarr['post_name'] = $def['slug'];
		$id                   = wp_insert_post( $postarr, true );
	}
	if ( is_wp_error( $id ) || ! $id ) {
		return array(
			'ok'  => false,
			/* translators: 1: page title, 2: error. */
			'msg' => sprintf( __( '%1$s could not be saved: %2$s', 'yalla' ), $def['title'], is_wp_error( $id ) ? $id->get_error_message() : '?' ),
		);
	}

	update_post_meta( $id, '_yac_setup_key', $key );
	update_post_meta( $id, '_yac_setup_layout', $def['layout'] );
	update_post_meta( $id, '_yac_setup_built', time() );
	if ( ! empty( $def['seo'] ) ) {
		$seo = array_combine( array( '_yac_seo_title', '_yac_meta_desc', '_yac_focus_kw', '_yac_secondary_kw' ), $def['seo'] );
		foreach ( $seo as $mk => $mv ) {
			if ( '' !== $mv && ( $rebuild || ! $existing || $fill || ! get_post_meta( $id, $mk, true ) ) ) {
				update_post_meta( $id, $mk, $mv );
			}
		}
	}

	$builder = __( 'blocks', 'yalla' );
	if ( null !== $el ) {
		update_post_meta( $id, '_elementor_edit_mode', 'builder' );
		update_post_meta( $id, '_elementor_template_type', 'wp-page' );
		update_post_meta( $id, '_elementor_version', defined( 'ELEMENTOR_VERSION' ) ? ELEMENTOR_VERSION : '' );
		update_post_meta( $id, '_wp_page_template', 'elementor_header_footer' );
		update_post_meta( $id, '_elementor_data', wp_slash( wp_json_encode( $el ) ) );
		update_post_meta( $id, '_elementor_page_settings', array( 'hide_title' => 'yes' ) );
		delete_post_meta( $id, '_elementor_css' );
		delete_post_meta( $id, '_elementor_element_cache' );
		delete_post_meta( $id, '_elementor_page_assets' );
		$builder = yacp_el_containers() ? __( 'Elementor (containers)', 'yalla' ) : __( 'Elementor (sections)', 'yalla' );
	} elseif ( $existing ) {
		/* Rebuilt without Elementor: drop stale Elementor data so the blocks show. */
		foreach ( array( '_elementor_edit_mode', '_elementor_data', '_elementor_css', '_elementor_element_cache', '_elementor_page_assets' ) as $mk ) {
			delete_post_meta( $id, $mk );
		}
		if ( 'elementor_header_footer' === get_post_meta( $id, '_wp_page_template', true ) ) {
			update_post_meta( $id, '_wp_page_template', 'default' );
		}
	}

	$map         = get_option( 'yac_setup_map', array() );
	$map         = is_array( $map ) ? $map : array();
	$map[ $key ] = (int) $id;
	update_option( 'yac_setup_map', $map, false );
	yacp_link_options( $key, $id, true );

	return array(
		'ok'  => true,
		/* translators: 1: page title, 2: created|rebuilt, 3: builder. */
		'msg' => sprintf( __( '%1$s %2$s (%3$s).', 'yalla' ), $def['title'], ( $existing && ! $fill ) ? __( 'rebuilt', 'yalla' ) : __( 'created', 'yalla' ), $builder ),
	);
}

/**
 * Point WordPress and WooCommerce options at a page (only fills empty options unless $force).
 *
 * @param string $key   Page key.
 * @param int    $id    Page ID.
 * @param bool   $force Replace a set option (used when we just created / rebuilt the page).
 */
function yacp_link_options( $key, $id, $force = false ) {
	$def     = yacp_pages()[ $key ];
	$current = yacp_option_page_id( $key );
	$free    = ! $current || ! get_post( $current ) || 'trash' === get_post_status( $current );
	if ( ! $free && ! $force ) {
		return;
	}
	switch ( $key ) {
		case 'home':
			update_option( 'show_on_front', 'page' );
			update_option( 'page_on_front', (int) $id );
			break;
		case 'journal':
			update_option( 'page_for_posts', (int) $id );
			break;
		case 'privacy':
			update_option( 'wp_page_for_privacy_policy', (int) $id );
			break;
		case 'terms':
		case 'refund':
			if ( class_exists( 'WooCommerce' ) ) {
				$opt = 'terms' === $key ? 'woocommerce_terms_page_id' : 'woocommerce_refund_returns_page_id';
				$cur = (int) get_option( $opt );
				if ( ! $cur || 'publish' !== get_post_status( $cur ) ) {
					update_option( $opt, (int) $id );
				}
			}
			break;
	}
	if ( ! empty( $def['woo'] ) && class_exists( 'WooCommerce' ) ) {
		update_option( 'woocommerce_' . $def['woo'] . '_page_id', (int) $id );
	}
}

/*
---------------------------------------------------------------------------
 * Menus.
 * -------------------------------------------------------------------------
 */

/**
 * Menu definitions: location => [ name, items: [ label, page key | 'courses' ] ].
 *
 * @return array
 */
function yacp_menus() {
	return array(
		'primary'        => array(
			'name'  => 'Yalla Academy · ' . yacp_t( 'Header', 'الهيدر' ),
			'items' => array( array( yacp_t( 'Home', 'الرئيسية' ), 'home' ), array( 'Studio', 'studio' ), array( yacp_t( 'Publishing', 'النشر' ), 'publish' ), array( yacp_t( 'Courses', 'الكورسات' ), 'courses' ), array( yacp_t( 'Store', 'المتجر' ), 'shop' ), array( yacp_t( 'Journal', 'المدونة' ), 'journal' ), array( yacp_t( 'Contact', 'تواصل معنا' ), 'contact' ) ),
		),
		'footer_program' => array(
			'name'  => 'Yalla Academy · ' . yacp_t( 'Footer: learn', 'الفوتر: تعلّم' ),
			'items' => array( array( 'Studio', 'studio' ), array( yacp_t( 'Publishing', 'النشر' ), 'publish' ), array( yacp_t( 'All courses', 'كل الكورسات' ), 'courses' ), array( yacp_t( 'Practice exams', 'امتحانات تدريبية' ), 'practice' ) ),
		),
		'footer_academy' => array(
			'name'  => 'Yalla Academy · ' . yacp_t( 'Footer: academy', 'الفوتر: الأكاديمية' ),
			'items' => array( array( yacp_t( 'About', 'من نحن' ), 'about' ), array( yacp_t( 'Journal', 'المدونة' ), 'journal' ), array( yacp_t( 'Contact', 'تواصل معنا' ), 'contact' ), array( yacp_t( 'Questions', 'الأسئلة الشائعة' ), 'faq' ) ),
		),
		'footer_support' => array(
			'name'  => 'Yalla Academy · ' . yacp_t( 'Footer: help', 'الفوتر: المساعدة' ),
			'items' => array( array( yacp_t( 'Student dashboard', 'لوحة الطالب' ), 'dashboard' ), array( yacp_t( 'Free lessons', 'دروس مجانية' ), 'free' ), array( yacp_t( 'Refund policy', 'سياسة الاسترداد' ), 'refund' ) ),
		),
		'footer_legal'   => array(
			'name'  => 'Yalla Academy · ' . yacp_t( 'Footer: legal', 'الفوتر: القانوني' ),
			'items' => array( array( yacp_t( 'Privacy', 'الخصوصية' ), 'privacy' ), array( yacp_t( 'Terms', 'الشروط' ), 'terms' ), array( yacp_t( 'Refund', 'الاسترداد' ), 'refund' ), array( yacp_t( 'Cookies', 'ملفات تعريف الارتباط' ), 'cookies' ) ),
		),
	);
}

/**
 * Our menu for a location (stored id, else by name).
 *
 * @param string $loc Location.
 * @return int
 */
function yacp_menu_id( $loc ) {
	$ids = get_option( 'yac_setup_menus', array() );
	$id  = (int) ( $ids[ $loc ] ?? 0 );
	if ( $id && wp_get_nav_menu_object( $id ) ) {
		return $id;
	}
	$obj = wp_get_nav_menu_object( yacp_menus()[ $loc ]['name'] );
	return $obj ? (int) $obj->term_id : 0;
}

/**
 * Create (or refill) our menus and assign them to theme locations.
 *
 * @param bool $refill Empty our menus and add the items again.
 * @param bool $assign_all Assign to every location, even ones that use another menu.
 * @return string[] Messages.
 */
function yacp_setup_menus( $refill = false, $assign_all = false ) {
	$msgs      = array();
	$ids       = get_option( 'yac_setup_menus', array() );
	$ids       = is_array( $ids ) ? $ids : array();
	$locations = get_theme_mod( 'nav_menu_locations', array() );
	$locations = is_array( $locations ) ? $locations : array();
	$courses   = post_type_exists( 'yl_course' ) ? get_post_type_archive_link( 'yl_course' ) : '';

	foreach ( yacp_menus() as $loc => $m ) {
		$menu_id = yacp_menu_id( $loc );
		$created = false;
		if ( ! $menu_id ) {
			$menu_id = wp_create_nav_menu( $m['name'] );
			if ( is_wp_error( $menu_id ) ) {
				$msgs[] = $m['name'] . ': ' . $menu_id->get_error_message();
				continue;
			}
			$created = true;
		}
		$ids[ $loc ] = (int) $menu_id;
		$items       = wp_get_nav_menu_items( $menu_id );
		if ( $refill && $items ) {
			foreach ( $items as $it ) {
				wp_delete_post( $it->ID, true );
			}
			$items = array();
		}
		if ( ! $items ) {
			$pos = 1;
			foreach ( $m['items'] as $row ) {
				list( $label, $target ) = $row;
				$args                   = array(
					'menu-item-title'    => $label,
					'menu-item-status'   => 'publish',
					'menu-item-position' => $pos,
				);
				if ( 'courses' === $target ) {
					if ( ! $courses ) {
						continue;
					}
					$args['menu-item-type']   = 'post_type_archive';
					$args['menu-item-object'] = 'yl_course';
				} else {
					$p = yacp_find( $target );
					if ( ! $p || 'publish' !== $p->post_status ) {
						continue;
					}
					$args['menu-item-type']      = 'post_type';
					$args['menu-item-object']    = 'page';
					$args['menu-item-object-id'] = $p->ID;
				}
				wp_update_nav_menu_item( $menu_id, 0, $args );
				++$pos;
			}
			/* translators: 1: menu name, 2: created|filled. */
			$msgs[] = sprintf( __( 'Menu “%1$s” %2$s.', 'yalla' ), $m['name'], $created ? __( 'created', 'yalla' ) : __( 'filled', 'yalla' ) );
		}
		$cur = (int) ( $locations[ $loc ] ?? 0 );
		if ( ! $cur || ! wp_get_nav_menu_object( $cur ) || $assign_all ) {
			if ( $cur !== (int) $menu_id ) {
				$locations[ $loc ] = (int) $menu_id;
				/* translators: 1: menu, 2: location. */
				$msgs[] = sprintf( __( '“%1$s” assigned to %2$s.', 'yalla' ), $m['name'], $loc );
			}
		}
	}
	update_option( 'yac_setup_menus', $ids, false );
	set_theme_mod( 'nav_menu_locations', $locations );
	return $msgs;
}

/**
 * Fill Customizer links that are still on their placeholder values (never overwrites the client's choices).
 *
 * @return string[] Messages.
 */
function yacp_theme_defaults() {
	$msgs = array();
	$set  = function ( $key, $value, $placeholder = '#' ) use ( &$msgs ) {
		$cur = get_theme_mod( 'yac_' . $key, null );
		if ( null === $cur || $placeholder === $cur ) {
			set_theme_mod( 'yac_' . $key, $value );
			$msgs[] = 'yac_' . $key;
		}
	};
	$set( 'footer_btn2_url', yacp_page_url( 'contact' ), '' );
	$set( 'promo1_url', yacp_page_url( 'studio' ), '' );
	$set( 'promo2_url', yacp_page_url( 'publish' ), '' );
	foreach ( array(
		'practice' => 'practice',
		'results'  => 'results',
		'free'     => 'free',
	) as $slug => $key ) {
		$p = yacp_find( $key );
		if ( $p && ! get_theme_mod( 'yac_dash_' . $slug . '_page' ) ) {
			set_theme_mod( 'yac_dash_' . $slug . '_page', (int) $p->ID );
			$msgs[] = 'yac_dash_' . $slug . '_page';
			if ( null === get_theme_mod( 'yac_dash_' . $slug . '_on', null ) ) {
				set_theme_mod( 'yac_dash_' . $slug . '_on', true );
			}
		}
	}
	return $msgs ? array( sprintf( /* translators: %s: list of settings */ __( 'Customizer settings filled: %s.', 'yalla' ), implode( ', ', $msgs ) ) ) : array();
}

/**
 * Create every missing page, then menus and options. Never touches existing pages.
 *
 * @return string[] Messages.
 */
function yacp_create_missing() {
	$msgs = array();
	foreach ( array_keys( yacp_pages() ) as $key ) {
		$st = yacp_status( $key );
		if ( 'skip' === $st['state'] || 'dashboard' === $key ) {
			continue;
		}
		$r      = yacp_create( $key, false );
		$msgs[] = $r['msg'];
	}
	$msgs = array_merge( $msgs, yacp_setup_menus(), yacp_theme_defaults() );
	flush_rewrite_rules( false );
	return $msgs;
}
