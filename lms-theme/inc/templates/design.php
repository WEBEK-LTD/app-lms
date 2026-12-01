<?php
/**
 * Starter template: Atelier, a design and architecture school (the demo
 * content Yalla LMS has always shipped).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

return array(
	'name'        => 'Atelier',
	'niche'       => __( 'Design and architecture school', 'yalla' ),
	'description' => __( 'Interiors, drawing, light and photography taught by working designers. Warm editorial look with a deep green panel.', 'yalla' ),
	'content'     => 'design',
	'design'      => array(
		'style'       => 'academy',
		'mode'        => 'light',
		'brand'       => '#c2561c',
		'panel'       => '#0f3a32',
		'font_latin'  => 'Schibsted Grotesk',
		'font_arabic' => 'IBM Plex Sans Arabic',
		'corners'     => 'Soft',
	),
	'sections'    => array( 'hero', 'paths', 'courses', 'why', 'instructors', 'shop', 'testimonials', 'journal', 'faq' ),
	'copy'        => array(
		'en' => array(
			'hero_chip'         => 'Spring studio is now enrolling',
			'hero_title'        => 'Learn design from people who {do the work.}',
			'hero_lead'         => 'Interiors, architecture and photography, taught by designers who still practise. Real projects, timed exams and certificates anyone can verify.',
			'paths_title'       => 'One goal. {Clear steps.}',
			'courses_title'     => 'Start with a {single course.}',
			'why_title'         => 'Taught the way it’s {practised.}',
			'instructors_title' => 'Learn from people {who build.}',
			'journal_title'     => 'Notes from {the studio.}',
			'cta_title'         => 'Good rooms are learned {by doing.}',
			'footer_about'      => 'An online school for interiors, architecture and design writing, taught by people who practise.',
		),
		'ar' => array(
			'hero_chip'         => 'التسجيل مفتوح لاستوديو الربيع',
			'hero_title'        => 'تعلّم التصميم ممن {يمارسونه فعلًا.}',
			'hero_lead'         => 'التصميم الداخلي والعمارة والتصوير، يدرّسها مصممون ما زالوا يعملون. مشاريع حقيقية واختبارات محددة بوقت وشهادات يمكن لأي أحد التحقق منها.',
			'paths_title'       => 'هدف واحد. {خطوات واضحة.}',
			'courses_title'     => 'ابدأ {بكورس واحد.}',
			'why_title'         => 'ندرّسه كما {يُمارَس.}',
			'instructors_title' => 'تعلّم ممن {يبنون.}',
			'journal_title'     => 'ملاحظات من {الاستوديو.}',
			'cta_title'         => 'الغرف الجيدة نتعلمها {بالممارسة.}',
			'footer_about'      => 'مدرسة إلكترونية للتصميم الداخلي والعمارة والكتابة عن التصميم، يدرّس فيها ممارسون.',
		),
	),
);
