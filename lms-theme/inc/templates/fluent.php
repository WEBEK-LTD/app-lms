<?php
/**
 * Starter template: Fluent, a school of English and other languages. Uses the
 * Fluent look (yalla-fluent/): its own header, front page, course tickets,
 * placement test, levels and pricing pages, and footer, with its settings
 * under Customizer › Fluent.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

return array(
	'name'        => 'Fluent',
	'niche'       => __( 'English and language courses', 'yalla' ),
	'description' => __( 'For language schools and English courses: a placement test, levels from A1 to C2, live classes and plans. White paper, cobalt blue and a lot of movement.', 'yalla' ),
	'content'     => 'fluent',
	'design'      => array(
		'style'       => 'fluent',
		'mode'        => 'light',
		'brand'       => '#2b3de0',
		'panel'       => '',
		'font_latin'  => '',
		'font_arabic' => '',
		'corners'     => 'Round',
	),
	// The Fluent look draws its own front page; the theme's home sections are not used.
	'sections'    => array(),
	'copy'        => array(
		'en' => array(
			'courses_lead'      => 'Live classes, exam courses and speaking clubs, from A1 to C2.',
			'instructors_title' => 'Meet your teachers.',
			'journal_title'     => 'Little lessons, big habits.',
			'faq_title'         => 'Before you begin.',
			'newsletter_title'  => 'One tip a week.',
			'newsletter_lead'   => 'One short tip every Monday. Unsubscribe in one click.',
			'footer_about'      => 'Live language classes for adults and teens, from your first hello to a confident C1.',
		),
		'ar' => array(
			'courses_lead'      => 'حصص مباشرة وكورسات امتحانات ونوادي محادثة، من A1 إلى C2.',
			'instructors_title' => 'تعرّف على معلميك.',
			'journal_title'     => 'دروس صغيرة، وعادات كبيرة.',
			'faq_title'         => 'قبل أن تبدأ.',
			'newsletter_title'  => 'نصيحة كل أسبوع.',
			'newsletter_lead'   => 'نصيحة قصيرة كل يوم إثنين. ويمكنك إلغاء الاشتراك بنقرة.',
			'footer_about'      => 'حصص لغات مباشرة للكبار والناشئين، من أول تحية إلى مستوى C1 بثقة.',
		),
	),
);
