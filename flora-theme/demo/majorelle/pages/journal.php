<?php
/**
 * Majorelle demo page: Journal (the posts page).
 *
 * The posts themselves live in demo/majorelle/posts/<slug>.php.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

return array(
	'key'      => 'journal',
	'title'    => array(
		'en' => 'Journal',
		'fr' => 'Journal',
		'ar' => 'المدوّنة',
	),
	'slug'     => array(
		'en' => 'journal',
		'fr' => 'journal',
		'ar' => 'المدونة',
	),
	'excerpt'  => array(
		'en' => 'Notes from our Marrakech atelier: choosing roses, caring for flowers in the heat, writing the card, and the customs behind a gift of flowers in Morocco.',
		'fr' => 'Les carnets de notre atelier de Marrakech : choisir ses roses, soigner les fleurs par la chaleur, écrire la carte, et les usages qui entourent un cadeau de fleurs au Maroc.',
		'ar' => 'دفاتر مشغلنا في مراكش: اختيار الورود، والعناية بالزهور في الحرّ، وكتابة البطاقة، والعادات التي تحيط بإهداء الزهور في المغرب.',
	),
	'seo'      => array(
		'title' => array(
			'en' => 'Journal: flower notes from Marrakech',
			'fr' => 'Journal : carnets de fleurs depuis Marrakech',
			'ar' => 'المدوّنة: دفاتر الزهور من مراكش',
		),
		'desc'  => array(
			'en' => 'Guides and stories from a Marrakech florist: rose colours, flower care in the heat, cards, Eid visits, preserved roses and flower boxes.',
			'fr' => 'Guides et récits d’un fleuriste de Marrakech : couleurs des roses, fleurs et chaleur, cartes, visites de l’Aïd, roses éternelles et boîtes.',
			'ar' => 'أدلة وحكايات من بائع زهور في مراكش: ألوان الورود، والعناية بالزهور في الحرّ، والبطاقات، وزيارات العيد، والورود المحفوظة والعلب.',
		),
	),
	'sections' => array(

		/* Hero */
		array(
			'type'    => 'hero',
			'style'   => 'stage',
			'tone'    => 'ivory',
			'eyebrow' => array(
				'en' => 'The journal',
				'fr' => 'Le journal',
				'ar' => 'المدوّنة',
			),
			'title'   => array(
				'en' => 'Notes from the {atelier}',
				'fr' => 'Les carnets de l’{atelier}',
				'ar' => 'دفاتر {المشغل}',
			),
			'lead'    => array(
				'en' => 'What we have learned between the workbench and the doorstep: how to choose roses by colour, how to keep a bouquet alive through a Marrakech August, what to write on a card, and how flowers find their place in a Moroccan family visit.',
				'fr' => 'Ce que nous avons appris entre l’établi et le pas de la porte : choisir ses roses selon la couleur, garder un bouquet vivant pendant un mois d’août à Marrakech, savoir quoi écrire sur une carte, et comprendre la place des fleurs dans une visite de famille au Maroc.',
				'ar' => 'ما تعلّمناه بين طاولة العمل وعتبة الباب: كيف تختار الورود حسب لونها، وكيف تبقي الباقة حية في أغسطس مراكش، وماذا تكتب على البطاقة، وأين تجد الزهور مكانها في زيارة عائلية مغربية.',
			),
			'image'   => 'product:flower-delights',
		),

		/* Journal */
		array(
			'type'    => 'journal',
			'eyebrow' => array(
				'en' => 'Latest',
				'fr' => 'Derniers articles',
				'ar' => 'أحدث المقالات',
			),
			'title'   => array(
				'en' => 'Guides, customs and {care}',
				'fr' => 'Guides, usages et {soins}',
				'ar' => 'أدلة وعادات و{عناية}',
			),
			'lead'    => array(
				'en' => 'Practical reading for anyone sending flowers in Marrakech, from here or from abroad.',
				'fr' => 'Des lectures pratiques pour tous ceux qui offrent des fleurs à Marrakech, d’ici ou de l’étranger.',
				'ar' => 'قراءات عملية لكل من يرسل الزهور في مراكش، من هنا أو من الخارج.',
			),
			'limit'   => 12,
		),

		/* Newsletter */
		array(
			'type'  => 'newsletter',
			'tone'  => 'blush',
			'title' => array(
				'en' => 'A letter from the {atelier}',
				'fr' => 'Une lettre de l’{atelier}',
				'ar' => 'رسالة من {المشغل}',
			),
			'lead'  => array(
				'en' => 'New articles, the flowers of the season and a reminder before Valentine’s Day and Mother’s Day. Only now and then, and you can unsubscribe with one click.',
				'fr' => 'Les nouveaux articles, les fleurs de la saison et un rappel avant la Saint-Valentin et la fête des Mères. De temps en temps seulement, et vous vous désinscrivez en un clic.',
				'ar' => 'المقالات الجديدة، وزهور الموسم، وتذكير قبل عيد الحب وعيد الأم. من حين لآخر فقط، ويمكنك إلغاء الاشتراك بنقرة واحدة.',
			),
		),
	),
);
