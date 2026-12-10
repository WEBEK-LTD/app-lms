<?php
/**
 * Template helpers for the sections: the section frame, headings, images,
 * links and buttons. Each returns escaped HTML; the templates echo it.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Opening tag of a section.
 *
 * @param array  $args  Template args (id, s, ctx, uid).
 * @param string $class Extra classes.
 * @param array  $attrs Extra attributes: name => value (escaped here).
 * @return string
 */
function yf_sec_open( array $args, $class = '', array $attrs = array() ) {
	$s     = $args['s'];
	$tones = array(
		'paper2' => 'yf-section--paper2',
		'blush'  => 'yf-section--blush',
		'wine'   => 'yf-section--wine',
		'moss'   => 'yf-section--moss',
	);
	$cls   = array( 'yf-section', 'yf-s', 'yf-s--' . $args['id'] );
	$tone  = isset( $s['tone'] ) ? (string) $s['tone'] : '';
	if ( isset( $tones[ $tone ] ) ) {
		$cls[] = $tones[ $tone ];
		$cls[] = 'yf-s--tone';
		if ( in_array( $tone, array( 'wine', 'moss' ), true ) ) {
			$cls[] = 'yf-s--dark';
		}
	}
	if ( ! empty( $s['space'] ) && in_array( $s['space'], array( 'compact', 'flush' ), true ) ) {
		$cls[] = 'yf-s--' . $s['space'];
	}
	if ( '' !== $class ) {
		$cls[] = $class;
	}
	$attrs = array_merge(
		array(
			'class'             => implode( ' ', $cls ),
			'data-yf-section'   => $args['id'],
			'aria-labelledby'   => $args['uid'] . '-h',
		),
		$attrs
	);
	if ( ! empty( $args['ctx']['el'] ) ) {
		$attrs['data-yf-el'] = (string) $args['ctx']['el'];
	}
	$out = '<section';
	foreach ( $attrs as $k => $v ) {
		if ( null === $v || false === $v ) {
			continue;
		}
		$out .= ' ' . esc_attr( $k ) . '="' . esc_attr( (string) $v ) . '"';
	}
	return $out . '>';
}

/**
 * The eyebrow: "No. 03 — Occasions".
 *
 * @param string $text Eyebrow text.
 * @param string $no   Number ('' for none).
 * @return string
 */
function yf_sec_eyebrow( $text, $no = '' ) {
	$text = trim( (string) $text );
	$no   = trim( (string) $no );
	if ( '' === $text && '' === $no ) {
		return '';
	}
	$out = '<p class="yf-eyebrow">';
	if ( '' !== $no ) {
		/* translators: %s: section number, e.g. 03 */
		$out .= '<span class="yf-eyebrow__no">' . esc_html( sprintf( __( 'No. %s', 'yalla-flora' ), $no ) ) . '</span>';
		if ( '' !== $text ) {
			$out .= '<span class="yf-eyebrow__sep" aria-hidden="true"> — </span>';
		}
	}
	return $out . esc_html( $text ) . '</p>';
}

/**
 * A heading with its {accent}.
 *
 * @param string $text  Text with an optional {accent}.
 * @param string $id    Element id.
 * @param string $tag   h1…h3.
 * @param string $class Classes.
 * @return string
 */
function yf_sec_title( $text, $id = '', $tag = 'h2', $class = 'yf-h2' ) {
	$text = trim( (string) $text );
	if ( '' === $text ) {
		return '';
	}
	$tag = in_array( $tag, array( 'h1', 'h2', 'h3', 'p' ), true ) ? $tag : 'h2';
	return '<' . $tag . ( $id ? ' id="' . esc_attr( $id ) . '"' : '' ) . ' class="' . esc_attr( $class ) . '">' . yf_accent( $text ) . '</' . $tag . '>';
}

/**
 * The heading block of a section: eyebrow, title, lead, and an optional link
 * set to the end (an editorial header, not centred).
 *
 * @param array $args Template args.
 * @param array $opt  eyebrow, no, title, lead, link (url setting), link_label, link_fallback, class, tag.
 * @return string
 */
function yf_sec_head( array $args, array $opt = array() ) {
	$s   = $args['s'];
	$opt = wp_parse_args(
		$opt,
		array(
			'eyebrow'       => isset( $s['eyebrow'] ) ? $s['eyebrow'] : '',
			'no'            => isset( $s['no'] ) ? $s['no'] : '',
			'title'         => isset( $s['title'] ) ? $s['title'] : '',
			'lead'          => isset( $s['lead'] ) ? $s['lead'] : '',
			'link'          => isset( $s['link'] ) ? $s['link'] : array(),
			'link_label'    => isset( $s['link_label'] ) ? $s['link_label'] : '',
			'link_fallback' => '',
			'class'         => '',
			'tag'           => 'h2',
		)
	);
	$title = yf_sec_title( $opt['title'], $args['uid'] . '-h', $opt['tag'], 'yf-h2 yf-s-head__title' );
	if ( '' === $title ) {
		// The section still needs a name for assistive technology.
		$title = '<h2 id="' . esc_attr( $args['uid'] . '-h' ) . '" class="screen-reader-text">' . esc_html( $args['def']['title'] ) . '</h2>';
	}
	$link = '';
	if ( '' !== trim( (string) $opt['link_label'] ) ) {
		$link = yf_sec_link( $opt['link'], $opt['link_fallback'], 'yf-s-head__link yf-btn yf-btn--link', esc_html( $opt['link_label'] ) . yf_sec_arrow() );
	}
	$out  = '<header class="yf-s-head' . ( $link ? ' yf-s-head--link' : '' ) . ( $opt['class'] ? ' ' . esc_attr( $opt['class'] ) : '' ) . '">';
	$out .= '<div class="yf-s-head__main">' . yf_sec_eyebrow( $opt['eyebrow'], $opt['no'] ) . $title . '</div>';
	if ( '' !== trim( (string) $opt['lead'] ) || $link ) {
		$out .= '<div class="yf-s-head__aside">';
		if ( '' !== trim( (string) $opt['lead'] ) ) {
			$out .= '<p class="yf-lead yf-s-head__lead">' . esc_html( $opt['lead'] ) . '</p>';
		}
		$out .= $link . '</div>';
	}
	return $out . '</header>';
}

/**
 * A small arrow that follows the reading direction.
 *
 * @return string
 */
function yf_sec_arrow() {
	return '<svg class="yf-s-arrow yf-flip" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 12h15M14 6.5 19.5 12 14 17.5"/></svg>';
}

/**
 * The address of a url setting, or the fallback.
 *
 * @param mixed  $url      Url setting (array) or string.
 * @param string $fallback Fallback address.
 * @return array{0:string,1:string} array( href, extra attributes (escaped) ).
 */
function yf_sec_href( $url, $fallback = '' ) {
	$href  = '';
	$attrs = '';
	if ( is_array( $url ) && ! empty( $url['url'] ) ) {
		$href = (string) $url['url'];
		$rel  = array();
		if ( ! empty( $url['blank'] ) ) {
			$attrs .= ' target="_blank"';
			$rel[]  = 'noopener';
		}
		if ( ! empty( $url['nofollow'] ) ) {
			$rel[] = 'nofollow';
		}
		if ( $rel ) {
			$attrs .= ' rel="' . esc_attr( implode( ' ', $rel ) ) . '"';
		}
	} elseif ( is_string( $url ) && '' !== $url ) {
		$href = $url;
	}
	if ( '' === $href ) {
		$href = (string) $fallback;
	}
	return array( $href, $attrs );
}

/**
 * A link (empty string when there is no address).
 *
 * @param mixed  $url      Url setting.
 * @param string $fallback Fallback address.
 * @param string $class    Classes.
 * @param string $inner    Escaped inner HTML.
 * @return string
 */
function yf_sec_link( $url, $fallback, $class, $inner ) {
	list( $href, $attrs ) = yf_sec_href( $url, $fallback );
	if ( '' === $href ) {
		return '';
	}
	$esc = 0 === strpos( $href, '#' ) ? esc_attr( $href ) : esc_url( $href );
	return '<a href="' . $esc . '" class="' . esc_attr( $class ) . '"' . $attrs . '>' . $inner . '</a>';
}

/**
 * A button (empty without a label).
 *
 * @param string $label    Label.
 * @param mixed  $url      Url setting.
 * @param string $fallback Fallback address.
 * @param string $variant  primary | dark | ghost | link | light.
 * @param string $extra    Extra classes.
 * @return string
 */
function yf_sec_btn( $label, $url, $fallback = '', $variant = 'primary', $extra = '' ) {
	$label = trim( (string) $label );
	if ( '' === $label ) {
		return '';
	}
	$inner = '<span>' . esc_html( $label ) . '</span>';
	if ( 'link' === $variant ) {
		$inner .= yf_sec_arrow();
	}
	return yf_sec_link( $url, $fallback, trim( 'yf-btn yf-btn--' . $variant . ' ' . $extra ), $inner );
}

/**
 * The shop page address (in the visitor's language through the i18n module's
 * permalink filters).
 *
 * @return string
 */
function yf_sec_shop_url() {
	if ( function_exists( 'wc_get_page_permalink' ) ) {
		return (string) wc_get_page_permalink( 'shop' );
	}
	return home_url( '/' );
}

/**
 * An image: a library attachment with width/height and srcset, or an
 * address; a botanical placeholder when there is none.
 *
 * @param array $media Normalised image (id, url, alt).
 * @param array $opt   size, class, sizes, eager (bool), alt, w, h, art (placeholder drawing, '' for none).
 * @return string
 */
function yf_sec_img( $media, array $opt = array() ) {
	$opt   = wp_parse_args(
		$opt,
		array(
			'size'  => 'yf-arch',
			'class' => '',
			'sizes' => '',
			'eager' => false,
			'alt'   => '',
			'w'     => 720,
			'h'     => 960,
			'art'   => 'peony',
		)
	);
	$media = is_array( $media ) ? $media : array();
	$alt   = '' !== $opt['alt'] ? $opt['alt'] : ( isset( $media['alt'] ) ? (string) $media['alt'] : '' );
	$attr  = array(
		'class'    => trim( 'yf-s-img ' . $opt['class'] ),
		'decoding' => 'async',
		'loading'  => $opt['eager'] ? 'eager' : 'lazy',
	);
	if ( $opt['eager'] ) {
		$attr['fetchpriority'] = 'high';
	}
	if ( '' !== $opt['sizes'] ) {
		$attr['sizes'] = $opt['sizes'];
	}
	if ( ! empty( $media['id'] ) ) {
		if ( '' !== $alt ) {
			$attr['alt'] = $alt;
		}
		$html = wp_get_attachment_image( (int) $media['id'], $opt['size'], false, $attr );
		if ( $html ) {
			return $html;
		}
	}
	if ( ! empty( $media['url'] ) ) {
		$out = '<img src="' . esc_url( $media['url'] ) . '" alt="' . esc_attr( $alt ) . '" width="' . (int) $opt['w'] . '" height="' . (int) $opt['h'] . '"';
		foreach ( $attr as $k => $v ) {
			$out .= ' ' . esc_attr( $k ) . '="' . esc_attr( $v ) . '"';
		}
		return $out . '>';
	}
	if ( '' === $opt['art'] ) {
		return '';
	}
	return '<span class="yf-s-ph ' . esc_attr( $opt['class'] ) . '" aria-hidden="true">' . yf_sec_art( $opt['art'] ) . '</span>';
}

/**
 * A note shown only in a builder's preview (visitors see nothing).
 *
 * @param string $text Note.
 * @param array  $ctx  Context.
 * @return string
 */
function yf_sec_note( $text, array $ctx ) {
	if ( empty( $ctx['edit'] ) ) {
		return '';
	}
	return '<div class="yf-s-note" role="note">' . yf_sec_art( 'sprig', 'yf-s-note__art' ) . '<p>' . esc_html( $text ) . '</p></div>';
}

/**
 * Whether a builder's preview is being drawn (Elementor or the Yalla Editor).
 *
 * @param array $ctx Context.
 * @return bool
 */
function yf_sec_editing( array $ctx ) {
	return ! empty( $ctx['edit'] );
}

/**
 * The wax seal: text on a circle around a small flower, slowly turning.
 *
 * @param string $text  Text around the circle.
 * @param string $class Extra classes.
 * @param string $core  Centre: 'flower' or a short text (e.g. "−20%").
 * @return string
 */
function yf_sec_seal( $text, $class = '', $core = 'flower' ) {
	static $n = 0;
	++$n;
	$text = trim( (string) $text );
	if ( '' === $text ) {
		return '';
	}
	$pid  = 'yf-seal-p' . $n;
	$ring = function_exists( 'mb_strtoupper' ) && ! yf_rtl() ? mb_strtoupper( $text ) : $text;
	$out  = '<span class="yf-s-seal ' . esc_attr( $class ) . '">';
	$out .= '<svg class="yf-s-seal__svg" viewBox="0 0 120 120" width="120" height="120" aria-hidden="true" focusable="false">';
	$out .= '<defs><path id="' . esc_attr( $pid ) . '" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1 -86 0"/></defs>';
	$out .= '<circle class="yf-s-seal__disc" cx="60" cy="60" r="58"/>';
	$out .= '<circle class="yf-s-seal__rim" cx="60" cy="60" r="53" fill="none"/>';
	$out .= '<g class="yf-s-seal__ring"><text class="yf-s-seal__text"><textPath href="#' . esc_attr( $pid ) . '" startOffset="0" textLength="266" lengthAdjust="spacing">' . esc_html( $ring . ' · ' ) . '</textPath></text></g>';
	if ( 'flower' === $core ) {
		$out .= '<g class="yf-s-seal__core" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><circle cx="60" cy="60" r="4"/><path d="M60 56c-3-6-3-11 0-14 3 3 3 8 0 14zM64 60c6-3 11-3 14 0-3 3-8 3-14 0zM60 64c3 6 3 11 0 14-3-3-3-8 0-14zM56 60c-6 3-11 3-14 0 3-3 8-3 14 0z"/></g>';
	} else {
		$out .= '<text class="yf-s-seal__big" x="60" y="60" text-anchor="middle" dominant-baseline="central">' . esc_html( $core ) . '</text>';
	}
	$out .= '</svg><span class="screen-reader-text">' . esc_html( $text ) . '</span></span>';
	return $out;
}

/**
 * The stem divider (a thin stem with two leaves).
 *
 * @param string $class Extra classes.
 * @return string
 */
function yf_sec_stem( $class = '' ) {
	return '<svg class="yf-stem ' . esc_attr( $class ) . '" width="120" height="22" viewBox="0 0 120 22" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M4 12c22-2 52-2 112-1"/><path d="M52 11.5c4-6 10-8.5 16-8-3 5-9 8-16 8z"/><path d="M70 11.5c-3 5.5-8.5 8.5-15 8.5 2.5-5 8-8 15-8.5z"/></svg>';
}

/**
 * Stars for a rating, in pollen gold.
 *
 * @param int|float $rating 0–5.
 * @return string
 */
function yf_sec_stars( $rating ) {
	$r = max( 0, min( 5, (int) round( (float) $rating ) ) );
	if ( ! $r ) {
		return '';
	}
	$out = '<span class="yf-s-stars" role="img" aria-label="' . esc_attr(
		/* translators: %d: number of stars out of five */
		sprintf( __( '%d out of 5 stars', 'yalla-flora' ), $r )
	) . '">';
	for ( $i = 1; $i <= 5; $i++ ) {
		$out .= '<svg class="' . ( $i <= $r ? 'is-on' : '' ) . '" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.8l2.7 5.9 6.4.7-4.8 4.3 1.4 6.3L12 16.8 6.3 20l1.4-6.3L2.9 9.4l6.4-.7z"/></svg>';
	}
	return $out . '</span>';
}

/**
 * A price in the visitor's currency (the currency module converts).
 *
 * @param float $amount Amount in the base currency.
 * @return string Safe HTML.
 */
function yf_sec_money( $amount ) {
	if ( function_exists( 'yf_money' ) ) {
		return (string) yf_money( (float) $amount );
	}
	if ( function_exists( 'wc_price' ) ) {
		return (string) wc_price( (float) $amount );
	}
	return esc_html( yf_num( $amount, 0 ) );
}

/**
 * Attributes of an element that rises into view once.
 *
 * @param int $delay Order in a group (staggered 80ms each).
 * @return string
 */
function yf_sec_reveal( $delay = 0 ) {
	return ' data-yf-reveal' . ( $delay ? ' style="--yf-d:' . (int) $delay . '"' : '' );
}

/**
 * Allowed tags for rich text in a section.
 *
 * @param string $html Rich text.
 * @return string
 */
function yf_sec_rich( $html ) {
	return wp_kses_post( wpautop( (string) $html ) );
}
