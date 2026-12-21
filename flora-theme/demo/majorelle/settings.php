<?php
/**
 * Majorelle demo: theme settings (yf_settings keys => values).
 *
 * A flat map, like the 'settings' part of demo/content/settings.php:
 * "key@fr" / "key@ar" hold the French and Arabic text of a translatable
 * setting. Only keys that exist in the code's defaults are used
 * (inc/core/options.php, inc/modules/layout/defaults.php,
 * inc/modules/delivery/settings.php, inc/modules/seo/defaults.php,
 * inc/modules/i18n/router.php, inc/admin/views-core.php).
 *
 * Phone, WhatsApp, email, address and the legal details are not set: the
 * shop's own details go in Flora Admin › General › Shop details (see
 * docs/CONTENT.md).
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	// Store.
	'store.name'             => 'Kech Flora',
	'store.tagline'          => 'Flowers hand-tied in Marrakech, delivered by hand the same day',
	'store.tagline@fr'       => 'Des fleurs nouées à la main à Marrakech, livrées en main propre le jour même',
	'store.tagline@ar'       => 'زهور تُنسَّق باليد في مراكش وتُسلَّم يدًا بيد في اليوم نفسه',
	'store.country'          => 'MA',
	'store.calling_code'     => '212',
	'store.hours'            => 'Every day, 10:00–21:00',
	'store.hours@fr'         => 'Tous les jours, de 10 h à 21 h',
	'store.hours@ar'         => 'كل يوم، من 10:00 إلى 21:00',

	// Languages.
	'i18n.languages'         => array( 'en', 'fr', 'ar' ),
	'i18n.default'           => 'en',

	// Delivery (same values as the Atelier demo and the zones preset).
	'delivery.enabled'       => true,
	'delivery.same_day'      => true,
	'delivery.next_day'      => true,
	'delivery.cutoff'        => '15:00',
	'delivery.promise'       => true,
	'delivery.promise_zone'  => 'ma/marrakech',
	'delivery.checker'       => true,
	'delivery.card'          => true,
	'delivery.card_max'      => 250,
	'delivery.anonymous'     => true,
	'delivery.landmark'      => true,
	'delivery.slots'         => array(
		array( 'day' => '*', 'start' => '10:00', 'end' => '13:00', 'capacity' => 20, 'fee' => '' ),
		array( 'day' => '*', 'start' => '13:00', 'end' => '16:00', 'capacity' => 20, 'fee' => '' ),
		array( 'day' => '*', 'start' => '16:00', 'end' => '19:00', 'capacity' => 20, 'fee' => '' ),
		array( 'day' => '*', 'start' => '19:00', 'end' => '21:00', 'capacity' => 10, 'fee' => 30 ),
	),

	// Header: the top bar.
	'header.topbar'          => true,
	'header.topbar_interval' => 6,
	'header.topbar_dismiss'  => true,
	'header.announcements'   => array(
		array(
			'on'   => true,
			'text' => array(
				'en' => 'Order before 15:00, delivered today across Marrakech',
				'fr' => 'Commandez avant 15 h, livré aujourd’hui dans tout Marrakech',
				'ar' => 'اطلبوا قبل الساعة 15:00، يصلكم الطلب اليوم في كل أنحاء مراكش',
			),
			'link' => '',
		),
		array(
			'on'   => true,
			'text' => array(
				'en' => 'Your card, written by hand in ink, free with every order',
				'fr' => 'Votre carte écrite à la main, à l’encre, offerte avec chaque commande',
				'ar' => 'بطاقتكم مكتوبة باليد بالحبر، مجانًا مع كل طلب',
			),
			'link' => '',
		),
		array(
			'on'   => true,
			'text' => array(
				'en' => 'Delivery free in Marrakech from 600 MAD',
				'fr' => 'Livraison offerte à Marrakech dès 600 MAD',
				'ar' => 'التوصيل مجاني داخل مراكش ابتداءً من 600 درهم',
			),
			'link' => '',
		),
		array(
			'on'   => true,
			'text' => array(
				'en' => 'Sending from abroad? Order in English, French or Arabic and pay by card',
				'fr' => 'Vous êtes à l’étranger ? Commandez en français, anglais ou arabe et payez par carte',
				'ar' => 'تطلبون من الخارج؟ اطلبوا بالعربية أو الفرنسية أو الإنجليزية وادفعوا بالبطاقة',
			),
			'link' => '',
		),
	),

	// Footer.
	'footer.newsletter'      => true,
	'footer.nl_title'        => 'Letters from {Marrakech}',
	'footer.nl_title@fr'     => 'Lettres de {Marrakech}',
	'footer.nl_title@ar'     => 'رسائل من {مراكش}',
	'footer.nl_text'         => 'The flowers of the month, new bouquets before they reach the shop, and reminders a few days before the dates that matter. Once a month.',
	'footer.nl_text@fr'      => 'Les fleurs du mois, les nouveaux bouquets avant tout le monde et un rappel quelques jours avant les dates qui comptent. Une fois par mois.',
	'footer.nl_text@ar'      => 'زهور الشهر، والباقات الجديدة قبل غيركم، وتذكير قبل المواعيد المهمة بأيام. مرة واحدة في الشهر.',
	'footer.about'           => 'A florist in Marrakech. Roses, flower boxes and gift baskets prepared to order on the day they leave, with a card written by hand, and delivered by hand in Marrakech every day from 10:00 to 21:00.',
	'footer.about@fr'        => 'Un fleuriste à Marrakech. Roses, fleurs en boîte et paniers cadeaux préparés à la commande le jour même de leur départ, avec une carte écrite à la main, et livrés en main propre à Marrakech tous les jours de 10 h à 21 h.',
	'footer.about@ar'        => 'بائع زهور في مراكش. ورود وزهور في علب وسلال هدايا تُحضَّر حسب الطلب في يوم خروجها، مع بطاقة مكتوبة باليد، وتُسلَّم يدًا بيد في مراكش كل يوم من 10:00 إلى 21:00.',
	'footer.wordmark'        => 'Kech {Flora}',
	'footer.wordmark@fr'     => 'Kech {Flora}',
	'footer.wordmark@ar'     => 'Kech {Flora}',
	'footer.hours'           => "Deliveries, every day  10:00 – 21:00\nSame day in Marrakech  order before 15:00\nWhatsApp replies  10:00 – 21:00",
	'footer.hours@fr'        => "Livraisons, tous les jours  10 h – 21 h\nLe jour même à Marrakech  commande avant 15 h\nRéponses WhatsApp  10 h – 21 h",
	'footer.hours@ar'        => "التوصيل، كل يوم  10:00 – 21:00\nفي اليوم نفسه بمراكش  الطلب قبل 15:00\nالرد على واتساب  10:00 – 21:00",
	'footer.columns'         => array(
		array(
			'type'  => 'menu',
			'title' => array(
				'en' => 'The shop',
				'fr' => 'La boutique',
				'ar' => 'المتجر',
			),
			'menu'  => 'loc:footer',
		),
		array(
			'type'  => 'contact',
			'title' => array(
				'en' => 'Talk to a florist',
				'fr' => 'Parler à un fleuriste',
				'ar' => 'تحدّثوا إلى منسّق زهور',
			),
			'menu'  => '',
		),
		array(
			'type'  => 'cities',
			'title' => array(
				'en' => 'Delivered by hand in',
				'fr' => 'Livré en main propre à',
				'ar' => 'نسلّم يدًا بيد في',
			),
			'menu'  => '',
		),
	),
	'footer.cities'          => "Guéliz\nHivernage\nMédina\nPalmeraie\nAgdal\nTarga\nSemlalia\nRoute de l’Ourika",
	'footer.cities@fr'       => "Guéliz\nHivernage\nMédina\nPalmeraie\nAgdal\nTarga\nSemlalia\nRoute de l’Ourika",
	'footer.cities@ar'       => "جليز\nالحي الشتوي\nالمدينة القديمة\nالنخيل\nأكدال\nتاركة\nالسملالية\nطريق أوريكا",
	'footer.copyright'       => '© {year} {site}. Hand-tied in Marrakech.',
	'footer.copyright@fr'    => '© {year} {site}. Noué à la main à Marrakech.',
	'footer.copyright@ar'    => '© {year} {site}. نُسِّق باليد في مراكش.',
	'footer.wa'              => true,
	'footer.wa_msg'          => 'Hello, I would like to send flowers in Marrakech.',
	'footer.wa_msg@fr'       => 'Bonjour, je souhaite envoyer des fleurs à Marrakech.',
	'footer.wa_msg@ar'       => 'مرحبًا، أود إرسال زهور في مراكش.',

	// SEO.
	'seo.org_name'           => 'Kech Flora',
	'seo.front_desc'         => 'Roses, flower boxes and gift baskets from a Marrakech florist. Order before 15:00 for same-day delivery by hand, with a free card written by hand.',
	'seo.front_desc@fr'      => 'Roses, fleurs en boîte et paniers cadeaux d’un fleuriste de Marrakech. Avant 15 h, livrés le jour même en main propre, carte écrite à la main offerte.',
	'seo.front_desc@ar'      => 'ورود وزهور في علب وسلال هدايا من بائع زهور في مراكش. اطلبوا قبل 15:00 لتصل يدًا بيد في اليوم نفسه مع بطاقة مجانية مكتوبة باليد.',
	'seo.org_desc'           => 'Kech Flora is a florist in Marrakech. We prepare bouquets, flower boxes and gift baskets to order and deliver them across the city every day from 10:00 to 21:00, with a card written by hand, and the next day to the main cities of Morocco.',
	'seo.org_desc@fr'        => 'Kech Flora est un fleuriste de Marrakech. Nous préparons bouquets, fleurs en boîte et paniers cadeaux à la commande et les livrons chaque jour de 10 h à 21 h dans toute la ville, avec une carte écrite à la main, et le lendemain dans les grandes villes du Maroc.',
	'seo.org_desc@ar'        => 'Kech Flora بائع زهور في مراكش، نُحضّر الباقات والزهور في العلب وسلال الهدايا حسب الطلب، ونوصلها كل يوم من 10:00 إلى 21:00 إلى أنحاء المدينة مع بطاقة مكتوبة باليد، وفي اليوم التالي إلى كبرى المدن المغربية.',
);
