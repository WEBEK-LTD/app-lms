<?php
/**
 * Starter template: Ledger, a business and marketing school.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

return array(
	'name'        => 'Ledger',
	'niche'       => __( 'Business and marketing', 'yalla' ),
	'description' => __( 'Marketing, finance, sales and content for small business owners. Crisp editorial pages with an ochre accent on charcoal.', 'yalla' ),
	'content'     => 'business',
	'design'      => array(
		'style'       => 'academy',
		'mode'        => 'light',
		'brand'       => '#a8641a',
		'panel'       => '#1b2230',
		'font_latin'  => 'Hanken Grotesk',
		'font_arabic' => 'IBM Plex Sans Arabic',
		'corners'     => 'Sharp',
	),
	'sections'    => array( 'hero', 'courses', 'why', 'paths', 'instructors', 'testimonials', 'journal', 'faq' ),
	'copy'        => array(
		'en' => array(
			'hero_chip_tag'     => 'New',
			'hero_chip'         => 'The small business course pack is open',
			'hero_title'        => 'Build a business that {pays its way.}',
			'hero_lead'         => 'Practical courses in marketing, money, sales and content for owners and first managers. Short lessons, worksheets you use the same day, and exams that check it stuck.',
			'hero_btn1'         => 'Browse courses',
			'hero_btn2'         => 'Watch a free lesson',
			'paths_title'       => 'Grow step {by step.}',
			'courses_title'     => 'Skills you use {on Monday.}',
			'why_title'         => 'Taught by people who {run businesses.}',
			'instructors_title' => 'Owners, marketers {and accountants.}',
			'journal_title'     => 'Notes for {owners.}',
			'cta_title'         => 'Good businesses are built {one decision at a time.}',
			'footer_about'      => 'Online courses in marketing, finance, sales and content for small business owners and their teams.',
		),
		'ar' => array(
			'hero_chip_tag'     => 'جديد',
			'hero_chip'         => 'باقة كورسات المشاريع الصغيرة متاحة الآن',
			'hero_title'        => 'ابنِ مشروعًا {يغطي تكاليفه.}',
			'hero_lead'         => 'كورسات عملية في التسويق والمال والمبيعات والمحتوى لأصحاب المشاريع والمديرين الجدد. دروس قصيرة، وأوراق عمل تستخدمها في اليوم نفسه، واختبارات تتأكد من الفهم.',
			'hero_btn1'         => 'تصفح الكورسات',
			'hero_btn2'         => 'شاهد درسًا مجانيًا',
			'paths_title'       => 'انمُ خطوة {بخطوة.}',
			'courses_title'     => 'مهارات تستخدمها {يوم الأحد.}',
			'why_title'         => 'يدرّسها من {يديرون مشاريع.}',
			'instructors_title' => 'أصحاب مشاريع ومسوّقون {ومحاسبون.}',
			'journal_title'     => 'ملاحظات لأصحاب {المشاريع.}',
			'cta_title'         => 'المشاريع الجيدة تُبنى {قرارًا بعد قرار.}',
			'footer_about'      => 'كورسات إلكترونية في التسويق والمال والمبيعات والمحتوى لأصحاب المشاريع الصغيرة وفرقهم.',
		),
	),
);
