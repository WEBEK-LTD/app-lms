<?php
/**
 * Yalla Editor page data drawn as HTML and CSS.
 *
 * Page data: array( 'v' => 1, 'els' => elements, 'page' => page settings ).
 * An element: array( 'id' => 'a1b2c3', 't' => 'c' (container) | 'w' (widget),
 * 'w' => widget name, 's' => settings, 'c' => children (containers) ).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * An element's CSS selector.
 *
 * @param string $id Element id.
 * @return string
 */
function yalla_editor_selector( $id ) {
	return '.ye-el.ye-el-' . $id;
}

/**
 * Draws elements.
 *
 * @param array $els Elements (clean).
 * @param array $ctx Context: edit (bool), post (int); 'script' is set when a
 *                   widget needs the front-end script.
 * @return string HTML.
 */
function yalla_editor_render_els( array $els, array &$ctx ) {
	$out = '';
	foreach ( $els as $node ) {
		$out .= yalla_editor_render_node( $node, $ctx );
	}
	return $out;
}

/**
 * Draws one element.
 *
 * @param array $node Element (clean).
 * @param array $ctx  Context.
 * @return string HTML.
 */
function yalla_editor_render_node( array $node, array &$ctx ) {
	$def = yalla_editor_def( $node );
	if ( ! $def || empty( $node['id'] ) ) {
		return '';
	}
	$s       = yalla_editor_settings( $def, $node );
	$id      = (string) $node['id'];
	$edit    = ! empty( $ctx['edit'] );
	$classes = array( 'ye-el', 'ye-el-' . $id );
	foreach ( array( 'd', 't', 'm' ) as $dev ) {
		if ( 'yes' === $s[ '_hide_' . $dev ] ) {
			$classes[] = 'ye-hide-' . $dev;
		}
	}
	foreach ( preg_split( '/\s+/', (string) $s['_class'] ) as $cls ) {
		$cls = sanitize_html_class( $cls );
		if ( '' !== $cls ) {
			$classes[] = $cls;
		}
	}
	$attrs = '';
	$cssid = (string) $s['_cssid'];
	if ( preg_match( '/^[A-Za-z][\w-]{0,63}$/', $cssid ) ) {
		$attrs .= ' id="' . esc_attr( $cssid ) . '"';
	}
	if ( $edit ) {
		$attrs .= ' data-ye-id="' . esc_attr( $id ) . '"';
	}

	if ( 'c' === $node['t'] ) {
		$classes[] = 'ye-con';
		$classes[] = 'boxed' === $s['width_in'] ? 'ye-con-boxed' : 'ye-con-full';
		if ( 'free' === $s['arrange'] ) {
			// Free: each element at its own place (front.css); on mobile they
			// stand one under the other unless the container keeps them.
			$classes[] = 'ye-con-free';
			if ( 'yes' === $s['free_m'] ) {
				$classes[] = 'ye-free-m';
			}
		} elseif ( 'grid' === $s['layout'] ) {
			$classes[] = 'ye-con-grid';
		}
		$kids  = isset( $node['c'] ) && is_array( $node['c'] ) ? yalla_editor_render_els( $node['c'], $ctx ) : '';
		$tag   = in_array( $s['tag'], array( 'div', 'section', 'header', 'footer', 'article', 'aside', 'nav' ), true ) ? $s['tag'] : 'div';
		$link  = '';
		$inner = '<div class="ye-con-in">' . $kids . '</div>';
		if ( ! empty( $s['link']['url'] ) && ! $edit ) {
			$link = yalla_editor_link_open( $s['link'], 'ye-con-link' ) . '<span class="screen-reader-text">' . esc_html( (string) $s['_title'] ) . '</span></a>';
		}
		if ( $edit ) {
			$attrs .= ' data-ye-type="container"';
		}
		return '<' . $tag . ' class="' . esc_attr( implode( ' ', $classes ) ) . '"' . $attrs . '>' . $inner . $link . '</' . $tag . '>';
	}

	$classes[] = 'ye-w';
	$classes[] = 'ye-w-' . $node['w'];
	if ( ! empty( $def['script'] ) ) {
		$ctx['script'] = true;
	}
	if ( $edit ) {
		$attrs .= ' data-ye-type="' . esc_attr( $node['w'] ) . '"';
	}
	// Widgets that list posts, products or people: only so many on one request.
	$html = yalla_editor_lists_posts( $node['w'] ) && ! yalla_editor_query_ok() ? '' : (string) call_user_func( $def['render'], $s, $ctx + array( 'id' => $id ) );
	if ( '' === trim( $html ) ) {
		if ( ! $edit ) {
			return '';
		}
		$html = '<div class="ye-empty">' . yalla_theme_icon( $def['icon'], 22 ) . '<span>' . esc_html( $def['title'] ) . '</span></div>';
	}
	// A classic section on the Yalla Academy look: its styles belong to the
	// classic looks, so the editor says so above it.
	if ( $edit && 0 === strpos( $node['w'], 'yalla-' ) && function_exists( 'yalla_ac_active' ) && yalla_ac_active() ) {
		$html = '<div class="ye-look-note">' . yalla_theme_icon( 'info', 16 ) . '<span>' . esc_html__( 'This section is made for the classic looks. On Yalla Academy, use the Yalla Academy sections.', 'yalla' ) . '</span></div>' . $html;
	}
	return '<div class="' . esc_attr( implode( ' ', $classes ) ) . '"' . $attrs . '>' . $html . '</div>';
}

/**
 * Whether a widget lists posts, products or people (a database query).
 *
 * @param string $name Widget.
 * @return bool
 */
function yalla_editor_lists_posts( $name ) {
	return in_array( $name, array( 'yalla-courses', 'yalla-instructors', 'yalla-shop', 'yalla-journal', 'yalla-why', 'yalla-course-categories', 'yac-program', 'yac-courses', 'yac-products', 'yac-posts' ), true );
}

/**
 * Counts one more list of posts on this page; false once there are too
 * many (YALLA_EDITOR_MAX_QUERIES).
 *
 * @param bool $reset Start counting again (a new page is drawn).
 * @return bool
 */
function yalla_editor_query_ok( $reset = false ) {
	static $n = 0;
	if ( $reset ) {
		$n = 0;
		return true;
	}
	++$n;
	return $n <= YALLA_EDITOR_MAX_QUERIES;
}

/**
 * Opens a link from a url setting.
 *
 * @param array  $url       Clean url setting.
 * @param string $css_class Class.
 * @param string $extra     Extra attributes (escaped).
 * @return string
 */
function yalla_editor_link_open( array $url, $css_class = '', $extra = '' ) {
	$rel = array();
	$out = '<a href="' . esc_url( $url['url'], array( 'http', 'https', 'mailto', 'tel' ) ) . '"';
	if ( 0 === strpos( $url['url'], '#' ) ) {
		$out = '<a href="' . esc_attr( $url['url'] ) . '"';
	}
	if ( ! empty( $url['blank'] ) ) {
		$out  .= ' target="_blank"';
		$rel[] = 'noopener';
	}
	if ( ! empty( $url['nofollow'] ) ) {
		$rel[] = 'nofollow';
	}
	if ( $rel ) {
		$out .= ' rel="' . esc_attr( implode( ' ', $rel ) ) . '"';
	}
	if ( $css_class ) {
		$out .= ' class="' . esc_attr( $css_class ) . '"';
	}
	return $out . $extra . '>';
}

/**
 * Wraps markup in a link when the setting has one.
 *
 * @param string $html      Markup (escaped).
 * @param mixed  $url       Url setting.
 * @param string $css_class Class of the link.
 * @return string
 */
function yalla_editor_maybe_link( $html, $url, $css_class = '' ) {
	if ( ! is_array( $url ) || empty( $url['url'] ) ) {
		return $html;
	}
	return yalla_editor_link_open( $url, $css_class ) . $html . '</a>';
}

/**
 * The CSS of elements (and their children).
 *
 * @param array $els   Elements (clean).
 * @param array $rules Rules so far.
 * @return array Rules.
 */
function yalla_editor_collect_css( array $els, array $rules = array() ) {
	foreach ( $els as $node ) {
		$def = yalla_editor_def( $node );
		if ( ! $def || empty( $node['id'] ) ) {
			continue;
		}
		$s   = yalla_editor_settings( $def, $node );
		$one = yalla_editor_element_css( $def['controls'], $s, yalla_editor_selector( (string) $node['id'] ) );
		foreach ( $one as $media => $by_sel ) {
			foreach ( $by_sel as $sel => $decl ) {
				$rules[ $media ][ $sel ] = ( isset( $rules[ $media ][ $sel ] ) ? $rules[ $media ][ $sel ] : '' ) . $decl;
			}
		}
		if ( ! empty( $node['c'] ) && is_array( $node['c'] ) ) {
			$rules = yalla_editor_collect_css( $node['c'], $rules );
		}
	}
	return $rules;
}

/**
 * A page's CSS.
 *
 * @param array $data Page data (clean).
 * @return string
 */
function yalla_editor_page_css( array $data ) {
	return yalla_editor_css_text( yalla_editor_collect_css( isset( $data['els'] ) ? (array) $data['els'] : array() ) );
}

/**
 * Whether any element on the page needs the front-end script.
 *
 * @param array $els Elements.
 * @return bool
 */
function yalla_editor_needs_script( array $els ) {
	foreach ( $els as $node ) {
		$def = yalla_editor_def( $node );
		if ( $def && ! empty( $def['script'] ) ) {
			return true;
		}
		if ( ! empty( $node['c'] ) && yalla_editor_needs_script( (array) $node['c'] ) ) {
			return true;
		}
	}
	return false;
}

/**
 * The whole page.
 *
 * @param array $data Page data (clean).
 * @param array $ctx  Context.
 * @return string
 */
function yalla_editor_render_page( array $data, array &$ctx ) {
	$els = isset( $data['els'] ) ? (array) $data['els'] : array();
	return '<div class="ye-page"' . ( ! empty( $ctx['edit'] ) ? ' data-ye-root' : '' ) . '>' . yalla_editor_render_els( $els, $ctx ) . '</div>';
}

/**
 * The CSS of the global colours (the theme's own, then the site's).
 *
 * @return string
 */
function yalla_editor_kit_css() {
	$out = '';
	foreach ( yalla_editor_kit_colors() as $c ) {
		if ( ! empty( $c['v'] ) && 0 !== strpos( $c['v'], 'var(' ) ) {
			$v = yalla_editor_clean_color( $c['v'] );
			if ( '' !== $v && 0 !== strpos( $v, 'g:' ) ) {
				$out .= '--ye-g-' . $c['k'] . ':' . $v . ';';
			}
		}
	}
	return $out ? ':root{' . $out . '}' : '';
}
