<?php
/**
 * Starter template: Aperture, a photography and creative school.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

return array(
	'name'        => 'Aperture',
	'niche'       => __( 'Photography and creative', 'yalla' ),
	'description' => __( 'Camera skills, composition, street photography and editing. Cinematic and dark, letting the photos lead, with a warm amber accent.', 'yalla' ),
	'content'     => 'photo',
	'design'      => array(
		'style'       => 'noir',
		'mode'        => 'dark',
		'brand'       => '#e0a53a',
		'panel'       => '',
		'font_latin'  => 'Alexandria',
		'font_arabic' => 'Alexandria',
		'corners'     => 'Soft',
	),
	'sections'    => array( 'hero', 'courses', 'instructors', 'paths', 'journal', 'why', 'faq' ),
	'copy'        => array(
		'en' => array(
			'hero_chip_tag'     => '',
			'hero_chip'         => 'New: a street photography course',
			'hero_title'        => 'See the light. Make the picture.',
			'hero_lead'         => 'Learn your camera, compose with intent and edit with restraint. Weekly assignments, honest critiques and a portfolio you are proud to share.',
			'hero_btn1'         => 'Explore courses',
			'hero_btn2'         => 'Watch a free lesson',
			'paths_title'       => 'Photography foundations',
			'paths_lead'        => 'Three courses that take you from automatic mode to a finished series.',
			'courses_title'     => 'Courses for every camera',
			'why_title'         => 'Critique that helps',
			'why_lead'          => 'Every assignment gets written feedback from a working photographer.',
			'instructors_title' => 'Photographers who {still shoot.}',
			'journal_title'     => 'Field {notes.}',
			'faq_title'         => 'Before you {shoot.}',
			'cta_title'         => 'Your next photo is {around the corner.}',
			'footer_about'      => 'An online photography school: camera skills, composition, street photography and editing.',
		),
		'ar' => array(
			'hero_chip_tag'     => '',
			'hero_chip'         => 'جديد: كورس تصوير الشارع',
			'hero_title'        => 'انظر إلى الضوء. اصنع الصورة.',
			'hero_lead'         => 'تعرّف على كاميرتك، وكوّن الصورة عن قصد، وحرّرها باعتدال. واجبات أسبوعية ونقد صادق وملف أعمال تفخر بمشاركته.',
			'hero_btn1'         => 'استكشف الكورسات',
			'hero_btn2'         => 'شاهد درسًا مجانيًا',
			'paths_title'       => 'أساسيات التصوير',
			'paths_lead'        => 'ثلاثة كورسات تنقلك من الوضع التلقائي إلى سلسلة صور مكتملة.',
			'courses_title'     => 'كورسات لكل كاميرا',
			'why_title'         => 'نقد يساعدك',
			'why_lead'          => 'كل واجب يحصل على ملاحظات مكتوبة من مصور محترف.',
			'instructors_title' => 'مصورون {ما زالوا يصوّرون.}',
			'journal_title'     => 'ملاحظات {من الميدان.}',
			'faq_title'         => 'قبل أن {تصوّر.}',
			'cta_title'         => 'صورتك القادمة {عند الناصية.}',
			'footer_about'      => 'مدرسة تصوير إلكترونية: مهارات الكاميرا والتكوين وتصوير الشارع والتحرير.',
		),
	),
);
