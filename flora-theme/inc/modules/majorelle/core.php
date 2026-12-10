<?php
/**
 * Majorelle: the template switch and the overrides of parts and templates.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Is Majorelle the template of this request? (Flora Admin › Design ›
 * Template; an administrator can preview the other template with
 * ?yf_template=majorelle|atelier.)
 *
 * @return bool
 */
function yf_mj_active() {
	static $on = null;
	if ( null !== $on && did_action( 'wp' ) ) {
		return $on;
	}
	$tpl = (string) yf_opt( 'design.template', 'atelier' );
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only preview switch for administrators.
	if ( isset( $_GET['yf_template'] ) && did_action( 'init' ) && current_user_can( 'edit_theme_options' ) ) {
		$tpl = sanitize_key( wp_unslash( $_GET['yf_template'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	}
	/**
	 * Whether the Majorelle template draws this request.
	 *
	 * @param bool $on On.
	 */
	$on = (bool) apply_filters( 'yf_mj_active', 'majorelle' === $tpl );
	return $on;
}

/**
 * The part path Majorelle has for a part, if any.
 *
 * @param string $slug Path under template-parts/ without .php.
 * @return string
 */
function yf_mj_part_slug( $slug ) {
	if ( ! yf_mj_active() || 0 === strpos( $slug, 'majorelle/' ) ) {
		return $slug;
	}
	return is_readable( YF_DIR . 'template-parts/majorelle/' . $slug . '.php' ) ? 'majorelle/' . $slug : $slug;
}
add_filter( 'yf_part_slug', 'yf_mj_part_slug' );

/**
 * Page templates: template-parts/majorelle/templates/<file> for the theme's
 * own templates, template-parts/majorelle/woocommerce/<file> for WooCommerce's.
 *
 * @param string $template Chosen template.
 * @return string
 */
function yf_mj_template_include( $template ) {
	if ( ! yf_mj_active() || ! is_string( $template ) || '' === $template ) {
		return $template;
	}
	$file  = wp_normalize_path( $template );
	$theme = wp_normalize_path( YF_DIR );
	$rel   = '';
	if ( 0 === strpos( $file, $theme ) ) {
		$rel = substr( $file, strlen( $theme ) );
	} elseif ( yf_wc() && 0 === strpos( $file, wp_normalize_path( WC()->plugin_path() . '/templates/' ) ) ) {
		$rel = 'woocommerce/' . substr( $file, strlen( wp_normalize_path( WC()->plugin_path() . '/templates/' ) ) );
	}
	if ( '' === $rel || 0 === strpos( $rel, 'template-parts/' ) ) {
		return $template;
	}
	$cand = 0 === strpos( $rel, 'woocommerce/' ) ? 'template-parts/majorelle/' . $rel : 'template-parts/majorelle/templates/' . $rel;
	return is_readable( YF_DIR . $cand ) ? YF_DIR . $cand : $template;
}
add_filter( 'template_include', 'yf_mj_template_include', 1000 );

/**
 * WooCommerce templates (cart, checkout, account, loop…), except emails.
 *
 * @param string $template      Located template.
 * @param string $template_name Name like "cart/cart.php".
 * @return string
 */
function yf_mj_wc_template( $template, $template_name ) {
	if ( ! yf_mj_active() || 0 === strpos( (string) $template_name, 'emails/' ) ) {
		return $template;
	}
	$cand = YF_DIR . 'template-parts/majorelle/woocommerce/' . ltrim( (string) $template_name, '/' );
	return is_readable( $cand ) ? $cand : $template;
}
add_filter( 'wc_get_template', 'yf_mj_wc_template', 20, 2 );

/**
 * WooCommerce template parts (content-product.php…).
 *
 * @param string $template Located part.
 * @param string $slug     Slug.
 * @param string $name     Name.
 * @return string
 */
function yf_mj_wc_template_part( $template, $slug, $name ) {
	if ( ! yf_mj_active() ) {
		return $template;
	}
	$cand = YF_DIR . 'template-parts/majorelle/woocommerce/' . $slug . ( $name ? '-' . $name : '' ) . '.php';
	return is_readable( $cand ) ? $cand : $template;
}
add_filter( 'wc_get_template_part', 'yf_mj_wc_template_part', 20, 3 );

/**
 * Body classes.
 *
 * @param string[] $classes Classes.
 * @return string[]
 */
function yf_mj_body_class( $classes ) {
	if ( yf_mj_active() ) {
		$classes[] = 'yf-tpl-majorelle';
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
