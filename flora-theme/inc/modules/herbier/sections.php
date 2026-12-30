<?php
/**
 * Herbier's renderers of the content sections (docs/MAJORELLE.md, "Section
 * types"): one template part per type in template-parts/herbier/sections/.
 *
 * A page's sections come from, in order: the page's own builder content
 * (Yalla Editor, Elementor, blocks: drawn as they are), the page meta
 * _yf_mj_sections (set by the Majorelle and Herbier demos, shared by both
 * templates), or the demo page file the page was made from
 * (demo/majorelle/pages/<key>.php). Parts live in template-parts/herbier/folio/
 * (not sections/, so the theme's own section parts are never replaced).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Section types Herbier draws.
 *
 * @return string[]
 */
function yf_hb_section_types() {
	return array( 'bloomhero', 'colourbloom', 'corridor', 'sunsale', 'app', 'catalogue', 'hero', 'prose', 'split', 'steps', 'cards', 'products', 'categories', 'occasions', 'quote', 'faq', 'table', 'gallery', 'features', 'zones', 'contact', 'journal', 'newsletter', 'cta', 'legal', 'spectrum' );
}

/**
 * The Greenhouse home (docs/GREENHOUSE.md §6): the BLOOM hero, the Colour
 * Bloom with its families, the corridor, the sun sale (only while a sale
 * runs), the app (only once the shop has one to show, unless Flora Admin › App
 * takes it off) and the Index.
 *
 * @return array[] Sections.
 */
function yf_hb_greenhouse_home() {
	$types = array( 'bloomhero', 'colourbloom', 'corridor', 'sunsale', 'app', 'catalogue' );
	$home  = array();
	foreach ( yf_on( 'app.home' ) ? $types : array_diff( $types, array( 'app' ) ) as $type ) {
		$home[] = array( 'type' => $type );
	}
	return $home;
}

/**
 * A demo content file (demo/majorelle/pages/<key>.php or posts/<slug>.php).
 *
 * @param string $kind pages | posts.
 * @param string $key  Key.
 * @return array
 */
function yf_hb_content_file( $kind, $key ) {
	static $cache = array();
	$kind = 'posts' === $kind ? 'posts' : 'pages';
	$key  = preg_replace( '/[^a-z0-9-]/', '', strtolower( (string) $key ) );
	$k    = $kind . '/' . $key;
	if ( isset( $cache[ $k ] ) ) {
		return $cache[ $k ];
	}
	$file        = YF_DIR . 'demo/majorelle/' . $k . '.php';
	$cache[ $k ] = ( '' !== $key && is_readable( $file ) ) ? (array) include $file : array();
	return $cache[ $k ];
}

/**
 * The content key of a page (the demo's page:<key>).
 *
 * @param int $id Page.
 * @return string
 */
function yf_hb_page_key( $id ) {
	$demo = (string) get_post_meta( (int) $id, '_yf_demo', true );
	if ( 0 === strpos( $demo, 'page:' ) ) {
		return substr( $demo, 5 );
	}
	return (string) get_post_meta( (int) $id, '_yf_page_key', true );
}

/**
 * The sections of a page.
 *
 * @param int $id Page.
 * @return array[]
 */
function yf_hb_page_sections( $id ) {
	foreach ( array( '_yf_mj_sections', '_yf_sections' ) as $mk ) {
		$meta = get_post_meta( (int) $id, $mk, true );
		if ( is_array( $meta ) && $meta ) {
			return array_values( array_filter( $meta, 'is_array' ) );
		}
	}
	$key = yf_hb_page_key( $id );
	if ( '' === $key ) {
		return array();
	}
	$c = yf_hb_content_file( 'pages', $key );
	return isset( $c['sections'] ) && is_array( $c['sections'] ) ? $c['sections'] : array();
}

/**
 * Does this page draw its own builder layout?
 *
 * @param int $id Page.
 * @return bool
 */
function yf_hb_page_has_builder( $id ) {
	if ( function_exists( 'yf_layout_has_builder' ) && yf_layout_has_builder( $id ) ) {
		return true;
	}
	$content = (string) get_post_field( 'post_content', $id );
	// Content made by the demo for Atelier (shortcodes of its sections) is not a layout of the shop's own.
	return '' !== trim( $content ) && ! yf_hb_page_sections( $id ) ? true : false;
}

/**
 * Removes the "No. 01 — " a content eyebrow may start with: Herbier
 * numbers its sections itself.
 *
 * @param string $eyebrow Eyebrow.
 * @return string
 */
function yf_hb_clean_eyebrow( $eyebrow ) {
	return trim( (string) preg_replace( '/^\s*(?:No\.?|N°|Nº|رقم)\s*\d+\s*[—–-]\s*/u', '', (string) $eyebrow ) );
}

/**
 * Herbier's tone for a content tone.
 *
 * @param string $tone paper | ivory | ink | majorelle | blush | moss.
 * @return string plain | field | ink
 */
function yf_hb_tone( $tone ) {
	switch ( (string) $tone ) {
		case 'ink':
		case 'majorelle':
			return 'ink';
		case 'blush':
		case 'moss':
			return 'field';
	}
	return 'plain';
}

/**
 * Draws a list of sections.
 *
 * @param array[] $sections Sections.
 * @param array   $ctx      page (id), first (bool: the first section is the page's head).
 */
function yf_hb_render_sections( array $sections, array $ctx = array() ) {
	yf_hb_section_no( 0 );
	$i = 0;
	foreach ( $sections as $s ) {
		if ( ! is_array( $s ) || empty( $s['type'] ) ) {
			continue;
		}
		$ctx['index'] = $i;
		echo yf_hb_section( (string) $s['type'], $s, $ctx ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in the parts.
		++$i;
	}
}

/**
 * One section's HTML.
 *
 * @param string $type Type.
 * @param array  $s    Section.
 * @param array  $ctx  Context.
 * @return string
 */
function yf_hb_section( $type, array $s, array $ctx = array() ) {
	$type = sanitize_key( $type );
	if ( ! in_array( $type, yf_hb_section_types(), true ) ) {
		return '';
	}
	if ( 'app' === $type ) {
		// The registry's section, drawn by template-parts/herbier/sections/app.php: the same on the home, on /app and in the editors.
		$shared = wp_style_is( 'yf-sections', 'enqueued' );
		$html   = function_exists( 'yf_get_section' ) ? yf_get_section( 'app', array_intersect_key( $s, array_flip( array( 'title', 'lead' ) ) ), array( 'builder' => 'herbier' ) ) : '';
		if ( ! $shared ) {
			wp_dequeue_style( 'yf-sections' ); // Herbier's own files draw it whole.
		}
		return $html;
	}
	$inner = yf_hb_get_part(
		'folio/' . $type,
		array(
			's'   => $s,
			'ctx' => $ctx,
		)
	);
	if ( '' === trim( $inner ) ) {
		return '';
	}
	$id    = ! empty( $s['id'] ) ? sanitize_html_class( (string) $s['id'] ) : '';
	$tone  = yf_hb_tone( isset( $s['tone'] ) ? $s['tone'] : '' );
	$style = isset( $s['style'] ) ? sanitize_html_class( (string) $s['style'] ) : '';
	$cls   = 'hb-section hb-sec-' . $type . ' hb-tone-' . $tone . ( '' !== $style ? ' hb-sec-' . $type . '--' . $style : '' );
	if ( ! empty( $s['layout'] ) ) {
		$cls .= ' hb-sec-' . $type . '--' . sanitize_html_class( (string) $s['layout'] );
	}
	return '<section class="' . esc_attr( $cls ) . '"' . ( '' !== $id ? ' id="' . esc_attr( $id ) . '"' : '' ) . ' data-hb-section="' . esc_attr( $type ) . '">' . $inner . '</section>';
}

/**
 * The head of a section: § number, eyebrow, title, lead.
 *
 * @param array $s    Section.
 * @param array $opt  tag (h2), class, extra (safe HTML), center (bool).
 * @return string Safe HTML.
 */
function yf_hb_sec_head( array $s, array $opt = array() ) {
	$o       = wp_parse_args(
		$opt,
		array(
			'tag'   => 'h2',
			'class' => '',
			'extra' => '',
			'lead'  => true,
		)
	);
	$title   = isset( $s['title'] ) ? yf_hb_t( $s['title'] ) : '';
	$eyebrow = yf_hb_clean_eyebrow( isset( $s['eyebrow'] ) ? yf_hb_t( $s['eyebrow'] ) : '' );
	$lead    = $o['lead'] && isset( $s['lead'] ) ? yf_hb_t( $s['lead'] ) : '';
	if ( '' === $title && '' === $eyebrow && '' === $lead ) {
		return '';
	}
	$no   = yf_hb_section_no();
	$tag  = in_array( $o['tag'], array( 'h1', 'h2', 'h3' ), true ) ? $o['tag'] : 'h2';
	$html = '<header class="hb-sec-head ' . esc_attr( $o['class'] ) . '">';
	$html .= '<p class="hb-label"><span class="hb-mono">' . esc_html( $no ) . '</span>' . ( '' !== $eyebrow ? ' · <span class="hb-label__t">' . esc_html( $eyebrow ) . '</span>' : '' ) . '</p>';
	if ( '' !== $title ) {
		$html .= '<' . $tag . ' class="hb-h2">' . yf_hb_title( $title ) . '</' . $tag . '>';
	}
	if ( '' !== $lead ) {
		$html .= '<p class="hb-lead">' . esc_html( $lead ) . '</p>';
	}
	$html .= $o['extra'] . '</header>';
	return $html;
}

/**
 * Call-to-action links (the first is the solid button).
 *
 * @param mixed $cta List of { label, link } (or one).
 * @param string $class Extra class.
 * @return string Safe HTML.
 */
function yf_hb_ctas( $cta, $class = '' ) {
	if ( ! is_array( $cta ) || ! $cta ) {
		return '';
	}
	if ( isset( $cta['label'] ) ) {
		$cta = array( $cta );
	}
	$html = '';
	$i    = 0;
	foreach ( $cta as $c ) {
		if ( ! is_array( $c ) ) {
			continue;
		}
		$url   = yf_hb_link( isset( $c['link'] ) ? (string) $c['link'] : '' );
		$label = yf_hb_t( isset( $c['label'] ) ? $c['label'] : '' );
		if ( '' === $url || '' === $label ) {
			continue;
		}
		$ext   = 0 === strpos( (string) ( $c['link'] ?? '' ), 'url:' ) || 'wa' === ( $c['link'] ?? '' );
		$html .= '<a class="' . ( 0 === $i ? 'hb-btn' : 'hb-btn hb-btn--line' ) . '" href="' . esc_url( $url ) . '"' . ( $ext ? ' target="_blank" rel="noopener"' : '' ) . '><span>' . esc_html( $label ) . '</span><span class="hb-btn__arrow" aria-hidden="true">' . yf_hb_icon( 'arrow_forward', 18 ) . '</span></a>';
		++$i;
	}
	return '' === $html ? '' : '<div class="hb-ctas ' . esc_attr( $class ) . '">' . $html . '</div>';
}

/**
 * Adds ids to the h2/h3 of long HTML and returns the table of contents.
 *
 * @param string $html Safe HTML.
 * @return array{html:string,toc:array} toc: [ [id, text, level], … ].
 */
function yf_hb_toc( $html ) {
	$toc  = array();
	$used = array();
	$html = (string) preg_replace_callback(
		'/<(h2|h3)([^>]*)>(.*?)<\/\1>/is',
		function ( $m ) use ( &$toc, &$used ) {
			$text = trim( wp_strip_all_tags( $m[3] ) );
			if ( preg_match( '/id="([^"]+)"/', $m[2], $idm ) ) {
				$id = $idm[1];
			} else {
				$id = sanitize_title( $text );
				if ( '' === $id || preg_match( '/^%/', $id ) ) {
					$id = 'part';
				}
				$base = $id;
				$n    = 2;
				while ( isset( $used[ $id ] ) ) {
					$id = $base . '-' . $n++;
				}
				$m[2] .= ' id="' . esc_attr( $id ) . '"';
			}
			$used[ $id ] = true;
			$toc[]       = array( $id, $text, 'h2' === strtolower( $m[1] ) ? 2 : 3 );
			return '<' . $m[1] . $m[2] . '>' . $m[3] . '</' . $m[1] . '>';
		},
		$html
	);
	return array(
		'html' => $html,
		'toc'  => $toc,
	);
}

/**
 * The delivery areas of the shop for the zones section: city › areas with
 * the price, the free-delivery threshold and same-day, all read from
 * Flora Admin › Delivery.
 *
 * @return array[] [ [ city, areas: [ [name, price, same_day, free_over, lead] ] ] ]
 */
function yf_hb_zone_table() {
	$zones = function_exists( 'yf_delivery_zones' ) ? yf_delivery_zones() : array();
	$out   = array();
	$name  = function ( $n ) {
		return function_exists( 'yf_sections_zone_name' ) ? yf_sections_zone_name( $n ) : ( isset( $n['name'] ) ? yf_pick( $n['name'] ) : '' );
	};
	$kids  = function ( $n ) {
		return function_exists( 'yf_sections_zone_children' ) ? yf_sections_zone_children( $n ) : ( isset( $n['children'] ) ? (array) $n['children'] : array() );
	};
	foreach ( (array) $zones as $country ) {
		if ( ! is_array( $country ) || ( isset( $country['enabled'] ) && ! $country['enabled'] ) ) {
			continue;
		}
		foreach ( $kids( $country ) as $city ) {
			if ( ! is_array( $city ) || ( isset( $city['enabled'] ) && ! $city['enabled'] ) ) {
				continue;
			}
			$row = array(
				'city'  => $name( $city ),
				'areas' => array(),
			);
			$areas = $kids( $city );
			if ( ! $areas ) {
				$areas = array( $city );
			}
			foreach ( $areas as $a ) {
				if ( ! is_array( $a ) || ( isset( $a['enabled'] ) && ! $a['enabled'] ) ) {
					continue;
				}
				$inh            = function ( $k ) use ( $a, $city, $country ) {
					foreach ( array( $a, $city, $country ) as $n ) {
						if ( isset( $n[ $k ] ) && '' !== $n[ $k ] && null !== $n[ $k ] ) {
							return $n[ $k ];
						}
					}
					return null;
				};
				$row['areas'][] = array(
					'name'      => $name( $a ),
					'price'     => is_numeric( $inh( 'price' ) ) ? (float) $inh( 'price' ) : null,
					'same_day'  => (bool) $inh( 'same_day' ),
					'free_over' => is_numeric( $inh( 'free_over' ) ) ? (float) $inh( 'free_over' ) : 0,
					'lead'      => is_numeric( $inh( 'lead_minutes' ) ) ? (int) $inh( 'lead_minutes' ) : 0,
				);
			}
			if ( $row['areas'] ) {
				$out[] = $row;
			}
		}
	}
	return $out;
}

/* ------------------------------------------------------------ contact form */

/**
 * Sends the contact form to the shop's email (admin-post, nonce,
 * honeypot and a per-address limit of five messages an hour).
 */
function yf_hb_contact_submit() {
	$back = wp_get_referer() ? wp_get_referer() : home_url( '/' );
	if ( ! isset( $_POST['_hbnonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['_hbnonce'] ) ), 'yf_hb_contact' ) ) {
		wp_safe_redirect( add_query_arg( 'hb_sent', 'expired', $back ) . '#hb-contact' );
		exit;
	}
	if ( ! empty( $_POST['hb_website'] ) ) { // Honeypot: people never fill it.
		wp_safe_redirect( add_query_arg( 'hb_sent', '1', $back ) . '#hb-contact' );
		exit;
	}
	$ip   = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	$key  = 'yf_hb_ct_' . md5( $ip );
	$hits = (int) get_transient( $key );
	if ( $hits >= 5 ) {
		wp_safe_redirect( add_query_arg( 'hb_sent', 'limit', $back ) . '#hb-contact' );
		exit;
	}
	$name    = isset( $_POST['hb_name'] ) ? sanitize_text_field( wp_unslash( $_POST['hb_name'] ) ) : '';
	$contact = isset( $_POST['hb_contact'] ) ? sanitize_text_field( wp_unslash( $_POST['hb_contact'] ) ) : '';
	$topic   = isset( $_POST['hb_topic'] ) ? sanitize_text_field( wp_unslash( $_POST['hb_topic'] ) ) : '';
	$msg     = isset( $_POST['hb_message'] ) ? sanitize_textarea_field( wp_unslash( $_POST['hb_message'] ) ) : '';
	if ( '' === $name || '' === $contact || '' === $msg ) {
		wp_safe_redirect( add_query_arg( 'hb_sent', 'missing', $back ) . '#hb-contact' );
		exit;
	}
	set_transient( $key, $hits + 1, HOUR_IN_SECONDS );
	$to      = sanitize_email( (string) yf_opt( 'store.email', get_option( 'admin_email' ) ) );
	$subject = sprintf( '[%s] %s', get_bloginfo( 'name' ), '' !== $topic ? $topic : __( 'A message from the contact page', 'yalla-flora' ) );
	$body    = sprintf( "%s: %s\n%s: %s\n%s: %s\n\n%s", __( 'Name', 'yalla-flora' ), $name, __( 'Phone or email', 'yalla-flora' ), $contact, __( 'Topic', 'yalla-flora' ), $topic, $msg );
	$headers = array();
	if ( is_email( $contact ) ) {
		$headers[] = 'Reply-To: ' . $name . ' <' . $contact . '>';
	}
	$ok = $to ? wp_mail( $to, $subject, $body, $headers ) : false;
	wp_safe_redirect( add_query_arg( 'hb_sent', $ok ? '1' : 'fail', $back ) . '#hb-contact' );
	exit;
}
add_action( 'admin_post_nopriv_yf_hb_contact', 'yf_hb_contact_submit' );
add_action( 'admin_post_yf_hb_contact', 'yf_hb_contact_submit' );

/**
 * The sections that follow a journal entry's text (from the post meta, or
 * the demo post file it was made from).
 *
 * @param int $id Post.
 * @return array[]
 */
function yf_hb_post_sections( $id ) {
	foreach ( array( '_yf_mj_sections', '_yf_sections' ) as $mk ) {
		$meta = get_post_meta( (int) $id, $mk, true );
		if ( is_array( $meta ) && $meta ) {
			return array_values( array_filter( $meta, 'is_array' ) );
		}
	}
	$demo = (string) get_post_meta( (int) $id, '_yf_demo', true );
	$slug = 0 === strpos( $demo, 'post:' ) ? substr( $demo, 5 ) : (string) get_post_field( 'post_name', (int) $id );
	$c    = yf_hb_content_file( 'posts', $slug );
	return isset( $c['sections'] ) && is_array( $c['sections'] ) ? $c['sections'] : array();
}
