<?php
/**
 * Majorelle: the navigation walker with the image mega menu. A top item
 * marked "mega" (Appearance › Menus, `_yf_mega`) opens a panel: its
 * children are columns of links, and a framed arch beside them shows the
 * photograph of the link under the pointer or the keyboard focus
 * (category photo, page photo, or the item's own `_yf_mega_image`).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Walker for the Majorelle header and drawer.
 */
class YF_MJ_Walker extends Walker_Nav_Menu {

	/**
	 * Current top item when it is a mega panel.
	 *
	 * @var WP_Post|null
	 */
	private $mega = null;

	/**
	 * Draw mega panels (off in the drawer).
	 *
	 * @var bool
	 */
	private $allow_mega;

	/**
	 * First image of the open panel.
	 *
	 * @var string
	 */
	private $first = '';

	/**
	 * Constructor.
	 *
	 * @param bool $allow_mega Mega panels.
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
			$this->first = '';
			$output     .= '<div class="mj-mega" data-mj-mega><div class="mj-wrap mj-mega__in"><ul class="mj-mega__cols">';
			return;
		}
		$output .= '<ul class="' . ( $this->mega && 1 === $depth ? 'mj-mega__links' : 'mj-nav__sub' ) . '">';
	}

	/**
	 * Closes a submenu; a mega panel ends with its picture.
	 *
	 * @param string   $output Output.
	 * @param int      $depth  Depth.
	 * @param stdClass $args   Args.
	 */
	public function end_lvl( &$output, $depth = 0, $args = null ) {
		if ( 0 === $depth && $this->mega ) {
			$cap     = trim( (string) $this->mega->description );
			$output .= '</ul><a class="mj-mega__feature" href="' . esc_url( $this->mega->url ) . '" tabindex="-1" aria-hidden="true"><span class="mj-mega__frame">' . $this->first . '</span><span class="mj-mega__cap">' . esc_html( '' !== $cap ? $cap : wp_strip_all_tags( $this->mega->title ) ) . yf_mj_arrow() . '</span></a></div></div>';
			return;
		}
		$output .= '</ul>';
	}

	/**
	 * The picture of a menu item: its category's, its page's, or its own.
	 *
	 * @param WP_Post $item Item.
	 * @return int
	 */
	private function image_of( $item ) {
		$own = (int) get_post_meta( $item->ID, '_yf_mega_image', true );
		if ( $own ) {
			return $own;
		}
		if ( 'taxonomy' === $item->type && in_array( $item->object, array( 'product_cat', 'product_tag' ), true ) ) {
			$t = get_term( (int) $item->object_id, $item->object );
			if ( $t instanceof WP_Term ) {
				$id = (int) get_term_meta( $t->term_id, 'thumbnail_id', true );
				return $id ? $id : yf_mj_term_cover( $t );
			}
		}
		if ( 'post_type' === $item->type ) {
			return (int) get_post_thumbnail_id( (int) $item->object_id );
		}
		return 0;
	}

	/**
	 * Opens an item.
	 *
	 * @param string   $output            Output.
	 * @param WP_Post  $data_object       Item.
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
		$li      = array( 'mj-nav__item', 'mj-nav__item--d' . (int) $depth, 'yf-nav__item' );
		if ( $has_sub ) {
			$li[] = 'has-sub';
		}
		if ( 0 === $depth && $this->mega ) {
			$li[] = 'has-mega';
		}
		if ( $current || array_intersect( array( 'current-menu-ancestor', 'current-menu-parent', 'current_page_ancestor' ), $classes ) ) {
			$li[] = 'is-current';
		}
		$atts = array(
			'class'        => 'mj-nav__link yf-nav__link',
			'href'         => ! empty( $item->url ) ? $item->url : '',
			'target'       => ! empty( $item->target ) ? $item->target : '',
			'rel'          => '_blank' === $item->target ? 'noopener' : '',
			'aria-current' => $current ? 'page' : '',
		);
		$img  = '';
		if ( $this->mega && $depth >= 1 ) {
			$aid = $this->image_of( $item );
			if ( $aid ) {
				$src = wp_get_attachment_image_src( $aid, 'yf-arch' );
				if ( $src ) {
					$atts['data-mj-img'] = $src[0];
					if ( '' === $this->first ) {
						$this->first = wp_get_attachment_image(
							$aid,
							'yf-arch',
							false,
							array(
								'class'   => 'mj-mega__img',
								'loading' => 'lazy',
								'alt'     => '',
								'sizes'   => '320px',
							)
						);
					}
				}
			}
		}
		/** This filter is documented in wp-includes/class-walker-nav-menu.php */
		$atts  = apply_filters( 'nav_menu_link_attributes', $atts, $item, $args, $depth );
		$attrs = '';
		foreach ( (array) $atts as $name => $value ) {
			if ( is_scalar( $value ) && '' !== (string) $value ) {
				$attrs .= ' ' . esc_attr( $name ) . '="' . ( 'href' === $name || 'data-mj-img' === $name ? esc_url( $value ) : esc_attr( $value ) ) . '"';
			}
		}
		/** This filter is documented in wp-includes/post-template.php */
		$title = apply_filters( 'the_title', $item->title, $item->ID );
		/** This filter is documented in wp-includes/class-walker-nav-menu.php */
		$title = apply_filters( 'nav_menu_item_title', $title, $item, $args, $depth );

		$output .= '<li class="' . esc_attr( implode( ' ', array_unique( $li ) ) ) . '">';
		if ( $this->mega && 1 === $depth ) {
			$output .= '<a' . $attrs . ' data-mj-col><span class="mj-mega__head">' . $title . '</span></a>';
			return;
		}
		$output .= '<a' . $attrs . '><span>' . $title . '</span></a>';
		if ( $has_sub && ! ( $this->mega && $depth >= 1 ) ) {
			/* translators: %s: menu item title. */
			$label   = sprintf( __( 'Show the %s menu', 'yalla-flora' ), wp_strip_all_tags( $title ) );
			$output .= '<button type="button" class="mj-nav__caret yf-nav__caret" aria-expanded="false" aria-label="' . esc_attr( $label ) . '"><svg viewBox="0 0 10 6" aria-hidden="true" focusable="false"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.2"/></svg></button>';
		}
	}

	/**
	 * Closes an item.
	 *
	 * @param string   $output      Output.
	 * @param WP_Post  $data_object Item.
	 * @param int      $depth       Depth.
	 * @param stdClass $args        Args.
	 */
	public function end_el( &$output, $data_object, $depth = 0, $args = null ) {
		$output .= '</li>';
	}
}

/**
 * A menu location with the Majorelle walker.
 *
 * @param string $location Location.
 * @param array  $args     class, mega (bool), depth.
 * @return string
 */
function yf_mj_nav( $location, array $args = array() ) {
	$a = wp_parse_args(
		$args,
		array(
			'class' => 'mj-nav__list',
			'mega'  => true,
			'depth' => 0,
		)
	);
	if ( ! has_nav_menu( $location ) ) {
		if ( 'mobile' === $location && has_nav_menu( 'primary' ) ) {
			$location = 'primary';
		} else {
			$html = function_exists( 'yf_layout_nav_fallback' ) ? yf_layout_nav_fallback() : '';
			return '' === $html ? '' : '<ul class="' . esc_attr( $a['class'] ) . '">' . str_replace( array( 'yf-nav__item', 'yf-nav__link' ), array( 'mj-nav__item yf-nav__item', 'mj-nav__link yf-nav__link' ), $html ) . '</ul>';
		}
	}
	return (string) wp_nav_menu(
		array(
			'theme_location' => $location,
			'container'      => false,
			'menu_class'     => $a['class'],
			'items_wrap'     => '<ul class="%2$s">%3$s</ul>',
			'depth'          => (int) $a['depth'],
			'walker'         => new YF_MJ_Walker( $a['mega'] ),
			'fallback_cb'    => false,
			'echo'           => false,
		)
	);
}
