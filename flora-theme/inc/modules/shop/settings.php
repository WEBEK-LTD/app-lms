<?php
/**
 * Shop settings: defaults and the Flora Admin › Shop screen.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/**
 * Defaults of the shop module.
 *
 * @param array $d Defaults.
 * @return array
 */
function yf_shop_defaults( $d ) {
	return array_merge(
		$d,
		array(
			'shop.columns'          => 4,
			'shop.per_page'         => 12,
			'shop.ratio'            => '4-5',
			'shop.card_second'      => true,
			'shop.card_quick_add'   => true,
			'shop.card_wishlist'    => true,
			'shop.card_stems'       => true,
			'shop.card_rating'      => false,
			'shop.new_days'         => 21,
			'shop.archive_header'   => true,
			'shop.load_more'        => true,
			'shop.price_steps'      => '300, 600, 1000',
			'shop.sticky_bar'       => true,
			'shop.buy_now'          => true,
			'shop.drawer_on_add'    => true,
			'shop.recent'           => true,
			'shop.pairs'            => true,
			'shop.wishlist'         => true,
			'shop.wishlist_page'    => 0,
			'shop.catalog_mode'     => false,
			'shop.care_text'        => "Trim the stems at an angle and place them in fresh, cool water.\nChange the water every two days and trim again.\nKeep the bouquet away from direct sun, heaters and ripening fruit.\nRemove leaves that sit below the water line.",
			'shop.care_text@fr'     => "Recoupez les tiges en biseau et placez-les dans une eau fraîche et propre.\nChangez l’eau tous les deux jours et recoupez les tiges.\nGardez le bouquet loin du soleil direct, des radiateurs et des fruits.\nRetirez les feuilles qui trempent dans l’eau.",
			'shop.care_text@ar'     => "قصّوا السيقان بشكل مائل وضعوها في ماء بارد ونظيف.\nغيّروا الماء كل يومين وأعيدوا قصّ السيقان.\nأبعدوا الباقة عن الشمس المباشرة ومصادر الحرارة والفواكه.\nأزيلوا الأوراق المغمورة في الماء.",
			'shop.delivery_text'    => "Hand delivered in Marrakech by our own team, wrapped in kraft paper with a handwritten card.\nOrder before 3 pm for delivery the same day; choose a date and time slot at checkout.\nFlowers are fresh and alive, so we cannot take them back. If something is not right, send us a photo within 24 hours and we will make it right.",
			'shop.delivery_text@fr' => "Livré en main propre à Marrakech par notre équipe, emballé dans du papier kraft avec une carte écrite à la main.\nCommandez avant 15 h pour une livraison le jour même ; choisissez la date et le créneau au paiement.\nLes fleurs sont vivantes et ne peuvent pas être reprises. Si quelque chose ne va pas, envoyez-nous une photo sous 24 h et nous arrangerons cela.",
			'shop.delivery_text@ar' => "نوصل الباقات يدويًا داخل مراكش بفريقنا، ملفوفة بورق الكرافت مع بطاقة مكتوبة باليد.\nاطلبوا قبل الساعة 3 مساءً للتوصيل في نفس اليوم، واختاروا التاريخ والوقت عند الدفع.\nالزهور حيّة ولا يمكن إرجاعها. إن لم يكن شيء على ما يرام، أرسلوا لنا صورة خلال 24 ساعة وسنصلح الأمر.",
		)
	);
}
add_filter( 'yf_defaults', 'yf_shop_defaults' );

/**
 * Flora Admin › Shop.
 */
function yf_shop_admin_view() {
	yf_admin_view(
		'shop',
		array(
			'title' => __( 'Shop', 'yalla-flora' ),
			'icon'  => 'shopping-bag',
			'group' => 'store',
			'order' => 16,
			'intro' => __( 'How bouquets are shown: the product cards, the shop pages, the product page and the basket.', 'yalla-flora' ),
			'tabs'  => array(
				'cards'   => array(
					'title'    => __( 'Cards & grid', 'yalla-flora' ),
					'icon'     => 'layers',
					'sections' => array(
						array(
							'title'  => __( 'Shop grid', 'yalla-flora' ),
							'fields' => array(
								array(
									'key'     => 'shop.columns',
									'type'    => 'seg',
									'label'   => __( 'Products per row', 'yalla-flora' ),
									'desc'    => __( 'On large screens. Phones always show two.', 'yalla-flora' ),
									'options' => array(
										'3' => '3',
										'4' => '4',
										'5' => '5',
									),
								),
								array( 'key' => 'shop.per_page', 'type' => 'number', 'label' => __( 'Products per page', 'yalla-flora' ), 'min' => 4, 'max' => 60, 'step' => 1 ),
								array(
									'key'     => 'shop.ratio',
									'type'    => 'seg',
									'label'   => __( 'Photo shape', 'yalla-flora' ),
									'options' => array(
										'4-5' => __( 'Portrait 4:5', 'yalla-flora' ),
										'3-4' => __( 'Tall 3:4', 'yalla-flora' ),
										'1-1' => __( 'Square', 'yalla-flora' ),
									),
								),
								array( 'key' => 'shop.archive_header', 'type' => 'toggle', 'label' => __( 'Editorial header on category pages', 'yalla-flora' ), 'desc' => __( 'Category name, description and its photo in an arch.', 'yalla-flora' ) ),
								array( 'key' => 'shop.load_more', 'type' => 'toggle', 'label' => __( '“Load more” button', 'yalla-flora' ), 'desc' => __( 'Adds the next page under the grid. Page numbers stay for search engines.', 'yalla-flora' ) ),
								array( 'key' => 'shop.price_steps', 'type' => 'text', 'label' => __( 'Price filter steps', 'yalla-flora' ), 'desc' => __( 'Amounts in your main currency, separated by commas. 300, 600, 1000 gives: under 300, 300–600, 600–1000, over 1000.', 'yalla-flora' ), 'mono' => true ),
							),
						),
						array(
							'title'  => __( 'Product card', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'shop.card_second', 'type' => 'toggle', 'label' => __( 'Second photo on hover', 'yalla-flora' ), 'desc' => __( 'The first gallery photo fades in when the pointer is over the card.', 'yalla-flora' ) ),
								array( 'key' => 'shop.card_quick_add', 'type' => 'toggle', 'label' => __( 'Quick add', 'yalla-flora' ), 'desc' => __( 'Simple products go straight to the basket; products with sizes open a quick view.', 'yalla-flora' ) ),
								array( 'key' => 'shop.card_wishlist', 'type' => 'toggle', 'label' => __( 'Wishlist heart', 'yalla-flora' ) ),
								array( 'key' => 'shop.card_stems', 'type' => 'toggle', 'label' => __( 'Stems line', 'yalla-flora' ), 'desc' => __( 'A short line under the name: the “Stems” attribute, the Stems field, or the first line of the short description.', 'yalla-flora' ) ),
								array( 'key' => 'shop.card_rating', 'type' => 'toggle', 'label' => __( 'Star rating', 'yalla-flora' ) ),
								array( 'key' => 'shop.new_days', 'type' => 'number', 'label' => __( '“New” ribbon for', 'yalla-flora' ), 'unit' => __( 'days', 'yalla-flora' ), 'min' => 0, 'max' => 365, 'step' => 1, 'desc' => __( '0 hides the ribbon.', 'yalla-flora' ) ),
							),
						),
					),
				),
				'product' => array(
					'title'    => __( 'Product page', 'yalla-flora' ),
					'icon'     => 'file-text',
					'sections' => array(
						array(
							'title'  => __( 'Buying', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'shop.buy_now', 'type' => 'toggle', 'label' => __( '“Buy now” button', 'yalla-flora' ), 'desc' => __( 'Adds the bouquet and goes straight to the checkout.', 'yalla-flora' ) ),
								array( 'key' => 'shop.sticky_bar', 'type' => 'toggle', 'label' => __( 'Sticky add-to-basket bar on phones', 'yalla-flora' ) ),
								array( 'key' => 'shop.drawer_on_add', 'type' => 'toggle', 'label' => __( 'Open the basket drawer after adding', 'yalla-flora' ), 'desc' => __( 'Majorelle keeps it closed: the photo flies into the basket instead.', 'yalla-flora' ) ),
								array( 'key' => 'shop.pairs', 'type' => 'toggle', 'label' => __( '“Pairs well with”', 'yalla-flora' ), 'desc' => __( 'Up-sells and cross-sells of the product, then products of the same category.', 'yalla-flora' ) ),
								array( 'key' => 'shop.recent', 'type' => 'toggle', 'label' => __( 'Recently viewed', 'yalla-flora' ), 'desc' => __( 'Remembered in a cookie on the visitor’s phone.', 'yalla-flora' ) ),
							),
						),
						array(
							'title'  => __( 'Texts', 'yalla-flora' ),
							'desc'   => __( 'One line per paragraph. A product can have its own care text (product › Flora tab).', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'shop.care_text', 'type' => 'i18n_area', 'label' => __( 'Default care guide', 'yalla-flora' ) ),
								array( 'key' => 'shop.delivery_text', 'type' => 'i18n_area', 'label' => __( 'Delivery & returns', 'yalla-flora' ) ),
							),
						),
					),
				),
				'more'    => array(
					'title'    => __( 'Wishlist & catalogue', 'yalla-flora' ),
					'icon'     => 'heart',
					'sections' => array(
						array(
							'title'  => __( 'Wishlist', 'yalla-flora' ),
							'desc'   => __( 'Saved in a cookie for visitors and in the account once they sign in. The list is in My Account › Wishlist, and the [yf_wishlist] shortcode shows it on any page.', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'shop.wishlist', 'type' => 'toggle', 'label' => __( 'Wishlist', 'yalla-flora' ) ),
								array( 'key' => 'shop.wishlist_page', 'type' => 'page', 'label' => __( 'Wishlist page for visitors', 'yalla-flora' ), 'desc' => __( 'A page with the [yf_wishlist] shortcode. Visitors who are not signed in go there from the header heart (Header › Tools); customers go to My Account › Wishlist.', 'yalla-flora' ) ),
							),
						),
						array(
							'title'  => __( 'Catalogue mode', 'yalla-flora' ),
							'fields' => array(
								array( 'key' => 'shop.catalog_mode', 'type' => 'toggle', 'label' => __( 'Hide prices and the basket', 'yalla-flora' ), 'desc' => __( 'For a season when you only take orders by phone or WhatsApp. Products show a WhatsApp button instead.', 'yalla-flora' ) ),
							),
						),
					),
				),
			),
		)
	);
}
add_action( 'yf_admin_views', 'yf_shop_admin_view' );
