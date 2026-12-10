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
		if ( function_exists( 'yf_layout_header_state' ) && ! empty( yf_layout_header_state()['over'] ) ) {
			$classes[] = 'mj-over';
		}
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
	// The glass bar floats over a stage hero; its clock carries the promise.
	$state['over']    = false;
	$state['topbar']  = false;
	$state['promise'] = 'off';
	if ( is_front_page() && function_exists( 'yf_mj_home_visible' ) ) {
		$vis = yf_mj_home_visible();
		if ( $vis && 'stage' === $vis[0] ) {
			$state['over'] = true;
		}
	} elseif ( is_singular() ) {
		$first = yf_mj_page_sections( (int) get_queried_object_id() );
		$first = $first ? reset( $first ) : null;
		// Only a full photograph runs under the glass bar; other heroes keep their crumbs clear.
		if ( $first && ( 'stage' === ( $first['type'] ?? '' ) || ( 'hero' === ( $first['type'] ?? '' ) && 'full' === ( $first['style'] ?? 'full' ) ) ) ) {
			$state['over'] = true;
		}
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
 * The header's same-day clock, from Delivery settings: until when an order
 * still leaves today. The page may be cached, so the script counts from the
 * timestamp and turns to "tomorrow" by itself once it passes.
 *
 * @return array{on:bool,until:int,cutoff:string,next:bool}
 */
function yf_mj_clock() {
	$out = array(
		'on'     => false,
		'until'  => 0,
		'cutoff' => '',
		'next'   => false,
	);
	if ( ! function_exists( 'yf_delivery_rules' ) || ! function_exists( 'yf_delivery_day' ) ) {
		return $out;
	}
	$r            = yf_delivery_rules();
	$now          = yf_now();
	$out['next']  = ! empty( $r['next_day'] );
	$cut          = (string) $r['cutoff'];
	$out['cutoff'] = $cut;
	if ( empty( $r['same_day'] ) || '' === $cut ) {
		return $out;
	}
	$day = yf_delivery_day( $now->format( 'Y-m-d' ), null, $now, false );
	if ( empty( $day['open'] ) ) {
		return $out;
	}
	$out['on']    = true;
	$out['until'] = $now->setTime( (int) substr( $cut, 0, 2 ), (int) substr( $cut, 3, 2 ) )->getTimestamp();
	return $out;
}

/**
 * Time left until a timestamp, as "2h 28m" (Western digits, §10).
 *
 * @param int $until Unix time.
 * @return string
 */
function yf_mj_clock_left( $until ) {
	$m = max( 0, (int) floor( ( (int) $until - time() ) / 60 ) );
	return $m >= 60
		/* translators: 1: hours, 2: minutes (short units, e.g. "2h 28m"). */
		? sprintf( __( '%1$dh %2$dm', 'yalla-flora' ), intdiv( $m, 60 ), $m % 60 )
		/* translators: %d: minutes (short unit, e.g. "28m"). */
		: sprintf( __( '%dm', 'yalla-flora' ), $m );
}

/**
 * The wordmark: the shop's logo image when one is set, else its name set as
 * the bold / hairline pair ("kech" heavy and condensed, "flora" hairline).
 *
 * @param string $context header | footer.
 * @return string
 */
function yf_mj_wordmark( $context = 'header' ) {
	if ( 'header' === $context && function_exists( 'yf_layout_logo' ) && ( has_custom_logo() || (int) yf_opt( 'header.logo', 0 ) ) ) {
		return yf_layout_logo( 'header' );
	}
	$name = function_exists( 'yf_layout_shop_name' ) ? yf_layout_shop_name() : get_bloginfo( 'name' );
	$name = trim( (string) $name );
	$bits = preg_split( '/\s+/u', $name, 2 );
	$word = '<b>' . esc_html( $bits[0] ) . '</b>' . ( isset( $bits[1] ) ? '<i>' . esc_html( $bits[1] ) . '</i>' : '' );
	if ( 'header' !== $context ) {
		return '<span class="mj-word mj-word--' . esc_attr( $context ) . '" lang="' . esc_attr( preg_match( '/\p{Arabic}/u', $name ) ? 'ar' : 'en' ) . '">' . $word . '</span>';
	}
	return '<a class="mj-word yf-logo" href="' . esc_url( home_url( '/' ) ) . '" rel="home"><span class="mj-sr">' . esc_html( $name ) . '</span><span aria-hidden="true">' . $word . '</span></a>';
}

/**
 * Numbers stay in Western digits in every language (LIGHT-STAGE §10):
 * prices, counts and countdowns are set in the mono face.
 *
 * @param string $formatted Formatted number.
 * @return string
 */
function yf_mj_western_digits( $formatted ) {
	if ( ! yf_mj_active() ) {
		return $formatted;
	}
	return strtr( (string) $formatted, array( '٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4', '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9', '٫' => '.', '٬' => ',' ) );
}
add_filter( 'number_format_i18n', 'yf_mj_western_digits', 99 );
add_filter( 'woocommerce_price_format', 'yf_mj_western_digits', 99 );
add_filter( 'formatted_woocommerce_price', 'yf_mj_western_digits', 99 );

/**
 * Majorelle never opens a popup on the first screen: a timed or immediate
 * popup waits at least 25 seconds (the shop may set longer in Marketing),
 * and the basket reminder keeps its exit intent. Previews are left alone.
 *
 * @param array $cfg     Browser-side settings.
 * @param array $p       Popup.
 * @param bool  $preview Preview.
 * @return array
 */
function yf_mj_popup_patience( $cfg, $p, $preview ) {
	if ( $preview || ! yf_mj_active() ) {
		return $cfg;
	}
	if ( 'now' === $cfg['trigger'] || 'delay' === $cfg['trigger'] ) {
		$cfg['trigger'] = 'delay';
		$cfg['delay']   = max( 25, (int) $cfg['delay'] );
	} elseif ( 'scroll' === $cfg['trigger'] ) {
		$cfg['scroll'] = max( 50, (int) $cfg['scroll'] );
	}
	return $cfg;
}
add_filter( 'yf_popup_config', 'yf_mj_popup_patience', 10, 3 );
