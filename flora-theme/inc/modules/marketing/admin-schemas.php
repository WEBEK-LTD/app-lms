<?php
/**
 * Marketing admin: what each collection is (titles, kinds), the form of an
 * item (sections of fields), the defaults of a new one, how a card sums it
 * up, and the clean-up of a posted item.
 *
 * Also loaded on the front end for popup previews, so it only defines functions.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * The collections as Flora Admin screens.
 *
 * @return array<string,array>
 */
function yf_mk_types() {
	return array(
		'flash'  => array(
			'view'     => 'flash',
			'title'    => __( 'Flash sales', 'yalla-flora' ),
			'singular' => __( 'flash sale', 'yalla-flora' ),
			'new'      => __( 'New flash sale', 'yalla-flora' ),
			'back'     => __( 'All flash sales', 'yalla-flora' ),
			'icon'     => 'timer',
			'order'    => 20,
			'prefix'   => 'f',
			'intro'    => __( 'A lower price for a few hours or days, with a countdown and, if you like, a set number of bouquets at that price.', 'yalla-flora' ),
			'empty'    => __( 'No flash sale yet. Plan one for Mother’s Day, the first peonies or a quiet Tuesday.', 'yalla-flora' ),
			'kinds'    => array(),
		),
		'gifts'  => array(
			'view'     => 'gifts',
			'title'    => __( 'Gifts & add-ons', 'yalla-flora' ),
			'singular' => __( 'gift rule', 'yalla-flora' ),
			'new'      => __( 'New rule', 'yalla-flora' ),
			'back'     => __( 'All gifts and add-ons', 'yalla-flora' ),
			'icon'     => 'heart',
			'order'    => 22,
			'prefix'   => 'g',
			'intro'    => __( 'Free gifts that join the basket by themselves, and paid extras — chocolates, a vase, a balloon — offered beside each bouquet.', 'yalla-flora' ),
			'empty'    => __( 'No gift or add-on yet. A hand-written card with every bouquet is a good start.', 'yalla-flora' ),
			'kinds'    => array(
				'gift'  => array( __( 'Free gift', 'yalla-flora' ), __( 'A candle, a card or chocolates at 0 when the basket qualifies.', 'yalla-flora' ), 'heart' ),
				'addon' => array( __( 'Paid add-ons', 'yalla-flora' ), __( 'Small extras the client can tick on the bouquet’s page.', 'yalla-flora' ), 'plus' ),
			),
		),
		'offers' => array(
			'view'     => 'offers',
			'title'    => __( 'Offers', 'yalla-flora' ),
			'singular' => __( 'offer', 'yalla-flora' ),
			'new'      => __( 'New offer', 'yalla-flora' ),
			'back'     => __( 'All offers', 'yalla-flora' ),
			'icon'     => 'percent',
			'order'    => 24,
			'prefix'   => 'o',
			'intro'    => __( 'Bundles, buy X get Y, quantity tiers, spend & save, free delivery, a first-order welcome and coupons shown as tickets.', 'yalla-flora' ),
			'empty'    => __( 'No offer yet. Free delivery over an amount is the one clients notice most.', 'yalla-flora' ),
			'kinds'    => function_exists( 'yf_offer_kinds' ) ? yf_offer_kinds() : array(),
		),
		'popups' => array(
			'view'     => 'popups',
			'title'    => __( 'Popups', 'yalla-flora' ),
			'singular' => __( 'popup', 'yalla-flora' ),
			'new'      => __( 'New popup', 'yalla-flora' ),
			'back'     => __( 'All popups', 'yalla-flora' ),
			'icon'     => 'megaphone',
			'order'    => 26,
			'prefix'   => 'p',
			'intro'    => __( 'A word at the right moment: an offer, a code for a first order, the Mother’s Day cut-off, a gentle reminder of a basket.', 'yalla-flora' ),
			'empty'    => __( 'No popup yet. Start with a coupon reveal for first-time visitors.', 'yalla-flora' ),
			'kinds'    => function_exists( 'yf_popup_types' ) ? yf_popup_types() : array(),
		),
	);
}

/**
 * Targeting fields shared by flash sales, gifts and offers.
 *
 * @param string $label Label of the "applies to" control.
 * @param array  $show  Optional condition for the whole group.
 * @return array
 */
function yf_mk_target_fields( $label, $show = null ) {
	$target = array(
		'key'     => 'target',
		'type'    => 'seg',
		'label'   => $label,
		'options' => array(
			'all'        => __( 'Every product', 'yalla-flora' ),
			'products'   => __( 'Some products', 'yalla-flora' ),
			'categories' => __( 'Categories', 'yalla-flora' ),
		),
		'default' => 'all',
	);
	if ( $show ) {
		$target['show'] = $show;
	}
	return array(
		$target,
		array(
			'key'   => 'products',
			'type'  => 'posts',
			'label' => __( 'Products', 'yalla-flora' ),
			'show'  => array( 'target', array( 'products' ) ),
		),
		array(
			'key'   => 'cats',
			'type'  => 'cats',
			'label' => __( 'Categories', 'yalla-flora' ),
			'desc'  => __( 'Their sub-categories are included.', 'yalla-flora' ),
			'show'  => array( 'target', array( 'categories' ) ),
		),
	);
}

/**
 * Schedule fields.
 *
 * @return array
 */
function yf_mk_schedule_fields() {
	$tz = wp_timezone_string();
	return array(
		array(
			'key'   => 'start',
			'type'  => 'datetime',
			/* translators: %s: time zone */
			'label' => __( 'Starts', 'yalla-flora' ),
			/* translators: %s: time zone */
			'desc'  => sprintf( __( 'Empty: as soon as it is switched on. Shop time (%s).', 'yalla-flora' ), $tz ),
		),
		array(
			'key'   => 'end',
			'type'  => 'datetime',
			'label' => __( 'Ends', 'yalla-flora' ),
			'desc'  => __( 'Empty: until you switch it off.', 'yalla-flora' ),
		),
	);
}

/**
 * The form of an item: sections of fields.
 *
 * @param string $type Collection.
 * @param string $kind Kind (gifts, offers, popups).
 * @return array<int,array{title:string,desc?:string,fields:array}>
 */
function yf_mk_schema( $type, $kind = '' ) {
	$cur = function_exists( 'get_woocommerce_currency' ) ? get_woocommerce_currency() : '';
	switch ( $type ) {
		case 'flash':
			return array(
				array(
					'title'  => __( 'The sale', 'yalla-flora' ),
					'fields' => array(
						array( 'key' => 'name', 'type' => 'i18n', 'label' => __( 'Name', 'yalla-flora' ), 'desc' => __( 'Shown to clients above the countdown.', 'yalla-flora' ), 'placeholder' => __( 'Mother’s Day roses', 'yalla-flora' ) ),
						array( 'key' => 'discount', 'type' => 'seg', 'label' => __( 'Discount', 'yalla-flora' ), 'options' => array( 'percent' => __( 'Percentage', 'yalla-flora' ), 'fixed' => __( 'Amount off', 'yalla-flora' ), 'price' => __( 'Fixed price', 'yalla-flora' ) ), 'default' => 'percent' ),
						array( 'key' => 'amount', 'type' => 'number', 'step' => '0.01', 'min' => 0, 'label' => __( 'Value', 'yalla-flora' ), 'desc' => __( 'A percentage (1–95), or an amount in your shop currency. A fixed price applies only to products that cost more.', 'yalla-flora' ), 'unit' => '% / ' . $cur ),
					),
				),
				array(
					'title'  => __( 'Bouquets in the sale', 'yalla-flora' ),
					'fields' => yf_mk_target_fields( __( 'Applies to', 'yalla-flora' ) ),
				),
				array(
					'title'  => __( 'When', 'yalla-flora' ),
					'fields' => array_merge(
						yf_mk_schedule_fields(),
						array(
							array( 'key' => 'limit', 'type' => 'number', 'min' => 0, 'label' => __( 'Units at this price', 'yalla-flora' ), 'desc' => __( '“Only 20 bouquets at this price”. 0 for no limit. The sale ends when they are sold.', 'yalla-flora' ), 'unit' => __( 'units', 'yalla-flora' ) ),
							array( 'key' => 'reset_sold', 'type' => 'toggle', 'label' => __( 'Start the count again', 'yalla-flora' ), 'desc' => __( 'Sets the units sold back to 0 when you save.', 'yalla-flora' ), 'default' => false ),
						)
					),
				),
				array(
					'title'  => __( 'How it looks', 'yalla-flora' ),
					'fields' => array(
						array( 'key' => 'badge', 'type' => 'i18n', 'label' => __( 'Ribbon text', 'yalla-flora' ), 'desc' => __( 'On product cards and around the seal. Empty: the discount, like “−20%”.', 'yalla-flora' ), 'placeholder' => __( 'Flash sale', 'yalla-flora' ) ),
						array( 'key' => 'countdown_product', 'type' => 'toggle', 'label' => __( 'Countdown on the product page', 'yalla-flora' ), 'default' => true ),
						array( 'key' => 'countdown_card', 'type' => 'toggle', 'label' => __( 'Countdown on product cards', 'yalla-flora' ), 'desc' => __( 'In the last seven days of the sale.', 'yalla-flora' ), 'default' => true ),
						array( 'key' => 'meter', 'type' => 'toggle', 'label' => __( 'Show units left', 'yalla-flora' ), 'desc' => __( '“Only 7 left at this price”, when there is a limit.', 'yalla-flora' ), 'default' => true ),
						array( 'key' => 'band_style', 'type' => 'seg', 'label' => __( 'Band colour', 'yalla-flora' ), 'desc' => __( 'For the [yf_flash_sale] band and the page-builder section.', 'yalla-flora' ), 'options' => array( 'wine' => __( 'Wine', 'yalla-flora' ), 'blush' => __( 'Blush', 'yalla-flora' ), 'paper' => __( 'Linen', 'yalla-flora' ), 'moss' => __( 'Moss', 'yalla-flora' ) ), 'default' => 'wine' ),
						array( 'key' => 'band_heading', 'type' => 'i18n', 'label' => __( 'Band heading', 'yalla-flora' ), 'desc' => __( 'Put one word in {braces} for the italic accent.', 'yalla-flora' ), 'placeholder' => __( 'Roses for {her}, until Sunday', 'yalla-flora' ) ),
						array( 'key' => 'band_text', 'type' => 'i18n_area', 'label' => __( 'Band text', 'yalla-flora' ), 'rows' => 2 ),
					),
				),
			);

		case 'gifts':
			if ( 'addon' === $kind ) {
				return array(
					array(
						'title'  => __( 'The extras', 'yalla-flora' ),
						'fields' => array(
							array( 'key' => 'name', 'type' => 'i18n', 'label' => __( 'Heading on the product page', 'yalla-flora' ), 'placeholder' => __( 'Add a little {more}', 'yalla-flora' ) ),
							array( 'key' => 'note', 'type' => 'i18n', 'label' => __( 'Small line under it', 'yalla-flora' ), 'placeholder' => __( 'Tucked in beside your bouquet, delivered together.', 'yalla-flora' ) ),
							array( 'key' => 'addons', 'type' => 'posts', 'label' => __( 'Add-on products', 'yalla-flora' ), 'desc' => __( 'Simple products: chocolates, a vase, a balloon, a teddy. Tick “Gift only” on a product to keep it out of the shop.', 'yalla-flora' ), 'max' => 8 ),
						),
					),
					array(
						'title'  => __( 'Offered with', 'yalla-flora' ),
						'fields' => yf_mk_target_fields( __( 'Bouquets', 'yalla-flora' ) ),
					),
					array(
						'title'  => __( 'When', 'yalla-flora' ),
						'fields' => yf_mk_schedule_fields(),
					),
				);
			}
			return array(
				array(
					'title'  => __( 'The gift', 'yalla-flora' ),
					'fields' => array(
						array( 'key' => 'name', 'type' => 'i18n', 'label' => __( 'Name', 'yalla-flora' ), 'desc' => __( 'Shown on the gift line in the basket and the order.', 'yalla-flora' ), 'placeholder' => __( 'With our compliments', 'yalla-flora' ) ),
						array( 'key' => 'gifts', 'type' => 'posts', 'label' => __( 'Gift products', 'yalla-flora' ), 'desc' => __( 'Any product. Tick “Gift only” on it (Products › Edit) to hide it from the shop.', 'yalla-flora' ), 'max' => 6 ),
						array( 'key' => 'mode', 'type' => 'seg', 'label' => __( 'How it is given', 'yalla-flora' ), 'options' => array( 'auto' => __( 'Added by itself', 'yalla-flora' ), 'choose' => __( 'Client chooses one', 'yalla-flora' ) ), 'default' => 'auto' ),
						array( 'key' => 'limit', 'type' => 'number', 'min' => 0, 'max' => 6, 'label' => __( 'Gifts per order', 'yalla-flora' ), 'desc' => __( '0 gives every gift listed (when added by itself).', 'yalla-flora' ), 'default' => 1 ),
					),
				),
				array(
					'title'  => __( 'Conditions', 'yalla-flora' ),
					'fields' => array_merge(
						yf_mk_target_fields( __( 'For baskets with', 'yalla-flora' ) ),
						array(
							array( 'key' => 'min_subtotal', 'type' => 'money', 'min' => 0, 'label' => __( 'Minimum spend', 'yalla-flora' ), 'desc' => __( 'On the products above. 0 for none.', 'yalla-flora' ) ),
							array( 'key' => 'min_qty', 'type' => 'number', 'min' => 0, 'label' => __( 'Minimum items', 'yalla-flora' ), 'unit' => __( 'items', 'yalla-flora' ) ),
						),
						yf_mk_schedule_fields()
					),
				),
				array(
					'title'  => __( 'Words', 'yalla-flora' ),
					'fields' => array(
						array( 'key' => 'notice', 'type' => 'i18n', 'label' => __( 'Note on the product page', 'yalla-flora' ), 'desc' => __( 'On a card tag under the button. Empty: written for you.', 'yalla-flora' ), 'placeholder' => __( 'Comes with a free hand-written card and a mini chocolate box', 'yalla-flora' ) ),
						array( 'key' => 'progress', 'type' => 'i18n', 'label' => __( 'Progress line in the basket', 'yalla-flora' ), 'desc' => __( 'Use {amount} and {gift}. Empty: written for you.', 'yalla-flora' ), 'placeholder' => __( 'Add {amount} more to receive a free {gift}', 'yalla-flora' ) ),
					),
				),
			);

		case 'offers':
			$show = array(
				'key'     => 'show',
				'type'    => 'multi',
				'label'   => __( 'Show it', 'yalla-flora' ),
				'options' => array(
					'badge'  => __( 'Ribbon on product cards', 'yalla-flora' ),
					'block'  => __( 'Block on the product page', 'yalla-flora' ),
					'banner' => __( 'Banner in the basket', 'yalla-flora' ),
				),
			);
			$main = array(
				array( 'key' => 'title', 'type' => 'text', 'label' => __( 'Internal name', 'yalla-flora' ), 'desc' => __( 'Only you see it.', 'yalla-flora' ) ),
				array( 'key' => 'label', 'type' => 'i18n', 'label' => __( 'Label', 'yalla-flora' ), 'desc' => __( 'On the ribbon, the block and the discount line in the basket.', 'yalla-flora' ) ),
				array( 'key' => 'text', 'type' => 'i18n', 'label' => __( 'Short text', 'yalla-flora' ), 'desc' => __( 'Empty: written for you from the offer.', 'yalla-flora' ) ),
			);
			$disc = array(
				array( 'key' => 'discount', 'type' => 'seg', 'label' => __( 'Discount', 'yalla-flora' ), 'options' => array( 'percent' => __( 'Percentage', 'yalla-flora' ), 'fixed' => __( 'Amount off', 'yalla-flora' ) ), 'default' => 'percent' ),
				array( 'key' => 'amount', 'type' => 'number', 'step' => '0.01', 'min' => 0, 'label' => __( 'Value', 'yalla-flora' ), 'unit' => '% / ' . $cur ),
			);
			$rules = array();
			switch ( $kind ) {
				case 'bundle':
					$rules = array_merge(
						yf_mk_target_fields( __( 'On the page of', 'yalla-flora' ) ),
						array( array( 'key' => 'items', 'type' => 'posts', 'label' => __( 'Bought together with', 'yalla-flora' ), 'desc' => __( 'One to three simple products: a vase, chocolates, a card.', 'yalla-flora' ), 'max' => 3 ) ),
						$disc
					);
					break;
				case 'bxgy':
					$rules = array_merge(
						yf_mk_target_fields( __( 'Buy', 'yalla-flora' ) ),
						array(
							array( 'key' => 'buy_qty', 'type' => 'number', 'min' => 1, 'label' => __( 'Buy', 'yalla-flora' ), 'unit' => __( 'items', 'yalla-flora' ), 'default' => 2 ),
							array( 'key' => 'get', 'type' => 'seg', 'label' => __( 'Get', 'yalla-flora' ), 'options' => array( 'same' => __( 'More of the same', 'yalla-flora' ), 'other' => __( 'Other products', 'yalla-flora' ) ), 'default' => 'same' ),
							array( 'key' => 'get_products', 'type' => 'posts', 'label' => __( 'Products given', 'yalla-flora' ), 'show' => array( 'get', array( 'other' ) ), 'max' => 6 ),
							array( 'key' => 'get_qty', 'type' => 'number', 'min' => 1, 'label' => __( 'Get', 'yalla-flora' ), 'unit' => __( 'items', 'yalla-flora' ), 'default' => 1 ),
							array( 'key' => 'get_pct', 'type' => 'number', 'min' => 1, 'max' => 100, 'label' => __( 'At', 'yalla-flora' ), 'desc' => __( '100% off means free. The cheapest items are the ones given.', 'yalla-flora' ), 'unit' => __( '% off', 'yalla-flora' ), 'default' => 100 ),
						)
					);
					break;
				case 'tiers':
					$rules = array_merge(
						yf_mk_target_fields( __( 'Applies to', 'yalla-flora' ) ),
						array(
							array(
								'key'       => 'tiers',
								'type'      => 'rows',
								'label'     => __( 'Tiers', 'yalla-flora' ),
								'desc'      => __( 'Counted per product: three of the same bouquet reach “3+”.', 'yalla-flora' ),
								'add_label' => __( 'Add a tier', 'yalla-flora' ),
								'cols'      => array(
									array( 'key' => 'qty', 'label' => __( 'From (items)', 'yalla-flora' ), 'type' => 'number' ),
									array( 'key' => 'pct', 'label' => __( 'Discount', 'yalla-flora' ), 'type' => 'number', 'unit' => '%' ),
								),
							),
						)
					);
					break;
				case 'spend':
					$rules = array_merge(
						yf_mk_target_fields( __( 'Counts', 'yalla-flora' ) ),
						array(
							array(
								'key'       => 'steps',
								'type'      => 'rows',
								'label'     => __( 'Steps', 'yalla-flora' ),
								'desc'      => __( 'The highest step reached applies.', 'yalla-flora' ),
								'add_label' => __( 'Add a step', 'yalla-flora' ),
								'cols'      => array(
									array( 'key' => 'min', 'label' => __( 'Basket from', 'yalla-flora' ), 'type' => 'number', 'unit' => $cur ),
									array( 'key' => 'type', 'label' => __( 'Discount', 'yalla-flora' ), 'type' => 'select', 'options' => array( 'percent' => __( 'Percentage', 'yalla-flora' ), 'fixed' => __( 'Amount off', 'yalla-flora' ) ) ),
									array( 'key' => 'amount', 'label' => __( 'Value', 'yalla-flora' ), 'type' => 'number' ),
								),
							),
						)
					);
					break;
				case 'freeship':
					$rules = array_merge(
						yf_mk_target_fields( __( 'Counts', 'yalla-flora' ) ),
						array( array( 'key' => 'min_subtotal', 'type' => 'money', 'min' => 0, 'label' => __( 'Free delivery from', 'yalla-flora' ), 'desc' => __( 'Every delivery rate becomes free once the basket reaches it.', 'yalla-flora' ) ) )
					);
					break;
				case 'first':
					$rules = array_merge(
						array( array( 'type' => 'note', 'label' => __( 'Who gets it', 'yalla-flora' ), 'desc' => __( 'Signed-in clients without an order, and guests whose checkout email has none.', 'yalla-flora' ) ) ),
						$disc,
						array( array( 'key' => 'min_subtotal', 'type' => 'money', 'min' => 0, 'label' => __( 'Minimum basket', 'yalla-flora' ) ) ),
						yf_mk_target_fields( __( 'Counts', 'yalla-flora' ) )
					);
					break;
				case 'coupons':
					$rules = array_merge(
						array( array( 'key' => 'coupons', 'type' => 'posts', 'source' => 'coupon', 'label' => __( 'Coupons', 'yalla-flora' ), 'desc' => __( 'Made in WooCommerce › Marketing › Coupons. Expired or used-up ones hide by themselves.', 'yalla-flora' ), 'max' => 4 ) ),
						yf_mk_target_fields( __( 'On the page of', 'yalla-flora' ) )
					);
					break;
			}
			return array(
				array(
					'title'  => __( 'The offer', 'yalla-flora' ),
					'fields' => $main,
				),
				array(
					'title'  => __( 'Rules', 'yalla-flora' ),
					'fields' => $rules,
				),
				array(
					'title'  => __( 'When and where', 'yalla-flora' ),
					'fields' => array_merge( yf_mk_schedule_fields(), array( $show ) ),
				),
			);

		case 'popups':
			$types   = array();
			$layouts = array(
				'modal'     => __( 'Centred', 'yalla-flora' ),
				'side'      => __( 'Side panel', 'yalla-flora' ),
				'editorial' => __( 'Full screen', 'yalla-flora' ),
				'corner'    => __( 'Corner card', 'yalla-flora' ),
				'bar'       => __( 'Bottom bar', 'yalla-flora' ),
			);
			foreach ( yf_popup_types() as $k => $t ) {
				$types[ $k ] = $t[0];
			}
			$langs = array();
			foreach ( yf_langs() as $code => $l ) {
				$langs[ $code ] = $l['native'];
			}
			return array(
				array(
					'title'  => __( 'Content', 'yalla-flora' ),
					'fields' => array(
						array( 'key' => 'title', 'type' => 'text', 'label' => __( 'Internal name', 'yalla-flora' ), 'desc' => __( 'Only you see it.', 'yalla-flora' ) ),
						array( 'key' => 'type', 'type' => 'select', 'label' => _x( 'Type', 'kind of popup', 'yalla-flora' ), 'options' => $types, 'default' => 'promo' ),
						array( 'key' => 'layout', 'type' => 'look', 'label' => __( 'Layout', 'yalla-flora' ), 'options' => $layouts, 'default' => 'modal' ),
						array( 'key' => 'image', 'type' => 'image', 'label' => __( 'Photo', 'yalla-flora' ), 'desc' => __( 'Your ad or your own photo; portrait works best. Without one, your flowers stand there.', 'yalla-flora' ), 'show' => array( 'type', array( 'ad', 'promo', 'coupon', 'newsletter', 'announcement', 'exit_cart' ) ) ),
						array( 'key' => 'image_m', 'type' => 'image', 'label' => __( 'Photo for phones', 'yalla-flora' ), 'desc' => __( 'Optional, taller than wide. Empty: the same picture.', 'yalla-flora' ), 'show' => array( 'type', array( 'ad' ) ) ),
						array( 'key' => 'art', 'type' => 'seg', 'label' => __( 'Without a photo', 'yalla-flora' ), 'options' => array( 'auto' => __( 'Your flowers', 'yalla-flora' ), 'none' => __( 'Words only', 'yalla-flora' ) ), 'default' => 'auto', 'show' => array( 'type', array( 'promo', 'coupon', 'newsletter', 'announcement', 'exit_cart', 'app' ) ) ),
						array( 'key' => 'flower', 'type' => 'posts', 'max' => 1, 'label' => __( 'Which flowers', 'yalla-flora' ), 'desc' => __( 'Empty: your best seller.', 'yalla-flora' ), 'show' => array( 'type', array( 'promo', 'coupon', 'newsletter', 'announcement', 'app' ) ) ),
						array( 'key' => 'eyebrow', 'type' => 'i18n', 'label' => __( 'Small line above', 'yalla-flora' ), 'placeholder' => __( 'No. 01 — For first orders', 'yalla-flora' ), 'show' => array( 'type', array( 'promo', 'sale', 'coupon', 'newsletter', 'announcement', 'exit_cart', 'app' ) ) ),
						array( 'key' => 'heading', 'type' => 'i18n', 'label' => __( 'Heading', 'yalla-flora' ), 'desc' => __( 'Words in {braces} stand out. For a picture ad this is what screen readers say.', 'yalla-flora' ), 'placeholder' => __( 'A little {welcome}', 'yalla-flora' ) ),
						array( 'key' => 'text', 'type' => 'i18n_area', 'label' => __( 'Text', 'yalla-flora' ), 'rows' => 3, 'show' => array( 'type', array( 'promo', 'sale', 'coupon', 'newsletter', 'announcement', 'exit_cart', 'app' ) ) ),
						array( 'key' => 'button', 'type' => 'i18n', 'label' => __( 'Button', 'yalla-flora' ), 'placeholder' => __( 'See the bouquets', 'yalla-flora' ), 'show' => array( 'type', array( 'promo', 'sale', 'coupon', 'newsletter', 'announcement', 'exit_cart' ) ) ),
						array( 'key' => 'url', 'type' => 'url', 'label' => __( 'Link', 'yalla-flora' ), 'show' => array( 'type', array( 'promo', 'sale', 'announcement', 'ad' ) ) ),
						array( 'key' => 'products', 'type' => 'posts', 'label' => __( 'Bouquets', 'yalla-flora' ), 'max' => 4, 'show' => array( 'type', array( 'sale' ) ) ),
					),
				),
				array(
					'title'  => __( 'Sign-up', 'yalla-flora' ),
					'desc'   => __( 'For coupon reveals and newsletters. Sign-ups are kept under Popups › Leads with the consent the person agreed to.', 'yalla-flora' ),
					'show'   => array( 'type', array( 'coupon', 'newsletter' ) ),
					'fields' => array(
						array( 'key' => 'capture', 'type' => 'seg', 'label' => __( 'Ask for', 'yalla-flora' ), 'options' => array( 'email' => __( 'Email', 'yalla-flora' ), 'whatsapp' => __( 'WhatsApp', 'yalla-flora' ), 'either' => __( 'Either', 'yalla-flora' ) ), 'default' => 'email', 'show' => array( 'type', array( 'coupon' ) ) ),
						array( 'key' => 'coupon', 'type' => 'posts', 'source' => 'coupon', 'max' => 1, 'label' => __( 'Coupon', 'yalla-flora' ), 'show' => array( 'type', array( 'coupon' ) ) ),
						array( 'key' => 'coupon_mode', 'type' => 'seg', 'label' => __( 'Code given', 'yalla-flora' ), 'options' => array( 'fixed' => __( 'This coupon', 'yalla-flora' ), 'unique' => __( 'A single-use copy', 'yalla-flora' ) ), 'desc' => __( 'A copy works once, for that person only.', 'yalla-flora' ), 'default' => 'fixed', 'show' => array( 'type', array( 'coupon' ) ) ),
						array( 'key' => 'coupon_days', 'type' => 'number', 'min' => 1, 'max' => 365, 'label' => __( 'Copy valid for', 'yalla-flora' ), 'unit' => __( 'days', 'yalla-flora' ), 'default' => 14, 'show' => array( 'coupon_mode', array( 'unique' ) ) ),
						array( 'key' => 'consent', 'type' => 'i18n_area', 'rows' => 2, 'label' => __( 'Consent sentence', 'yalla-flora' ), 'desc' => __( 'Beside the checkbox. Empty: a clear sentence with your shop’s name.', 'yalla-flora' ) ),
						array( 'key' => 'success', 'type' => 'i18n', 'label' => __( 'Thank-you heading', 'yalla-flora' ), 'placeholder' => __( 'Your code is ready', 'yalla-flora' ) ),
						array( 'key' => 'success_text', 'type' => 'i18n', 'label' => __( 'Thank-you text', 'yalla-flora' ) ),
					),
				),
				array(
					'title'  => __( 'When it opens', 'yalla-flora' ),
					'fields' => array(
						array( 'key' => 'trigger', 'type' => 'select', 'label' => __( 'Opens', 'yalla-flora' ), 'options' => array( 'delay' => __( 'After a few seconds', 'yalla-flora' ), 'scroll' => __( 'After scrolling down', 'yalla-flora' ), 'exit' => __( 'When leaving (computers)', 'yalla-flora' ), 'cart' => __( 'After adding to the basket', 'yalla-flora' ), 'click' => __( 'On a click only', 'yalla-flora' ) ), 'default' => 'delay' ),
						array( 'key' => 'delay', 'type' => 'number', 'min' => 0, 'max' => 600, 'label' => __( 'Seconds', 'yalla-flora' ), 'unit' => _x( 's', 'seconds', 'yalla-flora' ), 'default' => 6, 'show' => array( 'trigger', array( 'delay' ) ) ),
						array( 'key' => 'scroll', 'type' => 'number', 'min' => 5, 'max' => 100, 'label' => __( 'Down the page', 'yalla-flora' ), 'unit' => '%', 'default' => 40, 'show' => array( 'trigger', array( 'scroll' ) ) ),
						array( 'key' => 'frequency', 'type' => 'seg', 'label' => __( 'How often', 'yalla-flora' ), 'options' => array( 'every' => __( 'Every visit', 'yalla-flora' ), 'session' => __( 'Once a visit', 'yalla-flora' ), 'days' => __( 'Every few days', 'yalla-flora' ), 'closed' => __( 'Until closed', 'yalla-flora' ) ), 'default' => 'session' ),
						array( 'key' => 'days', 'type' => 'number', 'min' => 1, 'max' => 365, 'label' => __( 'Days between', 'yalla-flora' ), 'unit' => __( 'days', 'yalla-flora' ), 'default' => 7, 'show' => array( 'frequency', array( 'days' ) ) ),
						array( 'type' => 'note', 'label' => __( 'Any link can open it:', 'yalla-flora' ), 'desc' => __( 'copy “Open with” from beside the save button, and give it to any button or link as an attribute.', 'yalla-flora' ) ),
					),
				),
				array(
					'title'  => __( 'Who sees it', 'yalla-flora' ),
					'fields' => array(
						array( 'key' => 'pages', 'type' => 'multi', 'label' => __( 'Pages', 'yalla-flora' ), 'options' => array( 'all' => __( 'Everywhere', 'yalla-flora' ), 'front' => __( 'Home page', 'yalla-flora' ), 'shop' => __( 'Shop', 'yalla-flora' ), 'product' => __( 'Product pages', 'yalla-flora' ), 'category' => __( 'Categories', 'yalla-flora' ), 'cart' => __( 'Basket', 'yalla-flora' ), 'ids' => __( 'Chosen pages', 'yalla-flora' ) ), 'default' => array( 'all' ) ),
						array( 'key' => 'page_ids', 'type' => 'posts', 'source' => 'page', 'label' => __( 'Chosen pages', 'yalla-flora' ), 'max' => 20 ),
						array( 'key' => 'devices', 'type' => 'multi', 'label' => __( 'Devices', 'yalla-flora' ), 'options' => array( 'desktop' => __( 'Computers', 'yalla-flora' ), 'tablet' => __( 'Tablets', 'yalla-flora' ), 'mobile' => __( 'Phones', 'yalla-flora' ) ), 'default' => array( 'desktop', 'tablet', 'mobile' ) ),
						array( 'key' => 'langs', 'type' => 'multi', 'label' => __( 'Languages', 'yalla-flora' ), 'desc' => __( 'None ticked: every language.', 'yalla-flora' ), 'options' => $langs ),
						array( 'key' => 'auth', 'type' => 'seg', 'label' => __( 'Accounts', 'yalla-flora' ), 'options' => array( 'any' => __( 'Everyone', 'yalla-flora' ), 'out' => __( 'Signed out', 'yalla-flora' ), 'in' => _x( 'Signed in', 'visitors', 'yalla-flora' ) ), 'default' => 'any' ),
						array( 'key' => 'visitor', 'type' => 'seg', 'label' => __( 'Visitors', 'yalla-flora' ), 'options' => array( 'any' => __( 'Everyone', 'yalla-flora' ), 'new' => __( 'First visit', 'yalla-flora' ), 'returning' => __( 'Returning', 'yalla-flora' ) ), 'default' => 'any' ),
						array( 'key' => 'cart_min', 'type' => 'money', 'min' => 0, 'label' => __( 'Basket from', 'yalla-flora' ), 'desc' => __( '0 for any.', 'yalla-flora' ) ),
						array( 'key' => 'cart_max', 'type' => 'money', 'min' => 0, 'label' => __( 'Basket up to', 'yalla-flora' ), 'desc' => __( '0 for any.', 'yalla-flora' ) ),
					),
				),
				array(
					'title'  => __( 'Schedule', 'yalla-flora' ),
					'fields' => yf_mk_schedule_fields(),
				),
			);
	}
	return array();
}

/**
 * Defaults of a new item.
 *
 * @param string $type Collection.
 * @param string $kind Kind.
 * @return array
 */
function yf_mk_new_item( $type, $kind = '' ) {
	$main = yf_default_lang();
	switch ( $type ) {
		case 'flash':
			return yf_flash_normalize( array( 'enabled' => false ) );
		case 'gifts':
			$r = yf_gift_normalize( array( 'kind' => 'addon' === $kind ? 'addon' : 'gift' ) );
			if ( 'addon' === $r['kind'] ) {
				$r['target'] = 'all';
			}
			return $r;
		case 'offers':
			$o = yf_offer_normalize( array( 'kind' => $kind ) );
			if ( 'tiers' === $o['kind'] ) {
				$o['tiers'] = array(
					array( 'qty' => 2, 'pct' => 10 ),
					array( 'qty' => 3, 'pct' => 15 ),
				);
			}
			if ( 'spend' === $o['kind'] ) {
				$o['steps'] = array( array( 'min' => 500, 'type' => 'percent', 'amount' => 10 ) );
			}
			if ( 'freeship' === $o['kind'] ) {
				$o['min_subtotal'] = 400;
				$o['show']         = array( 'banner' );
			}
			if ( 'bxgy' === $o['kind'] || 'spend' === $o['kind'] ) {
				$o['show'] = array( 'block', 'banner' );
			}
			if ( 'first' === $o['kind'] ) {
				$o['show'] = array( 'block' );
			}
			return $o;
		case 'popups':
			$p           = yf_popup_normalize( array( 'type' => $kind ) );
			$p['layout'] = 'announcement' === $p['type'] ? 'bar' : ( 'exit_cart' === $p['type'] ? 'side' : 'modal' );
			if ( 'exit_cart' === $p['type'] ) {
				$p['trigger'] = 'exit';
				$p['pages']   = array( 'all' );
			}
			if ( 'coupon' === $p['type'] ) {
				$p['visitor'] = 'new';
				$p['auth']    = 'out';
				$p['heading'] = array( $main => __( 'A little {welcome}', 'yalla-flora' ) );
			}
			return $p;
	}
	return array();
}

/**
 * Cleans a posted item against its form.
 *
 * @param string $type Collection.
 * @param array  $in   Posted item[].
 * @param array  $old  Stored item (kept keys: id, kind, created, …).
 * @return array
 */
function yf_mk_clean_item( $type, array $in, array $old = array() ) {
	$kind = (string) ( $old['kind'] ?? '' );
	if ( 'popups' === $type ) {
		$kind = isset( $in['type'] ) ? sanitize_key( $in['type'] ) : (string) ( $old['type'] ?? 'promo' );
	}
	$out            = $old;
	$out['enabled'] = isset( $in['enabled'] ) && '1' === (string) $in['enabled'];
	foreach ( yf_mk_schema( $type, $kind ) as $sec ) {
		foreach ( (array) $sec['fields'] as $f ) {
			if ( empty( $f['key'] ) || 'note' === ( $f['type'] ?? '' ) ) {
				continue;
			}
			$out[ $f['key'] ] = yf_mk_field_clean( $f, $in[ $f['key'] ] ?? null );
		}
	}
	if ( '' !== $kind && 'popups' !== $type ) {
		$out['kind'] = $kind;
	}
	$out['updated'] = time();
	if ( empty( $out['created'] ) ) {
		$out['created'] = time();
	}
	return $out;
}

/**
 * Problems that keep an item from going live.
 *
 * @param string $type Collection.
 * @param array  $item Cleaned item.
 * @return string[]
 */
function yf_mk_problems( $type, array $item ) {
	$p     = array();
	$start = yf_marketing_ts( $item['start'] ?? '' );
	$end   = yf_marketing_ts( $item['end'] ?? '' );
	if ( $start && $end && $end <= $start ) {
		$p[] = __( 'The end comes before the start.', 'yalla-flora' );
	}
	if ( isset( $item['target'] ) && 'products' === $item['target'] && empty( $item['products'] ) ) {
		$p[] = __( 'Choose at least one product, or apply it to every product.', 'yalla-flora' );
	}
	if ( isset( $item['target'] ) && 'categories' === $item['target'] && empty( $item['cats'] ) ) {
		$p[] = __( 'Choose at least one category.', 'yalla-flora' );
	}
	switch ( $type ) {
		case 'flash':
			if ( 'percent' === $item['discount'] && ( $item['amount'] < 1 || $item['amount'] > 95 ) ) {
				$p[] = __( 'A percentage between 1 and 95, please.', 'yalla-flora' );
			} elseif ( $item['amount'] <= 0 && 'price' !== $item['discount'] ) {
				$p[] = __( 'Give the discount a value.', 'yalla-flora' );
			}
			break;
		case 'gifts':
			if ( 'addon' === ( $item['kind'] ?? '' ) ) {
				if ( empty( $item['addons'] ) ) {
					$p[] = __( 'Choose at least one add-on product.', 'yalla-flora' );
				}
			} elseif ( empty( $item['gifts'] ) ) {
				$p[] = __( 'Choose the gift product.', 'yalla-flora' );
			}
			break;
		case 'offers':
			$k = $item['kind'] ?? '';
			if ( 'bundle' === $k && empty( $item['items'] ) ) {
				$p[] = __( 'Choose what is bought together.', 'yalla-flora' );
			}
			if ( 'bxgy' === $k && 'other' === $item['get'] && empty( $item['get_products'] ) ) {
				$p[] = __( 'Choose the products given.', 'yalla-flora' );
			}
			if ( 'tiers' === $k && empty( yf_offer_normalize( $item )['tiers'] ) ) {
				$p[] = __( 'Add a tier from 2 items with a discount under 100%.', 'yalla-flora' );
			}
			if ( 'spend' === $k && empty( yf_offer_normalize( $item )['steps'] ) ) {
				$p[] = __( 'Add a step with an amount and a discount.', 'yalla-flora' );
			}
			if ( 'coupons' === $k && empty( $item['coupons'] ) ) {
				$p[] = __( 'Choose at least one coupon.', 'yalla-flora' );
			}
			if ( in_array( $k, array( 'bundle', 'first' ), true ) && 'percent' === $item['discount'] && $item['amount'] > 90 ) {
				$p[] = __( 'A percentage up to 90, please.', 'yalla-flora' );
			}
			break;
		case 'popups':
			if ( 'coupon' === $item['type'] && empty( $item['coupon'] ) ) {
				$p[] = __( 'Choose the coupon to reveal.', 'yalla-flora' );
			}
			if ( 'sale' === $item['type'] && empty( $item['products'] ) ) {
				$p[] = __( 'Choose the bouquets to show.', 'yalla-flora' );
			}
			if ( 'ad' === $item['type'] && empty( $item['image'] ) ) {
				$p[] = __( 'Choose the picture of your ad.', 'yalla-flora' );
			}
			if ( 'app' === $item['type'] && function_exists( 'yf_app_has_store' ) && ! yf_app_has_store() ) {
				$p[] = __( 'It shows once the app has a store link: Flora Admin › App.', 'yalla-flora' );
			}
			if ( in_array( 'ids', (array) $item['pages'], true ) && empty( $item['page_ids'] ) && ! in_array( 'all', (array) $item['pages'], true ) ) {
				$p[] = __( 'Choose the pages, or another place to show it.', 'yalla-flora' );
			}
			if ( empty( $item['devices'] ) ) {
				$p[] = __( 'Tick at least one kind of device.', 'yalla-flora' );
			}
			break;
	}
	return $p;
}

/**
 * The display name of an item in the admin.
 *
 * @param string $type Collection.
 * @param array  $item Item.
 * @return string
 */
function yf_mk_item_title( $type, array $item ) {
	$t = '';
	if ( in_array( $type, array( 'offers', 'popups' ), true ) ) {
		$t = trim( (string) ( $item['title'] ?? '' ) );
		if ( '' === $t ) {
			$t = yf_pick( 'popups' === $type ? ( $item['heading'] ?? '' ) : ( $item['label'] ?? '' ), yf_default_lang() );
			$t = trim( str_replace( array( '{', '}' ), '', $t ) );
		}
	} else {
		$t = trim( yf_pick( $item['name'] ?? '', yf_default_lang() ) );
		$t = trim( str_replace( array( '{', '}' ), '', $t ) );
	}
	if ( '' === $t ) {
		$kinds = yf_mk_types()[ $type ]['kinds'];
		$k     = 'popups' === $type ? ( $item['type'] ?? '' ) : ( $item['kind'] ?? '' );
		$t     = isset( $kinds[ $k ] ) ? $kinds[ $k ][0] : __( 'Untitled', 'yalla-flora' );
	}
	return $t;
}

/**
 * What a card says about an item: kind tag, seal text, summary lines, meter.
 *
 * @param string $type Collection.
 * @param array  $item Item.
 * @return array{kind:string,seal:string,lines:string[],meter:array|null}
 */
function yf_mk_card_summary( $type, array $item ) {
	$out    = array(
		'kind'  => '',
		'seal'  => '',
		'lines' => array(),
		'meter' => null,
	);
	$target = function ( $i ) {
		switch ( $i['target'] ?? 'all' ) {
			case 'products':
				/* translators: %d: number of products */
				return sprintf( _n( '%d product', '%d products', count( (array) $i['products'] ), 'yalla-flora' ), count( (array) $i['products'] ) );
			case 'categories':
				$names = array();
				foreach ( (array) $i['cats'] as $cid ) {
					$t = get_term( (int) $cid, 'product_cat' );
					if ( $t && ! is_wp_error( $t ) ) {
						$names[] = $t->name;
					}
				}
				return $names ? implode( ', ', array_slice( $names, 0, 3 ) ) . ( count( $names ) > 3 ? '…' : '' ) : __( 'No category yet', 'yalla-flora' );
			default:
				return __( 'Every product', 'yalla-flora' );
		}
	};
	switch ( $type ) {
		case 'flash':
			$c            = yf_flash_normalize( $item );
			$out['seal']  = 'price' === $c['discount'] ? yf_marketing_plain( yf_marketing_money( $c['amount'] ) ) : yf_marketing_discount_text( $c['discount'], $c['amount'] );
			$out['lines'] = array( $target( $c ) );
			if ( $c['limit'] ) {
				$sold         = yf_flash_sold( $c['id'] );
				$out['meter'] = array( $sold, $c['limit'] );
				/* translators: 1: units sold, 2: limit */
				$out['lines'][] = sprintf( __( '%1$d of %2$d sold', 'yalla-flora' ), $sold, $c['limit'] );
			} else {
				/* translators: %d: units sold */
				$out['lines'][] = sprintf( __( '%d sold at this price', 'yalla-flora' ), yf_flash_sold( $c['id'] ) );
			}
			break;
		case 'gifts':
			$r           = yf_gift_normalize( $item );
			$out['kind'] = 'addon' === $r['kind'] ? __( 'Paid add-ons', 'yalla-flora' ) : __( 'Free gift', 'yalla-flora' );
			$names       = array();
			foreach ( ( 'addon' === $r['kind'] ? $r['addons'] : $r['gifts'] ) as $pid ) {
				$names[] = get_the_title( $pid );
			}
			$out['lines'][] = $names ? implode( ', ', array_slice( $names, 0, 3 ) ) . ( count( $names ) > 3 ? '…' : '' ) : __( 'No product chosen yet', 'yalla-flora' );
			if ( 'gift' === $r['kind'] ) {
				$cond = array();
				if ( $r['min_subtotal'] > 0 ) {
					/* translators: %s: amount */
					$cond[] = sprintf( __( 'from %s', 'yalla-flora' ), yf_marketing_plain( yf_marketing_money( $r['min_subtotal'] ) ) );
				}
				if ( $r['min_qty'] > 0 ) {
					/* translators: %d: items */
					$cond[] = sprintf( _n( '%d item', '%d items', $r['min_qty'], 'yalla-flora' ), $r['min_qty'] );
				}
				$out['lines'][] = $target( $r ) . ( $cond ? ' · ' . implode( ', ', $cond ) : '' ) . ' · ' . ( 'choose' === $r['mode'] ? __( 'client chooses', 'yalla-flora' ) : __( 'added by itself', 'yalla-flora' ) );
				$out['seal']    = __( 'Free', 'yalla-flora' );
			} else {
				/* translators: %s: what the add-ons go with */
				$out['lines'][] = sprintf( __( 'With: %s', 'yalla-flora' ), $target( $r ) );
			}
			break;
		case 'offers':
			$o            = yf_offer_normalize( $item );
			$kinds        = yf_offer_kinds();
			$out['kind']  = $kinds[ $o['kind'] ][0] ?? '';
			$out['seal']  = function_exists( 'yf_marketing_offer_seal_text' ) ? yf_marketing_offer_seal_text( $o ) : '';
			$sum          = yf_offer_summary( $o );
			$out['lines'] = array_values( array_filter( array( $sum, 'first' !== $o['kind'] ? $target( $o ) : '' ) ) );
			break;
		case 'popups':
			$p           = yf_popup_normalize( $item );
			$types       = yf_popup_types();
			$out['kind'] = $types[ $p['type'] ][0] ?? '';
			$layouts     = array(
				'modal'     => __( 'Centred', 'yalla-flora' ),
				'side'      => __( 'Side panel', 'yalla-flora' ),
				'bar'       => __( 'Bottom bar', 'yalla-flora' ),
				'editorial' => __( 'Full screen', 'yalla-flora' ),
				'corner'    => __( 'Corner card', 'yalla-flora' ),
			);
			$triggers    = array(
				/* translators: %d: seconds */
				'delay'  => sprintf( __( 'after %ds', 'yalla-flora' ), $p['delay'] ),
				/* translators: %d: percent */
				'scroll' => sprintf( __( 'at %d%% scroll', 'yalla-flora' ), $p['scroll'] ),
				'exit'   => __( 'on exit', 'yalla-flora' ),
				'cart'   => __( 'after add to basket', 'yalla-flora' ),
				'click'  => __( 'on click', 'yalla-flora' ),
			);
			$out['lines'][] = ( $layouts[ $p['layout'] ] ?? '' ) . ' · ' . ( $triggers[ $p['trigger'] ] ?? '' );
			$stats          = yf_popups_stats()[ $p['id'] ] ?? array();
			$views          = (int) ( $stats['views'] ?? 0 );
			$conv           = (int) ( $stats['conversions'] ?? 0 );
			$out['stats']   = array(
				'views'       => $views,
				'clicks'      => (int) ( $stats['clicks'] ?? 0 ),
				'conversions' => $conv,
			);
			break;
	}
	return $out;
}
