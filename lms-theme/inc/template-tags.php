<?php
/**
 * Template tags: header pieces, headings, breadcrumbs, pagination.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Site logo: the custom logo, or a monogram with the site name.
 *
 * @param string $context header | footer.
 */
function yalla_theme_logo( $context = 'header' ) {
	$name = get_bloginfo( 'name' );
	$tag  = get_bloginfo( 'description' );
	echo '<a class="yl-brand" href="' . esc_url( home_url( '/' ) ) . '" rel="home">';
	if ( has_custom_logo() ) {
		$logo = get_theme_mod( 'custom_logo' );
		echo wp_get_attachment_image(
			$logo,
			'full',
			false,
			array(
				'class'   => 'yl-brand-img',
				'alt'     => $name,
				'loading' => 'eager',
			)
		);
	} else {
		echo '<span class="yl-crest" aria-hidden="true">' . esc_html( mb_strtoupper( mb_substr( $name, 0, 1 ) ) ) . '</span>';
	}
	if ( ! has_custom_logo() || get_theme_mod( 'yalla_logo_text', false ) ) {
		echo '<span class="yl-brand-txt"><b>' . esc_html( $name ) . '</b>';
		if ( $tag && 'academy' === yalla_theme_style() && 'header' === $context ) {
			echo '<span>' . esc_html( $tag ) . '</span>';
		}
		echo '</span>';
	} else {
		echo '<span class="screen-reader-text">' . esc_html( $name ) . '</span>';
	}
	echo '</a>';
}

/**
 * Fallback main menu (no menu assigned yet): courses, paths, journal, pages.
 */
function yalla_theme_menu_fallback() {
	$items = array( home_url( '/' ) => __( 'Home', 'yalla' ) );
	if ( yalla_theme_courses_url() ) {
		$items[ yalla_theme_courses_url() ] = __( 'Courses', 'yalla' );
	}
	if ( post_type_exists( 'yalla_path' ) && wp_count_posts( 'yalla_path' )->publish ) {
		$items[ get_post_type_archive_link( 'yalla_path' ) ] = __( 'Paths', 'yalla' );
	}
	if ( function_exists( 'wc_get_page_permalink' ) ) {
		$items[ wc_get_page_permalink( 'shop' ) ] = __( 'Shop', 'yalla' );
	}
	$blog = (int) get_option( 'page_for_posts' );
	if ( $blog ) {
		$items[ get_permalink( $blog ) ] = __( 'Journal', 'yalla' );
	}
	foreach ( array(
		'page-templates/about.php'   => __( 'About', 'yalla' ),
		'page-templates/contact.php' => __( 'Contact', 'yalla' ),
	) as $tpl => $label ) {
		$url = yalla_theme_template_url( $tpl );
		if ( $url ) {
			$items[ $url ] = $label;
		}
	}
	$here = home_url( add_query_arg( array() ) );
	echo '<ul class="yl-menu">';
	foreach ( $items as $url => $label ) {
		$on = untrailingslashit( $url ) === untrailingslashit( strtok( $here, '?' ) );
		echo '<li class="menu-item' . ( $on ? ' current-menu-item' : '' ) . '"><a href="' . esc_url( $url ) . '"' . ( $on ? ' aria-current="page"' : '' ) . '>' . esc_html( $label ) . '</a></li>';
	}
	echo '</ul>';
}

/**
 * Main navigation.
 *
 * @param string $context header | drawer (the drawer copy carries no item ids).
 */
function yalla_theme_primary_menu( $context = 'header' ) {
	wp_nav_menu(
		array(
			'theme_location' => 'primary',
			'container'      => false,
			'menu_class'     => 'yl-menu',
			'menu_id'        => 'drawer' === $context ? 'yl-drawer-menu' : 'yl-main-menu',
			'depth'          => 2,
			'fallback_cb'    => 'yalla_theme_menu_fallback',
			'yl_context'     => $context,
		)
	);
}

/**
 * No duplicate ids in the drawer copy of the menu.
 *
 * @param string   $id   Item id.
 * @param WP_Post  $item Item.
 * @param stdClass $args Menu args.
 * @return string
 */
function yalla_theme_menu_item_id( $id, $item, $args ) {
	return isset( $args->yl_context ) && 'drawer' === $args->yl_context ? '' : $id;
}
add_filter( 'nav_menu_item_id', 'yalla_theme_menu_item_id', 10, 3 );

/**
 * Marks the course archive menu item current on course and category pages.
 *
 * @param string[] $classes Classes.
 * @param WP_Post  $item    Menu item.
 * @return string[]
 */
function yalla_theme_menu_current( $classes, $item ) {
	$courses = yalla_theme_courses_url();
	if ( $courses && ( is_singular( 'yl_course' ) || is_tax( array( 'yl_course_category', 'yl_course_tag' ) ) ) && untrailingslashit( $item->url ) === untrailingslashit( $courses ) ) {
		$classes[] = 'current-menu-item';
	}
	return $classes;
}
add_filter( 'nav_menu_css_class', 'yalla_theme_menu_current', 10, 2 );

/**
 * Languages for the switcher: WPML or Polylang (when turned on in Translation
 * plugins), TranslatePress or the built-in switcher (inc/language.php), or
 * the yalla_theme_languages filter.
 *
 * @return array<int,array{code:string,name:string,url:string,active:bool}>
 */
function yalla_theme_languages() {
	$out     = array();
	$plugins = yalla_theme_running_translation_plugins();
	if ( in_array( 'polylang', $plugins, true ) && function_exists( 'pll_the_languages' ) ) {
		$raw = pll_the_languages(
			array(
				'raw'           => 1,
				'hide_if_empty' => 0,
			)
		);
		foreach ( (array) $raw as $l ) {
			$out[] = array(
				'code'   => strtoupper( substr( (string) $l['slug'], 0, 2 ) ),
				'name'   => (string) $l['name'],
				'url'    => (string) $l['url'],
				'active' => ! empty( $l['current_lang'] ),
			);
		}
	} elseif ( in_array( 'wpml', $plugins, true ) && has_filter( 'wpml_active_languages' ) ) {
		$raw = apply_filters( 'wpml_active_languages', null, array( 'skip_missing' => 0 ) ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WPML's own filter.
		foreach ( (array) $raw as $l ) {
			$out[] = array(
				'code'   => strtoupper( substr( (string) $l['code'], 0, 2 ) ),
				'name'   => (string) $l['native_name'],
				'url'    => (string) $l['url'],
				'active' => ! empty( $l['active'] ),
			);
		}
	}
	/**
	 * Languages shown by the theme's language switcher.
	 *
	 * @param array $out Each: code, name, url, active.
	 */
	return (array) apply_filters( 'yalla_theme_languages', $out );
}

/**
 * Number of items in the WooCommerce cart.
 *
 * @return int
 */
function yalla_theme_cart_count() {
	if ( ! function_exists( 'WC' ) || ! WC()->cart ) {
		return 0;
	}
	return (int) WC()->cart->get_cart_contents_count();
}

/**
 * Where "account" goes: the Yalla LMS dashboard, My Account, or the profile.
 *
 * @return string
 */
function yalla_theme_account_url() {
	if ( class_exists( '\YallaLMS\Courses\Dashboard' ) && method_exists( '\YallaLMS\Courses\Dashboard', 'url' ) ) {
		$url = \YallaLMS\Courses\Dashboard::url();
		if ( $url ) {
			return $url;
		}
	}
	if ( function_exists( 'wc_get_page_permalink' ) ) {
		return wc_get_page_permalink( 'myaccount' );
	}
	return admin_url( 'profile.php' );
}

/**
 * Header actions: search, cart, language, colour mode, account.
 *
 * @param string $context header | drawer.
 */
function yalla_theme_header_actions( $context = 'header' ) {
	$noir = 'noir' === yalla_theme_base_style();
	echo '<div class="yl-acts">';
	// The drawer carries a search form of its own.
	if ( $noir && 'drawer' !== $context ) {
		echo '<a class="yl-act is-icon yl-act-search" href="' . esc_url( home_url( '/?s=' ) ) . '" data-yl-search-open aria-label="' . esc_attr__( 'Search', 'yalla' ) . '">' . yalla_theme_icon( 'search', 19 ) . '</a>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
	}
	if ( function_exists( 'wc_get_cart_url' ) ) {
		$n = yalla_theme_cart_count();
		/* translators: %d: items in the cart */
		$label = sprintf( _n( 'Cart, %d item', 'Cart, %d items', $n, 'yalla' ), $n );
		// Mini cart (Theme & Store › Mini cart): the icon opens a dropdown or a drawer; "cart page only" keeps a plain link.
		$mini = function_exists( 'yalla_theme_minicart' ) ? yalla_theme_minicart() : 'page';
		$mini = 'drawer' === $context || is_cart() || is_checkout() ? 'page' : $mini;
		$attr = 'page' === $mini ? '' : ' data-yl-minicart-toggle aria-controls="yl-minicart" aria-expanded="false" aria-haspopup="dialog"';
		echo 'dropdown' === $mini ? '<div class="yl-cartwrap">' : '';
		echo '<a class="yl-act is-icon yl-act-cart" href="' . esc_url( wc_get_cart_url() ) . '" aria-label="' . esc_attr( $label ) . '"' . $attr . '>' . yalla_theme_icon( 'bag', 18 ) . '<span class="yl-count" data-yl-cart-count' . ( $n ? '' : ' hidden' ) . '>' . (int) $n . '</span></a>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup; $attr is fixed text.
		if ( 'dropdown' === $mini ) {
			echo yalla_theme_minicart_panel( 'dropdown' ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside.
		}
	}
	$langs = yalla_theme_languages();
	if ( $langs && get_theme_mod( 'yalla_lang_switch', true ) ) {
		$cur = $langs[0];
		foreach ( $langs as $l ) {
			if ( $l['active'] ) {
				$cur = $l;
			}
		}
		echo '<div class="yl-lang" data-yl-pop><button class="yl-act" type="button" aria-expanded="false" aria-haspopup="true">' . yalla_theme_icon( 'globe', 16 ) . '<span>' . esc_html( $cur['code'] ) . '</span>' . yalla_theme_icon( 'chevron-down', 16, 'yl-caret' ) . '</button><ul class="yl-pop" hidden>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
		foreach ( $langs as $l ) {
			echo '<li><a href="' . esc_url( $l['url'] ) . '"' . ( $l['active'] ? ' aria-current="true"' : '' ) . ' lang="' . esc_attr( strtolower( $l['code'] ) ) . '">' . esc_html( $l['name'] ) . '</a></li>';
		}
		echo '</ul></div>';
	}
	if ( yalla_theme_mode_switch() ) {
		echo '<button class="yl-act is-icon yl-act-mode" type="button" data-yl-mode-toggle aria-label="' . esc_attr__( 'Switch colour mode', 'yalla' ) . '">' . yalla_theme_icon( 'moon', 18, 'yl-when-light' ) . yalla_theme_icon( 'sun', 18, 'yl-when-dark' ) . '</button>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
	}
	if ( is_user_logged_in() && 'drawer' !== $context ) {
		yalla_theme_notification_bell();
	}
	if ( is_user_logged_in() ) {
		$u    = wp_get_current_user();
		$name = $u->first_name ? $u->first_name : $u->display_name;
		echo '<a class="yl-act yl-act-user" href="' . esc_url( yalla_theme_account_url() ) . '">' . ( $noir ? '<span class="yl-av sm" aria-hidden="true">' . esc_html( yalla_theme_initials( $u->display_name ) ) . '</span>' : yalla_theme_icon( 'user', 16 ) ) . '<span>' . esc_html( $name ) . '</span></a>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
	} else {
		$login = wp_login_url( is_singular() ? get_permalink() : home_url( '/' ) );
		if ( $noir ) {
			echo '<a class="yl-btn is-pri is-sm yl-act-login" href="' . esc_url( $login ) . '">' . esc_html__( 'Sign in', 'yalla' ) . '</a>';
		} else {
			echo '<a class="yl-act yl-act-user" href="' . esc_url( $login ) . '">' . yalla_theme_icon( 'user', 16 ) . '<span>' . esc_html__( 'Log in', 'yalla' ) . '</span></a>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
		}
	}
	echo '</div>';
}

/**
 * Breadcrumbs.
 *
 * @param array<int,array{0:string,1:string}> $items Label and URL pairs; the last one is the current page.
 */
function yalla_theme_crumbs( array $items ) {
	if ( ! get_theme_mod( 'yalla_crumbs', true ) ) {
		return;
	}
	array_unshift( $items, array( __( 'Home', 'yalla' ), home_url( '/' ) ) );
	echo '<nav class="yl-crumbs" aria-label="' . esc_attr__( 'Breadcrumb', 'yalla' ) . '"><ol>';
	$last = count( $items ) - 1;
	foreach ( $items as $i => $it ) {
		if ( $i === $last || empty( $it[1] ) ) {
			echo '<li' . ( $i === $last ? ' aria-current="page"' : '' ) . '><b>' . esc_html( $it[0] ) . '</b></li>';
		} else {
			echo '<li><a href="' . esc_url( $it[1] ) . '">' . esc_html( $it[0] ) . '</a></li>';
		}
	}
	echo '</ol></nav>';
}

/**
 * Section heading: eyebrow, title with an optional {grey part}, lead and actions.
 *
 * @param array $args eyebrow, title, lead, actions (escaped HTML), tag, id.
 */
function yalla_theme_section_head( array $args ) {
	$a   = wp_parse_args(
		$args,
		array(
			'eyebrow' => '',
			'title'   => '',
			'lead'    => '',
			'actions' => '',
			'tag'     => 'h2',
			'id'      => '',
		)
	);
	$tag = in_array( $a['tag'], array( 'h1', 'h2', 'h3' ), true ) ? $a['tag'] : 'h2';
	echo '<div class="yl-shead"><div class="yl-shead-t">';
	if ( $a['eyebrow'] ) {
		echo '<p class="yl-eb">' . esc_html( $a['eyebrow'] ) . '</p>';
	}
	echo '<' . esc_attr( $tag ) . ' class="yl-h2"' . yalla_theme_lang_attr( $a['title'] ) . ( $a['id'] ? ' id="' . esc_attr( $a['id'] ) . '"' : '' ) . '>' . yalla_theme_accent( $a['title'], 'yl-g' ) . '</' . esc_attr( $tag ) . '>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- yalla_theme_accent() escapes.
	if ( $a['lead'] ) {
		echo '<p class="yl-slead"' . yalla_theme_lang_attr( $a['lead'] ) . '>' . esc_html( $a['lead'] ) . '</p>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- a fixed attribute.
	}
	echo '</div>';
	if ( $a['actions'] ) {
		echo '<div class="yl-shead-a">' . wp_kses( $a['actions'], array_merge( wp_kses_allowed_html( 'post' ), yalla_theme_svg_kses() ) ) . '</div>';
	}
	echo '</div>';
}

/**
 * Button markup.
 *
 * @param string $label   Label.
 * @param string $url     URL.
 * @param string $classes Modifier classes (is-cta, is-line ...).
 * @param string $icon    Trailing icon.
 * @return string
 */
function yalla_theme_button( $label, $url, $classes = 'is-cta', $icon = '' ) {
	$arrow = '';
	if ( 'arrow' === $icon ) {
		$arrow = '<span class="yl-ar" aria-hidden="true">' . yalla_theme_icon( 'arrow-right', 15, 'yl-flip' ) . '</span>';
	} elseif ( $icon ) {
		$arrow = yalla_theme_icon( $icon, 16, 'yl-flip' );
	}
	return '<a class="yl-btn ' . esc_attr( $classes ) . '" href="' . esc_url( $url ) . '">' . esc_html( $label ) . $arrow . '</a>';
}

/**
 * Pagination for the main query (or a custom one).
 *
 * @param WP_Query|null $query Query.
 */
function yalla_theme_pagination( $query = null ) {
	$q     = $query ? $query : $GLOBALS['wp_query'];
	$total = (int) $q->max_num_pages;
	if ( $total < 2 ) {
		return;
	}
	$cur   = max( 1, (int) get_query_var( 'paged' ), (int) get_query_var( 'page' ) );
	$links = paginate_links(
		array(
			'total'     => $total,
			'current'   => $cur,
			'type'      => 'array',
			'mid_size'  => 1,
			'prev_text' => yalla_theme_icon( 'arrow-left', 16, 'yl-flip' ) . '<span>' . esc_html__( 'Previous', 'yalla' ) . '</span>',
			'next_text' => '<span>' . esc_html__( 'Next', 'yalla' ) . '</span>' . yalla_theme_icon( 'arrow-right', 16, 'yl-flip' ),
		)
	);
	if ( ! $links ) {
		return;
	}
	echo '<nav class="yl-pager" aria-label="' . esc_attr__( 'Pages', 'yalla' ) . '">';
	foreach ( $links as $l ) {
		echo wp_kses( $l, array_merge( wp_kses_allowed_html( 'post' ), yalla_theme_svg_kses() ) );
	}
	echo '</nav>';
}

/**
 * Star row.
 *
 * @param float $avg  Average.
 * @param int   $size Icon size.
 * @return string
 */
function yalla_theme_stars( $avg, $size = 14 ) {
	$full = (int) round( (float) $avg );
	$out  = '<span class="yl-stars" role="img" aria-label="' . esc_attr(
		/* translators: %s: rating */
		sprintf( __( 'Rated %s out of 5', 'yalla' ), yalla_theme_num( $avg, 1 ) )
	) . '">';
	for ( $i = 1; $i <= 5; $i++ ) {
		$out .= yalla_theme_icon( 'star', $size, $i <= $full ? 'on' : 'off' );
	}
	return $out . '</span>';
}

/**
 * Avatar placeholder (initials on a tone) or the user's photo.
 *
 * @param int    $user_id   User.
 * @param string $css_class Extra class.
 * @param string $size      Image size.
 * @return string
 */
function yalla_theme_person_photo( $user_id, $css_class = '', $size = 'yalla-portrait' ) {
	$photo = (int) get_user_meta( $user_id, 'yalla_photo', true );
	$user  = get_userdata( $user_id );
	$name  = $user ? yalla_theme_person_name( $user ) : '';
	if ( $photo && wp_attachment_is_image( $photo ) ) {
		return '<span class="yl-photo ' . esc_attr( $css_class ) . '">' . wp_get_attachment_image( $photo, $size, false, array( 'alt' => $name ) ) . '</span>';
	}
	/**
	 * Photo URL for a person (for example from a profile plugin). Empty for initials.
	 *
	 * @param string $url     URL.
	 * @param int    $user_id User.
	 */
	$url = (string) apply_filters( 'yalla_theme_person_photo_url', '', $user_id );
	if ( $url ) {
		return '<span class="yl-photo ' . esc_attr( $css_class ) . '"><img src="' . esc_url( $url ) . '" alt="' . esc_attr( $name ) . '" loading="lazy"></span>';
	}
	return '<span class="yl-photo is-initials yl-tone t' . yalla_theme_tone( $user_id ) . ' ' . esc_attr( $css_class ) . '" aria-hidden="true"><span>' . esc_html( yalla_theme_initials( $name ) ) . '</span></span>';
}

/**
 * Comment markup.
 *
 * @param WP_Comment $comment Comment.
 * @param array      $args    Args.
 * @param int        $depth   Depth.
 */
function yalla_theme_comment( $comment, $args, $depth ) {
	$tag = 'div' === $args['style'] ? 'div' : 'li';
	echo '<' . esc_attr( $tag ) . ' id="comment-' . (int) $comment->comment_ID . '" ';
	comment_class( 'yl-comment', $comment );
	echo '><article class="yl-comment-in"><header><span class="yl-av" aria-hidden="true">' . esc_html( yalla_theme_initials( get_comment_author( $comment ) ) ) . '</span><b>' . esc_html( get_comment_author( $comment ) ) . '</b><time datetime="' . esc_attr( get_comment_date( 'c', $comment ) ) . '">' . esc_html( get_comment_date( '', $comment ) ) . '</time></header>';
	if ( '0' === $comment->comment_approved ) {
		echo '<p class="yl-mut">' . esc_html__( 'Your comment is waiting for approval.', 'yalla' ) . '</p>';
	}
	echo '<div class="yl-prose">';
	comment_text( $comment );
	echo '</div>';
	comment_reply_link(
		array_merge(
			$args,
			array(
				'depth'     => $depth,
				'max_depth' => $args['max_depth'],
			)
		),
		$comment
	);
	echo '</article>';
}

/**
 * Footer columns from the footer menu (top-level items are titles), or a
 * fallback built from the pages that exist.
 *
 * @return array<int,array{title:string,links:array<int,array{0:string,1:string}>}>
 */
function yalla_theme_footer_columns() {
	$locations = get_nav_menu_locations();
	if ( ! empty( $locations['footer'] ) ) {
		$items = yalla_theme_menu_without_paths( (array) wp_get_nav_menu_items( $locations['footer'] ) );
		$cols  = array();
		foreach ( (array) $items as $it ) {
			if ( ! $it->menu_item_parent ) {
				$cols[ $it->ID ] = array(
					'title' => $it->title,
					'links' => array(),
				);
			}
		}
		foreach ( (array) $items as $it ) {
			if ( $it->menu_item_parent && isset( $cols[ $it->menu_item_parent ] ) ) {
				$cols[ $it->menu_item_parent ]['links'][] = array( $it->title, $it->url );
			}
		}
		return array_values( $cols );
	}
	$learn = array();
	if ( yalla_theme_courses_url() ) {
		$learn[] = array( __( 'All courses', 'yalla' ), yalla_theme_courses_url() );
	}
	if ( post_type_exists( 'yalla_path' ) && wp_count_posts( 'yalla_path' )->publish ) {
		$learn[] = array( __( 'Learning paths', 'yalla' ), get_post_type_archive_link( 'yalla_path' ) );
	}
	$map     = array(
		'page-templates/free-lessons.php' => array( __( 'Free lessons', 'yalla' ), 'learn' ),
		'page-templates/instructors.php'  => array( __( 'Instructors', 'yalla' ), 'learn' ),
		'page-templates/about.php'        => array( __( 'About', 'yalla' ), 'about' ),
		'page-templates/contact.php'      => array( __( 'Contact', 'yalla' ), 'support' ),
		'page-templates/faq.php'          => array( __( 'Questions', 'yalla' ), 'support' ),
	);
	$about   = array();
	$support = array();
	foreach ( $map as $tpl => $m ) {
		$url = yalla_theme_template_url( $tpl );
		if ( ! $url ) {
			continue;
		}
		if ( 'learn' === $m[1] ) {
			$learn[] = array( $m[0], $url );
		} elseif ( 'about' === $m[1] ) {
			$about[] = array( $m[0], $url );
		} else {
			$support[] = array( $m[0], $url );
		}
	}
	$blog = (int) get_option( 'page_for_posts' );
	if ( $blog ) {
		$about[] = array( get_the_title( $blog ), get_permalink( $blog ) );
	}
	if ( yalla_theme_lms() ) {
		$support[] = array( __( 'Student dashboard', 'yalla' ), yalla_theme_account_url() );
	}
	if ( function_exists( 'wc_get_page_permalink' ) ) {
		$about[] = array( __( 'Shop', 'yalla' ), wc_get_page_permalink( 'shop' ) );
	}
	$cols = array();
	if ( $learn ) {
		$cols[] = array(
			'title' => __( 'Learn', 'yalla' ),
			'links' => $learn,
		);
	}
	if ( $about ) {
		$cols[] = array(
			'title' => __( 'Academy', 'yalla' ),
			'links' => $about,
		);
	}
	if ( $support ) {
		$cols[] = array(
			'title' => __( 'Support', 'yalla' ),
			'links' => $support,
		);
	}
	return $cols;
}

/**
 * Legal links when no legal menu is set: pages using the legal template and the privacy page.
 */
function yalla_theme_legal_fallback() {
	$ids     = get_posts(
		array(
			'post_type'      => 'page',
			'post_status'    => 'publish',
			'posts_per_page' => 6,
			'fields'         => 'ids',
			'no_found_rows'  => true,
			'meta_key'       => '_wp_page_template', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- a handful of pages.
			'meta_value'     => 'page-templates/legal.php', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
		)
	);
	$privacy = (int) get_option( 'wp_page_for_privacy_policy' );
	if ( $privacy && 'publish' === get_post_status( $privacy ) && ! in_array( $privacy, $ids, true ) ) {
		array_unshift( $ids, $privacy );
	}
	if ( ! $ids ) {
		return;
	}
	echo '<ul class="yl-legal-menu">';
	foreach ( $ids as $id ) {
		echo '<li><a href="' . esc_url( get_permalink( $id ) ) . '">' . esc_html( get_the_title( $id ) ) . '</a></li>';
	}
	echo '</ul>';
}

/**
 * WhatsApp, phone and email in the footer (Customizer › Contact details),
 * unless the footer option turns them off.
 */
function yalla_theme_footer_contact() {
	if ( ! get_theme_mod( 'yalla_footer_contact', true ) ) {
		return;
	}
	$wa_in = trim( (string) get_theme_mod( 'yalla_whatsapp', '' ) );
	$wa    = preg_replace( '/[^0-9]/', '', $wa_in );
	$phone = trim( (string) get_theme_mod( 'yalla_phone', '' ) );
	$email = sanitize_email( (string) get_theme_mod( 'yalla_email', get_option( 'admin_email' ) ) );
	$items = array();
	if ( $wa ) {
		$items[] = array( 'chat', __( 'WhatsApp', 'yalla' ), 0 === strpos( $wa_in, '+' ) ? $wa_in : '+' . $wa, 'https://wa.me/' . $wa );
	}
	if ( $phone ) {
		$items[] = array( 'phone', __( 'Phone', 'yalla' ), $phone, 'tel:' . preg_replace( '/[^0-9+]/', '', $phone ) );
	}
	if ( $email ) {
		$items[] = array( 'mail', __( 'Email', 'yalla' ), $email, 'mailto:' . $email );
	}
	if ( ! $items ) {
		return;
	}
	echo '<ul class="yl-foot-contact">';
	foreach ( $items as $it ) {
		echo '<li><a href="' . esc_url( $it[3], array( 'https', 'tel', 'mailto' ) ) . '">' . yalla_theme_icon( $it[0], 16 ) . '<span class="screen-reader-text">' . esc_html( $it[1] ) . ' </span><span dir="ltr">' . esc_html( $it[2] ) . '</span></a></li>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
	}
	echo '</ul>';
}

/**
 * Social links set in Customizer › Yalla theme › Footer, as plain text links.
 */
function yalla_theme_social_links() {
	$links = array();
	foreach ( yalla_theme_social_networks() as $net => $name ) {
		$url = (string) get_theme_mod( 'yalla_social_' . $net, '' );
		if ( $url ) {
			$links[] = '<li><a href="' . esc_url( $url ) . '" rel="noopener me" target="_blank">' . esc_html( $name ) . '</a></li>';
		}
	}
	if ( $links ) {
		echo '<ul class="yl-foot-social" aria-label="' . esc_attr__( 'Follow us', 'yalla' ) . '">' . implode( '', $links ) . '</ul>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped above.
	}
}

/**
 * App store badges (only the links that are set).
 *
 * @param string|null $ios     App Store link (null: the Customizer's).
 * @param string|null $android Google Play link (null: the Customizer's).
 */
function yalla_theme_app_badges( $ios = null, $android = null ) {
	$ios     = null === $ios ? get_theme_mod( 'yalla_app_ios', '' ) : $ios;
	$android = null === $android ? get_theme_mod( 'yalla_app_android', '' ) : $android;
	if ( ! $ios && ! $android ) {
		return;
	}
	echo '<p class="yl-eb yl-foot-app">' . esc_html__( 'Get the app', 'yalla' ) . '</p><div class="yl-stores">';
	if ( $ios ) {
		echo '<a href="' . esc_url( $ios ) . '">' . yalla_theme_icon( 'smartphone', 18 ) . '<span><small>' . esc_html__( 'Download on the', 'yalla' ) . '</small><b>App Store</b></span></a>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
	}
	if ( $android ) {
		echo '<a href="' . esc_url( $android ) . '">' . yalla_theme_icon( 'play', 18 ) . '<span><small>' . esc_html__( 'Get it on', 'yalla' ) . '</small><b>Google Play</b></span></a>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- icon markup.
	}
	echo '</div>';
}

/**
 * Newsletter form: the email plugin's shortcode, or a plain form posting to
 * the address set in the Customizer. Nothing when neither is set.
 *
 * @param string $title Heading.
 * @return bool Whether a form was printed.
 */
function yalla_theme_newsletter_form( $title = '' ) {
	$code   = trim( (string) get_theme_mod( 'yalla_newsletter_shortcode', '' ) );
	$action = (string) get_theme_mod( 'yalla_newsletter_action', '' );
	if ( ! $code && ! $action ) {
		return false;
	}
	if ( $title ) {
		echo '<h2 class="yl-foot-h">' . esc_html( $title ) . '</h2>';
	}
	if ( $code ) {
		echo '<div class="yl-news-form">' . do_shortcode( $code ) . '</div>';
		return true;
	}
	$id = wp_unique_id( 'yl-news-' );
	echo '<form class="yl-news-form" method="post" action="' . esc_url( $action ) . '"><label class="screen-reader-text" for="' . esc_attr( $id ) . '">' . esc_html__( 'Your email', 'yalla' ) . '</label><input class="yl-field" id="' . esc_attr( $id ) . '" type="email" name="email" required autocomplete="email" placeholder="' . esc_attr__( 'Your email', 'yalla' ) . '"><button class="yl-btn is-pri is-sm" type="submit">' . esc_html__( 'Subscribe', 'yalla' ) . '</button></form>';
	return true;
}

/**
 * Hidden fields for the query arguments of a GET form's action URL. Browsers
 * drop the query string of a GET form's action, so with Plain permalinks
 * (?post_type=yl_course, ?yl_course_category=x) the form would land on the
 * home page without them.
 *
 * @param string   $url  The form's action URL.
 * @param string[] $skip Arguments the form sets itself.
 * @return string Escaped HTML.
 */
function yalla_theme_action_fields( $url, array $skip = array() ) {
	$query = (string) wp_parse_url( (string) $url, PHP_URL_QUERY );
	if ( '' === $query ) {
		return '';
	}
	wp_parse_str( $query, $vars );
	$out = '';
	foreach ( $vars as $k => $v ) {
		if ( is_scalar( $v ) && ! in_array( (string) $k, $skip, true ) ) {
			$out .= '<input type="hidden" name="' . esc_attr( (string) $k ) . '" value="' . esc_attr( (string) $v ) . '">';
		}
	}
	return $out;
}

/**
 * Cart › Checkout › Done steps.
 *
 * @param int $current Current step (1-3).
 */
function yalla_theme_steps( $current ) {
	$steps = array(
		1 => __( 'Cart', 'yalla' ),
		2 => __( 'Checkout', 'yalla' ),
		3 => __( 'Done', 'yalla' ),
	);
	echo '<ol class="yl-steps-nav" aria-label="' . esc_attr__( 'Checkout steps', 'yalla' ) . '">';
	foreach ( $steps as $n => $label ) {
		echo '<li' . ( $n === (int) $current ? ' class="on" aria-current="step"' : '' ) . '>' . esc_html( $n . ' · ' . $label ) . '</li>';
	}
	echo '</ol>';
}

/**
 * Side block of a page head: an intro line and buttons (About).
 *
 * @param string $lead    Intro.
 * @param array  $buttons Label, URL, classes and icon per button; buttons without a URL are skipped.
 * @return string Escaped HTML.
 */
function yalla_theme_head_aside( $lead, array $buttons ) {
	$out = $lead ? '<p class="yl-lead"' . yalla_theme_lang_attr( $lead ) . '>' . esc_html( $lead ) . '</p>' : '';
	$row = '';
	foreach ( $buttons as $b ) {
		if ( ! empty( $b[0] ) && ! empty( $b[1] ) ) {
			$row .= yalla_theme_button( $b[0], $b[1], $b[2], $b[3] );
		}
	}
	return $out . ( $row ? '<div class="yl-row yl-hero-btns">' . $row . '</div>' : '' );
}

/**
 * Three images in a mosaic (About). Missing images become flat tone blocks.
 *
 * @param int[] $images Attachment ids.
 * @return string Escaped HTML.
 */
function yalla_theme_mosaic( array $images ) {
	$images = array_values( array_filter( array_map( 'intval', $images ) ) );
	$out    = '<div class="yl-mosaic">';
	for ( $i = 0; $i < 3; $i++ ) {
		$img  = isset( $images[ $i ] ) ? $images[ $i ] : 0;
		$out .= '<div class="yl-media yl-mosaic-' . (int) $i . ( $img ? '' : ' yl-tone t' . (int) ( $i + 1 ) ) . '">';
		if ( $img ) {
			$out .= wp_get_attachment_image( $img, 0 === $i ? 'yalla-wide' : 'yalla-card', false, array( 'alt' => '' ) );
		}
		$out .= '</div>';
	}
	return $out . '</div>';
}
