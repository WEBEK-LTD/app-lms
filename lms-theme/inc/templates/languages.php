<?php
/**
 * Starter template: Lisan, a languages academy (Arabic, English, Turkish).
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

return array(
	'name'        => 'Lisan',
	'niche'       => __( 'Languages academy', 'yalla' ),
	'description' => __( 'Arabic, English and Turkish for beginners and working adults. Light, open and rounded, with a deep teal accent.', 'yalla' ),
	'content'     => 'languages',
	'design'      => array(
		'style'       => 'noir',
		'mode'        => 'light',
		'brand'       => '#0f766e',
		'panel'       => '',
		'font_latin'  => 'Readex Pro',
		'font_arabic' => 'Readex Pro',
		'corners'     => 'Round',
	),
	'sections'    => array( 'hero', 'courses', 'paths', 'instructors', 'why', 'journal', 'faq' ),
	'copy'        => array(
		'en' => array(
			'hero_chip_tag'     => '',
			'hero_chip'         => 'Small conversation groups start every month',
			'hero_title'        => 'Speak from the first lesson.',
			'hero_lead'         => 'Arabic, English and Turkish taught through real conversations, short daily practice and teachers who grew up with the language.',
			'hero_btn1'         => 'Choose a language',
			'hero_btn2'         => 'Try a free lesson',
			'paths_title'       => 'English for work',
			'paths_lead'        => 'Two courses in order: speak with confidence, then write clearly.',
			'courses_title'     => 'Pick your language',
			'why_title'         => 'Learning that sticks',
			'why_lead'          => 'Ten minutes a day, real situations and honest corrections from a teacher.',
			'instructors_title' => 'Meet your {teachers.}',
			'journal_title'     => 'Tips for {learners.}',
			'faq_title'         => 'Before you {begin.}',
			'cta_title'         => 'A new language starts {with one sentence.}',
			'cta_btn1'          => 'Start a course',
			'footer_about'      => 'An online languages academy: Arabic, English and Turkish for beginners and working adults.',
		),
		'ar' => array(
			'hero_chip_tag'     => '',
			'hero_chip'         => 'مجموعات محادثة صغيرة تبدأ كل شهر',
			'hero_title'        => 'تحدّث من الدرس الأول.',
			'hero_lead'         => 'العربية والإنجليزية والتركية من خلال محادثات حقيقية وتدريب يومي قصير ومعلمين نشأوا على اللغة.',
			'hero_btn1'         => 'اختر لغتك',
			'hero_btn2'         => 'جرّب درسًا مجانيًا',
			'paths_title'       => 'الإنجليزية للعمل',
			'paths_lead'        => 'كورسان بالترتيب: تحدّث بثقة، ثم اكتب بوضوح.',
			'courses_title'     => 'اختر لغتك',
			'why_title'         => 'تعلّم يبقى معك',
			'why_lead'          => 'عشر دقائق يوميًا، ومواقف حقيقية، وتصحيح صادق من معلم.',
			'instructors_title' => 'تعرّف على {معلميك.}',
			'journal_title'     => 'نصائح {للمتعلمين.}',
			'faq_title'         => 'قبل أن {تبدأ.}',
			'cta_title'         => 'اللغة الجديدة تبدأ {بجملة واحدة.}',
			'cta_btn1'          => 'ابدأ كورسًا',
			'footer_about'      => 'أكاديمية لغات إلكترونية: العربية والإنجليزية والتركية للمبتدئين والعاملين.',
		),
	),
);
