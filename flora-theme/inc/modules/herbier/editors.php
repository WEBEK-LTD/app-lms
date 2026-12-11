<?php
/**
 * Herbier's sections in the builders: every section type of the content
 * contract (and Herbier's colour strip) is registered with the theme's
 * section registry as "hb-<type>", so it is a Yalla Editor widget
 * (flora-hb-<type>) and an Elementor widget (category "Flower shop") with
 * the same controls. The controls keep the contract's keys, so a section
 * typed in a builder and a section imported from a content file draw the
 * same way.
 *
 * Outside the Herbier template a Herbier widget still draws: its markup is
 * wrapped in a scope that carries Herbier's tokens, and its stylesheets are
 * loaded with it.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The section types offered to the builders: type => [ title, description, icon, Elementor icon ].
 *
 * @return array
 */
function yf_hb_editor_types() {
	return array(
		'bloomhero'   => array( __( 'Greenhouse BLOOM hero', 'yalla-flora' ), __( 'The giant word, glass petals that open as the page scrolls, the bouquet cut-out and the stem slider of featured products.', 'yalla-flora' ), 'design', 'eicon-slider-push' ),
		'colourbloom' => array( __( 'Greenhouse Colour Bloom', 'yalla-flora' ), __( 'Every product as one petal, coloured from its photo; turn it, read the product under the lens; the colour families with their counts.', 'yalla-flora' ), 'palette', 'eicon-flip-box' ),
		'corridor'    => array( __( 'Greenhouse corridor', 'yalla-flora' ), __( 'The collections as glass panes down a corridor you walk with the scroll, ending at the same-day door.', 'yalla-flora' ), 'grid', 'eicon-gallery-justified' ),
		'sunsale'     => array( __( 'Greenhouse sun sale', 'yalla-flora' ), __( 'The live sale from Marketing: a sun travels its arc until it ends, with the countdown and the sale’s products. Hidden when no sale runs.', 'yalla-flora' ), 'gift', 'eicon-countdown' ),
		'catalogue'   => array( __( 'Greenhouse Index', 'yalla-flora' ), __( 'Every product by name in one list, with filters and counts; the cut-out floats beside the pointer; add in place.', 'yalla-flora' ), 'list', 'eicon-bullet-list' ),
		'hero'       => array( __( 'Herbier opening', 'yalla-flora' ), __( 'The first screen: specimen index with figures, clock and colour strip, a figure between rulers, a tall figure or the title alone.', 'yalla-flora' ), 'design', 'eicon-header' ),
		'prose'      => array( __( 'Herbier text', 'yalla-flora' ), __( 'A long text beside its heading, with an optional table of contents.', 'yalla-flora' ), 'article', 'eicon-text' ),
		'split'      => array( __( 'Herbier figure and text', 'yalla-flora' ), __( 'A photograph between rulers beside a text.', 'yalla-flora' ), 'news', 'eicon-image-box' ),
		'steps'      => array( __( 'Herbier steps', 'yalla-flora' ), __( 'Numbered steps on one measured rule.', 'yalla-flora' ), 'list', 'eicon-number-field' ),
		'cards'      => array( __( 'Herbier entries', 'yalla-flora' ), __( 'Numbered catalogue entries with a photograph, linked.', 'yalla-flora' ), 'grid', 'eicon-gallery-grid' ),
		'products'   => array( __( 'Herbier specimens', 'yalla-flora' ), __( 'Products as specimen plates: grid, pinned rail or editorial.', 'yalla-flora' ), 'store', 'eicon-products' ),
		'categories' => array( __( 'Herbier families', 'yalla-flora' ), __( 'Categories as a numbered index with their count, or a rail.', 'yalla-flora' ), 'tag', 'eicon-product-categories' ),
		'occasions'  => array( __( 'Herbier occasions', 'yalla-flora' ), __( 'Occasions set large; the photograph appears beside the word.', 'yalla-flora' ), 'gift', 'eicon-bullet-list' ),
		'quote'      => array( __( 'Herbier quotation', 'yalla-flora' ), __( 'A quotation set large, with a figure.', 'yalla-flora' ), 'quote', 'eicon-blockquote' ),
		'faq'        => array( __( 'Herbier questions', 'yalla-flora' ), __( 'Numbered questions and answers (FAQPage schema).', 'yalla-flora' ), 'question', 'eicon-accordion' ),
		'table'      => array( __( 'Herbier table', 'yalla-flora' ), __( 'A table of prices, times or areas.', 'yalla-flora' ), 'list', 'eicon-table' ),
		'gallery'    => array( __( 'Herbier figures', 'yalla-flora' ), __( 'Numbered figures in a mosaic or a rail.', 'yalla-flora' ), 'grid', 'eicon-gallery-masonry' ),
		'features'   => array( __( 'Herbier specification', 'yalla-flora' ), __( 'Short facts as the cells of a specification sheet.', 'yalla-flora' ), 'verified', 'eicon-check-circle' ),
		'zones'      => array( __( 'Herbier delivery areas', 'yalla-flora' ), __( 'Areas, prices, cut-off and times, read from the delivery settings.', 'yalla-flora' ), 'truck', 'eicon-map-pin' ),
		'contact'    => array( __( 'Herbier contact', 'yalla-flora' ), __( 'The shop’s channels and hours, the living clock and the contact form.', 'yalla-flora' ), 'chat', 'eicon-mail' ),
		'journal'    => array( __( 'Herbier journal', 'yalla-flora' ), __( 'The latest journal entries as a register.', 'yalla-flora' ), 'news', 'eicon-posts-grid' ),
		'newsletter' => array( __( 'Herbier letter', 'yalla-flora' ), __( 'The newsletter form.', 'yalla-flora' ), 'mail', 'eicon-email-field' ),
		'cta'        => array( __( 'Herbier call to action', 'yalla-flora' ), __( 'A title, a line and buttons beside a figure.', 'yalla-flora' ), 'send', 'eicon-call-to-action' ),
		'legal'      => array( __( 'Herbier legal text', 'yalla-flora' ), __( 'A policy with its table of contents and the date it changed.', 'yalla-flora' ), 'shield', 'eicon-document-file' ),
		'spectrum'   => array( __( 'Herbier colour strip', 'yalla-flora' ), __( 'Every product’s colour, sorted by hue: shop by colour.', 'yalla-flora' ), 'palette', 'eicon-barcode' ),
	);
}

/**
 * The controls of a type (the contract's keys).
 *
 * @param string $type Type.
 * @return array
 */
function yf_hb_section_controls( $type ) {
	$t    = function ( $label, $kind = 'text', $default = '' ) {
		return array(
			'type'    => $kind,
			'label'   => $label,
			'default' => $default,
			'i18n'    => true,
		);
	};
	$c    = function ( $kind, $label, $default = null, array $extra = array() ) {
		return array_merge(
			array(
				'type'    => $kind,
				'label'   => $label,
				'default' => $default,
			),
			$extra
		);
	};
	$head = array(
		'eyebrow' => $t( __( 'Label', 'yalla-flora' ) ),
		'title'   => array_merge( $t( __( 'Heading', 'yalla-flora' ) ), array( 'help' => __( 'Put one word in {braces} to set it in italics (in Arabic, in the accent colour).', 'yalla-flora' ) ) ),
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
	$items = function ( array $fields, $label = '' ) use ( $c ) {
		return $c(
			'repeater',
			'' !== $label ? $label : __( 'Items', 'yalla-flora' ),
			array(),
			array(
				'fields'      => $fields,
				'title_field' => isset( $fields['title'] ) ? 'title' : key( $fields ),
			)
		);
	};
	$out = array();
	switch ( $type ) {
		case 'bloomhero':
			$out = array(
				'word'     => array_merge( $t( __( 'Giant word', 'yalla-flora' ) ), array( 'help' => __( 'Empty: the word set in Design › Herbier (BLOOM by default).', 'yalla-flora' ) ) ),
				'lead'     => array_merge( $t( __( 'Line under the hero', 'yalla-flora' ), 'textarea' ), array( 'help' => __( 'Empty: the count of products and the city, computed.', 'yalla-flora' ) ) ),
				'products' => $c( 'text', __( 'Products (IDs, comma-separated)', 'yalla-flora' ), '', array( 'help' => __( 'Up to five. Empty: Design › Herbier › Hero products, else the best sellers that have a cut-out.', 'yalla-flora' ) ) ),
				'cta'      => $cta,
			);
			break;
		case 'colourbloom':
			$out = $head;
			break;
		case 'corridor':
			$out = array(
				'eyebrow' => $head['eyebrow'],
				'title'   => $head['title'],
				'count'   => $c( 'number', __( 'Panes', 'yalla-flora' ), 10, array( 'min' => 4, 'max' => 14 ) ),
				'pin'     => $c( 'toggle', __( 'Pinned while walking', 'yalla-flora' ), true ),
			);
			break;
		case 'sunsale':
			$out = array();
			break;
		case 'catalogue':
			$out = array(
				'eyebrow' => $head['eyebrow'],
				'title'   => $head['title'],
				'sort'    => $c(
					'select',
					__( 'Order', 'yalla-flora' ),
					'',
					array(
						'options' => array(
							''      => __( 'As in Design › Herbier', 'yalla-flora' ),
							'best'  => __( 'Best sellers first', 'yalla-flora' ),
							'no'    => __( 'Catalogue number', 'yalla-flora' ),
							'name'  => __( 'Name', 'yalla-flora' ),
							'price' => __( 'Price', 'yalla-flora' ),
						),
					)
				),
				'first'   => $c( 'number', __( 'Rows before scrolling', 'yalla-flora' ), 10, array( 'min' => 6, 'max' => 40 ) ),
			);
			break;
		case 'hero':
			$out = $head + array(
				'style'  => $c(
					'select',
					__( 'Layout', 'yalla-flora' ),
					'full',
					array(
						'options' => array(
							'full'    => __( 'Specimen index (figures, clock, colour strip)', 'yalla-flora' ),
							'split'   => __( 'Figure between rulers', 'yalla-flora' ),
							'arch'    => __( 'Tall figure', 'yalla-flora' ),
							'minimal' => __( 'Title alone', 'yalla-flora' ),
						),
					)
				),
				'image'  => $c( 'image', __( 'Photograph', 'yalla-flora' ), array() ),
				'images' => $c( 'gallery', __( 'Figures (several turn one into the next)', 'yalla-flora' ), array() ),
				'cta'    => $cta,
			);
			break;
		case 'prose':
		case 'legal':
			$out = array(
				'eyebrow' => $head['eyebrow'],
				'title'   => $head['title'],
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
			$out = $head + array(
				'items' => $items(
					array(
						'title' => $t( __( 'Title', 'yalla-flora' ) ),
						'body'  => $t( __( 'Text', 'yalla-flora' ), 'textarea' ),
						'icon'  => $c( 'text', __( 'Icon (Material Symbols name)', 'yalla-flora' ), '' ),
					)
				),
			);
			break;
		case 'cards':
			$out = $head + array(
				'items'   => $items(
					array(
						'title' => $t( __( 'Title', 'yalla-flora' ) ),
						'body'  => $t( __( 'Text', 'yalla-flora' ), 'textarea' ),
						'image' => $c( 'image', __( 'Photograph', 'yalla-flora' ), array() ),
						'link'  => $c( 'url', __( 'Link', 'yalla-flora' ), array() ),
					)
				),
				'columns' => $c( 'number', __( 'Columns', 'yalla-flora' ), 3, array( 'min' => 2, 'max' => 4 ) ),
			);
			break;
		case 'occasions':
			$out = $head + array(
				'items' => $items(
					array(
						'title' => $t( __( 'Occasion', 'yalla-flora' ) ),
						'image' => $c( 'image', __( 'Photograph', 'yalla-flora' ), array() ),
						'link'  => $c( 'url', __( 'Link', 'yalla-flora' ), array() ),
					)
				),
			);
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
				'limit'      => $c( 'number', __( 'How many', 'yalla-flora' ), 8, array( 'min' => 2, 'max' => 48 ) ),
				'layout'     => $c(
					'select',
					__( 'Layout', 'yalla-flora' ),
					'grid',
					array(
						'options' => array(
							'grid'      => __( 'Plates', 'yalla-flora' ),
							'carousel'  => __( 'Pinned rail', 'yalla-flora' ),
							'editorial' => __( 'One large plate and its neighbours', 'yalla-flora' ),
						),
					)
				),
			);
			break;
		case 'categories':
			$out = $head + array(
				'slugs'  => $c( 'text', __( 'Category slugs, separated by commas (empty: the largest families)', 'yalla-flora' ), '' ),
				'layout' => $c(
					'select',
					__( 'Layout', 'yalla-flora' ),
					'tiles',
					array(
						'options' => array(
							'tiles' => __( 'Numbered index', 'yalla-flora' ),
							'rail'  => __( 'Rail', 'yalla-flora' ),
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
		default: // zones, contact, newsletter, spectrum.
			$out = $head;
	}
	$out['tone'] = $c(
		'select',
		__( 'Background', 'yalla-flora' ),
		'',
		array(
			'options' => array(
				''      => __( 'Paper (default)', 'yalla-flora' ),
				'blush' => __( 'Field — a shade darker', 'yalla-flora' ),
				'ink'   => __( 'Ink — dark', 'yalla-flora' ),
			),
			'tab'     => 'style',
		)
	);
	$out['id']   = $c( 'text', __( 'Anchor (for links to #anchor)', 'yalla-flora' ), '', array( 'tab' => 'style' ) );
	return $out;
}

/**
 * A builder's settings in the contract's shape.
 *
 * @param string $type Type.
 * @param array  $s    Settings.
 * @return array
 */
function yf_hb_from_builder( $type, array $s ) {
	$s['type'] = $type;
	if ( 'products' === $type ) {
		$src = (string) ( $s['source'] ?? 'best' );
		$s['source'] = 'cat' === $src ? array( 'cat' => (string) ( $s['source_cat'] ?? '' ) ) : $src;
	}
	if ( 'categories' === $type && is_string( $s['slugs'] ?? null ) ) {
		$s['slugs'] = array_values( array_filter( array_map( 'trim', explode( ',', $s['slugs'] ) ) ) );
	}
	if ( 'table' === $type && ! empty( $s['csv'] ) ) {
		$lines     = array_values( array_filter( array_map( 'trim', preg_split( '/\R/', (string) $s['csv'] ) ) ) );
		$s['head'] = $lines ? array_map( 'trim', explode( '|', array_shift( $lines ) ) ) : array();
		$s['rows'] = array();
		foreach ( $lines as $l ) {
			$s['rows'][] = array_map( 'trim', explode( '|', $l ) );
		}
	}
	if ( 'bloomhero' === $type && is_string( $s['products'] ?? null ) ) {
		$s['products'] = array_values( array_filter( array_map( 'absint', explode( ',', $s['products'] ) ) ) );
	}
	if ( 'corridor' === $type && isset( $s['pin'] ) ) {
		$s['pin'] = in_array( $s['pin'], array( true, 1, '1', 'yes', 'on' ), true );
	}
	if ( 'hero' === $type && empty( $s['images'] ) && ! empty( $s['image'] ) ) {
		$s['images'] = array( $s['image'] );
	}
	return $s;
}

/**
 * Draws a section typed in a builder.
 *
 * @param string $type Type.
 * @param array  $args Registry arguments (s, ctx, uid).
 * @return string
 */
function yf_hb_builder_render( $type, array $args ) {
	$s    = yf_hb_from_builder( $type, (array) $args['s'] );
	$html = yf_hb_section( $type, $s, array( 'index' => 1 ) );
	if ( '' === $html && ! empty( $args['ctx']['edit'] ) ) {
		$html = '<div class="hb-wrap hb-edit-empty"><p class="hb-label">' . esc_html( yf_hb_editor_types()[ $type ][0] ) . '</p><p>' . esc_html__( 'Add content to this section to see it here.', 'yalla-flora' ) . '</p></div>';
	}
	if ( '' === $html ) {
		return '';
	}
	if ( ! yf_hb_active() ) {
		yf_hb_enqueue_scope();
		return '<div class="hb hb-scope">' . $html . '</div>';
	}
	return $html;
}

/**
 * Herbier's stylesheets and script for a Herbier widget placed outside the
 * Herbier template.
 */
function yf_hb_enqueue_scope() {
	foreach ( array( 'herbier', 'herbier-shop', 'herbier-pages', 'herbier-marketing' ) as $f ) {
		wp_enqueue_style( 'yf-' . $f, yf_asset( 'css/' . $f . '.css' ), array( 'yf-base' ), YF_VERSION );
	}
	wp_enqueue_script( 'yf-herbier', yf_asset( 'js/herbier.js' ), array(), YF_VERSION, true );
}

/**
 * Registers the Herbier sections with the theme's registry.
 */
function yf_hb_register_sections() {
	if ( ! function_exists( 'yf_register_section' ) ) {
		return;
	}
	foreach ( yf_hb_editor_types() as $type => $d ) {
		yf_register_section(
			'hb-' . $type,
			array(
				'title'    => $d[0],
				'desc'     => $d[1],
				'icon'     => $d[2],
				'eicon'    => $d[3],
				'keywords' => array( 'herbier', 'herbarium', $type ),
				'common'   => false,
				'home'     => false,
				'controls' => yf_hb_section_controls( $type ),
				'render'   => function ( $args ) use ( $type ) {
					return yf_hb_builder_render( $type, (array) $args );
				},
			)
		);
	}
}
add_action( 'yf_sections_register', 'yf_hb_register_sections', 25 );
