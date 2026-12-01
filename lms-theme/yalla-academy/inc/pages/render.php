<?php
/**
 * Yalla Academy pages: section model and the two output formats (blocks and Elementor data).
 *
 * A page is a list of sections. A section is either one theme widget (yac-hero, yac-program, …)
 * or a grid of columns holding items (raw HTML, an image slot, a gallery slot or a theme widget).
 * The same list is written as Elementor JSON when Elementor is active, and as blocks otherwise.
 *
 * Section keys: id, bg (white|mist|panel), pad ([top, bottom] px), cls, widget + settings,
 *               cols ([ [ 'w' => %, 'cls' => '', 'pad' => px, 'items' => [ … ] ], … ]), panel (bool), gap (px).
 * Item keys:    html | image ([ 'alt', 'ratio' ]) | gallery ([ 'label', 'layout' ]) | widget + settings.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Language of the pages being built: en or ar (the template import's language).
 *
 * @param string|null $set Set it, or null to read.
 * @return string
 */
function yacp_lang( $set = null ) {
	static $lang = null;
	if ( null !== $set ) {
		$lang = 'ar' === $set ? 'ar' : 'en';
	}
	if ( null === $lang ) {
		$lang = 0 === strpos( determine_locale(), 'ar' ) ? 'ar' : 'en';
	}
	return $lang;
}

/**
 * A page text in the language being built.
 *
 * @param string $en English.
 * @param string $ar Arabic.
 * @return string
 */
function yacp_t( $en, $ar ) {
	return 'ar' === yacp_lang() ? $ar : $en;
}

/*
---------------------------------------------------------------------------
 * Small HTML helpers used by the page content.
 * -------------------------------------------------------------------------
 */

/**
 * Theme icon (empty when the theme is not active).
 *
 * @param string $name Icon.
 * @param int    $size Size.
 * @return string
 */
function yacp_icon( $name, $size = 18 ) {
	if ( function_exists( 'yalla_ac_icon' ) ) {
		return yalla_ac_icon( $name, $size );
	}
	if ( 'check' === $name ) {
		return '<svg width="' . (int) $size . '" height="' . (int) $size . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
	}
	return '';
}

/**
 * Check-mark list.
 *
 * @param string[] $items Items (may contain inline HTML).
 * @param string   $cls   Extra class.
 * @return string
 */
function yacp_list( $items, $cls = '' ) {
	$out = '<ul class="yacp-list ' . esc_attr( $cls ) . '">';
	foreach ( $items as $item ) {
		$out .= '<li>' . yacp_icon( 'check', 16 ) . '<span>' . wp_kses_post( $item ) . '</span></li>';
	}
	return $out . '</ul>';
}

/**
 * Section heading in the theme's markup (.yac-heading).
 *
 * @param string $kicker Small red label.
 * @param string $title  Title.
 * @param string $dim    Grey part of the title.
 * @param string $text   Intro text (left, under the title).
 * @param string $right  Right-hand HTML.
 * @param string $tag    h1|h2|h3.
 * @return string
 */
function yacp_heading( $kicker, $title, $dim = '', $text = '', $right = '', $tag = 'h2' ) {
	$out = '<div class="yac-heading"><div class="yac-heading__main">';
	if ( $kicker ) {
		$out .= '<p class="yac-kicker">' . esc_html( $kicker ) . '</p>';
	}
	$out .= '<' . $tag . ' class="yac-title">' . esc_html( $title ) . ( $dim ? ' <span class="yac-dim">' . esc_html( $dim ) . '</span>' : '' ) . '</' . $tag . '>';
	if ( $text ) {
		$out .= '<p class="yac-heading__text">' . wp_kses_post( $text ) . '</p>';
	}
	$out .= '</div>' . $right . '</div>';
	return $out;
}

/**
 * A price in the store currency, with the second currency line (the
 * [yac_price] shortcode, so it follows the store and the Customizer).
 *
 * @param float  $amount Amount.
 * @param string $label  Small label above the price.
 * @return string
 */
function yacp_price( $amount, $label = '' ) {
	$out = '<div class="yacp-price">';
	if ( $label ) {
		$out .= '<small class="yacp-price__l">' . esc_html( $label ) . '</small>';
	}
	return $out . '[yac_price amount="' . esc_attr( (string) (float) $amount ) . '"]</div>';
}

/**
 * Button.
 *
 * @param string $text  Label.
 * @param string $url   URL.
 * @param string $kind  red|navy|outline|ghost.
 * @param bool   $arrow Arrow icon.
 * @param string $extra Extra classes.
 * @return string
 */
function yacp_btn( $text, $url, $kind = 'red', $arrow = false, $extra = '' ) {
	$map = array(
		'red'     => 'yac-btn--red',
		'navy'    => 'yac-btn--navy',
		'outline' => 'yac-btn--outline',
		'ghost'   => 'yac-btn--ghost-light',
	);
	$cls = 'yac-btn ' . ( $map[ $kind ] ?? 'yac-btn--red' ) . ( $extra ? ' ' . $extra : '' );
	$ext = 0 === strpos( $url, 'http' ) && false === strpos( $url, home_url() );
	return '<a class="' . esc_attr( $cls ) . '" href="' . esc_url( $url ) . '"' . ( $ext ? ' target="_blank" rel="noopener"' : '' ) . '>' . esc_html( $text ) . ( $arrow ? ' ' . yacp_icon( 'arrow', 16 ) : '' ) . '</a>';
}

/**
 * Elementor-style URL value.
 *
 * @param string $url URL.
 * @return array
 */
function yacp_link( $url ) {
	return array(
		'url'         => $url,
		'is_external' => '',
		'nofollow'    => '',
	);
}

/**
 * Random Elementor element id.
 *
 * @return string
 */
function yacp_eid() {
	return substr( md5( uniqid( '', true ) . wp_rand() ), 0, 7 );
}

/**
 * Give repeater rows an _id (Elementor needs one per row).
 *
 * @param array $rows Rows.
 * @return array
 */
function yacp_rows( $rows ) {
	foreach ( $rows as $i => $row ) {
		$rows[ $i ]['_id'] = yacp_eid();
	}
	return $rows;
}

/*
---------------------------------------------------------------------------
 * Theme widget replicas for the block version (same markup the widgets print).
 * -------------------------------------------------------------------------
 */

/**
 * Markup of a theme widget for the block version of a page.
 *
 * @param string $type     Widget name.
 * @param array  $settings Settings.
 * @return string
 */
function yacp_widget_html( $type, $settings ) {
	$s = $settings;
	switch ( $type ) {
		case 'yac-hero':
			return yacp_hero_html( $s );
		case 'yac-program':
			return yacp_program_html( $s );
		case 'yac-bento':
			return yacp_bento_html( $s );
		case 'yac-cta':
			$out  = '<div class="yac-w"><div class="yac-cta"><div><h2 class="yac-cta__title">' . esc_html( $s['title'] ) . ( ! empty( $s['highlight'] ) ? ' <span class="yac-hl">' . esc_html( $s['highlight'] ) . '</span>' : '' ) . '</h2>';
			$out .= ! empty( $s['text'] ) ? '<p class="yac-cta__text">' . esc_html( $s['text'] ) . '</p>' : '';
			$out .= '</div><div class="yac-btnrow">';
			$out .= ! empty( $s['btn1_text'] ) ? yacp_btn( $s['btn1_text'], $s['btn1_link']['url'] ?? '#', 'red', false, 'yac-btn--lg' ) : '';
			$out .= ! empty( $s['btn2_text'] ) ? yacp_btn( $s['btn2_text'], $s['btn2_link']['url'] ?? '#', 'ghost', false, 'yac-btn--lg' ) : '';
			return $out . '</div></div></div>';
		case 'yac-heading':
			$right = ! empty( $s['link_text'] ) ? yacp_btn( $s['link_text'], $s['link']['url'] ?? '#', 'outline' ) : '';
			return '<div class="yac-w">' . yacp_heading( $s['kicker'] ?? '', $s['title'] ?? '', $s['title_dim'] ?? '', $s['text'] ?? '', $right, $s['tag'] ?? 'h2' ) . '</div>';
		case 'yac-courses':
			return sprintf(
				'[yac_setup_courses kicker="%s" title="%s" dim="%s" count="%d" layout="%s"]',
				esc_attr( $s['kicker'] ?? '' ),
				esc_attr( $s['title'] ?? '' ),
				esc_attr( $s['title_dim'] ?? '' ),
				(int) ( $s['count'] ?? 8 ),
				esc_attr( $s['layout'] ?? 'slider' )
			);
	}
	return '';
}

/**
 * Hero (same markup as the YAC Hero widget).
 *
 * @param array $s Settings.
 * @return string
 */
function yacp_hero_html( $s ) {
	$out = '<section class="yac-hero-shell"><div class="yac-hero-shell__inner"><div class="wrap yac-hero"><div>';
	if ( ! empty( $s['badge_text'] ) ) {
		$out .= '<p class="yac-hero__badge">' . ( ! empty( $s['badge_tag'] ) ? '<b>' . esc_html( $s['badge_tag'] ) . '</b>' : '' ) . esc_html( $s['badge_text'] ) . '</p>';
	}
	$out .= '<h1 class="yac-hero__title">' . esc_html( $s['title'] ) . ( ! empty( $s['highlight'] ) ? ' <span class="yac-hl">' . esc_html( $s['highlight'] ) . '</span>' : '' ) . '</h1>';
	$out .= ! empty( $s['text'] ) ? '<p class="yac-hero__text">' . esc_html( $s['text'] ) . '</p>' : '';
	$out .= '<div class="yac-btnrow">';
	if ( ! empty( $s['btn1_text'] ) ) {
		$out .= '<a class="yac-btn yac-btn--red yac-btn--lg" href="' . esc_url( $s['btn1_link']['url'] ?? '#' ) . '">' . esc_html( $s['btn1_text'] ) . '<span class="yac-btn__circ">' . yacp_icon( 'arrow', 15 ) . '</span></a>';
	}
	if ( ! empty( $s['btn2_text'] ) ) {
		$out .= yacp_btn( $s['btn2_text'], $s['btn2_link']['url'] ?? '#', 'ghost', false, 'yac-btn--lg' );
	}
	$out .= '</div>';
	if ( ! empty( $s['stats'] ) ) {
		$out .= '<div class="yac-hero__stats">';
		foreach ( $s['stats'] as $st ) {
			$out .= '<div class="yac-hero__stat"><b>' . esc_html( $st['value'] ) . '</b><span>' . esc_html( $st['label'] ) . '</span></div>';
		}
		$out .= '</div>';
	}
	$img_id = (int) ( $s['image']['id'] ?? 0 );
	$img    = $img_id ? wp_get_attachment_image(
		$img_id,
		'large',
		false,
		array(
			'loading'       => 'eager',
			'fetchpriority' => 'high',
			'sizes'         => '(max-width: 1100px) 100vw, 560px',
		)
	) : '';
	$inset  = yacp_hero_inset_html( yacp_hero_image2( $s ) );
	$out   .= '</div><div class="yac-hero__visual' . ( $inset ? ' yac-hero__visual--collage' : '' ) . '"><div class="yac-hero__frame' . ( $img ? '' : ' yac-blueprint' ) . '">' . ( $img ? $img : yacp_molar_svg() ) . '</div>' . $inset;
	foreach ( array_slice( (array) ( $s['cards'] ?? array() ), 0, 2 ) as $i => $c ) {
		$url  = $c['link']['url'] ?? '';
		$tag  = $url ? 'a' : 'div';
		$out .= '<' . $tag . ' class="yac-float yac-float--' . ( $i + 1 ) . '"' . ( $url ? ' href="' . esc_url( $url ) . '"' : '' ) . '>' . yacp_float_badge( $c, $i ) . '<span><b>' . esc_html( $c['title'] ) . '</b><span>' . esc_html( $c['sub'] ) . '</span></span></' . $tag . '>';
	}
	$chips = array_filter( array_map( 'trim', explode( ',', (string) ( $s['chips'] ?? '' ) ) ) );
	if ( $chips && ! $img ) {
		$out .= '<div class="yac-hero__chips" aria-hidden="true">';
		foreach ( $chips as $chip ) {
			$out .= '<span>' . esc_html( $chip ) . '</span>';
		}
		$out .= '</div>';
	}
	return $out . '</div></div></div></section>';
}

/**
 * Second photo of a hero: the YAC Hero "Second image" control, or the key older setup versions used.
 *
 * @param array $s Hero settings.
 * @return array Media value [url, id].
 */
function yacp_hero_image2( $s ) {
	if ( ! empty( $s['image2']['id'] ) || ! empty( $s['image2']['url'] ) ) {
		return (array) $s['image2'];
	}
	return isset( $s['yacp_inset'] ) && is_array( $s['yacp_inset'] ) ? $s['yacp_inset'] : array();
}

/**
 * Photos of a feature tile: the YAC Feature tiles "Photos" control, or the key older setup versions used.
 *
 * @param array $t Tile settings.
 * @return array Media values [url, id].
 */
function yacp_tile_photos( $t ) {
	if ( ! empty( $t['photos'] ) && is_array( $t['photos'] ) ) {
		return $t['photos'];
	}
	return isset( $t['yacp_photos'] ) && is_array( $t['yacp_photos'] ) ? $t['yacp_photos'] : array();
}

/**
 * Badge of a floating hero card (same as the theme's YAC Hero: an icon, or a short text).
 *
 * @param array $c     Card.
 * @param int   $index Position.
 * @return string
 */
function yacp_float_badge( $c, $index = 0 ) {
	if ( function_exists( 'yalla_ac_float_badge' ) ) {
		return yalla_ac_float_badge( $c, $index );
	}
	$badge = (string) ( $c['badge'] ?? 'text' );
	$text  = trim( (string) ( $c['icon'] ?? '' ) );
	if ( 'text' === $badge || '' === $badge ) {
		$up    = strtoupper( $text );
		$badge = 'P1' === $up ? 'doc' : ( 'P2' === $up ? 'tooth' : ( '' === $text ? ( $index ? 'tooth' : 'doc' ) : 'text' ) );
	}
	$paths = array(
		'doc'   => '<path d="M7 3h7l4 4v14H6V3z"/><path d="M14 3v4h4"/><path d="M9 13l2 2 4-4"/>',
		'tooth' => '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
	);
	if ( isset( $paths[ $badge ] ) ) {
		return '<span class="yac-float__ico yac-float__ico--svg" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">' . $paths[ $badge ] . '</svg></span>';
	}
	return '<span class="yac-float__ico">' . esc_html( $text ) . '</span>';
}

/**
 * Second, smaller photo of the hero collage.
 *
 * @param array $v Media value [url, id].
 * @return string
 */
function yacp_hero_inset_html( $v ) {
	$id = is_array( $v ) ? (int) ( $v['id'] ?? 0 ) : 0;
	if ( ! $id ) {
		return '';
	}
	return '<figure class="yac-hero__inset">' . wp_get_attachment_image(
		$id,
		'medium_large',
		false,
		array(
			'loading'  => 'eager',
			'decoding' => 'async',
			'sizes'    => '(max-width: 1100px) 40vw, 250px',
		)
	) . '</figure>';
}

/**
 * Photos inside a feature tile ("Two campuses").
 *
 * @param array $photos Media values [url, id].
 * @return string
 */
function yacp_tile_photos_html( $photos ) {
	$out = '';
	foreach ( (array) $photos as $i => $v ) {
		$id = is_array( $v ) ? (int) ( $v['id'] ?? 0 ) : 0;
		if ( $id ) {
			$out .= wp_get_attachment_image(
				$id,
				'medium_large',
				false,
				array(
					'class'   => 'yac-tile__photo yac-tile__photo--' . ( (int) $i + 1 ),
					'loading' => 'lazy',
					'sizes'   => '(max-width: 782px) 45vw, 210px',
				)
			);
		}
	}
	return $out ? '<div class="yac-tile__photos">' . $out . '</div>' : '';
}

/**
 * The hero line drawing (the theme's own function when its Elementor widgets are loaded).
 *
 * @return string
 */
function yacp_molar_svg() {
	return yalla_ac_device_svg();
}

/**
 * Program tabs (same markup as the YAC Program parts widget; manual course lists only).
 *
 * @param array $s Settings.
 * @return string
 */
function yacp_program_html( $s ) {
	$parts = (array) $s['parts'];
	$uid   = 'yacp-prog';
	$tabs  = '';
	if ( count( $parts ) > 1 ) {
		$tabs = '<div class="yac-tabs__list" role="tablist" aria-label="' . esc_attr( $s['title'] ) . '">';
		foreach ( $parts as $i => $p ) {
			$tabs .= sprintf( '<button type="button" class="yac-tabs__btn" role="tab" id="%1$s-tab-%2$d" aria-controls="%1$s-panel-%2$d" aria-selected="%3$s" tabindex="%4$d">%5$s</button>', $uid, (int) $i, 0 === $i ? 'true' : 'false', 0 === $i ? 0 : -1, esc_html( $p['tab'] ) );
		}
		$tabs .= '</div>';
	}
	$out = '<div class="yac-w" id="program" data-yac-tabs>' . yacp_heading( $s['kicker'], $s['title'], $s['title_dim'], $s['text'] ?? '', $tabs );
	foreach ( $parts as $i => $p ) {
		$rows = array();
		foreach ( preg_split( '/\r?\n/', (string) ( $p['manual'] ?? '' ) ) as $line ) {
			$b = array_map( 'trim', explode( '|', $line ) );
			if ( '' !== $b[0] && 'yes' === ( $p['show_list'] ?? '' ) ) {
				$rows[] = $b;
			}
		}
		$out  .= sprintf( '<div class="yac-tabs__panel" role="tabpanel" id="%1$s-panel-%2$d" aria-labelledby="%1$s-tab-%2$d"%3$s>', $uid, (int) $i, 0 === $i ? '' : ' hidden' );
		$out  .= '<div class="yac-prog"' . ( $rows ? '' : ' style="grid-template-columns:1fr"' ) . '><div class="yac-prog__card">';
		$out  .= '<div class="yac-prog__top"><span class="yac-prog__kicker">' . esc_html( $p['kicker'] ) . '</span>' . ( $p['status'] ? '<span class="yac-prog__status">' . esc_html( $p['status'] ) . '</span>' : '' ) . '</div>';
		$out  .= '<h3 class="yac-prog__title">' . esc_html( $p['title'] ) . '</h3>' . ( $p['desc'] ? '<p class="yac-prog__desc">' . esc_html( $p['desc'] ) . '</p>' : '' );
		$facts = array_filter( array_map( 'trim', preg_split( '/\r?\n/', (string) $p['facts'] ) ) );
		if ( $facts ) {
			$out .= '<div class="yac-facts">';
			foreach ( $facts as $f ) {
				$b    = array_map( 'trim', explode( '|', $f ) );
				$out .= '<div class="yac-fact"><span>' . esc_html( $b[0] ) . '</span><b>' . esc_html( $b[1] ?? '' ) . '</b></div>';
			}
			$out .= '</div>';
		}
		$out   .= '<div class="yac-prog__foot">';
		$amount = (float) ( $p['price_aud'] ?? 0 );
		if ( $amount > 0 ) {
			$out .= '<div class="yac-prog__price">' . ( $p['price_label'] ? '<small>' . esc_html( $p['price_label'] ) . '</small>' : '' ) . '[yac_price amount="' . esc_attr( (string) $amount ) . '"]</div>';
		} elseif ( ! empty( $p['price'] ) ) {
			$out .= '<div class="yac-prog__price">' . ( $p['price_label'] ? '<small>' . esc_html( $p['price_label'] ) . '</small>' : '' ) . '<b class="yac-prog__free">' . esc_html( $p['price'] ) . '</b></div>';
		}
		$out .= $p['btn'] ? yacp_btn( $p['btn'], $p['link']['url'] ?? '#', 'red' ) : '';
		$out .= '</div></div>';
		if ( $rows ) {
			$out .= '<div class="yac-prog__list"><div class="yac-prog__listhead">' . esc_html( sprintf( /* translators: %s: track name */ __( 'In %s', 'yalla' ), $p['tab'] ) ) . '<span>' . esc_html( sprintf( /* translators: %d: count */ _n( '%d item', '%d items', count( $rows ), 'yalla' ), count( $rows ) ) ) . '</span></div>';
			foreach ( $rows as $n => $r ) {
				$u    = $r[2] ?? '';
				$tag  = $u ? 'a' : 'div';
				$out .= '<' . $tag . ' class="yac-crow"' . ( $u ? ' href="' . esc_url( $u ) . '"' : '' ) . '><span class="yac-crow__n">' . esc_html( str_pad( (string) ( $n + 1 ), 2, '0', STR_PAD_LEFT ) ) . '</span><span class="yac-crow__t"><b>' . esc_html( $r[0] ) . '</b>' . ( ! empty( $r[1] ) ? '<span>' . esc_html( $r[1] ) . '</span>' : '' ) . '</span>' . ( $u ? yacp_icon( 'chev', 18 ) : '' ) . '</' . $tag . '>';
			}
			$out .= '</div>';
		}
		$out .= '</div></div>';
	}
	return $out . '</div>';
}

/**
 * Feature tiles (same markup as the YAC Feature tiles widget).
 *
 * @param array $s Settings.
 * @return string
 */
function yacp_bento_html( $s ) {
	$out = '<div class="yac-w">' . yacp_heading( $s['kicker'], $s['title'], $s['title_dim'], $s['text'] ?? '' ) . '<div class="yac-bento">';
	foreach ( (array) $s['tiles'] as $t ) {
		$photos = 'image' !== $t['style'] ? yacp_tile_photos_html( array_slice( yacp_tile_photos( $t ), 0, 2 ) ) : '';
		$cls    = 'yac-tile yac-span-' . (int) $t['width'] . ( 'yes' === ( $t['tall'] ?? '' ) ? ' yac-row-2' : '' ) . ( 'dark' === $t['style'] ? ' yac-tile--dark' : '' ) . ( 'image' === $t['style'] ? ' yac-tile--image' : '' ) . ( $photos ? ' yac-tile--photos' : '' );
		$out   .= '<div class="' . esc_attr( $cls ) . '">';
		if ( 'image' === $t['style'] ) {
			$img_id = (int) ( $t['image']['id'] ?? 0 );
			$img    = $img_id ? wp_get_attachment_image(
				$img_id,
				'large',
				false,
				array(
					'loading' => 'lazy',
					'sizes'   => '(max-width: 900px) 100vw, 720px',
				)
			) : '';
			$out   .= $img ? $img : '<span class="yac-ph" style="position:absolute;inset:0">' . yacp_icon( 'camera', 36 ) . '</span>';
			$out   .= '<div class="yac-tile__card"><h3 class="yac-tile__title">' . esc_html( $t['title'] ) . '</h3><p class="yac-tile__text">' . esc_html( $t['text'] ) . '</p></div>';
		} elseif ( $photos ) {
			$out .= '<div class="yac-tile__body"><h3 class="yac-tile__title">' . esc_html( $t['title'] ) . '</h3><p class="yac-tile__text">' . esc_html( $t['text'] ) . '</p></div>' . $photos;
		} else {
			$out .= ! empty( $t['icon'] ) ? '<span class="yac-tile__ico">' . yacp_icon( $t['icon'], 24 ) . '</span>' : '<span></span>';
			$out .= '<div><h3 class="yac-tile__title">' . esc_html( $t['title'] ) . '</h3><p class="yac-tile__text">' . esc_html( $t['text'] ) . '</p></div>';
		}
		$out .= '</div>';
	}
	return $out . '</div></div>';
}

/*
---------------------------------------------------------------------------
 * Block version.
 * -------------------------------------------------------------------------
 */

/**
 * Image slot for the block version (theme placeholder until a photo is added).
 *
 * @param array $img [alt, ratio].
 * @return string
 */
function yacp_imgslot_html( $img ) {
	$cls  = 'yacp-imgslot yacp-imgslot--' . ( $img['ratio'] ?? '4x3' ) . ( ! empty( $img['pos'] ) ? ' yacp-op-' . $img['pos'] : '' );
	$html = ! empty( $img['media'] ) ? yacp_media_img( $img['media'], 'large', array( 'sizes' => yacp_slot_sizes( $img ) ) ) : '';
	if ( $html ) {
		return '<figure class="' . esc_attr( $cls ) . '">' . $html . '</figure>';
	}
	return '<figure class="' . esc_attr( $cls ) . '" aria-label="' . esc_attr( $img['alt'] ?? '' ) . '"><span class="yac-ph">' . yacp_icon( 'camera', 32 ) . '</span></figure>';
}

/**
 * The sizes attribute of an image slot (slots sit in half-width columns, the tall one in a third).
 *
 * @param array $img Slot.
 * @return string
 */
function yacp_slot_sizes( $img ) {
	return 'tall' === ( $img['ratio'] ?? '' ) ? '(max-width: 1100px) 100vw, 420px' : '(max-width: 1100px) 100vw, 620px';
}

/**
 * Photo gallery for the block version (same markup as WordPress galleries, styled by .yacp-gallery).
 *
 * @param array $g Gallery [layout, columns, media].
 * @return string
 */
function yacp_gallery_html( $g ) {
	$items = '';
	$sizes = 'strip' === ( $g['layout'] ?? '' ) ? '(max-width: 1100px) 50vw, 300px' : '(max-width: 1100px) 50vw, 300px';
	foreach ( (array) ( $g['media'] ?? array() ) as $i => $key ) {
		$big    = 0 === $i;
		$html   = yacp_media_img( $key, $big ? 'large' : 'medium_large', array( 'sizes' => $big ? '(max-width: 1100px) 100vw, 620px' : $sizes ) );
		$items .= $html ? '<figure class="gallery-item"><div class="gallery-icon">' . $html . '</div></figure>' : '';
	}
	if ( ! $items ) {
		return '';
	}
	return '<div class="yacp-gallery yacp-gallery--' . esc_attr( $g['layout'] ?? 'grid' ) . '"><div class="gallery">' . $items . '</div></div>';
}

/**
 * HTML of one section (block version).
 *
 * @param array $sec Section.
 * @return string
 */
function yacp_section_html( $sec ) {
	if ( isset( $sec['widget'] ) && 'yac-hero' === $sec['widget'] ) {
		return yacp_hero_html( $sec['settings'] );
	}
	$pad   = $sec['pad'] ?? array( 120, 120 );
	$bg    = $sec['bg'] ?? 'white';
	$attrs = ' class="' . esc_attr( trim( 'yacp-sec yacp-sec--' . $bg . ' ' . ( $sec['cls'] ?? '' ) ) ) . '" style="--yacp-pt:' . (int) $pad[0] . 'px;--yacp-pb:' . (int) $pad[1] . 'px"';
	if ( ! empty( $sec['id'] ) ) {
		$attrs .= ' id="' . esc_attr( $sec['id'] ) . '"';
	}
	$inner = '';
	if ( isset( $sec['widget'] ) ) {
		$inner = yacp_widget_html( $sec['widget'], $sec['settings'] );
	} else {
		$cols = $sec['cols'];
		if ( 1 === count( $cols ) && empty( $sec['panel'] ) ) {
			$inner = yacp_items_html( $cols[0]['items'] );
		} else {
			$tpl = array();
			foreach ( $cols as $c ) {
				$tpl[] = 'minmax(0,' . (float) ( $c['w'] ?? 50 ) . 'fr)';
			}
			$inner = '<div class="yacp-cols' . ( ! empty( $sec['panel'] ) ? ' yacp-panel' : '' ) . '" style="--yacp-cols:' . esc_attr( implode( ' ', $tpl ) ) . ';--yacp-gap:' . (int) ( $sec['gap'] ?? 56 ) . 'px">';
			foreach ( $cols as $c ) {
				$st     = isset( $c['pad'] ) ? ' style="padding:' . (int) $c['pad'] . 'px"' : '';
				$inner .= '<div class="' . esc_attr( trim( 'yacp-col ' . ( $c['cls'] ?? '' ) ) ) . '"' . $st . '>' . yacp_items_html( $c['items'] ) . '</div>';
			}
			$inner .= '</div>';
		}
	}
	return '<section' . $attrs . '><div class="wrap">' . $inner . '</div></section>';
}

/**
 * Items of a column (block version).
 *
 * @param array $items Items.
 * @return string
 */
function yacp_items_html( $items ) {
	$out = '';
	foreach ( $items as $it ) {
		if ( isset( $it['html'] ) ) {
			$out .= $it['html'];
		} elseif ( isset( $it['image'] ) ) {
			$out .= yacp_imgslot_html( $it['image'] );
		} elseif ( isset( $it['gallery'] ) && '' !== yacp_gallery_html( $it['gallery'] ) ) {
			$out .= yacp_gallery_html( $it['gallery'] );
		} elseif ( isset( $it['gallery'] ) ) {
			/* Galleries only show once photos exist; editors see a reminder. */
			$out .= '[yac_setup_note]' . esc_html( sprintf( /* translators: %s: gallery label */ __( 'Photo gallery: %s. Add the photos here (Edit page → Custom HTML, or rebuild the page with Elementor active).', 'yalla' ), $it['gallery']['label'] ?? '' ) ) . '[/yac_setup_note]';
		} elseif ( isset( $it['widget'] ) ) {
			$out .= yacp_widget_html( $it['widget'], $it['settings'] );
		}
	}
	return $out;
}

/**
 * Serialize one block.
 *
 * @param string $name  Block name.
 * @param array  $attrs Attributes.
 * @param string $html  Inner HTML.
 * @return string
 */
function yacp_block( $name, $attrs, $html ) {
	return get_comment_delimited_block_content( $name, $attrs, $html ) . "\n\n";
}

/**
 * Block content for a designed page.
 *
 * @param array $sections Sections.
 * @return string
 */
function yacp_sections_to_blocks( $sections ) {
	$out = '';
	foreach ( $sections as $sec ) {
		if ( isset( $sec['faq'] ) ) {
			/* FAQ: heading on the left, the theme's FAQ block (with FAQPage schema) on the right. */
			$head  = yacp_block( 'core/html', array(), yacp_heading( $sec['faq']['kicker'], $sec['faq']['title'], $sec['faq']['dim'], $sec['faq']['text'] ?? '' ) );
			$items = array();
			foreach ( $sec['faq']['items'] as $qa ) {
				$items[] = array(
					'q' => $qa[0],
					'a' => $qa[1],
				);
			}
			$faq  = yacp_block(
				'yac/faq',
				array(
					'title' => '',
					'items' => $items,
				),
				''
			);
			$out .= yacp_block( 'core/group', array( 'className' => 'yacp-faqsec yacp-sec--' . ( $sec['bg'] ?? 'white' ) ), '<div class="wp-block-group yacp-faqsec yacp-sec--' . esc_attr( $sec['bg'] ?? 'white' ) . '">' . $head . $faq . '</div>' );
			continue;
		}
		$out .= yacp_block( 'core/html', array(), yacp_section_html( $sec ) );
	}
	return $out;
}

/**
 * FAQ section as plain HTML (Elementor version).
 *
 * @param array $faq FAQ definition.
 * @return string
 */
function yacp_faq_html( $faq ) {
	$out = '<div class="yacp-faq">' . yacp_heading( $faq['kicker'], $faq['title'], $faq['dim'], $faq['text'] ?? '' ) . '<div class="yac-faq">';
	foreach ( $faq['items'] as $i => $qa ) {
		$out .= '<details class="yac-faq__item"' . ( 0 === $i ? ' open' : '' ) . '><summary>' . esc_html( $qa[0] ) . '<span class="yac-faq__sign" aria-hidden="true"></span></summary><div class="yac-faq__a"><p>' . wp_kses_post( $qa[1] ) . '</p></div></details>';
	}
	return $out . '</div></div>';
}

/**
 * Simple prose (policies, FAQ page…) as core blocks.
 *
 * @param array $doc List of [type, content]: h2|h3|p|ul|note|shortcode|faq|html.
 * @return string
 */
function yacp_prose_to_blocks( $doc ) {
	$out = '';
	foreach ( $doc as $node ) {
		list( $type, $c ) = $node;
		switch ( $type ) {
			case 'h2':
				$out .= yacp_block( 'core/heading', array(), '<h2 class="wp-block-heading">' . esc_html( $c ) . '</h2>' );
				break;
			case 'h3':
				$out .= yacp_block( 'core/heading', array( 'level' => 3 ), '<h3 class="wp-block-heading">' . esc_html( $c ) . '</h3>' );
				break;
			case 'p':
				$out .= yacp_block( 'core/paragraph', array(), '<p>' . wp_kses_post( $c ) . '</p>' );
				break;
			case 'updated':
				$out .= yacp_block( 'core/paragraph', array( 'className' => 'yacp-updated' ), '<p class="yacp-updated">' . wp_kses_post( $c ) . '</p>' );
				break;
			case 'ul':
				$lis = '';
				foreach ( $c as $li ) {
					$lis .= yacp_block( 'core/list-item', array(), '<li>' . wp_kses_post( $li ) . '</li>' );
				}
				$out .= get_comment_delimited_block_content( 'core/list', array(), '<ul class="wp-block-list">' . $lis . '</ul>' ) . "\n\n";
				break;
			case 'shortcode':
				$out .= yacp_block( 'core/shortcode', array(), $c );
				break;
			case 'html':
				$out .= yacp_block( 'core/html', array(), $c );
				break;
			case 'faq':
				$items = array();
				foreach ( $c['items'] as $qa ) {
					$items[] = array(
						'q' => $qa[0],
						'a' => $qa[1],
					);
				}
				$out .= yacp_block(
					'yac/faq',
					array(
						'title' => $c['title'],
						'items' => $items,
					),
					''
				);
				break;
		}
	}
	return $out;
}

/*
---------------------------------------------------------------------------
 * Elementor version.
 * -------------------------------------------------------------------------
 */

/**
 * Does this Elementor install use Flexbox containers?
 *
 * @return bool
 */
function yacp_el_containers() {
	if ( ! class_exists( '\Elementor\Plugin' ) || empty( \Elementor\Plugin::$instance->experiments ) ) {
		return false;
	}
	return (bool) \Elementor\Plugin::$instance->experiments->is_feature_active( 'container' );
}

/**
 * Elementor dimensions value.
 *
 * @param int $t Top.
 * @param int $r Right.
 * @param int $b Bottom.
 * @param int $l Left.
 * @return array
 */
function yacp_el_dim( $t, $r, $b, $l ) {
	return array(
		'unit'     => 'px',
		'top'      => (string) $t,
		'right'    => (string) $r,
		'bottom'   => (string) $b,
		'left'     => (string) $l,
		'isLinked' => false,
	);
}

/**
 * A widget element.
 *
 * @param string $type     Widget name.
 * @param array  $settings Settings.
 * @return array
 */
function yacp_el_widget( $type, $settings ) {
	return array(
		'id'         => yacp_eid(),
		'elType'     => 'widget',
		'widgetType' => $type,
		'settings'   => (object) $settings,
		'elements'   => array(),
	);
}

/**
 * Widgets for a list of items.
 *
 * @param array $items Items.
 * @return array
 */
function yacp_el_items( $items ) {
	$out = array();
	foreach ( $items as $it ) {
		if ( isset( $it['html'] ) ) {
			$out[] = yacp_el_widget( 'html', array( 'html' => $it['html'] ) );
		} elseif ( isset( $it['image'] ) ) {
			$photo = ! empty( $it['image']['media'] ) ? yacp_media_value( $it['image']['media'] ) : array( 'id' => '' );
			$out[] = yacp_el_widget(
				'image',
				array(
					/* The academy photo; Elementor's own placeholder (what a new Image widget shows) when it is missing. */
					'image'        => array(
						'url'    => $photo['id'] ? $photo['url'] : ( class_exists( '\\Elementor\\Utils' ) ? \Elementor\Utils::get_placeholder_image_src() : '' ),
						'id'     => $photo['id'],
						'alt'    => $it['image']['alt'] ?? '',
						'source' => 'library',
					),
					'image_size'   => 'large',
					'_css_classes' => 'yacp-imgslot yacp-imgslot--' . ( $it['image']['ratio'] ?? '4x3' ) . ( ! empty( $it['image']['pos'] ) ? ' yacp-op-' . $it['image']['pos'] : '' ),
				)
			);
		} elseif ( isset( $it['gallery'] ) ) {
			$photos = array();
			foreach ( (array) ( $it['gallery']['media'] ?? array() ) as $key ) {
				$v = yacp_media_value( $key );
				if ( $v['id'] ) {
					$photos[] = array(
						'id'  => $v['id'],
						'url' => $v['url'],
					);
				}
			}
			$out[] = yacp_el_widget(
				'image-gallery',
				array(
					'wp_gallery'      => $photos,
					'thumbnail_size'  => 'medium_large',
					'gallery_columns' => (string) ( $it['gallery']['columns'] ?? 4 ),
					'gallery_link'    => 'none',
					'open_lightbox'   => 'no',
					'_css_classes'    => 'yacp-gallery yacp-gallery--' . ( $it['gallery']['layout'] ?? 'grid' ),
				)
			);
		} elseif ( isset( $it['widget'] ) ) {
			$out[] = yacp_el_widget( $it['widget'], $it['settings'] );
		}
	}
	return $out;
}

/**
 * Elementor data for a page.
 *
 * @param array $sections Sections.
 * @return array
 */
function yacp_sections_to_elementor( $sections ) {
	$containers = yacp_el_containers();
	$out        = array();
	foreach ( $sections as $sec ) {
		if ( isset( $sec['faq'] ) ) {
			$sec = array_merge(
				$sec,
				array(
					'cols' => array( array( 'items' => array( array( 'html' => yacp_faq_html( $sec['faq'] ) ) ) ) ),
				)
			);
		}
		$out[] = $containers ? yacp_el_container( $sec ) : yacp_el_section( $sec );
	}
	return $out;
}

/**
 * One section as a Flexbox container.
 *
 * @param array $sec Section.
 * @return array
 */
function yacp_el_container( $sec ) {
	$hero = isset( $sec['widget'] ) && 'yac-hero' === $sec['widget'];
	$pad  = $hero ? array( 0, 0 ) : ( $sec['pad'] ?? array( 120, 120 ) );
	$bg   = $sec['bg'] ?? 'white';
	$gx   = 'panel' === $bg ? 40 : 40;
	$set  = array(
		'content_width'  => $hero ? 'full' : 'boxed',
		'boxed_width'    => array(
			'unit'  => 'px',
			'size'  => 1240,
			'sizes' => array(),
		),
		'flex_direction' => 'column',
		'flex_gap'       => array(
			'column'   => '0',
			'row'      => (string) ( $sec['row_gap'] ?? 40 ),
			'unit'     => 'px',
			'isLinked' => false,
		),
		'padding'        => yacp_el_dim( $pad[0], $hero ? 0 : $gx, $pad[1], $hero ? 0 : $gx ),
		'padding_mobile' => yacp_el_dim( (int) round( $pad[0] * .66 ), $hero ? 0 : 20, (int) round( $pad[1] * .66 ), $hero ? 0 : 20 ),
		'css_classes'    => trim( 'yacp-el yacp-sec--' . $bg . ' ' . ( $sec['cls'] ?? '' ) ),
	);
	if ( ! empty( $sec['id'] ) ) {
		$set['_element_id'] = $sec['id'];
	}
	if ( 'mist' === $bg ) {
		$set['background_background'] = 'classic';
		$set['background_color']      = '#F4F7FA';
	} elseif ( 'panel' === $bg ) {
		$set['background_background'] = 'classic';
		$set['background_color']      = '#0A2A47';
		$set['margin']                = yacp_el_dim( 0, 16, 0, 16 );
		$set['margin_mobile']         = yacp_el_dim( 0, 8, 0, 8 );
		$set['border_radius']         = array(
			'unit'     => 'px',
			'top'      => '32',
			'right'    => '32',
			'bottom'   => '32',
			'left'     => '32',
			'isLinked' => true,
		);
	}
	$el = array(
		'id'       => yacp_eid(),
		'elType'   => 'container',
		'isInner'  => false,
		'settings' => $set,
		'elements' => array(),
	);
	if ( isset( $sec['widget'] ) ) {
		$el['elements'][] = yacp_el_widget( $sec['widget'], $sec['settings'] );
		return $el;
	}
	$cols = $sec['cols'];
	if ( 1 === count( $cols ) && empty( $sec['panel'] ) ) {
		$el['elements'] = yacp_el_items( $cols[0]['items'] );
		return $el;
	}
	$row = array(
		'id'       => yacp_eid(),
		'elType'   => 'container',
		'isInner'  => true,
		'settings' => array(
			'content_width'         => 'full',
			'flex_direction'        => 'row',
			'flex_direction_mobile' => 'column',
			'flex_align_items'      => $sec['align'] ?? 'stretch',
			'flex_gap'              => array(
				'column'   => (string) ( $sec['gap'] ?? 56 ),
				'row'      => '32',
				'unit'     => 'px',
				'isLinked' => false,
			),
			'padding'               => ! empty( $sec['panel'] ) ? yacp_el_dim( 8, 8, 8, 8 ) : yacp_el_dim( 0, 0, 0, 0 ),
			'css_classes'           => ! empty( $sec['panel'] ) ? 'yacp-panel' : 'yacp-cols-el',
		),
		'elements' => array(),
	);
	foreach ( $cols as $c ) {
		$p                 = (int) ( $c['pad'] ?? 0 );
		$row['elements'][] = array(
			'id'       => yacp_eid(),
			'elType'   => 'container',
			'isInner'  => true,
			'settings' => array(
				'content_width'  => 'full',
				'width'          => array(
					'unit'  => '%',
					'size'  => (float) ( $c['w'] ?? 50 ),
					'sizes' => array(),
				),
				'width_mobile'   => array(
					'unit'  => '%',
					'size'  => 100,
					'sizes' => array(),
				),
				'flex_direction' => 'column',
				'flex_gap'       => array(
					'column'   => '0',
					'row'      => (string) ( $c['gap'] ?? 24 ),
					'unit'     => 'px',
					'isLinked' => false,
				),
				'padding'        => yacp_el_dim( $p, $p, $p, $p ),
				'padding_mobile' => yacp_el_dim( min( $p, 24 ), min( $p, 24 ), min( $p, 24 ), min( $p, 24 ) ),
				'css_classes'    => trim( 'yacp-col ' . ( $c['cls'] ?? '' ) ),
			),
			'elements' => yacp_el_items( $c['items'] ),
		);
	}
	$el['elements'][] = $row;
	return $el;
}

/**
 * One section as a classic section / column (Elementor without containers).
 *
 * @param array $sec Section.
 * @return array
 */
function yacp_el_section( $sec ) {
	$hero = isset( $sec['widget'] ) && 'yac-hero' === $sec['widget'];
	$pad  = $hero ? array( 0, 0 ) : ( $sec['pad'] ?? array( 120, 120 ) );
	$bg   = $sec['bg'] ?? 'white';
	$set  = array(
		'layout'         => $hero ? 'full_width' : 'boxed',
		'content_width'  => array(
			'unit' => 'px',
			'size' => 1240,
		),
		'gap'            => 'no',
		'padding'        => yacp_el_dim( $pad[0], $hero ? 0 : 40, $pad[1], $hero ? 0 : 40 ),
		'padding_mobile' => yacp_el_dim( (int) round( $pad[0] * .66 ), $hero ? 0 : 20, (int) round( $pad[1] * .66 ), $hero ? 0 : 20 ),
		'css_classes'    => trim( 'yacp-el yacp-sec--' . $bg . ' ' . ( $sec['cls'] ?? '' ) ),
	);
	if ( ! empty( $sec['id'] ) ) {
		$set['_element_id'] = $sec['id'];
	}
	if ( 'mist' === $bg ) {
		$set['background_background'] = 'classic';
		$set['background_color']      = '#F4F7FA';
	} elseif ( 'panel' === $bg ) {
		$set['background_background'] = 'classic';
		$set['background_color']      = '#0A2A47';
		$set['margin']                = yacp_el_dim( 0, 16, 0, 16 );
	}
	$column = function ( $size, $widgets, $cls = '', $inner = false, $p = 0 ) {
		return array(
			'id'       => yacp_eid(),
			'elType'   => 'column',
			'isInner'  => $inner,
			'settings' => array(
				'_column_size' => (int) round( $size ),
				'_inline_size' => $size,
				'css_classes'  => $cls,
				'padding'      => yacp_el_dim( $p, $p, $p, $p ),
			),
			'elements' => $widgets,
		);
	};
	if ( isset( $sec['widget'] ) ) {
		$widgets = array( yacp_el_widget( $sec['widget'], $sec['settings'] ) );
	} elseif ( 1 === count( $sec['cols'] ) && empty( $sec['panel'] ) ) {
		$widgets = yacp_el_items( $sec['cols'][0]['items'] );
	} else {
		$total = 0;
		foreach ( $sec['cols'] as $c ) {
			$total += (float) ( $c['w'] ?? 50 );
		}
		$inner_cols = array();
		foreach ( $sec['cols'] as $c ) {
			$inner_cols[] = $column( round( 100 * (float) ( $c['w'] ?? 50 ) / max( 1, $total ), 3 ), yacp_el_items( $c['items'] ), trim( 'yacp-col ' . ( $c['cls'] ?? '' ) ), true, (int) ( $c['pad'] ?? 0 ) );
		}
		$widgets = array(
			array(
				'id'       => yacp_eid(),
				'elType'   => 'section',
				'isInner'  => true,
				'settings' => array(
					'gap'         => 'extended',
					'css_classes' => ! empty( $sec['panel'] ) ? 'yacp-panel' : 'yacp-cols-el',
				),
				'elements' => $inner_cols,
			),
		);
	}
	return array(
		'id'       => yacp_eid(),
		'elType'   => 'section',
		'isInner'  => false,
		'settings' => $set,
		'elements' => array( $column( 100, $widgets ) ),
	);
}
