<?php
/**
 * Footer builder: layouts, columns (menus, text, contact, opening hours,
 * delivery cities, widgets), bottom row, back-to-top and the floating
 * WhatsApp button.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Footer layouts.
 *
 * @return array<string,string>
 */
function yf_layout_footer_layouts() {
	return array(
		'columns'   => __( 'Columns', 'yalla-flora' ),
		'editorial' => __( 'Editorial wordmark', 'yalla-flora' ),
		'minimal'   => __( 'Minimal', 'yalla-flora' ),
	);
}

/**
 * Footer column types.
 *
 * @return array<string,string>
 */
function yf_layout_footer_col_types() {
	return array(
		'menu'    => __( 'Menu', 'yalla-flora' ),
		'text'    => __( 'Text', 'yalla-flora' ),
		'contact' => __( 'Contact details', 'yalla-flora' ),
		'hours'   => __( 'Opening hours', 'yalla-flora' ),
		'cities'  => __( 'Delivery cities', 'yalla-flora' ),
		'social'  => __( 'Social links', 'yalla-flora' ),
		'widget'  => __( 'Widget area', 'yalla-flora' ),
	);
}

/**
 * Menus a footer column can show: theme locations and every saved menu.
 *
 * @return array<string,string>
 */
function yf_layout_menu_choices() {
	$out = array( '' => __( '— None —', 'yalla-flora' ) );
	foreach ( get_registered_nav_menus() as $loc => $name ) {
		/* translators: %s: menu location name. */
		$out[ 'loc:' . $loc ] = sprintf( __( 'Location: %s', 'yalla-flora' ), $name );
	}
	foreach ( wp_get_nav_menus() as $m ) {
		$out[ 'id:' . $m->term_id ] = $m->name;
	}
	return $out;
}

/**
 * The cities the shop delivers to: the enabled city zones of the delivery
 * module when there are any, else Footer › Delivery cities.
 *
 * @return string[]
 */
function yf_layout_delivery_cities() {
	if ( function_exists( 'yf_delivery_zones' ) ) {
		$list = array();
		$walk = static function ( $nodes ) use ( &$walk, &$list ) {
			foreach ( (array) $nodes as $n ) {
				if ( ! is_array( $n ) || empty( $n['enabled'] ) ) {
					continue;
				}
				if ( isset( $n['type'] ) && 'city' === $n['type'] && isset( $n['name'] ) ) {
					$name = trim( (string) yf_pick( $n['name'] ) );
					if ( '' !== $name ) {
						$list[] = $name;
					}
					continue;
				}
				if ( ! empty( $n['children'] ) ) {
					$walk( $n['children'] );
				}
			}
		};
		$walk( yf_delivery_zones() );
		if ( $list ) {
			return array_values( array_unique( $list ) );
		}
	}
	return yf_layout_lines( (string) yf_opt_t( 'footer.cities', '' ) );
}

/**
 * Opening hours lines.
 *
 * @return string[]
 */
function yf_layout_hours() {
	$lines = yf_layout_lines( (string) yf_opt_t( 'footer.hours', '' ) );
	if ( ! $lines ) {
		$one = trim( (string) yf_opt_t( 'store.hours', '' ) );
		$lines = '' !== $one ? array( $one ) : array();
	}
	return $lines;
}

/**
 * One footer column.
 *
 * @param array $col   Column row (type, title, menu, text).
 * @param int   $index Position (1-based) for widget areas.
 * @return string
 */
function yf_layout_footer_column( array $col, $index ) {
	$type  = isset( $col['type'] ) ? (string) $col['type'] : 'text';
	$title = trim( yf_pick( isset( $col['title'] ) ? $col['title'] : '' ) );
	$body  = '';
	switch ( $type ) {
		case 'menu':
			$body = yf_layout_menu_list( isset( $col['menu'] ) ? (string) $col['menu'] : '', 'yf-links' );
			break;
		case 'contact':
			$body = yf_layout_contact( array( 'hours' => false ) );
			break;
		case 'hours':
			$lines = yf_layout_hours();
			if ( $lines ) {
				$body = '<ul class="yf-hours">';
				foreach ( $lines as $l ) {
					$parts = preg_split( '/\s{2,}|\t/u', $l, 2 );
					$body .= '<li>' . ( 2 === count( $parts ) ? '<span>' . esc_html( $parts[0] ) . '</span><span>' . esc_html( $parts[1] ) . '</span>' : '<span>' . esc_html( $l ) . '</span>' ) . '</li>';
				}
				$body .= '</ul>';
			}
			break;
		case 'cities':
			$cities = yf_layout_delivery_cities();
			if ( $cities ) {
				$body = '<ul class="yf-cities">';
				foreach ( $cities as $c ) {
					$body .= '<li>' . esc_html( $c ) . '</li>';
				}
				$body .= '</ul>';
			}
			break;
		case 'social':
			$body = yf_layout_socials();
			break;
		case 'widget':
			$sidebar = 'yf-footer-' . max( 1, min( 4, (int) $index ) );
			if ( is_active_sidebar( $sidebar ) ) {
				ob_start();
				dynamic_sidebar( $sidebar );
				$body = (string) ob_get_clean();
			}
			break;
		default:
			$text = trim( yf_pick( isset( $col['text'] ) ? $col['text'] : '' ) );
			$body = '' !== $text ? '<p>' . esc_html( $text ) . '</p>' : '';
	}
	if ( '' === trim( $body ) ) {
		return '';
	}
	return '<div class="yf-fcol yf-fcol--' . esc_attr( $type ) . '">' . ( '' !== $title ? '<h2 class="yf-fcol__title">' . esc_html( $title ) . '</h2>' : '' ) . $body . '</div>';
}

/**
 * Every footer column.
 *
 * @return string
 */
function yf_layout_footer_columns() {
	$html = '';
	$i    = 0;
	foreach ( (array) yf_opt( 'footer.columns', array() ) as $col ) {
		if ( is_array( $col ) ) {
			++$i;
			$html .= yf_layout_footer_column( $col, $i );
		}
	}
	return $html;
}

/**
 * The copyright line.
 *
 * @return string
 */
function yf_layout_copyright() {
	return esc_html( yf_layout_vars( (string) yf_opt_t( 'footer.copyright', '© {year} {site}' ) ) );
}

/**
 * Floating WhatsApp button and back-to-top, in the footer.
 */
function yf_layout_floating() {
	if ( yf_on( 'footer.top' ) ) {
		echo '<button type="button" class="yf-totop" data-yf-top hidden aria-label="' . esc_attr__( 'Back to top', 'yalla-flora' ) . '">' . yf_icon( 'f-arrow-up', 20 ) . '</button>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG.
	}
	if ( yf_on( 'footer.wa' ) ) {
		$url = yf_layout_whatsapp_url( (string) yf_opt_t( 'footer.wa_msg', '' ) );
		if ( '' !== $url ) {
			$pos = 'start' === yf_opt( 'footer.wa_pos', 'end' ) ? 'start' : 'end';
			echo '<a class="yf-wa-float yf-wa-float--' . esc_attr( $pos ) . '" href="' . esc_url( $url ) . '" target="_blank" rel="noopener">' . yf_icon( 'f-whatsapp', 26 ) . '<span class="yf-wa-float__label">' . esc_html__( 'Order on WhatsApp', 'yalla-flora' ) . '</span></a>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG.
		}
	}
}
add_action( 'wp_footer', 'yf_layout_floating', 5 );
