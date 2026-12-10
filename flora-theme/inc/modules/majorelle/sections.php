<?php
/**
 * Majorelle sections: the section types of docs/MAJORELLE.md, drawn by
 * template-parts/majorelle/sections/<type>.php, from a page's stored list
 * (`_yf_mj_sections`) or from a builder widget ("flora-mj-<type>" in the
 * Yalla Editor and Elementor, same keys as the contract).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The section types: type => [ title, description, panel icon, Elementor icon ].
 *
 * @return array<string,array>
 */
function yf_mj_section_types() {
	return array(
		'hero'       => array( __( 'Majorelle hero', 'yalla-flora' ), __( 'Opening of a page: full photograph, split, stage or minimal.', 'yalla-flora' ), 'design', 'eicon-header' ),
		'prose'      => array( __( 'Majorelle text', 'yalla-flora' ), __( 'A long text with an optional table of contents.', 'yalla-flora' ), 'article', 'eicon-text' ),
		'split'      => array( __( 'Majorelle story', 'yalla-flora' ), __( 'Text beside a framed photograph.', 'yalla-flora' ), 'news', 'eicon-image-box' ),
		'steps'      => array( __( 'Majorelle steps', 'yalla-flora' ), __( 'Numbered steps.', 'yalla-flora' ), 'list', 'eicon-number-field' ),
		'cards'      => array( __( 'Majorelle cards', 'yalla-flora' ), __( 'Photographs with a title and a line, linked.', 'yalla-flora' ), 'grid', 'eicon-gallery-grid' ),
		'products'   => array( __( 'Majorelle products', 'yalla-flora' ), __( 'Products in a grid, a rail or an editorial layout.', 'yalla-flora' ), 'store', 'eicon-products' ),
		'categories' => array( __( 'Majorelle categories', 'yalla-flora' ), __( 'Categories as stage tiles or a rail.', 'yalla-flora' ), 'tag', 'eicon-product-categories' ),
		'occasions'  => array( __( 'Majorelle occasions', 'yalla-flora' ), __( 'A moving line of occasions with photographs.', 'yalla-flora' ), 'gift', 'eicon-slider-push' ),
		'quote'      => array( __( 'Majorelle quote', 'yalla-flora' ), __( 'A short quotation beside a photograph.', 'yalla-flora' ), 'quote', 'eicon-blockquote' ),
		'faq'        => array( __( 'Majorelle questions', 'yalla-flora' ), __( 'Questions and answers (FAQPage schema).', 'yalla-flora' ), 'question', 'eicon-accordion' ),
		'table'      => array( __( 'Majorelle table', 'yalla-flora' ), __( 'A table of prices, times or areas.', 'yalla-flora' ), 'list', 'eicon-table' ),
		'gallery'    => array( __( 'Majorelle gallery', 'yalla-flora' ), __( 'Photographs in a mosaic or a rail.', 'yalla-flora' ), 'grid', 'eicon-gallery-masonry' ),
		'features'   => array( __( 'Majorelle promises', 'yalla-flora' ), __( 'Short facts: delivery, card, freshness.', 'yalla-flora' ), 'verified', 'eicon-check-circle' ),
		'zones'      => array( __( 'Majorelle delivery areas', 'yalla-flora' ), __( 'Areas, prices and times from the delivery settings.', 'yalla-flora' ), 'truck', 'eicon-map-pin' ),
		'contact'    => array( __( 'Majorelle contact', 'yalla-flora' ), __( 'Channels, hours, map and the contact form.', 'yalla-flora' ), 'chat', 'eicon-mail' ),
		'journal'    => array( __( 'Majorelle journal', 'yalla-flora' ), __( 'The latest posts.', 'yalla-flora' ), 'news', 'eicon-posts-grid' ),
		'newsletter' => array( __( 'Majorelle letter', 'yalla-flora' ), __( 'The newsletter form.', 'yalla-flora' ), 'mail', 'eicon-email-field' ),
		'cta'        => array( __( 'Majorelle call to action', 'yalla-flora' ), __( 'A band with a title, a line and buttons.', 'yalla-flora' ), 'send', 'eicon-call-to-action' ),
		'legal'      => array( __( 'Majorelle legal text', 'yalla-flora' ), __( 'A policy with its table of contents and date.', 'yalla-flora' ), 'shield', 'eicon-document-file' ),
		// Light Stage (docs/LIGHT-STAGE.md §6): the home page's sections, usable on any page.
		'stage'      => array( __( 'Stage: hero', 'yalla-flora' ), __( 'The giant word, the bouquet on its turning floor, petals, the round slider and the glass card.', 'yalla-flora' ), 'f-bouquet', 'eicon-slider-3d' ),
		'bento'      => array( __( 'Stage: categories', 'yalla-flora' ), __( 'Every kind of gift as a lit tile with its real count and lowest price.', 'yalla-flora' ), 'grid', 'eicon-gallery-justified' ),
		'flash'      => array( __( 'Stage: flash sale', 'yalla-flora' ), __( 'The running flash sale with its countdown; hidden when none runs.', 'yalla-flora' ), 'timer', 'eicon-countdown' ),
		'ring'       => array( __( 'Stage: the ring', 'yalla-flora' ), __( 'Every product on a turning 3D ring.', 'yalla-flora' ), 'refresh', 'eicon-carousel' ),
		'ranks'      => array( __( 'Stage: best sellers', 'yalla-flora' ), __( 'The ten most sent, ranked from real orders.', 'yalla-flora' ), 'list', 'eicon-number-field' ),
		'scene'      => array( __( 'Stage: product scene', 'yalla-flora' ), __( 'One bouquet with its facts drawn around it.', 'yalla-flora' ), 'eye', 'eicon-hotspot' ),
		'spectrum'   => array( __( 'Stage: shop by colour', 'yalla-flora' ), __( 'One light per product in its real colour.', 'yalla-flora' ), 'f-flower', 'eicon-barcode' ),
		'catalogue'  => array( __( 'Stage: all products', 'yalla-flora' ), __( 'Every product with filters that work without reloading.', 'yalla-flora' ), 'store', 'eicon-products' ),
		'addons'     => array( __( 'Stage: gift add-ons', 'yalla-flora' ), __( 'Little extras on a curved shelf, with the free-gift meter.', 'yalla-flora' ), 'gift', 'eicon-cart' ),
		'panels'     => array( __( 'Stage: occasions', 'yalla-flora' ), __( 'Occasions as tilted panels with their counts.', 'yalla-flora' ), 'calendar', 'eicon-flip-box' ),
	);
}

/**
 * The background tones.
 *
 * @return array<string,string>
 */
function yf_mj_tones() {
	return array(
		'paper'     => __( 'Bone paper', 'yalla-flora' ),
		'ivory'     => __( 'Ivory', 'yalla-flora' ),
		'ink'       => __( 'Deep ink', 'yalla-flora' ),
		'majorelle' => __( 'Majorelle blue', 'yalla-flora' ),
		'blush'     => __( 'Blush', 'yalla-flora' ),
		'moss'      => __( 'Moss', 'yalla-flora' ),
	);
}

/**
 * Returns one section's HTML.
 *
 * @param array $s   Section (docs/MAJORELLE.md).
 * @param array $ctx Context: index (position on the page), edit (builder preview).
 * @return string
 */
function yf_mj_get_section( array $s, array $ctx = array() ) {
	$type = isset( $s['type'] ) ? sanitize_key( $s['type'] ) : '';
	if ( ! isset( yf_mj_section_types()[ $type ] ) ) {
		return '';
	}
	static $n = 0;
	++$n;
	$tone  = isset( $s['tone'] ) && isset( yf_mj_tones()[ $s['tone'] ] ) ? $s['tone'] : '';
	$anchor = isset( $s['id'] ) && '' !== (string) $s['id'] ? sanitize_title( (string) $s['id'] ) : '';
	$uid   = 'mj-' . $type . '-' . $n;
	$html  = trim(
		yf_get_part(
			'majorelle/sections/' . $type,
			array(
				's'     => $s,
				'uid'   => $uid,
				'tone'  => $tone,
				'index' => isset( $ctx['index'] ) ? (int) $ctx['index'] : $n,
				'ctx'   => $ctx,
			)
		)
	);
	if ( '' === $html ) {
		return '';
	}
	$classes = array( 'mj-s', 'mj-s--' . $type );
	if ( $tone ) {
		$classes[] = 'mj-tone--' . $tone;
	}
	if ( 'hero' === $type ) {
		$classes[] = 'mj-s--hero-' . sanitize_html_class( (string) ( $s['style'] ?? 'full' ) );
	}
	$label = '';
	if ( preg_match( '/<h[12][^>]*id="([^"]+)"/', $html, $m ) ) {
		$label = ' aria-labelledby="' . esc_attr( $m[1] ) . '"';
	}
	return '<section class="' . esc_attr( implode( ' ', $classes ) ) . '"' . ( $anchor ? ' id="' . esc_attr( $anchor ) . '"' : '' ) . $label . ' data-mj-type="' . esc_attr( $type ) . '">' . $html . '</section>';
}

/**
 * Echoes one section.
 *
 * @param array $s   Section.
 * @param array $ctx Context.
 */
function yf_mj_section( array $s, array $ctx = array() ) {
	echo yf_mj_get_section( $s, $ctx ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- template markup, escaped inside.
}

/**
 * Echoes a list of sections.
 *
 * @param array $list Sections.
 */
function yf_mj_sections( array $list ) {
	$i = 0;
	foreach ( $list as $s ) {
		if ( is_array( $s ) ) {
			yf_mj_section( $s, array( 'index' => $i++ ) );
		}
	}
}

/**
 * The eyebrow, heading and lead of a section.
 *
 * @param array  $s     Section.
 * @param string $uid   Id for the heading.
 * @param array  $opt   tag (h1|h2), class, lead (bool), center (bool), aside (HTML at the end).
 * @return string
 */
function yf_mj_head( array $s, $uid, array $opt = array() ) {
	$opt   = wp_parse_args(
		$opt,
		array(
			'tag'   => 'h2',
			'class' => '',
			'lead'  => true,
			'under' => false, // The lead under the title instead of beside it.
			'aside' => '',
			'size'  => 'mj-h2',
		)
	);
	$eye   = yf_mj_t( $s['eyebrow'] ?? '' );
	$title = yf_mj_t( $s['title'] ?? '' );
	$lead  = $opt['lead'] ? yf_mj_t( $s['lead'] ?? '' ) : '';
	if ( '' === $eye && '' === $title && '' === $lead && '' === $opt['aside'] ) {
		return '';
	}
	$out = '<header class="mj-head ' . esc_attr( $opt['class'] ) . '"><div class="mj-head__main">';
	if ( '' !== $eye ) {
		$out .= yf_mj_eyebrow( $eye );
	}
	if ( '' !== $title ) {
		$out .= '<' . $opt['tag'] . ' class="' . esc_attr( $opt['size'] ) . ' mj-head__title" id="' . esc_attr( $uid ) . '-t" data-mj-split>' . yf_mj_title( $title ) . '</' . $opt['tag'] . '>';
	}
	if ( $opt['under'] && '' !== $lead ) {
		$out .= '<p class="mj-lead mj-head__under">' . esc_html( $lead ) . '</p>';
		$lead  = '';
	}
	$out .= '</div>';
	if ( '' !== $lead || '' !== $opt['aside'] ) {
		$out .= '<div class="mj-head__aside">' . ( '' !== $lead ? '<p class="mj-lead">' . esc_html( $lead ) . '</p>' : '' ) . $opt['aside'] . '</div>';
	}
	return $out . '</header>';
}

/**
 * An eyebrow: "No. 03 — Occasions" becomes a number and a label.
 *
 * @param string $text Text.
 * @return string
 */
function yf_mj_eyebrow( $text ) {
	$text = (string) $text;
	if ( preg_match( '/^(.*?\d+)\s*[—–-]\s*(.+)$/u', $text, $m ) ) {
		return '<p class="mj-eyebrow"><span class="mj-eyebrow__no">' . esc_html( trim( $m[1] ) ) . '</span><span class="mj-eyebrow__rule" aria-hidden="true"></span><span>' . esc_html( trim( $m[2] ) ) . '</span></p>';
	}
	return '<p class="mj-eyebrow"><span>' . esc_html( $text ) . '</span></p>';
}

/**
 * Collects the questions of the page's FAQ sections early, so the SEO
 * module prints them as FAQPage schema in the head.
 */
function yf_mj_collect_faq() {
	if ( ! yf_mj_active() || ! is_singular( 'page' ) || ! function_exists( 'yf_sections_faq_add' ) ) {
		return;
	}
	foreach ( yf_mj_page_sections( (int) get_queried_object_id() ) as $s ) {
		if ( 'faq' !== ( $s['type'] ?? '' ) || empty( $s['items'] ) || ! is_array( $s['items'] ) ) {
			continue;
		}
		$items = array();
		foreach ( $s['items'] as $it ) {
			$items[] = array(
				'q' => yf_mj_t( $it['q'] ?? '' ),
				'a' => wp_strip_all_tags( yf_mj_rich( $it['a'] ?? '' ) ),
			);
		}
		yf_sections_faq_add( $items );
	}
}
add_action( 'wp', 'yf_mj_collect_faq' );

/* ── Builder widgets ─────────────────────────────────────────────── */

/**
 * Controls of the builders' widgets, by type (same keys as the contract).
 *
 * @param string $type Type.
 * @return array
 */
function yf_mj_section_controls( $type ) {
	$t    = function ( $label, $type = 'text', $default = '' ) {
		return array(
			'type'    => $type,
			'label'   => $label,
			'default' => $default,
			'i18n'    => true,
		);
	};
	$c    = function ( $type, $label, $default = null, array $extra = array() ) {
		return array_merge(
			array(
				'type'    => $type,
				'label'   => $label,
				'default' => $default,
			),
			$extra
		);
	};
	$head = array(
		'eyebrow' => $t( __( 'Eyebrow', 'yalla-flora' ) ),
		'title'   => array_merge( $t( __( 'Heading', 'yalla-flora' ) ), array( 'help' => __( 'Put one word in {braces} for italics.', 'yalla-flora' ) ) ),
		'lead'    => $t( __( 'Intro', 'yalla-flora' ), 'textarea' ),
	);
	$cta  = $c(
		'repeater',
		__( 'Buttons', 'yalla-flora' ),
		array(),
		array(
			'fields'      => array(
				'label' => $t( __( 'Label', 'yalla-flora' ) ),
				'link'  => $c( 'url', __( 'Link', 'yalla-flora' ), array() ),
			),
			'title_field' => 'label',
		)
	);
	$out  = array();
	switch ( $type ) {
		case 'hero':
			$out = $head + array(
				'style'  => $c(
					'select',
					__( 'Layout', 'yalla-flora' ),
					'full',
					array(
						'options' => array(
							'full'    => __( 'Full photograph', 'yalla-flora' ),
							'split'   => __( 'Split', 'yalla-flora' ),
							'stage'   => __( 'Stage', 'yalla-flora' ),
							'minimal' => __( 'Minimal', 'yalla-flora' ),
						),
					)
				),
				'image'  => $c( 'image', __( 'Photograph', 'yalla-flora' ), array() ),
				'images' => $c( 'gallery', __( 'Slideshow photographs', 'yalla-flora' ), array() ),
				'cta'    => $cta,
			);
			break;
		case 'prose':
		case 'legal':
			$out = array(
				'eyebrow' => $t( __( 'Eyebrow', 'yalla-flora' ) ),
				'title'   => $t( __( 'Heading', 'yalla-flora' ) ),
				'body'    => $t( __( 'Text', 'yalla-flora' ), 'richtext' ),
				'toc'     => $c( 'toggle', __( 'Table of contents', 'yalla-flora' ), 'legal' === $type ),
			);
			if ( 'legal' === $type ) {
				$out['updated'] = $c( 'text', __( 'Last updated (YYYY-MM-DD)', 'yalla-flora' ), '' );
			}
			break;
		case 'split':
			$out = array(
				'eyebrow' => $head['eyebrow'],
				'title'   => $head['title'],
				'body'    => $t( __( 'Text', 'yalla-flora' ), 'richtext' ),
				'image'   => $c( 'image', __( 'Photograph', 'yalla-flora' ), array() ),
				'flip'    => $c( 'toggle', __( 'Photograph on the other side', 'yalla-flora' ), false ),
				'cta'     => $cta,
			);
			break;
		case 'steps':
		case 'features':
			$out = $head;
			if ( 'steps' === $type ) {
				$out['layout'] = $c(
					'select',
					__( 'Layout', 'yalla-flora' ),
					'ledger',
					array(
						'options' => array(
							'ledger'  => __( 'Ledger', 'yalla-flora' ),
							'sticky'  => __( 'Sticky narrative', 'yalla-flora' ),
							'columns' => __( 'Columns', 'yalla-flora' ),
						),
					)
				);
			}
			$out = $out + array(
				'items' => $c(
					'repeater',
					__( 'Items', 'yalla-flora' ),
					array(),
					array(
						'fields'      => array(
							'title' => $t( __( 'Title', 'yalla-flora' ) ),
							'body'  => $t( __( 'Text', 'yalla-flora' ), 'textarea' ),
							'icon'  => $c( 'text', __( 'Icon (Material Symbols name)', 'yalla-flora' ), '' ),
						),
						'title_field' => 'title',
					)
				),
			);
			break;
		case 'cards':
		case 'occasions':
			$fields = array(
				'title' => $t( __( 'Title', 'yalla-flora' ) ),
				'image' => $c( 'image', __( 'Photograph', 'yalla-flora' ), array() ),
				'link'  => $c( 'url', __( 'Link', 'yalla-flora' ), array() ),
			);
			if ( 'cards' === $type ) {
				$fields = array( 'title' => $fields['title'], 'body' => $t( __( 'Text', 'yalla-flora' ), 'textarea' ) ) + $fields;
			}
			$out = $head + array(
				'items' => $c(
					'repeater',
					__( 'Items', 'yalla-flora' ),
					array(),
					array(
						'fields'      => $fields,
						'title_field' => 'title',
					)
				),
			);
			if ( 'cards' === $type ) {
				$out['columns'] = $c( 'number', __( 'Columns', 'yalla-flora' ), 3, array( 'min' => 2, 'max' => 4 ) );
			}
			if ( 'occasions' === $type ) {
				$out['layout'] = $c(
					'select',
					__( 'Layout', 'yalla-flora' ),
					'marquee',
					array(
						'options' => array(
							'marquee' => __( 'Moving line', 'yalla-flora' ),
							'list'    => __( 'List (photo follows the pointer)', 'yalla-flora' ),
							'tiles'   => __( 'Arched tiles', 'yalla-flora' ),
						),
					)
				);
			}
			break;
		case 'products':
			$out = $head + array(
				'source'     => $c(
					'select',
					__( 'Products', 'yalla-flora' ),
					'best',
					array(
						'options' => array(
							'best' => __( 'Best sellers', 'yalla-flora' ),
							'new'  => __( 'Newest', 'yalla-flora' ),
							'sale' => __( 'On sale', 'yalla-flora' ),
							'cat'  => __( 'A category', 'yalla-flora' ),
						),
					)
				),
				'source_cat' => $c( 'category', __( 'Category', 'yalla-flora' ), '', array( 'show_if' => array( 'source' => 'cat' ) ) ),
				'limit'      => $c( 'number', __( 'How many', 'yalla-flora' ), 8, array( 'min' => 2, 'max' => 24 ) ),
				'layout'     => $c(
					'select',
					__( 'Layout', 'yalla-flora' ),
					'grid',
					array(
						'options' => array(
							'grid'      => __( 'Grid', 'yalla-flora' ),
							'carousel'  => __( 'Rail', 'yalla-flora' ),
							'editorial' => __( 'Editorial', 'yalla-flora' ),
							'index'     => __( 'Index list (photo follows the pointer)', 'yalla-flora' ),
						),
					)
				),
			);
			break;
		case 'categories':
			$out = $head + array(
				'slugs'  => $c( 'text', __( 'Category slugs, separated by commas', 'yalla-flora' ), '' ),
				'layout' => $c(
					'select',
					__( 'Layout', 'yalla-flora' ),
					'tiles',
					array(
						'options' => array(
							'tiles' => __( 'Arched tiles', 'yalla-flora' ),
							'rail'  => __( 'Rail', 'yalla-flora' ),
							'list'  => __( 'List (photo follows the pointer)', 'yalla-flora' ),
						),
					)
				),
			);
			break;
		case 'quote':
			$out = array(
				'text'  => $t( __( 'Quotation', 'yalla-flora' ), 'textarea' ),
				'by'    => $t( __( 'By', 'yalla-flora' ) ),
				'image' => $c( 'image', __( 'Photograph', 'yalla-flora' ), array() ),
			);
			break;
		case 'faq':
			$out = $head + array(
				'items' => $c(
					'repeater',
					__( 'Questions', 'yalla-flora' ),
					array(),
					array(
						'fields'      => array(
							'q' => $t( __( 'Question', 'yalla-flora' ) ),
							'a' => $t( __( 'Answer', 'yalla-flora' ), 'richtext' ),
						),
						'title_field' => 'q',
					)
				),
			);
			break;
		case 'table':
			$out = $head + array(
				'csv'  => $c( 'textarea', __( 'Rows (one per line, cells separated by |; the first line is the header)', 'yalla-flora' ), '', array( 'i18n' => true ) ),
				'note' => $t( __( 'Note under the table', 'yalla-flora' ), 'textarea' ),
			);
			break;
		case 'gallery':
			$out = array(
				'eyebrow' => $head['eyebrow'],
				'title'   => $head['title'],
				'images'  => $c( 'gallery', __( 'Photographs', 'yalla-flora' ), array() ),
				'layout'  => $c(
					'select',
					__( 'Layout', 'yalla-flora' ),
					'mosaic',
					array(
						'options' => array(
							'mosaic' => __( 'Mosaic', 'yalla-flora' ),
							'rail'   => __( 'Rail', 'yalla-flora' ),
						),
					)
				),
			);
			break;
		case 'journal':
			$out = $head + array( 'limit' => $c( 'number', __( 'How many', 'yalla-flora' ), 3, array( 'min' => 1, 'max' => 12 ) ) );
			break;
		case 'cta':
			$out = array(
				'eyebrow' => $head['eyebrow'],
				'title'   => $head['title'],
				'body'    => $t( __( 'Text', 'yalla-flora' ), 'textarea' ),
				'image'   => $c( 'image', __( 'Photograph', 'yalla-flora' ), array() ),
				'cta'     => $cta,
			);
			break;
		default: // zones, contact, newsletter.
			$out = $head;
	}
	$out['tone'] = $c(
		'select',
		__( 'Background', 'yalla-flora' ),
		'',
		array(
			'options' => array( '' => __( 'Default', 'yalla-flora' ) ) + yf_mj_tones(),
			'tab'     => 'style',
		)
	);
	$out['id']   = $c( 'text', __( 'Anchor (for links to #anchor)', 'yalla-flora' ), '', array( 'tab' => 'style' ) );
	return $out;
}

/**
 * A builder's normalised settings in the contract's shape.
 *
 * @param string $type Type.
 * @param array  $s    Settings.
 * @return array
 */
function yf_mj_from_builder( $type, array $s ) {
	$s['type'] = $type;
	if ( isset( yf_mj_home_defs()[ $type ] ) && function_exists( 'yf_mj_home_section' ) ) {
		// Empty texts take the theme's words (with the live numbers).
		foreach ( yf_mj_home_section( $type ) as $k => $v ) {
			if ( ! isset( $s[ $k ] ) || '' === trim( (string) yf_mj_t( $s[ $k ] ) ) ) {
				$s[ $k ] = $v;
			}
		}
	}
	if ( 'products' === $type && 'cat' === ( $s['source'] ?? '' ) ) {
		$s['source'] = array( 'cat' => (string) ( $s['source_cat'] ?? '' ) );
	}
	if ( 'categories' === $type && is_string( $s['slugs'] ?? null ) ) {
		$s['slugs'] = array_filter( array_map( 'trim', explode( ',', $s['slugs'] ) ) );
	}
	if ( 'table' === $type && ! empty( $s['csv'] ) ) {
		$lines     = array_values( array_filter( array_map( 'trim', preg_split( '/\R/', (string) $s['csv'] ) ) ) );
		$s['head'] = $lines ? array_map( 'trim', explode( '|', array_shift( $lines ) ) ) : array();
		$s['rows'] = array();
		foreach ( $lines as $l ) {
			$s['rows'][] = array_map( 'trim', explode( '|', $l ) );
		}
	}
	return $s;
}

/**
 * Registers the section types as builder widgets (flora-mj-<type>).
 */
function yf_mj_register_sections() {
	foreach ( yf_mj_section_types() as $type => $d ) {
		yf_register_section(
			'mj-' . $type,
			array(
				'title'    => $d[0],
				'desc'     => $d[1],
				'icon'     => $d[2],
				'eicon'    => $d[3],
				'keywords' => array( 'majorelle', $type ),
				'common'   => false,
				'home'     => false,
				'controls' => yf_mj_section_controls( $type ),
				'render'   => function ( $args ) use ( $type ) {
					yf_mj_section_styles();
					$s = yf_mj_from_builder( $type, (array) $args['s'] );
					return yf_mj_get_section( $s, array( 'edit' => ! empty( $args['ctx']['edit'] ) ) );
				},
			)
		);
	}
}
add_action( 'yf_sections_register', 'yf_mj_register_sections', 20 );
