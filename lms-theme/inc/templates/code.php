<?php
/**
 * Starter template: Terminal, a programming and tech bootcamp.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

return array(
	'name'        => 'Terminal',
	'niche'       => __( 'Programming and tech bootcamp', 'yalla' ),
	'description' => __( 'Web, JavaScript, Python and Git for career changers. Dark, sharp and focused, with a calm blue accent.', 'yalla' ),
	'content'     => 'code',
	'design'      => array(
		'style'       => 'noir',
		'mode'        => 'dark',
		'brand'       => '#5b8def',
		'panel'       => '',
		'font_latin'  => 'Plus Jakarta Sans',
		'font_arabic' => 'Readex Pro',
		'corners'     => 'Sharp',
	),
	'sections'    => array( 'hero', 'courses', 'paths', 'why', 'instructors', 'faq', 'journal' ),
	'copy'        => array(
		'en' => array(
			'hero_chip_tag'     => '',
			'hero_chip'         => 'Evening cohort starts next month',
			'hero_title'        => 'Write code that ships.',
			'hero_lead'         => 'A part-time bootcamp for people changing careers: build real projects in HTML, JavaScript and Python, review each other’s code, and leave with a portfolio.',
			'hero_btn1'         => 'See the courses',
			'hero_btn2'         => 'Try a free lesson',
			'paths_title'       => 'From zero to front-end developer',
			'paths_lead'        => 'Courses in the order a working developer would teach them.',
			'courses_title'     => 'Start building this week',
			'why_title'         => 'Practice over theory',
			'why_lead'          => 'Short lessons, real exercises and feedback from developers who review code for a living.',
			'instructors_title' => 'Taught by {working developers.}',
			'journal_title'     => 'Notes from {the terminal.}',
			'faq_title'         => 'Before you {start.}',
			'cta_title'         => 'Your first project starts {with one file.}',
			'cta_btn1'          => 'Start coding',
			'footer_about'      => 'A part-time coding bootcamp: web, JavaScript, Python and Git, taught by developers who still ship.',
		),
		'ar' => array(
			'hero_chip_tag'     => '',
			'hero_chip'         => 'الدفعة المسائية تبدأ الشهر القادم',
			'hero_title'        => 'اكتب كودًا يصل إلى الناس.',
			'hero_lead'         => 'معسكر برمجة بدوام جزئي لمن يغيّر مساره المهني: تبني مشاريع حقيقية بـ HTML وJavaScript وPython، وتراجع كود زملائك، وتخرج بملف أعمال.',
			'hero_btn1'         => 'شاهد الكورسات',
			'hero_btn2'         => 'جرّب درسًا مجانيًا',
			'paths_title'       => 'من الصفر إلى مطور واجهات',
			'paths_lead'        => 'كورسات بالترتيب الذي يدرّس به مطور محترف.',
			'courses_title'     => 'ابدأ البناء هذا الأسبوع',
			'why_title'         => 'الممارسة قبل النظرية',
			'why_lead'          => 'دروس قصيرة وتمارين حقيقية وملاحظات من مطورين يراجعون الكود في عملهم.',
			'instructors_title' => 'يدرّسها {مطورون يعملون.}',
			'journal_title'     => 'ملاحظات من {سطر الأوامر.}',
			'faq_title'         => 'قبل أن {تبدأ.}',
			'cta_title'         => 'مشروعك الأول يبدأ {بملف واحد.}',
			'cta_btn1'          => 'ابدأ البرمجة',
			'footer_about'      => 'معسكر برمجة بدوام جزئي: الويب وJavaScript وPython وGit، يدرّسها مطورون ما زالوا يطلقون منتجات.',
		),
	),
);
