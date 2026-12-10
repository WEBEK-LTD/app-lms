<?php
/**
 * The flower shop's sections, registered once with their controls. The
 * defaults are the words of a real atelier (English source, translated in
 * languages/*.po), so a page built from defaults already reads well.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * A control.
 *
 * @param string $type    Type.
 * @param string $label   Label.
 * @param mixed  $default Default.
 * @param array  $extra   Other keys (help, options, show_if, i18n…).
 * @return array
 */
function yf_sec_c( $type, $label, $default = null, array $extra = array() ) {
	return array_merge(
		array(
			'type'    => $type,
			'label'   => $label,
			'default' => $default,
		),
		$extra
	);
}

/**
 * Visitor text control (edited per language page).
 *
 * @param string $label   Label.
 * @param string $default Default.
 * @param string $type    text | textarea | richtext.
 * @param array  $extra   Other keys.
 * @return array
 */
function yf_sec_t( $label, $default = '', $type = 'text', array $extra = array() ) {
	return yf_sec_c( $type, $label, $default, array_merge( array( 'i18n' => true ), $extra ) );
}

/**
 * Eyebrow, number, heading (and lead) controls.
 *
 * @param string      $eyebrow Eyebrow.
 * @param string      $no      Number.
 * @param string      $title   Heading.
 * @param string|null $lead    Lead (null: none).
 * @return array
 */
function yf_sec_heading( $eyebrow, $no, $title, $lead = null ) {
	$out = array(
		'eyebrow' => yf_sec_t( __( 'Eyebrow', 'yalla-flora' ), $eyebrow ),
		'no'      => yf_sec_c( 'text', __( 'Number in the eyebrow', 'yalla-flora' ), $no, array( 'help' => __( 'Shown as “No. 03 — …”. Leave empty for none.', 'yalla-flora' ) ) ),
		'title'   => yf_sec_t( __( 'Heading', 'yalla-flora' ), $title, 'text', array( 'help' => __( 'Put one word in {braces} for the italic accent.', 'yalla-flora' ) ) ),
	);
	if ( null !== $lead ) {
		$out['lead'] = yf_sec_t( __( 'Intro', 'yalla-flora' ), $lead, 'textarea' );
	}
	return $out;
}

/**
 * Registers the theme's sections.
 */
function yf_sections_register_defaults() {
	$kw = array( 'flora', 'flower', 'florist', 'fleurs', 'section' );

	/* Hero */
	yf_register_section(
		'hero-atelier',
		array(
			'title'    => __( 'Hero — atelier', 'yalla-flora' ),
			'desc'     => __( 'Big serif headline beside a tall arched photograph with a turning wax seal. Split, full photograph, or slideshow.', 'yalla-flora' ),
			'icon'     => 'home',
			'eicon'    => 'eicon-slider-full-screen',
			'keywords' => array_merge( $kw, array( 'hero', 'banner', 'slider', 'header' ) ),
			'script'   => true,
			'controls' => array(
				'variant'      => yf_sec_c(
					'select',
					__( 'Layout', 'yalla-flora' ),
					'split',
					array(
						'options' => array(
							'split'     => __( 'Split: text and arched photo', 'yalla-flora' ),
							'panel'     => __( 'Full photo with a text panel', 'yalla-flora' ),
							'slideshow' => __( 'Slideshow', 'yalla-flora' ),
						),
					)
				),
				'eyebrow'      => yf_sec_t( __( 'Eyebrow', 'yalla-flora' ), __( 'Flower atelier · Marrakech', 'yalla-flora' ) ),
				'title'        => yf_sec_t( __( 'Headline', 'yalla-flora' ), __( 'Hand-tied {this morning}, at their door by tonight', 'yalla-flora' ), 'text', array( 'help' => __( 'Put one word in {braces} for the italic accent.', 'yalla-flora' ) ) ),
				'lead'         => yf_sec_t( __( 'Intro', 'yalla-flora' ), __( 'Garden roses, ranunculus and eucalyptus from the Ourika valley, wrapped in kraft paper and carried across Marrakech by our own couriers.', 'yalla-flora' ), 'textarea' ),
				'btn1'         => yf_sec_t( __( 'First button', 'yalla-flora' ), __( 'Shop today’s bouquets', 'yalla-flora' ) ),
				'btn1_url'     => yf_sec_c( 'url', __( 'First button link', 'yalla-flora' ), array(), array( 'help' => __( 'Empty: the shop.', 'yalla-flora' ) ) ),
				'btn2'         => yf_sec_t( __( 'Second button', 'yalla-flora' ), __( 'Choose by occasion', 'yalla-flora' ) ),
				'btn2_url'     => yf_sec_c( 'url', __( 'Second button link', 'yalla-flora' ), array(), array( 'help' => __( 'Empty: the occasions on this page.', 'yalla-flora' ) ) ),
				'image'        => yf_sec_c( 'image', __( 'Photograph', 'yalla-flora' ), array(), array( 'help' => __( 'Portrait, at least 1000 × 1300 px. Empty: a featured bouquet.', 'yalla-flora' ) ) ),
				'seal'         => yf_sec_c( 'toggle', __( 'Wax seal', 'yalla-flora' ), true ),
				'seal_text'    => yf_sec_t( __( 'Seal text', 'yalla-flora' ), __( 'Same-day delivery in Marrakech', 'yalla-flora' ), 'text', array( 'show_if' => array( 'seal' => true ) ) ),
				'promise'      => yf_sec_t( __( 'Delivery promise', 'yalla-flora' ), __( 'Order before 3 pm — delivered today, anywhere in Marrakech.', 'yalla-flora' ) ),
				'promise_live' => yf_sec_c( 'toggle', __( 'Live promise from the delivery settings', 'yalla-flora' ), true, array( 'help' => __( 'Shows the time left to order for delivery today, when the delivery settings know it.', 'yalla-flora' ) ) ),
				'slides'       => yf_sec_c(
					'repeater',
					__( 'Slides', 'yalla-flora' ),
					array(
						array(
							'_id'   => 'h1',
							'title' => __( 'Peonies are {back} for spring', 'yalla-flora' ),
							'lead'  => __( 'Pink Sarah Bernhardt and white Duchesse, for a few weeks only.', 'yalla-flora' ),
							'btn'   => __( 'Shop peonies', 'yalla-flora' ),
						),
						array(
							'_id'   => 'h2',
							'title' => __( 'A bouquet for {every} birthday', 'yalla-flora' ),
							'lead'  => __( 'Bright, generous, and delivered with a handwritten card.', 'yalla-flora' ),
							'btn'   => __( 'Birthday flowers', 'yalla-flora' ),
						),
						array(
							'_id'   => 'h3',
							'title' => __( 'Wedding flowers for {the riad}', 'yalla-flora' ),
							'lead'  => __( 'Arches, tables and the bride’s bouquet, designed with you.', 'yalla-flora' ),
							'btn'   => __( 'Plan your flowers', 'yalla-flora' ),
						),
					),
					array(
						'show_if' => array( 'variant' => 'slideshow' ),
						'fields'  => array(
							'title' => yf_sec_t( __( 'Headline', 'yalla-flora' ), '' ),
							'lead'  => yf_sec_t( __( 'Intro', 'yalla-flora' ), '', 'textarea' ),
							'image' => yf_sec_c( 'image', __( 'Photograph', 'yalla-flora' ), array() ),
							'btn'   => yf_sec_t( __( 'Button', 'yalla-flora' ), '' ),
							'url'   => yf_sec_c( 'url', __( 'Button link', 'yalla-flora' ), array() ),
						),
					)
				),
				'interval'     => yf_sec_c(
					'number',
					__( 'Seconds per slide', 'yalla-flora' ),
					7,
					array(
						'min'     => 6,
						'max'     => 20,
						'show_if' => array( 'variant' => 'slideshow' ),
					)
				),
			),
			'common'   => true,
		)
	);

	/* Occasions */
	$occ = array(
		array( 'birthday', __( 'Birthday', 'yalla-flora' ) ),
		array( 'love', __( 'Love', 'yalla-flora' ) ),
		array( 'thank-you', __( 'Thank you', 'yalla-flora' ) ),
		array( 'sympathy', __( 'Sympathy', 'yalla-flora' ) ),
		array( 'new-baby', __( 'New baby', 'yalla-flora' ) ),
		array( 'wedding', __( 'Wedding', 'yalla-flora' ) ),
		array( 'get-well', __( 'Get well', 'yalla-flora' ) ),
		array( 'just-because', __( 'Just because', 'yalla-flora' ) ),
	);
	$rows = array();
	foreach ( $occ as $i => $o ) {
		$rows[] = array(
			'_id'   => 'o' . $i,
			'title' => $o[1],
			'term'  => $o[0],
		);
	}
	yf_register_section(
		'occasions',
		array(
			'title'    => __( 'Occasions', 'yalla-flora' ),
			'desc'     => __( 'A row of occasions with small arched photographs, each opening its tag or category.', 'yalla-flora' ),
			'icon'     => 'tag',
			'eicon'    => 'eicon-tags',
			'keywords' => array_merge( $kw, array( 'occasion', 'birthday', 'love', 'wedding', 'sympathy' ) ),
			'script'   => true,
			'controls' => yf_sec_heading( __( 'Occasions', 'yalla-flora' ), '01', __( 'Flowers for {every} moment', 'yalla-flora' ) ) + array(
				'link_label' => yf_sec_t( __( 'Link text', 'yalla-flora' ), __( 'All bouquets', 'yalla-flora' ) ),
				'link'       => yf_sec_c( 'url', __( 'Link', 'yalla-flora' ), array(), array( 'help' => __( 'Empty: the shop.', 'yalla-flora' ) ) ),
				'items'      => yf_sec_c(
					'repeater',
					__( 'Occasions', 'yalla-flora' ),
					$rows,
					array(
						'fields' => array(
							'title' => yf_sec_t( __( 'Name', 'yalla-flora' ), '' ),
							'term'  => yf_sec_c( 'text', __( 'Product tag or category (slug)', 'yalla-flora' ), '', array( 'help' => __( 'Opens that tag or category, and takes its photo when the image is empty.', 'yalla-flora' ) ) ),
							'image' => yf_sec_c( 'image', __( 'Photograph', 'yalla-flora' ), array() ),
							'url'   => yf_sec_c( 'url', __( 'Link (instead of the tag)', 'yalla-flora' ), array() ),
						),
					)
				),
			),
		)
	);

	/* Category arches */
	yf_register_section(
		'categories-arches',
		array(
			'title'    => __( 'Collections in arches', 'yalla-flora' ),
			'desc'     => __( 'Product categories in arched frames, like shop windows, with their number of designs.', 'yalla-flora' ),
			'icon'     => 'grid',
			'eicon'    => 'eicon-gallery-grid',
			'keywords' => array_merge( $kw, array( 'category', 'categories', 'collections', 'arch' ) ),
			'controls' => yf_sec_heading( __( 'The collections', 'yalla-flora' ), '02', __( 'Bouquets, plants and {small luxuries}', 'yalla-flora' ), __( 'Each collection follows the market: what is beautiful this week is what we tie.', 'yalla-flora' ) ) + array(
				'items'      => yf_sec_c(
					'repeater',
					__( 'Collections', 'yalla-flora' ),
					array(),
					array(
						'help'        => __( 'Empty: your biggest categories.', 'yalla-flora' ),
						'title_field' => 'title',
						'fields'      => array(
							'cat'   => yf_sec_c( 'category', __( 'Category', 'yalla-flora' ), '' ),
							'title' => yf_sec_t( __( 'Name (instead of the category’s)', 'yalla-flora' ), '' ),
							'image' => yf_sec_c( 'image', __( 'Photograph (instead of the category’s)', 'yalla-flora' ), array() ),
						),
					)
				),
				'limit'      => yf_sec_c(
					'number',
					__( 'How many (automatic)', 'yalla-flora' ),
					4,
					array(
						'min' => 2,
						'max' => 12,
					)
				),
				'columns'    => yf_sec_c(
					'select',
					__( 'Columns on large screens', 'yalla-flora' ),
					'4',
					array(
						'options' => array(
							'3' => '3',
							'4' => '4',
						),
					)
				),
				'count'      => yf_sec_c( 'toggle', __( 'Show the number of designs', 'yalla-flora' ), true ),
				'stagger'    => yf_sec_c( 'toggle', __( 'Staggered (every other arch lower)', 'yalla-flora' ), true ),
				'link_label' => yf_sec_t( __( 'Link text', 'yalla-flora' ), __( 'Visit the shop', 'yalla-flora' ) ),
				'link'       => yf_sec_c( 'url', __( 'Link', 'yalla-flora' ), array() ),
			),
		)
	);

	/* Products */
	yf_register_section(
		'products',
		array(
			'title'    => __( 'Bouquets (products)', 'yalla-flora' ),
			'desc'     => __( 'A grid or a row of products: featured, on sale, newest, best sellers, a category, a tag or chosen ones.', 'yalla-flora' ),
			'icon'     => 'store',
			'eicon'    => 'eicon-products',
			'keywords' => array_merge( $kw, array( 'products', 'shop', 'bouquets', 'grid', 'carousel', 'woocommerce' ) ),
			'script'   => true,
			'controls' => yf_sec_heading( __( 'This week', 'yalla-flora' ), '', __( 'Bouquets of {the week}', 'yalla-flora' ), '' ) + array(
				'q'          => array(
					'type'    => 'products',
					'default' => array(
						'source' => 'featured',
						'limit'  => 8,
					),
				),
				'layout'     => yf_sec_c(
					'select',
					__( 'Layout', 'yalla-flora' ),
					'grid',
					array(
						'options' => array(
							'grid'     => __( 'Grid', 'yalla-flora' ),
							'carousel' => __( 'Row that scrolls', 'yalla-flora' ),
						),
					)
				),
				'columns'    => yf_sec_c(
					'select',
					__( 'Columns on large screens', 'yalla-flora' ),
					'4',
					array(
						'options' => array(
							'3' => '3',
							'4' => '4',
						),
					)
				),
				'link_label' => yf_sec_t( __( 'Link text', 'yalla-flora' ), __( 'View all', 'yalla-flora' ) ),
				'link'       => yf_sec_c( 'url', __( 'Link', 'yalla-flora' ), array(), array( 'help' => __( 'Empty: the category or the shop.', 'yalla-flora' ) ) ),
			),
		)
	);

	/* Flash sale */
	yf_register_section(
		'flash-sale',
		array(
			'title'    => __( 'Flash sale', 'yalla-flora' ),
			'desc'     => __( 'A deep wine band with a countdown and the products of a running flash sale.', 'yalla-flora' ),
			'icon'     => 'timer',
			'eicon'    => 'eicon-countdown',
			'keywords' => array_merge( $kw, array( 'flash', 'sale', 'countdown', 'promo', 'discount' ) ),
			'script'   => true,
			'controls' => yf_sec_heading( __( 'Flash sale', 'yalla-flora' ), '', __( 'Peonies at {a gentle price}, this weekend only', 'yalla-flora' ), __( 'Until the last stem leaves the atelier.', 'yalla-flora' ) ) + array(
				'source'   => yf_sec_c(
					'select',
					__( 'Sale', 'yalla-flora' ),
					'campaign',
					array(
						'options' => array(
							'campaign' => __( 'A flash sale from Marketing › Flash sales', 'yalla-flora' ),
							'manual'   => __( 'Products on sale, with an end date set here', 'yalla-flora' ),
						),
					)
				),
				'campaign' => yf_sec_c(
					'number',
					__( 'Flash sale ID', 'yalla-flora' ),
					0,
					array(
						'min'     => 0,
						'max'     => 999999,
						'help'    => __( '0: every running flash sale.', 'yalla-flora' ),
						'show_if' => array( 'source' => 'campaign' ),
					)
				),
				'end'      => yf_sec_c(
					'text',
					__( 'Ends on', 'yalla-flora' ),
					'',
					array(
						'help'    => __( 'Date and time in the shop’s time zone, like 2026-05-31 23:59.', 'yalla-flora' ),
						'show_if' => array( 'source' => 'manual' ),
					)
				),
				'q'        => array(
					'type'    => 'products',
					'group'   => __( 'Products (manual sale)', 'yalla-flora' ),
					'default' => array(
						'source' => 'sale',
						'limit'  => 4,
					),
				),
				'badge'    => yf_sec_t( __( 'Seal centre (e.g. −20%)', 'yalla-flora' ), '' ),
				'btn'      => yf_sec_t( __( 'Button', 'yalla-flora' ), __( 'Shop the sale', 'yalla-flora' ) ),
				'btn_url'  => yf_sec_c( 'url', __( 'Button link', 'yalla-flora' ), array() ),
			),
		)
	);

	/* Story */
	yf_register_section(
		'story',
		array(
			'title'    => __( 'Atelier story', 'yalla-flora' ),
			'desc'     => __( 'Two overlapping arched photographs, the atelier’s story, a signature and a few numbers.', 'yalla-flora' ),
			'icon'     => 'article',
			'eicon'    => 'eicon-image-box',
			'keywords' => array_merge( $kw, array( 'about', 'story', 'atelier', 'team', 'stats' ) ),
			'controls' => yf_sec_heading( __( 'Our atelier', 'yalla-flora' ), '03', __( 'Twelve years of {early mornings}', 'yalla-flora' ) ) + array(
				'body'      => yf_sec_t( __( 'Story', 'yalla-flora' ), '<p>' . __( 'Every morning at five we drive to the flower market on the Ourika road and choose stems one by one: garden roses for their scent, ranunculus for their layers, eucalyptus for the silver it brings.', 'yalla-flora' ) . '</p><p>' . __( 'Back at the atelier in Guéliz, each bouquet is tied by hand, wrapped in kraft paper and finished with a card written in ink.', 'yalla-flora' ) . '</p>', 'richtext' ),
				'signature' => yf_sec_t( __( 'Signature', 'yalla-flora' ), __( 'Salma & the atelier', 'yalla-flora' ) ),
				'role'      => yf_sec_t( __( 'Under the signature', 'yalla-flora' ), __( 'Head florist, Kech Flora', 'yalla-flora' ) ),
				'image'     => yf_sec_c( 'image', __( 'Large photograph', 'yalla-flora' ), array() ),
				'image2'    => yf_sec_c( 'image', __( 'Small photograph', 'yalla-flora' ), array() ),
				'stats'     => yf_sec_c(
					'repeater',
					__( 'Numbers', 'yalla-flora' ),
					array(
						array(
							'_id'   => 's1',
							'value' => '12',
							'label' => __( 'years in Marrakech', 'yalla-flora' ),
						),
						array(
							'_id'   => 's2',
							'value' => '40 000',
							'label' => __( 'bouquets tied by hand', 'yalla-flora' ),
						),
						array(
							'_id'   => 's3',
							'value' => '3 h',
							'label' => __( 'from the market to the door', 'yalla-flora' ),
						),
					),
					array(
						'title_field' => 'label',
						'fields'      => array(
							'value' => yf_sec_t( __( 'Number', 'yalla-flora' ), '' ),
							'label' => yf_sec_t( __( 'Words', 'yalla-flora' ), '' ),
						),
					)
				),
				'reverse'   => yf_sec_c( 'toggle', __( 'Photographs on the other side', 'yalla-flora' ), false ),
				'btn'       => yf_sec_t( __( 'Button', 'yalla-flora' ), '' ),
				'btn_url'   => yf_sec_c( 'url', __( 'Button link', 'yalla-flora' ), array() ),
			),
		)
	);

	/* How it works */
	yf_register_section(
		'how-it-works',
		array(
			'title'    => __( 'How it works', 'yalla-flora' ),
			'desc'     => __( 'Three steps with botanical line drawings, and a preview of the handwritten card tag.', 'yalla-flora' ),
			'icon'     => 'list',
			'eicon'    => 'eicon-number-field',
			'keywords' => array_merge( $kw, array( 'steps', 'how', 'process', 'card' ) ),
			'controls' => yf_sec_heading( __( 'How it works', 'yalla-flora' ), '04', __( 'From our bench {to their door}', 'yalla-flora' ) ) + array(
				'steps'    => yf_sec_c(
					'repeater',
					__( 'Steps', 'yalla-flora' ),
					array(
						array(
							'_id'   => 'w1',
							'art'   => 'bouquet',
							'title' => __( 'Choose your bouquet', 'yalla-flora' ),
							'text'  => __( 'Pick a design, a size and the day. Every bouquet is made to order on the morning it leaves.', 'yalla-flora' ),
						),
						array(
							'_id'   => 'w2',
							'art'   => 'cardtag',
							'title' => __( 'Write your card', 'yalla-flora' ),
							'text'  => __( 'Tell us what to say. We write it by hand on a card tag tied to the stems.', 'yalla-flora' ),
						),
						array(
							'_id'   => 'w3',
							'art'   => 'delivery',
							'title' => __( 'We deliver by hand', 'yalla-flora' ),
							'text'  => __( 'Our couriers carry it upright across Marrakech and send you a photo from the door.', 'yalla-flora' ),
						),
					),
					array(
						'fields' => array(
							'title' => yf_sec_t( __( 'Title', 'yalla-flora' ), '' ),
							'text'  => yf_sec_t( __( 'Text', 'yalla-flora' ), '', 'textarea' ),
							'art'   => yf_sec_c(
								'select',
								__( 'Drawing', 'yalla-flora' ),
								'bouquet',
								array(
									'options' => array(
										'bouquet'  => __( 'Bouquet in kraft', 'yalla-flora' ),
										'cardtag'  => __( 'Card tag', 'yalla-flora' ),
										'delivery' => __( 'Delivery bicycle', 'yalla-flora' ),
										'vase'     => __( 'Vase', 'yalla-flora' ),
										'ribbon'   => __( 'Ribbon', 'yalla-flora' ),
									),
								)
							),
						),
					)
				),
				'tag'      => yf_sec_c( 'toggle', __( 'Card tag preview', 'yalla-flora' ), true ),
				'tag_text' => yf_sec_t( __( 'Card tag message', 'yalla-flora' ), __( 'Happy birthday, Lina. Thirty suits you beautifully.', 'yalla-flora' ), 'textarea', array( 'show_if' => array( 'tag' => true ) ) ),
				'tag_sign' => yf_sec_t( __( 'Card tag signature', 'yalla-flora' ), __( 'With love, Yasmine', 'yalla-flora' ), 'text', array( 'show_if' => array( 'tag' => true ) ) ),
				'btn'      => yf_sec_t( __( 'Button', 'yalla-flora' ), __( 'Start with a bouquet', 'yalla-flora' ) ),
				'btn_url'  => yf_sec_c( 'url', __( 'Button link', 'yalla-flora' ), array(), array( 'help' => __( 'Empty: the shop.', 'yalla-flora' ) ) ),
			),
		)
	);

	/* Delivery cities */
	$places = array(
		array( 'Guéliz', 30 ),
		array( 'Hivernage', 30 ),
		array( 'Médina', 40 ),
		array( 'Agdal', 40 ),
		array( 'Targa', 50 ),
		array( 'Palmeraie', 60 ),
	);
	$prow   = array();
	foreach ( $places as $i => $p ) {
		$prow[] = array(
			'_id'   => 'p' . $i,
			'name'  => $p[0],
			'price' => $p[1],
		);
	}
	yf_register_section(
		'delivery-cities',
		array(
			'title'    => __( 'Delivery areas', 'yalla-flora' ),
			'desc'     => __( 'The delivery promise, the areas you deliver to with their prices, and the address checker.', 'yalla-flora' ),
			'icon'     => 'truck',
			'eicon'    => 'eicon-map-pin',
			'keywords' => array_merge( $kw, array( 'delivery', 'cities', 'areas', 'shipping', 'zones' ) ),
			'tone'     => 'paper2',
			'controls' => yf_sec_heading( __( 'Delivery', 'yalla-flora' ), '05', __( 'Delivered by hand, {the same day}', 'yalla-flora' ), __( 'Order before 3 pm and we deliver the same afternoon. One fixed price per area, shown before you pay.', 'yalla-flora' ) ) + array(
				'level'   => yf_sec_c(
					'select',
					__( 'List', 'yalla-flora' ),
					'areas',
					array(
						'options' => array(
							'areas'  => __( 'Areas (from the delivery zones)', 'yalla-flora' ),
							'cities' => __( 'Cities (from the delivery zones)', 'yalla-flora' ),
							'manual' => __( 'The places typed below', 'yalla-flora' ),
						),
					)
				),
				'limit'   => yf_sec_c(
					'number',
					__( 'How many places', 'yalla-flora' ),
					12,
					array(
						'min' => 2,
						'max' => 40,
					)
				),
				'prices'  => yf_sec_c( 'toggle', __( 'Show prices', 'yalla-flora' ), true ),
				'checker' => yf_sec_c( 'toggle', __( 'Address checker', 'yalla-flora' ), true, array( 'help' => __( 'The delivery checker, when the delivery settings provide it.', 'yalla-flora' ) ) ),
				'places'  => yf_sec_c(
					'repeater',
					__( 'Places', 'yalla-flora' ),
					$prow,
					array(
						'help'    => __( 'Used when the list is “The places typed below”, or when no delivery zones are set yet.', 'yalla-flora' ),
						'fields'  => array(
							'name'  => yf_sec_t( __( 'Place', 'yalla-flora' ), '' ),
							'price' => yf_sec_c(
								'number',
								__( 'Price (shop currency)', 'yalla-flora' ),
								0,
								array(
									'min' => 0,
									'max' => 100000,
								)
							),
						),
					)
				),
				'note'    => yf_sec_t( __( 'Note under the list', 'yalla-flora' ), __( 'Somewhere else? Write to us on WhatsApp — we often find a way.', 'yalla-flora' ), 'textarea' ),
				'btn'     => yf_sec_t( __( 'Button', 'yalla-flora' ), __( 'Ask us on WhatsApp', 'yalla-flora' ) ),
				'btn_url' => yf_sec_c( 'url', __( 'Button link', 'yalla-flora' ), array(), array( 'help' => __( 'Empty: your WhatsApp number from Flora Admin › General.', 'yalla-flora' ) ) ),
			),
		)
	);

	/* Testimonials */
	yf_register_section(
		'testimonials',
		array(
			'title'    => __( 'Kind words', 'yalla-flora' ),
			'desc'     => __( 'Clients’ words in large italic serif, one at a time, with stars in pollen gold.', 'yalla-flora' ),
			'icon'     => 'quote',
			'eicon'    => 'eicon-testimonial',
			'keywords' => array_merge( $kw, array( 'testimonials', 'reviews', 'quotes', 'clients' ) ),
			'script'   => true,
			'controls' => yf_sec_heading( __( 'Kind words', 'yalla-flora' ), '', __( 'Letters from {our clients}', 'yalla-flora' ) ) + array(
				'items' => yf_sec_c(
					'repeater',
					__( 'Quotes', 'yalla-flora' ),
					array(
						array(
							'_id'    => 't1',
							'quote'  => __( 'The peonies were at my mother’s door in Hivernage an hour after I ordered from Paris. She sent me a photo, in tears.', 'yalla-flora' ),
							'name'   => 'Nadia B.',
							'place'  => __( 'Paris to Hivernage', 'yalla-flora' ),
							'rating' => 5,
						),
						array(
							'_id'    => 't2',
							'quote'  => __( 'Exactly the bouquet in the photo, only fuller. The card was written by hand, which I didn’t expect.', 'yalla-flora' ),
							'name'   => 'Youssef A.',
							'place'  => 'Guéliz',
							'rating' => 5,
						),
						array(
							'_id'    => 't3',
							'quote'  => __( 'They did the flowers for our wedding in the riad. Calm, precise, and the eucalyptus still smelled wonderful the next morning.', 'yalla-flora' ),
							'name'   => 'Camille & Omar',
							'place'  => 'Palmeraie',
							'rating' => 5,
						),
					),
					array(
						'title_field' => 'name',
						'fields'      => array(
							'quote'  => yf_sec_t( __( 'Quote', 'yalla-flora' ), '', 'textarea' ),
							'name'   => yf_sec_t( __( 'Name', 'yalla-flora' ), '' ),
							'place'  => yf_sec_t( __( 'Area or occasion', 'yalla-flora' ), '' ),
							'rating' => yf_sec_c(
								'number',
								__( 'Stars (0–5)', 'yalla-flora' ),
								5,
								array(
									'min' => 0,
									'max' => 5,
								)
							),
							'image'  => yf_sec_c( 'image', __( 'Photograph of the bouquet', 'yalla-flora' ), array() ),
						),
					)
				),
				'stars' => yf_sec_c( 'toggle', __( 'Show stars', 'yalla-flora' ), true ),
			),
		)
	);

	/* Gift add-ons */
	yf_register_section(
		'gift-addons',
		array(
			'title'    => __( 'Little extras', 'yalla-flora' ),
			'desc'     => __( 'A strip of add-ons to send with the flowers: chocolates, vases, balloons.', 'yalla-flora' ),
			'icon'     => 'gift',
			'eicon'    => 'eicon-cart-medium',
			'keywords' => array_merge( $kw, array( 'gift', 'addons', 'extras', 'chocolate', 'vase', 'balloon' ) ),
			'script'   => true,
			'tone'     => 'paper2',
			'controls' => yf_sec_heading( __( 'Little extras', 'yalla-flora' ), '', __( 'Send {a small something} with it', 'yalla-flora' ), __( 'Chocolates from a Marrakech chocolatier, a glass vase, a balloon tied with the same ribbon.', 'yalla-flora' ) ) + array(
				'cat'        => yf_sec_c( 'category', __( 'Category of the extras', 'yalla-flora' ), 'add-ons' ),
				'limit'      => yf_sec_c(
					'number',
					__( 'How many', 'yalla-flora' ),
					8,
					array(
						'min' => 2,
						'max' => 16,
					)
				),
				'add'        => yf_sec_c( 'toggle', __( 'Add-to-basket buttons', 'yalla-flora' ), true ),
				'link_label' => yf_sec_t( __( 'Link text', 'yalla-flora' ), __( 'All extras', 'yalla-flora' ) ),
				'link'       => yf_sec_c( 'url', __( 'Link', 'yalla-flora' ), array(), array( 'help' => __( 'Empty: the category.', 'yalla-flora' ) ) ),
			),
		)
	);

	/* Promo duo */
	yf_register_section(
		'promo-duo',
		array(
			'title'    => __( 'Two editorial banners', 'yalla-flora' ),
			'desc'     => __( 'Two banners side by side, like facing magazine pages: photograph, eyebrow, heading and link.', 'yalla-flora' ),
			'icon'     => 'bookmark',
			'eicon'    => 'eicon-banner',
			'keywords' => array_merge( $kw, array( 'banner', 'promo', 'two', 'duo', 'editorial' ) ),
			'controls' => array(
				'items' => yf_sec_c(
					'repeater',
					__( 'Banners (the first two are shown)', 'yalla-flora' ),
					array(
						array(
							'_id'     => 'd1',
							'eyebrow' => __( 'Weddings', 'yalla-flora' ),
							'title'   => __( 'Flowers for the riad, {the table} and the aisle', 'yalla-flora' ),
							'label'   => __( 'Plan your wedding flowers', 'yalla-flora' ),
						),
						array(
							'_id'     => 'd2',
							'eyebrow' => __( 'Subscriptions', 'yalla-flora' ),
							'title'   => __( 'A fresh bouquet {every Friday}', 'yalla-flora' ),
							'label'   => __( 'See the subscriptions', 'yalla-flora' ),
						),
					),
					array(
						'fields' => array(
							'eyebrow' => yf_sec_t( __( 'Eyebrow', 'yalla-flora' ), '' ),
							'title'   => yf_sec_t( __( 'Heading', 'yalla-flora' ), '' ),
							'label'   => yf_sec_t( __( 'Link text', 'yalla-flora' ), '' ),
							'url'     => yf_sec_c( 'url', __( 'Link', 'yalla-flora' ), array() ),
							'image'   => yf_sec_c( 'image', __( 'Photograph', 'yalla-flora' ), array() ),
						),
					)
				),
			),
		)
	);

	/* Banner wide */
	yf_register_section(
		'banner-wide',
		array(
			'title'    => __( 'Seasonal banner', 'yalla-flora' ),
			'desc'     => __( 'A full-width photograph with a text panel, for Mother’s Day, Valentine’s Day or Eid.', 'yalla-flora' ),
			'icon'     => 'heart',
			'eicon'    => 'eicon-image-rollover',
			'keywords' => array_merge( $kw, array( 'banner', 'season', 'mothers day', 'valentine', 'eid', 'campaign' ) ),
			'controls' => array(
				'image'      => yf_sec_c( 'image', __( 'Photograph', 'yalla-flora' ), array(), array( 'help' => __( 'Landscape, at least 1920 × 1080 px.', 'yalla-flora' ) ) ),
				'eyebrow'    => yf_sec_t( __( 'Eyebrow', 'yalla-flora' ), __( 'Mother’s Day', 'yalla-flora' ) ),
				'title'      => yf_sec_t( __( 'Heading', 'yalla-flora' ), __( 'For the woman who taught you {to love flowers}', 'yalla-flora' ), 'text', array( 'help' => __( 'Put one word in {braces} for the italic accent.', 'yalla-flora' ) ) ),
				'lead'       => yf_sec_t( __( 'Text', 'yalla-flora' ), __( 'Order by Friday for delivery on Sunday morning, anywhere in Marrakech.', 'yalla-flora' ), 'textarea' ),
				'btn'        => yf_sec_t( __( 'Button', 'yalla-flora' ), __( 'Mother’s Day bouquets', 'yalla-flora' ) ),
				'btn_url'    => yf_sec_c( 'url', __( 'Button link', 'yalla-flora' ), array() ),
				'panel'      => yf_sec_c(
					'select',
					__( 'Text panel', 'yalla-flora' ),
					'start',
					array(
						'options' => array(
							'start' => __( 'At the start side', 'yalla-flora' ),
							'end'   => __( 'At the end side', 'yalla-flora' ),
						),
					)
				),
				'panel_tone' => yf_sec_c(
					'select',
					__( 'Panel colour', 'yalla-flora' ),
					'paper',
					array(
						'options' => array(
							'paper' => __( 'Ivory paper', 'yalla-flora' ),
							'wine'  => __( 'Deep wine', 'yalla-flora' ),
						),
					)
				),
				'seal'       => yf_sec_c( 'toggle', __( 'Wax seal', 'yalla-flora' ), true ),
				'seal_text'  => yf_sec_t( __( 'Seal text', 'yalla-flora' ), __( 'Delivered on Sunday morning', 'yalla-flora' ), 'text', array( 'show_if' => array( 'seal' => true ) ) ),
			),
		)
	);

	/* Instagram grid */
	yf_register_section(
		'instagram-grid',
		array(
			'title'    => __( 'Instagram gallery', 'yalla-flora' ),
			'desc'     => __( 'A mosaic of your photographs with a link to your Instagram (no connection to Instagram needed).', 'yalla-flora' ),
			'icon'     => 'grid',
			'eicon'    => 'eicon-gallery-masonry',
			'keywords' => array_merge( $kw, array( 'instagram', 'gallery', 'photos', 'social' ) ),
			'controls' => yf_sec_heading( __( 'From the atelier', 'yalla-flora' ), '', __( 'Follow {the morning market}', 'yalla-flora' ) ) + array(
				'handle' => yf_sec_c( 'text', __( 'Account name', 'yalla-flora' ), '@kechflora' ),
				'url'    => yf_sec_c( 'url', __( 'Profile link', 'yalla-flora' ), array(), array( 'help' => __( 'Empty: Instagram from Flora Admin › General › Social links.', 'yalla-flora' ) ) ),
				'images' => yf_sec_c( 'gallery', __( 'Photographs', 'yalla-flora' ), array(), array( 'help' => __( 'Six or seven work best. Empty: photographs of your bouquets.', 'yalla-flora' ) ) ),
			),
		)
	);

	/* Newsletter */
	yf_register_section(
		'newsletter',
		array(
			'title'    => __( 'Newsletter', 'yalla-flora' ),
			'desc'     => __( 'A blush band with the newsletter form and a botanical drawing.', 'yalla-flora' ),
			'icon'     => 'mail',
			'eicon'    => 'eicon-mail',
			'keywords' => array_merge( $kw, array( 'newsletter', 'email', 'subscribe', 'letter' ) ),
			'tone'     => 'blush',
			'controls' => yf_sec_heading( __( 'Letters', 'yalla-flora' ), '', __( 'A letter from the {atelier}, once a month', 'yalla-flora' ), __( 'What is in season, the market at dawn, and first word of our Valentine’s and Mother’s Day collections.', 'yalla-flora' ) ) + array(
				'button'      => yf_sec_t( __( 'Button', 'yalla-flora' ), __( 'Subscribe', 'yalla-flora' ) ),
				'placeholder' => yf_sec_t( __( 'Field hint', 'yalla-flora' ), __( 'Your email address', 'yalla-flora' ) ),
				'note'        => yf_sec_t( __( 'Small print', 'yalla-flora' ), __( 'One letter a month. Leave whenever you like.', 'yalla-flora' ) ),
			),
		)
	);

	/* FAQ */
	$qa  = array(
		array( __( 'Can you deliver today?', 'yalla-flora' ), __( 'Yes. Order before 3 pm, Monday to Saturday, and we deliver the same afternoon anywhere in Marrakech. On Sundays, order before noon.', 'yalla-flora' ) ),
		array( __( 'Will my bouquet look like the photo?', 'yalla-flora' ), __( 'It follows the photo’s style, colours and size. The market changes every morning, so a stem may be swapped for one just as beautiful; we never make a bouquet smaller.', 'yalla-flora' ) ),
		array( __( 'Can I pay on delivery?', 'yalla-flora' ), __( 'Yes, in cash at the door in Marrakech. You can also pay online by card when you order.', 'yalla-flora' ) ),
		array( __( 'How is the card written?', 'yalla-flora' ), __( 'Type your message at checkout. We write it by hand on a card tag tied to the bouquet. Sign it, or keep it anonymous.', 'yalla-flora' ) ),
		array( __( 'How long will the flowers last?', 'yalla-flora' ), __( 'At least seven days, if you trim the stems and change the water every other day. If they don’t, tell us and we replace them.', 'yalla-flora' ) ),
	);
	$qar = array();
	foreach ( $qa as $i => $r ) {
		$qar[] = array(
			'_id' => 'q' . $i,
			'q'   => $r[0],
			'a'   => $r[1],
		);
	}
	yf_register_section(
		'faq',
		array(
			'title'    => __( 'Questions', 'yalla-flora' ),
			'desc'     => __( 'Questions and answers that open one by one, added to Google as FAQ structured data.', 'yalla-flora' ),
			'icon'     => 'question',
			'eicon'    => 'eicon-accordion',
			'keywords' => array_merge( $kw, array( 'faq', 'questions', 'accordion', 'help' ) ),
			'script'   => true,
			'controls' => yf_sec_heading( __( 'Questions', 'yalla-flora' ), '', __( 'Before you {order}', 'yalla-flora' ), __( 'Can’t find your answer? Write to us on WhatsApp — a florist replies.', 'yalla-flora' ) ) + array(
				'items'   => yf_sec_c(
					'repeater',
					__( 'Questions', 'yalla-flora' ),
					$qar,
					array(
						'title_field' => 'q',
						'fields'      => array(
							'q' => yf_sec_t( __( 'Question', 'yalla-flora' ), '' ),
							'a' => yf_sec_t( __( 'Answer', 'yalla-flora' ), '', 'richtext' ),
						),
					)
				),
				'first'   => yf_sec_c( 'toggle', __( 'First question open', 'yalla-flora' ), true ),
				'single'  => yf_sec_c( 'toggle', __( 'One open at a time', 'yalla-flora' ), true ),
				'schema'  => yf_sec_c( 'toggle', __( 'FAQ structured data for Google', 'yalla-flora' ), true ),
				'btn'     => yf_sec_t( __( 'Button', 'yalla-flora' ), __( 'Write to us on WhatsApp', 'yalla-flora' ) ),
				'btn_url' => yf_sec_c( 'url', __( 'Button link', 'yalla-flora' ), array(), array( 'help' => __( 'Empty: your WhatsApp number.', 'yalla-flora' ) ) ),
			),
		)
	);

	/* Features strip */
	yf_register_section(
		'features-strip',
		array(
			'title'    => __( 'Promises strip', 'yalla-flora' ),
			'desc'     => __( 'Three or four promises in a row, with small florist line icons and hairlines between them.', 'yalla-flora' ),
			'icon'     => 'verified',
			'eicon'    => 'eicon-check-circle',
			'keywords' => array_merge( $kw, array( 'features', 'promises', 'usp', 'trust', 'icons' ) ),
			'controls' => array(
				'title' => yf_sec_t( __( 'Heading (optional)', 'yalla-flora' ), '' ),
				'items' => yf_sec_c(
					'repeater',
					__( 'Promises', 'yalla-flora' ),
					array(
						array(
							'_id'   => 'f1',
							'icon'  => 'bouquet',
							'title' => __( 'Hand-tied today', 'yalla-flora' ),
							'text'  => __( 'Made the morning it leaves the atelier.', 'yalla-flora' ),
						),
						array(
							'_id'   => 'f2',
							'icon'  => 'leaf',
							'title' => __( 'Fresh for 7 days', 'yalla-flora' ),
							'text'  => __( 'Or we replace the bouquet.', 'yalla-flora' ),
						),
						array(
							'_id'   => 'f3',
							'icon'  => 'card',
							'title' => __( 'Card message free', 'yalla-flora' ),
							'text'  => __( 'Handwritten on a kraft card tag.', 'yalla-flora' ),
						),
						array(
							'_id'   => 'f4',
							'icon'  => 'cash',
							'title' => __( 'Pay on delivery', 'yalla-flora' ),
							'text'  => __( 'Cash at the door, in Marrakech.', 'yalla-flora' ),
						),
					),
					array(
						'fields' => array(
							'title' => yf_sec_t( __( 'Promise', 'yalla-flora' ), '' ),
							'text'  => yf_sec_t( __( 'Detail', 'yalla-flora' ), '' ),
							'icon'  => yf_sec_c( 'select', __( 'Icon', 'yalla-flora' ), 'bouquet', array( 'options' => yf_sec_icon_options() ) ),
						),
					)
				),
			),
		)
	);

	/* Blog posts */
	yf_register_section(
		'blog-posts',
		array(
			'title'    => __( 'Journal', 'yalla-flora' ),
			'desc'     => __( 'The latest posts as editorial cards: one large, the others beside it.', 'yalla-flora' ),
			'icon'     => 'news',
			'eicon'    => 'eicon-posts-grid',
			'keywords' => array_merge( $kw, array( 'blog', 'posts', 'journal', 'news', 'articles' ) ),
			'controls' => yf_sec_heading( __( 'Journal', 'yalla-flora' ), '', __( 'Notes from {the atelier}', 'yalla-flora' ) ) + array(
				'limit'      => yf_sec_c(
					'number',
					__( 'How many posts', 'yalla-flora' ),
					3,
					array(
						'min' => 1,
						'max' => 9,
					)
				),
				'cat'        => yf_sec_c( 'text', __( 'Post category (slug)', 'yalla-flora' ), '', array( 'help' => __( 'Empty: every category.', 'yalla-flora' ) ) ),
				'link_label' => yf_sec_t( __( 'Link text', 'yalla-flora' ), __( 'Read the journal', 'yalla-flora' ) ),
				'link'       => yf_sec_c( 'url', __( 'Link', 'yalla-flora' ), array(), array( 'help' => __( 'Empty: the posts page.', 'yalla-flora' ) ) ),
			),
		)
	);

	/* Rich text */
	yf_register_section(
		'rich-text',
		array(
			'title'    => __( 'Text', 'yalla-flora' ),
			'desc'     => __( 'A heading and text in the theme’s editorial style, with an optional drop cap.', 'yalla-flora' ),
			'icon'     => 'article',
			'eicon'    => 'eicon-text',
			'keywords' => array_merge( $kw, array( 'text', 'content', 'paragraph', 'about' ) ),
			'home'     => false,
			'controls' => yf_sec_heading( '', '', '' ) + array(
				'body'    => yf_sec_t( __( 'Text', 'yalla-flora' ), '<p>' . __( 'Write here. Short paragraphs read best on phones.', 'yalla-flora' ) . '</p>', 'richtext' ),
				'width'   => yf_sec_c(
					'select',
					__( 'Width', 'yalla-flora' ),
					'narrow',
					array(
						'options' => array(
							'narrow' => __( 'Narrow (for reading)', 'yalla-flora' ),
							'split'  => __( 'Heading beside the text', 'yalla-flora' ),
						),
					)
				),
				'dropcap' => yf_sec_c( 'toggle', __( 'Drop cap', 'yalla-flora' ), false ),
				'stem'    => yf_sec_c( 'toggle', __( 'Stem divider under the text', 'yalla-flora' ), false ),
			),
		)
	);

	/* Call to action */
	yf_register_section(
		'cta',
		array(
			'title'    => __( 'Call to action', 'yalla-flora' ),
			'desc'     => __( 'A heading and buttons on a coloured band, with a light botanical drawing.', 'yalla-flora' ),
			'icon'     => 'send',
			'eicon'    => 'eicon-call-to-action',
			'keywords' => array_merge( $kw, array( 'cta', 'call to action', 'contact', 'events', 'weddings' ) ),
			'tone'     => 'wine',
			'home'     => false,
			'controls' => yf_sec_heading( __( 'Events & weddings', 'yalla-flora' ), '', __( 'Planning {something} special?', 'yalla-flora' ), __( 'Weddings, riad dinners, hotel lobbies and office flowers every week. Tell us the date; we come back with a sketch and a price.', 'yalla-flora' ) ) + array(
				'btn1'     => yf_sec_t( __( 'First button', 'yalla-flora' ), __( 'Tell us about it', 'yalla-flora' ) ),
				'btn1_url' => yf_sec_c( 'url', __( 'First button link', 'yalla-flora' ), array(), array( 'help' => __( 'Empty: your WhatsApp number.', 'yalla-flora' ) ) ),
				'btn2'     => yf_sec_t( __( 'Second button', 'yalla-flora' ), '' ),
				'btn2_url' => yf_sec_c( 'url', __( 'Second button link', 'yalla-flora' ), array() ),
				'art'      => yf_sec_c(
					'select',
					__( 'Drawing', 'yalla-flora' ),
					'peony',
					array(
						'options' => array(
							''           => __( 'None', 'yalla-flora' ),
							'peony'      => __( 'Peony', 'yalla-flora' ),
							'rose'       => __( 'Rose', 'yalla-flora' ),
							'eucalyptus' => __( 'Eucalyptus', 'yalla-flora' ),
							'ranunculus' => __( 'Ranunculus', 'yalla-flora' ),
						),
					)
				),
			),
		)
	);
}
add_action( 'yf_sections_register', 'yf_sections_register_defaults', 5 );

/**
 * The shop's WhatsApp link (for buttons left empty).
 *
 * @return string
 */
function yf_sections_whatsapp_url() {
	$num = (string) yf_opt( 'store.whatsapp', '' );
	if ( '' === $num ) {
		$num = (string) yf_opt( 'store.phone', '' );
	}
	$num = preg_replace( '/\D+/', '', yf_phone( $num ) );
	return $num ? 'https://wa.me/' . $num : '';
}
