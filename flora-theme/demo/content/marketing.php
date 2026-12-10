<?php
/**
 * Demo content: texts of the sample marketing items (Flora Admin › Marketing).
 *
 * The rules themselves (products, amounts, dates) are set in
 * inc/modules/demo/import-marketing.php; only the words live here.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'coupons' => array(
		'BOUQUET50' => 'Demo: 50 MAD off orders from 450 MAD, once per customer. Shown by the exit popup.',
		'ATELIER10' => 'Demo: 10% off orders from 800 MAD. Shown in the cart by the "codes" offer.',
	),
	'flash'   => array(
		'name'         => array(
			'en' => 'Red roses week',
			'fr' => 'La semaine des roses rouges',
			'ar' => 'أسبوع الورود الحمراء',
		),
		'badge'        => array(
			'en' => '−15%',
			'fr' => '−15 %',
			'ar' => '−15%',
		),
		'band_heading' => array(
			'en' => 'Red roses at {15% off}, this week only',
			'fr' => 'Les roses rouges à {−15 %}, cette semaine seulement',
			'ar' => 'الورود الحمراء {بخصم 15%} هذا الأسبوع فقط',
		),
		'band_text'    => array(
			'en' => 'Four of our most requested rose designs, tied the morning they are delivered.',
			'fr' => 'Quatre de nos compositions de roses les plus demandées, préparées le matin même de la livraison.',
			'ar' => 'أربعة من أكثر تنسيقات الورود طلباً، تُحضَّر صباح يوم التوصيل نفسه.',
		),
	),
	'gift'    => array(
		'name'     => array(
			'en' => 'Ferrero with bouquets over 500 MAD',
			'fr' => 'Ferrero offert dès 500 MAD de fleurs',
			'ar' => 'فيريرو هدية مع الباقات فوق 500 درهم',
		),
		'notice'   => array(
			'en' => 'From 500 MAD of flowers, a box of 8 Ferrero Rocher is on us, packed with the bouquet.',
			'fr' => 'Dès 500 MAD de fleurs, une boîte de 8 Ferrero Rocher vous est offerte, glissée avec le bouquet.',
			'ar' => 'ابتداءً من 500 درهم من الزهور، علبة من 8 قطع فيريرو روشيه هدية منا، تُغلَّف مع الباقة.',
		),
		'progress' => array(
			'en' => 'Add {amount} of flowers and we add a box of Ferrero Rocher.',
			'fr' => 'Encore {amount} de fleurs et nous ajoutons une boîte de Ferrero Rocher.',
			'ar' => 'أضف زهوراً بقيمة {amount} ونضيف لك علبة فيريرو روشيه.',
		),
	),
	'addons'  => array(
		'name' => array(
			'en' => 'Something sweet to go with it',
			'fr' => 'Une douceur pour accompagner',
			'ar' => 'شيء حلو يرافق الهدية',
		),
		'note' => array(
			'en' => 'Delivered in the same trip, with the same card.',
			'fr' => 'Livré dans la même course, avec la même carte.',
			'ar' => 'يصل في التوصيلة نفسها، مع البطاقة نفسها.',
		),
	),
	'offers'  => array(
		'bundle'   => array(
			'title' => 'Demo: roses and chocolates bundle',
			'label' => array( 'en' => 'Roses & chocolates set', 'fr' => 'Duo roses & chocolats', 'ar' => 'مجموعة الورود والشوكولاتة' ),
			'text'  => array(
				'en' => 'Take the 12 deep red roses with Ferrero Rocher and Lindt Lindor and save 10% on the three.',
				'fr' => 'Prenez les 12 roses rouges avec Ferrero Rocher et Lindt Lindor : 10 % de moins sur les trois.',
				'ar' => 'خذ الوردات الحمراء الاثنتي عشرة مع فيريرو روشيه وليندت ليندور، ووفّر 10% على الثلاثة.',
			),
		),
		'bxgy'     => array(
			'title' => 'Demo: chocolates, third at half price',
			'label' => array( 'en' => 'Third box at half price', 'fr' => 'La 3e boîte à moitié prix', 'ar' => 'العلبة الثالثة بنصف الثمن' ),
			'text'  => array(
				'en' => 'Buy two boxes of chocolates and the third is half price.',
				'fr' => 'Deux boîtes de chocolats achetées, la troisième à moitié prix.',
				'ar' => 'اشترِ علبتين من الشوكولاتة واحصل على الثالثة بنصف الثمن.',
			),
		),
		'tiers'    => array(
			'title' => 'Demo: corporate gifts by quantity',
			'label' => array( 'en' => 'Ordering for a team?', 'fr' => 'Une commande pour une équipe ?', 'ar' => 'تطلب لفريق عمل؟' ),
			'text'  => array(
				'en' => '5% off from 5 corporate gifts, 10% from 10, 15% from 20.',
				'fr' => '5 % de remise dès 5 cadeaux d’entreprise, 10 % dès 10, 15 % dès 20.',
				'ar' => 'خصم 5% ابتداءً من 5 هدايا للشركات، و10% من 10، و15% من 20.',
			),
		),
		'spend'    => array(
			'title' => 'Demo: 150 MAD off from 1,500 MAD',
			'label' => array( 'en' => '150 MAD off from 1,500 MAD', 'fr' => '150 MAD de remise dès 1 500 MAD', 'ar' => 'خصم 150 درهماً ابتداءً من 1500 درهم' ),
			'text'  => array(
				'en' => 'Applied in the cart once your order reaches 1,500 MAD.',
				'fr' => 'Appliquée dans le panier dès que la commande atteint 1 500 MAD.',
				'ar' => 'يُطبَّق في السلة عندما يبلغ طلبك 1500 درهم.',
			),
		),
		'freeship' => array(
			'title' => 'Demo: free delivery from 1,000 MAD',
			'label' => array( 'en' => 'Free delivery from 1,000 MAD', 'fr' => 'Livraison offerte dès 1 000 MAD', 'ar' => 'توصيل مجاني ابتداءً من 1000 درهم' ),
			'text'  => array(
				'en' => 'Anywhere we deliver in Morocco, once your order reaches 1,000 MAD.',
				'fr' => 'Partout où nous livrons au Maroc, dès 1 000 MAD de commande.',
				'ar' => 'في كل مكان نوصل إليه في المغرب، عندما يبلغ طلبك 1000 درهم.',
			),
		),
		'first'    => array(
			'title' => 'Demo: first order',
			'label' => array( 'en' => '50 MAD off your first order', 'fr' => '50 MAD offerts sur votre première commande', 'ar' => 'خصم 50 درهماً على طلبك الأول' ),
			'text'  => array(
				'en' => 'From 350 MAD, for customers ordering from us for the first time.',
				'fr' => 'Dès 350 MAD, pour une première commande chez nous.',
				'ar' => 'ابتداءً من 350 درهماً، لمن يطلب منا لأول مرة.',
			),
		),
		'coupons'  => array(
			'title' => 'Demo: codes shown in the cart',
			'label' => array( 'en' => 'Codes you can use', 'fr' => 'Codes à utiliser', 'ar' => 'رموز يمكنك استعمالها' ),
			'text'  => array(
				'en' => 'ATELIER10: 10% off orders from 800 MAD.',
				'fr' => 'ATELIER10 : 10 % de remise dès 800 MAD.',
				'ar' => 'ATELIER10: خصم 10% على الطلبات ابتداءً من 800 درهم.',
			),
		),
	),
	'popups'  => array(
		'welcome' => array(
			'eyebrow'      => array( 'en' => 'Letters from the atelier', 'fr' => 'Les nouvelles de l’atelier', 'ar' => 'رسائل من المشغل' ),
			'heading'      => array(
				'en' => 'Hear about the {season’s flowers} first',
				'fr' => 'Soyez les premiers à connaître {les fleurs de saison}',
				'ar' => 'كن أول من يعرف {زهور الموسم}',
			),
			'text'         => array(
				'en' => 'One short email before Valentine’s Day, Mother’s Day and the busy dates, so you can order in good time. Nothing more.',
				'fr' => 'Un court e-mail avant la Saint-Valentin, la fête des Mères et les dates chargées, pour commander à temps. Rien de plus.',
				'ar' => 'رسالة قصيرة قبل عيد الحب وعيد الأم والمواعيد المزدحمة، لتطلب في الوقت المناسب. لا شيء أكثر.',
			),
			'button'       => array( 'en' => 'Keep me posted', 'fr' => 'Me tenir au courant', 'ar' => 'أبقوني على اطلاع' ),
			'consent'      => array(
				'en' => 'I agree to receive emails from Kech Flora. I can unsubscribe at any time.',
				'fr' => 'J’accepte de recevoir les e-mails de Kech Flora. Je peux me désinscrire à tout moment.',
				'ar' => 'أوافق على تلقي رسائل Kech Flora الإلكترونية، ويمكنني إلغاء الاشتراك في أي وقت.',
			),
			'success'      => array( 'en' => 'Thank you', 'fr' => 'Merci', 'ar' => 'شكراً لك' ),
			'success_text' => array(
				'en' => 'You are on the list. We will write before the next busy date.',
				'fr' => 'C’est noté. Nous vous écrirons avant la prochaine date importante.',
				'ar' => 'تمت إضافتك إلى القائمة، وسنكتب إليك قبل الموعد المهم القادم.',
			),
		),
		'exit'    => array(
			'eyebrow' => array( 'en' => 'Before you go', 'fr' => 'Avant de partir', 'ar' => 'قبل أن تغادر' ),
			'heading' => array(
				'en' => '50 MAD off the flowers in {your cart}',
				'fr' => '50 MAD de moins sur les fleurs de {votre panier}',
				'ar' => 'خصم 50 درهماً على الزهور في {سلتك}',
			),
			'text'    => array(
				'en' => 'Use the code BOUQUET50 at checkout, on orders from 450 MAD. Valid once per customer.',
				'fr' => 'Utilisez le code BOUQUET50 à la commande, dès 450 MAD d’achat. Valable une fois par client.',
				'ar' => 'استعمل الرمز BOUQUET50 عند إتمام الطلب، للطلبات ابتداءً من 450 درهماً، مرة واحدة لكل زبون.',
			),
			'button'  => array( 'en' => 'Back to my cart', 'fr' => 'Revenir au panier', 'ar' => 'العودة إلى السلة' ),
		),
	),
);
