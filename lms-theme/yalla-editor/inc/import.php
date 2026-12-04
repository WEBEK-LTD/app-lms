<?php
/**
 * Yalla Editor import: a page that has no Yalla Editor layout yet opens in
 * the editor with its own content already in it, as containers and widgets.
 * Nothing is written: the page keeps showing what it shows until the first
 * save (see yalla_editor_keep_original() in store.php).
 *
 * The import (yalla_editor_import()) looks, in this order, at:
 * - Elementor data (the _elementor_data meta, read as JSON, so it works with
 *   Elementor switched off): sections, columns, containers and widgets, the
 *   theme's own Yalla widgets carried over with their settings ('elementor');
 * - the Yalla Academy look's designed pages: each Academy section made from
 *   its markup into the matching yac-* widget ('template');
 * - the classic looks' own pages: the front page sections (Customizer) and
 *   the About, Contact, Questions, Instructors and legal page templates, as
 *   the theme's Yalla sections ('template');
 * - blocks: each block as the matching widget, the theme's patterns (story,
 *   values, call to action, questions) as their Yalla sections ('blocks');
 * - classic content, split into headings, text, pictures and the rest
 *   ('classic').
 * Anything without a match becomes an HTML widget holding its markup, so
 * nothing is lost. The result goes through yalla_editor_clean_data().
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * A page's own content as a Yalla Editor layout (nothing is written).
 *
 * @param int $post_id Post.
 * @return array array( 'data' => array( v, els, page ), 'from' => template | blocks | elementor | classic ), or empty.
 */
function yalla_editor_import( $post_id ) {
	$post = get_post( (int) $post_id );
	if ( ! $post || ! in_array( $post->post_type, yalla_editor_post_types(), true ) ) {
		return array();
	}
	yalla_editor_imp_tally( 0, true );

	// Dynamic blocks and widgets drawn while converting read the page being converted.
	global $post;
	$was  = $post;
	$post = get_post( (int) $post_id ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- the page being converted, for blocks that read it; restored below.
	setup_postdata( $post );
	$found = yalla_editor_imp_find( $post );
	$post  = $was; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
	if ( $was instanceof WP_Post ) {
		setup_postdata( $was );
	} else {
		wp_reset_postdata();
	}

	/**
	 * A page's content as Yalla Editor elements, before it is cleaned.
	 *
	 * @param array   $found array( 'els' => elements, 'from' => source, 'layout' => default | full | canvas ), or empty.
	 * @param WP_Post $post  The page.
	 */
	$found = apply_filters( 'yalla_editor_import', $found, get_post( (int) $post_id ) );
	if ( ! is_array( $found ) || empty( $found['els'] ) || ! is_array( $found['els'] ) ) {
		return array();
	}
	// Cleaned as the save will clean it for this person: someone who may add
	// any markup keeps the page's own markup (icons drawn in SVG, for one),
	// which the site already shows; for anyone else it is cleaned to safe markup.
	$data = yalla_editor_clean_data(
		array(
			'els'  => $found['els'],
			'page' => array( 'layout' => isset( $found['layout'] ) ? $found['layout'] : 'full' ),
		),
		! current_user_can( 'unfiltered_html' )
	);
	if ( ! $data['els'] ) {
		return array();
	}
	return array(
		'data' => $data,
		'from' => isset( $found['from'] ) && in_array( $found['from'], array( 'template', 'blocks', 'elementor', 'classic' ), true ) ? $found['from'] : 'blocks',
	);
}

/**
 * Where a page's content comes from, made into elements.
 *
 * @param WP_Post $post Page.
 * @return array array( els, from, layout ) or empty.
 */
function yalla_editor_imp_find( WP_Post $post ) {
	$el = yalla_editor_imp_el_data( $post->ID );
	if ( $el ) {
		$els = yalla_editor_imp_el_list( $el, 0 );
		if ( $els ) {
			return array(
				'els'    => $els,
				'from'   => 'elementor',
				'layout' => 'elementor_canvas' === get_page_template_slug( $post ) ? 'canvas' : 'full',
			);
		}
	}
	$content = (string) $post->post_content;
	if ( yalla_editor_imp_academy() && yalla_editor_imp_from_template( $post ) ) {
		$els = yalla_editor_imp_content( $content );
		if ( $els ) {
			return array(
				'els'    => $els,
				'from'   => 'template',
				'layout' => 'full',
			);
		}
	}
	if ( ! yalla_editor_imp_academy() ) {
		$key = yalla_editor_imp_template_key( $post );
		$els = '' !== $key ? yalla_editor_imp_template( $post, $key ) : array();
		if ( $els ) {
			return array(
				'els'    => $els,
				'from'   => 'template',
				'layout' => 'full',
			);
		}
	}
	if ( '' === trim( $content ) ) {
		return array();
	}
	$els = yalla_editor_imp_content( $content );
	if ( ! $els ) {
		return array();
	}
	$tpl = (string) get_page_template_slug( $post );
	return array(
		'els'    => $els,
		'from'   => has_blocks( $content ) ? 'blocks' : 'classic',
		// The page keeps the frame it has: the theme's page with its title, or the full width.
		'layout' => '' === $tpl || 'default' === $tpl ? 'default' : yalla_editor_layout_of( $post->ID ),
	);
}

/**
 * Whether a page shows one of the theme's own designs (an Academy designed
 * page, or a classic look's page template or front page sections).
 *
 * @param WP_Post $post Page.
 * @return bool
 */
function yalla_editor_imp_from_template( WP_Post $post ) {
	if ( yalla_editor_imp_academy() ) {
		return (bool) preg_match( '/yac-hero-shell|yacp-sec|yacp-faqsec|wp:yac\/faq/', (string) $post->post_content );
	}
	return '' !== yalla_editor_imp_template_key( $post );
}

/**
 * Whether the Yalla Academy look is on, with its widgets.
 *
 * @return bool
 */
function yalla_editor_imp_academy() {
	return function_exists( 'yalla_ac_active' ) && yalla_ac_active() && yalla_editor_imp_has( 'yac-hero' );
}

/**
 * Whether a widget is registered.
 *
 * @param string $name Widget.
 * @return bool
 */
function yalla_editor_imp_has( $name ) {
	$all = yalla_editor_widgets();
	return isset( $all[ $name ] );
}

/**
 * Post content (blocks or classic) as top-level containers.
 *
 * @param string $content Content.
 * @return array
 */
function yalla_editor_imp_content( $content ) {
	$content = (string) $content;
	if ( '' === trim( $content ) ) {
		return array();
	}
	$nodes = has_blocks( $content ) ? yalla_editor_imp_blocks( parse_blocks( $content ), 1 ) : yalla_editor_imp_html( $content, 1 );
	return yalla_editor_imp_sections( $nodes );
}

/* ------------------------------------------------------------ elements */

/**
 * Elements made so far in this import (so a page stops at YALLA_EDITOR_MAX_ELS).
 *
 * @param int  $add   Elements made now.
 * @param bool $reset Start again.
 * @return int
 */
function yalla_editor_imp_tally( $add = 0, $reset = false ) {
	static $n = 0;
	if ( $reset ) {
		$n = 0;
	}
	$n += (int) $add;
	return $n;
}

/**
 * Whether the page holds as many elements as it may.
 *
 * @return bool
 */
function yalla_editor_imp_full() {
	return yalla_editor_imp_tally() >= YALLA_EDITOR_MAX_ELS;
}

/**
 * A widget (ids are given when it is cleaned).
 *
 * @param string $name Widget.
 * @param array  $s    Settings.
 * @return array
 */
function yalla_editor_imp_w( $name, array $s = array() ) {
	return array(
		'id' => yalla_editor_imp_id(),
		't'  => 'w',
		'w'  => $name,
		's'  => yalla_editor_imp_rows( $s ),
	);
}

/**
 * A container.
 *
 * @param array $kids Elements inside.
 * @param array $s    Settings.
 * @return array
 */
function yalla_editor_imp_c( array $kids, array $s = array() ) {
	return array(
		'id' => yalla_editor_imp_id(),
		't'  => 'c',
		's'  => $s,
		'c'  => array_values( $kids ),
	);
}

/**
 * The next element's id. Ids follow the order the elements are made in, so
 * the same page gives the same ids each time (the editor and its preview
 * each make the layout, and must agree); they are shorter than the ids the
 * editor gives new elements, so they never meet.
 *
 * @return string
 */
function yalla_editor_imp_id() {
	return 'm' . base_convert( (string) yalla_editor_imp_tally( 1 ), 10, 36 );
}

/**
 * Gives the rows of a widget's lists their ids, in order (see yalla_editor_imp_id()).
 *
 * @param array $s Settings.
 * @return array
 */
function yalla_editor_imp_rows( array $s ) {
	foreach ( $s as $k => $v ) {
		if ( ! is_array( $v ) || ! $v || array_keys( $v ) !== range( 0, count( $v ) - 1 ) ) {
			continue;
		}
		foreach ( $v as $i => $row ) {
			if ( is_array( $row ) && ! isset( $row['id'], $row['url'] ) && ! isset( $row['_id'] ) ) {
				$s[ $k ][ $i ] = array( '_id' => 'r' . base_convert( (string) yalla_editor_imp_tally(), 10, 36 ) . 'x' . $i ) + $row;
			}
		}
	}
	return $s;
}

/**
 * Sides of a dims setting.
 *
 * @param mixed  $t Top.
 * @param mixed  $e End.
 * @param mixed  $b Bottom.
 * @param mixed  $s Start.
 * @param string $u Unit.
 * @return array
 */
function yalla_editor_imp_dims( $t, $e, $b, $s, $u = 'px' ) {
	return array(
		't' => (string) $t,
		'e' => (string) $e,
		'b' => (string) $b,
		's' => (string) $s,
		'u' => $u,
	);
}

/**
 * A theme section widget in a full-width container without padding or gaps:
 * the widget draws its own width and spacing (as yalla_theme_el_row()).
 *
 * @param array $widget Widget.
 * @return array
 */
function yalla_editor_imp_band( array $widget ) {
	return yalla_editor_imp_c(
		array( $widget ),
		array(
			'width_in' => 'full',
			'_padding' => yalla_editor_imp_dims( 0, 0, 0, 0 ),
			'gap'      => '0px',
		)
	);
}

/**
 * Marks an element as a section of its own (not grouped with the text around it).
 *
 * @param array $node Element.
 * @return array
 */
function yalla_editor_imp_own( array $node ) {
	$node['_sec'] = true;
	return $node;
}

/**
 * An HTML widget.
 *
 * @param string $html Markup.
 * @return array|null
 */
function yalla_editor_imp_code( $html ) {
	$html = trim( (string) $html );
	// Notes in the markup alone show nothing.
	if ( '' === trim( (string) preg_replace( '/<!--.*?-->/s', '', $html ) ) ) {
		return null;
	}
	return yalla_editor_imp_w( 'html', array( 'code' => $html ) );
}

/**
 * Top-level containers from a list of elements: widgets in a row share a
 * container until a big heading starts the next one; containers and theme
 * sections stand alone.
 *
 * @param array $nodes Elements.
 * @return array
 */
function yalla_editor_imp_sections( array $nodes ) {
	$out = array();
	$run = array();
	foreach ( $nodes as $n ) {
		if ( ! is_array( $n ) || empty( $n['t'] ) ) {
			continue;
		}
		$own = ! empty( $n['_sec'] );
		unset( $n['_sec'] );
		if ( 'c' === $n['t'] || $own ) {
			if ( $run ) {
				$out[] = yalla_editor_imp_c( $run );
				$run   = array();
			}
			$out[] = 'c' === $n['t'] ? $n : yalla_editor_imp_band( $n );
			continue;
		}
		if ( $run && 'heading' === $n['w'] && isset( $n['s']['tag'] ) && in_array( $n['s']['tag'], array( 'h1', 'h2' ), true ) ) {
			$out[] = yalla_editor_imp_c( $run );
			$run   = array();
		}
		$run[] = $n;
	}
	if ( $run ) {
		$out[] = yalla_editor_imp_c( $run );
	}
	return $out;
}

/**
 * Removes the section marks of elements placed inside a container.
 *
 * @param array $nodes Elements.
 * @return array
 */
function yalla_editor_imp_inside( array $nodes ) {
	$out = array();
	foreach ( $nodes as $n ) {
		if ( is_array( $n ) ) {
			unset( $n['_sec'] );
			$out[] = $n;
		}
	}
	return $out;
}

/* ------------------------------------------------------------ values */

/**
 * A picture: its library id (from the source, or found by its address) and address.
 *
 * @param mixed  $id  Attachment id.
 * @param string $url Address.
 * @param string $alt Alternative text.
 * @return array
 */
function yalla_editor_imp_media( $id, $url = '', $alt = '' ) {
	$id  = absint( $id );
	$url = trim( (string) $url );
	if ( $id && 'attachment' !== get_post_type( $id ) ) {
		$id = 0;
	}
	if ( ! $id && '' !== $url ) {
		$id = yalla_editor_imp_attachment( $url );
	}
	if ( $id && '' === $url ) {
		$url = (string) wp_get_attachment_url( $id );
	}
	if ( ! $id && '' === $url ) {
		return array();
	}
	$m = array(
		'id'  => $id,
		'url' => $url,
	);
	if ( '' !== trim( (string) $alt ) ) {
		$m['alt'] = trim( (string) $alt );
	}
	return $m;
}

/**
 * The library id of an uploaded file's address (a resized copy too), or 0.
 *
 * @param string $url Address.
 * @return int
 */
function yalla_editor_imp_attachment( $url ) {
	static $seen = array();
	$url         = (string) preg_replace( '/[?#].*$/', '', $url );
	if ( isset( $seen[ $url ] ) ) {
		return $seen[ $url ];
	}
	// Each look-up is a query: only so many on one page.
	if ( count( $seen ) >= YALLA_EDITOR_MAX_MEDIA || false === strpos( $url, '/' ) ) {
		return 0;
	}
	$id = (int) attachment_url_to_postid( $url );
	if ( ! $id ) {
		$full = (string) preg_replace( '/-(?:\d+x\d+|scaled)(\.[a-z0-9]+)$/i', '$1', $url );
		$id   = $full !== $url ? (int) attachment_url_to_postid( $full ) : 0;
	}
	$seen[ $url ] = $id;
	return $id;
}

/**
 * A link in the editor's url control format.
 *
 * @param string $href     Address.
 * @param bool   $blank    Opens in a new tab.
 * @param bool   $nofollow Not followed by search engines.
 * @return array
 */
function yalla_editor_imp_link( $href, $blank = false, $nofollow = false ) {
	$href = trim( (string) $href );
	if ( '' === $href ) {
		return array();
	}
	return array(
		'url'      => $href,
		'blank'    => $blank ? 'yes' : '',
		'nofollow' => $nofollow ? 'yes' : '',
	);
}

/**
 * A colour from the block editor (a palette name or a value) for a colour control.
 *
 * @param string $v Palette slug, "var:preset|color|slug" or a colour.
 * @return string
 */
function yalla_editor_imp_color( $v ) {
	$v = trim( (string) $v );
	if ( '' === $v ) {
		return '';
	}
	if ( preg_match( '/^var(?::preset\|color\||\(--wp--preset--color--)([a-z0-9-]+)\)?$/', $v, $m ) ) {
		$v = $m[1];
	}
	$clean = yalla_editor_clean_color( $v );
	if ( '' !== $clean ) {
		return $clean;
	}
	$slug = sanitize_key( $v );
	$kit  = array(
		'brand'    => 'g:primary',
		'ink'      => 'g:text',
		'ink-soft' => 'g:text',
		'muted'    => 'g:muted',
		'line'     => 'g:line',
		'soft'     => 'g:soft',
		'paper'    => 'g:surface',
		'panel'    => 'g:panel',
	);
	if ( isset( $kit[ $slug ] ) ) {
		return $kit[ $slug ];
	}
	if ( function_exists( 'wp_get_global_settings' ) ) {
		$palette = wp_get_global_settings( array( 'color', 'palette' ) );
		foreach ( is_array( $palette ) ? $palette : array() as $origin ) {
			foreach ( is_array( $origin ) ? $origin : array() as $c ) {
				if ( isset( $c['slug'], $c['color'] ) && $c['slug'] === $slug ) {
					return yalla_editor_clean_color( (string) $c['color'] );
				}
			}
		}
	}
	return '';
}

/**
 * A block editor size ("24px", "1.5rem", "var:preset|spacing|40") as a size, or ''.
 *
 * @param mixed $v Value.
 * @return string
 */
function yalla_editor_imp_size( $v ) {
	if ( is_numeric( $v ) ) {
		return $v . 'px';
	}
	$v = trim( (string) $v );
	if ( preg_match( '/^var:preset\|spacing\|(\d+)$/', $v, $m ) ) {
		// The default spacing scale: 20 to 80, from 0.44rem to 5.06rem.
		$scale = array(
			'20' => '7px',
			'30' => '11px',
			'40' => '16px',
			'50' => '24px',
			'60' => '36px',
			'70' => '54px',
			'80' => '81px',
		);
		return isset( $scale[ $m[1] ] ) ? $scale[ $m[1] ] : '';
	}
	return preg_match( '/^-?\d+(?:\.\d+)?(?:px|em|rem|%|vw|vh)$/', $v ) ? $v : '';
}

/**
 * A block editor padding (style.spacing.padding) as dims, or empty.
 *
 * @param mixed $p Padding.
 * @return array
 */
function yalla_editor_imp_spacing( $p ) {
	if ( ! is_array( $p ) ) {
		$one = yalla_editor_imp_size( $p );
		$p   = '' !== $one ? array(
			'top'    => $one,
			'right'  => $one,
			'bottom' => $one,
			'left'   => $one,
		) : array();
	}
	$out  = array();
	$unit = 'px';
	$map  = array(
		'top'    => 't',
		'bottom' => 'b',
		'left'   => is_rtl() ? 'e' : 's',
		'right'  => is_rtl() ? 's' : 'e',
	);
	foreach ( $map as $side => $key ) {
		$v = isset( $p[ $side ] ) ? yalla_editor_imp_size( $p[ $side ] ) : '';
		if ( preg_match( '/^(-?\d+(?:\.\d+)?)(px|em|rem|%)$/', $v, $m ) ) {
			$out[ $key ] = $m[1];
			$unit        = $m[2];
		}
	}
	if ( ! $out ) {
		return array();
	}
	return $out + array( 'u' => $unit );
}

/* ------------------------------------------------------------ markup */

// phpcs:disable WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase -- DOMDocument's own property names.

/**
 * Markup parsed: the element that holds it (in a document of its own).
 *
 * @param string $html Markup.
 * @return DOMElement|null
 */
function yalla_editor_imp_dom( $html ) {
	if ( ! class_exists( 'DOMDocument' ) ) {
		return null;
	}
	$doc  = new DOMDocument();
	$prev = libxml_use_internal_errors( true );
	$ok   = $doc->loadHTML( '<?xml encoding="utf-8" ?><div data-yeimp="1">' . $html . '</div>', LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD | LIBXML_NONET );
	libxml_clear_errors();
	libxml_use_internal_errors( $prev );
	if ( ! $ok ) {
		return null;
	}
	$xp   = new DOMXPath( $doc );
	$root = $xp->query( '//div[@data-yeimp="1"]' );
	return $root && $root->length ? $root->item( 0 ) : null;
}

/**
 * The classes of an element.
 *
 * @param DOMNode $el Element.
 * @return string[]
 */
function yalla_editor_imp_cls( $el ) {
	if ( ! $el instanceof DOMElement ) {
		return array();
	}
	return array_values( array_filter( preg_split( '/\s+/', trim( $el->getAttribute( 'class' ) ) ) ) );
}

/**
 * Whether an element has a class.
 *
 * @param DOMNode $el  Element.
 * @param string  $cls Class.
 * @return bool
 */
function yalla_editor_imp_is( $el, $cls ) {
	return in_array( $cls, yalla_editor_imp_cls( $el ), true );
}

/**
 * Elements under an element with a class (all of them, in order).
 *
 * @param DOMNode $el  Element.
 * @param string  $cls Class ('' for any).
 * @param string  $tag Tag ('*' for any).
 * @param bool    $kid Children only.
 * @return DOMElement[]
 */
function yalla_editor_imp_all( $el, $cls, $tag = '*', $kid = false ) {
	if ( ! $el instanceof DOMElement ) {
		return array();
	}
	$xp   = new DOMXPath( $el->ownerDocument );
	$path = ( $kid ? './' : './/' ) . $tag . ( '' !== $cls ? '[contains(concat(" ", normalize-space(@class), " "), " ' . $cls . ' ")]' : '' );
	$out  = array();
	foreach ( $xp->query( $path, $el ) as $n ) {
		$out[] = $n;
	}
	return $out;
}

/**
 * The first element under an element with a class.
 *
 * @param DOMNode $el  Element.
 * @param string  $cls Class.
 * @param string  $tag Tag.
 * @return DOMElement|null
 */
function yalla_editor_imp_one( $el, $cls, $tag = '*' ) {
	$all = yalla_editor_imp_all( $el, $cls, $tag );
	return $all ? $all[0] : null;
}

/**
 * The child elements of an element.
 *
 * @param DOMNode $el Element.
 * @return DOMElement[]
 */
function yalla_editor_imp_kids( $el ) {
	$out = array();
	if ( $el instanceof DOMElement ) {
		foreach ( $el->childNodes as $n ) {
			if ( $n instanceof DOMElement ) {
				$out[] = $n;
			}
		}
	}
	return $out;
}

/**
 * The text of an element, on one line ('' for none).
 *
 * @param DOMNode|null $el   Element.
 * @param string       $skip Class of children to leave out.
 * @return string
 */
function yalla_editor_imp_text( $el, $skip = '' ) {
	if ( ! $el instanceof DOMNode ) {
		return '';
	}
	if ( '' === $skip ) {
		$text = $el->textContent;
	} else {
		$text = '';
		foreach ( $el->childNodes as $n ) {
			if ( $n instanceof DOMElement && ( yalla_editor_imp_is( $n, $skip ) || 'svg' === strtolower( $n->nodeName ) ) ) {
				continue;
			}
			$text .= $n->textContent;
		}
	}
	return trim( (string) preg_replace( '/\s+/u', ' ', $text ) );
}

/**
 * The markup of an element (with the element).
 *
 * @param DOMNode $el Element.
 * @return string
 */
function yalla_editor_imp_outer( $el ) {
	return $el instanceof DOMNode ? (string) $el->ownerDocument->saveHTML( $el ) : '';
}

/**
 * The markup inside an element.
 *
 * @param DOMNode $el Element.
 * @return string
 */
function yalla_editor_imp_inner( $el ) {
	$out = '';
	if ( $el instanceof DOMNode ) {
		foreach ( $el->childNodes as $n ) {
			$out .= $el->ownerDocument->saveHTML( $n );
		}
	}
	return trim( $out );
}

/**
 * The tag name of a node ('#text' for text).
 *
 * @param DOMNode $n Node.
 * @return string
 */
function yalla_editor_imp_tag( $n ) {
	return $n instanceof DOMNode ? strtolower( $n->nodeName ) : '';
}

/**
 * A picture in markup as a media value (the id from its wp-image-N class, or its address).
 *
 * @param DOMElement|null $img Image.
 * @return array
 */
function yalla_editor_imp_img( $img ) {
	if ( ! $img instanceof DOMElement ) {
		return array();
	}
	$id = 0;
	if ( preg_match( '/\bwp-image-(\d+)\b/', $img->getAttribute( 'class' ), $m ) ) {
		$id = (int) $m[1];
	}
	return yalla_editor_imp_media( $id, $img->getAttribute( 'src' ), $img->getAttribute( 'alt' ) );
}

/* ------------------------------------------------------------ classic content */

/**
 * Classic content (or any markup) as widgets: headings, text, pictures,
 * shortcodes, videos, lines, and HTML for the rest. Yalla Academy sections
 * become their widgets.
 *
 * @param string $html  Markup.
 * @param int    $depth Depth of the elements made.
 * @return array
 */
function yalla_editor_imp_html( $html, $depth ) {
	$html = (string) $html;
	if ( yalla_editor_imp_academy() && preg_match( '/yac-hero-shell|yacp-sec\b/', $html ) ) {
		$ac = yalla_editor_imp_ac_html( $html, $depth );
		if ( $ac ) {
			return $ac;
		}
	}
	$root = yalla_editor_imp_dom( shortcode_unautop( wpautop( $html ) ) );
	if ( ! $root ) {
		$code = yalla_editor_imp_code( $html );
		return $code ? array( $code ) : array();
	}
	$out  = array();
	$text = '';
	$flow = function () use ( &$text, &$out ) {
		if ( '' !== trim( $text ) ) {
			$out[] = yalla_editor_imp_w( 'text', array( 'text' => trim( $text ) ) );
		}
		$text = '';
	};
	foreach ( $root->childNodes as $n ) {
		if ( yalla_editor_imp_full() ) {
			break;
		}
		$tag = yalla_editor_imp_tag( $n );
		if ( '#text' === $tag ) {
			if ( '' !== trim( $n->textContent ) ) {
				$text .= '<p>' . esc_html( trim( $n->textContent ) ) . '</p>';
			}
			continue;
		}
		if ( ! $n instanceof DOMElement ) {
			continue;
		}
		$node = yalla_editor_imp_html_one( $n );
		if ( 'text' === $node ) {
			$text .= yalla_editor_imp_outer( $n );
			continue;
		}
		$flow();
		if ( $node ) {
			$out[] = $node;
		}
	}
	$flow();
	return $out;
}

/**
 * One top-level element of classic content as a widget ('text' when it is
 * part of the running text, null when it is left out).
 *
 * @param DOMElement $n Element.
 * @return array|string|null
 */
function yalla_editor_imp_html_one( DOMElement $n ) {
	$tag = yalla_editor_imp_tag( $n );
	if ( preg_match( '/^h([1-6])$/', $tag ) ) {
		$align = '';
		if ( preg_match( '/\bhas-text-align-(left|center|right)\b/', $n->getAttribute( 'class' ), $m ) ) {
			$align = yalla_editor_imp_align( $m[1] );
		}
		return yalla_editor_imp_w(
			'heading',
			array(
				'title' => yalla_editor_imp_inner( $n ),
				'tag'   => $tag,
				'align' => $align,
			)
		);
	}
	if ( 'hr' === $tag ) {
		return yalla_editor_imp_w( 'divider', array( 'align' => 'center' ) );
	}
	if ( 'p' === $tag ) {
		$plain = trim( $n->textContent );
		$kids  = yalla_editor_imp_kids( $n );
		// A shortcode on its own line.
		if ( ! $kids && preg_match( '/^\[[a-z0-9_-]+[^\]]*\](?:.*\[\/[a-z0-9_-]+\])?$/is', $plain ) ) {
			return yalla_editor_imp_w( 'shortcode', array( 'code' => $plain ) );
		}
		// An address on its own line (an embed).
		if ( ! $kids && preg_match( '#^https?://\S+$#i', $plain ) ) {
			$video = yalla_editor_imp_video_url( $plain );
			return $video ? $video : 'text';
		}
		// A picture on its own (with a link).
		$img = yalla_editor_imp_one( $n, '', 'img' );
		if ( $img && '' === $plain && count( $kids ) === 1 ) {
			$a = 'a' === yalla_editor_imp_tag( $kids[0] ) ? $kids[0] : null;
			return yalla_editor_imp_image( $img, $a, '' );
		}
		return 'text';
	}
	if ( in_array( $tag, array( 'ul', 'ol', 'blockquote', 'table', 'pre', 'dl', 'address' ), true ) ) {
		return 'text';
	}
	if ( 'figure' === $tag || 'img' === $tag ) {
		$img = 'img' === $tag ? $n : yalla_editor_imp_one( $n, '', 'img' );
		if ( $img ) {
			$a   = yalla_editor_imp_one( $n, '', 'a' );
			$cap = yalla_editor_imp_one( $n, '', 'figcaption' );
			return yalla_editor_imp_image( $img, $a && $a->getElementsByTagName( 'img' )->length ? $a : null, $cap ? yalla_editor_imp_inner( $cap ) : '' );
		}
		$table = yalla_editor_imp_one( $n, '', 'table' );
		if ( $table ) {
			return 'text';
		}
	}
	if ( 'iframe' === $tag ) {
		$video = yalla_editor_imp_video_url( $n->getAttribute( 'src' ) );
		if ( $video ) {
			return $video;
		}
	}
	if ( 'video' === $tag ) {
		$src = $n->getAttribute( 'src' );
		if ( '' === $src ) {
			$source = yalla_editor_imp_one( $n, '', 'source' );
			$src    = $source ? $source->getAttribute( 'src' ) : '';
		}
		if ( '' !== $src ) {
			return yalla_editor_imp_w(
				'video',
				array(
					'src'      => 'hosted',
					'file'     => yalla_editor_imp_media( 0, $src ),
					'autoplay' => $n->hasAttribute( 'autoplay' ) ? 'yes' : '',
					'loop'     => $n->hasAttribute( 'loop' ) ? 'yes' : '',
					'controls' => $n->hasAttribute( 'controls' ) ? 'yes' : '',
				)
			);
		}
	}
	if ( 'script' === $tag || 'style' === $tag ) {
		return yalla_editor_imp_code( yalla_editor_imp_outer( $n ) );
	}
	return yalla_editor_imp_code( yalla_editor_imp_outer( $n ) );
}

/**
 * A text alignment (left | center | right) as the editor's (start | center | end).
 *
 * @param string $a Alignment.
 * @return string
 */
function yalla_editor_imp_align( $a ) {
	$a = strtolower( (string) $a );
	if ( 'center' === $a || 'justify' === $a ) {
		return $a;
	}
	if ( 'left' === $a ) {
		return is_rtl() ? 'end' : 'start';
	}
	if ( 'right' === $a ) {
		return is_rtl() ? 'start' : 'end';
	}
	return in_array( $a, array( 'start', 'end' ), true ) ? $a : '';
}

/**
 * An image widget from an img element.
 *
 * @param DOMElement      $img     Image.
 * @param DOMElement|null $a       Its link.
 * @param string          $caption Caption.
 * @return array|null
 */
function yalla_editor_imp_image( DOMElement $img, $a, $caption ) {
	$m = yalla_editor_imp_img( $img );
	if ( ! $m ) {
		return null;
	}
	$s = array(
		'image'   => $m,
		'caption' => $caption,
	);
	if ( preg_match( '/\bsize-(thumbnail|medium|medium_large|large|full)\b/', $img->getAttribute( 'class' ), $mm ) ) {
		$s['size'] = $mm[1];
	}
	if ( preg_match( '/\balign(left|center|right)\b/', $img->getAttribute( 'class' ), $mm ) ) {
		$s['align'] = yalla_editor_imp_align( $mm[1] );
	}
	if ( $a instanceof DOMElement && '' !== $a->getAttribute( 'href' ) ) {
		$s['link'] = yalla_editor_imp_link( $a->getAttribute( 'href' ), '_blank' === $a->getAttribute( 'target' ), false !== strpos( $a->getAttribute( 'rel' ), 'nofollow' ) );
	}
	return yalla_editor_imp_w( 'image', $s );
}

/**
 * A video widget for a YouTube or Vimeo address (null for other addresses).
 *
 * @param string $url Address.
 * @return array|null
 */
function yalla_editor_imp_video_url( $url ) {
	$url = trim( (string) $url );
	$src = '';
	if ( preg_match( '~(?:youtube\.com|youtube-nocookie\.com|youtu\.be)/~i', $url ) ) {
		$src = 'youtube';
		if ( preg_match( '~/embed/([A-Za-z0-9_-]{11})~', $url, $m ) ) {
			$url = 'https://www.youtube.com/watch?v=' . $m[1];
		}
	} elseif ( preg_match( '~vimeo\.com/~i', $url ) ) {
		$src = 'vimeo';
	}
	if ( '' === $src ) {
		return null;
	}
	return yalla_editor_imp_w(
		'video',
		array(
			'src' => $src,
			'url' => yalla_editor_imp_link( $url ),
		)
	);
}

/* ------------------------------------------------------------ blocks */

/**
 * Blocks as elements: the theme's patterns as their sections, text blocks
 * in a row as one text widget, groups and columns as containers.
 *
 * @param array $blocks Blocks (parse_blocks()).
 * @param int   $depth  Depth of the elements made.
 * @return array
 */
function yalla_editor_imp_blocks( array $blocks, $depth ) {
	$blocks = array_values(
		array_filter(
			$blocks,
			function ( $b ) {
				return is_array( $b ) && ( ! empty( $b['blockName'] ) || '' !== trim( (string) ( $b['innerHTML'] ?? '' ) ) );
			}
		)
	);
	$out    = array();
	$text   = '';
	$flow   = function () use ( &$text, &$out ) {
		if ( '' !== trim( $text ) ) {
			$out[] = yalla_editor_imp_w( 'text', array( 'text' => trim( $text ) ) );
		}
		$text = '';
	};
	$count  = count( $blocks );
	for ( $i = 0; $i < $count; $i++ ) {
		if ( yalla_editor_imp_full() ) {
			break;
		}
		$found = yalla_editor_imp_pattern( $blocks, $i );
		if ( $found ) {
			$flow();
			$out[] = $found[0];
			$i    += $found[1] - 1;
			continue;
		}
		$b    = $blocks[ $i ];
		$name = (string) $b['blockName'];
		if ( in_array( $name, array( 'core/paragraph', 'core/list', 'core/quote', 'core/pullquote', 'core/table', 'core/preformatted', 'core/code', 'core/verse' ), true ) ) {
			$text .= yalla_editor_imp_rendered( $b );
			continue;
		}
		if ( 'core/details' === $name ) {
			$flow();
			$items = array();
			while ( $i < $count && 'core/details' === $blocks[ $i ]['blockName'] ) {
				$items[] = yalla_editor_imp_details( $blocks[ $i ] );
				++$i;
			}
			--$i;
			$out[] = yalla_editor_imp_w(
				'accordion',
				array(
					'items' => $items,
					'first' => '',
					'one'   => '',
				)
			);
			continue;
		}
		$flow();
		foreach ( yalla_editor_imp_block( $b, $depth ) as $node ) {
			$out[] = $node;
		}
	}
	$flow();
	return $out;
}

/**
 * A block's markup as the site shows it (without block comments).
 *
 * @param array $b Block.
 * @return string
 */
function yalla_editor_imp_rendered( array $b ) {
	$html = render_block( $b );
	return trim( (string) preg_replace( '/<!--\s*\/?wp:[^>]*-->/', '', (string) $html ) );
}

/**
 * A Details block as an accordion item.
 *
 * @param array $b Block.
 * @return array
 */
function yalla_editor_imp_details( array $b ) {
	$title = '';
	if ( preg_match( '#<summary[^>]*>(.*?)</summary>#is', (string) $b['innerHTML'], $m ) ) {
		$title = trim( wp_strip_all_tags( $m[1] ) );
	}
	$body = '';
	foreach ( (array) $b['innerBlocks'] as $ib ) {
		$body .= yalla_editor_imp_rendered( $ib );
	}
	return array(
		'title'   => $title,
		'content' => $body,
	);
}

/**
 * The plain text of a block's own markup.
 *
 * @param array $b Block.
 * @return string
 */
function yalla_editor_imp_btext( array $b ) {
	return trim( (string) preg_replace( '/\s+/u', ' ', wp_strip_all_tags( (string) $b['innerHTML'] ) ) );
}

/**
 * Whether a block is a heading of a level.
 *
 * @param array $b     Block.
 * @param int   $level Level.
 * @return bool
 */
function yalla_editor_imp_heading_is( $b, $level ) {
	return is_array( $b ) && 'core/heading' === $b['blockName'] && (int) ( isset( $b['attrs']['level'] ) ? $b['attrs']['level'] : 2 ) === (int) $level;
}

/**
 * The theme's block patterns (story, values, call to action, questions) at
 * a place in a list of blocks, as their Yalla sections.
 *
 * @param array $blocks Blocks.
 * @param int   $i      Place.
 * @return array|null array( element, blocks used ).
 */
function yalla_editor_imp_pattern( array $blocks, $i ) {
	$b = $blocks[ $i ];
	if ( yalla_editor_imp_academy() ) {
		return null;
	}
	// Our story: a heading, paragraphs and a quote.
	if ( yalla_editor_imp_heading_is( $b, 2 ) && yalla_editor_imp_has( 'yalla-story' ) ) {
		$j     = $i + 1;
		$paras = '';
		while ( isset( $blocks[ $j ] ) && 'core/paragraph' === $blocks[ $j ]['blockName'] ) {
			$paras .= yalla_editor_imp_rendered( $blocks[ $j ] );
			++$j;
		}
		if ( '' !== $paras && isset( $blocks[ $j ] ) && 'core/quote' === $blocks[ $j ]['blockName'] ) {
			$quote = '';
			foreach ( (array) $blocks[ $j ]['innerBlocks'] as $ib ) {
				$quote .= ' ' . yalla_editor_imp_btext( $ib );
			}
			$cite = preg_match( '#<cite[^>]*>(.*?)</cite>#is', (string) $blocks[ $j ]['innerHTML'], $m ) ? trim( wp_strip_all_tags( $m[1] ) ) : '';
			return array(
				yalla_editor_imp_own(
					yalla_editor_imp_w(
						'yalla-story',
						array(
							'eyebrow' => '',
							'title'   => yalla_editor_imp_btext( $b ),
							'text'    => $paras,
							'quote'   => trim( $quote ),
							'cite'    => $cite,
						)
					)
				),
				$j - $i + 1,
			);
		}
	}
	// Values: a heading and columns of number, heading and text.
	if ( yalla_editor_imp_heading_is( $b, 2 ) && isset( $blocks[ $i + 1 ] ) && 'core/columns' === $blocks[ $i + 1 ]['blockName'] && yalla_editor_imp_has( 'yalla-values' ) ) {
		$items = array();
		foreach ( (array) $blocks[ $i + 1 ]['innerBlocks'] as $col ) {
			$in = array_values(
				array_filter(
					(array) $col['innerBlocks'],
					function ( $x ) {
						return ! empty( $x['blockName'] );
					}
				)
			);
			if ( 3 !== count( $in ) || 'core/paragraph' !== $in[0]['blockName'] || ! preg_match( '/^\d{1,3}$/', yalla_editor_imp_btext( $in[0] ) ) || ! yalla_editor_imp_heading_is( $in[1], 3 ) || 'core/paragraph' !== $in[2]['blockName'] ) {
				$items = array();
				break;
			}
			$items[] = array(
				'title' => yalla_editor_imp_btext( $in[1] ),
				'text'  => yalla_editor_imp_btext( $in[2] ),
			);
		}
		if ( $items ) {
			return array(
				yalla_editor_imp_own(
					yalla_editor_imp_w(
						'yalla-values',
						array(
							'eyebrow' => '',
							'title'   => yalla_editor_imp_btext( $b ),
							'items'   => $items,
						)
					)
				),
				2,
			);
		}
	}
	// Call to action: a group with a heading, a line and buttons.
	if ( 'core/group' === $b['blockName'] && yalla_editor_imp_has( 'yalla-cta' ) ) {
		$cta = yalla_editor_imp_cta( $b );
		if ( $cta ) {
			return array( $cta, 1 );
		}
	}
	// Questions: topics (a heading) each with Details blocks.
	if ( yalla_editor_imp_heading_is( $b, 2 ) && isset( $blocks[ $i + 1 ] ) && 'core/details' === $blocks[ $i + 1 ]['blockName'] && yalla_editor_imp_has( 'yalla-faq' ) ) {
		$items  = array();
		$j      = $i;
		$topics = 0;
		while ( yalla_editor_imp_heading_is( isset( $blocks[ $j ] ) ? $blocks[ $j ] : null, 2 ) && isset( $blocks[ $j + 1 ] ) && 'core/details' === $blocks[ $j + 1 ]['blockName'] ) {
			$topic = yalla_editor_imp_btext( $blocks[ $j ] );
			++$topics;
			++$j;
			while ( isset( $blocks[ $j ] ) && 'core/details' === $blocks[ $j ]['blockName'] ) {
				$d       = yalla_editor_imp_details( $blocks[ $j ] );
				$items[] = array(
					'question' => $d['title'],
					'answer'   => $d['content'],
					'topic'    => $topic,
				);
				++$j;
			}
		}
		return array(
			yalla_editor_imp_own(
				yalla_editor_imp_w(
					'yalla-faq',
					array(
						'layout'  => $topics > 1 ? 'topics' : 'list',
						'source'  => 'items',
						'eyebrow' => '',
						'title'   => $topics > 1 ? '' : $items[0]['topic'],
						'items'   => $items,
						'count'   => count( $items ),
						'button'  => '',
					)
				)
			),
			$j - $i,
		);
	}
	return null;
}

/**
 * The call to action pattern (a group: heading, a line, buttons) as the
 * Yalla call to action, or null.
 *
 * @param array $b Group block.
 * @return array|null
 */
function yalla_editor_imp_cta( array $b ) {
	$in = array_values(
		array_filter(
			(array) $b['innerBlocks'],
			function ( $x ) {
				return ! empty( $x['blockName'] );
			}
		)
	);
	$n  = count( $in );
	if ( $n < 2 || $n > 3 || 'core/heading' !== $in[0]['blockName'] || 'core/buttons' !== $in[ $n - 1 ]['blockName'] || ( 3 === $n && 'core/paragraph' !== $in[1]['blockName'] ) ) {
		return null;
	}
	$bg = isset( $b['attrs']['backgroundColor'] ) ? (string) $b['attrs']['backgroundColor'] : '';
	if ( '' === $bg && empty( $b['attrs']['style']['color']['background'] ) ) {
		return null;
	}
	$btns = array();
	foreach ( (array) $in[ $n - 1 ]['innerBlocks'] as $btn ) {
		if ( 'core/button' === $btn['blockName'] ) {
			$btns[] = yalla_editor_imp_button_parts( $btn );
		}
	}
	if ( ! $btns || count( $btns ) > 2 ) {
		return null;
	}
	$s = array(
		'eyebrow'    => '',
		'title'      => yalla_editor_imp_btext( $in[0] ),
		'text'       => 3 === $n ? yalla_editor_imp_btext( $in[1] ) : '',
		'btn1'       => $btns[0]['text'],
		'btn1_url'   => $btns[0]['link'],
		'btn2'       => isset( $btns[1] ) ? $btns[1]['text'] : '',
		'btn2_url'   => isset( $btns[1] ) ? $btns[1]['link'] : array(),
		'background' => 'panel' === $bg ? 'panel' : 'soft',
	);
	return yalla_editor_imp_own( yalla_editor_imp_w( 'yalla-cta', $s ) );
}

/**
 * A Button block's text, link and look.
 *
 * @param array $b Block.
 * @return array text, link, outline.
 */
function yalla_editor_imp_button_parts( array $b ) {
	$html = (string) $b['innerHTML'];
	$text = '';
	$link = array();
	if ( preg_match( '#<(a|button)\b([^>]*)>(.*?)</\1>#is', $html, $m ) ) {
		$text = trim( wp_kses( $m[3], yalla_editor_inline_tags() ) );
		if ( preg_match( '/\bhref="([^"]*)"/i', $m[2], $h ) ) {
			$link = yalla_editor_imp_link( html_entity_decode( $h[1], ENT_QUOTES ), (bool) preg_match( '/\btarget="_blank"/i', $m[2] ), (bool) preg_match( '/\brel="[^"]*nofollow/i', $m[2] ) );
		}
	}
	$cls = isset( $b['attrs']['className'] ) ? (string) $b['attrs']['className'] : '';
	return array(
		'text'    => $text,
		'link'    => $link,
		'outline' => false !== strpos( $cls . ' ' . $html, 'is-style-outline' ),
	);
}

/**
 * One block as elements.
 *
 * @param array $b     Block.
 * @param int   $depth Depth of the elements made.
 * @return array
 */
function yalla_editor_imp_block( array $b, $depth ) {
	$name  = (string) $b['blockName'];
	$attrs = isset( $b['attrs'] ) && is_array( $b['attrs'] ) ? $b['attrs'] : array();
	$inner = isset( $b['innerBlocks'] ) && is_array( $b['innerBlocks'] ) ? $b['innerBlocks'] : array();
	$html  = isset( $b['innerHTML'] ) ? (string) $b['innerHTML'] : '';
	$box   = array( 'core/group', 'core/columns', 'core/column', 'core/media-text', 'core/cover', 'core/buttons' );
	// Too deep for containers inside: kept as it shows.
	if ( in_array( $name, $box, true ) && $depth >= YALLA_EDITOR_MAX_DEEP - 1 ) {
		$code = yalla_editor_imp_code( yalla_editor_imp_rendered( $b ) );
		return $code ? array( $code ) : array();
	}
	switch ( $name ) {
		case '':
			// Classic content between blocks.
			return yalla_editor_imp_html( $html, $depth );
		case 'core/heading':
			$level = isset( $attrs['level'] ) ? (int) $attrs['level'] : 2;
			$title = preg_match( '#<h[1-6][^>]*>(.*)</h[1-6]>#is', $html, $m ) ? trim( $m[1] ) : yalla_editor_imp_btext( $b );
			$s     = array(
				'title' => $title,
				'tag'   => 'h' . max( 1, min( 6, $level ) ),
				'align' => yalla_editor_imp_align( isset( $attrs['textAlign'] ) ? $attrs['textAlign'] : '' ),
			);
			$color = yalla_editor_imp_color( isset( $attrs['textColor'] ) ? $attrs['textColor'] : ( isset( $attrs['style']['color']['text'] ) ? $attrs['style']['color']['text'] : '' ) );
			if ( '' !== $color ) {
				$s['color'] = $color;
			}
			return array( yalla_editor_imp_w( 'heading', $s ) );
		case 'core/image':
			$root = yalla_editor_imp_dom( $html );
			$img  = $root ? yalla_editor_imp_one( $root, '', 'img' ) : null;
			if ( ! $img ) {
				return array();
			}
			$a    = yalla_editor_imp_one( $root, '', 'a' );
			$cap  = yalla_editor_imp_one( $root, '', 'figcaption' );
			$node = yalla_editor_imp_image( $img, $a, $cap ? yalla_editor_imp_inner( $cap ) : '' );
			if ( ! $node ) {
				return array();
			}
			if ( ! empty( $attrs['id'] ) && empty( $node['s']['image']['id'] ) ) {
				$node['s']['image'] = yalla_editor_imp_media( $attrs['id'], $node['s']['image']['url'], isset( $node['s']['image']['alt'] ) ? $node['s']['image']['alt'] : '' );
			}
			if ( ! empty( $attrs['sizeSlug'] ) ) {
				$node['s']['size'] = (string) $attrs['sizeSlug'];
			}
			if ( ! empty( $attrs['align'] ) ) {
				$node['s']['align'] = yalla_editor_imp_align( $attrs['align'] );
			}
			$w = isset( $attrs['width'] ) ? yalla_editor_imp_size( $attrs['width'] ) : '';
			if ( '' !== $w ) {
				$node['s']['w'] = $w;
			}
			$h = isset( $attrs['height'] ) ? yalla_editor_imp_size( $attrs['height'] ) : '';
			if ( '' !== $h ) {
				$node['s']['h']   = $h;
				$node['s']['fit'] = isset( $attrs['scale'] ) && 'contain' === $attrs['scale'] ? 'contain' : 'cover';
			}
			return array( $node );
		case 'core/buttons':
			$btns = array();
			foreach ( $inner as $ib ) {
				if ( 'core/button' !== $ib['blockName'] ) {
					continue;
				}
				$p      = yalla_editor_imp_button_parts( $ib );
				$btns[] = yalla_editor_imp_w(
					'button',
					array(
						'text'    => $p['text'],
						'link'    => $p['link'] ? $p['link'] : array( 'url' => '#' ),
						'variant' => $p['outline'] ? 'line' : 'pri',
						'_w'      => 'inline',
					)
				);
			}
			if ( ! $btns ) {
				return array();
			}
			$just = isset( $attrs['layout']['justifyContent'] ) ? (string) $attrs['layout']['justifyContent'] : '';
			$map  = array(
				'left'          => 'flex-start',
				'center'        => 'center',
				'right'         => 'flex-end',
				'space-between' => 'space-between',
			);
			return array(
				yalla_editor_imp_c(
					$btns,
					array(
						'width_in' => 'full',
						'dir'      => 'row',
						'wrap'     => 'wrap',
						'gap'      => '12px',
						'justify'  => isset( $map[ $just ] ) ? $map[ $just ] : '',
						'_padding' => yalla_editor_imp_dims( 0, 0, 0, 0 ),
					)
				),
			);
		case 'core/separator':
			return array(
				yalla_editor_imp_w(
					'divider',
					array(
						'style' => false !== strpos( $html, 'is-style-dots' ) ? 'dotted' : 'solid',
						'align' => 'center',
					)
				),
			);
		case 'core/spacer':
			$h = isset( $attrs['height'] ) ? yalla_editor_imp_size( $attrs['height'] ) : '100px';
			return array( yalla_editor_imp_w( 'spacer', array( 'h' => '' !== $h ? $h : '100px' ) ) );
		case 'core/html':
			if ( yalla_editor_imp_academy() && preg_match( '/yac-hero-shell|yacp-sec\b|yac-heading/', $html ) ) {
				$ac = yalla_editor_imp_ac_html( $html, $depth );
				if ( $ac ) {
					return $ac;
				}
			}
			$code = yalla_editor_imp_code( $html );
			return $code ? array( $code ) : array();
		case 'core/shortcode':
			return '' !== trim( $html ) ? array( yalla_editor_imp_w( 'shortcode', array( 'code' => trim( $html ) ) ) ) : array();
		case 'core/video':
			$src = preg_match( '/<video[^>]*\bsrc="([^"]+)"/i', $html, $m ) ? html_entity_decode( $m[1], ENT_QUOTES ) : '';
			if ( '' === $src && empty( $attrs['id'] ) ) {
				return array();
			}
			$poster = preg_match( '/\bposter="([^"]+)"/i', $html, $m ) ? html_entity_decode( $m[1], ENT_QUOTES ) : '';
			return array(
				yalla_editor_imp_w(
					'video',
					array(
						'src'      => 'hosted',
						'file'     => yalla_editor_imp_media( isset( $attrs['id'] ) ? $attrs['id'] : 0, $src ),
						'poster'   => '' !== $poster ? yalla_editor_imp_media( 0, $poster ) : array(),
						'autoplay' => preg_match( '/<video[^>]*\bautoplay/i', $html ) ? 'yes' : '',
						'loop'     => preg_match( '/<video[^>]*\bloop/i', $html ) ? 'yes' : '',
						'controls' => preg_match( '/<video[^>]*\bcontrols/i', $html ) ? 'yes' : '',
					)
				),
			);
		case 'core/embed':
			$video = yalla_editor_imp_video_url( isset( $attrs['url'] ) ? $attrs['url'] : '' );
			if ( $video ) {
				return array( $video );
			}
			break;
		case 'core/gallery':
			$images = array();
			foreach ( $inner as $ib ) {
				if ( 'core/image' !== $ib['blockName'] ) {
					continue;
				}
				$root = yalla_editor_imp_dom( (string) $ib['innerHTML'] );
				$img  = $root ? yalla_editor_imp_one( $root, '', 'img' ) : null;
				$m    = $img ? yalla_editor_imp_img( $img ) : array();
				if ( ! empty( $ib['attrs']['id'] ) && $m && empty( $m['id'] ) ) {
					$m = yalla_editor_imp_media( $ib['attrs']['id'], $m['url'], isset( $m['alt'] ) ? $m['alt'] : '' );
				}
				if ( $m ) {
					$images[] = $m;
				}
			}
			if ( ! $images ) {
				break;
			}
			return array(
				yalla_editor_imp_w(
					'gallery',
					array(
						'images' => $images,
						'cols'   => (string) ( isset( $attrs['columns'] ) ? (int) $attrs['columns'] : min( 3, count( $images ) ) ),
						'ratio'  => isset( $attrs['imageCrop'] ) && ! $attrs['imageCrop'] ? '' : '1/1',
						'size'   => isset( $attrs['sizeSlug'] ) ? (string) $attrs['sizeSlug'] : 'large',
						'link'   => isset( $attrs['linkTo'] ) && 'media' === $attrs['linkTo'] ? 'file' : '',
					)
				),
			);
		case 'core/social-links':
			$items = array();
			$nets  = array(
				'facebook'  => 'facebook',
				'instagram' => 'instagram',
				'youtube'   => 'youtube',
				'tiktok'    => 'tiktok',
				'x'         => 'x',
				'twitter'   => 'x',
				'linkedin'  => 'linkedin',
				'telegram'  => 'telegram',
				'whatsapp'  => 'whatsapp',
				'mail'      => 'email',
			);
			foreach ( $inner as $ib ) {
				$service = isset( $ib['attrs']['service'] ) ? (string) $ib['attrs']['service'] : '';
				if ( isset( $nets[ $service ] ) && ! empty( $ib['attrs']['url'] ) ) {
					$items[] = array(
						'net'  => $nets[ $service ],
						'link' => yalla_editor_imp_link( $ib['attrs']['url'] ),
					);
				}
			}
			if ( $items && count( $items ) === count( $inner ) ) {
				return array( yalla_editor_imp_w( 'social', array( 'items' => $items ) ) );
			}
			break;
		case 'core/columns':
			return array( yalla_editor_imp_columns( $b, $depth ) );
		case 'core/column':
			return array( yalla_editor_imp_column( $b, $depth, '' ) );
		case 'core/group':
			if ( yalla_editor_imp_academy() && false !== strpos( isset( $attrs['className'] ) ? (string) $attrs['className'] : '', 'yacp-faqsec' ) ) {
				$faq = yalla_editor_imp_ac_faqsec( $b );
				if ( $faq ) {
					return array( $faq );
				}
			}
			return array( yalla_editor_imp_group( $b, $depth ) );
		case 'core/media-text':
			return array( yalla_editor_imp_media_text( $b, $depth ) );
		case 'core/cover':
			return array( yalla_editor_imp_cover( $b, $depth ) );
		case 'core/block':
			$ref = isset( $attrs['ref'] ) ? (int) $attrs['ref'] : 0;
			if ( $ref && 'wp_block' === get_post_type( $ref ) && 'publish' === get_post_status( $ref ) && $depth < YALLA_EDITOR_MAX_DEEP - 1 ) {
				return yalla_editor_imp_blocks( parse_blocks( (string) get_post_field( 'post_content', $ref ) ), $depth );
			}
			break;
		case 'yac/faq':
			if ( yalla_editor_imp_has( 'accordion' ) ) {
				$out   = array();
				$title = isset( $attrs['title'] ) ? trim( (string) $attrs['title'] ) : '';
				if ( '' !== $title ) {
					$out[] = yalla_editor_imp_w(
						'heading',
						array(
							'title' => esc_html( $title ),
							'tag'   => 'h2',
						)
					);
				}
				$out[] = yalla_editor_imp_ac_accordion( isset( $attrs['items'] ) ? $attrs['items'] : array() );
				return $out;
			}
			break;
		case 'core/more':
		case 'core/nextpage':
			return array();
		case 'woocommerce/cart':
		case 'woocommerce/checkout':
		case 'woocommerce/classic-shortcode':
			// The shop's own pages stay working pages: their shortcodes, not a picture of them.
			$code = 'woocommerce/cart' === $name ? 'cart' : ( 'woocommerce/checkout' === $name ? 'checkout' : ( isset( $attrs['shortcode'] ) ? sanitize_key( $attrs['shortcode'] ) : 'cart' ) );
			if ( in_array( $code, array( 'cart', 'checkout' ), true ) ) {
				return array( yalla_editor_imp_w( 'shortcode', array( 'code' => '[woocommerce_' . $code . ']' ) ) );
			}
			break;
	}
	// Anything else: the block as the site shows it.
	$code = yalla_editor_imp_code( yalla_editor_imp_rendered( $b ) );
	return $code ? array( $code ) : array();
}

/**
 * The container settings a block's colours, spacing and border give.
 *
 * @param array $attrs Block attributes.
 * @param bool  $bg    Its background comes with the theme's padding (Group).
 * @return array
 */
function yalla_editor_imp_block_box( array $attrs, $bg = true ) {
	$s     = array();
	$color = yalla_editor_imp_color( isset( $attrs['backgroundColor'] ) ? $attrs['backgroundColor'] : ( isset( $attrs['style']['color']['background'] ) ? $attrs['style']['color']['background'] : '' ) );
	if ( '' !== $color ) {
		$s['bg_type']  = 'color';
		$s['bg_color'] = $color;
		if ( $bg ) {
			// The block editor's padding for a group with a background (1.25em 2.375em).
			$s['_padding'] = yalla_editor_imp_dims( 20, 38, 20, 38 );
		}
	}
	$text = yalla_editor_imp_color( isset( $attrs['textColor'] ) ? $attrs['textColor'] : ( isset( $attrs['style']['color']['text'] ) ? $attrs['style']['color']['text'] : '' ) );
	if ( '' !== $text ) {
		$s['color'] = $text;
	}
	$pad = yalla_editor_imp_spacing( isset( $attrs['style']['spacing']['padding'] ) ? $attrs['style']['spacing']['padding'] : array() );
	if ( $pad ) {
		$s['_padding'] = $pad;
	}
	$mar = yalla_editor_imp_spacing( isset( $attrs['style']['spacing']['margin'] ) ? $attrs['style']['spacing']['margin'] : array() );
	if ( $mar ) {
		$s['_margin'] = $mar;
	}
	$r = isset( $attrs['style']['border']['radius'] ) ? $attrs['style']['border']['radius'] : '';
	if ( is_string( $r ) && preg_match( '/^(\d+(?:\.\d+)?)(px|%|em)$/', yalla_editor_imp_size( $r ), $m ) ) {
		$s['radius'] = yalla_editor_imp_dims( $m[1], $m[1], $m[1], $m[1], $m[2] );
	}
	$gap = isset( $attrs['style']['spacing']['blockGap'] ) ? $attrs['style']['spacing']['blockGap'] : '';
	if ( is_array( $gap ) ) {
		$gap = isset( $gap['left'] ) ? $gap['left'] : ( isset( $gap['top'] ) ? $gap['top'] : '' );
	}
	$gap = yalla_editor_imp_size( $gap );
	if ( '' !== $gap ) {
		$s['gap'] = $gap;
	}
	if ( ! empty( $attrs['anchor'] ) ) {
		$s['_cssid'] = (string) $attrs['anchor'];
	}
	if ( ! empty( $attrs['className'] ) ) {
		$s['_class'] = (string) $attrs['className'];
	}
	return $s;
}

/**
 * A Group block (and its Row, Stack and Grid variations) as a container.
 *
 * @param array $b     Block.
 * @param int   $depth Depth of the container.
 * @return array
 */
function yalla_editor_imp_group( array $b, $depth ) {
	$attrs  = (array) $b['attrs'];
	$layout = isset( $attrs['layout'] ) && is_array( $attrs['layout'] ) ? $attrs['layout'] : array();
	$type   = isset( $layout['type'] ) ? (string) $layout['type'] : 'constrained';
	$s      = array( 'width_in' => $depth <= 1 || ( isset( $attrs['align'] ) && 'full' === $attrs['align'] ) ? 'boxed' : 'full' );
	$just   = array(
		'left'          => 'flex-start',
		'center'        => 'center',
		'right'         => 'flex-end',
		'space-between' => 'space-between',
		'stretch'       => 'stretch',
	);
	if ( 'flex' === $type ) {
		$vertical = isset( $layout['orientation'] ) && 'vertical' === $layout['orientation'];
		$s['dir'] = $vertical ? 'column' : 'row';
		$jc       = isset( $layout['justifyContent'] ) ? (string) $layout['justifyContent'] : '';
		$va       = isset( $layout['verticalAlignment'] ) ? (string) $layout['verticalAlignment'] : '';
		if ( isset( $just[ $jc ] ) ) {
			$s[ $vertical ? 'align' : 'justify' ] = $just[ $jc ];
		}
		$valign = array(
			'top'    => 'flex-start',
			'center' => 'center',
			'bottom' => 'flex-end',
		);
		if ( isset( $valign[ $va ] ) && ! $vertical ) {
			$s['align'] = $valign[ $va ];
		} elseif ( ! $vertical ) {
			$s['align'] = 'center';
		}
		$s['wrap'] = isset( $layout['flexWrap'] ) && 'nowrap' === $layout['flexWrap'] ? 'nowrap' : 'wrap';
		$s['gap']  = '8px';
	} elseif ( 'grid' === $type ) {
		$s['layout']  = 'grid';
		$s['cols']    = (string) ( isset( $layout['columnCount'] ) ? max( 1, (int) $layout['columnCount'] ) : 3 );
		$s['cols__m'] = '1';
	}
	$s   += array( '_padding' => yalla_editor_imp_dims( 0, 0, 0, 0 ) );
	$box  = yalla_editor_imp_block_box( $attrs );
	$s    = array_merge( $s, $box );
	$kids = yalla_editor_imp_inside( yalla_editor_imp_blocks( (array) $b['innerBlocks'], $depth + 1 ) );
	$tag  = isset( $attrs['tagName'] ) && in_array( $attrs['tagName'], array( 'section', 'header', 'footer', 'article', 'aside', 'nav' ), true ) ? $attrs['tagName'] : '';
	if ( '' !== $tag ) {
		$s['tag'] = $tag;
	}
	// A boxed group with a background on the page: the background stays in the text width.
	if ( $depth <= 1 && isset( $box['bg_color'] ) && ! ( isset( $attrs['align'] ) && 'full' === $attrs['align'] ) ) {
		$s['width_in'] = 'full';
		return yalla_editor_imp_c(
			array( yalla_editor_imp_c( $kids, $s ) ),
			array( '_padding' => yalla_editor_imp_dims( 10, 0, 10, 0 ) )
		);
	}
	return yalla_editor_imp_c( $kids, $s );
}

/**
 * A Columns block as a row of containers.
 *
 * @param array $b     Block.
 * @param int   $depth Depth of the row.
 * @return array
 */
function yalla_editor_imp_columns( array $b, $depth ) {
	$attrs  = (array) $b['attrs'];
	$cols   = array_values(
		array_filter(
			(array) $b['innerBlocks'],
			function ( $x ) {
				return 'core/column' === $x['blockName'];
			}
		)
	);
	$n      = max( 1, count( $cols ) );
	$valign = array(
		'top'    => 'flex-start',
		'center' => 'center',
		'bottom' => 'flex-end',
	);
	$s      = array(
		'width_in' => $depth <= 1 ? 'boxed' : 'full',
		'dir'      => 'row',
		'gap'      => '32px',
		'_padding' => $depth <= 1 ? yalla_editor_imp_dims( 10, 10, 10, 10 ) : yalla_editor_imp_dims( 0, 0, 0, 0 ),
	);
	if ( ! isset( $attrs['isStackedOnMobile'] ) || $attrs['isStackedOnMobile'] ) {
		$s['dir__m'] = 'column';
	}
	if ( ! empty( $attrs['verticalAlignment'] ) && isset( $valign[ $attrs['verticalAlignment'] ] ) ) {
		$s['align'] = $valign[ $attrs['verticalAlignment'] ];
	}
	$s    = array_merge( $s, yalla_editor_imp_block_box( $attrs ) );
	$kids = array();
	$auto = 0;
	foreach ( $cols as $col ) {
		if ( empty( $col['attrs']['width'] ) ) {
			++$auto;
		}
	}
	foreach ( $cols as $col ) {
		if ( yalla_editor_imp_full() ) {
			break;
		}
		$kids[] = yalla_editor_imp_column( $col, $depth + 1, empty( $col['attrs']['width'] ) ? round( 100 / $n, 2 ) . '%' : '' );
	}
	return yalla_editor_imp_c( $kids, $s );
}

/**
 * A Column block as a container.
 *
 * @param array  $b     Block.
 * @param int    $depth Depth of the container.
 * @param string $width Width when the block has none.
 * @return array
 */
function yalla_editor_imp_column( array $b, $depth, $width ) {
	$attrs  = (array) $b['attrs'];
	$valign = array(
		'top'    => 'flex-start',
		'center' => 'center',
		'bottom' => 'flex-end',
	);
	$w      = isset( $attrs['width'] ) ? yalla_editor_imp_size( $attrs['width'] ) : '';
	$s      = array(
		'width_in' => 'full',
		'width'    => '' !== $w ? $w : $width,
		'width__m' => '100%',
		'_padding' => yalla_editor_imp_dims( 0, 0, 0, 0 ),
	);
	if ( ! empty( $attrs['verticalAlignment'] ) && isset( $valign[ $attrs['verticalAlignment'] ] ) ) {
		$s['justify'] = $valign[ $attrs['verticalAlignment'] ];
	}
	$s = array_merge( $s, yalla_editor_imp_block_box( $attrs ) );
	return yalla_editor_imp_c( yalla_editor_imp_inside( yalla_editor_imp_blocks( (array) $b['innerBlocks'], $depth + 1 ) ), $s );
}

/**
 * A Media & Text block as a row: the picture and the text.
 *
 * @param array $b     Block.
 * @param int   $depth Depth of the row.
 * @return array
 */
function yalla_editor_imp_media_text( array $b, $depth ) {
	$attrs = (array) $b['attrs'];
	$mw    = isset( $attrs['mediaWidth'] ) ? max( 10, min( 90, (float) $attrs['mediaWidth'] ) ) : 50;
	$media = array();
	$root  = yalla_editor_imp_dom( (string) $b['innerHTML'] );
	$img   = $root ? yalla_editor_imp_one( $root, '', 'img' ) : null;
	if ( $img ) {
		$m     = yalla_editor_imp_img( $img );
		$m     = ! empty( $attrs['mediaId'] ) ? yalla_editor_imp_media( $attrs['mediaId'], isset( $m['url'] ) ? $m['url'] : '', isset( $m['alt'] ) ? $m['alt'] : '' ) : $m;
		$media = $m ? array(
			yalla_editor_imp_w(
				'image',
				array(
					'image' => $m,
					'size'  => 'large',
					'w'     => '100%',
				)
			),
		) : array();
	} elseif ( ! empty( $attrs['mediaUrl'] ) && isset( $attrs['mediaType'] ) && 'video' === $attrs['mediaType'] ) {
		$media = array(
			yalla_editor_imp_w(
				'video',
				array(
					'src'  => 'hosted',
					'file' => yalla_editor_imp_media( isset( $attrs['mediaId'] ) ? $attrs['mediaId'] : 0, $attrs['mediaUrl'] ),
				)
			),
		);
	}
	$valign = array(
		'top'    => 'flex-start',
		'center' => 'center',
		'bottom' => 'flex-end',
	);
	$zero   = yalla_editor_imp_dims( 0, 0, 0, 0 );
	$pic    = yalla_editor_imp_c(
		$media,
		array(
			'width_in' => 'full',
			'width'    => $mw . '%',
			'width__m' => '100%',
			'_padding' => $zero,
		)
	);
	$text   = yalla_editor_imp_c(
		yalla_editor_imp_inside( yalla_editor_imp_blocks( (array) $b['innerBlocks'], $depth + 2 ) ),
		array(
			'width_in' => 'full',
			'width'    => ( 100 - $mw ) . '%',
			'width__m' => '100%',
			'_padding' => yalla_editor_imp_dims( 0, 8, 0, 8 ),
		)
	);
	$right  = isset( $attrs['mediaPosition'] ) && 'right' === $attrs['mediaPosition'];
	$s      = array_merge(
		array(
			'width_in' => $depth <= 1 ? 'boxed' : 'full',
			'dir'      => 'row',
			'dir__m'   => 'column',
			'gap'      => '32px',
			'align'    => isset( $attrs['verticalAlignment'], $valign[ $attrs['verticalAlignment'] ] ) ? $valign[ $attrs['verticalAlignment'] ] : 'center',
		),
		yalla_editor_imp_block_box( $attrs )
	);
	return yalla_editor_imp_c( $right ? array( $text, $pic ) : array( $pic, $text ), $s );
}

/**
 * A Cover block as a container with a background picture and overlay.
 *
 * @param array $b     Block.
 * @param int   $depth Depth of the container.
 * @return array
 */
function yalla_editor_imp_cover( array $b, $depth ) {
	$attrs = (array) $b['attrs'];
	$s     = array(
		'width_in' => 'boxed',
		'min_h'    => '430px',
		'justify'  => 'center',
		'align'    => 'center',
		'_padding' => yalla_editor_imp_dims( 16, 16, 16, 16 ),
	);
	if ( ! isset( $attrs['isDark'] ) || $attrs['isDark'] ) {
		$s['color'] = '#ffffff';
	}
	$url = isset( $attrs['url'] ) ? (string) $attrs['url'] : '';
	if ( '' !== $url && ( ! isset( $attrs['backgroundType'] ) || 'image' === $attrs['backgroundType'] ) ) {
		$s['bg_type']  = 'image';
		$s['bg_image'] = yalla_editor_imp_media( isset( $attrs['id'] ) ? $attrs['id'] : 0, $url );
		if ( ! empty( $attrs['hasParallax'] ) ) {
			$s['bg_attach'] = 'fixed';
		}
	}
	$dim     = isset( $attrs['dimRatio'] ) ? max( 0, min( 100, (int) $attrs['dimRatio'] ) ) : ( '' !== $url ? 50 : 100 );
	$overlay = yalla_editor_imp_color( isset( $attrs['customOverlayColor'] ) ? $attrs['customOverlayColor'] : ( isset( $attrs['overlayColor'] ) ? $attrs['overlayColor'] : '' ) );
	$rgb     = preg_match( '/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/', $overlay, $m ) ? array( hexdec( $m[1] ), hexdec( $m[2] ), hexdec( $m[3] ) ) : array( 0, 0, 0 );
	if ( isset( $s['bg_type'] ) ) {
		$s['bg_overlay'] = 'rgba(' . implode( ',', $rgb ) . ',' . ( $dim / 100 ) . ')';
	} else {
		$s['bg_type']  = 'color';
		$s['bg_color'] = '' !== $overlay ? $overlay : '#000000';
	}
	$mh = isset( $attrs['minHeight'] ) ? yalla_editor_imp_size( $attrs['minHeight'] . ( isset( $attrs['minHeightUnit'] ) ? $attrs['minHeightUnit'] : 'px' ) ) : '';
	if ( '' !== $mh ) {
		$s['min_h'] = $mh;
	}
	$s = array_merge( $s, yalla_editor_imp_block_box( $attrs, false ) );
	return yalla_editor_imp_c( yalla_editor_imp_inside( yalla_editor_imp_blocks( (array) $b['innerBlocks'], $depth + 1 ) ), $s );
}

/* ------------------------------------------------------------ Yalla Academy */

/**
 * Yalla Academy markup (the sections of a designed page) as containers with
 * the yac-* widgets; null when it holds no Academy section.
 *
 * @param string $html  Markup.
 * @param int    $depth Depth of the elements made.
 * @return array|null
 */
function yalla_editor_imp_ac_html( $html, $depth ) {
	$root = yalla_editor_imp_dom( $html );
	if ( ! $root ) {
		return null;
	}
	$out  = array();
	$rest = '';
	$any  = false;
	foreach ( $root->childNodes as $n ) {
		$tag = yalla_editor_imp_tag( $n );
		if ( 'section' === $tag && yalla_editor_imp_is( $n, 'yac-hero-shell' ) ) {
			$node = yalla_editor_imp_ac_hero( $n );
		} elseif ( 'section' === $tag && yalla_editor_imp_is( $n, 'yacp-sec' ) ) {
			$node = yalla_editor_imp_ac_section( $n, $depth );
		} elseif ( $n instanceof DOMElement && yalla_editor_imp_is( $n, 'yac-heading' ) ) {
			$h    = yalla_editor_imp_ac_heading( $n );
			$node = $h ? yalla_editor_imp_w( 'yac-heading', $h ) : null;
		} else {
			$node = null;
		}
		if ( ! $node ) {
			$rest .= $n instanceof DOMElement ? yalla_editor_imp_outer( $n ) : ( '#comment' === $tag ? '' : $n->textContent );
			continue;
		}
		$any  = true;
		$code = yalla_editor_imp_code( $rest );
		if ( $code ) {
			$out[] = $code;
		}
		$rest  = '';
		$out[] = $node;
	}
	if ( ! $any ) {
		return null;
	}
	$code = yalla_editor_imp_code( $rest );
	if ( $code ) {
		$out[] = $code;
	}
	return $out;
}

/**
 * The hero (section.yac-hero-shell) as the Yalla Academy Hero.
 *
 * @param DOMElement $sec Section.
 * @return array|null
 */
function yalla_editor_imp_ac_hero( DOMElement $sec ) {
	$title = yalla_editor_imp_one( $sec, 'yac-hero__title' );
	if ( ! $title ) {
		return null;
	}
	$badge = yalla_editor_imp_one( $sec, 'yac-hero__badge' );
	$tag   = $badge ? yalla_editor_imp_one( $badge, '', 'b' ) : null;
	$hl    = yalla_editor_imp_one( $title, 'yac-hl' );
	$text  = yalla_editor_imp_one( $sec, 'yac-hero__text' );
	$s     = array(
		'badge_tag'  => yalla_editor_imp_text( $tag ),
		'badge_text' => $badge ? trim( substr( yalla_editor_imp_text( $badge ), strlen( yalla_editor_imp_text( $tag ) ) ) ) : '',
		'title'      => yalla_editor_imp_text( $title, 'yac-hl' ),
		'highlight'  => yalla_editor_imp_text( $hl ),
		'text'       => yalla_editor_imp_text( $text ),
		'btn1_text'  => '',
		'btn1_link'  => array(),
		'btn2_text'  => '',
		'btn2_link'  => array(),
		'stats'      => array(),
		'image'      => array(),
		'image2'     => array(),
		'cards'      => array(),
		'chips'      => '',
	);
	$row   = yalla_editor_imp_one( $sec, 'yac-btnrow' );
	$btns  = $row ? yalla_editor_imp_all( $row, '', 'a', true ) : array();
	foreach ( array_slice( $btns, 0, 2 ) as $i => $a ) {
		$k                 = 'btn' . ( $i + 1 );
		$s[ $k . '_text' ] = yalla_editor_imp_text( $a, 'yac-btn__circ' );
		$s[ $k . '_link' ] = yalla_editor_imp_link( $a->getAttribute( 'href' ), '_blank' === $a->getAttribute( 'target' ), false !== strpos( $a->getAttribute( 'rel' ), 'nofollow' ) );
	}
	foreach ( yalla_editor_imp_all( $sec, 'yac-hero__stat' ) as $st ) {
		$s['stats'][] = array(
			'value' => yalla_editor_imp_text( yalla_editor_imp_one( $st, '', 'b' ) ),
			'label' => yalla_editor_imp_text( yalla_editor_imp_one( $st, '', 'span' ) ),
		);
	}
	$frame = yalla_editor_imp_one( $sec, 'yac-hero__frame' );
	if ( $frame ) {
		$s['image'] = yalla_editor_imp_img( yalla_editor_imp_one( $frame, '', 'img' ) );
	}
	$inset = yalla_editor_imp_one( $sec, 'yac-hero__inset' );
	if ( $inset ) {
		$s['image2'] = yalla_editor_imp_img( yalla_editor_imp_one( $inset, '', 'img' ) );
	}
	foreach ( array_slice( yalla_editor_imp_all( $sec, 'yac-float' ), 0, 2 ) as $card ) {
		$ico  = yalla_editor_imp_one( $card, 'yac-float__ico' );
		$svg  = $ico && $ico->getElementsByTagName( 'svg' )->length;
		$body = null;
		foreach ( yalla_editor_imp_kids( $card ) as $k ) {
			if ( 'span' === yalla_editor_imp_tag( $k ) && ! yalla_editor_imp_is( $k, 'yac-float__ico' ) ) {
				$body = $k;
			}
		}
		$sub          = $body ? yalla_editor_imp_all( $body, '', 'span', true ) : array();
		$s['cards'][] = array(
			'badge' => $svg ? ( $ico->getElementsByTagName( 'rect' )->length ? 'tooth' : 'doc' ) : 'text',
			'icon'  => $svg ? '' : yalla_editor_imp_text( $ico ),
			'title' => $body ? yalla_editor_imp_text( yalla_editor_imp_one( $body, '', 'b' ) ) : '',
			'sub'   => $sub ? yalla_editor_imp_text( $sub[0] ) : '',
			'link'  => 'a' === yalla_editor_imp_tag( $card ) ? yalla_editor_imp_link( $card->getAttribute( 'href' ) ) : array(),
		);
	}
	$chips = array();
	foreach ( yalla_editor_imp_all( $sec, 'yac-hero__chips' ) as $box ) {
		foreach ( yalla_editor_imp_all( $box, '', 'span', true ) as $chip ) {
			$chips[] = yalla_editor_imp_text( $chip );
		}
	}
	$s['chips'] = implode( ', ', array_filter( $chips ) );
	return yalla_editor_imp_own(
		yalla_editor_imp_c(
			array( yalla_editor_imp_w( 'yac-hero', $s ) ),
			array(
				'width_in' => 'full',
				'gap'      => '0px',
				'_padding' => yalla_editor_imp_dims( 0, 0, 0, 0 ),
			)
		)
	);
}

/**
 * A designed page section (section.yacp-sec) as a container, as the Academy
 * pages' Elementor version builds it (yacp_el_container()).
 *
 * @param DOMElement $sec   Section.
 * @param int        $depth Depth of the container.
 * @return array
 */
function yalla_editor_imp_ac_section( DOMElement $sec, $depth ) {
	$bg    = 'white';
	$extra = array();
	foreach ( yalla_editor_imp_cls( $sec ) as $c ) {
		if ( preg_match( '/^yacp-sec--([a-z]+)$/', $c, $m ) ) {
			$bg = $m[1];
		} elseif ( 'yacp-sec' !== $c ) {
			$extra[] = $c;
		}
	}
	$style = $sec->getAttribute( 'style' );
	$pt    = preg_match( '/--yacp-pt:\s*(\d+)px/', $style, $m ) ? (int) $m[1] : 120;
	$pb    = preg_match( '/--yacp-pb:\s*(\d+)px/', $style, $m ) ? (int) $m[1] : 120;
	$panel = 'panel' === $bg;
	$s     = array(
		'width_in'    => 'boxed',
		'boxed'       => '1240px',
		'gap'         => '0px',
		'_padding'    => yalla_editor_imp_dims( $pt, 40, $pb, 40 ),
		'_padding__m' => yalla_editor_imp_dims( (int) round( $pt * .66 ), 20, (int) round( $pb * .66 ), 20 ),
		'_class'      => trim( 'yacp-el yacp-sec--' . $bg . ' ' . implode( ' ', $extra ) ),
	);
	if ( '' !== $sec->getAttribute( 'id' ) ) {
		$s['_cssid'] = $sec->getAttribute( 'id' );
	}
	if ( 'mist' === $bg ) {
		$s['bg_type']  = 'color';
		$s['bg_color'] = '#f4f7fa';
	} elseif ( $panel ) {
		$s['bg_type']  = 'color';
		$s['bg_color'] = '#0a2a47';
		$s['color']    = '#ffffff';
		$s['radius']   = yalla_editor_imp_dims( 32, 32, 32, 32 );
		// The panel's side margins come from its wrapper (a margin beside a full width would overflow).
		$s['_margin'] = yalla_editor_imp_dims( 0, 0, 0, 0 );
	}
	$wrap = null;
	foreach ( yalla_editor_imp_kids( $sec ) as $k ) {
		if ( yalla_editor_imp_is( $k, 'wrap' ) ) {
			$wrap = $k;
			break;
		}
	}
	$kids = yalla_editor_imp_ac_items( $wrap ? $wrap : $sec, $depth + 1 + ( $panel ? 1 : 0 ) );
	$box  = yalla_editor_imp_c( $kids, $s );
	if ( $panel ) {
		$box = yalla_editor_imp_c(
			array( $box ),
			array(
				'width_in'    => 'full',
				'gap'         => '0px',
				'_padding'    => yalla_editor_imp_dims( 0, 16, 0, 16 ),
				'_padding__m' => yalla_editor_imp_dims( 0, 8, 0, 8 ),
			)
		);
	}
	return yalla_editor_imp_own( $box );
}

/**
 * The parts inside a designed section (or column) as widgets: the Academy
 * widgets' markup as those widgets, columns as containers, pictures and
 * galleries as Image and Gallery widgets; the rest as HTML.
 *
 * @param DOMElement $box   Element holding them.
 * @param int        $depth Depth of the elements made.
 * @return array
 */
function yalla_editor_imp_ac_items( DOMElement $box, $depth ) {
	$out  = array();
	$rest = '';
	$keep = function () use ( &$rest, &$out ) {
		$code = yalla_editor_imp_code( $rest );
		if ( $code ) {
			$out[] = $code;
		}
		$rest = '';
	};
	foreach ( $box->childNodes as $n ) {
		if ( yalla_editor_imp_full() ) {
			break;
		}
		$tag = yalla_editor_imp_tag( $n );
		if ( '#comment' === $tag ) {
			continue;
		}
		if ( '#text' === $tag ) {
			$t = trim( $n->textContent );
			if ( preg_match( '/^\[yac_setup_courses\b([^\]]*)\]$/', $t, $m ) && yalla_editor_imp_has( 'yac-courses' ) ) {
				$keep();
				$a     = shortcode_parse_atts( $m[1] );
				$a     = is_array( $a ) ? $a : array();
				$out[] = yalla_editor_imp_w(
					'yac-courses',
					array(
						'kicker'    => isset( $a['kicker'] ) ? $a['kicker'] : '',
						'title'     => isset( $a['title'] ) ? $a['title'] : '',
						'title_dim' => isset( $a['dim'] ) ? $a['dim'] : '',
						'text'      => '',
						'count'     => isset( $a['count'] ) ? (string) (int) $a['count'] : '8',
						'layout'    => isset( $a['layout'] ) && 'grid' === $a['layout'] ? 'grid' : 'slider',
						'orderby'   => 'menu_order',
					)
				);
			} elseif ( '' !== $t ) {
				$rest .= esc_html( $t );
			}
			continue;
		}
		if ( ! $n instanceof DOMElement ) {
			continue;
		}
		$node = yalla_editor_imp_ac_item( $n, $depth );
		if ( ! $node ) {
			$rest .= yalla_editor_imp_outer( $n );
			continue;
		}
		$keep();
		$out[] = $node;
	}
	$keep();
	return $out;
}

/**
 * One part of a designed section as an element, or null (kept as HTML).
 *
 * @param DOMElement $n     Element.
 * @param int        $depth Depth of the element.
 * @return array|null
 */
function yalla_editor_imp_ac_item( DOMElement $n, $depth ) {
	if ( yalla_editor_imp_is( $n, 'yac-w' ) ) {
		$tabs = $n->hasAttribute( 'data-yac-tabs' ) || yalla_editor_imp_one( $n, 'yac-tabs__panel' );
		if ( $tabs && yalla_editor_imp_one( $n, 'yac-prog' ) ) {
			return yalla_editor_imp_ac_program( $n );
		}
		if ( yalla_editor_imp_one( $n, 'yac-bento' ) ) {
			return yalla_editor_imp_ac_bento( $n );
		}
		if ( yalla_editor_imp_one( $n, 'yac-cta' ) ) {
			return yalla_editor_imp_ac_cta( $n );
		}
		$kids = yalla_editor_imp_kids( $n );
		if ( 1 === count( $kids ) && yalla_editor_imp_is( $kids[0], 'yac-heading' ) ) {
			$h = yalla_editor_imp_ac_heading( $kids[0] );
			if ( $h ) {
				$h['align'] = yalla_editor_imp_is( $n, 'yac-w--center' ) ? 'center' : 'left';
				return yalla_editor_imp_w( 'yac-heading', $h );
			}
		}
		return null;
	}
	if ( yalla_editor_imp_is( $n, 'yac-heading' ) ) {
		$h = yalla_editor_imp_ac_heading( $n );
		return $h ? yalla_editor_imp_w( 'yac-heading', $h ) : null;
	}
	if ( yalla_editor_imp_is( $n, 'yacp-cols' ) && $depth < YALLA_EDITOR_MAX_DEEP - 2 ) {
		return yalla_editor_imp_ac_cols( $n, $depth );
	}
	if ( yalla_editor_imp_is( $n, 'yacp-gallery' ) ) {
		$images = array();
		foreach ( yalla_editor_imp_all( $n, '', 'img' ) as $img ) {
			$m = yalla_editor_imp_img( $img );
			if ( $m ) {
				$images[] = $m;
			}
		}
		if ( ! $images ) {
			return null;
		}
		return yalla_editor_imp_w(
			'gallery',
			array(
				'images'  => $images,
				'cols'    => '3',
				'size'    => 'medium_large',
				'ratio'   => '4/3',
				'link'    => '',
				'gap'     => '14px',
				'radius'  => yalla_editor_imp_dims( 20, 20, 20, 20 ),
				'_class'  => implode( ' ', yalla_editor_imp_cls( $n ) ),
				'_margin' => yalla_editor_imp_dims( 0, 0, 40, 0 ),
			)
		);
	}
	if ( 'figure' === yalla_editor_imp_tag( $n ) && yalla_editor_imp_is( $n, 'yacp-imgslot' ) ) {
		$img = yalla_editor_imp_one( $n, '', 'img' );
		$m   = $img ? yalla_editor_imp_img( $img ) : array();
		if ( ! $m ) {
			return null;
		}
		return yalla_editor_imp_w(
			'image',
			array(
				'image'  => $m,
				'size'   => 'large',
				'_class' => implode( ' ', yalla_editor_imp_cls( $n ) ),
			)
		);
	}
	return null;
}

/**
 * A section heading (div.yac-heading) as Yalla Academy Heading settings, or
 * null when it holds more than the widget can show.
 *
 * @param DOMElement $h Heading.
 * @return array|null
 */
function yalla_editor_imp_ac_heading( DOMElement $h ) {
	$main  = null;
	$right = array();
	foreach ( yalla_editor_imp_kids( $h ) as $k ) {
		if ( yalla_editor_imp_is( $k, 'yac-heading__main' ) ) {
			$main = $k;
		} else {
			$right[] = $k;
		}
	}
	if ( ! $main ) {
		return null;
	}
	$title = null;
	foreach ( yalla_editor_imp_kids( $main ) as $k ) {
		if ( yalla_editor_imp_is( $k, 'yac-title' ) ) {
			$title = $k;
		}
	}
	$kicker = yalla_editor_imp_one( $main, 'yac-kicker' );
	if ( ( $title && yalla_editor_imp_one( $title, 'yac-hl' ) ) || ( $kicker && yalla_editor_imp_is( $kicker, 'yac-kicker--light' ) ) ) {
		return null;
	}
	$s = array(
		'kicker'    => yalla_editor_imp_text( $kicker ),
		'title'     => $title ? yalla_editor_imp_text( $title, 'yac-dim' ) : '',
		'title_dim' => $title ? yalla_editor_imp_text( yalla_editor_imp_one( $title, 'yac-dim' ) ) : '',
		'text'      => yalla_editor_imp_text( yalla_editor_imp_one( $main, 'yac-heading__text' ) ),
		'tag'       => $title && in_array( yalla_editor_imp_tag( $title ), array( 'h1', 'h2', 'h3' ), true ) ? yalla_editor_imp_tag( $title ) : 'h2',
		'link_text' => '',
		'link'      => array(),
	);
	if ( count( $right ) > 1 ) {
		return null;
	}
	if ( $right ) {
		$a = $right[0];
		if ( 'a' !== yalla_editor_imp_tag( $a ) || ! yalla_editor_imp_is( $a, 'yac-btn--outline' ) ) {
			return null;
		}
		$s['link_text'] = yalla_editor_imp_text( $a );
		$s['link']      = yalla_editor_imp_link( $a->getAttribute( 'href' ) );
	}
	return $s;
}

/**
 * Heading settings of an Academy widget's markup (kicker, title, grey part, text).
 *
 * @param DOMElement $w Widget markup.
 * @return array
 */
function yalla_editor_imp_ac_head_of( DOMElement $w ) {
	$head  = yalla_editor_imp_one( $w, 'yac-heading__main' );
	$title = $head ? yalla_editor_imp_one( $head, 'yac-title' ) : null;
	return array(
		'kicker'    => $head ? yalla_editor_imp_text( yalla_editor_imp_one( $head, 'yac-kicker' ) ) : '',
		'title'     => $title ? yalla_editor_imp_text( $title, 'yac-dim' ) : '',
		'title_dim' => $title ? yalla_editor_imp_text( yalla_editor_imp_one( $title, 'yac-dim' ) ) : '',
		'text'      => $head ? yalla_editor_imp_text( yalla_editor_imp_one( $head, 'yac-heading__text' ) ) : '',
	);
}

/**
 * The program tabs (div.yac-w[data-yac-tabs]) as the Yalla Academy Program parts.
 *
 * @param DOMElement $w Markup.
 * @return array|null
 */
function yalla_editor_imp_ac_program( DOMElement $w ) {
	$s       = yalla_editor_imp_ac_head_of( $w );
	$buttons = yalla_editor_imp_all( $w, 'yac-tabs__btn' );
	$parts   = array();
	foreach ( yalla_editor_imp_all( $w, 'yac-tabs__panel' ) as $i => $panel ) {
		$card  = yalla_editor_imp_one( $panel, 'yac-prog__card' );
		$facts = array();
		foreach ( yalla_editor_imp_all( $panel, 'yac-fact' ) as $f ) {
			$facts[] = yalla_editor_imp_text( yalla_editor_imp_one( $f, '', 'span' ) ) . ' | ' . yalla_editor_imp_text( yalla_editor_imp_one( $f, '', 'b' ) );
		}
		$price = yalla_editor_imp_one( $panel, 'yac-prog__price' );
		$free  = $price ? yalla_editor_imp_one( $price, 'yac-prog__free' ) : null;
		$amt   = '';
		if ( $price && ! $free && preg_match( '/\d+(?:[.,]\d+)?/', str_replace( ',', '', yalla_editor_imp_text( $price, 'small' ) ), $m ) ) {
			$amt = $m[0];
		}
		$foot = yalla_editor_imp_one( $panel, 'yac-prog__foot' );
		$btn  = $foot ? yalla_editor_imp_one( $foot, 'yac-btn', 'a' ) : null;
		$rows = array();
		foreach ( yalla_editor_imp_all( $panel, 'yac-crow' ) as $r ) {
			$t      = yalla_editor_imp_one( $r, 'yac-crow__t' );
			$meta   = $t ? yalla_editor_imp_all( $t, '', 'span', true ) : array();
			$rows[] = implode(
				' | ',
				array(
					str_replace( '|', '/', yalla_editor_imp_text( $t ? yalla_editor_imp_one( $t, '', 'b' ) : null ) ),
					str_replace( '|', '/', $meta ? yalla_editor_imp_text( $meta[0] ) : '' ),
					'a' === yalla_editor_imp_tag( $r ) ? $r->getAttribute( 'href' ) : '',
				)
			);
		}
		$parts[] = array(
			'tab'         => isset( $buttons[ $i ] ) ? yalla_editor_imp_text( $buttons[ $i ] ) : yalla_editor_imp_text( yalla_editor_imp_one( $panel, 'yac-prog__kicker' ) ),
			'kicker'      => yalla_editor_imp_text( yalla_editor_imp_one( $card, 'yac-prog__kicker' ) ),
			'status'      => yalla_editor_imp_text( yalla_editor_imp_one( $card, 'yac-prog__status' ) ),
			'title'       => yalla_editor_imp_text( yalla_editor_imp_one( $card, 'yac-prog__title' ) ),
			'desc'        => yalla_editor_imp_text( yalla_editor_imp_one( $card, 'yac-prog__desc' ) ),
			'facts'       => implode( "\n", $facts ),
			'price_aud'   => $amt,
			'price'       => $free ? yalla_editor_imp_text( $free ) : '',
			'price_label' => $price ? yalla_editor_imp_text( yalla_editor_imp_one( $price, '', 'small' ) ) : '',
			'btn'         => $btn ? yalla_editor_imp_text( $btn ) : '',
			'link'        => $btn ? yalla_editor_imp_link( $btn->getAttribute( 'href' ) ) : array(),
			'show_list'   => $rows ? 'yes' : '',
			'cat'         => '',
			'manual'      => implode( "\n", $rows ),
		);
	}
	if ( ! $parts ) {
		return null;
	}
	$s['parts'] = $parts;
	return yalla_editor_imp_w( 'yac-program', $s );
}

/**
 * The feature tiles (div.yac-w with .yac-bento) as the Yalla Academy Feature tiles.
 *
 * @param DOMElement $w Markup.
 * @return array|null
 */
function yalla_editor_imp_ac_bento( DOMElement $w ) {
	$s     = yalla_editor_imp_ac_head_of( $w );
	$tiles = array();
	$icons = array( 'users', 'award', 'monitor', 'book', 'clock', 'bulb', 'check' );
	foreach ( yalla_editor_imp_all( yalla_editor_imp_one( $w, 'yac-bento' ), 'yac-tile', '*', true ) as $t ) {
		$cls   = implode( ' ', yalla_editor_imp_cls( $t ) );
		$style = yalla_editor_imp_is( $t, 'yac-tile--image' ) ? 'image' : ( yalla_editor_imp_is( $t, 'yac-tile--dark' ) ? 'dark' : 'light' );
		$icon  = '';
		$ico   = yalla_editor_imp_one( $t, 'yac-tile__ico' );
		if ( $ico && preg_match( '/\byac-ico--([a-z-]+)/', yalla_editor_imp_outer( $ico ), $m ) && in_array( $m[1], $icons, true ) ) {
			$icon = $m[1];
		}
		$photos = array();
		$pics   = yalla_editor_imp_one( $t, 'yac-tile__photos' );
		foreach ( $pics ? yalla_editor_imp_all( $pics, '', 'img' ) : array() as $img ) {
			$p = yalla_editor_imp_img( $img );
			if ( $p ) {
				$photos[] = $p;
			}
		}
		$image = array();
		if ( 'image' === $style ) {
			foreach ( yalla_editor_imp_kids( $t ) as $k ) {
				if ( 'img' === yalla_editor_imp_tag( $k ) ) {
					$image = yalla_editor_imp_img( $k );
				}
			}
		}
		$tiles[] = array(
			'style'  => $style,
			'width'  => preg_match( '/\byac-span-(\d+)\b/', $cls, $m ) ? $m[1] : '5',
			'tall'   => yalla_editor_imp_is( $t, 'yac-row-2' ) ? 'yes' : '',
			'icon'   => $icon,
			'image'  => $image,
			'photos' => $photos,
			'title'  => yalla_editor_imp_text( yalla_editor_imp_one( $t, 'yac-tile__title' ) ),
			'text'   => yalla_editor_imp_text( yalla_editor_imp_one( $t, 'yac-tile__text' ) ),
		);
	}
	if ( ! $tiles ) {
		return null;
	}
	$s['tiles'] = $tiles;
	return yalla_editor_imp_w( 'yac-bento', $s );
}

/**
 * The call to action band (div.yac-w with .yac-cta) as the Yalla Academy CTA.
 *
 * @param DOMElement $w Markup.
 * @return array|null
 */
function yalla_editor_imp_ac_cta( DOMElement $w ) {
	$title = yalla_editor_imp_one( $w, 'yac-cta__title' );
	if ( ! $title ) {
		return null;
	}
	$s    = array(
		'title'     => yalla_editor_imp_text( $title, 'yac-hl' ),
		'highlight' => yalla_editor_imp_text( yalla_editor_imp_one( $title, 'yac-hl' ) ),
		'text'      => yalla_editor_imp_text( yalla_editor_imp_one( $w, 'yac-cta__text' ) ),
		'btn1_text' => '',
		'btn1_link' => array(),
		'btn2_text' => '',
		'btn2_link' => array(),
	);
	$row  = yalla_editor_imp_one( $w, 'yac-btnrow' );
	$btns = $row ? yalla_editor_imp_all( $row, '', 'a', true ) : array();
	foreach ( array_slice( $btns, 0, 2 ) as $i => $a ) {
		$s[ 'btn' . ( $i + 1 ) . '_text' ] = yalla_editor_imp_text( $a );
		$s[ 'btn' . ( $i + 1 ) . '_link' ] = yalla_editor_imp_link( $a->getAttribute( 'href' ), '_blank' === $a->getAttribute( 'target' ) );
	}
	return yalla_editor_imp_w( 'yac-cta', $s );
}

/**
 * Columns of a designed section (div.yacp-cols) as a row of containers.
 *
 * @param DOMElement $n     Markup.
 * @param int        $depth Depth of the row.
 * @return array
 */
function yalla_editor_imp_ac_cols( DOMElement $n, $depth ) {
	$style = $n->getAttribute( 'style' );
	$frs   = preg_match( '/--yacp-cols:\s*([^;]+)/', $style, $m ) && preg_match_all( '/([\d.]+)fr/', $m[1], $f ) ? array_map( 'floatval', $f[1] ) : array();
	$gap   = preg_match( '/--yacp-gap:\s*(\d+)px/', $style, $m ) ? (int) $m[1] : 56;
	$panel = yalla_editor_imp_is( $n, 'yacp-panel' );
	$cols  = yalla_editor_imp_kids( $n );
	$sum   = array_sum( $frs );
	$kids  = array();
	foreach ( $cols as $i => $col ) {
		$w      = isset( $frs[ $i ] ) && $sum > 0 ? round( 100 * $frs[ $i ] / $sum, 2 ) : round( 100 / max( 1, count( $cols ) ), 2 );
		$card   = yalla_editor_imp_is( $col, 'yacp-card' );
		$flush  = yalla_editor_imp_is( $col, 'yacp-card--flush' );
		$p      = preg_match( '/padding:\s*(\d+)px/', $col->getAttribute( 'style' ), $m ) ? (int) $m[1] : ( $card && ! $flush ? 32 : 0 );
		$cs     = array(
			'width_in'    => 'full',
			'width'       => $w . '%',
			'width__m'    => '100%',
			'gap'         => $flush ? '0px' : '24px',
			'_padding'    => yalla_editor_imp_dims( $p, $p, $p, $p ),
			'_padding__m' => yalla_editor_imp_dims( min( $p, 24 ), min( $p, 24 ), min( $p, 24 ), min( $p, 24 ) ),
			'_class'      => implode( ' ', yalla_editor_imp_cls( $col ) ),
		);
		$kids[] = yalla_editor_imp_c( yalla_editor_imp_ac_items( $col, $depth + 2 ), $cs );
	}
	$s = array(
		'width_in' => 'full',
		'dir'      => 'row',
		'dir__m'   => 'column',
		'gap'      => $gap . 'px',
		'gap__m'   => '32px',
		'align'    => $panel ? 'center' : 'stretch',
		'_padding' => $panel ? yalla_editor_imp_dims( 8, 8, 8, 8 ) : yalla_editor_imp_dims( 0, 0, 0, 0 ),
		'_class'   => $panel ? 'yacp-panel' : 'yacp-cols-el',
	);
	return yalla_editor_imp_c( $kids, $s );
}

/**
 * Questions as an accordion (with the questions' structured data).
 *
 * @param mixed $items Items: q, a.
 * @return array
 */
function yalla_editor_imp_ac_accordion( $items ) {
	$rows = array();
	foreach ( is_array( $items ) ? $items : array() as $it ) {
		if ( is_array( $it ) && isset( $it['q'] ) && '' !== trim( (string) $it['q'] ) ) {
			$rows[] = array(
				'title'   => esc_html( trim( (string) $it['q'] ) ),
				'content' => wpautop( isset( $it['a'] ) ? (string) $it['a'] : '' ),
			);
		}
	}
	return yalla_editor_imp_w(
		'accordion',
		array(
			'items' => $rows,
			'first' => 'yes',
			'one'   => 'yes',
			'icon'  => 'plus',
			'faq'   => 'yes',
		)
	);
}

/**
 * A designed page's questions (a group: heading beside the questions) as a
 * row of the Yalla Academy Heading and an accordion.
 *
 * @param array $b Group block.
 * @return array|null
 */
function yalla_editor_imp_ac_faqsec( array $b ) {
	$head  = null;
	$items = null;
	foreach ( (array) $b['innerBlocks'] as $ib ) {
		if ( 'core/html' === $ib['blockName'] ) {
			$root = yalla_editor_imp_dom( (string) $ib['innerHTML'] );
			$h    = $root ? yalla_editor_imp_one( $root, 'yac-heading' ) : null;
			$head = $h ? yalla_editor_imp_ac_heading( $h ) : null;
		} elseif ( 'yac/faq' === $ib['blockName'] ) {
			$items = isset( $ib['attrs']['items'] ) ? $ib['attrs']['items'] : array();
		}
	}
	if ( null === $items ) {
		return null;
	}
	$bg   = preg_match( '/\byacp-sec--([a-z]+)\b/', (string) $b['attrs']['className'], $m ) ? $m[1] : 'white';
	$zero = yalla_editor_imp_dims( 0, 0, 0, 0 );
	$col  = array(
		'width_in' => 'full',
		'width'    => '50%',
		'width__m' => '100%',
		'_padding' => $zero,
	);
	$s    = array(
		'width_in'    => 'boxed',
		'boxed'       => '1240px',
		'dir'         => 'row',
		'dir__m'      => 'column',
		'gap'         => '56px',
		'gap__m'      => '32px',
		'align'       => 'flex-start',
		'_padding'    => yalla_editor_imp_dims( 110, 40, 110, 40 ),
		'_padding__m' => yalla_editor_imp_dims( 72, 20, 72, 20 ),
		'_class'      => 'yacp-el yacp-faq-el',
	);
	if ( 'mist' === $bg ) {
		$s['bg_type']  = 'color';
		$s['bg_color'] = '#f4f7fa';
	}
	return yalla_editor_imp_own(
		yalla_editor_imp_c(
			array(
				yalla_editor_imp_c( $head ? array( yalla_editor_imp_w( 'yac-heading', $head ) ) : array(), $col ),
				yalla_editor_imp_c( array( yalla_editor_imp_ac_accordion( $items ) ), $col ),
			),
			$s
		)
	);
}

// phpcs:enable WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase

/* ------------------------------------------------------------ the theme's pages */

/**
 * Which of the theme's own pages a page is (classic looks): home (the front
 * page showing its sections), about, contact, faq, instructors, legal; ''.
 *
 * @param WP_Post $post Page.
 * @return string
 */
function yalla_editor_imp_template_key( WP_Post $post ) {
	if ( 'page' !== $post->post_type || ! function_exists( 'yalla_theme_elementor_layout' ) ) {
		return '';
	}
	if ( 'page' === get_option( 'show_on_front' ) && (int) get_option( 'page_on_front' ) === (int) $post->ID ) {
		return 'content' === get_theme_mod( 'yalla_home_mode', 'sections' ) ? '' : 'home';
	}
	$map = array(
		'page-templates/about.php'       => 'about',
		'page-templates/contact.php'     => 'contact',
		'page-templates/faq.php'         => 'faq',
		'page-templates/instructors.php' => 'instructors',
		'page-templates/legal.php'       => 'legal',
	);
	$tpl = (string) get_page_template_slug( $post );
	return isset( $map[ $tpl ] ) ? $map[ $tpl ] : '';
}

/**
 * One of the theme's own pages as its Yalla sections, with the texts and
 * settings the site shows (the same build as the theme's Elementor pages,
 * yalla_theme_elementor_layout()), and the page's own content in its place.
 *
 * @param WP_Post $post Page.
 * @param string  $key  home, about, contact, faq, instructors or legal.
 * @return array Top-level containers.
 */
function yalla_editor_imp_template( WP_Post $post, $key ) {
	$has  = '' !== trim( (string) $post->post_content );
	$rows = array();
	switch ( $key ) {
		case 'home':
			$rows = yalla_theme_elementor_layout( 'home', $post->ID );
			break;
		case 'about':
		case 'contact':
		case 'faq':
			$rows = yalla_theme_elementor_layout( $key, $post->ID, $has );
			break;
		case 'instructors':
			$rows = array(
				yalla_theme_el_section(
					'page-header',
					'instructors',
					array(
						'eyebrow' => __( 'Our instructors', 'yalla' ),
						'title'   => get_the_title( $post ),
						'lead'    => has_excerpt( $post ) ? get_the_excerpt( $post ) : __( 'Every instructor still practises what they teach.', 'yalla' ),
					)
				),
				yalla_theme_el_section(
					'instructors',
					'instructors',
					array(
						'eyebrow' => '',
						'title'   => '',
						'count'   => 12,
						'variant' => 'profile',
						'button'  => '',
					)
				),
			);
			if ( $has ) {
				$rows[] = yalla_theme_el_text( '', 'instructors' );
			}
			break;
		case 'legal':
			$rows = array(
				yalla_theme_el_section(
					'page-header',
					'legal',
					array(
						'eyebrow' => __( 'Legal', 'yalla' ),
						'title'   => get_the_title( $post ),
						'lead'    => has_excerpt( $post ) ? get_the_excerpt( $post ) : '',
					)
				),
			);
			if ( $has ) {
				$rows[] = yalla_theme_el_text( '', 'legal' );
			}
			break;
	}
	$out = array();
	foreach ( (array) $rows as $row ) {
		if ( yalla_editor_imp_full() ) {
			break;
		}
		// The page's own text: its blocks, each as its widget (the theme's patterns as their sections).
		if ( yalla_editor_imp_el_is_text_row( $row ) ) {
			foreach ( yalla_editor_imp_content( (string) $post->post_content ) as $sec ) {
				$out[] = $sec;
			}
			continue;
		}
		if ( 'home' === $key ) {
			$row = yalla_editor_imp_el_hero_links( $row );
		}
		foreach ( yalla_editor_imp_el_list( array( $row ), 0 ) as $node ) {
			$out[] = $node;
		}
	}
	return $out;
}

/**
 * Whether a row of the theme's Elementor build is the page's own text.
 *
 * @param mixed $row Row.
 * @return bool
 */
function yalla_editor_imp_el_is_text_row( $row ) {
	if ( ! is_array( $row ) || empty( $row['elements'][0]['widgetType'] ) || 'text-editor' !== $row['elements'][0]['widgetType'] ) {
		return false;
	}
	$cls = isset( $row['elements'][0]['settings']['_css_classes'] ) ? (string) $row['elements'][0]['settings']['_css_classes'] : '';
	return false !== strpos( $cls, 'yl-el-text' );
}

/**
 * The front page hero's button links from the Customizer (the theme's
 * Elementor build leaves them to the widget).
 *
 * @param array $row Row.
 * @return array
 */
function yalla_editor_imp_el_hero_links( array $row ) {
	foreach ( isset( $row['elements'] ) ? (array) $row['elements'] : array() as $i => $w ) {
		if ( is_array( $w ) && isset( $w['widgetType'] ) && 'yalla-hero' === $w['widgetType'] ) {
			$s = (array) $w['settings'];
			foreach ( array( 'btn1', 'btn2' ) as $b ) {
				$url = function_exists( 'yalla_theme_copy' ) ? trim( yalla_theme_copy( 'hero_' . $b . '_url' ) ) : '';
				if ( '' !== $url && empty( $s[ $b . '_url' ]['url'] ) ) {
					$s[ $b . '_url' ] = array( 'url' => $url );
				}
			}
			$row['elements'][ $i ]['settings'] = $s;
		}
	}
	return $row;
}

/* ------------------------------------------------------------ Elementor */

/**
 * A page's Elementor data (read from its meta; Elementor may be off).
 *
 * @param int $post_id Post.
 * @return array
 */
function yalla_editor_imp_el_data( $post_id ) {
	if ( 'builder' !== get_post_meta( (int) $post_id, '_elementor_edit_mode', true ) ) {
		return array();
	}
	$raw  = get_post_meta( (int) $post_id, '_elementor_data', true );
	$data = is_array( $raw ) ? $raw : json_decode( (string) $raw, true );
	return is_array( $data ) ? $data : array();
}

/**
 * Elementor elements as Yalla Editor elements.
 *
 * @param array $elements Elementor elements.
 * @param int   $depth    Depth of the elements made.
 * @return array
 */
function yalla_editor_imp_el_list( array $elements, $depth ) {
	$out = array();
	foreach ( $elements as $el ) {
		if ( ! is_array( $el ) || yalla_editor_imp_full() || ! empty( $el['isLocked'] ) ) {
			continue;
		}
		$type = isset( $el['elType'] ) ? (string) $el['elType'] : '';
		$s    = isset( $el['settings'] ) && is_array( $el['settings'] ) ? $el['settings'] : array();
		$kids = isset( $el['elements'] ) && is_array( $el['elements'] ) ? $el['elements'] : array();
		if ( in_array( $type, array( 'section', 'column', 'container' ), true ) && $depth >= YALLA_EDITOR_MAX_DEEP - 1 ) {
			$code = yalla_editor_imp_code( yalla_editor_imp_el_text( $el ) );
			if ( $code ) {
				$out[] = $code;
			}
			continue;
		}
		if ( 'section' === $type ) {
			$out[] = yalla_editor_imp_el_section( $s, $kids, $depth );
		} elseif ( 'column' === $type ) {
			$out[] = yalla_editor_imp_el_column( $s, $kids, $depth, 10 );
		} elseif ( 'container' === $type ) {
			$out[] = yalla_editor_imp_el_container( $s, $kids, $depth, ! empty( $el['isInner'] ) );
		} elseif ( 'widget' === $type ) {
			$w = yalla_editor_imp_el_widget( $el );
			if ( $w ) {
				$out[] = 0 === $depth ? yalla_editor_imp_c( array( $w ) ) : $w;
			}
		}
	}
	return $out;
}

/**
 * An Elementor setting for one device: base, _tablet or _mobile.
 *
 * @param array  $s   Settings.
 * @param string $key Setting.
 * @return array suffix ('', '__t', '__m') => value.
 */
function yalla_editor_imp_el_devices( array $s, $key ) {
	$out = array();
	foreach ( array(
		''        => '',
		'_tablet' => '__t',
		'_mobile' => '__m',
	) as $from => $to ) {
		if ( isset( $s[ $key . $from ] ) && '' !== $s[ $key . $from ] && array() !== $s[ $key . $from ] ) {
			$out[ $to ] = $s[ $key . $from ];
		}
	}
	return $out;
}

/**
 * An Elementor slider value ({unit, size}) as a size, or ''.
 *
 * @param mixed  $v    Value.
 * @param string $unit Unit when it has none.
 * @return string
 */
function yalla_editor_imp_el_size( $v, $unit = 'px' ) {
	if ( is_array( $v ) ) {
		if ( ! isset( $v['size'] ) || '' === $v['size'] || ! is_numeric( $v['size'] ) ) {
			return '';
		}
		return $v['size'] . ( isset( $v['unit'] ) && '' !== $v['unit'] && 'custom' !== $v['unit'] ? $v['unit'] : $unit );
	}
	return is_numeric( $v ) ? $v . $unit : '';
}

/**
 * Elementor dimensions ({top, right, bottom, left, unit}) as dims.
 *
 * @param mixed $v      Value.
 * @param bool  $corner Corners (border radius).
 * @return array
 */
function yalla_editor_imp_el_dims( $v, $corner = false ) {
	if ( ! is_array( $v ) ) {
		return array();
	}
	$rtl = is_rtl();
	$map = $corner
		? ( $rtl ? array(
			'right'  => 't',
			'top'    => 'e',
			'left'   => 'b',
			'bottom' => 's',
		) : array(
			'top'    => 't',
			'right'  => 'e',
			'bottom' => 'b',
			'left'   => 's',
		) )
		: array(
			'top'    => 't',
			'right'  => $rtl ? 's' : 'e',
			'bottom' => 'b',
			'left'   => $rtl ? 'e' : 's',
		);
	$out = array();
	foreach ( $map as $from => $to ) {
		if ( isset( $v[ $from ] ) && is_numeric( $v[ $from ] ) ) {
			$out[ $to ] = (string) $v[ $from ];
		}
	}
	if ( ! $out ) {
		return array();
	}
	$out['u'] = isset( $v['unit'] ) && in_array( $v['unit'], array( 'px', 'em', 'rem', '%' ), true ) ? $v['unit'] : 'px';
	return $out;
}

/**
 * An Elementor colour (or a global colour) for a colour control.
 *
 * @param array  $s   Settings.
 * @param string $key Setting.
 * @return string
 */
function yalla_editor_imp_el_color( array $s, $key ) {
	if ( ! empty( $s['__globals__'][ $key ] ) && preg_match( '/id=([a-z0-9_-]+)/', (string) $s['__globals__'][ $key ], $m ) ) {
		$kit = array(
			'primary'   => 'g:primary',
			'secondary' => 'g:accent',
			'text'      => 'g:text',
			'accent'    => 'g:primary',
		);
		if ( isset( $kit[ $m[1] ] ) ) {
			return $kit[ $m[1] ];
		}
	}
	return isset( $s[ $key ] ) ? yalla_editor_clean_color( (string) $s[ $key ] ) : '';
}

/**
 * An Elementor link ({url, is_external, nofollow}) in the url control format.
 *
 * @param mixed $v Value.
 * @return array
 */
function yalla_editor_imp_el_link( $v ) {
	if ( is_string( $v ) ) {
		return yalla_editor_imp_link( $v );
	}
	if ( ! is_array( $v ) || empty( $v['url'] ) ) {
		return array();
	}
	return yalla_editor_imp_link( (string) $v['url'], ! empty( $v['is_external'] ), ! empty( $v['nofollow'] ) );
}

/**
 * An Elementor media value ({id, url, alt}) as a picture.
 *
 * @param mixed $v Value.
 * @return array
 */
function yalla_editor_imp_el_media( $v ) {
	if ( ! is_array( $v ) ) {
		return array();
	}
	$url = isset( $v['url'] ) ? (string) $v['url'] : '';
	// Elementor's own placeholder picture is no picture.
	if ( false !== strpos( $url, 'placeholder.png' ) && empty( $v['id'] ) ) {
		return array();
	}
	return yalla_editor_imp_media( isset( $v['id'] ) ? $v['id'] : 0, $url, isset( $v['alt'] ) ? (string) $v['alt'] : '' );
}

/**
 * An Elementor icon ({value: "fas fa-star"}) as a theme icon key, or ''.
 *
 * @param mixed $v Value.
 * @return string
 */
function yalla_editor_imp_el_icon( $v ) {
	$v    = is_array( $v ) ? ( isset( $v['value'] ) && is_string( $v['value'] ) ? $v['value'] : '' ) : (string) $v;
	$name = preg_match( '/fa-([a-z0-9-]+)\s*$/', trim( $v ), $m ) ? $m[1] : trim( $v );
	$map  = array(
		'star'            => 'star',
		'check'           => 'check',
		'check-circle'    => 'check-circle',
		'arrow-right'     => 'arrow-right',
		'arrow-left'      => 'arrow-left',
		'chevron-right'   => 'chevron-right',
		'chevron-left'    => 'chevron-left',
		'chevron-down'    => 'chevron-down',
		'chevron-up'      => 'chevron-up',
		'angle-right'     => 'chevron-right',
		'angle-left'      => 'chevron-left',
		'phone'           => 'phone',
		'phone-alt'       => 'phone',
		'envelope'        => 'mail',
		'map-marker-alt'  => 'pin',
		'map-marker'      => 'pin',
		'clock'           => 'clock',
		'calendar'        => 'calendar',
		'calendar-alt'    => 'calendar',
		'user'            => 'user',
		'users'           => 'users',
		'heart'           => 'heart',
		'play'            => 'play',
		'play-circle'     => 'play-circle',
		'lock'            => 'lock',
		'search'          => 'search',
		'globe'           => 'globe',
		'home'            => 'home',
		'quote-left'      => 'quote',
		'quote-right'     => 'quote',
		'shopping-cart'   => 'cart-add',
		'shopping-bag'    => 'bag',
		'book'            => 'book',
		'graduation-cap'  => 'school',
		'award'           => 'award',
		'video'           => 'video',
		'gift'            => 'gift',
		'tag'             => 'tag',
		'info-circle'     => 'info',
		'download'        => 'download',
		'share'           => 'share',
		'share-alt'       => 'share',
		'link'            => 'link',
		'comment'         => 'chat',
		'comments'        => 'chat',
		'whatsapp'        => 'chat',
		'lightbulb'       => 'bulb',
		'shield-alt'      => 'shield',
		'mobile-alt'      => 'smartphone',
		'times'           => 'close',
		'plus'            => 'plus',
		'minus'           => 'minus',
		'bars'            => 'menu',
		'truck'           => 'truck',
		'credit-card'     => 'card',
		'wallet'          => 'wallet',
		'bookmark'        => 'bookmark',
		'eye'             => 'eye',
		'question-circle' => 'question',
		'paper-plane'     => 'send',
	);
	$key  = isset( $map[ $name ] ) ? $map[ $name ] : $name;
	return function_exists( 'yalla_theme_icons' ) && isset( yalla_theme_icons()[ $key ] ) ? $key : '';
}

/**
 * The settings every Elementor element may have (spacing, background,
 * border, classes, id, visibility) for a Yalla Editor element.
 *
 * @param array $s      Elementor settings.
 * @param bool  $widget For a widget (Elementor's "_" names, Yalla Editor's Advanced tab).
 * @return array
 */
function yalla_editor_imp_el_box( array $s, $widget ) {
	$p   = $widget ? '_' : '';
	$out = array();
	foreach ( array( 'padding', 'margin' ) as $prop ) {
		foreach ( yalla_editor_imp_el_devices( $s, $p . $prop ) as $dev => $v ) {
			$d = yalla_editor_imp_el_dims( $v );
			if ( $d ) {
				$out[ '_' . $prop . $dev ] = $d;
			}
		}
	}
	$bg   = $widget ? '_bg' : 'bg';
	$type = isset( $s[ $p . 'background_background' ] ) ? (string) $s[ $p . 'background_background' ] : '';
	if ( in_array( $type, array( 'classic', 'gradient' ), true ) ) {
		$color = yalla_editor_imp_el_color( $s, $p . 'background_color' );
		$image = 'classic' === $type ? yalla_editor_imp_el_media( isset( $s[ $p . 'background_image' ] ) ? $s[ $p . 'background_image' ] : array() ) : array();
		if ( $image ) {
			$out[ $bg . '_type' ]  = 'image';
			$out[ $bg . '_image' ] = $image;
			foreach ( array(
				'position'   => '_pos',
				'size'       => '_size',
				'repeat'     => '_repeat',
				'attachment' => '_attach',
			) as $from => $to ) {
				if ( ! empty( $s[ $p . 'background_' . $from ] ) ) {
					$out[ $bg . $to ] = (string) $s[ $p . 'background_' . $from ];
				}
			}
		} elseif ( '' !== $color ) {
			$out[ $bg . '_type' ] = 'color';
		}
		if ( '' !== $color ) {
			$out[ $bg . '_color' ] = $color;
		}
		$ov = $p . 'background_overlay_';
		if ( $image && isset( $s[ $ov . 'background' ] ) && 'classic' === $s[ $ov . 'background' ] ) {
			$c = yalla_editor_imp_el_color( $s, $ov . 'color' );
			$o = isset( $s[ $ov . 'opacity' ]['size'] ) && is_numeric( $s[ $ov . 'opacity' ]['size'] ) ? (float) $s[ $ov . 'opacity' ]['size'] : 0.5;
			if ( preg_match( '/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/', $c, $m ) ) {
				$out[ $bg . '_overlay' ] = 'rgba(' . hexdec( $m[1] ) . ',' . hexdec( $m[2] ) . ',' . hexdec( $m[3] ) . ',' . max( 0, min( 1, $o ) ) . ')';
			}
		}
	}
	$bd = $widget ? '_bd' : 'bd';
	if ( ! empty( $s[ $p . 'border_border' ] ) && 'none' !== $s[ $p . 'border_border' ] ) {
		$out[ $bd . '_style' ] = (string) $s[ $p . 'border_border' ];
		$w                     = yalla_editor_imp_el_dims( isset( $s[ $p . 'border_width' ] ) ? $s[ $p . 'border_width' ] : array() );
		if ( $w ) {
			$out[ $bd . '_width' ] = $w;
		}
		$c = yalla_editor_imp_el_color( $s, $p . 'border_color' );
		if ( '' !== $c ) {
			$out[ $bd . '_color' ] = $c;
		}
	}
	foreach ( yalla_editor_imp_el_devices( $s, $p . 'border_radius' ) as $dev => $v ) {
		$d = yalla_editor_imp_el_dims( $v, true );
		if ( $d ) {
			$out[ ( $widget ? '_radius' : 'radius' ) . $dev ] = $d;
		}
	}
	$sh = $p . 'box_shadow_box_shadow';
	if ( ! empty( $s[ $p . 'box_shadow_box_shadow_type' ] ) && isset( $s[ $sh ] ) && is_array( $s[ $sh ] ) ) {
		$out[ $widget ? '_shadow' : 'shadow' ] = array(
			'x' => isset( $s[ $sh ]['horizontal'] ) ? $s[ $sh ]['horizontal'] : 0,
			'y' => isset( $s[ $sh ]['vertical'] ) ? $s[ $sh ]['vertical'] : 0,
			'b' => isset( $s[ $sh ]['blur'] ) ? $s[ $sh ]['blur'] : 10,
			's' => isset( $s[ $sh ]['spread'] ) ? $s[ $sh ]['spread'] : 0,
			'c' => isset( $s[ $sh ]['color'] ) ? (string) $s[ $sh ]['color'] : 'rgba(0,0,0,0.5)',
		);
	}
	$cls = isset( $s[ $p . 'css_classes' ] ) ? (string) $s[ $p . 'css_classes' ] : '';
	$cls = implode(
		' ',
		array_filter(
			preg_split( '/\s+/', trim( $cls ) ),
			function ( $c ) {
				return '' !== $c && 0 !== strpos( $c, 'elementor-' ) && 0 !== strpos( $c, 'e-' );
			}
		)
	);
	if ( '' !== $cls ) {
		$out['_class'] = $cls;
	}
	if ( ! empty( $s['_element_id'] ) ) {
		$out['_cssid'] = (string) $s['_element_id'];
	}
	foreach ( array(
		'desktop' => 'd',
		'tablet'  => 't',
		'mobile'  => 'm',
	) as $dev => $k ) {
		if ( ! empty( $s[ 'hide_' . $dev ] ) ) {
			$out[ '_hide_' . $k ] = 'yes';
		}
	}
	if ( ! $widget ) {
		$mh = yalla_editor_imp_el_size( isset( $s['min_height'] ) ? $s['min_height'] : ( isset( $s['custom_height'] ) ? $s['custom_height'] : '' ) );
		if ( '' !== $mh ) {
			$out['min_h'] = $mh;
		}
		$c = yalla_editor_imp_el_color( $s, 'color_text' );
		if ( '' !== $c ) {
			$out['color'] = $c;
		}
	}
	return $out;
}

/**
 * An Elementor section (with its columns) as a container.
 *
 * @param array $s     Settings.
 * @param array $cols  Columns.
 * @param int   $depth Depth of the container.
 * @return array
 */
function yalla_editor_imp_el_section( array $s, array $cols, $depth ) {
	$gaps = array(
		'no'       => 0,
		'narrow'   => 5,
		'default'  => 10,
		'extended' => 15,
		'wide'     => 20,
		'wider'    => 30,
	);
	$half = isset( $s['gap'], $gaps[ $s['gap'] ] ) ? $gaps[ $s['gap'] ] : 10;
	$out  = array(
		'width_in' => isset( $s['layout'] ) && 'full_width' === $s['layout'] ? 'full' : 'boxed',
		'dir'      => 'row',
		'dir__m'   => 'column',
		'gap'      => '0px',
		'_padding' => yalla_editor_imp_dims( 0, 0, 0, 0 ),
		'align'    => 'stretch',
	);
	$box  = yalla_editor_imp_el_size( isset( $s['content_width'] ) ? $s['content_width'] : '' );
	if ( '' !== $box && 'boxed' === $out['width_in'] ) {
		$out['boxed'] = $box;
	}
	$pos = array(
		'top'    => 'flex-start',
		'middle' => 'center',
		'bottom' => 'flex-end',
	);
	if ( ! empty( $s['content_position'] ) && isset( $pos[ $s['content_position'] ] ) ) {
		$out['align'] = $pos[ $s['content_position'] ];
	}
	if ( ! empty( $s['height'] ) && 'full' === $s['height'] ) {
		$out['min_h'] = '100vh';
	}
	$out  = array_merge( $out, yalla_editor_imp_el_box( $s, false ) );
	$kids = array();
	foreach ( $cols as $col ) {
		if ( is_array( $col ) && isset( $col['elType'] ) && 'column' === $col['elType'] ) {
			$kids[] = yalla_editor_imp_el_column( isset( $col['settings'] ) && is_array( $col['settings'] ) ? $col['settings'] : array(), isset( $col['elements'] ) && is_array( $col['elements'] ) ? $col['elements'] : array(), $depth + 1, $half );
		}
	}
	return yalla_editor_imp_c( $kids, $out );
}

/**
 * An Elementor column as a container.
 *
 * @param array $s     Settings.
 * @param array $els   Elements inside.
 * @param int   $depth Depth of the container.
 * @param int   $half  Half the gap between columns (the column's padding).
 * @return array
 */
function yalla_editor_imp_el_column( array $s, array $els, $depth, $half ) {
	$w   = isset( $s['_inline_size'] ) && is_numeric( $s['_inline_size'] ) ? (float) $s['_inline_size'] : ( isset( $s['_column_size'] ) && is_numeric( $s['_column_size'] ) ? (float) $s['_column_size'] : 100 );
	$out = array(
		'width_in' => 'full',
		'width'    => round( $w, 3 ) . '%',
		'width__m' => isset( $s['_inline_size_mobile'] ) && is_numeric( $s['_inline_size_mobile'] ) ? (float) $s['_inline_size_mobile'] . '%' : '100%',
		'_padding' => yalla_editor_imp_dims( $half, $half, $half, $half ),
	);
	if ( isset( $s['_inline_size_tablet'] ) && is_numeric( $s['_inline_size_tablet'] ) ) {
		$out['width__t'] = (float) $s['_inline_size_tablet'] . '%';
	}
	$pos = array(
		'top'    => 'flex-start',
		'center' => 'center',
		'bottom' => 'flex-end',
	);
	if ( ! empty( $s['content_position'] ) && isset( $pos[ $s['content_position'] ] ) ) {
		$out['justify'] = $pos[ $s['content_position'] ];
	}
	$out = array_merge( $out, yalla_editor_imp_el_box( $s, false ) );
	return yalla_editor_imp_c( yalla_editor_imp_el_list( $els, $depth + 1 ), $out );
}

/**
 * An Elementor container (flexbox or grid) as a container.
 *
 * @param array $s     Settings.
 * @param array $els   Elements inside.
 * @param int   $depth Depth of the container.
 * @param bool  $inner Inside another container.
 * @return array
 */
function yalla_editor_imp_el_container( array $s, array $els, $depth, $inner ) {
	$cw  = isset( $s['content_width'] ) ? (string) $s['content_width'] : ( $inner ? 'full' : 'boxed' );
	$out = array( 'width_in' => 'full' === $cw ? 'full' : 'boxed' );
	foreach ( yalla_editor_imp_el_devices( $s, 'boxed_width' ) as $dev => $v ) {
		$size = yalla_editor_imp_el_size( $v );
		if ( '' !== $size ) {
			$out[ 'boxed' . $dev ] = $size;
		}
	}
	if ( isset( $s['container_type'] ) && 'grid' === $s['container_type'] ) {
		$out['layout'] = 'grid';
		foreach ( yalla_editor_imp_el_devices( $s, 'grid_columns_grid' ) as $dev => $v ) {
			if ( isset( $v['size'] ) && is_numeric( $v['size'] ) ) {
				$out[ 'cols' . $dev ] = (string) (int) $v['size'];
			}
		}
	}
	foreach ( yalla_editor_imp_el_devices( $s, 'flex_direction' ) as $dev => $v ) {
		if ( in_array( $v, array( 'row', 'column', 'row-reverse', 'column-reverse' ), true ) ) {
			$out[ 'dir' . $dev ] = $v;
		}
	}
	$row = isset( $out['dir'] ) && 0 === strpos( $out['dir'], 'row' );
	foreach ( yalla_editor_imp_el_devices( $s, 'flex_gap' ) as $dev => $v ) {
		if ( ! is_array( $v ) ) {
			continue;
		}
		$g = isset( $v['size'] ) && is_numeric( $v['size'] ) ? $v['size'] : ( $row ? ( isset( $v['column'] ) ? $v['column'] : '' ) : ( isset( $v['row'] ) ? $v['row'] : '' ) );
		if ( is_numeric( $g ) ) {
			$out[ 'gap' . $dev ] = $g . ( isset( $v['unit'] ) && in_array( $v['unit'], array( 'px', 'em', 'rem', '%' ), true ) ? $v['unit'] : 'px' );
		}
	}
	foreach ( array(
		'flex_justify_content' => 'justify',
		'flex_align_items'     => 'align',
		'flex_wrap'            => 'wrap',
	) as $from => $to ) {
		foreach ( yalla_editor_imp_el_devices( $s, $from ) as $dev => $v ) {
			$out[ $to . $dev ] = (string) $v;
		}
	}
	foreach ( yalla_editor_imp_el_devices( $s, 'width' ) as $dev => $v ) {
		$size = yalla_editor_imp_el_size( $v, '%' );
		if ( '' !== $size ) {
			$out[ 'width' . $dev ] = $size;
		}
	}
	if ( ! empty( $s['html_tag'] ) ) {
		$out['tag'] = (string) $s['html_tag'];
	}
	if ( ! empty( $s['link']['url'] ) ) {
		$out['link'] = yalla_editor_imp_el_link( $s['link'] );
	}
	$out = array_merge( $out, yalla_editor_imp_el_box( $s, false ) );
	return yalla_editor_imp_c( yalla_editor_imp_el_list( $els, $depth + 1 ), $out );
}

/**
 * An Elementor widget as a Yalla Editor widget (the same-named Yalla and
 * Yalla Academy widgets with their settings; Elementor's basic widgets
 * mapped; anything else as HTML).
 *
 * @param array $el Widget element.
 * @return array|null
 */
function yalla_editor_imp_el_widget( array $el ) {
	$type = isset( $el['widgetType'] ) ? sanitize_key( $el['widgetType'] ) : '';
	$s    = isset( $el['settings'] ) && is_array( $el['settings'] ) ? $el['settings'] : array();
	$map  = yalla_editor_imp_el_basic( $type, $s );
	if ( null === $map && '' !== $type && ( 0 === strpos( $type, 'yalla-' ) || 0 === strpos( $type, 'yac-' ) ) && yalla_editor_imp_has( $type ) ) {
		$map = array( $type, yalla_editor_imp_el_same( $type, $s ) );
	}
	if ( null === $map || ! yalla_editor_imp_has( $map[0] ) ) {
		$html = yalla_editor_imp_el_render( $el );
		$map  = array( 'html', array( 'code' => '' !== trim( $html ) ? $html : yalla_editor_imp_el_text( $el ) ) );
		if ( '' === trim( $map[1]['code'] ) ) {
			return null;
		}
	}
	return yalla_editor_imp_w( $map[0], array_merge( yalla_editor_imp_el_box( $s, true ), $map[1] ) );
}

/**
 * Settings of a widget Elementor and Yalla Editor share (the theme's
 * sections): each Yalla Editor control takes the Elementor setting of the
 * same name, made into its type.
 *
 * @param string $name Widget.
 * @param array  $s    Elementor settings.
 * @return array
 */
function yalla_editor_imp_el_same( $name, array $s ) {
	$all = yalla_editor_widgets();
	$out = array();
	foreach ( $all[ $name ]['controls'] as $id => $c ) {
		if ( '_' === substr( $id, 0, 1 ) ) {
			continue;
		}
		$devices = ! empty( $c['responsive'] ) ? yalla_editor_imp_el_devices( $s, $id ) : ( array_key_exists( $id, $s ) ? array( '' => $s[ $id ] ) : array() );
		foreach ( $devices as $dev => $v ) {
			$v = yalla_editor_imp_el_value( $c, $v );
			if ( null !== $v ) {
				$out[ $id . $dev ] = $v;
			}
		}
	}
	return $out;
}

/**
 * One Elementor value made into a Yalla Editor control's type (null when it can't be).
 *
 * @param array $c Control.
 * @param mixed $v Elementor value.
 * @return mixed
 */
function yalla_editor_imp_el_value( array $c, $v ) {
	switch ( $c['type'] ) {
		case 'text':
		case 'textarea':
		case 'editor':
		case 'code':
		case 'hidden':
		case 'select':
		case 'choose':
		case 'color':
		case 'font':
			return is_scalar( $v ) ? (string) $v : null;
		case 'number':
			if ( is_array( $v ) ) {
				$v = isset( $v['size'] ) ? $v['size'] : '';
			}
			return is_numeric( $v ) ? (string) $v : null;
		case 'slider':
			$size = yalla_editor_imp_el_size( $v, isset( $c['units'][0] ) ? (string) $c['units'][0] : 'px' );
			return '' !== $size ? $size : null;
		case 'dims':
			return yalla_editor_imp_el_dims( $v, ! empty( $c['corners'] ) );
		case 'switch':
			return 'yes' === $v || true === $v ? 'yes' : '';
		case 'icon':
			return yalla_editor_imp_el_icon( $v );
		case 'media':
			return yalla_editor_imp_el_media( $v );
		case 'gallery':
			$out = array();
			foreach ( is_array( $v ) ? $v : array() as $one ) {
				$m = yalla_editor_imp_el_media( $one );
				if ( $m ) {
					$out[] = $m;
				}
			}
			return $out;
		case 'url':
			return yalla_editor_imp_el_link( $v );
		case 'repeater':
			$rows = array();
			foreach ( is_array( $v ) ? $v : array() as $row ) {
				if ( ! is_array( $row ) ) {
					continue;
				}
				$clean = array();
				foreach ( (array) $c['fields'] as $fid => $f ) {
					if ( array_key_exists( $fid, $row ) ) {
						$f   = wp_parse_args(
							$f,
							array(
								'type'    => 'text',
								'default' => '',
							)
						);
						$val = yalla_editor_imp_el_value( $f, $row[ $fid ] );
						if ( null !== $val ) {
							$clean[ $fid ] = $val;
						}
					}
				}
				$rows[] = $clean;
			}
			return $rows;
	}
	return null;
}

/**
 * Elementor's basic widgets as Yalla Editor widgets.
 *
 * @param string $type Widget.
 * @param array  $s    Settings.
 * @return array|null array( widget, settings ).
 */
function yalla_editor_imp_el_basic( $type, array $s ) {
	$v     = function ( $key, $fallback = '' ) use ( $s ) {
		return isset( $s[ $key ] ) && is_scalar( $s[ $key ] ) ? (string) $s[ $key ] : $fallback;
	};
	$align = function ( $key ) use ( $s ) {
		return isset( $s[ $key ] ) && is_string( $s[ $key ] ) ? yalla_editor_imp_align( $s[ $key ] ) : '';
	};
	$size  = function ( $key ) use ( $s ) {
		return yalla_editor_imp_el_size( isset( $s[ $key ] ) ? $s[ $key ] : '' );
	};
	switch ( $type ) {
		case 'heading':
			$tag = $v( 'header_size', 'h2' );
			return array(
				'heading',
				array_filter(
					array(
						'title'  => $v( 'title', __( 'Add your heading here', 'yalla' ) ),
						'tag'    => $tag,
						'align'  => $align( 'align' ),
						'link'   => yalla_editor_imp_el_link( isset( $s['link'] ) ? $s['link'] : array() ),
						'color'  => yalla_editor_imp_el_color( $s, 'title_color' ),
						'typo_s' => $size( 'typography_font_size' ),
					),
					'yalla_editor_imp_set'
				),
			);
		case 'text-editor':
			return array(
				'text',
				array_filter(
					array(
						'text'   => $v( 'editor' ),
						'align'  => $align( 'align' ),
						'color'  => yalla_editor_imp_el_color( $s, 'text_color' ),
						'typo_s' => $size( 'typography_font_size' ),
					),
					'yalla_editor_imp_set'
				) + array( 'text' => '' ),
			);
		case 'image':
			$link = array();
			if ( isset( $s['link_to'] ) && 'custom' === $s['link_to'] ) {
				$link = yalla_editor_imp_el_link( isset( $s['link'] ) ? $s['link'] : array() );
			} elseif ( isset( $s['link_to'] ) && 'file' === $s['link_to'] && ! empty( $s['image']['url'] ) ) {
				$link = yalla_editor_imp_link( $s['image']['url'] );
			}
			$img = yalla_editor_imp_el_media( isset( $s['image'] ) ? $s['image'] : array() );
			$cap = '';
			if ( isset( $s['caption_source'] ) && 'custom' === $s['caption_source'] ) {
				$cap = $v( 'caption' );
			} elseif ( isset( $s['caption_source'] ) && 'attachment' === $s['caption_source'] && ! empty( $img['id'] ) ) {
				$cap = (string) wp_get_attachment_caption( $img['id'] );
			}
			$isize = $v( 'image_size', 'large' );
			return array(
				'image',
				array_filter(
					array(
						'image'   => $img,
						'size'    => in_array( $isize, array( 'thumbnail', 'medium', 'medium_large', 'large', 'full' ), true ) ? $isize : 'large',
						'align'   => $align( 'align' ),
						'caption' => esc_html( $cap ),
						'link'    => $link,
						'w'       => yalla_editor_imp_el_size( isset( $s['width'] ) ? $s['width'] : '', '%' ),
						'maxw'    => yalla_editor_imp_el_size( isset( $s['space'] ) ? $s['space'] : '', '%' ),
						'h'       => $size( 'height' ),
						'radius'  => yalla_editor_imp_el_dims( isset( $s['image_border_radius'] ) ? $s['image_border_radius'] : array(), true ),
					),
					'yalla_editor_imp_set'
				),
			);
		case 'button':
			$sizes = array(
				'xs' => 'xs',
				'sm' => 'sm',
				'md' => '',
				'lg' => 'lg',
				'xl' => 'lg',
			);
			$ipos  = $v( 'icon_align', 'left' );
			return array(
				'button',
				array_filter(
					array(
						'text'   => $v( 'text', __( 'Click here', 'yalla' ) ),
						'link'   => yalla_editor_imp_el_link( isset( $s['link'] ) ? $s['link'] : array() ),
						'size'   => isset( $sizes[ $v( 'size', 'sm' ) ] ) ? $sizes[ $v( 'size', 'sm' ) ] : '',
						'align'  => $align( 'align' ),
						'icon'   => yalla_editor_imp_el_icon( isset( $s['selected_icon'] ) ? $s['selected_icon'] : '' ),
						'ipos'   => in_array( $ipos, array( 'left', 'row' ), true ) ? 'before' : 'after',
						'color'  => yalla_editor_imp_el_color( $s, 'button_text_color' ),
						'bg'     => yalla_editor_imp_el_color( $s, 'background_color' ),
						'radius' => yalla_editor_imp_el_dims( isset( $s['border_radius'] ) ? $s['border_radius'] : array(), true ),
						'pad'    => yalla_editor_imp_el_dims( isset( $s['text_padding'] ) ? $s['text_padding'] : array() ),
						'cssid'  => $v( 'button_css_id' ),
					),
					'yalla_editor_imp_set'
				) + array( 'link' => array( 'url' => '#' ) ),
			);
		case 'icon':
			$icon = yalla_editor_imp_el_icon( isset( $s['selected_icon'] ) ? $s['selected_icon'] : '' );
			return array(
				'icon',
				array_filter(
					array(
						'icon'  => '' !== $icon ? $icon : 'star',
						'view'  => in_array( $v( 'view' ), array( 'stacked', 'framed' ), true ) ? $v( 'view' ) : '',
						'shape' => $v( 'shape', 'circle' ),
						'link'  => yalla_editor_imp_el_link( isset( $s['link'] ) ? $s['link'] : array() ),
						'align' => $align( 'align' ),
						'color' => yalla_editor_imp_el_color( $s, 'primary_color' ),
						'size'  => $size( 'size' ),
					),
					'yalla_editor_imp_set'
				),
			);
		case 'icon-box':
		case 'image-box':
			$pos = array(
				'top'   => 'top',
				'left'  => is_rtl() ? 'end' : 'start',
				'right' => is_rtl() ? 'start' : 'end',
			);
			$out = array(
				'title' => $v( 'title_text' ),
				'desc'  => wp_strip_all_tags( $v( 'description_text' ) ),
				'link'  => yalla_editor_imp_el_link( isset( $s['link'] ) ? $s['link'] : array() ),
				'pos'   => isset( $pos[ $v( 'position', 'top' ) ] ) ? $pos[ $v( 'position', 'top' ) ] : 'top',
				'tag'   => $v( 'title_size', 'h3' ),
				'align' => $align( 'text_align' ),
			);
			if ( 'icon-box' === $type ) {
				$icon        = yalla_editor_imp_el_icon( isset( $s['selected_icon'] ) ? $s['selected_icon'] : '' );
				$out['icon'] = '' !== $icon ? $icon : 'star';
				$out['view'] = in_array( $v( 'view' ), array( 'stacked', 'framed' ), true ) ? $v( 'view' ) : '';
			} else {
				$out['image'] = yalla_editor_imp_el_media( isset( $s['image'] ) ? $s['image'] : array() );
			}
			return array( $type, array_filter( $out, 'yalla_editor_imp_set' ) );
		case 'icon-list':
			$items = array();
			foreach ( isset( $s['icon_list'] ) && is_array( $s['icon_list'] ) ? $s['icon_list'] : array() as $row ) {
				$icon    = yalla_editor_imp_el_icon( isset( $row['selected_icon'] ) ? $row['selected_icon'] : '' );
				$items[] = array(
					'text' => isset( $row['text'] ) ? (string) $row['text'] : '',
					'icon' => '' !== $icon ? $icon : 'check',
					'link' => yalla_editor_imp_el_link( isset( $row['link'] ) ? $row['link'] : array() ),
				);
			}
			return array(
				'icon-list',
				array(
					'items'  => $items,
					'layout' => 'inline' === $v( 'view' ) ? 'inline' : '',
				),
			);
		case 'spacer':
			$h = $size( 'space' );
			return array( 'spacer', array( 'h' => '' !== $h ? $h : '50px' ) );
		case 'divider':
			$look = $v( 'look', 'line' );
			return array(
				'divider',
				array_filter(
					array(
						'style'  => in_array( $v( 'style', 'solid' ), array( 'solid', 'dashed', 'dotted', 'double' ), true ) ? $v( 'style', 'solid' ) : 'solid',
						'w'      => yalla_editor_imp_el_size( isset( $s['width'] ) ? $s['width'] : '', '%' ),
						'align'  => $align( 'align' ),
						'el'     => 'line_text' === $look ? 'text' : ( 'line_icon' === $look ? 'icon' : '' ),
						'text'   => $v( 'text' ),
						'color'  => yalla_editor_imp_el_color( $s, 'color' ),
						'weight' => $size( 'weight' ),
					),
					'yalla_editor_imp_set'
				),
			);
		case 'video':
			$src = $v( 'video_type', 'youtube' );
			if ( ! in_array( $src, array( 'youtube', 'vimeo', 'hosted' ), true ) ) {
				return null;
			}
			$url = 'youtube' === $src ? $v( 'youtube_url', 'https://www.youtube.com/watch?v=XHOmBV4js_E' ) : $v( 'vimeo_url' );
			return array(
				'video',
				array(
					'src'      => $src,
					'url'      => 'hosted' === $src ? array() : yalla_editor_imp_link( $url ),
					'file'     => 'hosted' === $src ? yalla_editor_imp_el_media( isset( $s['hosted_url'] ) ? $s['hosted_url'] : array() ) : array(),
					'poster'   => ! empty( $s['show_image_overlay'] ) ? yalla_editor_imp_el_media( isset( $s['image_overlay'] ) ? $s['image_overlay'] : array() ) : array(),
					'autoplay' => 'yes' === $v( 'autoplay' ) ? 'yes' : '',
					'loop'     => 'yes' === $v( 'loop' ) ? 'yes' : '',
					'controls' => 'yes' === $v( 'controls', 'yes' ) ? 'yes' : '',
					'start'    => $v( 'start' ),
				),
			);
		case 'html':
			return array( 'html', array( 'code' => $v( 'html' ) ) );
		case 'shortcode':
			return array( 'shortcode', array( 'code' => $v( 'shortcode' ) ) );
		case 'accordion':
		case 'toggle':
		case 'tabs':
			$items = array();
			foreach ( isset( $s['tabs'] ) && is_array( $s['tabs'] ) ? $s['tabs'] : array() as $row ) {
				$items[] = array(
					'title'   => isset( $row['tab_title'] ) ? (string) $row['tab_title'] : '',
					'content' => isset( $row['tab_content'] ) ? (string) $row['tab_content'] : '',
				);
			}
			if ( 'tabs' === $type ) {
				return array(
					'tabs',
					array(
						'items' => $items,
						'type'  => 'vertical' === $v( 'type' ) ? 'vertical' : '',
					),
				);
			}
			return array(
				'accordion',
				array(
					'items' => $items,
					'first' => 'accordion' === $type ? 'yes' : '',
					'one'   => 'accordion' === $type ? 'yes' : '',
					'faq'   => 'yes' === $v( 'faq_schema' ) ? 'yes' : '',
				),
			);
		case 'counter':
			return array(
				'counter',
				array(
					'from'   => $v( 'starting_number', '0' ),
					'to'     => $v( 'ending_number', '100' ),
					'prefix' => $v( 'prefix' ),
					'suffix' => $v( 'suffix' ),
					'title'  => $v( 'title' ),
					'sep'    => 'yes' === $v( 'thousand_separator', 'yes' ) ? 'yes' : '',
				),
			);
		case 'progress':
			return array(
				'progress',
				array(
					'title' => $v( 'title' ),
					'pct'   => isset( $s['percent']['size'] ) && is_numeric( $s['percent']['size'] ) ? (string) $s['percent']['size'] : '50',
					'inner' => $v( 'inner_text' ),
				),
			);
		case 'testimonial':
			return array(
				'testimonial',
				array_filter(
					array(
						'text'  => wp_strip_all_tags( $v( 'testimonial_content' ) ),
						'image' => yalla_editor_imp_el_media( isset( $s['testimonial_image'] ) ? $s['testimonial_image'] : array() ),
						'name'  => $v( 'testimonial_name' ),
						'job'   => $v( 'testimonial_job' ),
						'align' => $align( 'testimonial_alignment' ),
					),
					'yalla_editor_imp_set'
				),
			);
		case 'star-rating':
			return array(
				'rating',
				array(
					'value' => $v( 'rating', '5' ),
					'scale' => isset( $s['rating_scale']['size'] ) && 10 === (int) $s['rating_scale']['size'] ? '10' : '5',
					'title' => $v( 'title' ),
					'align' => $align( 'align' ),
				),
			);
		case 'image-gallery':
			$images = array();
			foreach ( isset( $s['wp_gallery'] ) && is_array( $s['wp_gallery'] ) ? $s['wp_gallery'] : array() as $one ) {
				$m = yalla_editor_imp_el_media( $one );
				if ( $m ) {
					$images[] = $m;
				}
			}
			return array(
				'gallery',
				array(
					'images' => $images,
					'cols'   => $v( 'gallery_columns', '4' ),
					'size'   => in_array( $v( 'thumbnail_size' ), array( 'thumbnail', 'medium', 'medium_large', 'large', 'full' ), true ) ? $v( 'thumbnail_size' ) : 'medium_large',
					'link'   => 'file' === $v( 'gallery_link', 'file' ) ? 'file' : '',
				),
			);
		case 'social-icons':
			$items = array();
			$nets  = array(
				'facebook'    => 'facebook',
				'facebook-f'  => 'facebook',
				'instagram'   => 'instagram',
				'youtube'     => 'youtube',
				'tiktok'      => 'tiktok',
				'twitter'     => 'x',
				'x-twitter'   => 'x',
				'linkedin'    => 'linkedin',
				'linkedin-in' => 'linkedin',
				'telegram'    => 'telegram',
				'whatsapp'    => 'whatsapp',
				'envelope'    => 'email',
				'globe'       => 'website',
			);
			foreach ( isset( $s['social_icon_list'] ) && is_array( $s['social_icon_list'] ) ? $s['social_icon_list'] : array() as $row ) {
				$val  = isset( $row['social_icon']['value'] ) ? (string) $row['social_icon']['value'] : '';
				$name = preg_match( '/fa-([a-z0-9-]+)\s*$/', $val, $m ) ? $m[1] : '';
				if ( isset( $nets[ $name ] ) ) {
					$items[] = array(
						'net'  => $nets[ $name ],
						'link' => yalla_editor_imp_el_link( isset( $row['link'] ) ? $row['link'] : array() ),
					);
				}
			}
			return array(
				'social',
				array(
					'items' => $items,
					'align' => isset( $s['align'] ) ? ( 'center' === $s['align'] ? 'center' : ( 'right' === $s['align'] ? 'flex-end' : 'flex-start' ) ) : '',
				),
			);
		case 'alert':
			return array(
				'alert',
				array(
					'kind'  => in_array( $v( 'alert_type', 'info' ), array( 'info', 'success', 'warning', 'danger' ), true ) ? $v( 'alert_type', 'info' ) : 'info',
					'title' => $v( 'alert_title' ),
					'text'  => wp_strip_all_tags( $v( 'alert_description' ) ),
					'close' => 'show' === $v( 'show_dismiss', 'show' ) ? 'yes' : '',
				),
			);
		case 'google_maps':
			return array(
				'map',
				array_filter(
					array(
						'q'    => $v( 'address' ),
						'zoom' => isset( $s['zoom']['size'] ) && is_numeric( $s['zoom']['size'] ) ? (string) $s['zoom']['size'] : '',
						'h'    => $size( 'height' ),
					),
					'yalla_editor_imp_set'
				),
			);
		case 'menu-anchor':
			return array( 'anchor', array( 'anchor' => $v( 'anchor' ) ) );
	}
	return null;
}

/**
 * Whether a setting has a value (for array_filter()).
 *
 * @param mixed $v Value.
 * @return bool
 */
function yalla_editor_imp_set( $v ) {
	return '' !== $v && array() !== $v && null !== $v;
}

/**
 * An Elementor widget Yalla Editor has no match for, drawn by Elementor
 * when it runs ('' otherwise).
 *
 * @param array $el Widget element.
 * @return string
 */
function yalla_editor_imp_el_render( array $el ) {
	if ( ! did_action( 'elementor/loaded' ) || ! class_exists( '\Elementor\Plugin' ) || empty( \Elementor\Plugin::$instance->elements_manager ) ) {
		return '';
	}
	$level = ob_get_level();
	try {
		$widget = \Elementor\Plugin::$instance->elements_manager->create_element_instance( $el );
		if ( ! $widget ) {
			return '';
		}
		ob_start();
		$widget->print_element();
		$html = (string) ob_get_clean();
	} catch ( \Throwable $e ) {
		while ( ob_get_level() > $level ) {
			ob_end_clean();
		}
		return '';
	}
	return trim( $html );
}

/**
 * The texts in an Elementor element's settings, as paragraphs (for a widget
 * that can't be drawn).
 *
 * @param array $el Element.
 * @return string
 */
function yalla_editor_imp_el_text( array $el ) {
	$out  = array();
	$walk = function ( $v, $key ) use ( &$walk, &$out ) {
		if ( count( $out ) >= 50 ) {
			return;
		}
		if ( is_array( $v ) ) {
			foreach ( $v as $k => $x ) {
				$walk( $x, is_string( $k ) ? $k : $key );
			}
			return;
		}
		if ( ! is_string( $v ) || '_' === substr( (string) $key, 0, 1 ) || in_array( $key, array( 'url', 'id', 'value', 'library', 'unit', 'size' ), true ) ) {
			return;
		}
		$t = trim( wp_strip_all_tags( $v ) );
		if ( strlen( $t ) > 1 && preg_match( '/\p{L}.*\s|\p{L}{3,}/u', $t ) && ! preg_match( '/^(?:#|https?:|[a-z0-9_-]+$)/i', $t ) ) {
			$out[] = '<p>' . esc_html( $t ) . '</p>';
		}
	};
	$walk( isset( $el['settings'] ) ? $el['settings'] : array(), '' );
	foreach ( isset( $el['elements'] ) && is_array( $el['elements'] ) ? $el['elements'] : array() as $kid ) {
		if ( is_array( $kid ) ) {
			$out[] = yalla_editor_imp_el_text( $kid );
		}
	}
	return implode( '', array_filter( $out ) );
}
