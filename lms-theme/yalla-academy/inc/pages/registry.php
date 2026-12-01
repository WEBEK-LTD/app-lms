<?php
/**
 * Yalla Academy pages: the registry of every page the site needs.
 *
 * Titles, excerpts and SEO texts follow the language the pages are built in
 * (yacp_t()); slugs stay English.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Every page the site needs.
 *
 * Layout: designed (Elementor when active, blocks otherwise) | simple (blocks) | policy | woo | posts.
 * SEO:    [ SEO title, meta description, focus keyword, secondary keywords ].
 *
 * @return array<string, array>
 */
function yacp_pages() {
	$p = array(
		'home'      => array(
			'title'   => yacp_t( 'Home', 'الرئيسية' ),
			'slug'    => 'home',
			'group'   => __( 'Main pages', 'yalla' ),
			'layout'  => 'designed',
			'excerpt' => yacp_t(
				'Learn to build, publish and grow your own Android and iOS app with Yallapp: free courses on Yallapp Studio and on publishing to Google Play, the App Store and more.',
				'تعلّم كيف تبني تطبيقك الخاص على Android وiOS وتنشره وتنمّيه مع Yallapp: دورات مجانية عن Yallapp Studio وعن النشر على Google Play وApp Store وغيرهما.'
			),
			'seo'     => array(
				yacp_t( 'Yalla Academy | Learn to Build and Publish Your App with Yallapp', 'أكاديمية يلا | تعلّم بناء تطبيقك ونشره مع Yallapp' ),
				yacp_t(
					'Free courses that take you from your first page in Yallapp Studio to your app on Google Play and the App Store: the editor, templates, builds, store listings and updates.',
					'دورات مجانية تأخذك من أول صفحة في Yallapp Studio إلى تطبيقك على Google Play وApp Store: المحرر والقوالب والإصدارات وصفحات المتاجر والتحديثات.'
				),
				yacp_t( 'learn Yallapp', 'تعلم Yallapp' ),
				yacp_t( 'Yallapp Studio course, publish an app on Google Play, App Store publishing, build your own app', 'دورة Yallapp Studio، نشر تطبيق على Google Play، النشر على App Store، بناء تطبيقك الخاص' ),
			),
		),
		'studio'    => array(
			'title'   => yacp_t( 'Yallapp Studio', 'Yallapp Studio' ),
			'slug'    => 'studio',
			'group'   => __( 'Main pages', 'yalla' ),
			'layout'  => 'designed',
			'excerpt' => yacp_t(
				'The Yallapp Studio handbook: start from a demo, design every screen element by element, use premium elements, templates and Studio Market, and publish your pages without a new build.',
				'دليل Yallapp Studio: ابدأ من عرض تجريبي، وصمّم كل شاشة عنصرًا عنصرًا، واستخدم العناصر المميزة والقوالب وماركت Studio، وانشر صفحاتك دون إصدار جديد.'
			),
			'seo'     => array(
				yacp_t( 'Yallapp Studio Handbook | Elements, Templates and Studio Market', 'دليل Yallapp Studio | العناصر والقوالب وماركت Studio' ),
				yacp_t(
					'Learn Yallapp Studio step by step: demos and their two looks, every element and setting, premium elements, ready sections, whole designs and buying or selling templates on Studio Market.',
					'تعلّم Yallapp Studio خطوة بخطوة: العروض التجريبية وشكلاها، وكل عنصر وإعداد، والعناصر المميزة، والأقسام الجاهزة، والتصاميم الكاملة، وشراء القوالب أو بيعها في ماركت Studio.'
				),
				yacp_t( 'Yallapp Studio', 'Yallapp Studio' ),
				yacp_t( 'Studio editor, Studio templates, Studio Market, premium elements, app design', 'محرر Studio، قوالب Studio، ماركت Studio، العناصر المميزة، تصميم التطبيقات' ),
			),
		),
		'publish'   => array(
			'title'   => yacp_t( 'Publishing', 'النشر' ),
			'slug'    => 'publishing',
			'group'   => __( 'Main pages', 'yalla' ),
			'layout'  => 'designed',
			'excerpt' => yacp_t(
				'Put your app on Google Play, the App Store, Samsung Galaxy Store, Huawei AppGallery and Xiaomi GetApps under your own name: developer accounts, builds, updates and what the reviewers check.',
				'ضع تطبيقك على Google Play وApp Store وSamsung Galaxy Store وHuawei AppGallery وXiaomi GetApps باسمك: حسابات المطوّرين والإصدارات والتحديثات وما يتحقق منه المراجعون.'
			),
			'seo'     => array(
				yacp_t( 'Publish Your App on Google Play and the App Store | Yalla Academy', 'انشر تطبيقك على Google Play وApp Store | أكاديمية يلا' ),
				yacp_t(
					'How to publish a Yallapp app on Google Play, the App Store, Galaxy Store, AppGallery and GetApps: developer accounts, builds and downloads, updates, store rejections and the Ready to submit check.',
					'كيف تنشر تطبيق Yallapp على Google Play وApp Store وGalaxy Store وAppGallery وGetApps: حسابات المطوّرين، والإصدارات والتنزيلات، والتحديثات، ورفض المتاجر، وفحص الجاهزية للإرسال.'
				),
				yacp_t( 'publish an app on Google Play', 'نشر تطبيق على Google Play' ),
				yacp_t( 'publish on the App Store, Google Play developer account, app store rejection, release an app update', 'النشر على App Store، حساب مطوّر Google Play، رفض المتجر للتطبيق، إصدار تحديث للتطبيق' ),
			),
		),
		'about'     => array(
			'title'   => yacp_t( 'About', 'من نحن' ),
			'slug'    => 'about',
			'group'   => __( 'Main pages', 'yalla' ),
			'layout'  => 'designed',
			'excerpt' => yacp_t(
				'Yalla Academy teaches people to build, publish and grow their own apps with Yallapp, in plain words and with real screens.',
				'أكاديمية يلا تعلّم الناس بناء تطبيقاتهم الخاصة ونشرها وتنميتها مع Yallapp، بكلمات بسيطة وبشاشات حقيقية.'
			),
			'seo'     => array(
				yacp_t( 'About Yalla Academy | Learn Yallapp from the Start', 'عن أكاديمية يلا | تعلّم Yallapp من البداية' ),
				yacp_t(
					'Yalla Academy is the place to learn Yallapp: free courses, live sessions and a community for people building their own Android and iOS apps.',
					'أكاديمية يلا هي المكان الذي تتعلّم فيه Yallapp: دورات مجانية وجلسات مباشرة ومجتمع لمن يبنون تطبيقاتهم الخاصة على Android وiOS.'
				),
				yacp_t( 'Yalla Academy', 'أكاديمية يلا' ),
				yacp_t( 'Yallapp courses, learn app building', 'دورات Yallapp، تعلّم بناء التطبيقات' ),
			),
		),
		'contact'   => array(
			'title'   => yacp_t( 'Contact', 'تواصل معنا' ),
			'slug'    => 'contact',
			'group'   => __( 'Main pages', 'yalla' ),
			'layout'  => 'designed',
			'excerpt' => yacp_t(
				'Questions about a course or your account? Talk to Yalla Academy, or ask other app makers in the community.',
				'لديك سؤال عن دورة أو عن حسابك؟ تواصل مع أكاديمية يلا، أو اسأل صنّاع التطبيقات الآخرين في المجتمع.'
			),
			'seo'     => array(
				yacp_t( 'Contact Yalla Academy', 'تواصل مع أكاديمية يلا' ),
				yacp_t(
					'Contact Yalla Academy about courses, live sessions and your learner account, or join the Yallapp Community to ask other app makers.',
					'تواصل مع أكاديمية يلا بخصوص الدورات والجلسات المباشرة وحسابك كمتعلّم، أو انضم إلى مجتمع Yallapp لتسأل صنّاع التطبيقات الآخرين.'
				),
				yacp_t( 'contact Yalla Academy', 'التواصل مع أكاديمية يلا' ),
				'',
			),
		),
		'faq'       => array(
			'title'   => yacp_t( 'FAQ', 'الأسئلة الشائعة' ),
			'slug'    => 'faq',
			'group'   => __( 'Main pages', 'yalla' ),
			'layout'  => 'simple',
			'excerpt' => yacp_t(
				'Answers to common questions about the academy, Yallapp Studio, publishing to the stores and your account.',
				'إجابات عن الأسئلة الشائعة حول الأكاديمية وYallapp Studio والنشر على المتاجر وحسابك.'
			),
			'seo'     => array(
				yacp_t( 'FAQ | Yalla Academy', 'الأسئلة الشائعة | أكاديمية يلا' ),
				yacp_t(
					'Answers about Yalla Academy courses, Yallapp Studio, plans for each app, publishing on Google Play and the App Store, updates and store rejections.',
					'إجابات عن دورات أكاديمية يلا، وYallapp Studio، وباقة كل تطبيق، والنشر على Google Play وApp Store، والتحديثات ورفض المتاجر.'
				),
				yacp_t( 'Yallapp FAQ', 'أسئلة Yallapp الشائعة' ),
				'',
			),
		),
		'journal'   => array(
			'title'  => yacp_t( 'Journal', 'المدونة' ),
			'slug'   => 'journal',
			'group'  => __( 'Main pages', 'yalla' ),
			'layout' => 'posts',
		),
		'shop'      => array(
			'title'    => yacp_t( 'Store', 'المتجر' ),
			'slug'     => 'store',
			'group'    => __( 'Store & learning', 'yalla' ),
			'layout'   => 'woo',
			'requires' => 'woo',
			'woo'      => 'shop',
		),
		'cart'      => array(
			'title'    => yacp_t( 'Cart', 'السلة' ),
			'slug'     => 'cart',
			'group'    => __( 'Store & learning', 'yalla' ),
			'layout'   => 'woo',
			'requires' => 'woo',
			'woo'      => 'cart',
		),
		'checkout'  => array(
			'title'    => yacp_t( 'Checkout', 'إتمام الطلب' ),
			'slug'     => 'checkout',
			'group'    => __( 'Store & learning', 'yalla' ),
			'layout'   => 'woo',
			'requires' => 'woo',
			'woo'      => 'checkout',
		),
		'myaccount' => array(
			'title'    => yacp_t( 'My account', 'حسابي' ),
			'slug'     => 'my-account',
			'group'    => __( 'Store & learning', 'yalla' ),
			'layout'   => 'woo',
			'requires' => 'woo',
			'woo'      => 'myaccount',
		),
		'dashboard' => array(
			'title'    => yacp_t( 'Dashboard', 'لوحة الطالب' ),
			'slug'     => 'dashboard',
			'group'    => __( 'Store & learning', 'yalla' ),
			'layout'   => 'simple',
			'requires' => 'lms',
			'note'     => __( 'Made and kept by Yalla LMS', 'yalla' ),
			'excerpt'  => yacp_t( 'Your courses, progress and account.', 'دوراتك وتقدّمك وحسابك.' ),
		),
		'practice'  => array(
			'title'   => yacp_t( 'Practice exams', 'امتحانات تدريبية' ),
			'slug'    => 'practice-exams',
			'group'   => __( 'Student dashboard', 'yalla' ),
			'layout'  => 'simple',
			'note'    => __( 'Add the practice quizzes', 'yalla' ),
			'excerpt' => yacp_t( 'Timed practice quizzes on Studio and publishing, with your score at once.', 'اختبارات تدريبية بوقت محدد عن Studio والنشر، مع نتيجتك فورًا.' ),
			'seo'     => array(
				yacp_t( 'Practice Exams | Yalla Academy', 'امتحانات تدريبية | أكاديمية يلا' ),
				yacp_t( 'Practice quizzes on Yallapp Studio and publishing to the stores, with your score as soon as you send your answers.', 'اختبارات تدريبية عن Yallapp Studio والنشر على المتاجر، مع نتيجتك بمجرد إرسال إجاباتك.' ),
				'',
				yacp_t( 'Yallapp quiz, Studio practice exam', 'اختبار Yallapp، امتحان تدريبي على Studio' ),
			),
		),
		'results'   => array(
			'title'   => yacp_t( 'My past results', 'نتائجي السابقة' ),
			'slug'    => 'my-past-results',
			'group'   => __( 'Student dashboard', 'yalla' ),
			'layout'  => 'simple',
			'note'    => __( 'Add the results list', 'yalla' ),
			'excerpt' => yacp_t( 'Your practice exam history.', 'سجل امتحاناتك التدريبية.' ),
		),
		'free'      => array(
			'title'   => yacp_t( 'Free lessons', 'دروس مجانية' ),
			'slug'    => 'free-lessons',
			'group'   => __( 'Student dashboard', 'yalla' ),
			'layout'  => 'simple',
			'note'    => __( 'Add the free lessons', 'yalla' ),
			'excerpt' => yacp_t( 'Short lessons anyone can open, a taste of how we teach.', 'دروس قصيرة يفتحها أي شخص، لتتعرّف على طريقتنا في التعليم.' ),
		),
		'privacy'   => array(
			'title'  => yacp_t( 'Privacy Policy', 'سياسة الخصوصية' ),
			'slug'   => 'privacy-policy',
			'group'  => __( 'Legal', 'yalla' ),
			'layout' => 'policy',
			'seo'    => array(
				yacp_t( 'Privacy Policy | Yalla Academy', 'سياسة الخصوصية | أكاديمية يلا' ),
				yacp_t( 'How Yalla Academy collects, uses and protects the personal information of learners and visitors.', 'كيف تجمع أكاديمية يلا المعلومات الشخصية للمتعلّمين والزوار وتستخدمها وتحميها.' ),
				yacp_t( 'privacy policy', 'سياسة الخصوصية' ),
				'',
			),
		),
		'refund'    => array(
			'title'  => yacp_t( 'Refund & Cancellation Policy', 'سياسة الاسترداد والإلغاء' ),
			'slug'   => 'refund-policy',
			'group'  => __( 'Legal', 'yalla' ),
			'layout' => 'policy',
			'seo'    => array(
				yacp_t( 'Refund & Cancellation Policy | Yalla Academy', 'سياسة الاسترداد والإلغاء | أكاديمية يلا' ),
				yacp_t( 'How cancellations and refunds work for courses, live sessions and other items bought from Yalla Academy.', 'كيف يتم الإلغاء والاسترداد للدورات والجلسات المباشرة وغيرها مما يُشترى من أكاديمية يلا.' ),
				yacp_t( 'refund policy', 'سياسة الاسترداد' ),
				'',
			),
		),
		'terms'     => array(
			'title'  => yacp_t( 'Terms & Conditions', 'الشروط والأحكام' ),
			'slug'   => 'terms-and-conditions',
			'group'  => __( 'Legal', 'yalla' ),
			'layout' => 'policy',
			'seo'    => array(
				yacp_t( 'Terms & Conditions | Yalla Academy', 'الشروط والأحكام | أكاديمية يلا' ),
				yacp_t( 'The terms for using the Yalla Academy website, your learner account, courses, live sessions and course materials.', 'شروط استخدام موقع أكاديمية يلا وحسابك كمتعلّم والدورات والجلسات المباشرة ومواد الدورات.' ),
				yacp_t( 'terms and conditions', 'الشروط والأحكام' ),
				'',
			),
		),
		'cookies'   => array(
			'title'  => yacp_t( 'Cookie Policy', 'سياسة ملفات تعريف الارتباط' ),
			'slug'   => 'cookie-policy',
			'group'  => __( 'Legal', 'yalla' ),
			'layout' => 'policy',
			'seo'    => array(
				yacp_t( 'Cookie Policy | Yalla Academy', 'سياسة ملفات تعريف الارتباط | أكاديمية يلا' ),
				yacp_t( 'The cookies the Yalla Academy website uses and how to manage them.', 'ملفات تعريف الارتباط التي يستخدمها موقع أكاديمية يلا وكيف تتحكّم فيها.' ),
				yacp_t( 'cookie policy', 'سياسة ملفات تعريف الارتباط' ),
				'',
			),
		),
	);
	return apply_filters( 'yalla_ac_setup_pages', $p );
}
