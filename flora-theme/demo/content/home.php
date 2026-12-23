<?php
/**
 * Demo content: the home page sections.
 *
 * 'order'    Section id => shown (true) or hidden (false), top to bottom.
 *            Saved to the setting "sections.home" (Flora Admin › Pages).
 * 'sections' Section id => array( 'all' => settings for every language,
 *            'en' / 'fr' / 'ar' => texts ). Saved to yf_data( 'demo_home' )
 *            and laid over the section defaults by inc/modules/demo/home.php.
 *
 * Links may be "@shop", "@page:<demo page key>", "@cat:<slug>" or
 * "@tag:<slug>"; pictures "@img:product:<slug>:1", "@img:cat:<slug>" or
 * "@img:banner:<name>". They are resolved when the page is drawn.
 *
 * A language's value replaces the 'all' value as a whole, so lists
 * (items, steps, stats) are written out in full for each language.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

/*
 * Lists shared by the three languages: the language-free parts of each row
 * (links, pictures, icons) are merged with its words.
 */
$rows = static function ( array $fixed, array $words ) {
	$out = array();
	foreach ( $words as $i => $w ) {
		$out[] = array_merge( array( '_id' => 'demo' . ( $i + 1 ) ), $fixed[ $i ] ?? array(), $w );
	}
	return $out;
};

$features = array(
	array( 'icon' => 'clock' ),
	array( 'icon' => 'card' ),
	array( 'icon' => 'leaf' ),
	array( 'icon' => 'pin' ),
);

$occasions = array(
	array(
		'term'  => 'birthday',
		'image' => '@img:product:chocolate-crunch-delight-cake:1',
	),
	array(
		'term'  => 'love',
		'image' => '@img:product:bouquet-of-25-red-roses:1',
	),
	array(
		'term'  => 'new-baby',
		'image' => '@img:product:welcome-a-new-life:1',
	),
	array(
		'term'  => 'get-well',
		'image' => '@img:product:ethereal-elegance-with-3-white-lilies:1',
	),
	array(
		'term'  => 'corporate',
		'image' => '@img:product:gourmet-coffee-chocolate-basket:1',
	),
	array(
		'term'  => 'seasonal',
		'image' => '@img:product:premium-fruit-basket:1',
	),
);

$arches = array(
	array( 'cat' => 'roses' ),
	array( 'cat' => 'box-flowers' ),
	array( 'cat' => 'flowers-chocolate-combinations' ),
	array( 'cat' => 'gift-baskets-hampers' ),
);

$steps = array(
	array( 'art' => 'bouquet' ),
	array( 'art' => 'cardtag' ),
	array( 'art' => 'delivery' ),
);

$duo = array(
	array(
		'url'   => '@page:weddings',
		'image' => '@img:product:roses-and-lilies-vase:1',
	),
	array(
		'url'   => '@page:corporate',
		'image' => '@img:product:sweet-coffee-gift-basket:1',
	),
);

$voices = array(
	array( 'rating' => 5 ),
	array( 'rating' => 5 ),
	array( 'rating' => 5 ),
);

return array(
	'order'    => array(
		'hero-atelier'      => true,
		'features-strip'    => true,
		'occasions'         => true,
		'products'          => true,
		'categories-arches' => true,
		'flash-sale'        => true,
		'story'             => true,
		'how-it-works'      => true,
		'gift-addons'       => true,
		'delivery-cities'   => true,
		'testimonials'      => true,
		'app'               => true,
		'promo-duo'         => true,
		'instagram-grid'    => true,
		'faq'               => true,
		'newsletter'        => true,
		'banner-wide'       => false,
		'blog-posts'        => false,
		'rich-text'         => false,
		'cta'               => false,
	),
	'sections' => array(

		/* ------------------------------------------------------------ hero */
		'hero-atelier'      => array(
			'all' => array(
				'btn1_url'     => '@cat:best-sellers',
				'btn2_url'     => '',
				'image'        => '@img:product:bouquet-of-25-red-roses:1',
				'seal'         => true,
				'promise_live' => true,
			),
			'en'  => array(
				'eyebrow'   => 'Florist · Marrakech',
				'title'     => 'Roses tied {this morning}, at their door by tonight',
				'lead'      => 'Bouquets, flower boxes and gift baskets prepared to order and delivered across Marrakech every day, each with a card written by hand.',
				'btn1'      => 'See the best sellers',
				'btn2'      => 'Choose by occasion',
				'seal_text' => 'Same-day delivery in Marrakech',
				'promise'   => 'Order before 15:00 and we deliver today, anywhere in Marrakech.',
			),
			'fr'  => array(
				'eyebrow'   => 'Fleuriste · Marrakech',
				'title'     => 'Des roses nouées {ce matin}, chez eux ce soir',
				'lead'      => 'Bouquets, fleurs en boîte et paniers cadeaux préparés à la commande et livrés chaque jour dans tout Marrakech, toujours avec une carte écrite à la main.',
				'btn1'      => 'Voir les meilleures ventes',
				'btn2'      => 'Choisir par occasion',
				'seal_text' => 'Livraison le jour même à Marrakech',
				'promise'   => 'Commandez avant 15 h : livraison aujourd’hui, partout à Marrakech.',
			),
			'ar'  => array(
				'eyebrow'   => 'بائع زهور · مراكش',
				'title'     => 'ورود نُسّقت {هذا الصباح} وتصل إلى بابهم هذا المساء',
				'lead'      => 'باقات وزهور في علب وسلال هدايا نُحضّرها حسب الطلب ونوصلها كل يوم إلى أنحاء مراكش، ومع كل طلب بطاقة مكتوبة باليد.',
				'btn1'      => 'الأكثر طلباً',
				'btn2'      => 'اختر حسب المناسبة',
				'seal_text' => 'توصيل في اليوم نفسه داخل مراكش',
				'promise'   => 'اطلب قبل الساعة 15:00 ونوصل طلبك اليوم إلى أي مكان في مراكش.',
			),
		),

		/* -------------------------------------------------------- features */
		'features-strip'    => array(
			'en' => array(
				'title' => 'Why order from us',
				'items' => $rows(
					$features,
					array(
						array( 'title' => 'Delivered today', 'text' => 'Order before 15:00 for delivery the same day in Marrakech.' ),
						array( 'title' => 'A card, written by hand', 'text' => 'Your message, in ink, free with every order.' ),
						array( 'title' => 'Fresh, or replaced', 'text' => 'Send us a photo within 24 hours and we make it right.' ),
						array( 'title' => 'Order from abroad', 'text' => 'Order online from anywhere; we deliver in Morocco.' ),
					)
				),
			),
			'fr' => array(
				'title' => 'Pourquoi commander chez nous',
				'items' => $rows(
					$features,
					array(
						array( 'title' => 'Livré aujourd’hui', 'text' => 'Commandez avant 15 h pour une livraison le jour même à Marrakech.' ),
						array( 'title' => 'Une carte écrite à la main', 'text' => 'Votre message, à l’encre, offert avec chaque commande.' ),
						array( 'title' => 'Frais, ou remplacé', 'text' => 'Envoyez-nous une photo sous 24 h et nous arrangeons les choses.' ),
						array( 'title' => 'Commandez de l’étranger', 'text' => 'Commandez en ligne d’où vous voulez, nous livrons au Maroc.' ),
					)
				),
			),
			'ar' => array(
				'title' => 'لماذا تطلب منا',
				'items' => $rows(
					$features,
					array(
						array( 'title' => 'يصل اليوم', 'text' => 'اطلب قبل الساعة 15:00 ليصل طلبك في اليوم نفسه داخل مراكش.' ),
						array( 'title' => 'بطاقة بخط اليد', 'text' => 'رسالتك مكتوبة بالحبر، مجاناً مع كل طلب.' ),
						array( 'title' => 'طازجة أو نستبدلها', 'text' => 'أرسل لنا صورة خلال 24 ساعة ونُصلح الأمر.' ),
						array( 'title' => 'اطلب من الخارج', 'text' => 'اطلب عبر الإنترنت من أي مكان، ونحن نوصل داخل المغرب.' ),
					)
				),
			),
		),

		/* ------------------------------------------------------- occasions */
		'occasions'         => array(
			'all' => array(
				'no'   => '01',
				'link' => '@shop',
			),
			'en'  => array(
				'eyebrow'    => 'Occasions',
				'title'      => 'Flowers for {every} moment',
				'link_label' => 'All gifts',
				'items'      => $rows(
					$occasions,
					array(
						array( 'title' => 'Birthday' ),
						array( 'title' => 'Love' ),
						array( 'title' => 'New baby' ),
						array( 'title' => 'Get well' ),
						array( 'title' => 'Corporate' ),
						array( 'title' => 'Seasonal' ),
					)
				),
			),
			'fr'  => array(
				'eyebrow'    => 'Occasions',
				'title'      => 'Des fleurs pour {chaque} moment',
				'link_label' => 'Tous les cadeaux',
				'items'      => $rows(
					$occasions,
					array(
						array( 'title' => 'Anniversaire' ),
						array( 'title' => 'Amour' ),
						array( 'title' => 'Naissance' ),
						array( 'title' => 'Prompt rétablissement' ),
						array( 'title' => 'Entreprise' ),
						array( 'title' => 'Fêtes & saisons' ),
					)
				),
			),
			'ar'  => array(
				'eyebrow'    => 'المناسبات',
				'title'      => 'زهور {لكل} لحظة',
				'link_label' => 'كل الهدايا',
				'items'      => $rows(
					$occasions,
					array(
						array( 'title' => 'عيد ميلاد' ),
						array( 'title' => 'حب' ),
						array( 'title' => 'مولود جديد' ),
						array( 'title' => 'تمنيات بالشفاء' ),
						array( 'title' => 'للشركات' ),
						array( 'title' => 'الأعياد والمواسم' ),
					)
				),
			),
		),

		/* -------------------------------------------------------- products */
		'products'          => array(
			'all' => array(
				'q_source' => 'category',
				'q_cat'    => 'best-sellers',
				'q_limit'  => 8,
				'layout'   => 'carousel',
				'link'     => '@cat:best-sellers',
			),
			'en'  => array(
				'eyebrow'    => 'Most requested',
				'title'      => 'The gifts {Marrakech} orders most',
				'lead'       => 'Red roses by the dozen, heart boxes and roses with chocolates: the designs we prepare every day.',
				'link_label' => 'All best sellers',
			),
			'fr'  => array(
				'eyebrow'    => 'Les plus demandés',
				'title'      => 'Les cadeaux que {Marrakech} commande le plus',
				'lead'       => 'Roses rouges à la douzaine, boîtes en cœur, roses et chocolats : les compositions que nous préparons chaque jour.',
				'link_label' => 'Toutes les meilleures ventes',
			),
			'ar'  => array(
				'eyebrow'    => 'الأكثر طلباً',
				'title'      => 'الهدايا التي {تطلبها مراكش} أكثر من غيرها',
				'lead'       => 'ورود حمراء بالدزينة، وعلب على شكل قلب، وورود مع الشوكولاتة: تنسيقات نُحضّرها كل يوم.',
				'link_label' => 'كل الأكثر طلباً',
			),
		),

		/* ----------------------------------------------- categories-arches */
		'categories-arches' => array(
			'all' => array(
				'no'   => '02',
				'link' => '@shop',
			),
			'en'  => array(
				'eyebrow'    => 'The collections',
				'title'      => 'Roses, boxes and {small luxuries}',
				'lead'       => 'Start with the flowers, then add what makes it theirs: chocolates, a cake, a teddy bear.',
				'link_label' => 'Shop all gifts',
				'items'      => $rows(
					$arches,
					array(
						array( 'title' => 'Roses & bouquets' ),
						array( 'title' => 'Flower boxes' ),
						array( 'title' => 'Flowers & chocolates' ),
						array( 'title' => 'Gift baskets' ),
					)
				),
			),
			'fr'  => array(
				'eyebrow'    => 'Les collections',
				'title'      => 'Roses, boîtes et {petits luxes}',
				'lead'       => 'Commencez par les fleurs, puis ajoutez ce qui la rend unique : chocolats, gâteau, ourson.',
				'link_label' => 'Toute la boutique',
				'items'      => $rows(
					$arches,
					array(
						array( 'title' => 'Roses & bouquets' ),
						array( 'title' => 'Fleurs en boîte' ),
						array( 'title' => 'Fleurs & chocolats' ),
						array( 'title' => 'Paniers garnis' ),
					)
				),
			),
			'ar'  => array(
				'eyebrow'    => 'المجموعات',
				'title'      => 'ورود وعلب {ولمسات فاخرة}',
				'lead'       => 'ابدأ بالزهور، ثم أضف ما يجعل الهدية خاصة: شوكولاتة، أو كعكة، أو دبدوب.',
				'link_label' => 'كل المتجر',
				'items'      => $rows(
					$arches,
					array(
						array( 'title' => 'الورود والباقات' ),
						array( 'title' => 'زهور في علبة' ),
						array( 'title' => 'زهور وشوكولاتة' ),
						array( 'title' => 'سلال الهدايا' ),
					)
				),
			),
		),

		/* ------------------------------------------------------ flash sale */
		'flash-sale'        => array(
			'all' => array(
				'source'   => 'campaign',
				'campaign' => 0,
				'btn_url'  => '@cat:roses',
			),
			'en'  => array(
				'eyebrow' => 'This week',
				'title'   => 'Red roses at {15% off}',
				'lead'    => 'Four of our most requested rose designs, until Sunday night.',
				'btn'     => 'See all roses',
			),
			'fr'  => array(
				'eyebrow' => 'Cette semaine',
				'title'   => 'Les roses rouges à {−15 %}',
				'lead'    => 'Quatre de nos compositions de roses les plus demandées, jusqu’à dimanche soir.',
				'btn'     => 'Voir toutes les roses',
			),
			'ar'  => array(
				'eyebrow' => 'هذا الأسبوع',
				'title'   => 'الورود الحمراء {بخصم 15%}',
				'lead'    => 'أربعة من أكثر تنسيقات الورود طلباً، حتى مساء الأحد.',
				'btn'     => 'كل الورود',
			),
		),

		/* ----------------------------------------------------------- story */
		'story'             => array(
			'all' => array(
				'no'      => '03',
				'image'   => '@img:product:cherishdearly35pinkyroses:1',
				'image2'  => '@img:product:12-pink-roses-in-vase:1',
				'btn_url' => '@page:about',
			),
			'en'  => array(
				'eyebrow'   => 'Kech Flora',
				'title'     => 'A Marrakech florist, {by hand}',
				'body'      => '<p>Every order starts on our bench in Marrakech: the stems are chosen, trimmed and tied the day they leave, never the night before.</p><p>We write your card by hand, wrap the flowers so they travel well in the heat, and carry them to the door ourselves. If something is not right when it arrives, a photo is all we need.</p>',
				'signature' => 'The Kech Flora team',
				'role'      => 'Florists in Marrakech',
				'btn'       => 'Our story',
				'stats'     => $rows(
					array(),
					array(
						array( 'value' => '7/7', 'label' => 'days a week' ),
						array( 'value' => '15:00', 'label' => 'last call for today' ),
						array( 'value' => '3', 'label' => 'languages: English, French, Arabic' ),
					)
				),
			),
			'fr'  => array(
				'eyebrow'   => 'Kech Flora',
				'title'     => 'Un fleuriste de Marrakech, {fait main}',
				'body'      => '<p>Chaque commande commence sur notre établi à Marrakech : les tiges sont choisies, coupées et nouées le jour du départ, jamais la veille.</p><p>Nous écrivons votre carte à la main, emballons les fleurs pour qu’elles voyagent bien malgré la chaleur, et les portons nous-mêmes jusqu’à la porte. Si quelque chose ne va pas à l’arrivée, une photo suffit.</p>',
				'signature' => 'L’équipe Kech Flora',
				'role'      => 'Fleuristes à Marrakech',
				'btn'       => 'Notre histoire',
				'stats'     => $rows(
					array(),
					array(
						array( 'value' => '7/7', 'label' => 'jours sur sept' ),
						array( 'value' => '15 h', 'label' => 'dernier délai pour aujourd’hui' ),
						array( 'value' => '3', 'label' => 'langues : anglais, français, arabe' ),
					)
				),
			),
			'ar'  => array(
				'eyebrow'   => 'Kech Flora',
				'title'     => 'بائع زهور في مراكش، {بلمسة يدوية}',
				'body'      => '<p>يبدأ كل طلب على طاولة عملنا في مراكش: نختار السيقان ونقصّها وننسّقها يوم خروجها، لا في الليلة السابقة.</p><p>نكتب بطاقتك بخط اليد، ونغلّف الزهور لتتحمل الطريق رغم الحرارة، ونحملها بأنفسنا حتى الباب. وإن لم يكن شيء على ما يرام عند الوصول، تكفينا صورة.</p>',
				'signature' => 'فريق Kech Flora',
				'role'      => 'باعة زهور في مراكش',
				'btn'       => 'قصتنا',
				'stats'     => $rows(
					array(),
					array(
						array( 'value' => '7/7', 'label' => 'أيام في الأسبوع' ),
						array( 'value' => '15:00', 'label' => 'آخر موعد لطلبات اليوم' ),
						array( 'value' => '3', 'label' => 'لغات: الإنجليزية والفرنسية والعربية' ),
					)
				),
			),
		),

		/* ---------------------------------------------------- how it works */
		'how-it-works'      => array(
			'all' => array(
				'no'      => '04',
				'tag'     => true,
				'btn_url' => '@shop',
			),
			'en'  => array(
				'eyebrow'  => 'How it works',
				'title'    => 'From our bench {to their door}',
				'tag_text' => 'Happy birthday, Nadia. Thirty looks good on you.',
				'tag_sign' => 'With love, Karim',
				'btn'      => 'Choose a gift',
				'steps'    => $rows(
					$steps,
					array(
						array( 'title' => 'Choose', 'text' => 'Pick the flowers and add chocolates, a cake or a teddy bear if you like.' ),
						array( 'title' => 'Write your card', 'text' => 'Tell us what to say. We write it by hand and sign it as you ask, or leave it anonymous.' ),
						array( 'title' => 'We deliver', 'text' => 'Choose a time slot. Before 15:00, it can still be today.' ),
					)
				),
			),
			'fr'  => array(
				'eyebrow'  => 'Comment ça marche',
				'title'    => 'De notre établi {à leur porte}',
				'tag_text' => 'Joyeux anniversaire, Nadia. La trentaine te va si bien.',
				'tag_sign' => 'Avec amour, Karim',
				'btn'      => 'Choisir un cadeau',
				'steps'    => $rows(
					$steps,
					array(
						array( 'title' => 'Choisissez', 'text' => 'Les fleurs d’abord, puis, si vous le souhaitez, des chocolats, un gâteau ou un ourson.' ),
						array( 'title' => 'Écrivez votre carte', 'text' => 'Dites-nous quoi écrire : nous l’écrivons à la main et la signons comme vous voulez, ou de façon anonyme.' ),
						array( 'title' => 'Nous livrons', 'text' => 'Choisissez un créneau. Avant 15 h, c’est encore possible aujourd’hui.' ),
					)
				),
			),
			'ar'  => array(
				'eyebrow'  => 'كيف نعمل',
				'title'    => 'من طاولتنا {إلى بابهم}',
				'tag_text' => 'عيد ميلاد سعيد يا نادية، الثلاثون تليق بك.',
				'tag_sign' => 'مع حبي، كريم',
				'btn'      => 'اختر هدية',
				'steps'    => $rows(
					$steps,
					array(
						array( 'title' => 'اختر', 'text' => 'اختر الزهور أولاً، ثم أضف إن شئت شوكولاتة أو كعكة أو دبدوباً.' ),
						array( 'title' => 'اكتب بطاقتك', 'text' => 'أخبرنا بما نكتب، فنكتبه بخط اليد ونوقّعه كما تريد، أو نتركه دون اسم.' ),
						array( 'title' => 'نوصل', 'text' => 'اختر موعد التوصيل. قبل الساعة 15:00 يمكن أن يصل اليوم.' ),
					)
				),
			),
		),

		/* ----------------------------------------------------- gift add-ons */
		'gift-addons'       => array(
			'all' => array(
				'cat'   => 'add-to-gifts',
				'limit' => 8,
				'add'   => true,
				'link'  => '@cat:add-to-gifts',
			),
			'en'  => array(
				'eyebrow'    => 'Little extras',
				'title'      => 'Send {something sweet} with it',
				'lead'       => 'Ferrero Rocher, Lindt Lindor, a chocolate cake: delivered in the same trip, with the same card.',
				'link_label' => 'All extras',
			),
			'fr'  => array(
				'eyebrow'    => 'Petites attentions',
				'title'      => 'Ajoutez {une douceur}',
				'lead'       => 'Ferrero Rocher, Lindt Lindor, un gâteau au chocolat : livrés dans la même course, avec la même carte.',
				'link_label' => 'Toutes les attentions',
			),
			'ar'  => array(
				'eyebrow'    => 'إضافات صغيرة',
				'title'      => 'أرسل معها {شيئاً حلواً}',
				'lead'       => 'فيريرو روشيه، وليندت ليندور، وكعكة شوكولاتة: تصل في التوصيلة نفسها ومع البطاقة نفسها.',
				'link_label' => 'كل الإضافات',
			),
		),

		/* -------------------------------------------------- delivery-cities */
		'delivery-cities'   => array(
			'all' => array(
				'no'      => '05',
				'level'   => 'areas',
				'limit'   => 12,
				'prices'  => true,
				'checker' => true,
				'btn_url' => '@page:delivery',
			),
			'en'  => array(
				'eyebrow' => 'Delivery',
				'title'   => 'Across Marrakech, {the same day}',
				'lead'    => 'Order before 15:00 and we deliver the same day. One fixed price per area, shown before you pay.',
				'note'    => 'Casablanca, Rabat, Tangier, Agadir, Fez or Essaouira? We deliver there the next day.',
				'btn'     => 'Delivery information',
			),
			'fr'  => array(
				'eyebrow' => 'Livraison',
				'title'   => 'Partout à Marrakech, {le jour même}',
				'lead'    => 'Commandez avant 15 h, nous livrons le jour même. Un prix fixe par quartier, affiché avant le paiement.',
				'note'    => 'Casablanca, Rabat, Tanger, Agadir, Fès ou Essaouira ? Nous y livrons le lendemain.',
				'btn'     => 'Informations de livraison',
			),
			'ar'  => array(
				'eyebrow' => 'التوصيل',
				'title'   => 'في كل مراكش، {في اليوم نفسه}',
				'lead'    => 'اطلب قبل الساعة 15:00 ونوصل في اليوم نفسه، بسعر ثابت لكل حي يظهر قبل الدفع.',
				'note'    => 'الدار البيضاء أو الرباط أو طنجة أو أكادير أو فاس أو الصويرة؟ نوصل إليها في اليوم التالي.',
				'btn'     => 'معلومات التوصيل',
			),
		),

		/* ---------------------------------------------------- testimonials */
		'testimonials'      => array(
			'all' => array( 'stars' => true ),
			'en'  => array(
				'eyebrow' => 'Kind words',
				'title'   => 'What {our customers} say',
				'items'   => $rows(
					$voices,
					array(
						array( 'quote' => 'I ordered from Paris at noon for my mother’s birthday. The roses were at her door before five, with my card written exactly as I sent it.', 'name' => 'Sample review', 'place' => 'Paris' ),
						array( 'quote' => 'The heart box was even fuller than in the photo, and the courier called ahead so my wife would be home.', 'name' => 'Sample review', 'place' => 'Marrakech' ),
						array( 'quote' => 'Twenty gift baskets for our clients, each with its own card, delivered across Guéliz in one afternoon.', 'name' => 'Sample review', 'place' => 'Marrakech' ),
					)
				),
			),
			'fr'  => array(
				'eyebrow' => 'Ils nous ont écrit',
				'title'   => 'Ce qu’en disent {nos clients}',
				'items'   => $rows(
					$voices,
					array(
						array( 'quote' => 'J’ai commandé depuis Paris à midi pour l’anniversaire de ma mère. Les roses étaient chez elle avant 17 h, avec ma carte écrite mot pour mot.', 'name' => 'Avis d’exemple', 'place' => 'Paris' ),
						array( 'quote' => 'La boîte en cœur était encore plus garnie que sur la photo, et le livreur a appelé avant pour que ma femme soit là.', 'name' => 'Avis d’exemple', 'place' => 'Marrakech' ),
						array( 'quote' => 'Vingt paniers pour nos clients, chacun avec sa carte, livrés dans tout Guéliz en un après-midi.', 'name' => 'Avis d’exemple', 'place' => 'Marrakech' ),
					)
				),
			),
			'ar'  => array(
				'eyebrow' => 'كلمات طيبة',
				'title'   => 'ماذا يقول {زبائننا}',
				'items'   => $rows(
					$voices,
					array(
						array( 'quote' => 'طلبت من باريس عند الظهر لعيد ميلاد أمي، فوصلت الورود إلى بابها قبل الخامسة مع بطاقتي مكتوبة كما أرسلتها تماماً.', 'name' => 'رأي للعرض', 'place' => 'باريس' ),
						array( 'quote' => 'كانت علبة القلب أغنى مما في الصورة، واتصل عامل التوصيل مسبقاً ليتأكد من وجود زوجتي في البيت.', 'name' => 'رأي للعرض', 'place' => 'مراكش' ),
						array( 'quote' => 'عشرون سلة هدايا لعملائنا، لكل منها بطاقتها، وصلت إلى أنحاء جليز في ظهيرة واحدة.', 'name' => 'رأي للعرض', 'place' => 'مراكش' ),
					)
				),
			),
		),

		/* ------------------------------------------------------- promo duo */
		'promo-duo'         => array(
			'en' => array(
				'items' => $rows(
					$duo,
					array(
						array( 'eyebrow' => 'Weddings & events', 'title' => 'Flowers for the riad, {the table} and the aisle', 'label' => 'Plan your event flowers' ),
						array( 'eyebrow' => 'Corporate gifts', 'title' => 'Thank your clients {in one order}', 'label' => 'Gifts for companies' ),
					)
				),
			),
			'fr' => array(
				'items' => $rows(
					$duo,
					array(
						array( 'eyebrow' => 'Mariages & événements', 'title' => 'Des fleurs pour le riad, {la table} et l’allée', 'label' => 'Préparer vos fleurs' ),
						array( 'eyebrow' => 'Cadeaux d’entreprise', 'title' => 'Remerciez vos clients {en une commande}', 'label' => 'Cadeaux pour entreprises' ),
					)
				),
			),
			'ar' => array(
				'items' => $rows(
					$duo,
					array(
						array( 'eyebrow' => 'الأعراس والمناسبات', 'title' => 'زهور للرياض {والطاولة} والممر', 'label' => 'خطّط لزهور مناسبتك' ),
						array( 'eyebrow' => 'هدايا الشركات', 'title' => 'اشكر عملاءك {بطلب واحد}', 'label' => 'هدايا للشركات' ),
					)
				),
			),
		),

		/* -------------------------------------------------- instagram grid */
		'instagram-grid'    => array(
			'all' => array(
				'handle' => '@kechflora',
				'url'    => '',
				'images' => array(
					'@img:product:luxury-heart-box:1',
					'@img:product:heart-box-passion:1',
					'@img:product:serenity-and-bliss:1',
					'@img:product:multicolored-100-roses-in-basket:1',
					'@img:product:red-roses-raffaello-chocolate-heart-box:1',
					'@img:product:pink-and-white-roses-initial-flower-box:1',
				),
			),
			'en'  => array(
				'eyebrow' => 'On Instagram',
				'title'   => 'Fresh {from the bench}',
			),
			'fr'  => array(
				'eyebrow' => 'Sur Instagram',
				'title'   => 'Tout juste {sortis de l’atelier}',
			),
			'ar'  => array(
				'eyebrow' => 'على إنستغرام',
				'title'   => 'طازجة {من طاولة العمل}',
			),
		),

		/* ------------------------------------------------------------- faq */
		'faq'               => array(
			'all' => array(
				'first'   => true,
				'single'  => true,
				'schema'  => true,
				'btn_url' => '@page:faq',
			),
			'en'  => array(
				'eyebrow' => 'Questions',
				'title'   => 'Before you {order}',
				'lead'    => 'Something else on your mind? Write to us on WhatsApp and a florist will answer.',
				'btn'     => 'All questions',
				'items'   => $rows(
					array(),
					array(
						array( 'q' => 'Until what time can I order for delivery today?', 'a' => 'Until 15:00 for most of Marrakech, and until 13:00 for the outer areas such as Route de l’Ourika and Tamansourt. Later orders are delivered the next day, or on the date you choose.' ),
						array( 'q' => 'Can I order from abroad?', 'a' => 'Yes. You can order and pay online by card from anywhere in the world; we deliver in Marrakech and, the next day, in the main Moroccan cities.' ),
						array( 'q' => 'Will the bouquet look like the photo?', 'a' => 'As close as the season allows. If a flower is not available, we replace it with one of the same colour and equal or higher value, and keep the style of the design.' ),
						array( 'q' => 'What if the recipient is not at home?', 'a' => 'We call the recipient before going. If no one answers, we leave the flowers with a neighbour or the building’s guard when that is safe, or agree a new time with you.' ),
						array( 'q' => 'What if something is wrong when it arrives?', 'a' => 'Send us a photo within 24 hours of delivery. If the flowers are damaged or not fresh, we replace them or refund you.' ),
					)
				),
			),
			'fr'  => array(
				'eyebrow' => 'Questions',
				'title'   => 'Avant de {commander}',
				'lead'    => 'Une autre question ? Écrivez-nous sur WhatsApp, un fleuriste vous répond.',
				'btn'     => 'Toutes les questions',
				'items'   => $rows(
					array(),
					array(
						array( 'q' => 'Jusqu’à quelle heure puis-je commander pour aujourd’hui ?', 'a' => 'Jusqu’à 15 h pour la plupart des quartiers de Marrakech, et jusqu’à 13 h pour les zones éloignées comme la route de l’Ourika et Tamansourt. Après, nous livrons le lendemain ou à la date de votre choix.' ),
						array( 'q' => 'Puis-je commander depuis l’étranger ?', 'a' => 'Oui. Vous pouvez commander et payer en ligne par carte depuis n’importe quel pays ; nous livrons à Marrakech et, le lendemain, dans les grandes villes du Maroc.' ),
						array( 'q' => 'Le bouquet ressemblera-t-il à la photo ?', 'a' => 'Autant que la saison le permet. Si une fleur manque, nous la remplaçons par une fleur de même couleur et de valeur égale ou supérieure, en gardant le style de la composition.' ),
						array( 'q' => 'Et si le destinataire est absent ?', 'a' => 'Nous l’appelons avant de partir. S’il ne répond pas, nous confions les fleurs à un voisin ou au gardien lorsque c’est sûr, ou convenons avec vous d’un nouvel horaire.' ),
						array( 'q' => 'Et si quelque chose ne va pas à la livraison ?', 'a' => 'Envoyez-nous une photo dans les 24 heures. Si les fleurs sont abîmées ou pas fraîches, nous les remplaçons ou vous remboursons.' ),
					)
				),
			),
			'ar'  => array(
				'eyebrow' => 'أسئلة',
				'title'   => 'قبل أن {تطلب}',
				'lead'    => 'لديك سؤال آخر؟ راسلنا على واتساب ويجيبك أحد باعة الزهور لدينا.',
				'btn'     => 'كل الأسئلة',
				'items'   => $rows(
					array(),
					array(
						array( 'q' => 'حتى أي ساعة يمكنني الطلب للتوصيل اليوم؟', 'a' => 'حتى الساعة 15:00 لمعظم أحياء مراكش، وحتى الساعة 13:00 للمناطق البعيدة مثل طريق أوريكا وتامنصورت. الطلبات بعد ذلك تصل في اليوم التالي أو في التاريخ الذي تختاره.' ),
						array( 'q' => 'هل يمكنني الطلب من خارج المغرب؟', 'a' => 'نعم، يمكنك الطلب والدفع بالبطاقة عبر الإنترنت من أي بلد، ونوصل داخل مراكش، وفي اليوم التالي إلى المدن المغربية الكبرى.' ),
						array( 'q' => 'هل ستشبه الباقة الصورة؟', 'a' => 'بقدر ما يسمح به الموسم. إذا لم تتوفر زهرة ما، نستبدلها بأخرى من اللون نفسه وبقيمة مساوية أو أعلى، مع الحفاظ على طابع التنسيق.' ),
						array( 'q' => 'ماذا لو لم يكن المستلم في البيت؟', 'a' => 'نتصل بالمستلم قبل الانطلاق. إن لم يُجب، نترك الزهور عند جار أو حارس العمارة إن كان ذلك آمناً، أو نتفق معك على موعد جديد.' ),
						array( 'q' => 'ماذا لو وصل الطلب بحالة غير جيدة؟', 'a' => 'أرسل لنا صورة خلال 24 ساعة من التوصيل. إذا كانت الزهور تالفة أو غير طازجة، نستبدلها أو نردّ لك المبلغ.' ),
					)
				),
			),
		),

		/* ------------------------------------------------------ newsletter */
		'newsletter'        => array(
			'en' => array(
				'eyebrow'     => 'Letters',
				'title'       => 'A short note before {the busy dates}',
				'lead'        => 'Valentine’s Day, Mother’s Day, Eid: we write a few days before, so you can order in good time.',
				'button'      => 'Subscribe',
				'placeholder' => 'Your email address',
				'note'        => 'A few emails a year. Unsubscribe whenever you like.',
			),
			'fr' => array(
				'eyebrow'     => 'Lettres',
				'title'       => 'Un mot avant {les dates chargées}',
				'lead'        => 'Saint-Valentin, fête des Mères, Aïd : nous vous écrivons quelques jours avant, pour commander à temps.',
				'button'      => 'S’inscrire',
				'placeholder' => 'Votre adresse e-mail',
				'note'        => 'Quelques e-mails par an. Désinscription à tout moment.',
			),
			'ar' => array(
				'eyebrow'     => 'رسائل',
				'title'       => 'كلمة قصيرة قبل {المواعيد المزدحمة}',
				'lead'        => 'عيد الحب، عيد الأم، العيد: نكتب إليك قبلها بأيام لتطلب في الوقت المناسب.',
				'button'      => 'اشترك',
				'placeholder' => 'بريدك الإلكتروني',
				'note'        => 'رسائل قليلة في السنة، ويمكنك إلغاء الاشتراك متى شئت.',
			),
		),
	),
);
