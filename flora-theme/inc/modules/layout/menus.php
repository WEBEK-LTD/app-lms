<?php
/**
 * Menus: the navigation walker (dropdowns, mega menus, accordion in the
 * drawer), split menus for the "Maison" header, the fallback menu, and the
 * mega menu settings on menu items (Appearance › Menus).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Navigation walker: BEM classes, a caret button for every item with a
 * submenu, and a mega panel (columns + image) for top items marked "mega".
 */
class YF_Layout_Walker extends Walker_Nav_Menu {

	/**
	 * The top-level item whose submenu is a mega panel, if any.
	 *
	 * @var WP_Post|null
	 */
	private $mega = null;

	/**
	 * Mega panels on (off in the drawer).
	 *
	 * @var bool
	 */
	private $allow_mega;

	/**
	 * Constructor.
	 *
	 * @param bool $allow_mega Draw mega panels.
	 */
	public function __construct( $allow_mega = true ) {
		$this->allow_mega = (bool) $allow_mega;
	}

	/**
	 * Opens a submenu.
	 *
	 * @param string   $output Output.
	 * @param int      $depth  Depth.
	 * @param stdClass $args   Args.
	 */
	public function start_lvl( &$output, $depth = 0, $args = null ) {
		if ( 0 === $depth && $this->mega ) {
			$cols    = (int) get_post_meta( $this->mega->ID, '_yf_mega_cols', true );
			$cols    = $cols ? max( 2, min( 5, $cols ) ) : 4;
			$output .= '<div class="yf-mega" style="--yf-mega-cols:' . (int) $cols . '"><div class="yf-wrap yf-mega__in"><ul class="yf-mega__cols">';
			return;
		}
		$output .= '<ul class="yf-nav__sub">';
	}

	/**
	 * Closes a submenu (and draws the mega panel's image).
	 *
	 * @param string   $output Output.
	 * @param int      $depth  Depth.
	 * @param stdClass $args   Args.
	 */
	public function end_lvl( &$output, $depth = 0, $args = null ) {
		if ( 0 === $depth && $this->mega ) {
			$output .= '</ul>' . $this->mega_media( $this->mega ) . '</div></div>';
			return;
		}
		$output .= '</ul>';
	}

	/**
	 * The image of a mega panel, linked to the top item, with the item's
	 * description as caption.
	 *
	 * @param WP_Post $item Menu item.
	 * @return string
	 */
	private function mega_media( $item ) {
		$img = (int) get_post_meta( $item->ID, '_yf_mega_image', true );
		if ( ! $img ) {
			return '';
		}
		$cap  = trim( (string) $item->description );
		$html = wp_get_attachment_image(
			$img,
			'yf-arch',
			false,
			array(
				'class'   => 'yf-mega__img',
				'loading' => 'lazy',
				'sizes'   => '280px',
				'alt'     => '',
			)
		);
		return '<a class="yf-mega__media" href="' . esc_url( $item->url ) . '"><span class="yf-arch">' . $html . '</span><span class="yf-mega__cap">' . ( '' !== $cap ? esc_html( $cap ) : esc_html( wp_strip_all_tags( $item->title ) ) ) . yf_icon( 'f-arrow', 18, 'yf-flip' ) . '</span></a>';
	}

	/**
	 * Opens an item.
	 *
	 * @param string   $output            Output.
	 * @param WP_Post  $data_object       Menu item.
	 * @param int      $depth             Depth.
	 * @param stdClass $args              Args.
	 * @param int      $current_object_id Current object.
	 */
	public function start_el( &$output, $data_object, $depth = 0, $args = null, $current_object_id = 0 ) {
		$item = $data_object;
		if ( 0 === $depth ) {
			$this->mega = ( $this->allow_mega && get_post_meta( $item->ID, '_yf_mega', true ) ) ? $item : null;
		}
		$classes = empty( $item->classes ) ? array() : array_filter( (array) $item->classes );
		$has_sub = in_array( 'menu-item-has-children', $classes, true );
		$current = (bool) array_intersect( array( 'current-menu-item', 'current_page_item' ), $classes );
		$li      = array( 'yf-nav__item', 'yf-nav__item--d' . (int) $depth );
		if ( $has_sub ) {
			$li[] = 'has-sub';
		}
		if ( 0 === $depth && $this->mega ) {
			$li[] = 'has-mega';
		}
		if ( 1 === $depth && $this->mega ) {
			$li[] = 'yf-mega__col';
		}
		if ( $current || array_intersect( array( 'current-menu-ancestor', 'current-menu-parent', 'current_page_ancestor' ), $classes ) ) {
			$li[] = 'is-current';
		}
		foreach ( $classes as $c ) {
			if ( ! preg_match( '/^(menu-item|current|page_item|page-item)/', $c ) ) {
				$li[] = $c; // Classes typed by the admin.
			}
		}
		$output .= '<li class="' . esc_attr( implode( ' ', array_unique( $li ) ) ) . '">';

		$atts = array(
			'class'        => 'yf-nav__link',
			'href'         => ! empty( $item->url ) ? $item->url : '',
			'target'       => ! empty( $item->target ) ? $item->target : '',
			'rel'          => ! empty( $item->xfn ) ? $item->xfn : ( '_blank' === $item->target ? 'noopener' : '' ),
			'title'        => ! empty( $item->attr_title ) ? $item->attr_title : '',
			'aria-current' => $current ? 'page' : '',
		);
		/** This filter is documented in wp-includes/class-walker-nav-menu.php */
		$atts  = apply_filters( 'nav_menu_link_attributes', $atts, $item, $args, $depth );
		$attrs = '';
		foreach ( (array) $atts as $name => $value ) {
			if ( is_scalar( $value ) && '' !== (string) $value ) {
				$attrs .= ' ' . esc_attr( $name ) . '="' . ( 'href' === $name ? esc_url( $value ) : esc_attr( $value ) ) . '"';
			}
		}
		/** This filter is documented in wp-includes/post-template.php */
		$title = apply_filters( 'the_title', $item->title, $item->ID );
		/** This filter is documented in wp-includes/class-walker-nav-menu.php */
		$title = apply_filters( 'nav_menu_item_title', $title, $item, $args, $depth );

		$output .= '<a' . $attrs . '><span>' . $title . '</span></a>';
		if ( $has_sub ) {
			/* translators: %s: menu item title. */
			$label   = sprintf( __( 'Show the %s menu', 'yalla-flora' ), wp_strip_all_tags( $title ) );
			$output .= '<button type="button" class="yf-nav__caret" aria-expanded="false" aria-label="' . esc_attr( $label ) . '">' . yf_icon( 'f-chevron', 16 ) . '</button>';
		}
	}

	/**
	 * Closes an item.
	 *
	 * @param string   $output      Output.
	 * @param WP_Post  $data_object Menu item.
	 * @param int      $depth       Depth.
	 * @param stdClass $args        Args.
	 */
	public function end_el( &$output, $data_object, $depth = 0, $args = null ) {
		$output .= '</li>';
	}
}

/**
 * Draws a menu location with the theme's walker.
 *
 * @param string $location Theme location.
 * @param array  $args {
 *     @type string $class Class of the <ul>.
 *     @type int    $part  0 = whole menu; 1 or 2 = first or second half of the top items (split menu).
 *     @type bool   $mega  Draw mega panels.
 *     @type int    $depth Max depth (0 = all).
 *     @type bool   $fallback Draw the fallback menu when nothing is assigned.
 * }
 * @return string
 */
function yf_layout_nav( $location, $args = array() ) {
	$a = wp_parse_args(
		(array) $args,
		array(
			'class'    => 'yf-nav__list',
			'part'     => 0,
			'mega'     => true,
			'depth'    => 0,
			'fallback' => true,
		)
	);
	if ( ! has_nav_menu( $location ) ) {
		if ( ! $a['fallback'] ) {
			return '';
		}
		$html = yf_layout_nav_fallback( $a['part'] );
		return '' === $html ? '' : '<ul class="' . esc_attr( $a['class'] ) . '">' . $html . '</ul>';
	}
	$filter = null;
	if ( $a['part'] ) {
		$part   = (int) $a['part'];
		$filter = function ( $items ) use ( $part ) {
			$parent = array();
			$top    = array();
			foreach ( $items as $i ) {
				$parent[ $i->ID ] = (int) $i->menu_item_parent;
				if ( ! (int) $i->menu_item_parent ) {
					$top[] = (int) $i->ID;
				}
			}
			$half = (int) ceil( count( $top ) / 2 );
			$keep = 1 === $part ? array_slice( $top, 0, $half ) : array_slice( $top, $half );
			return array_values(
				array_filter(
					$items,
					function ( $i ) use ( $parent, $keep ) {
						$id    = (int) $i->ID;
						$guard = 0;
						while ( ! empty( $parent[ $id ] ) && $guard++ < 12 ) {
							$id = $parent[ $id ];
						}
						return in_array( $id, $keep, true );
					}
				)
			);
		};
		add_filter( 'wp_nav_menu_objects', $filter, 50 );
	}
	$html = wp_nav_menu(
		array(
			'theme_location' => $location,
			'container'      => false,
			'menu_class'     => $a['class'],
			'items_wrap'     => '<ul class="%2$s">%3$s</ul>',
			'depth'          => (int) $a['depth'],
			'walker'         => new YF_Layout_Walker( $a['mega'] ),
			'fallback_cb'    => false,
			'echo'           => false,
		)
	);
	if ( $filter ) {
		remove_filter( 'wp_nav_menu_objects', $filter, 50 );
	}
	return (string) $html;
}

/**
 * Items shown before a menu is assigned: the shop and its main categories,
 * or the top pages.
 *
 * @param int $part 0, 1 or 2 (split menu half).
 * @return string <li> items.
 */
function yf_layout_nav_fallback( $part = 0 ) {
	$links = array();
	if ( yf_wc() && function_exists( 'wc_get_page_permalink' ) ) {
		$links[] = array( wc_get_page_permalink( 'shop' ), __( 'Shop', 'yalla-flora' ) );
		$terms   = get_terms(
			array(
				'taxonomy'   => 'product_cat',
				'parent'     => 0,
				'hide_empty' => true,
				'number'     => 4,
				'orderby'    => 'count',
				'order'      => 'DESC',
				'exclude'    => array( (int) get_option( 'default_product_cat' ) ),
			)
		);
		foreach ( is_array( $terms ) ? $terms : array() as $t ) {
			$links[] = array( get_term_link( $t ), $t->name );
		}
	} else {
		foreach ( get_pages(
			array(
				'parent'      => 0,
				'sort_column' => 'menu_order',
				'number'      => 5,
			)
		) as $p ) {
			$links[] = array( get_permalink( $p ), get_the_title( $p ) );
		}
	}
	$page_for_posts = (int) get_option( 'page_for_posts' );
	if ( $page_for_posts ) {
		$links[] = array( get_permalink( $page_for_posts ), get_the_title( $page_for_posts ) );
	}
	if ( $part ) {
		$half  = (int) ceil( count( $links ) / 2 );
		$links = 1 === (int) $part ? array_slice( $links, 0, $half ) : array_slice( $links, $half );
	}
	$out = '';
	foreach ( $links as $l ) {
		if ( is_string( $l[0] ) && '' !== $l[0] ) {
			$out .= '<li class="yf-nav__item yf-nav__item--d0"><a class="yf-nav__link" href="' . esc_url( $l[0] ) . '"><span>' . esc_html( $l[1] ) . '</span></a></li>';
		}
	}
	return $out;
}

/**
 * A simple list of links of a menu (footer columns, legal row): no submenus.
 *
 * @param string $ref   "loc:<location>" or "id:<menu id>".
 * @param string $class List class.
 * @return string
 */
function yf_layout_menu_list( $ref, $class = 'yf-links' ) {
	$args = array(
		'container'   => false,
		'menu_class'  => $class,
		'depth'       => 1,
		'fallback_cb' => false,
		'echo'        => false,
	);
	if ( 0 === strpos( (string) $ref, 'loc:' ) ) {
		$loc = substr( $ref, 4 );
		if ( ! has_nav_menu( $loc ) ) {
			return '';
		}
		$args['theme_location'] = $loc;
	} elseif ( 0 === strpos( (string) $ref, 'id:' ) ) {
		$args['menu'] = (int) substr( $ref, 3 );
	} else {
		return '';
	}
	return (string) wp_nav_menu( $args );
}

/*
 * Mega menu settings on menu items (Appearance › Menus).
 */

/**
 * Fields under a top-level menu item.
 *
 * @param int     $item_id Item id.
 * @param WP_Post $item    Item.
 * @param int     $depth   Depth.
 */
function yf_layout_menu_item_fields( $item_id, $item, $depth ) {
	if ( 0 !== (int) $depth ) {
		return;
	}
	$on   = (bool) get_post_meta( $item_id, '_yf_mega', true );
	$cols = (int) get_post_meta( $item_id, '_yf_mega_cols', true );
	$img  = (int) get_post_meta( $item_id, '_yf_mega_image', true );
	$src  = $img ? wp_get_attachment_image_url( $img, 'thumbnail' ) : '';
	?>
	<div class="yf-mega-fields description-wide" style="margin:10px 0;padding:10px 12px;border:1px solid #dcdcde;border-radius:6px;background:#fbfaf8">
		<input type="hidden" name="yf_mega_present[<?php echo (int) $item_id; ?>]" value="1">
		<p style="margin:0 0 8px"><label><input type="checkbox" name="yf_mega[<?php echo (int) $item_id; ?>]" value="1" <?php checked( $on ); ?>> <b><?php esc_html_e( 'Mega menu', 'yalla-flora' ); ?></b> — <?php esc_html_e( 'show the sub-items as columns with a photo', 'yalla-flora' ); ?></label></p>
		<p style="margin:0 0 8px"><label><?php esc_html_e( 'Columns', 'yalla-flora' ); ?>
			<select name="yf_mega_cols[<?php echo (int) $item_id; ?>]">
				<?php foreach ( array( 2, 3, 4, 5 ) as $c ) : ?>
					<option value="<?php echo (int) $c; ?>" <?php selected( $cols ? $cols : 4, $c ); ?>><?php echo (int) $c; ?></option>
				<?php endforeach; ?>
			</select></label></p>
		<div class="yf-mega-img" data-yf-mega-img>
			<input type="hidden" name="yf_mega_image[<?php echo (int) $item_id; ?>]" value="<?php echo $img ? (int) $img : ''; ?>">
			<img src="<?php echo esc_url( (string) $src ); ?>" alt="" style="width:64px;height:80px;object-fit:cover;border-radius:32px 32px 4px 4px;vertical-align:middle;<?php echo $src ? '' : 'display:none'; ?>">
			<button type="button" class="button" data-yf-mega-pick><?php esc_html_e( 'Choose photo', 'yalla-flora' ); ?></button>
			<button type="button" class="button-link" data-yf-mega-rm <?php echo $img ? '' : 'hidden'; ?>><?php esc_html_e( 'Remove', 'yalla-flora' ); ?></button>
			<span class="description" style="display:block;margin-top:6px"><?php esc_html_e( 'The photo sits at the end of the panel; the item’s Description becomes its caption.', 'yalla-flora' ); ?></span>
		</div>
	</div>
	<?php
}
add_action( 'wp_nav_menu_item_custom_fields', 'yf_layout_menu_item_fields', 10, 3 );

/**
 * Saves the mega menu fields.
 *
 * @param int $menu_id Menu id.
 * @param int $item_id Item id.
 */
function yf_layout_menu_item_save( $menu_id, $item_id ) {
	// phpcs:disable WordPress.Security.NonceVerification.Missing -- verified just below.
	if ( ! isset( $_POST['yf_mega_present'][ $item_id ], $_POST['update-nav-menu-nonce'] ) ) {
		return;
	}
	if ( ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['update-nav-menu-nonce'] ) ), 'update-nav_menu' ) || ! current_user_can( 'edit_theme_options' ) ) {
		return;
	}
	$on   = ! empty( $_POST['yf_mega'][ $item_id ] );
	$cols = isset( $_POST['yf_mega_cols'][ $item_id ] ) ? absint( $_POST['yf_mega_cols'][ $item_id ] ) : 4;
	$img  = isset( $_POST['yf_mega_image'][ $item_id ] ) ? absint( $_POST['yf_mega_image'][ $item_id ] ) : 0;
	// phpcs:enable
	if ( $on ) {
		update_post_meta( $item_id, '_yf_mega', 1 );
	} else {
		delete_post_meta( $item_id, '_yf_mega' );
	}
	update_post_meta( $item_id, '_yf_mega_cols', max( 2, min( 5, $cols ) ) );
	if ( $img ) {
		update_post_meta( $item_id, '_yf_mega_image', $img );
	} else {
		delete_post_meta( $item_id, '_yf_mega_image' );
	}
}
add_action( 'wp_update_nav_menu_item', 'yf_layout_menu_item_save', 10, 2 );

/**
 * Media picker for the mega menu photo on the Menus screen.
 *
 * @param string $hook Screen.
 */
function yf_layout_menu_admin_assets( $hook ) {
	if ( 'nav-menus.php' !== $hook ) {
		return;
	}
	wp_enqueue_media();
	$js = "document.addEventListener('click',function(e){var p=e.target.closest('[data-yf-mega-pick]'),r=e.target.closest('[data-yf-mega-rm]');if(!p&&!r)return;e.preventDefault();var box=e.target.closest('[data-yf-mega-img]'),inp=box.querySelector('input'),img=box.querySelector('img'),rm=box.querySelector('[data-yf-mega-rm]');if(r){inp.value='';img.style.display='none';rm.hidden=true;return;}var f=wp.media({title:p.textContent,library:{type:'image'},multiple:false});f.on('select',function(){var a=f.state().get('selection').first().toJSON();inp.value=a.id;img.src=(a.sizes&&a.sizes.thumbnail?a.sizes.thumbnail.url:a.url);img.style.display='';rm.hidden=false;});f.open();});";
	wp_add_inline_script( 'media-editor', $js );
}
add_action( 'admin_enqueue_scripts', 'yf_layout_menu_admin_assets' );
