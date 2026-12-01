<?php
/**
 * Starter template: Revision, exam preparation and tutoring for the final
 * years of high school.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

return array(
	'name'        => 'Revision',
	'niche'       => __( 'Exam preparation and tutoring', 'yalla' ),
	'description' => __( 'Maths, physics, English and study skills for the final school year. Clear, friendly and rounded, with a confident blue.', 'yalla' ),
	'content'     => 'exams',
	'design'      => array(
		'style'       => 'academy',
		'mode'        => 'light',
		'brand'       => '#2f6fde',
		'panel'       => '#102a52',
		'font_latin'  => 'Plus Jakarta Sans',
		'font_arabic' => 'Noto Kufi Arabic',
		'corners'     => 'Round',
	),
	'sections'    => array( 'hero', 'courses', 'paths', 'why', 'faq', 'instructors', 'journal' ),
	'copy'        => array(
		'en' => array(
			'hero_chip_tag'     => 'New',
			'hero_chip'         => 'Final-year revision groups are open',
			'hero_title'        => 'Walk into the exam {ready.}',
			'hero_lead'         => 'Maths, physics and English for the final school year: short lessons, worked examples, timed practice exams and teachers who mark like examiners.',
			'hero_btn1'         => 'Find your subject',
			'hero_btn2'         => 'Try a free lesson',
			'paths_title'       => 'Your final-year {plan.}',
			'courses_title'     => 'Revise one subject {at a time.}',
			'why_title'         => 'Practice that feels like {the real exam.}',
			'instructors_title' => 'Teachers who {know the exam.}',
			'journal_title'     => 'Study {tips.}',
			'faq_title'         => 'Questions from {parents and students.}',
			'cta_title'         => 'Good results start {with a plan.}',
			'cta_btn2'          => 'Talk to a teacher',
			'footer_about'      => 'Online revision for the final school year: maths, physics, English and study skills, with practice exams.',
		),
		'ar' => array(
			'hero_chip_tag'     => 'جديد',
			'hero_chip'         => 'مجموعات مراجعة الصف الأخير مفتوحة',
			'hero_title'        => 'ادخل الامتحان {مستعدًا.}',
			'hero_lead'         => 'الرياضيات والفيزياء والإنجليزية للصف الأخير: دروس قصيرة وأمثلة محلولة واختبارات تدريبية بوقت ومعلمون يصححون كما يصحح الممتحن.',
			'hero_btn1'         => 'اختر مادتك',
			'hero_btn2'         => 'جرّب درسًا مجانيًا',
			'paths_title'       => 'خطتك للصف {الأخير.}',
			'courses_title'     => 'راجع مادة واحدة {في كل مرة.}',
			'why_title'         => 'تدريب يشبه {الامتحان الحقيقي.}',
			'instructors_title' => 'معلمون {يعرفون الامتحان.}',
			'journal_title'     => 'نصائح {للمذاكرة.}',
			'faq_title'         => 'أسئلة من {الأهالي والطلاب.}',
			'cta_title'         => 'النتائج الجيدة تبدأ {بخطة.}',
			'cta_btn2'          => 'تحدث إلى معلم',
			'footer_about'      => 'مراجعة إلكترونية للصف الأخير: الرياضيات والفيزياء والإنجليزية ومهارات المذاكرة، مع اختبارات تدريبية.',
		),
	),
);
