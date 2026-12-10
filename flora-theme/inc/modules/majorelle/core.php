<?php
/**
 * Majorelle: the template switch and the overrides of parts and templates.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers Majorelle with the templates (inc/core/templates.php).
 *
 * @param array $list Templates.
 * @return array
 */
function yf_mj_register_template( $list ) {
	$list['majorelle'] = array(
		'label' => __( 'Majorelle', 'yalla-flora' ),
		'dir'   => 'majorelle',
		'demo'  => 'mj-',
	);
	return $list;
}
add_filter( 'yf_templates', 'yf_mj_register_template' );

/**
 * Is Majorelle the template of this request?
 *
 * @return bool
 */
function yf_mj_active() {
	/**
	 * Whether the Majorelle template draws this request.
	 *
	 * @param bool $on On.
	 */
	return (bool) apply_filters( 'yf_mj_active', function_exists( 'yf_template' ) && 'majorelle' === yf_template() );
}

/**
 * Body classes.
 *
 * @param string[] $classes Classes.
 * @return string[]
 */
function yf_mj_body_class( $classes ) {
	if ( yf_mj_active() ) {
		$classes[] = 'mj';
	}
	return $classes;
}
add_filter( 'body_class', 'yf_mj_body_class' );

/**
 * The header: Majorelle draws its own over a full photograph only, and
 * keeps the delivery promise in its top line.
 *
 * @param array $state Header state.
 * @return array
 */
function yf_mj_header_state( $state ) {
	if ( ! yf_mj_active() ) {
		return $state;
	}
	$state['over'] = false;
	if ( is_front_page() ) {
		$first = yf_mj_page_sections( (int) get_queried_object_id() );
		$first = $first ? reset( $first ) : null;
		if ( $first && 'hero' === ( $first['type'] ?? '' ) && in_array( $first['style'] ?? 'full', array( 'full' ), true ) ) {
			$state['over'] = true;
		}
	}
	if ( 'strip' === ( $state['promise'] ?? '' ) ) {
		$state['promise'] = 'topbar';
		$state['topbar']  = (bool) yf_on( 'header.topbar' ) || $state['topbar'];
	}
	return $state;
}
add_filter( 'yf_header_state', 'yf_mj_header_state', 20 );

/**
 * Whether an image sits on a light or a dark ground (its four corners),
 * stored on the attachment as `_yf_mj_tone`: light | dark | photo. Product
 * photographs on white are then set on the paper with multiply, those on
 * black on an ink tile.
 *
 * @param int  $id    Attachment.
 * @param bool $fresh Measure again.
 * @return string
 */
function yf_mj_image_tone( $id, $fresh = false ) {
	$id   = (int) $id;
	$tone = $fresh ? '' : (string) get_post_meta( $id, '_yf_mj_tone', true );
	if ( '' !== $tone || ! $id ) {
		return $tone;
	}
	$tone = 'photo';
	$file = get_attached_file( $id );
	$meta = wp_get_attachment_metadata( $id );
	if ( is_array( $meta ) && ! empty( $meta['sizes']['thumbnail']['file'] ) && $file ) {
		$small = path_join( dirname( $file ), $meta['sizes']['thumbnail']['file'] );
		$file  = is_readable( $small ) ? $small : $file;
	}
	if ( $file && is_readable( $file ) && function_exists( 'imagecreatefromstring' ) ) {
		$img = @imagecreatefromstring( (string) file_get_contents( $file ) ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged,WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- local upload; unreadable formats just stay "photo".
		if ( $img ) {
			$w   = imagesx( $img );
			$h   = imagesy( $img );
			$lum = array();
			foreach ( array( array( 2, 2 ), array( $w - 3, 2 ), array( 2, $h - 3 ), array( $w - 3, $h - 3 ), array( (int) ( $w / 2 ), 2 ) ) as $p ) {
				$c     = imagecolorsforindex( $img, imagecolorat( $img, max( 0, $p[0] ), max( 0, $p[1] ) ) );
				$lum[] = ( $c['red'] * 299 + $c['green'] * 587 + $c['blue'] * 114 ) / 1000;
			}
			imagedestroy( $img );
			if ( min( $lum ) > 222 ) {
				$tone = 'light';
			} elseif ( max( $lum ) < 28 ) {
				$tone = 'dark';
			}
		}
	}
	update_post_meta( $id, '_yf_mj_tone', $tone );
	return $tone;
}

/**
 * New uploads are measured once.
 *
 * @param array $meta Metadata.
 * @param int   $id   Attachment.
 * @return array
 */
function yf_mj_measure_upload( $meta, $id ) {
	if ( wp_attachment_is_image( $id ) ) {
		delete_post_meta( $id, '_yf_mj_tone' );
		add_action(
			'shutdown',
			function () use ( $id ) {
				yf_mj_image_tone( $id );
			}
		);
	}
	return $meta;
}
add_filter( 'wp_generate_attachment_metadata', 'yf_mj_measure_upload', 20, 2 );

/**
 * Images carry their tone as a class (mj-tone-light | mj-tone-dark).
 *
 * @param array   $attr       Attributes.
 * @param WP_Post $attachment Attachment.
 * @return array
 */
function yf_mj_image_attr( $attr, $attachment ) {
	if ( yf_mj_active() && $attachment instanceof WP_Post ) {
		$tone = (string) get_post_meta( $attachment->ID, '_yf_mj_tone', true );
		if ( 'light' === $tone || 'dark' === $tone ) {
			$attr['class'] = trim( ( $attr['class'] ?? '' ) . ' mj-tone-' . $tone );
		}
	}
	return $attr;
}
add_filter( 'wp_get_attachment_image_attributes', 'yf_mj_image_attr', 20, 2 );

/**
 * Sections stored on a page (docs/MAJORELLE.md), when it isn't drawn by a
 * page builder.
 *
 * @param int $post_id Page.
 * @return array[]
 */
function yf_mj_page_sections( $post_id ) {
	$post_id = (int) $post_id;
	if ( ! $post_id ) {
		return array();
	}
	if ( function_exists( 'yf_layout_has_builder' ) && yf_layout_has_builder( $post_id ) ) {
		return array();
	}
	$s = get_post_meta( $post_id, '_yf_mj_sections', true );
	return is_array( $s ) ? array_values( array_filter( $s, 'is_array' ) ) : array();
}

/**
 * An inline SVG ornament from the Majorelle set.
 *
 * @param string $name      khatam | arch | rule | star | stem | dot.
 * @param string $css_class Class.
 * @return string
 */
function yf_mj_ornament( $name, $css_class = '' ) {
	$c = 'mj-orn mj-orn--' . $name . ( $css_class ? ' ' . $css_class : '' );
	switch ( $name ) {
		case 'khatam': // The eight-pointed star of zellige: two squares, one turned.
			return '<svg class="' . esc_attr( $c ) . '" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1"><rect x="20" y="20" width="60" height="60"/><rect x="20" y="20" width="60" height="60" transform="rotate(45 50 50)"/><circle cx="50" cy="50" r="12"/><path d="M50 8v12M50 80v12M8 50h12M80 50h12"/></g></svg>';
		case 'star':
			return '<svg class="' . esc_attr( $c ) . '" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1" d="M12 2l2.9 5.1L20 4l-3.1 5.1L22 12l-5.1 2.9L20 20l-5.1-3.1L12 22l-2.9-5.1L4 20l3.1-5.1L2 12l5.1-2.9L4 4l5.1 3.1z"/></svg>';
		case 'rule': // A hairline broken by a small star.
			return '<svg class="' . esc_attr( $c ) . '" viewBox="0 0 240 12" preserveAspectRatio="none" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke"><path d="M0 6h108M132 6h108"/><path d="M120 0l3 6-3 6-3-6z"/></g></svg>';
		case 'arch': // A Moorish horseshoe arch line.
			return '<svg class="' . esc_attr( $c ) . '" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke" d="M8 140V58C8 26 26 6 50 6s42 20 42 52v82"/></svg>';
		case 'stem':
			return '<svg class="' . esc_attr( $c ) . '" viewBox="0 0 40 120" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round"><path d="M20 118C20 80 18 46 22 6"/><path d="M20 78c-8-2-14-10-14-18 8 1 13 8 14 18zM21 54c7-3 12-10 12-18-7 2-11 9-12 18z"/><circle cx="22" cy="6" r="3"/></g></svg>';
		default:
			return '';
	}
}
