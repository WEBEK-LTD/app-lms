<?php
/**
 * Yalla Academy pages: the content of the designed pages (Home, Yallapp Studio, Publishing, About,
 * Contact) and of the simple pages (FAQ, Practice exams, My past results, Free lessons and the
 * store pages).
 *
 * Every fact about Yallapp comes from Yallapp's own documentation and tutorials. Every visible
 * text goes through yacp_t( English, Arabic ). Course prices are never written here: the courses
 * are free, and anything sold comes from the store.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * Contact details saved on the setup screen.
 *
 * @return array
 */
function yacp_contact() {
	$saved = get_option( 'yac_setup_contact', array() );
	return wp_parse_args(
		is_array( $saved ) ? $saved : array(),
		array(
			'email'         => '',
			'whatsapp'      => '',
			'phone'         => '',
			'community_url' => 'https://community.yallapp.com.tr',
			'youtube'       => '',
			'facebook'      => '',
			'instagram'     => '',
			'company'       => '',
		)
	);
}

/**
 * The course list (Yalla LMS), else the Studio page.
 *
 * @return string
 */
function yacp_courses_url() {
	$url = function_exists( 'yalla_theme_courses_url' ) ? yalla_theme_courses_url() : '';
	return $url ? $url : yacp_page_url( 'studio' );
}

/*
 * -------------------------------------------------------------------------
 * Shared sections.
 * -------------------------------------------------------------------------
 */

/**
 * Learner quotes for the reviews slider: [ name, source, quote, tag ].
 *
 * These are sample quotes with made-up names, to be replaced with the academy's own learners' words.
 *
 * @return array
 */
function yacp_reviews() {
	$src = yacp_t( 'Learner', 'متعلّم' );
	return array(
		array(
			yacp_t( 'Nour Hassan', 'نور حسن' ),
			yacp_t( 'Learner', 'متعلّمة' ),
			yacp_t( 'I started from the Ufuq Academy demo, chose its Gold ring look and had my own academy app on my phone the same evening. The lesson on Make it yours saved me hours.', 'بدأت من العرض التجريبي Ufuq Academy، واخترت شكله Gold ring، وكان تطبيق أكاديميتي على هاتفي في المساء نفسه. درس «خلّيه بتاعك» وفّر عليّ ساعات.' ),
			yacp_t( 'Studio track', 'مسار Studio' ),
		),
		array(
			yacp_t( 'Omar Khaled', 'عمر خالد' ),
			$src,
			yacp_t( 'The publishing course walked me through Play Console screen by screen. I set the review number and fixed code before sending, and the reviewers signed in without a problem.', 'أخذتني دورة النشر في Play Console شاشةً بشاشة. ضبطت رقم المراجعة والرمز الثابت قبل الإرسال، فدخل المراجعون إلى التطبيق دون مشكلة.' ),
			yacp_t( 'Published on Google Play', 'منشور على Google Play' ),
		),
		array(
			yacp_t( 'Salma Adel', 'سلمى عادل' ),
			yacp_t( 'Learner', 'متعلّمة' ),
			yacp_t( 'I was afraid of the editor. Rows, columns and layers finally make sense, and I designed my own course card instead of the app’s card.', 'كنت أخاف من المحرر. الآن صار للصف والعمود والطبقات معنى، وصمّمت بطاقة الدورة بنفسي بدل بطاقة التطبيق.' ),
			'',
		),
		array(
			yacp_t( 'Youssef Tarek', 'يوسف طارق' ),
			$src,
			yacp_t( 'The table of what needs a new build is on my desk. I change pages and texts every week and they show the next time the app opens.', 'جدول «ما الذي يحتاج إلى إصدار جديد» على مكتبي. أغيّر الصفحات والنصوص كل أسبوع فتظهر في المرة التالية التي يُفتح فيها التطبيق.' ),
			yacp_t( 'Publishing track', 'مسار النشر' ),
		),
		array(
			yacp_t( 'Mariam Fathy', 'مريم فتحي' ),
			yacp_t( 'Learner', 'متعلّمة' ),
			yacp_t( 'Clear Arabic, real screens and short lessons. I followed the live session from my phone after work and built along with it.', 'عربية واضحة وشاشات حقيقية ودروس قصيرة. تابعت الجلسة المباشرة من هاتفي بعد العمل وبنيت معها خطوة بخطوة.' ),
			'',
		),
		array(
			yacp_t( 'Karim Mostafa', 'كريم مصطفى' ),
			$src,
			yacp_t( 'My first iPhone listing showed prices in the screenshots. The lesson on store rejections showed me exactly what to remove before I sent it again.', 'كانت لقطات الشاشة في أول صفحة لي على iPhone تعرض الأسعار. أراني درس رفض المتاجر بالضبط ما يجب حذفه قبل أن أرسل التطبيق مرة أخرى.' ),
			yacp_t( 'On the App Store', 'على App Store' ),
		),
		array(
			yacp_t( 'Hana Saeed', 'هنا سعيد' ),
			yacp_t( 'Learner', 'متعلّمة' ),
			yacp_t( 'I previewed a Studio Market template on my own app before I took it, then changed it until it felt like mine. The course explained the plans before I paid anything.', 'عاينت قالبًا من ماركت Studio على تطبيقي قبل أن آخذه، ثم غيّرته حتى صار يشبهني. شرحت لي الدورة الخطط قبل أن أدفع أي شيء.' ),
			'',
		),
		array(
			yacp_t( 'Ahmed Samir', 'أحمد سمير' ),
			$src,
			yacp_t( 'Galaxy Store and AppGallery looked complicated. I uploaded the first version by hand, connected my accounts, and now every new version goes there by itself.', 'كان Galaxy Store وAppGallery يبدوان معقّدين. رفعت الإصدار الأول يدويًا، وربطت حساباتي، والآن يصل كل إصدار جديد إليهما تلقائيًا.' ),
			yacp_t( 'Three more stores', 'ثلاثة متاجر أخرى' ),
		),
		array(
			yacp_t( 'Layla Mansour', 'ليلى منصور' ),
			yacp_t( 'Learner', 'متعلّمة' ),
			yacp_t( 'The practice exams showed me what I had missed before I started my real project, so I went back to those two lessons first.', 'أظهرت لي الامتحانات التدريبية ما فاتني قبل أن أبدأ مشروعي الحقيقي، فرجعت إلى هذين الدرسين أولًا.' ),
			'',
		),
		array(
			yacp_t( 'Tamer Fouad', 'تامر فؤاد' ),
			$src,
			yacp_t( 'Someone in the community had already solved my exact problem with the bottom tabs, and shared the steps with screenshots.', 'كان أحد أعضاء المجتمع قد حلّ مشكلتي نفسها مع التبويبات السفلية، وشارك الخطوات مع لقطات الشاشة.' ),
			'',
		),
	);
}

/**
 * "Our learners": learner photos + reviews slider on a navy panel.
 *
 * @return array Section.
 */
function yacp_sec_champions() {
	$title = yacp_t( 'From the first page', 'من الصفحة الأولى' );
	$hl    = yacp_t( 'to the stores.', 'إلى المتاجر.' );
	$badge = '<a class="yacp-score" href="' . esc_url( yacp_courses_url() ) . '"><b>' . esc_html( yacp_t( 'Free', 'مجانًا' ) ) . '</b><span><strong>' . esc_html( yacp_t( 'every course', 'كل الدورات' ) ) . '</strong>' . esc_html( yacp_t( 'Studio and publishing', 'Studio والنشر' ) ) . '</span></a>';
	$head  = '<div class="yacp-champ__head">' . str_replace( 'yac-kicker', 'yac-kicker yac-kicker--light', yacp_heading( yacp_t( 'Our learners', 'متعلّمونا' ), $title, '', '', $badge ) ) . '</div>';
	$head  = str_replace( '<h2 class="yac-title">' . esc_html( $title ) . '</h2>', '<h2 class="yac-title">' . esc_html( $title ) . ' <span class="yac-hl">' . esc_html( $hl ) . '</span></h2>', $head );

	$cards = '';
	foreach ( yacp_reviews() as $r ) {
		$words  = preg_split( '/\s+/', trim( preg_replace( '/[^\p{L}\s]/u', '', $r[0] ) ) );
		$ini    = mb_strtoupper( mb_substr( $words[0], 0, 1 ) . ( isset( $words[1] ) ? mb_substr( $words[1], 0, 1 ) : '' ) );
		$cards .= '<figure class="yacp-rv"><span class="yacp-rv__q" aria-hidden="true">“</span><blockquote>' . esc_html( $r[2] ) . '</blockquote><figcaption><span class="yacp-rv__ini" aria-hidden="true">' . esc_html( $ini ) . '</span><span class="yacp-rv__who"><b>' . esc_html( $r[0] ) . '</b>' . esc_html( $r[1] ) . '</span>' . ( $r[3] ? '<span class="yacp-rv__tag">' . esc_html( $r[3] ) . '</span>' : '' ) . '</figcaption></figure>';
	}
	$nav     = '<div class="yac-slider__nav"><button type="button" class="yac-arrow" data-yac-prev aria-label="' . esc_attr( yacp_t( 'Previous quotes', 'الآراء السابقة' ) ) . '">' . yacp_icon( 'arrow-l', 18 ) . '</button><button type="button" class="yac-arrow" data-yac-next aria-label="' . esc_attr( yacp_t( 'Next quotes', 'الآراء التالية' ) ) . '">' . yacp_icon( 'arrow', 18 ) . '</button></div>';
	$note    = '<!-- Sample quotes with made-up names: replace them with your own learners’ words. -->';
	$reviews = '<div class="yac-slider yacp-reviews" data-yac-slider>' . $note . '<div class="yacp-reviews__head"><h3>' . esc_html( yacp_t( 'In their words', 'بكلماتهم' ) ) . '</h3>' . $nav . '</div><div class="yac-track">' . $cards . '</div></div>';

	return array(
		'id'   => 'learners',
		'bg'   => 'panel',
		'cls'  => 'yacp-champ',
		'pad'  => array( 110, 110 ),
		'cols' => array(
			array(
				'items' => array(
					array( 'html' => $head ),
					array(
						'gallery' => array(
							'label'   => yacp_t( 'learner photos (6 photos)', 'صور المتعلّمين (6 صور)' ),
							'layout'  => 'masonry',
							'columns' => 3,
							'media'   => array( 'graduates-celebrating', 'learner-laptop', 'graduate', 'learner-phone', 'live-session', 'learner-notes' ),
						),
					),
					array( 'html' => $reviews ),
				),
			),
		),
	);
}

/**
 * Where and how you learn: two cards (online courses and live sessions; the community and your own app).
 *
 * @param bool $more Add what you need and how it runs.
 * @return array Section.
 */
function yacp_sec_locations( $more = false ) {
	$c        = yacp_contact();
	$card     = function ( $tag, $name, $lines, $blocks, $link_text, $link_url ) use ( $more ) {
		$out = '<div class="yacp-loc__body"><span class="yacp-chip">' . esc_html( $tag ) . '</span><h3>' . esc_html( $name ) . '</h3>' . yacp_list( $lines );
		if ( $more ) {
			$out .= '<div class="yacp-loc__more">';
			foreach ( $blocks as $label => $items ) {
				$out .= '<div><p class="yacp-mini">' . esc_html( $label ) . '</p><p>' . esc_html( implode( ' · ', $items ) ) . '</p></div>';
			}
			$out .= '</div>';
		}
		$ext  = 0 === strpos( $link_url, 'http' ) && false === strpos( $link_url, home_url() );
		$out .= '<a class="yac-link" href="' . esc_url( $link_url ) . '"' . ( $ext ? ' target="_blank" rel="noopener"' : '' ) . '>' . esc_html( $link_text ) . ' ' . yacp_icon( 'arrow-ur', 16 ) . '</a></div>';
		return $out;
	};
	$online   = $card(
		yacp_t( 'Online · any device', 'أونلاين · من أي جهاز' ),
		yacp_t( 'Courses and live sessions', 'الدورات والجلسات المباشرة' ),
		array(
			yacp_t( 'Courses made of short lessons with real screens, and a quiz at the end', 'دورات من دروس قصيرة بشاشات حقيقية، وفي آخرها اختبار' ),
			yacp_t( 'Live sessions where we build along together and answer your questions', 'جلسات مباشرة نبني فيها معًا خطوة بخطوة ونجيب عن أسئلتك' ),
			yacp_t( 'Your courses, progress and practice results in your student dashboard', 'دوراتك وتقدّمك ونتائج تدريبك في لوحة الطالب' ),
		),
		array(
			yacp_t( 'What you need', 'ما تحتاج إليه' ) => array( yacp_t( 'A computer or a phone', 'حاسوب أو هاتف' ), yacp_t( 'A free learner account', 'حساب متعلّم مجاني' ), yacp_t( 'A Yallapp account to practise in', 'حساب Yallapp للتدريب' ) ),
			yacp_t( 'How it runs', 'كيف تسير' )        => array( yacp_t( 'Lessons at your own pace', 'دروس بالسرعة التي تناسبك' ), yacp_t( 'Live dates in the Journal', 'مواعيد الجلسات في المدونة' ), yacp_t( 'Practice exams at any time', 'امتحانات تدريبية في أي وقت' ) ),
		),
		yacp_t( 'Browse the courses', 'تصفّح الدورات' ),
		yacp_courses_url()
	);
	$together = $card(
		yacp_t( 'Community · your own phone', 'المجتمع · هاتفك أنت' ),
		yacp_t( 'The community and your own app', 'المجتمع وتطبيقك أنت' ),
		array(
			yacp_t( 'Yallapp Community: ask other app makers and share what you built', 'مجتمع Yallapp: اسأل صنّاع التطبيقات الآخرين وشارك ما بنيته' ),
			yacp_t( 'Practise on your real app: Preview your app runs it in your browser, and its QR code opens it on your phone', 'تدرّب على تطبيقك الحقيقي: «معاينة تطبيقك» يشغّله في المتصفح، ورمز QR يفتحه على هاتفك' ),
			yacp_t( 'Install the APK on an Android phone, or test the iOS build with TestFlight', 'ثبّت ملف APK على هاتف Android، أو جرّب إصدار iOS عبر TestFlight' ),
		),
		array(
			yacp_t( 'Where to ask', 'أين تسأل' )  => array( yacp_t( 'Yallapp Community', 'مجتمع Yallapp' ), yacp_t( 'Our Contact page', 'صفحة التواصل' ), yacp_t( 'Support in your Yallapp dashboard', 'رابط الدعم في لوحة تحكم Yallapp' ) ),
			yacp_t( 'What to try', 'ماذا تجرّب' ) => array( yacp_t( 'A Studio demo, live', 'عرض Studio تجريبي مباشرة' ), yacp_t( 'Preview on the phone', 'المعاينة على الهاتف' ), yacp_t( 'Your first build', 'أول إصدار لك' ) ),
		),
		yacp_t( 'Open the community', 'افتح المجتمع' ),
		$c['community_url'] ? $c['community_url'] : yacp_page_url( 'contact' )
	);
	return array(
		'id'   => 'where',
		'pad'  => array( 120, 120 ),
		'cols' => array(
			array(
				'w'     => 50,
				'cls'   => 'yacp-card yacp-card--flush yacp-loc',
				'gap'   => 0,
				'items' => array(
					array(
						'image' => array(
							'alt'   => yacp_t( 'A learner following a live session on a laptop and a phone', 'متعلّم يتابع جلسة مباشرة على حاسوب وهاتف' ),
							'ratio' => '16x9',
							'media' => 'live-session',
						),
					),
					array( 'html' => $online ),
				),
			),
			array(
				'w'     => 50,
				'cls'   => 'yacp-card yacp-card--flush yacp-loc',
				'gap'   => 0,
				'items' => array(
					array(
						'image' => array(
							'alt'   => yacp_t( 'A learner checking a lesson on her phone', 'متعلّمة تتابع درسًا على هاتفها' ),
							'ratio' => '16x9',
							'media' => 'learner-phone',
						),
					),
					array( 'html' => $together ),
				),
			),
		),
		'gap'  => 20,
	);
}

/**
 * Prepend a heading row to a multi-column section by turning it into heading + columns.
 * (Sections hold one grid; a heading above the grid is a separate section with no bottom padding.)
 *
 * @param string $kicker Kicker.
 * @param string $title  Title.
 * @param string $dim    Grey part.
 * @param string $text   Right-hand note.
 * @param string $bg     Background.
 * @param int    $top    Top padding.
 * @return array Section.
 */
function yacp_sec_head( $kicker, $title, $dim = '', $text = '', $bg = 'white', $top = 120 ) {
	$right = $text ? '<p class="yacp-note">' . wp_kses_post( $text ) . '</p>' : '';
	return array(
		'bg'   => $bg,
		'pad'  => array( $top, 0 ),
		'cols' => array( array( 'items' => array( array( 'html' => yacp_heading( $kicker, $title, $dim, '', $right ) ) ) ) ),
	);
}

/**
 * On-this-page navigation bar.
 *
 * @param array $links Anchor => label.
 * @return array Section.
 */
function yacp_sec_subnav( $links ) {
	$nav = '<nav class="yacp-subnav" aria-label="' . esc_attr( yacp_t( 'On this page', 'في هذه الصفحة' ) ) . '">';
	foreach ( $links as $id => $label ) {
		$nav .= '<a href="#' . esc_attr( $id ) . '">' . esc_html( $label ) . '</a>';
	}
	return array(
		'cls'  => 'yacp-subnav-sec',
		'pad'  => array( 14, 14 ),
		'cols' => array( array( 'items' => array( array( 'html' => $nav . '</nav>' ) ) ) ),
	);
}

/**
 * Card with a title and a check list (the "course" card of the handbook pages).
 *
 * @param string   $name  Title.
 * @param string[] $items Lines.
 * @return string
 */
function yacp_course_card( $name, $items ) {
	return '<article class="yacp-course"><h3>' . esc_html( $name ) . '</h3>' . yacp_list( $items ) . '</article>';
}

/**
 * Numbered card.
 *
 * @param string $n Number.
 * @param string $t Title.
 * @param string $x Text.
 * @return string
 */
function yacp_num_card( $n, $t, $x ) {
	return '<div class="yacp-card yacp-soon"><span class="yacp-soon__n">' . esc_html( $n ) . '</span><h3>' . esc_html( $t ) . '</h3><p>' . esc_html( $x ) . '</p></div>';
}

/**
 * Three-column table: [ name, detail, value ].
 *
 * @param array  $rows  Rows.
 * @param string $label Accessible label.
 * @return string
 */
function yacp_table( $rows, $label ) {
	$out = '<div class="yacp-table" role="table" aria-label="' . esc_attr( $label ) . '">';
	foreach ( $rows as $r ) {
		$out .= '<div class="yacp-table__row" role="row"><b role="cell">' . esc_html( $r[0] ) . '</b><span role="cell">' . esc_html( $r[1] ) . '</span><strong role="cell">' . esc_html( $r[2] ) . '</strong></div>';
	}
	return $out . '</div>';
}

/*
 * -------------------------------------------------------------------------
 * Home.
 * -------------------------------------------------------------------------
 */

/**
 * Home sections.
 *
 * @return array
 */
function yacp_content_home() {
	$studio  = yacp_page_url( 'studio' );
	$publish = yacp_page_url( 'publish' );
	$courses = yacp_courses_url();
	$s       = array();

	$s[] = array(
		'widget'   => 'yac-hero',
		'settings' => array(
			'badge_tag'  => yacp_t( 'Free', 'مجانًا' ),
			'badge_text' => yacp_t( 'Courses on Yallapp Studio and publishing', 'دورات عن Yallapp Studio والنشر' ),
			'title'      => yacp_t( 'Build, publish and grow', 'ابنِ تطبيقك وانشره' ),
			'highlight'  => yacp_t( 'your own app.', 'ونمِّه بنفسك.' ),
			'text'       => yacp_t( 'Learn Yallapp from the first page to the stores: design every screen in Yallapp Studio, then publish your Android and iOS app on Google Play, the App Store and three more stores, under your own name. In plain words, with the real screens.', 'تعلّم Yallapp من الصفحة الأولى حتى المتاجر: صمّم كل شاشة في Yallapp Studio، ثم انشر تطبيقك على Android وiOS في Google Play وApp Store وثلاثة متاجر أخرى، باسمك أنت. بكلمات بسيطة وبالشاشات الحقيقية.' ),
			'btn1_text'  => yacp_t( 'Explore the program', 'استكشف البرنامج' ),
			'btn1_link'  => yacp_link( '#program' ),
			'btn2_text'  => yacp_t( 'Start a free course', 'ابدأ دورة مجانية' ),
			'btn2_link'  => yacp_link( $courses ),
			'stats'      => yacp_rows(
				array(
					array(
						'value' => yacp_t( '2 tracks', 'مساران' ),
						'label' => yacp_t( 'Studio and publishing', 'Studio والنشر' ),
					),
					array(
						'value' => yacp_t( '5 stores', '5 متاجر' ),
						'label' => yacp_t( 'Google Play, App Store and more', 'Google Play وApp Store وغيرهما' ),
					),
					array(
						'value' => yacp_t( 'Free', 'مجانًا' ),
						'label' => yacp_t( 'Every course', 'كل الدورات' ),
					),
				)
			),
			'image'      => yacp_media_value( 'learner-laptop' ),
			'cards'      => yacp_rows(
				array(
					array(
						'badge' => 'text',
						'icon'  => 'ST',
						'title' => yacp_t( 'Studio · Design', 'Studio · التصميم' ),
						'sub'   => yacp_t( 'Elements, templates and demos', 'العناصر والقوالب والعروض' ),
						'link'  => yacp_link( $studio ),
					),
					array(
						'badge' => 'text',
						'icon'  => 'GO',
						'title' => yacp_t( 'Publishing · Stores', 'النشر · المتاجر' ),
						'sub'   => yacp_t( 'Accounts, builds and reviews', 'الحسابات والإصدارات والمراجعة' ),
						'link'  => yacp_link( $publish ),
					),
				)
			),
			'chips'      => yacp_t( 'Studio, Publishing, Practice exams', 'Studio, النشر, امتحانات تدريبية' ),
		),
	);

	$s[] = array(
		'pad'      => array( 120, 120 ),
		'widget'   => 'yac-program',
		'settings' => array(
			'kicker'    => yacp_t( 'The program', 'البرنامج' ),
			'title'     => yacp_t( 'One app.', 'تطبيق واحد.' ),
			'title_dim' => yacp_t( 'Two tracks.', 'ومساران.' ),
			'text'      => '',
			'parts'     => yacp_rows(
				array(
					array(
						'tab'         => 'Studio',
						'kicker'      => yacp_t( 'Track 1 · Design', 'المسار 1 · التصميم' ),
						'status'      => yacp_t( 'Open to everyone', 'متاح للجميع' ),
						'title'       => yacp_t( 'Design your app in Yallapp Studio', 'صمّم تطبيقك في Yallapp Studio' ),
						'desc'        => yacp_t( 'Start from one of Studio’s 20 demos, a template or a blank page, then design every screen element by element: rows, columns, layers, pictures, buttons and lists in cards you design, for light and dark mode.', 'ابدأ من أحد عروض Studio التجريبية العشرين أو من قالب أو من صفحة بيضاء، ثم صمّم كل شاشة عنصرًا عنصرًا: صفوف وأعمدة وطبقات وصور وأزرار وقوائم في بطاقات تصمّمها أنت، للوضعين الفاتح والداكن.' ),
						'facts'       => implode(
							"\n",
							array(
								yacp_t( 'Start | A demo, a template or a blank page', 'البداية | عرض تجريبي أو قالب أو صفحة بيضاء' ),
								yacp_t( 'Editor | Elements, ready sections, templates', 'المحرر | العناصر والأقسام الجاهزة والقوالب' ),
								yacp_t( 'Screens | Phone and tablet, light and dark', 'الشاشات | هاتف وجهاز لوحي، فاتح وداكن' ),
								yacp_t( 'Publish | Pages go live without a new build', 'النشر | الصفحات تُنشر دون إصدار جديد' ),
							)
						),
						'price_aud'   => '',
						'price'       => yacp_t( 'Free', 'مجانًا' ),
						'price_label' => yacp_t( 'Every course', 'كل الدورات' ),
						'btn'         => yacp_t( 'Open the Studio handbook', 'افتح دليل Studio' ),
						'link'        => yacp_link( $studio ),
						'show_list'   => 'yes',
						'cat'         => '',
						'manual'      => implode(
							"\n",
							array(
								yacp_t( 'Build your first Studio app | Course · beginner · 3 lessons and a quiz', 'ابنِ تطبيقك الأول في Studio | دورة · مبتدئ · 3 دروس واختبار' ) . ' | ' . $courses . '#first-studio-app',
								yacp_t( 'Where to start: a demo or an empty project | Handbook', 'من أين تبدأ: عرض تجريبي أم مشروع فارغ | الدليل' ) . ' | ' . $studio . '#start',
								yacp_t( 'The Studio editor: every element | Handbook', 'محرر Studio: كل العناصر | الدليل' ) . ' | ' . $studio . '#elements',
								yacp_t( 'Settings every element has | Handbook', 'الإعدادات المشتركة بين كل العناصر | الدليل' ) . ' | ' . $studio . '#settings',
								yacp_t( 'Premium elements | Handbook', 'العناصر المميزة | الدليل' ) . ' | ' . $studio . '#premium',
								yacp_t( 'Ready sections, templates and demos | Handbook', 'الأقسام الجاهزة والقوالب والعروض | الدليل' ) . ' | ' . $studio . '#templates',
								yacp_t( 'Studio Market: buy, apply and sell | Handbook', 'ماركت Studio: الشراء والتطبيق والبيع | الدليل' ) . ' | ' . $studio . '#market',
							)
						),
					),
					array(
						'tab'         => yacp_t( 'Publishing', 'النشر' ),
						'kicker'      => yacp_t( 'Track 2 · Stores', 'المسار 2 · المتاجر' ),
						'status'      => yacp_t( 'Open to everyone', 'متاح للجميع' ),
						'title'       => yacp_t( 'Publish your app under your own name', 'انشر تطبيقك باسمك أنت' ),
						'desc'        => yacp_t( 'Open your developer accounts, follow your builds and put your Android and iOS app on Google Play and the App Store, then on Samsung Galaxy Store, Huawei AppGallery and Xiaomi GetApps.', 'افتح حسابات المطوّر، وتابع إصداراتك، وضع تطبيقك على Android وiOS في Google Play وApp Store، ثم في Samsung Galaxy Store وHuawei AppGallery وXiaomi GetApps.' ),
						'facts'       => implode(
							"\n",
							array(
								yacp_t( 'Accounts | Google Play and Apple, in your name', 'الحسابات | Google Play وApple، باسمك' ),
								yacp_t( 'Stores | 5, from one dashboard', 'المتاجر | 5، من لوحة تحكم واحدة' ),
								yacp_t( 'Files | APK, App Bundle and iOS build', 'الملفات | APK وApp Bundle وإصدار iOS' ),
								yacp_t( 'Updates | Most need no new version', 'التحديثات | معظمها لا يحتاج إلى إصدار جديد' ),
							)
						),
						'price_aud'   => '',
						'price'       => yacp_t( 'Free', 'مجانًا' ),
						'price_label' => yacp_t( 'Every course', 'كل الدورات' ),
						'btn'         => yacp_t( 'Open the publishing guide', 'افتح دليل النشر' ),
						'link'        => yacp_link( $publish ),
						'show_list'   => 'yes',
						'cat'         => '',
						'manual'      => implode(
							"\n",
							array(
								yacp_t( 'Developer accounts and the D-U-N-S number | Guide', 'حسابات المطوّرين ورقم D-U-N-S | الدليل' ) . ' | ' . $publish . '#accounts',
								yacp_t( 'Publish on Google Play | Guide · step by step', 'النشر على Google Play | الدليل · خطوة بخطوة' ) . ' | ' . $publish . '#google-play',
								yacp_t( 'Publish on the App Store | Guide · step by step', 'النشر على App Store | الدليل · خطوة بخطوة' ) . ' | ' . $publish . '#app-store',
								yacp_t( 'Galaxy Store, AppGallery and GetApps | Guide', 'Galaxy Store وAppGallery وGetApps | الدليل' ) . ' | ' . $publish . '#more-stores',
								yacp_t( 'Builds, downloads and updates | Guide', 'الإصدارات والتنزيلات والتحديثات | الدليل' ) . ' | ' . $publish . '#builds',
								yacp_t( 'Ready to submit: what the stores check | Guide', 'جاهز للإرسال: ما تتحقق منه المتاجر | الدليل' ) . ' | ' . $publish . '#ready',
								yacp_t( 'If the store rejects your app | Guide', 'إذا رفض المتجر تطبيقك | الدليل' ) . ' | ' . $publish . '#rejections',
							)
						),
					),
				)
			),
		),
	);

	$s[] = array(
		'bg'       => 'mist',
		'pad'      => array( 120, 120 ),
		'widget'   => 'yac-courses',
		'settings' => array(
			'kicker'    => yacp_t( 'Courses', 'الدورات' ),
			'title'     => yacp_t( 'Start with a single course.', 'ابدأ بدورة واحدة.' ),
			'title_dim' => '',
			'text'      => '',
			'count'     => 8,
			'orderby'   => 'menu_order',
			'layout'    => 'slider',
			'ids'       => '',
		),
	);

	$s[] = array(
		'pad'      => array( 120, 120 ),
		'widget'   => 'yac-bento',
		'settings' => array(
			'kicker'    => yacp_t( 'Why the academy', 'لماذا الأكاديمية' ),
			'title'     => yacp_t( 'Learned the way', 'تتعلّمه بالطريقة' ),
			'title_dim' => yacp_t( 'apps are made.', 'التي تُصنع بها التطبيقات.' ),
			'text'      => '',
			'tiles'     => yacp_rows(
				array(
					array(
						'style' => 'image',
						'width' => '7',
						'tall'  => 'yes',
						'icon'  => '',
						'image' => yacp_media_value( 'studio-editor' ),
						'title' => yacp_t( 'Real screens, every step', 'شاشات حقيقية في كل خطوة' ),
						'text'  => yacp_t( 'Every lesson shows the real Yallapp dashboard and the real Studio editor, so what you see in class is what you see when you build.', 'كل درس يعرض لوحة تحكم Yallapp الحقيقية ومحرر Studio الحقيقي، فما تراه في الدرس هو ما تراه حين تبني.' ),
					),
					array(
						'style' => 'dark',
						'width' => '5',
						'tall'  => '',
						'icon'  => 'users',
						'title' => yacp_t( 'Plain words', 'كلمات بسيطة' ),
						'text'  => yacp_t( 'Written for people who aren’t technical, like Yallapp’s own guides. You design with elements you drag and drop onto the phone.', 'مكتوبة لمن ليسوا تقنيين، مثل أدلة Yallapp نفسها. تصمّم بعناصر تسحبها وتفلتها على الهاتف.' ),
					),
					array(
						'style' => 'light',
						'width' => '5',
						'tall'  => '',
						'icon'  => 'award',
						'title' => yacp_t( 'A quiz after the lessons', 'اختبار بعد الدروس' ),
						'text'  => yacp_t( 'Each course ends with a short quiz, and the practice exams show your score as soon as you send your answers.', 'تنتهي كل دورة باختبار قصير، وتعرض الامتحانات التدريبية نتيجتك بمجرد إرسال إجاباتك.' ),
					),
					array(
						'style' => 'light',
						'width' => '4',
						'tall'  => '',
						'icon'  => 'monitor',
						'title' => yacp_t( 'Learn online', 'تعلّم أونلاين' ),
						'text'  => yacp_t( 'Courses and live sessions you can follow from home, on a computer or a phone.', 'دورات وجلسات مباشرة تتابعها من بيتك، على حاسوب أو هاتف.' ),
					),
					array(
						'style'  => 'dark',
						'width'  => '8',
						'tall'   => '',
						'icon'   => 'bulb',
						/* Two learner photos beside the text (Feature tiles → Photos). */
						'photos' => array( yacp_media_value( 'learner-phone' ), yacp_media_value( 'live-session' ) ),
						'title'  => yacp_t( 'From your first page to the stores', 'من صفحتك الأولى إلى المتاجر' ),
						'text'   => yacp_t( 'Two tracks that meet: design it in Studio, then build, publish and update it on every store Yallapp supports.', 'مساران يلتقيان: صمّمه في Studio، ثم ابنِه وانشره وحدّثه على كل متجر يدعمه Yallapp.' ),
					),
				)
			),
		),
	);

	$s[] = yacp_sec_champions();

	$s[] = array(
		'pad'      => array( 120, 120 ),
		'widget'   => 'yac-cta',
		'settings' => array(
			'title'     => yacp_t( 'Not sure where to', 'لا تعرف من أين' ),
			'highlight' => yacp_t( 'start?', 'تبدأ؟' ),
			'text'      => yacp_t( 'Tell us what you want to build, and we’ll point you to the right course, the right demo and the right first step.', 'أخبرنا بما تريد أن تبنيه، وسندلّك على الدورة المناسبة والعرض التجريبي المناسب والخطوة الأولى المناسبة.' ),
			'btn1_text' => yacp_t( 'Browse the courses', 'تصفّح الدورات' ),
			'btn1_link' => yacp_link( $courses ),
			'btn2_text' => yacp_t( 'Contact us', 'تواصل معنا' ),
			'btn2_link' => yacp_link( yacp_page_url( 'contact' ) ),
		),
	);
	return $s;
}

/*
 * -------------------------------------------------------------------------
 * Yallapp Studio (the handbook).
 * -------------------------------------------------------------------------
 */

/**
 * Yallapp Studio sections (full handbook content).
 *
 * @return array
 */
function yacp_content_studio() {
	$contact = yacp_page_url( 'contact' );
	$courses = yacp_courses_url();
	$s       = array();

	$s[] = array(
		'widget'   => 'yac-hero',
		'settings' => array(
			'badge_tag'  => 'Studio',
			'badge_text' => yacp_t( 'The handbook · elements, templates and Studio Market', 'الدليل · العناصر والقوالب وماركت Studio' ),
			'title'      => yacp_t( 'Design every screen in Yallapp Studio,', 'صمّم كل شاشة في Yallapp Studio،' ),
			'highlight'  => yacp_t( 'element by element.', 'عنصرًا عنصرًا.' ),
			'text'       => yacp_t( 'Rows, columns, layers, pictures, buttons and lists in cards you design, with colours for light and dark mode and motion. What you design is drawn natively in your Android and iOS app, not shown as a web page.', 'صفوف وأعمدة وطبقات وصور وأزرار وقوائم في بطاقات تصمّمها أنت، بألوان للوضعين الفاتح والداكن وبالحركة. وما تصمّمه يُرسم أصليًا في تطبيقك على Android وiOS، لا كصفحة ويب.' ),
			'btn1_text'  => yacp_t( 'Ways to start', 'طرق البدء' ),
			'btn1_link'  => yacp_link( '#start' ),
			'btn2_text'  => yacp_t( 'Ask a question', 'اسأل سؤالًا' ),
			'btn2_link'  => yacp_link( $contact ),
			'stats'      => yacp_rows(
				array(
					array(
						'value' => yacp_t( '20 demos', '20 عرضًا' ),
						'label' => yacp_t( 'Each with two looks', 'لكلٍّ منها شكلان' ),
					),
					array(
						'value' => yacp_t( '7 designs', '7 تصاميم' ),
						'label' => yacp_t( 'Whole designs for every page', 'تصاميم كاملة لكل الصفحات' ),
					),
					array(
						'value' => yacp_t( 'No build', 'دون إصدار' ),
						'label' => yacp_t( 'To publish your pages', 'لنشر صفحاتك' ),
					),
				)
			),
			'image'      => yacp_media_value( 'learner-laptop' ),
			/* Second photo of the hero collage (Hero → Second image). */
			'image2'     => yacp_media_value( 'learner-phone' ),
			'cards'      => yacp_rows(
				array(
					array(
						'badge' => 'text',
						'icon'  => 'EL',
						'title' => yacp_t( 'Elements', 'العناصر' ),
						'sub'   => yacp_t( 'Layout, content, lists and cards', 'التخطيط والمحتوى والقوائم والبطاقات' ),
						'link'  => yacp_link( '#elements' ),
					),
					array(
						'badge' => 'text',
						'icon'  => 'TM',
						'title' => yacp_t( 'Templates and demos', 'القوالب والعروض' ),
						'sub'   => yacp_t( 'Ready sections, whole designs, Market', 'أقسام جاهزة وتصاميم كاملة وماركت' ),
						'link'  => yacp_link( '#templates' ),
					),
				)
			),
			'chips'      => yacp_t( 'Elements, Templates, Studio Market', 'العناصر, القوالب, ماركت Studio' ),
		),
	);

	$s[] = yacp_sec_subnav(
		array(
			'overview'  => yacp_t( 'Overview', 'نظرة عامة' ),
			'start'     => yacp_t( 'Ways to start', 'طرق البدء' ),
			'elements'  => yacp_t( 'Elements', 'العناصر' ),
			'settings'  => yacp_t( 'Every setting', 'كل الإعدادات' ),
			'premium'   => yacp_t( 'Premium', 'العناصر المميزة' ),
			'templates' => yacp_t( 'Templates and demos', 'القوالب والعروض' ),
			'check'     => yacp_t( 'Check and publish', 'المراجعة والنشر' ),
			'where'     => yacp_t( 'Where you learn', 'أين تتعلّم' ),
			'market'    => yacp_t( 'Studio Market', 'ماركت Studio' ),
			'faq'       => yacp_t( 'FAQ', 'الأسئلة' ),
		)
	);

	/* Overview. */
	$stats = '<div class="yacp-stats"><div><b>' . esc_html( yacp_t( '3 steps', '3 خطوات' ) ) . '</b><span>' . esc_html( yacp_t( 'To a new project: type, content, start', 'لمشروع جديد: النوع والمحتوى والبداية' ) ) . '</span></div><div><b>' . esc_html( yacp_t( '2 looks', 'شكلان' ) ) . '</b><span>' . esc_html( yacp_t( 'For every Studio demo, A and B', 'لكل عرض في Studio، A وB' ) ) . '</span></div><div><b>' . esc_html( yacp_t( '3 tabs', '3 تبويبات' ) ) . '</b><span>' . esc_html( yacp_t( 'Of settings: Design, Motion, Data', 'للإعدادات: التصميم والحركة والبيانات' ) ) . '</span></div></div>';
	$s[]   = array(
		'id'   => 'overview',
		'pad'  => array( 110, 110 ),
		'cols' => array(
			array(
				'w'     => 50,
				'gap'   => 40,
				'items' => array(
					array( 'html' => yacp_heading( yacp_t( 'Overview', 'نظرة عامة' ), yacp_t( 'A space of its own', 'مساحة خاصة' ), yacp_t( 'for your designs.', 'لتصاميمك.' ) ) ),
					array(
						'image' => array(
							'alt'   => yacp_t( 'The Yallapp Studio editor with a page in the phone', 'محرر Yallapp Studio وفيه صفحة داخل الهاتف' ),
							'ratio' => '16x10',
							'media' => 'studio-editor',
						),
					),
				),
			),
			array(
				'w'     => 50,
				'items' => array(
					array(
						'html' => '<div class="yacp-lead"><p>' . yacp_t(
							'Yallapp Studio is a space of its own in your Yallapp account, for projects you design element by element. Open it from <b>Yallapp Studio</b> in your dashboard’s menu: its first page, <b>Your projects in Studio</b>, lists your Studio projects apart from your regular apps.',
							'Yallapp Studio مساحة خاصة داخل حسابك في Yallapp، للمشاريع التي تصمّمها عنصرًا عنصرًا. افتحها من <b>Yallapp Studio</b> في قائمة لوحة التحكم: صفحتها الأولى <b>مشاريعك في Studio</b> تعرض مشاريعك في Studio بعيدًا عن تطبيقاتك العادية.'
						) . '</p><p>' . yacp_t(
							'Studio makes every kind of app Yallapp makes, and project types only it offers: delivery companies with their couriers, rides and taxis, schools and universities, academies with many teachers and travel companies. Building, the setup steps and publishing on the stores work the same way as for a regular app; Studio projects are paid on Studio’s own plans.',
							'يصنع Studio كل أنواع التطبيقات التي يصنعها Yallapp، وأنواعًا من المشاريع لا يقدّمها غيره: شركات التوصيل مع مندوبيها، والرحلات وسيارات الأجرة، والمدارس والجامعات، والأكاديميات ذات المدرّسين الكثيرين، وشركات السفر. والبناء وخطوات الإعداد والنشر على المتاجر تسير كما في التطبيق العادي، أما مشاريع Studio فتُدفع على باقات Studio الخاصة.'
						) . '</p><p>' . yacp_t(
							'This handbook follows the order you will work in: how to start, the editor and its elements, the settings every element has, the premium library, templates and demos, checking and publishing, and Studio Market.',
							'يسير هذا الدليل بالترتيب الذي ستعمل به: كيف تبدأ، ثم المحرر وعناصره، والإعدادات المشتركة بين كل العناصر، ومكتبة العناصر المميزة، والقوالب والعروض، والمراجعة والنشر، ثم ماركت Studio.'
						) . '</p></div>' . $stats,
					),
				),
			),
		),
	);

	/* Ways to start. */
	$pkg   = function ( $name, $tag, $sub, $items, $btn, $url, $feat ) {
		$out  = '<article class="yacp-pkg' . ( $feat ? ' yacp-pkg--feat' : '' ) . '"><div class="yacp-pkg__top"><h3>' . esc_html( $name ) . '</h3>' . ( $tag ? '<span class="yac-tag yac-tag--red">' . esc_html( $tag ) . '</span>' : '' ) . '</div>';
		$out .= '<p class="yacp-pkg__sub">' . esc_html( $sub ) . '</p>' . yacp_list( $items );
		$out .= yacp_btn( $btn, $url, $feat ? 'red' : 'navy', true, 'yacp-pkg__btn' ) . '</article>';
		return $out;
	};
	$cards = '<div class="yacp-g3">'
		. $pkg(
			yacp_t( 'Start from a demo', 'ابدأ من عرض تجريبي' ),
			yacp_t( 'Recommended', 'ننصح به' ),
			yacp_t( 'A real app, in the look you choose', 'تطبيق حقيقي، بالشكل الذي تختاره' ),
			array(
				yacp_t( 'Open <b>What does your business do?</b> and choose your kind of business', 'افتح <b>شغلك إيه؟</b> واختر نوع نشاطك' ),
				yacp_t( 'Try the demo live in the middle phone, or on your own phone', 'جرّب العرض مباشرة في الهاتف الذي في الوسط، أو على هاتفك' ),
				yacp_t( 'Pick one of its <b>Two looks to start from</b>, then <b>Start with this app</b>', 'اختر أحد <b>الشكلين اللذين تبدأ منهما</b>، ثم <b>ابدأ بهذا التطبيق</b>' ),
				yacp_t( '<b>Make it yours</b>: your app’s name, logo and colour, then <b>Create my app</b>', '<b>خلّيه بتاعك</b>: اسم تطبيقك وشعاره ولونه، ثم <b>اعمل تطبيقي</b>' ),
				yacp_t( 'You get all its pages, photos and entries as your own project', 'تحصل على كل صفحاته وصوره ومحتواه مشروعًا خاصًا بك' ),
			),
			yacp_t( 'Learn it in a course', 'تعلّمه في دورة' ),
			$courses,
			true
		)
		. $pkg(
			yacp_t( 'Start from a template', 'ابدأ من قالب' ),
			'',
			yacp_t( 'A whole page, or a whole design', 'صفحة كاملة أو تصميم كامل' ),
			array(
				yacp_t( '<b>Templates</b> starts the open page from a whole page', '<b>القوالب</b> تبدأ الصفحة المفتوحة من صفحة كاملة' ),
				yacp_t( '<b>Whole designs</b> change every page, the header and the look at once', '<b>التصاميم الكاملة</b> تغيّر كل الصفحات والترويسة والمظهر مرة واحدة' ),
				yacp_t( 'Seven landing pages fit every kind of project', 'سبع صفحات رئيسية تناسب كل أنواع المشاريع' ),
				yacp_t( '<b>Undo</b> brings back what a template replaced', '<b>تراجع</b> يعيد ما استبدله القالب' ),
			),
			yacp_t( 'See the templates', 'شاهد القوالب' ),
			'#templates',
			false
		)
		. $pkg(
			yacp_t( 'Start empty', 'ابدأ فارغًا' ),
			'',
			yacp_t( 'A blank page, built your way', 'صفحة بيضاء تبنيها بطريقتك' ),
			array(
				yacp_t( '<b>Start an empty Studio project</b> opens Studio with nothing in it', '<b>ابدأ مشروع Studio فاضي</b> يفتح Studio بلا محتوى' ),
				yacp_t( '<b>New project</b> asks three things: the project type, the content source and the start', '<b>مشروع جديد</b> يسألك عن ثلاثة أشياء: نوع المشروع، ومصدر المحتوى، والبداية' ),
				yacp_t( 'Delivery companies set their shipments, couriers and prices in the project’s dashboard', 'شركات التوصيل تضبط شحناتها ومندوبيها وأسعارها في لوحة تحكم المشروع' ),
				yacp_t( 'Then add elements one by one from <b>Elements</b>', 'ثم أضف العناصر واحدًا تلو الآخر من <b>العناصر</b>' ),
			),
			yacp_t( 'See the elements', 'شاهد العناصر' ),
			'#elements',
			false
		)
		. '</div>';
	$s[]   = array(
		'id'   => 'start',
		'bg'   => 'mist',
		'pad'  => array( 110, 110 ),
		'cols' => array(
			array(
				'items' => array(
					array( 'html' => yacp_heading( yacp_t( 'Ways to start', 'طرق البدء' ), yacp_t( 'Choose how you', 'اختر كيف' ), yacp_t( 'begin.', 'تبدأ.' ), '', '<p class="yacp-note">' . esc_html( yacp_t( 'You can design and try your project before you choose a plan. Publishing needs one of Studio’s plans: Yallapp’s pricing page says what each one includes.', 'يمكنك تصميم مشروعك وتجربته قبل أن تختار باقة. أما النشر فيحتاج إلى إحدى باقات Studio، وصفحة الأسعار في Yallapp توضّح ما تتضمّنه كل باقة.' ) ) . '</p>' ) . $cards ),
				),
			),
		),
	);

	/* Photo strip. */
	$s[] = array(
		'pad'  => array( 64, 0 ),
		'cols' => array(
			array(
				'items' => array(
					array(
						'gallery' => array(
							'label'   => yacp_t( 'Yallapp screens (a demo’s page, Make it yours, the business choice, the app types, Studio Market)', 'شاشات Yallapp (صفحة عرض تجريبي، وخلّيه بتاعك، واختيار النشاط، وأنواع التطبيقات، وماركت Studio)' ),
							'layout'  => 'strip',
							'columns' => 3,
							'media'   => array( 'studio-demo', 'make-it-yours', 'business-choice', 'app-types', 'studio-market' ),
						),
					),
				),
			),
		),
	);

	/* Elements. */
	$four  = '<div class="yacp-g4">'
		. yacp_course_card(
			yacp_t( 'Layout elements', 'عناصر التخطيط' ),
			array(
				yacp_t( '<b>Row</b> and <b>Column</b>: side by side or one under the other, with Space between, Spread and Line up', '<b>صف</b> و<b>عمود</b>: جنبًا إلى جنب أو واحدًا تحت الآخر، مع المسافة بينها والتوزيع والرصّ' ),
				yacp_t( '<b>Layers</b>: one over the other, like words over a picture', '<b>طبقات</b>: واحد فوق الآخر، مثل كلمات فوق صورة' ),
				yacp_t( '<b>Grid</b> and <b>Slider</b>: tiles in columns, or slides people swipe', '<b>شبكة</b> و<b>سلايدر</b>: مربعات في أعمدة، أو شرائح يمرّرها الناس' ),
				yacp_t( '<b>Questions</b> and <b>Tabs</b>: answers that open, parts people switch between', '<b>أسئلة</b> و<b>تبويبات</b>: إجابات تنفتح، وأجزاء يتنقّل الناس بينها' ),
				yacp_t( '<b>Space</b>: empty room, as high as you set it', '<b>مساحة</b>: فراغ بالارتفاع الذي تحدّده' ),
			)
		)
		. yacp_course_card(
			yacp_t( 'Content elements', 'عناصر المحتوى' ),
			array(
				yacp_t( '<b>Text</b> with its font, weight and size, or one of the project’s Text styles', '<b>نص</b> بخطه وتخانته وحجمه، أو بأحد أشكال النص في المشروع' ),
				yacp_t( '<b>Picture</b> from your Media or from Yallapp’s pictures', '<b>صورة</b> من وسائطك أو من صور Yallapp' ),
				yacp_t( '<b>Button</b> and <b>Icon</b>, with what happens when the customer taps', '<b>زر</b> و<b>أيقونة</b>، مع ما يحدث حين يضغط الزبون' ),
				yacp_t( '<b>Video</b>, <b>Form</b>, <b>Map</b>, <b>Ratings</b> and <b>Search</b>', '<b>فيديو</b> و<b>نموذج</b> و<b>خريطة</b> و<b>تقييمات</b> و<b>بحث</b>' ),
				yacp_t( '<b>Divider</b>, <b>Countdown</b> and <b>Coupon code</b>', '<b>خط فاصل</b> و<b>عدّاد تنازلي</b> و<b>كود خصم</b>' ),
			)
		)
		. yacp_course_card(
			yacp_t( 'Lists and their cards', 'القوائم وبطاقاتها' ),
			array(
				yacp_t( 'A <b>List</b> of your products, courses, services or other entries', '<b>قائمة</b> بمنتجاتك أو دوراتك أو خدماتك أو غيرها' ),
				yacp_t( 'Shown as a <b>Grid</b>, a <b>List</b> or a <b>Carousel</b>', 'تُعرض <b>شبكة</b> أو <b>قائمة</b> أو <b>شريطًا متحركًا</b>' ),
				yacp_t( 'How many, the order, Featured only, one category or On sale only', 'العدد والترتيب، والمميز فقط، وقسم واحد، أو ما عليه خصم فقط' ),
				yacp_t( '<b>The app’s card</b>, or <b>My own card</b>, designed with any elements', '<b>بطاقة التطبيق</b>، أو <b>بطاقة من تصميمي</b> بأي عناصر تريدها' ),
				yacp_t( 'Each part of your card shows the title, the picture, the price, the badge or the rating', 'كل جزء من بطاقتك يعرض الاسم أو الصورة أو السعر أو الشارة أو التقييم' ),
			)
		)
		. yacp_course_card(
			yacp_t( 'The page, its header and tabs', 'الصفحة وترويستها وتبويباتها' ),
			array(
				yacp_t( 'No header, or one of six header types, with its buttons and colours', 'بلا ترويسة، أو أحد ستة أنواع من الترويسات، بأزرارها وألوانها' ),
				yacp_t( 'A premium header style, drawn in place of the type', 'شكل ترويسة مميز يُرسم بدل النوع' ),
				yacp_t( 'Up to ten bottom tabs: five show in the bar, the rest under More', 'حتى عشرة تبويبات سفلية: خمسة تظهر في الشريط، والباقي تحت المزيد' ),
				yacp_t( 'Twenty bar designs, from Classic to Floating pill and Small dock', 'عشرون شكلًا للشريط، من الكلاسيكي إلى الكبسولة العائمة والرصيف الصغير' ),
				yacp_t( '<b>System screens’ look</b> for the app’s own screens', '<b>مظهر شاشات النظام</b> لشاشات التطبيق نفسه' ),
			)
		)
		. '</div>';
	$s[]   = array(
		'id'   => 'elements',
		'pad'  => array( 110, 40 ),
		'cols' => array(
			array(
				'items' => array(
					array( 'html' => yacp_heading( yacp_t( 'The Studio editor', 'محرر Studio' ), yacp_t( 'Every element,', 'كل عنصر' ), yacp_t( 'in its place.', 'في مكانه.' ), '', '<p class="yacp-note">' . yacp_t( 'Choose <b>Open the editor</b>. The page sits in the phone in the middle; <b>Elements</b>, <b>Ready sections</b>, <b>Templates</b> and <b>Page layers</b> are on one side, and the chosen element’s settings on the other, in three tabs: Design, Motion and Data.', 'اختر <b>افتح المحرر</b>. تظهر الصفحة داخل الهاتف في الوسط؛ وعلى أحد الجانبين <b>العناصر</b> و<b>أقسام جاهزة</b> و<b>القوالب</b> و<b>طبقات الصفحة</b>، وعلى الجانب الآخر إعدادات العنصر المختار في ثلاثة تبويبات: التصميم والحركة والبيانات.' ) . '</p>' ) . $four ),
				),
			),
		),
	);
	$tasks = '<div class="yacp-tasks"><div><h3>' . esc_html( yacp_t( 'Settings every element has', 'إعدادات يملكها كل عنصر' ) ) . '</h3>' . yacp_list(
		array(
			yacp_t( '<b>Size and place</b>: Fill the space, Hug the content or a Fixed size, with space inside and outside', '<b>الحجم والمكان</b>: يملأ المساحة أو يلتف حول المحتوى أو بحجم ثابت، مع المسافة الداخلية والخارجية' ),
			yacp_t( '<b>Colours</b>: a background, a gradient or a picture behind it, and the text, each with its own colour In dark mode', '<b>الألوان</b>: خلفية أو تدرّج أو صورة خلفه، ولون النص، ولكلٍّ منها لونه في الوضع الداكن' ),
			yacp_t( '<b>Shape</b>: corners, shadow, border, opacity and turn', '<b>الشكل</b>: الزوايا والظل والحدود والشفافية والدوران' ),
			yacp_t( '<b>Motion</b>: When it shows, While tapped, and Again and again', '<b>الحركة</b>: عند الظهور، وأثناء الضغط، ومرة بعد مرة' ),
			yacp_t( '<b>When the customer taps</b>: a screen of the app, a page, a web address, one entry or a course', '<b>حين يضغط الزبون</b>: شاشة من التطبيق أو صفحة أو رابط ويب أو عنصر واحد أو دورة' ),
			yacp_t( '<b>Shows on</b> Android, iOS or both, and <b>Who sees it</b>', '<b>يظهر على</b> Android أو iOS أو كليهما، و<b>من يراه</b>' ),
		)
	) . '</div><div><h3>' . esc_html( yacp_t( 'Working faster', 'اعمل أسرع' ) ) . '</h3>' . yacp_list(
		array(
			yacp_t( '<b>Copy</b>, <b>Cut</b>, <b>Paste</b> and <b>Duplicate</b>, also onto another page or into another project', '<b>نسخ</b> و<b>قص</b> و<b>لصق</b> و<b>تكرار</b>، حتى إلى صفحة أخرى أو مشروع آخر' ),
			yacp_t( '<b>Copy style</b> and <b>Paste style</b> between elements', '<b>نسخ الشكل</b> و<b>لصق الشكل</b> بين العناصر' ),
			yacp_t( '<b>Text styles</b>: change a style once, and every text using it changes on every page', '<b>أشكال النص</b>: غيّر الشكل مرة واحدة فيتغيّر كل نص يستخدمه في كل الصفحات' ),
			yacp_t( 'Keyboard shortcuts: Ctrl+Z undoes, Ctrl+D duplicates, and ? shows them all', 'اختصارات لوحة المفاتيح: Ctrl+Z للتراجع وCtrl+D للتكرار و? لعرضها كلها' ),
			yacp_t( '<b>Import a design</b>: SVG files, a Figma link or a .yallapp file', '<b>استيراد تصميم</b>: ملفات SVG أو رابط Figma أو ملف ‎.yallapp' ),
			yacp_t( '<b>Published versions</b>: bring back an earlier publish as your draft', '<b>النسخ المنشورة</b>: أعد نشرًا سابقًا ليصبح مسودتك' ),
		)
	) . '<p class="yacp-small">' . esc_html( yacp_t( 'Undo and Redo go back and forward, and the page is saved as you go. Save the page as my own template keeps it in My templates for your other pages.', 'التراجع والإعادة يذهبان للخلف وللأمام، والصفحة تُحفظ أثناء عملك. وحفظ الصفحة كقالب خاص بي يضعها في قوالبي لتستخدمها في صفحاتك الأخرى.' ) ) . '</p></div></div>';
	$s[]   = array(
		'id'    => 'settings',
		'pad'   => array( 0, 110 ),
		'panel' => true,
		'gap'   => 40,
		'align' => 'center',
		'cols'  => array(
			array(
				'w'     => 36,
				'items' => array(
					array(
						'image' => array(
							'alt'   => yacp_t( 'A learner taking notes beside an open laptop', 'متعلّمة تدوّن ملاحظاتها بجانب حاسوب مفتوح' ),
							'ratio' => 'tall',
							'media' => 'learner-notes',
						),
					),
				),
			),
			array(
				'w'     => 64,
				'pad'   => 32,
				'items' => array( array( 'html' => $tasks ) ),
			),
		),
	);

	/* Premium elements + templates and demos. */
	$premium  = '<div class="yacp-cardbody"><div class="yacp-cardhead"><div><p class="yac-kicker">' . esc_html( yacp_t( 'Premium · every project', 'مميز · لكل المشاريع' ) ) . '</p><h3>' . esc_html( yacp_t( 'The premium library', 'مكتبة العناصر المميزة' ) ) . '</h3></div></div>';
	$premium .= '<p>' . esc_html( yacp_t( 'Studio’s demos and their Signature looks are made of these elements, and every project can use them, most of them in the Premium group and the maps under Maps. They are drawn as the app draws them, in light and dark and right to left in Arabic; phones set to reduce motion show them still.', 'صُنعت عروض Studio وأشكالها المميزة من هذه العناصر، ويمكن لكل مشروع أن يستخدمها، ومعظمها في مجموعة بريميوم والخرائط تحت خرايط. وتُرسم كما يرسمها التطبيق، بالفاتح والداكن ومن اليمين إلى اليسار بالعربية، والهواتف المضبوطة لتقليل الحركة تعرضها ثابتة.' ) ) . '</p>';
	$premium .= yacp_list(
		array(
			yacp_t( 'Photo hero: a photo with a shade, elements over it and a slow zoom', 'صورة كبيرة بظل للكلام وعناصر فوقها وتكبير بطيء' ),
			yacp_t( 'Hero slider and card carousel, with a count like 01/03', 'سلايدر الصور الكبيرة وكروت تتقلّب، مع عدّاد مثل 01/03' ),
			yacp_t( 'Stories in rings that open full screen, one after another', 'ستوريز في حلقات تُفتح بملء الشاشة واحدة بعد الأخرى' ),
			yacp_t( 'Ticker: an endless band of words, logos or photos', 'شريط متحرك: شريط لا ينتهي من الكلمات أو الشعارات أو الصور' ),
			yacp_t( 'Video banner and parallax banner', 'بانر فيديو وبانر بعمق' ),
			yacp_t( 'Gallery of 1 to 30 photos: masonry, bento or filmstrip', 'معرض من 1 إلى 30 صورة: متراصّة أو بينتو أو شريط أفلام' ),
			yacp_t( 'Before and after, with a divider people drag', 'قبل وبعد، مع فاصل يسحبه الناس' ),
			yacp_t( 'Testimonials, Pricing, Numbers, Progress and Timeline', 'آراء العملاء والأسعار والأرقام والتقدّم والخط الزمني' ),
			yacp_t( 'Bento grid, glass cards, badges and an action bar', 'شبكة بينتو وكروت زجاج وشارات وشريط طلب' ),
			yacp_t( 'Greeting, Live order and Live card, drawn from the person signed in', 'التحية والطلب المباشر والكارت المباشر، تُرسم من بيانات الشخص المسجّل' ),
			yacp_t( 'Premium headers: Large title, Frosted glass, Photo cover, Brand in the middle, Title + search and Petal', 'ترويسات مميزة: عنوان كبير وزجاج مصنفر وغلاف بصورة والعلامة في المنتصف وعنوان مع بحث وبتلة' ),
			yacp_t( 'Course screens in four looks: Night cinema, Gold ring, Faculty index and On air', 'شاشات الدورات بأربعة أشكال: Night cinema وGold ring وFaculty index وOn air' ),
		)
	) . '</div>';
	$tpl      = '<div class="yacp-cardbody"><p class="yac-kicker yac-kicker--light">' . esc_html( yacp_t( 'Ready sections · templates', 'أقسام جاهزة · قوالب' ) ) . '</p><h3>' . esc_html( yacp_t( 'Templates and whole designs', 'القوالب والتصاميم الكاملة' ) ) . '</h3>';
	$tpl     .= yacp_list(
		array(
			yacp_t( '<b>Ready sections</b> add a whole part of a page: drag one onto the page, or click it to add it at the end', '<b>أقسام جاهزة</b> تضيف جزءًا كاملًا من الصفحة: اسحبه إلى الصفحة، أو اضغط عليه ليُضاف في آخرها' ),
			yacp_t( '<b>Templates</b> start the open page from a whole page; your kind of project’s come first, its demo marked Recommended', '<b>القوالب</b> تبدأ الصفحة المفتوحة من صفحة كاملة؛ وقوالب نوع مشروعك تأتي أولًا، وعرضه موسوم بـ«ننصح به»' ),
			yacp_t( 'Seven landing pages: Cinematic, Split editorial, Stories-first, Bento dashboard, Magazine cover, Minimal luxe and Petal', 'سبع صفحات رئيسية: Cinematic وSplit editorial وStories-first وBento dashboard وMagazine cover وMinimal luxe وPetal' ),
			yacp_t( '<b>Whole designs</b> change every page at once: Golden hour, Garden, After dark, Clear water, Editorial, Bloom and Monochrome luxe', '<b>التصاميم الكاملة</b> تغيّر كل الصفحات مرة واحدة: Golden hour وGarden وAfter dark وClear water وEditorial وBloom وMonochrome luxe' ),
			yacp_t( 'The words a template puts in your app are yours, in English, Arabic and Turkish', 'الكلمات التي يضعها القالب في تطبيقك ملكك، بالإنجليزية والعربية والتركية' ),
			yacp_t( '<b>Save the page as my own template</b> keeps it in My templates', '<b>احفظ الصفحة كقالب خاص بي</b> لتبقى في قوالبي' ),
		)
	) . '<p class="yacp-small">' . esc_html( yacp_t( 'Nothing is made up: the numbers, quotes and promises in a landing page are yours to write, in [brackets].', 'لا شيء مختلق: الأرقام والاقتباسات والوعود في الصفحة الرئيسية تكتبها أنت، بين [أقواس].' ) ) . '</p></div>';
	$demos    = '<div class="yacp-cardbody"><div class="yacp-cardhead"><div><p class="yac-kicker">' . esc_html( yacp_t( 'Studio’s demos', 'عروض Studio' ) ) . '</p><h3>' . esc_html( yacp_t( 'Twenty demos, ready to try', 'عشرون عرضًا جاهزًا للتجربة' ) ) . '</h3></div></div>';
	$demos   .= yacp_list(
		array(
			yacp_t( 'Ufuq Academy, a premium academy, and Rawaq Academy, an academy with many teachers', 'Ufuq Academy، أكاديمية مميزة، وRawaq Academy، أكاديمية بمدرّسين كثيرين' ),
			yacp_t( 'Sofra Eats, Zad, Sahm Express, Masar Rides and Lamha Taxi', 'Sofra Eats وZad وSahm Express وMasar Rides وLamha Taxi' ),
			yacp_t( 'Nakhla School, Safra travel and Leqaa, a flower shop', 'Nakhla School وSafra للسفر وLeqaa لبيع الورد' ),
			yacp_t( 'Ten shop types, from Lujain for clothes to Nawah for computers and gaming, each with four looks', 'عشرة أنواع من المتاجر، من Lujain للملابس إلى Nawah للحواسيب والألعاب، لكلٍّ منها أربعة أشكال' ),
		)
	) . '<p class="yacp-small">' . esc_html( yacp_t( 'Each demo is a real app in English, Arabic and Turkish, light and dark, with real photos. Its entries are marked as the demo’s in your lists, and Remove the demo’s things takes them away once yours are in.', 'كل عرض تطبيق حقيقي بالإنجليزية والعربية والتركية، بالفاتح والداكن، وبصور حقيقية. وعناصره موسومة بأنها من العرض في قوائمك، وزر حذف أشياء العرض يزيلها حين تضيف عناصرك.' ) ) . '</p></div>';
	$s[]      = array(
		'id'   => 'premium',
		'bg'   => 'white',
		'pad'  => array( 40, 110 ),
		'gap'  => 20,
		'cols' => array(
			array(
				'w'     => 50,
				'cls'   => 'yacp-card yacp-card--flush',
				'gap'   => 0,
				'items' => array(
					array(
						'image' => array(
							'alt'   => yacp_t( 'A premium academy’s home page in the Studio editor', 'الصفحة الرئيسية لأكاديمية مميزة في محرر Studio' ),
							'ratio' => '16x10',
							'media' => 'studio-academy-editor',
						),
					),
					array( 'html' => $premium ),
				),
			),
			array(
				'w'     => 50,
				'gap'   => 20,
				'items' => array(
					array( 'html' => '<div id="templates" class="yacp-card yacp-card--navy">' . $tpl . '</div>' ),
					array( 'html' => '<div class="yacp-card">' . $demos . '</div>' ),
				),
			),
		),
	);

	/* Check and publish. */
	$req = '<div class="yacp-g3 yacp-req">'
		. '<div class="yacp-card"><h3>' . esc_html( yacp_t( 'Phones and tablets', 'الهواتف والأجهزة اللوحية' ) ) . '</h3>' . yacp_list(
			array(
				yacp_t( 'Check each page on a Small phone, a Large phone and a Tablet', 'راجع كل صفحة على هاتف صغير وهاتف كبير وجهاز لوحي' ),
				yacp_t( 'On the tablet, what you change is for tablets only: phones keep theirs', 'على الجهاز اللوحي، ما تغيّره يخص الأجهزة اللوحية وحدها: والهواتف تحتفظ بإعداداتها' ),
				yacp_t( '<b>Same as on phones</b> takes a tablet change back', '<b>مثل الهواتف</b> يُلغي تغيير الجهاز اللوحي' ),
				yacp_t( 'Switch between Light and Dark to check both looks', 'بدّل بين الفاتح والداكن لتراجع المظهرين' ),
			)
		) . '</div>'
		. '<div class="yacp-card"><h3>' . esc_html( yacp_t( 'Try it on your phone', 'جرّبه على هاتفك' ) ) . '</h3>' . yacp_list(
			array(
				yacp_t( '<b>Preview on the phone</b> lets you try a page on your own phone', '<b>المعاينة على الهاتف</b> تتيح لك تجربة الصفحة على هاتفك' ),
				yacp_t( 'A demo’s <b>Try it on your phone</b> gives its download, with a number and code to sign in', '<b>جرّبه على هاتفك</b> في العرض التجريبي يعطيك تنزيله مع رقم ورمز للدخول' ),
				yacp_t( 'Install your APK on an Android phone, or test the iOS build with TestFlight', 'ثبّت ملف APK على هاتف Android، أو جرّب إصدار iOS عبر TestFlight' ),
				yacp_t( 'Phones set to reduce motion show your motion still', 'الهواتف المضبوطة لتقليل الحركة تعرض الحركة ثابتة' ),
			)
		) . '</div>'
		. '<div class="yacp-card"><h3>' . esc_html( yacp_t( 'Publish without a new build', 'انشر دون إصدار جديد' ) ) . '</h3>' . yacp_list(
			array(
				yacp_t( '<b>Publish</b> sends your pages to your app', '<b>نشر</b> يرسل صفحاتك إلى تطبيقك' ),
				yacp_t( 'The app shows them the next time it opens', 'ويعرضها التطبيق في المرة التالية التي يُفتح فيها' ),
				yacp_t( 'What is live stays until you publish again', 'ما هو منشور يبقى حتى تنشر من جديد' ),
				yacp_t( '<b>Bring back</b> an earlier publish as your draft', '<b>أعد</b> نشرًا سابقًا ليصبح مسودتك' ),
			)
		) . '</div>'
		. '</div>';
	$s[] = array(
		'id'   => 'check',
		'pad'  => array( 0, 110 ),
		'cols' => array( array( 'items' => array( array( 'html' => yacp_heading( yacp_t( 'Check and publish', 'المراجعة والنشر' ), yacp_t( 'Try it before', 'جرّبه قبل' ), yacp_t( 'it goes live.', 'أن يُنشر.' ), yacp_t( 'Pages, tabs and looks reach your app when you select Publish in the editor. Your app’s name, icon and colours change the app itself and come with a new build.', 'تصل الصفحات والتبويبات والمظهر إلى تطبيقك حين تختار نشر في المحرر. أما اسم التطبيق وأيقونته وألوانه فتغيّر التطبيق نفسه وتأتي مع إصدار جديد.' ) ) . $req ) ) ) ),
	);

	/* Premium elements at a glance. */
	$rows = array(
		array( yacp_t( 'Photo hero', 'صورة كبيرة بكلام عليها' ), yacp_t( 'A photo with a shade and elements over it', 'صورة بظل وعناصر فوقها' ), yacp_t( 'Layout', 'التخطيط' ) ),
		array( yacp_t( 'Hero slider', 'سلايدر صور كبيرة' ), yacp_t( 'Full-width photos, each with a headline and a button', 'صور بعرض الشاشة، لكلٍّ منها عنوان وزر' ), yacp_t( 'Premium', 'بريميوم' ) ),
		array( yacp_t( 'Card carousel', 'كروت بتتقلب' ), yacp_t( 'Rounded photo cards, the next one peeking', 'كروت صور مستديرة، تظهر التالية منها قليلًا' ), yacp_t( 'Premium', 'بريميوم' ) ),
		array( yacp_t( 'Stories', 'ستوريز' ), yacp_t( 'Round photos in rings, opened full screen', 'صور مستديرة في حلقات تُفتح بملء الشاشة' ), yacp_t( 'Premium', 'بريميوم' ) ),
		array( yacp_t( 'Ticker', 'شريط متحرك' ), yacp_t( 'An endless band of words, logos or photos', 'شريط لا ينتهي من الكلمات أو الشعارات أو الصور' ), yacp_t( 'Premium', 'بريميوم' ) ),
		array( yacp_t( 'Video banner', 'بانر فيديو' ), yacp_t( 'A muted, looping video under your words', 'فيديو صامت يتكرّر تحت كلماتك' ), yacp_t( 'Premium', 'بريميوم' ) ),
		array( yacp_t( 'Parallax banner', 'بانر بعمق' ), yacp_t( 'A photo that moves slower than the page', 'صورة تتحرك أبطأ من الصفحة' ), yacp_t( 'Premium', 'بريميوم' ) ),
		array( yacp_t( 'Gallery', 'معرض صور' ), yacp_t( '1 to 30 photos: masonry, bento or filmstrip', 'من 1 إلى 30 صورة: متراصّة أو بينتو أو شريط أفلام' ), yacp_t( 'Premium', 'بريميوم' ) ),
		array( yacp_t( 'Before and after', 'قبل وبعد' ), yacp_t( 'Two photos with a divider people drag', 'صورتان بينهما فاصل يسحبه الناس' ), yacp_t( 'Premium', 'بريميوم' ) ),
		array( yacp_t( 'Pricing', 'الأسعار والباقات' ), yacp_t( 'Plan cards; no price is filled in for you', 'بطاقات باقات؛ ولا يُكتب أي سعر نيابةً عنك' ), yacp_t( 'Premium', 'بريميوم' ) ),
		array( yacp_t( 'Progress segments', 'شريط تقدّم' ), yacp_t( 'Short segments, like the lessons a student has done', 'أجزاء قصيرة، مثل الدروس التي أنهاها الطالب' ), yacp_t( 'Premium', 'بريميوم' ) ),
		array( yacp_t( 'Live card', 'كارت مباشر' ), yacp_t( 'The person’s own course, order, parcel or ride', 'دورة الشخص نفسه أو طلبه أو شحنته أو رحلته' ), yacp_t( 'Premium', 'بريميوم' ) ),
		array( yacp_t( 'The maps’ looks', 'أشكال الخرائط' ), yacp_t( 'Drawn maps in premium looks, and live routes', 'خرائط مرسومة بأشكال مميزة، ومسارات مباشرة' ), yacp_t( 'Maps', 'خرايط' ) ),
	);
	$s[]  = array(
		'id'   => 'glance',
		'bg'   => 'mist',
		'pad'  => array( 110, 110 ),
		'gap'  => 56,
		'cols' => array(
			array(
				'w'     => 40,
				'items' => array( array( 'html' => yacp_heading( yacp_t( 'At a glance', 'نظرة سريعة' ), yacp_t( 'Know what', 'اعرف ماذا' ), yacp_t( 'each one does.', 'يفعل كلٌّ منها.' ), yacp_t( 'Find them under Elements in the Studio editor. Each one is made of settings you change, like any element, and the ones drawn from the person signed in show a sample in Studio.', 'تجدها تحت العناصر في محرر Studio. وكلٌّ منها مصنوع من إعدادات تغيّرها مثل أي عنصر، والعناصر التي تُرسم من بيانات الشخص المسجّل تعرض نموذجًا في Studio.' ) ) ) ),
			),
			array(
				'w'     => 60,
				'items' => array( array( 'html' => yacp_table( $rows, yacp_t( 'Premium elements and where to find them', 'العناصر المميزة وأين تجدها' ) ) ) ),
			),
		),
	);

	/* Where you learn. */
	$s[] = array_merge( yacp_sec_head( yacp_t( 'Where you learn', 'أين تتعلّم' ), yacp_t( 'Four ways', 'أربع طرق' ), yacp_t( 'to learn Studio.', 'لتتعلّم Studio.' ), '', 'white', 120 ), array( 'id' => 'where' ) );
	$loc = yacp_sec_locations();
	unset( $loc['id'] );
	$loc['pad'] = array( 0, 64 );
	$s[]        = $loc;

	/* Studio Market. */
	$full  = '<details class="yacp-more"><summary>' . esc_html( yacp_t( 'Read the full guide', 'اقرأ الدليل كاملًا' ) ) . ' ' . yacp_icon( 'chev', 16 ) . '</summary><div class="yacp-more__body">';
	$full .= '<div class="yacp-g3">';
	$full .= '<div><h4>' . esc_html( yacp_t( 'Choosing a template', 'اختيار قالب' ) ) . '</h4>' . yacp_list(
		array(
			yacp_t( 'Browse it on the website, or under <b>Studio Market</b> in your dashboard', 'تصفّحه على الموقع، أو تحت <b>ماركت Studio</b> في لوحة التحكم' ),
			yacp_t( 'Each page shows the template’s pages drawn in phones, in each language, light and dark', 'كل صفحة تعرض صفحات القالب مرسومة في هواتف، بكل لغة، بالفاتح والداكن' ),
			yacp_t( '<b>Try the demo</b> opens every page', '<b>جرّب العرض التجريبي</b> يفتح كل صفحة' ),
			yacp_t( 'It says what is included, which kinds of app it fits and who designed it', 'وتوضّح ما يتضمّنه، وأنواع التطبيقات التي يناسبها، ومن صمّمه' ),
			yacp_t( 'Prices are in US dollars: Free, From $X/mo, or $X once', 'الأسعار بالدولار الأمريكي: مجاني، أو ابتداءً من X دولار شهريًا، أو X دولار مرة واحدة' ),
			yacp_t( 'Every template was reviewed before it was first published', 'كل قالب رُوجع قبل نشره أول مرة' ),
		)
	) . '</div>';
	$full .= '<div><h4>' . esc_html( yacp_t( 'Buying and applying', 'الشراء والتطبيق' ) ) . '</h4>' . yacp_list(
		array(
			yacp_t( 'Plans of 1, 3 or 6 months, 1 or 2 years, or lifetime, as the designer offers them', 'خطط لشهر أو 3 أو 6 أشهر، أو سنة أو سنتين، أو مدى الحياة، كما يعرضها المصمم' ),
			yacp_t( '<b>Preview it on my app first</b> shows it with your app’s name, logo and entries', '<b>اعرضه على تطبيقي أولًا</b> يُظهره باسم تطبيقك وشعاره وعناصره' ),
			yacp_t( 'At checkout, choose the app it goes on, or apply it later', 'عند الدفع اختر التطبيق الذي سيوضع عليه، أو طبّقه لاحقًا' ),
			yacp_t( 'You pay by card through Kashier; your card details stay with Kashier', 'تدفع بالبطاقة عبر Kashier، وتبقى بيانات بطاقتك لدى Kashier' ),
			yacp_t( 'A free template is applied from its page in one step', 'القالب المجاني يُطبَّق من صفحته بخطوة واحدة' ),
			yacp_t( 'Your earlier design is kept in <b>My templates</b>', 'تصميمك السابق يبقى محفوظًا في <b>تمبلتاتي</b>' ),
		)
	) . '</div>';
	$full .= '<div><h4>' . esc_html( yacp_t( 'Renewing and moving', 'التجديد والنقل' ) ) . '</h4>' . yacp_list(
		array(
			yacp_t( 'No automatic renewal: reminders come 14 days before the end and on the last day', 'لا يوجد تجديد تلقائي: يصلك تذكير قبل النهاية بـ14 يومًا وفي اليوم الأخير' ),
			yacp_t( 'When a plan ends, the design stays without updates, or your app goes back to its earlier design, as the template’s page says', 'عند انتهاء الخطة يبقى التصميم دون تحديثات، أو يعود تطبيقك إلى تصميمه السابق، كما توضّح صفحة القالب' ),
			yacp_t( 'Free and lifetime templates never end', 'القوالب المجانية ومدى الحياة لا تنتهي' ),
			yacp_t( 'Move a template to another app of the same kind once every 30 days', 'انقل القالب إلى تطبيق آخر من النوع نفسه مرة كل 30 يومًا' ),
			yacp_t( 'Templates are digital content applied at once, so they can’t be refunded', 'القوالب محتوى رقمي يُطبَّق فورًا، لذا لا يمكن استرداد ثمنها' ),
		)
	) . '</div>';
	$full .= '</div><div class="yacp-g2">';
	$full .= '<div><h4>' . esc_html( yacp_t( 'Becoming a designer', 'كيف تصبح مصممًا' ) ) . '</h4>' . yacp_list(
		array(
			yacp_t( 'Studio is free for designers: you don’t need an app or a plan to design templates', 'Studio مجاني للمصممين: لا تحتاج إلى تطبيق أو باقة لتصميم القوالب' ),
			yacp_t( 'Select <b>Become a designer</b>: your name, address, country and the designer terms', 'اختر <b>ابدأ كمصمم</b>: اسمك وعنوانك وبلدك وشروط المصممين' ),
			yacp_t( '<b>Publish a template</b> has seven steps on one page, from the project to the review note', '<b>انشر تمبلت</b> فيها سبع خطوات في صفحة واحدة، من المشروع إلى ملاحظة المراجعة' ),
			yacp_t( 'The team reviews a template the first time; later updates go live without another review', 'يراجع الفريق القالب في المرة الأولى، والتحديثات اللاحقة تُنشر دون مراجعة جديدة' ),
			yacp_t( 'Use only photos, fonts and icons you own or have the rights to', 'استخدم فقط الصور والخطوط والأيقونات التي تملكها أو لديك حق استخدامها' ),
		)
	) . '</div>';
	$full .= '<div><h4>' . esc_html( yacp_t( 'Prices, discounts and payouts', 'الأسعار والخصومات والأرباح' ) ) . '</h4>' . yacp_list(
		array(
			yacp_t( 'A price in US dollars for each plan, from $1 to $10,000, or free', 'سعر بالدولار الأمريكي لكل خطة، من 1 إلى 10,000 دولار، أو مجانًا' ),
			yacp_t( 'Price drops, flash sales of up to 14 days, and coupon codes you give out', 'تخفيضات وعروض خاطفة حتى 14 يومًا، وأكواد خصم توزّعها' ),
			yacp_t( 'Nothing stacks: a buyer gets the better of the automatic price or their code', 'الخصومات لا تتراكم: يحصل المشتري على الأفضل بين السعر التلقائي وكوده' ),
			yacp_t( 'Yallapp takes 25% of each sale, fees included: you always get exactly 75%', 'يأخذ Yallapp ‏25% من كل عملية بيع شاملة الرسوم: وتحصل أنت دائمًا على 75% بالضبط' ),
			yacp_t( 'Payouts on the 1st of every month, once your balance is USD 250 or more', 'تُصرف الأرباح في أول كل شهر، متى بلغ رصيدك 250 دولارًا أو أكثر' ),
		)
	) . '<p class="yacp-small">' . esc_html( yacp_t( 'Before your first payout, Earnings asks for your name as on your ID, your country, a copy of your ID and your bank details. You can publish before that.', 'قبل أول صرف، تطلب صفحة أرباحك اسمك كما في هويتك، وبلدك، ونسخة من هويتك، وبياناتك البنكية. ويمكنك النشر قبل ذلك.' ) ) . '</p></div>';
	$full .= '</div></div></details>';
	$s[]   = array(
		'id'   => 'market',
		'pad'  => array( 40, 110 ),
		'cols' => array(
			array(
				'items' => array(
					array( 'html' => '<div class="yacp-card yacp-materials"><div class="yacp-materials__top"><div><p class="yac-kicker">' . esc_html( yacp_t( 'Studio Market', 'ماركت Studio' ) ) . '</p><h3>' . esc_html( yacp_t( 'Buy a whole design, or sell your own.', 'اشترِ تصميمًا كاملًا، أو بِع تصاميمك.' ) ) . '</h3><p>' . esc_html( yacp_t( 'Studio Market sells and shares whole app designs that independent designers made in Yallapp Studio. Owners apply them to their Studio apps; designers publish them and are paid for each sale.', 'يبيع ماركت Studio ويشارك تصاميم تطبيقات كاملة صنعها مصممون مستقلون في Yallapp Studio. يطبّقها أصحاب التطبيقات على تطبيقاتهم في Studio، وينشرها المصممون ويحصلون على أجر عن كل عملية بيع.' ) ) . '</p></div></div>' . $full . '</div>' ),
				),
			),
		),
	);

	$s[] = yacp_sec_champions();

	$s[] = array(
		'id'  => 'faq',
		'bg'  => 'mist',
		'pad' => array( 110, 110 ),
		'faq' => array(
			'kicker' => yacp_t( 'FAQ', 'الأسئلة الشائعة' ),
			'title'  => yacp_t( 'Questions,', 'أسئلة' ),
			'dim'    => yacp_t( 'answered.', 'وإجاباتها.' ),
			'items'  => array(
				array( yacp_t( 'Who is this handbook for?', 'لمن هذا الدليل؟' ), yacp_t( 'For anyone who wants to design an app in Yallapp Studio, from a first project to a whole app with its own look. You don’t need to be technical: every step uses the real editor.', 'لكل من يريد تصميم تطبيق في Yallapp Studio، من أول مشروع إلى تطبيق كامل بمظهره الخاص. ولا تحتاج إلى أن تكون تقنيًا: كل خطوة تستخدم المحرر الحقيقي.' ) ),
				array( yacp_t( 'What is the difference between the App editor and Yallapp Studio?', 'ما الفرق بين محرر التطبيق وYallapp Studio؟' ), yacp_t( 'The App editor is quick and simple, with ready pages you fill in, on the regular plans. Yallapp Studio lets you design every screen element by element, on Studio’s own plans, and also makes bigger apps such as delivery companies, rides, schools and apps with many shops. Both make real Android and iOS apps.', 'محرر التطبيق سريع وبسيط، بصفحات جاهزة تملؤها، على الباقات العادية. أما Yallapp Studio فتصمّم فيه كل شاشة عنصرًا عنصرًا، على باقات Studio الخاصة، ويصنع أيضًا تطبيقات أكبر مثل شركات التوصيل والرحلات والمدارس والتطبيقات متعددة المتاجر. وكلاهما يصنع تطبيقات Android وiOS حقيقية.' ) ),
				array( yacp_t( 'Can I design before I pay for a plan?', 'هل يمكنني التصميم قبل أن أدفع ثمن باقة؟' ), yacp_t( 'Yes. Your Yallapp account is active as soon as you sign up, and you can design and try your project before you choose a plan. Building and publishing need one of Studio’s plans.', 'نعم. يصبح حسابك في Yallapp نشطًا بمجرد التسجيل، ويمكنك تصميم مشروعك وتجربته قبل أن تختار باقة. أما البناء والنشر فيحتاجان إلى إحدى باقات Studio.' ) ),
				array( yacp_t( 'Do my pages need a new build?', 'هل تحتاج صفحاتي إلى إصدار جديد؟' ), yacp_t( 'No. Publish in the editor sends your pages to your app, which shows them the next time it opens. Your app’s name, icon, logo and colours change the app itself and need a new build.', 'لا. زر نشر في المحرر يرسل صفحاتك إلى تطبيقك، فيعرضها في المرة التالية التي يُفتح فيها. أما اسم التطبيق وأيقونته وشعاره وألوانه فتغيّر التطبيق نفسه وتحتاج إلى إصدار جديد.' ) ),
				array( yacp_t( 'Can I start from a demo and change everything?', 'هل يمكنني البدء من عرض تجريبي وتغيير كل شيء؟' ), yacp_t( 'Yes. Starting from a demo gives you all its pages, tabs, bar, look and entries as your own project. Tap anything in the app to change it, and Remove the demo’s things takes the demo’s entries away once yours are in.', 'نعم. البدء من عرض تجريبي يعطيك كل صفحاته وتبويباته وشريطه ومظهره وعناصره مشروعًا خاصًا بك. اضغط على أي شيء في التطبيق لتغيّره، وزر حذف أشياء العرض يزيل عناصر العرض حين تضيف عناصرك.' ) ),
				array( yacp_t( 'Does Studio work in Arabic?', 'هل يعمل Studio بالعربية؟' ), yacp_t( 'Yes. Studio’s demos come in English, Arabic and Turkish, and premium elements are drawn right to left in Arabic. The words a template puts into your app are in Modern Standard Arabic, like the rest of your app.', 'نعم. عروض Studio متاحة بالإنجليزية والعربية والتركية، والعناصر المميزة تُرسم من اليمين إلى اليسار بالعربية. والكلمات التي يضعها القالب في تطبيقك بالعربية الفصحى، مثل بقية تطبيقك.' ) ),
				array( yacp_t( 'What happens when a Studio Market plan ends?', 'ماذا يحدث حين تنتهي خطة قالب من ماركت Studio؟' ), yacp_t( 'Either the design stays in your app without updates, or your app goes back to the design it had before, as the designer chose. The template’s page tells you which before you buy. There is no automatic renewal.', 'إما أن يبقى التصميم في تطبيقك دون تحديثات، أو يعود تطبيقك إلى تصميمه السابق، حسب ما اختاره المصمم. وتوضّح صفحة القالب ذلك قبل الشراء. ولا يوجد تجديد تلقائي.' ) ),
				array( yacp_t( 'Can I sell my own designs?', 'هل يمكنني بيع تصاميمي؟' ), yacp_t( 'Yes. Select Become a designer on Studio Market, publish a template in seven steps and set a price for each plan. Yallapp takes 25% of each sale, fees included, and you get 75%.', 'نعم. اختر ابدأ كمصمم في ماركت Studio، وانشر قالبًا في سبع خطوات، وحدّد سعرًا لكل خطة. يأخذ Yallapp ‏25% من كل عملية بيع شاملة الرسوم، وتحصل أنت على 75%.' ) ),
				array( yacp_t( 'Are the academy’s courses free?', 'هل دورات الأكاديمية مجانية؟' ), yacp_t( 'Yes, the courses are free. Yallapp’s own plans and Studio Market templates are paid to Yallapp, not to us. For anything bought from our store, see our', 'نعم، الدورات مجانية. أما باقات Yallapp وقوالب ماركت Studio فتُدفع إلى Yallapp لا إلينا. ولأي شيء تشتريه من متجرنا، اطّلع على' ) . ' <a href="' . esc_url( yacp_page_url( 'refund' ) ) . '">' . esc_html( yacp_t( 'Refund & Cancellation Policy', 'سياسة الاسترداد والإلغاء' ) ) . '</a>.' ),
			),
		),
	);
	return $s;
}

/*
 * -------------------------------------------------------------------------
 * Publishing.
 * -------------------------------------------------------------------------
 */

/**
 * Publishing sections (full guide to the stores).
 *
 * @return array
 */
function yacp_content_publish() {
	$contact = yacp_page_url( 'contact' );
	$courses = yacp_courses_url();
	$s       = array();

	$s[] = array(
		'widget'   => 'yac-hero',
		'settings' => array(
			'badge_tag'  => yacp_t( 'Stores', 'المتاجر' ),
			'badge_text' => 'Google Play · App Store · Galaxy Store · AppGallery · GetApps',
			'title'      => yacp_t( 'Publish your app', 'انشر تطبيقك' ),
			'highlight'  => yacp_t( 'under your own name.', 'باسمك أنت.' ),
			'text'       => yacp_t( 'Everything between a finished design and an app people download: developer accounts, builds, store listings, the reviewers’ checks and every update after that, taught from Yallapp’s own publishing guides.', 'كل ما بين التصميم المكتمل والتطبيق الذي ينزّله الناس: حسابات المطوّرين والإصدارات وصفحات المتاجر وما يتحقق منه المراجعون وكل تحديث بعد ذلك، مأخوذًا من أدلة النشر في Yallapp نفسها.' ),
			'btn1_text'  => yacp_t( 'See the steps', 'شاهد الخطوات' ),
			'btn1_link'  => yacp_link( '#accounts' ),
			'btn2_text'  => yacp_t( 'Ask a question', 'اسأل سؤالًا' ),
			'btn2_link'  => yacp_link( $contact ),
			'stats'      => yacp_rows(
				array(
					array(
						'value' => yacp_t( '5 stores', '5 متاجر' ),
						'label' => yacp_t( 'From one dashboard', 'من لوحة تحكم واحدة' ),
					),
					array(
						'value' => yacp_t( 'Every plan', 'كل الباقات' ),
						'label' => yacp_t( 'Google Play and App Store done for you', 'Google Play وApp Store نيابةً عنك' ),
					),
					array(
						'value' => yacp_t( '1 key', 'مفتاح واحد' ),
						'label' => yacp_t( 'Your signing key, kept safe', 'مفتاح التوقيع، محفوظ بأمان' ),
					),
				)
			),
			'image'      => yacp_media_value( 'live-session' ),
			'image2'     => yacp_media_value( 'learner-phone' ),
			'cards'      => yacp_rows(
				array(
					array(
						'badge' => 'text',
						'icon'  => 'GP',
						'title' => yacp_t( 'Google Play and App Store', 'Google Play وApp Store' ),
						'sub'   => yacp_t( 'Published for you, on every plan', 'يُنشر نيابةً عنك في كل الباقات' ),
						'link'  => yacp_link( '#google-play' ),
					),
					array(
						'badge' => 'text',
						'icon'  => '+3',
						'title' => yacp_t( 'Three more Android stores', 'ثلاثة متاجر Android أخرى' ),
						'sub'   => 'Galaxy Store · AppGallery · GetApps',
						'link'  => yacp_link( '#more-stores' ),
					),
				)
			),
			'chips'      => 'Google Play, App Store, Galaxy Store',
		),
	);

	$s[] = yacp_sec_subnav(
		array(
			'overview'    => yacp_t( 'Overview', 'نظرة عامة' ),
			'accounts'    => yacp_t( 'Accounts', 'الحسابات' ),
			'google-play' => 'Google Play',
			'app-store'   => 'App Store',
			'more-stores' => yacp_t( 'More stores', 'متاجر أخرى' ),
			'builds'      => yacp_t( 'Builds', 'الإصدارات' ),
			'updates'     => yacp_t( 'Updates', 'التحديثات' ),
			'ready'       => yacp_t( 'Ready to submit', 'جاهز للإرسال' ),
			'rejections'  => yacp_t( 'Rejections', 'الرفض' ),
			'faq'         => yacp_t( 'FAQ', 'الأسئلة' ),
		)
	);

	/* Overview. */
	$stats = '<div class="yacp-stats"><div><b>' . esc_html( yacp_t( '5 steps', '5 خطوات' ) ) . '</b><span>' . esc_html( yacp_t( 'Of App setup before your first build', 'في إعداد التطبيق قبل أول إصدار' ) ) . '</span></div><div><b>1%–50%</b><span>' . esc_html( yacp_t( 'Who gets a new version first on Google Play', 'من يحصل على الإصدار الجديد أولًا على Google Play' ) ) . '</span></div><div><b>' . esc_html( yacp_t( '7 days', '7 أيام' ) ) . '</b><span>' . esc_html( yacp_t( 'Apple’s phased release', 'الإطلاق التدريجي من Apple' ) ) . '</span></div></div>';
	$s[]   = array(
		'id'   => 'overview',
		'pad'  => array( 110, 110 ),
		'cols' => array(
			array(
				'w'     => 50,
				'gap'   => 40,
				'items' => array(
					array( 'html' => yacp_heading( yacp_t( 'Overview', 'نظرة عامة' ), yacp_t( 'From a finished design', 'من التصميم المكتمل' ), yacp_t( 'to the stores.', 'إلى المتاجر.' ) ) ),
					array(
						'image' => array(
							'alt'   => yacp_t( 'App setup in the Yallapp dashboard', 'إعداد التطبيق في لوحة تحكم Yallapp' ),
							'ratio' => '16x10',
							'media' => 'setup-branding',
						),
					),
				),
			),
			array(
				'w'     => 50,
				'items' => array(
					array(
						'html' => '<div class="yacp-lead"><p>' . yacp_t(
							'Your apps are published under your own name, so the store accounts are yours. Yallapp builds your apps and gives you the files for Google Play, the App Store, Samsung Galaxy Store, Huawei AppGallery and Xiaomi GetApps, with your signing key and your store assets.',
							'تُنشر تطبيقاتك باسمك، لذا تكون حسابات المتاجر ملكك. يبني Yallapp تطبيقاتك ويعطيك ملفات Google Play وApp Store وSamsung Galaxy Store وHuawei AppGallery وXiaomi GetApps، مع مفتاح التوقيع وملفات المتجر.'
						) . '</p><p>' . yacp_t(
							'On every plan, Yallapp publishes your app and every update on Google Play and the App Store for you. On the three other Android stores you send the first version yourself, then connect your account once on <b>Publishing › More Android stores</b>, and every new version goes there by itself.',
							'في كل الباقات، ينشر Yallapp تطبيقك وكل تحديث له على Google Play وApp Store نيابةً عنك. أما في متاجر Android الثلاثة الأخرى فترسل الإصدار الأول بنفسك، ثم تربط حسابك مرة واحدة في <b>النشر › متاجر Android أخرى</b>، فيصل إليها كل إصدار جديد تلقائيًا.'
						) . '</p><p>' . yacp_t(
							'This guide follows the order you will work in: the developer accounts, each store, your builds, updates, the Ready to submit check, and what to do if a store says no.',
							'يسير هذا الدليل بالترتيب الذي ستعمل به: حسابات المطوّرين، ثم كل متجر، وإصداراتك، والتحديثات، وفحص الجاهزية للإرسال، وما تفعله إن رفض المتجر تطبيقك.'
						) . '</p></div>' . $stats,
					),
				),
			),
		),
	);

	/* Developer accounts. */
	$tiles = '<div class="yacp-g4">'
		. yacp_num_card( '01', yacp_t( 'D-U-N-S number', 'رقم D-U-N-S' ), yacp_t( 'A free 9-digit ID for companies, issued by Dun & Bradstreet. Apple requires one for organisation accounts, and Google asks for it too. Look your company up on Apple’s lookup page; a new number can take a few days.', 'معرّف مجاني من 9 أرقام للشركات، تصدره Dun & Bradstreet. تشترطه Apple لحسابات المؤسسات، وتطلبه Google أيضًا. ابحث عن شركتك في صفحة البحث لدى Apple، وقد يستغرق الرقم الجديد بضعة أيام.' ) )
		. yacp_num_card( '02', 'Google Play Console', yacp_t( 'Sign up with a Google account, choose a personal or an organisation account, pay the one-time registration fee and verify your identity. New personal accounts run a closed test before production.', 'سجّل بحساب Google، واختر حسابًا شخصيًا أو حساب مؤسسة، وادفع رسوم التسجيل لمرة واحدة، وأثبت هويتك. الحسابات الشخصية الجديدة تُجري اختبارًا مغلقًا قبل النشر للإنتاج.' ) )
		. yacp_num_card( '03', 'Apple Developer Program', yacp_t( 'Enroll at developer.apple.com with an Apple Account that has two-factor authentication, as an Individual or an Organization, and pay the yearly fee. Then sign in to App Store Connect with the same account.', 'سجّل في developer.apple.com بحساب Apple مفعّل فيه التحقق بخطوتين، كفرد أو كمؤسسة، وادفع الرسوم السنوية. ثم سجّل الدخول إلى App Store Connect بالحساب نفسه.' ) )
		. yacp_num_card( '04', yacp_t( 'Give access', 'امنح الوصول' ), yacp_t( 'Invite Yallapp’s publishing email as admin to Play Console and App Store Connect, or add the Google Play service account key and the App Store Connect API key on the Publishing step.', 'ادعُ بريد النشر الخاص بـ Yallapp بصلاحية Admin إلى Play Console وApp Store Connect، أو أضف مفتاح حساب خدمة Google Play ومفتاح App Store Connect API في خطوة النشر.' ) )
		. '</div>';
	$s[]   = array(
		'id'   => 'accounts',
		'bg'   => 'mist',
		'pad'  => array( 110, 110 ),
		'cols' => array( array( 'items' => array( array( 'html' => yacp_heading( yacp_t( 'Developer accounts', 'حسابات المطوّرين' ), yacp_t( 'Open your accounts', 'افتح حساباتك' ), yacp_t( 'early.', 'مبكرًا.' ), '', '<p class="yacp-note">' . esc_html( yacp_t( 'Checks by Google and Apple can take from a day to a few weeks. Their fees are paid directly to Google and Apple. Samsung, Huawei and Xiaomi developer accounts are free.', 'قد تستغرق مراجعات Google وApple من يوم إلى بضعة أسابيع. ورسومهما تُدفع مباشرةً إلى Google وApple. أما حسابات المطوّرين لدى Samsung وHuawei وXiaomi فمجانية.' ) ) . '</p>' ) . $tiles ) ) ) ),
	);

	/* Google Play. */
	$four = '<div class="yacp-g4">'
		. yacp_course_card(
			yacp_t( 'Create the app', 'أنشئ التطبيق' ),
			array(
				yacp_t( 'In Play Console, choose <b>Create app</b>', 'في Play Console اختر <b>Create app</b>' ),
				yacp_t( 'Enter your app name and default language', 'أدخل اسم تطبيقك ولغته الافتراضية' ),
				yacp_t( 'Select <b>App</b> and <b>Free</b>', 'اختر <b>App</b> و<b>Free</b>' ),
				yacp_t( 'Add the short and the full description', 'أضف الوصف المختصر والوصف الكامل' ),
			)
		)
		. yacp_course_card(
			yacp_t( 'The store listing', 'صفحة المتجر' ),
			array(
				yacp_t( 'Icon: 512 × 512', 'الأيقونة: 512 × 512' ),
				yacp_t( 'Feature graphic: 1024 × 500', 'الصورة الترويجية: 1024 × 500' ),
				yacp_t( 'Phone screenshots from your store assets', 'لقطات شاشة الهاتف من ملفات المتجر' ),
				yacp_t( 'A link to your public privacy policy page', 'رابط صفحة سياسة الخصوصية العامة' ),
			)
		)
		. yacp_course_card(
			yacp_t( 'App content', 'محتوى التطبيق' ),
			array(
				yacp_t( 'Content rating and target audience', 'التصنيف العمري والجمهور المستهدف' ),
				yacp_t( 'Data safety: phone numbers for sign-in, and anything else you ask for', 'أمان البيانات: أرقام الهواتف لتسجيل الدخول، وأي شيء آخر تطلبه' ),
				yacp_t( 'The account deletion page Yallapp gives your app, for Google’s web link', 'صفحة حذف الحساب التي يعطيها Yallapp لتطبيقك، من أجل رابط الويب الذي تطلبه Google' ),
				yacp_t( 'Under <b>App access</b>, the review phone number and fixed code', 'تحت <b>App access</b>، رقم هاتف المراجعة والرمز الثابت' ),
			)
		)
		. yacp_course_card(
			yacp_t( 'Test and release', 'الاختبار والإطلاق' ),
			array(
				yacp_t( 'New personal accounts run a closed test with testers first', 'الحسابات الشخصية الجديدة تُجري اختبارًا مغلقًا مع مختبِرين أولًا' ),
				yacp_t( 'Create a production release with the same .aab and release notes', 'أنشئ إصدار إنتاج بملف ‎.aab نفسه مع ملاحظات الإصدار' ),
				yacp_t( 'Google wants an app’s very first release sent by hand', 'تطلب Google أن يُرسل أول إصدار للتطبيق يدويًا' ),
				yacp_t( 'Keep your signing key: every future update needs it', 'احتفظ بمفتاح التوقيع: كل تحديث مستقبلي يحتاج إليه' ),
			)
		)
		. '</div>';
	$s[]  = array(
		'id'   => 'google-play',
		'pad'  => array( 110, 40 ),
		'cols' => array(
			array(
				'items' => array(
					array( 'html' => yacp_heading( 'Google Play', yacp_t( 'Step by step on', 'خطوة بخطوة على' ), 'Google Play.', '', '<p class="yacp-note">' . esc_html( yacp_t( 'Use the files from Builds & downloads: the App Bundle (.aab), your signing key and your store assets. On every plan, Yallapp then uploads each new version for you, to production for everyone unless you choose otherwise.', 'استخدم الملفات من الإصدارات والتنزيلات: ملف App Bundle ‏(‎.aab) ومفتاح التوقيع وملفات المتجر. وبعدها يرفع Yallapp كل إصدار جديد نيابةً عنك في كل الباقات، إلى الإنتاج للجميع ما لم تختر غير ذلك.' ) ) . '</p>' ) . $four ),
				),
			),
		),
	);

	/* App Store. */
	$tasks = '<div class="yacp-tasks"><div><h3>' . esc_html( yacp_t( 'In App Store Connect', 'في App Store Connect' ) ) . '</h3>' . yacp_list(
		array(
			yacp_t( 'Open <b>Apps</b>, choose <b>+ › New App</b> and select iOS', 'افتح <b>Apps</b>، واختر <b>+ › New App</b>، وحدّد iOS' ),
			yacp_t( 'Enter your app name, primary language, bundle ID and an SKU', 'أدخل اسم تطبيقك ولغته الأساسية ومعرّف الحزمة وSKU' ),
			yacp_t( 'The bundle ID must match the one on your Store listing step', 'يجب أن يطابق معرّف الحزمة المعرّفَ الموجود في خطوة صفحة المتجر' ),
			yacp_t( 'Add the subtitle, description, keywords, support URL and iPhone screenshots', 'أضف العنوان الفرعي والوصف والكلمات المفتاحية ورابط الدعم ولقطات شاشة iPhone' ),
			yacp_t( 'Publishing yourself? Upload the .ipa with Apple’s Transporter app on a Mac', 'تنشر بنفسك؟ ارفع ملف ‎.ipa بتطبيق Transporter من Apple على جهاز Mac' ),
		)
	) . '</div><div><h3>' . esc_html( yacp_t( 'App Privacy and the review', 'App Privacy والمراجعة' ) ) . '</h3>' . yacp_list(
		array(
			yacp_t( 'Answer the App Privacy questions and add your privacy policy link', 'أجب عن أسئلة App Privacy وأضف رابط سياسة الخصوصية' ),
			yacp_t( 'Declare Product Interaction, Search History and the Device ID for Analytics', 'صرّح بـ Product Interaction وSearch History وDevice ID لغرض Analytics' ),
			yacp_t( 'No tracking prompt is needed: the app uses no advertising ID', 'لا حاجة إلى نافذة طلب التتبّع: فالتطبيق لا يستخدم معرّفًا إعلانيًا' ),
			yacp_t( 'Add the review phone number and fixed code under <b>App Review Information</b>', 'أضف رقم هاتف المراجعة والرمز الثابت تحت <b>App Review Information</b>' ),
			yacp_t( 'Keep prices and buy links out of your App Store description and screenshots', 'أبعد الأسعار وروابط الشراء عن وصفك ولقطات شاشتك على App Store' ),
		)
	) . '<p class="yacp-small">' . esc_html( yacp_t( 'The iOS app comes with the Growth plan and up, and needs the App Store Connect API key on the Publishing step. With it, each build is uploaded to TestFlight and sent to App Review for you, and the Publishing page reads its review status every half hour.', 'يأتي تطبيق iOS مع باقة Growth وما فوقها، ويحتاج إلى مفتاح App Store Connect API في خطوة النشر. وبه يُرفع كل إصدار إلى TestFlight ويُرسل إلى مراجعة App Store نيابةً عنك، وتقرأ صفحة النشر حالة المراجعة كل نصف ساعة.' ) ) . '</p></div></div>';
	$s[]   = array(
		'id'    => 'app-store',
		'pad'   => array( 0, 110 ),
		'panel' => true,
		'gap'   => 40,
		'align' => 'center',
		'cols'  => array(
			array(
				'w'     => 36,
				'items' => array(
					array(
						'image' => array(
							'alt'   => yacp_t( 'A learner working on a laptop by the window', 'متعلّمة تعمل على حاسوبها بجوار النافذة' ),
							'ratio' => 'tall',
							'media' => 'learner-laptop',
						),
					),
				),
			),
			array(
				'w'     => 64,
				'pad'   => 32,
				'items' => array( array( 'html' => $tasks ) ),
			),
		),
	);

	/* More Android stores. */
	$galaxy  = '<div class="yacp-cardbody"><div class="yacp-cardhead"><div><p class="yac-kicker">' . esc_html( yacp_t( 'Android · Samsung', 'Android · Samsung' ) ) . '</p><h3>Samsung Galaxy Store</h3></div></div>';
	$galaxy .= '<p>' . esc_html( yacp_t( 'The app store on every Samsung Galaxy phone and tablet. It is the same Android app as on Google Play, under your own seller account, and Samsung charges no registration fee.', 'متجر التطبيقات في كل هاتف وجهاز لوحي من Samsung Galaxy. إنه تطبيق Android نفسه الموجود على Google Play، باسم حساب البائع الخاص بك، ولا تفرض Samsung رسوم تسجيل.' ) ) . '</p>';
	$galaxy .= yacp_list(
		array(
			yacp_t( 'Sign in to Galaxy Store Seller Portal with your Samsung account and complete your profile', 'سجّل الدخول إلى Galaxy Store Seller Portal بحساب Samsung وأكمل ملفك' ),
			yacp_t( 'A company applies for commercial seller status with its documents', 'تتقدّم الشركة بطلب صفة البائع التجاري مع مستنداتها' ),
			yacp_t( 'Choose <b>Add New Application</b>, select Android, and upload the .apk under <b>Binary</b>', 'اختر <b>Add New Application</b>، وحدّد Android، وارفع ملف ‎.apk تحت <b>Binary</b>' ),
			yacp_t( 'This first upload is always done by hand', 'هذا الرفع الأول يتم يدويًا دائمًا' ),
			yacp_t( 'Add the description, icon, screenshots, privacy policy link and age rating', 'أضف الوصف والأيقونة ولقطات الشاشة ورابط سياسة الخصوصية والتصنيف العمري' ),
			yacp_t( 'Choose where to sell under <b>Country/Region</b>, then <b>Submit</b>', 'اختر أين تبيعه تحت <b>Country/Region</b>، ثم <b>Submit</b>' ),
			yacp_t( 'Give the reviewers your review phone number and fixed code in the notes', 'أعطِ المراجعين رقم هاتف المراجعة والرمز الثابت في الملاحظات' ),
			yacp_t( 'Once it is on sale, create a service account with the <b>Publishing</b> scope', 'بعد طرحه للبيع، أنشئ حساب خدمة بنطاق <b>Publishing</b>' ),
			yacp_t( 'Enter it with your app’s content ID on <b>Publishing › More Android stores</b>', 'أدخله مع content ID لتطبيقك في <b>النشر › متاجر Android أخرى</b>' ),
			yacp_t( 'From then on, every build goes to Galaxy Store and to review', 'ومن بعدها يُرفع كل إصدار إلى Galaxy Store ويُرسل للمراجعة' ),
		)
	) . '</div>';
	$huawei  = '<div class="yacp-cardbody"><p class="yac-kicker yac-kicker--light">' . esc_html( yacp_t( 'Android · Huawei', 'Android · Huawei' ) ) . '</p><h3>Huawei AppGallery</h3>';
	$huawei .= yacp_list(
		array(
			yacp_t( 'Huawei phones sold in recent years come without Google Play', 'هواتف Huawei المبيعة في السنوات الأخيرة تأتي دون Google Play' ),
			yacp_t( 'Register on HUAWEI Developers and verify your identity, at no fee', 'سجّل على HUAWEI Developers وأثبت هويتك، دون رسوم' ),
			yacp_t( 'In AppGallery Connect, add an Android app with your package name', 'في AppGallery Connect، أضف تطبيق Android باسم حزمة تطبيقك' ),
			yacp_t( 'Turn on Push Kit, then add agconnect-services.json and the App secret', 'فعّل Push Kit، ثم أضف ملف agconnect-services.json وApp secret' ),
			yacp_t( 'Upload the .apk, fill in the listing and <b>Submit</b>', 'ارفع ملف ‎.apk، واملأ الصفحة، ثم <b>Submit</b>' ),
			yacp_t( 'For every update, create a Connect API client with the App administrator role', 'لكل تحديث، أنشئ عميل Connect API بدور App administrator' ),
		)
	) . '<p class="yacp-small">' . esc_html( yacp_t( 'Phones with Google Play keep using Firebase for notifications; Huawei push only adds the phones that can’t.', 'تواصل الهواتف التي فيها Google Play استخدام Firebase للإشعارات، وإشعارات Huawei تضيف فقط الهواتف التي لا تستطيع ذلك.' ) ) . '</p></div>';
	$xiaomi  = '<div class="yacp-cardbody"><div class="yacp-cardhead"><div><p class="yac-kicker">' . esc_html( yacp_t( 'Android · Xiaomi', 'Android · Xiaomi' ) ) . '</p><h3>Xiaomi GetApps</h3></div></div>';
	$xiaomi .= yacp_list(
		array(
			yacp_t( 'GetApps comes on Xiaomi, Redmi and POCO phones', 'يأتي GetApps على هواتف Xiaomi وRedmi وPOCO' ),
			yacp_t( 'Register on the Xiaomi developer platform and complete the identity check', 'سجّل على منصة Xiaomi للمطوّرين وأكمل التحقق من الهوية' ),
			yacp_t( 'Create the app with your package name and upload the .apk', 'أنشئ التطبيق باسم الحزمة وارفع ملف ‎.apk' ),
			yacp_t( 'For automatic publishing, copy the private key and download the public certificate', 'للنشر التلقائي، انسخ المفتاح الخاص ونزّل الشهادة العامة' ),
		)
	) . '<p class="yacp-small">' . esc_html( yacp_t( 'On Galaxy Store, AppGallery and GetApps, upload the .apk, not the App Bundle: it is signed with your app’s upload key, the same key every later version uses.', 'على Galaxy Store وAppGallery وGetApps ارفع ملف ‎.apk لا App Bundle: فهو موقّع بمفتاح الرفع الخاص بتطبيقك، وهو المفتاح نفسه الذي يستخدمه كل إصدار لاحق.' ) ) . '</p></div>';
	$s[]     = array(
		'id'   => 'more-stores',
		'bg'   => 'white',
		'pad'  => array( 40, 110 ),
		'gap'  => 20,
		'cols' => array(
			array(
				'w'     => 50,
				'cls'   => 'yacp-card yacp-card--flush',
				'gap'   => 0,
				'items' => array(
					array(
						'image' => array(
							'alt'   => yacp_t( 'The Builds and downloads page of the Yallapp dashboard', 'صفحة الإصدارات والتنزيلات في لوحة تحكم Yallapp' ),
							'ratio' => '16x10',
							'media' => 'builds-downloads',
						),
					),
					array( 'html' => $galaxy ),
				),
			),
			array(
				'w'     => 50,
				'gap'   => 20,
				'items' => array(
					array( 'html' => '<div class="yacp-card yacp-card--navy">' . $huawei . '</div>' ),
					array( 'html' => '<div class="yacp-card">' . $xiaomi . '</div>' ),
				),
			),
		),
	);

	/* Builds and downloads. */
	$req = '<div class="yacp-g3 yacp-req">'
		. '<div class="yacp-card"><h3>' . esc_html( yacp_t( 'Your files', 'ملفاتك' ) ) . '</h3>' . yacp_list(
			array(
				yacp_t( '<b>APK</b>: install it directly on an Android phone to test', '<b>APK</b>: ثبّته مباشرةً على هاتف Android لتجربته' ),
				yacp_t( '<b>App Bundle (.aab)</b>: the file you upload to Google Play', '<b>App Bundle ‏(‎.aab)</b>: الملف الذي ترفعه إلى Google Play' ),
				yacp_t( '<b>iOS build (.ipa)</b>: the file for App Store Connect', '<b>إصدار iOS ‏(‎.ipa)</b>: الملف الخاص بـ App Store Connect' ),
				yacp_t( '<b>Android upload key</b>: keep a copy somewhere safe', '<b>مفتاح رفع Android</b>: احتفظ بنسخة منه في مكان آمن' ),
				yacp_t( '<b>Store assets</b>: icons, the feature graphic, screenshots and listing text', '<b>ملفات المتجر</b>: الأيقونات والصورة الترويجية ولقطات الشاشة ونص الصفحة' ),
			)
		) . '</div>'
		. '<div class="yacp-card"><h3>' . esc_html( yacp_t( 'Before and after a build', 'قبل الإصدار وبعده' ) ) . '</h3>' . yacp_list(
			array(
				yacp_t( '<b>Before your next build</b> lists anything that would make it fail, with a link to fix it', '<b>قبل إصدارك التالي</b> يعرض كل ما قد يُفشله، مع رابط لإصلاحه' ),
				yacp_t( 'When a build doesn’t finish, the page says why in plain words', 'حين لا يكتمل الإصدار، تقول الصفحة السبب بكلمات بسيطة' ),
				yacp_t( '<b>What the build printed</b> shows the end of its output, without your keys', '<b>ما طبعه الإصدار</b> يعرض نهاية مخرجاته، من دون مفاتيحك' ),
				yacp_t( 'Download links expire after a few minutes: reload the page for new ones', 'روابط التنزيل تنتهي بعد دقائق: أعد تحميل الصفحة لتحصل على روابط جديدة' ),
			)
		) . '</div>'
		. '<div class="yacp-card"><h3>' . esc_html( yacp_t( 'Release safely', 'أطلق بأمان' ) ) . '</h3>' . yacp_list(
			array(
				yacp_t( '<b>Release in stages</b>: 1% to 50% of Android users first, then everyone', '<b>الإصدار على مراحل</b>: من 1% إلى 50% من مستخدمي Android أولًا، ثم الجميع' ),
				yacp_t( 'Apple’s phased release sends it to more iPhone users each day over seven days', 'الإطلاق التدريجي من Apple يرسله إلى مزيد من مستخدمي iPhone كل يوم على سبعة أيام' ),
				yacp_t( '<b>Rebuild as it was</b> makes a ready build again, with a new version number', '<b>إعادة الإصدار كما كان</b> يصنع إصدارًا جاهزًا من جديد برقم نسخة جديد' ),
				yacp_t( '<b>Go back to this build</b> puts back what an earlier build had', '<b>الرجوع إلى هذا الإصدار</b> يعيد ما كان في إصدار سابق' ),
			)
		) . '</div>'
		. '</div>';
	$s[] = array(
		'id'   => 'builds',
		'pad'  => array( 0, 110 ),
		'cols' => array( array( 'items' => array( array( 'html' => yacp_heading( yacp_t( 'Builds and downloads', 'الإصدارات والتنزيلات' ), yacp_t( 'Every build,', 'كل إصدار' ), yacp_t( 'every file.', 'وكل ملف.' ), yacp_t( 'Your first build starts when you finish the setup steps. After that, Start new build makes a new version whenever you need one; Android only and iPhone only build one of the two alone.', 'يبدأ إصدارك الأول حين تُنهي خطوات الإعداد. وبعد ذلك يصنع بدء إصدار جديد نسخة جديدة متى احتجت إليها، ويبني زرّا أندرويد بس وآيفون بس أحدهما وحده.' ) ) . $req ) ) ) ),
	);

	/* Updates: what needs a new build. */
	$yes  = yacp_t( 'New build', 'إصدار جديد' );
	$no   = yacp_t( 'No build', 'دون إصدار' );
	$rows = array(
		array( yacp_t( 'Pages, tabs and texts', 'الصفحات والتبويبات والنصوص' ), yacp_t( 'Pages & look, or Publish in Studio', 'الصفحات والمظهر، أو نشر في Studio' ), $no ),
		array( yacp_t( 'Content and prices', 'المحتوى والأسعار' ), yacp_t( 'Your website or the dashboard', 'موقعك أو لوحة التحكم' ), $no ),
		array( yacp_t( 'Languages and translations', 'اللغات والترجمات' ), yacp_t( 'Languages, then Publish', 'اللغات، ثم نشر' ), $no ),
		array( yacp_t( 'Sign-in settings', 'إعدادات تسجيل الدخول' ), yacp_t( 'App sign-in', 'تسجيل الدخول إلى التطبيق' ), $no ),
		array( yacp_t( 'Minimum version', 'أقل إصدار مسموح' ), yacp_t( 'Versions people can use', 'الإصدارات المسموح باستخدامها' ), $no ),
		array( yacp_t( 'App name', 'اسم التطبيق' ), yacp_t( 'App setup › Branding', 'إعداد التطبيق › الهوية' ), $yes ),
		array( yacp_t( 'Icon or logo', 'الأيقونة أو الشعار' ), yacp_t( 'App setup › Branding', 'إعداد التطبيق › الهوية' ), $yes ),
		array( yacp_t( 'Colours', 'الألوان' ), yacp_t( 'App setup › Branding', 'إعداد التطبيق › الهوية' ), $yes ),
		array( yacp_t( 'Firebase files', 'ملفات Firebase' ), yacp_t( 'App setup › Publishing', 'إعداد التطبيق › النشر' ), $yes ),
		array( yacp_t( 'Links that open your app', 'الروابط التي تفتح تطبيقك' ), yacp_t( 'Publishing › Links to your app', 'النشر › روابط تطبيقك' ), $yes ),
		array( yacp_t( 'Yallapp’s own improvements', 'تحسينات Yallapp نفسه' ), yacp_t( 'Nothing to do', 'لا شيء تفعله' ), yacp_t( 'Built for you', 'يُبنى لك تلقائيًا' ) ),
	);
	$s[]  = array(
		'id'   => 'updates',
		'bg'   => 'mist',
		'pad'  => array( 110, 110 ),
		'gap'  => 56,
		'cols' => array(
			array(
				'w'     => 40,
				'items' => array( array( 'html' => yacp_heading( yacp_t( 'Updates', 'التحديثات' ), yacp_t( 'Most changes', 'معظم التغييرات' ), yacp_t( 'need no new version.', 'لا تحتاج إلى إصدار جديد.' ), yacp_t( 'Content, prices, pages, look, languages and sign-in settings show in the app the next time it opens. A new build is needed when the app itself changes. On plans with automatic builds, such a save starts a build ten minutes after your last change, so several changes go into one build.', 'المحتوى والأسعار والصفحات والمظهر واللغات وإعدادات الدخول تظهر في التطبيق عند فتحه في المرة التالية. والإصدار الجديد يلزم حين يتغيّر التطبيق نفسه. وفي الباقات ذات الإصدارات التلقائية يبدأ هذا الحفظ إصدارًا بعد عشر دقائق من آخر تغيير، فتدخل عدة تغييرات في إصدار واحد.' ) ) ) ),
			),
			array(
				'w'     => 60,
				'items' => array( array( 'html' => yacp_table( $rows, yacp_t( 'What needs a new build, and where you change it', 'ما الذي يحتاج إلى إصدار جديد، وأين تغيّره' ) ) ) ),
			),
		),
	);

	/* Ready to submit. */
	$full  = '<details class="yacp-more"><summary>' . esc_html( yacp_t( 'See every item', 'شاهد كل البنود' ) ) . ' ' . yacp_icon( 'chev', 16 ) . '</summary><div class="yacp-more__body">';
	$full .= '<div class="yacp-g3">';
	$full .= '<div><h4>' . esc_html( yacp_t( 'Sign-in for the reviewers', 'تسجيل دخول المراجعين' ) ) . '</h4>' . yacp_list(
		array(
			yacp_t( 'Reviewers can’t receive a code, and apps they can’t sign in to are turned down', 'لا يستطيع المراجعون استلام رمز، والتطبيقات التي لا يدخلونها تُرفض' ),
			yacp_t( 'On <b>App sign-in</b>, set a review phone number or email and a review code', 'في <b>تسجيل الدخول إلى التطبيق</b>، اضبط رقم هاتف أو بريدًا للمراجعة ورمزًا للمراجعة' ),
			yacp_t( 'On WordPress, turn on review access in the Yallapp plugin’s settings', 'على WordPress، فعّل دخول المراجعة في إعدادات إضافة Yallapp' ),
			yacp_t( 'On your own API, give the reviewers an account in the notes', 'مع واجهتك البرمجية الخاصة، أعطِ المراجعين حسابًا في الملاحظات' ),
		)
	) . '</div>';
	$full .= '<div><h4>' . esc_html( yacp_t( 'Privacy and account deletion', 'الخصوصية وحذف الحساب' ) ) . '</h4>' . yacp_list(
		array(
			yacp_t( 'Add a public privacy policy address starting with https:// on the Store listing step', 'أضف رابط سياسة خصوصية عامة يبدأ بـ https://‎ في خطوة صفحة المتجر' ),
			yacp_t( 'People delete their account in the app, under Account › Settings › Delete account', 'يحذف الناس حساباتهم من التطبيق، من الحساب › الإعدادات › حذف الحساب' ),
			yacp_t( 'Your app also has a web page for deletion requests, ending in /delete-account', 'ولتطبيقك أيضًا صفحة ويب لطلبات الحذف، تنتهي بـ ‎/delete-account' ),
			yacp_t( 'Copy that address into Google Play’s Data safety form', 'انسخ ذلك العنوان إلى نموذج أمان البيانات في Google Play' ),
		)
	) . '</div>';
	$full .= '<div><h4>' . esc_html( yacp_t( 'Store listing and screenshots', 'صفحة المتجر ولقطات الشاشة' ) ) . '</h4>' . yacp_list(
		array(
			yacp_t( 'Store title up to 30 characters, short description up to 80', 'عنوان المتجر حتى 30 حرفًا، والوصف المختصر حتى 80' ),
			yacp_t( 'A full description and a support email', 'وصف كامل وبريد للدعم' ),
			yacp_t( 'Google Play: at least 2 phone screenshots, up to 8', 'Google Play: لقطتا شاشة هاتف على الأقل، وحتى 8' ),
			yacp_t( 'App Store: at least 1 iPhone screenshot, up to 10', 'App Store: لقطة iPhone واحدة على الأقل، وحتى 10' ),
			yacp_t( 'Write the texts in each of your app’s languages', 'اكتب النصوص بكل لغة من لغات تطبيقك' ),
		)
	) . '</div>';
	$full .= '</div><div class="yacp-g2">';
	$full .= '<div><h4>' . esc_html( yacp_t( 'No prices on iPhone', 'لا أسعار على iPhone' ) ) . '</h4>' . yacp_list(
		array(
			yacp_t( 'In an academy, the iPhone app never shows buy buttons for paid courses', 'في الأكاديمية، لا يعرض تطبيق iPhone أزرار شراء للدورات المدفوعة' ),
			yacp_t( 'Free enrolment works on both phones', 'التسجيل المجاني يعمل على الهاتفين' ),
			yacp_t( 'Your Android app opens your checkout as usual', 'وتطبيق Android يفتح صفحة الدفع كالمعتاد' ),
			yacp_t( 'With in-app purchases on, courses can be sold through the stores’ own payment', 'مع تفعيل الشراء داخل التطبيق، يمكن بيع الدورات عبر دفع المتاجر نفسها' ),
		)
	) . '</div>';
	$full .= '<div><h4>' . esc_html( yacp_t( 'Links that open your app', 'الروابط التي تفتح تطبيقك' ) ) . '</h4>' . yacp_list(
		array(
			yacp_t( 'Shared links open the right screen in the app when it is installed', 'الروابط المشتركة تفتح الشاشة الصحيحة في التطبيق حين يكون مثبّتًا' ),
			yacp_t( 'Add Google Play’s SHA-256 signing certificate fingerprint', 'أضف بصمة SHA-256 لشهادة مفتاح التوقيع من Google Play' ),
			yacp_t( 'Add your Apple Team ID when your plan includes the iPhone app', 'أضف Apple Team ID حين تتضمّن باقتك تطبيق iPhone' ),
			yacp_t( '<b>Check links</b> tests every line and says what to fix', '<b>فحص الروابط</b> يختبر كل سطر ويقول ما يجب إصلاحه' ),
		)
	) . '</div>';
	$full .= '</div></div></details>';
	$s[]   = array(
		'id'   => 'ready',
		'pad'  => array( 110, 110 ),
		'cols' => array(
			array(
				'items' => array(
					array( 'html' => '<div class="yacp-card yacp-materials"><div class="yacp-materials__top"><div><p class="yac-kicker">' . esc_html( yacp_t( 'Ready to submit?', 'هل التطبيق جاهز للإرسال؟' ) ) . '</p><h3>' . esc_html( yacp_t( 'What the stores check, before you send.', 'ما تتحقق منه المتاجر، قبل أن ترسل.' ) ) . '</h3><p>' . esc_html( yacp_t( 'Ready to submit? on the Publishing page checks what Google Play and the App Store look at, each item with a link to where you fix it. Ready means nothing to do; Needed stops the review; To know is something to do or to know.', 'يتحقق قسم هل التطبيق جاهز للإرسال؟ في صفحة النشر مما يفحصه Google Play وApp Store، ولكل بند رابط إلى مكان إصلاحه. جاهز تعني لا شيء تفعله، ومطلوب يوقف المراجعة، وللعلم شيء تفعله أو تعرفه.' ) ) . '</p></div></div>' . $full . '</div>' ),
				),
			),
		),
	);

	/* If a store says no. */
	$why = function ( $t, $x ) {
		return '<div class="yacp-card"><h3>' . esc_html( $t ) . '</h3><p>' . esc_html( $x ) . '</p></div>';
	};
	$six = '<div class="yacp-g3">'
		. $why( yacp_t( 'Reviewers couldn’t sign in', 'لم يتمكن المراجعون من الدخول' ), yacp_t( 'Set a review phone number and fixed code, and give both to the reviewers: under App access in Google Play Console, and under App Review Information in App Store Connect.', 'اضبط رقم هاتف للمراجعة ورمزًا ثابتًا، وأعطِ كليهما للمراجعين: تحت App access في Google Play Console، وتحت App Review Information في App Store Connect.' ) )
		. $why( yacp_t( 'Missing privacy information', 'معلومات الخصوصية ناقصة' ), yacp_t( 'Add a privacy policy page, link it in both stores and on the Store listing step, and complete the data safety (Google) and App Privacy (Apple) answers.', 'أضف صفحة سياسة خصوصية، واربطها في المتجرين وفي خطوة صفحة المتجر، وأكمل إجابات أمان البيانات (Google) وApp Privacy ‏(Apple).' ) )
		. $why( yacp_t( 'Not enough content', 'المحتوى غير كافٍ' ), yacp_t( 'Make sure the review account sees real content: courses with lessons, products, services or listings. An empty app can be rejected for limited functionality.', 'تأكد من أن حساب المراجعة يرى محتوى حقيقيًا: دورات فيها دروس، أو منتجات، أو خدمات، أو إعلانات. فالتطبيق الفارغ قد يُرفض لمحدودية وظائفه.' ) )
		. $why( yacp_t( 'Purchases on iOS', 'المشتريات على iOS' ), yacp_t( 'Your iOS app doesn’t sell paid courses or digital products. Remove prices and links to buy them from your App Store description and screenshots.', 'لا يبيع تطبيق iOS الدورات المدفوعة أو المنتجات الرقمية. احذف الأسعار وروابط الشراء من وصفك على App Store ولقطات الشاشة.' ) )
		. $why( yacp_t( 'Account deletion', 'حذف الحساب' ), yacp_t( 'Apple requires that people can delete their account in the app. Yallapp apps have it in the account settings: point the reviewer to it if they ask.', 'تشترط Apple أن يتمكن الناس من حذف حساباتهم داخل التطبيق. وتطبيقات Yallapp فيها ذلك في إعدادات الحساب، فأرشد المراجع إليها إن سأل.' ) )
		. $why( yacp_t( 'It looks like a website', 'يبدو كأنه موقع ويب' ), yacp_t( 'Apple can reject apps that look like a web page in a frame. Build your home page from native pages and lists of your content, not a single web page.', 'قد ترفض Apple التطبيقات التي تبدو كصفحة ويب داخل إطار. ابنِ صفحتك الرئيسية من صفحات وقوائم أصلية لمحتواك، لا من صفحة ويب واحدة.' ) )
		. '</div>';
	$s[] = array(
		'id'   => 'rejections',
		'bg'   => 'mist',
		'pad'  => array( 110, 110 ),
		'cols' => array( array( 'items' => array( array( 'html' => yacp_heading( yacp_t( 'If a store says no', 'إذا رفض المتجر' ), yacp_t( 'Fix it,', 'أصلحه' ), yacp_t( 'then send it again.', 'ثم أرسله من جديد.' ), '', '<p class="yacp-note">' . esc_html( yacp_t( 'Apple and Google explain each rejection. When Yallapp publishes for you, the Publishing page says why in plain words, what to do and where to fix it. Settings and texts reach the app without a build; when the fix changes the app itself, start a new build.', 'توضّح Apple وGoogle كل رفض. وحين ينشر Yallapp نيابةً عنك، تقول صفحة النشر السبب بكلمات بسيطة، والمطلوب، ومكان الإصلاح. والإعدادات والنصوص تصل إلى التطبيق دون إصدار، أما إن غيّر الإصلاح التطبيق نفسه فابدأ إصدارًا جديدًا.' ) ) . '</p>' ) . $six ) ) ) ),
	);

	$s[] = yacp_sec_champions();

	$s[] = array(
		'pad'      => array( 110, 110 ),
		'widget'   => 'yac-cta',
		'settings' => array(
			'title'     => yacp_t( 'Ready to put your app', 'جاهز لوضع تطبيقك' ),
			'highlight' => yacp_t( 'in the stores?', 'في المتاجر؟' ),
			'text'      => yacp_t( 'Take the publishing course step by step, and keep this guide open while you fill in each store.', 'خذ دورة النشر خطوة بخطوة، وأبقِ هذا الدليل مفتوحًا وأنت تملأ صفحة كل متجر.' ),
			'btn1_text' => yacp_t( 'Browse the courses', 'تصفّح الدورات' ),
			'btn1_link' => yacp_link( $courses ),
			'btn2_text' => yacp_t( 'Back to Studio', 'العودة إلى Studio' ),
			'btn2_link' => yacp_link( yacp_page_url( 'studio' ) ),
		),
	);

	$s[] = array(
		'id'  => 'faq',
		'bg'  => 'mist',
		'pad' => array( 110, 110 ),
		'faq' => array(
			'kicker' => yacp_t( 'FAQ', 'الأسئلة الشائعة' ),
			'title'  => yacp_t( 'Questions,', 'أسئلة' ),
			'dim'    => yacp_t( 'answered.', 'وإجاباتها.' ),
			'items'  => array(
				array( yacp_t( 'Do I need my own developer accounts?', 'هل أحتاج إلى حسابات مطوّر خاصة بي؟' ), yacp_t( 'Yes. Your apps are published under your own name, so you open a Google Play developer account and join the Apple Developer Program. Their fees are paid directly to Google and Apple. Samsung, Huawei and Xiaomi accounts are free.', 'نعم. تُنشر تطبيقاتك باسمك، لذا تفتح حساب مطوّر على Google Play وتنضم إلى Apple Developer Program. ورسومهما تُدفع مباشرةً إلى Google وApple. أما حسابات Samsung وHuawei وXiaomi فمجانية.' ) ),
				array( yacp_t( 'Does Yallapp publish my app for me?', 'هل ينشر Yallapp تطبيقي نيابةً عني؟' ), yacp_t( 'On every plan, Yallapp publishes your app and every update on Google Play and the App Store, under your own name. Choose Publish it for me on the Publishing page and give access with the publishing email or your keys.', 'في كل الباقات، ينشر Yallapp تطبيقك وكل تحديث له على Google Play وApp Store باسمك. اختر انشره لي في صفحة النشر، وامنح الوصول ببريد النشر أو بمفاتيحك.' ) ),
				array( yacp_t( 'Which stores can my app be on?', 'على أي المتاجر يمكن أن يكون تطبيقي؟' ), yacp_t( 'Google Play and the App Store, and also Samsung Galaxy Store, Huawei AppGallery and Xiaomi GetApps. The iOS app comes with the Growth plan and up on regular apps.', 'Google Play وApp Store، وأيضًا Samsung Galaxy Store وHuawei AppGallery وXiaomi GetApps. ويأتي تطبيق iOS مع باقة Growth وما فوقها في التطبيقات العادية.' ) ),
				array( yacp_t( 'Why does Google want my first release by hand?', 'لماذا تطلب Google إرسال الإصدار الأول يدويًا؟' ), yacp_t( 'Google wants an app’s very first release sent in Play Console. Until it is, each build waits there as a draft. After that, every new version can be uploaded for you.', 'تطلب Google أن يُرسل أول إصدار للتطبيق من Play Console. وحتى يتم ذلك، ينتظر كل إصدار هناك كمسودة. وبعدها يمكن رفع كل إصدار جديد نيابةً عنك.' ) ),
				array( yacp_t( 'Can I make people update to the new version?', 'هل يمكنني إلزام الناس بالتحديث إلى الإصدار الجديد؟' ), yacp_t( 'Yes. Under Versions people can use, set a minimum version: older versions stop at an Update required screen with a button to the store they came from. A recommended version asks once, and people can choose Not now.', 'نعم. في الإصدارات المسموح باستخدامها، حدّد أقل إصدار: فتتوقف النسخ الأقدم عند شاشة التحديث مطلوب مع زر إلى المتجر الذي ثُبّتت منه. أما الإصدار المُوصى به فيطلب التحديث مرة واحدة، ويمكن للناس اختيار ليس الآن.' ) ),
				array( yacp_t( 'What if I lose my signing key?', 'ماذا لو فقدت مفتاح التوقيع؟' ), yacp_t( 'Your Android signing key is created with your first build, stored encrypted and never replaced, so you can always update your app on Google Play. Still, download it and keep a copy somewhere safe.', 'يُنشأ مفتاح توقيع Android مع إصدارك الأول، ويُخزَّن مشفّرًا، ولا يُستبدل أبدًا، فتستطيع دائمًا تحديث تطبيقك على Google Play. ومع ذلك نزّله واحتفظ بنسخة منه في مكان آمن.' ) ),
				array( yacp_t( 'Do I have to make the screenshots myself?', 'هل يجب أن أصنع لقطات الشاشة بنفسي؟' ), yacp_t( 'Not for new apps: with Make them for me on, Yallapp takes your store screenshots from your app itself, at every size the stores ask for and in each language of your listing. You can still replace any of them.', 'ليس للتطبيقات الجديدة: مع تفعيل اصنعها لي، يأخذ Yallapp لقطات المتجر من تطبيقك نفسه، بكل المقاسات التي تطلبها المتاجر وبكل لغة من لغات صفحتك. ويمكنك مع ذلك استبدال أي منها.' ) ),
				array( yacp_t( 'The store turned my app down. What now?', 'رفض المتجر تطبيقي. ماذا أفعل؟' ), yacp_t( 'Read the reason on the Publishing page, fix it where it points you, and send it again. The usual causes are sign-in for the reviewers, privacy information, too little content and prices on iPhone. See the list above.', 'اقرأ السبب في صفحة النشر، وأصلحه حيث تشير إليك، ثم أرسله من جديد. أكثر الأسباب شيوعًا: دخول المراجعين، ومعلومات الخصوصية، وقلة المحتوى، والأسعار على iPhone. اطّلع على القائمة أعلاه.' ) ),
				array( yacp_t( 'Are the publishing courses free?', 'هل دورات النشر مجانية؟' ), yacp_t( 'Yes, the courses are free. Store fees go to Google and Apple, and Yallapp’s plans to Yallapp. For anything bought from our store, see our', 'نعم، الدورات مجانية. رسوم المتاجر تذهب إلى Google وApple، وباقات Yallapp إلى Yallapp. ولأي شيء تشتريه من متجرنا، اطّلع على' ) . ' <a href="' . esc_url( yacp_page_url( 'refund' ) ) . '">' . esc_html( yacp_t( 'Refund & Cancellation Policy', 'سياسة الاسترداد والإلغاء' ) ) . '</a>.' ),
			),
		),
	);
	return $s;
}

/*
 * -------------------------------------------------------------------------
 * About.
 * -------------------------------------------------------------------------
 */

/**
 * About sections.
 *
 * @return array
 */
function yacp_content_about() {
	$s   = array();
	$s[] = array(
		'widget'   => 'yac-hero',
		'settings' => array(
			'badge_tag'  => yacp_t( 'About', 'من نحن' ),
			'badge_text' => yacp_t( 'Yalla Academy · learn Yallapp', 'أكاديمية يلا · تعلّم Yallapp' ),
			'title'      => yacp_t( 'Your app,', 'تطبيقك' ),
			'highlight'  => yacp_t( 'built by you.', 'تبنيه بنفسك.' ),
			'text'       => yacp_t( 'Yalla Academy teaches people to build, publish and grow their own apps with Yallapp, in plain words and with the real screens you will use.', 'أكاديمية يلا تعلّم الناس بناء تطبيقاتهم الخاصة ونشرها وتنميتها مع Yallapp، بكلمات بسيطة وبالشاشات الحقيقية التي ستستخدمها.' ),
			'btn1_text'  => yacp_t( 'Explore Yallapp Studio', 'استكشف Yallapp Studio' ),
			'btn1_link'  => yacp_link( yacp_page_url( 'studio' ) ),
			'btn2_text'  => yacp_t( 'Contact us', 'تواصل معنا' ),
			'btn2_link'  => yacp_link( yacp_page_url( 'contact' ) ),
			'stats'      => yacp_rows(
				array(
					array(
						'value' => yacp_t( '2 tracks', 'مساران' ),
						'label' => yacp_t( 'Studio and publishing', 'Studio والنشر' ),
					),
					array(
						'value' => yacp_t( '2 languages', 'لغتان' ),
						'label' => yacp_t( 'English and Arabic', 'الإنجليزية والعربية' ),
					),
					array(
						'value' => yacp_t( 'Free', 'مجانًا' ),
						'label' => yacp_t( 'Every course', 'كل الدورات' ),
					),
				)
			),
			'image'      => yacp_media_value( 'graduate' ),
			'cards'      => yacp_rows(
				array(
					array(
						'badge' => 'text',
						'icon'  => 'ST',
						'title' => 'Yallapp Studio',
						'sub'   => yacp_t( 'Design every screen', 'صمّم كل شاشة' ),
						'link'  => yacp_link( yacp_page_url( 'studio' ) ),
					),
					array(
						'badge' => 'text',
						'icon'  => 'GO',
						'title' => yacp_t( 'Publishing', 'النشر' ),
						'sub'   => yacp_t( 'Five stores, one dashboard', 'خمسة متاجر ولوحة تحكم واحدة' ),
						'link'  => yacp_link( yacp_page_url( 'publish' ) ),
					),
				)
			),
			'chips'      => '',
		),
	);
	$s[] = array(
		'id'   => 'about',
		'pad'  => array( 110, 110 ),
		'cols' => array(
			array(
				'w'     => 50,
				'gap'   => 40,
				'items' => array(
					array( 'html' => yacp_heading( yacp_t( 'Who we are', 'من نحن' ), yacp_t( 'Hello and', 'أهلًا' ), yacp_t( 'welcome.', 'وسهلًا.' ) ) ),
					array(
						'image' => array(
							'alt'   => yacp_t( 'The Courses page of an academy in the Yallapp dashboard', 'صفحة الدورات لأكاديمية في لوحة تحكم Yallapp' ),
							'ratio' => '16x10',
							'media' => 'academy-courses',
						),
					),
				),
			),
			array(
				'w'     => 50,
				'items' => array(
					array(
						'html' => '<div class="yacp-lead"><p>' . yacp_t(
							'Yalla Academy is where you learn Yallapp. Yallapp builds your own branded Android and iOS apps: an academy, a store, a bookings app, a delivery company and more, with content from the website you already run, from an online platform you use, or from the Yallapp dashboard if you have no website.',
							'أكاديمية يلا هي المكان الذي تتعلّم فيه Yallapp. يبني Yallapp تطبيقاتك الخاصة على Android وiOS بعلامتك التجارية: أكاديمية أو متجر أو تطبيق حجوزات أو شركة توصيل وغيرها، بمحتوى من موقعك الحالي، أو من منصة إلكترونية تستخدمها، أو من لوحة تحكم Yallapp إن لم يكن لديك موقع.'
						) . '</p><p>' . yacp_t(
							'Our courses follow the path Yallapp’s own guides follow: create your account, choose what to make, design your pages, complete the setup steps and publish. We teach each step with the real dashboard and the real Studio editor, so nothing on screen is a surprise when you build your own.',
							'تسير دوراتنا في الطريق نفسه الذي تسير فيه أدلة Yallapp: أنشئ حسابك، واختر ما تصنعه، وصمّم صفحاتك، وأكمل خطوات الإعداد، ثم انشر. ونعلّم كل خطوة بلوحة التحكم الحقيقية ومحرر Studio الحقيقي، فلا يفاجئك شيء على الشاشة حين تبني تطبيقك.'
						) . '</p></div>',
					),
				),
			),
		),
	);
	$s[] = array(
		'id'   => 'story',
		'bg'   => 'mist',
		'pad'  => array( 110, 110 ),
		'cols' => array(
			array(
				'w'     => 45,
				'gap'   => 40,
				'items' => array(
					array( 'html' => yacp_heading( yacp_t( 'Why an academy', 'لماذا أكاديمية' ), yacp_t( 'The stores are', 'المتاجر' ), yacp_t( 'only the start.', 'مجرد بداية.' ) ) ),
					array(
						'image' => array(
							'alt'   => yacp_t( 'The Create your account page of Yallapp', 'صفحة إنشاء الحساب في Yallapp' ),
							'ratio' => '16x10',
							'media' => 'create-account',
						),
					),
				),
			),
			array(
				'w'     => 55,
				'items' => array(
					array(
						'html' => '<div class="yacp-lead"><p>' . yacp_t(
							'Most people who start an app are not developers. Yallapp’s guides are written for them, in plain words, and the academy builds on those guides: each course turns them into short lessons with real screens, and ends with a quiz so you know what you have learned.',
							'معظم من يبدؤون تطبيقًا ليسوا مطوّرين. وأدلة Yallapp مكتوبة لهم بكلمات بسيطة، والأكاديمية تبني عليها: كل دورة تحوّلها إلى دروس قصيرة بشاشات حقيقية، وتنتهي باختبار لتعرف ما تعلّمته.'
						) . '</p><p>' . yacp_t(
							'Building is only half the work. After the first build come the store listing, the reviewers’ checks, updates, new languages and new pages. The academy follows you there too, with a whole track on publishing and the Journal for what changes.',
							'البناء نصف العمل فقط. فبعد الإصدار الأول تأتي صفحة المتجر وفحوص المراجعين والتحديثات واللغات الجديدة والصفحات الجديدة. والأكاديمية ترافقك هناك أيضًا، بمسار كامل عن النشر وبالمدونة لكل ما يتغيّر.'
						) . '</p></div>',
					),
				),
			),
		),
	);
	$m   = function ( $n, $t, $x ) {
		return '<div class="yacp-card yacp-soon"><span class="yacp-soon__n">' . esc_html( $n ) . '</span><h3>' . esc_html( $t ) . '</h3><p>' . esc_html( $x ) . '</p></div>';
	};
	$s[] = array(
		'id'   => 'mission',
		'pad'  => array( 110, 110 ),
		'cols' => array(
			array(
				'items' => array(
					array(
						'html' => yacp_heading( yacp_t( 'What we believe', 'ما نؤمن به' ), yacp_t( 'Learn it by', 'تعلّمه' ), yacp_t( 'doing it.', 'بأن تفعله.' ) ) . '<div class="yacp-g3">'
							. $m( '01', yacp_t( 'Plain words', 'كلمات بسيطة' ), yacp_t( 'We explain each step the way Yallapp’s guides do, without technical words you don’t need. Where a screen uses a label, we use the same label, so you can find it at once.', 'نشرح كل خطوة كما تشرحها أدلة Yallapp، بلا كلمات تقنية لا تحتاج إليها. وحين تستخدم الشاشة اسمًا لزر أو قسم نستخدم الاسم نفسه، فتجده فورًا.' ) )
							. $m( '02', yacp_t( 'Real screens', 'شاشات حقيقية' ), yacp_t( 'Every lesson shows the real dashboard, the real Studio editor and real demos. You try each step in your own Yallapp account while you learn it, then check it on your own phone.', 'كل درس يعرض لوحة التحكم الحقيقية ومحرر Studio الحقيقي والعروض الحقيقية. وتجرّب كل خطوة في حسابك على Yallapp وأنت تتعلّمها، ثم تراجعها على هاتفك.' ) )
							. $m( '03', yacp_t( 'All the way to the stores', 'حتى المتاجر' ), yacp_t( 'A design is not an app until people can download it. That is why publishing has a track of its own: accounts, builds, listings, reviews and updates, in the order you will meet them.', 'التصميم لا يصبح تطبيقًا حتى يستطيع الناس تنزيله. لذلك للنشر مسار خاص: الحسابات والإصدارات والصفحات والمراجعة والتحديثات، بالترتيب الذي ستقابلها به.' ) )
							. '</div>',
					),
				),
			),
		),
	);
	$s[] = array_merge( yacp_sec_head( yacp_t( 'Where you learn', 'أين تتعلّم' ), yacp_t( 'Four ways', 'أربع طرق' ), yacp_t( 'to learn.', 'للتعلّم.' ), '', 'mist', 110 ), array( 'id' => 'where' ) );
	$loc = yacp_sec_locations( true );
	unset( $loc['id'] );
	$loc['bg']  = 'mist';
	$loc['pad'] = array( 0, 110 );
	$s[]        = $loc;
	$s[]        = yacp_sec_champions();
	$s[]        = array(
		'pad'      => array( 110, 110 ),
		'widget'   => 'yac-cta',
		'settings' => array(
			'title'     => yacp_t( 'With the right first step, your app is', 'بالخطوة الأولى الصحيحة، يصبح تطبيقك' ),
			'highlight' => yacp_t( 'closer than you think.', 'أقرب مما تظن.' ),
			'text'      => yacp_t( 'Start where you are: a demo, a template or a blank page.', 'ابدأ من حيث أنت: عرض تجريبي أو قالب أو صفحة بيضاء.' ),
			'btn1_text' => yacp_t( 'Start a free course', 'ابدأ دورة مجانية' ),
			'btn1_link' => yacp_link( yacp_courses_url() ),
			'btn2_text' => yacp_t( 'Contact us', 'تواصل معنا' ),
			'btn2_link' => yacp_link( yacp_page_url( 'contact' ) ),
		),
	);
	return $s;
}

/*
 * -------------------------------------------------------------------------
 * Contact.
 * -------------------------------------------------------------------------
 */

/**
 * Shortcode of an installed form plugin, if any.
 *
 * @return string
 */
function yacp_form_shortcode() {
	if ( shortcode_exists( 'contact-form-7' ) ) {
		$f = get_posts(
			array(
				'post_type'   => 'wpcf7_contact_form',
				'numberposts' => 1,
			)
		);
		if ( $f ) {
			return '[contact-form-7 id="' . (int) $f[0]->ID . '"]';
		}
	}
	if ( shortcode_exists( 'wpforms' ) ) {
		$f = get_posts(
			array(
				'post_type'   => 'wpforms',
				'numberposts' => 1,
			)
		);
		if ( $f ) {
			return '[wpforms id="' . (int) $f[0]->ID . '"]';
		}
	}
	if ( shortcode_exists( 'fluentform' ) && function_exists( 'wpFluent' ) ) {
		$f = wpFluent()->table( 'fluentform_forms' )->select( 'id' )->orderBy( 'id' )->first();
		if ( $f ) {
			return '[fluentform id="' . (int) $f->id . '"]';
		}
	}
	if ( shortcode_exists( 'gravityform' ) && class_exists( 'GFAPI' ) ) {
		$forms = GFAPI::get_forms();
		if ( $forms ) {
			return '[gravityform id="' . (int) $forms[0]['id'] . '" title="false"]';
		}
	}
	return '';
}

/**
 * Contact sections.
 *
 * @return array
 */
function yacp_content_contact() {
	$c    = yacp_contact();
	$tel  = preg_replace( '/[^0-9+]/', '', (string) $c['phone'] );
	$wa   = preg_replace( '/[^0-9]/', '', (string) $c['whatsapp'] );
	$comm = $c['community_url'];
	if ( $wa ) {
		$first = array(
			'url'         => 'https://wa.me/' . $wa,
			'is_external' => 'on',
			'nofollow'    => '',
		);
		$label = yacp_t( 'Message us on WhatsApp', 'راسلنا على واتساب' );
	} elseif ( $c['email'] ) {
		$first = yacp_link( 'mailto:' . $c['email'] );
		$label = yacp_t( 'Email us', 'راسلنا بالبريد' );
	} else {
		$first = yacp_link( '#get-in-touch' );
		$label = yacp_t( 'Get in touch', 'تواصل معنا' );
	}
	$s    = array();
	$s[]  = array(
		'widget'   => 'yac-hero',
		'settings' => array(
			'badge_tag'  => yacp_t( 'Contact', 'تواصل' ),
			'badge_text' => yacp_t( 'Courses · live sessions · your account', 'الدورات · الجلسات المباشرة · حسابك' ),
			'title'      => yacp_t( 'Ready to build', 'جاهز لبناء' ),
			'highlight'  => yacp_t( 'your app?', 'تطبيقك؟' ),
			'text'       => yacp_t( 'For questions about a course, a live session or your learner account, talk to us. We’ll help you find the right first step for what you want to build.', 'لأي سؤال عن دورة أو جلسة مباشرة أو حسابك كمتعلّم، تحدّث إلينا. سنساعدك على إيجاد الخطوة الأولى المناسبة لما تريد أن تبنيه.' ),
			'btn1_text'  => $label,
			'btn1_link'  => $first,
			'btn2_text'  => yacp_t( 'Where you learn', 'أين تتعلّم' ),
			'btn2_link'  => yacp_link( '#where' ),
			'stats'      => array(),
			'image'      => yacp_media_value( 'learner-phone' ),
			'cards'      => yacp_rows(
				array(
					array(
						'badge' => 'text',
						'icon'  => 'ON',
						'title' => yacp_t( 'Online courses', 'الدورات أونلاين' ),
						'sub'   => yacp_t( 'Studio and publishing', 'Studio والنشر' ),
						'link'  => yacp_link( yacp_courses_url() ),
					),
					array(
						'badge' => 'text',
						'icon'  => 'CO',
						'title' => yacp_t( 'The community', 'المجتمع' ),
						'sub'   => yacp_t( 'Ask other app makers', 'اسأل صنّاع التطبيقات' ),
						'link'  => yacp_link( '#where' ),
					),
				)
			),
			'chips'      => '',
		),
	);
	$ways = array();
	if ( $tel && $wa && ltrim( $tel, '+' ) === $wa ) {
		/* One number for calls and WhatsApp. */
		$ways[] = array( yacp_t( 'Phone and WhatsApp', 'الهاتف وواتساب' ), '<a href="tel:' . esc_attr( $tel ) . '" dir="ltr">' . esc_html( $c['phone'] ) . '</a> · <a href="https://wa.me/' . esc_attr( $wa ) . '" target="_blank" rel="noopener">' . esc_html( yacp_t( 'Message us on WhatsApp', 'راسلنا على واتساب' ) ) . '</a>' );
	} else {
		if ( $tel ) {
			$ways[] = array( yacp_t( 'Phone', 'الهاتف' ), '<a href="tel:' . esc_attr( $tel ) . '" dir="ltr">' . esc_html( $c['phone'] ) . '</a>' );
		}
		if ( $wa ) {
			$ways[] = array( yacp_t( 'WhatsApp', 'واتساب' ), '<a href="https://wa.me/' . esc_attr( $wa ) . '" target="_blank" rel="noopener" dir="ltr">' . esc_html( $c['whatsapp'] ) . '</a>' );
		}
	}
	if ( $c['email'] ) {
		/* Plain address: antispambot() encodes randomly, which would change the page text on every rebuild. */
		$ways[] = array( yacp_t( 'Email', 'البريد الإلكتروني' ), '<a href="mailto:' . esc_attr( $c['email'] ) . '">' . esc_html( $c['email'] ) . '</a>' );
	}
	if ( $comm ) {
		$ways[] = array( yacp_t( 'Community', 'المجتمع' ), '<a href="' . esc_url( $comm ) . '" target="_blank" rel="noopener">' . esc_html( yacp_t( 'Yallapp Community: ask other app makers and share what you built', 'مجتمع Yallapp: اسأل صنّاع التطبيقات الآخرين وشارك ما بنيته' ) ) . '</a>' );
	}
	foreach ( array(
		'youtube'   => 'YouTube',
		'facebook'  => 'Facebook',
		'instagram' => 'Instagram',
	) as $key => $name ) {
		if ( $c[ $key ] ) {
			$ways[] = array( $name, '<a href="' . esc_url( $c[ $key ] ) . '" target="_blank" rel="noopener">' . esc_html( yacp_t( 'Yalla Academy on', 'أكاديمية يلا على' ) . ' ' . $name ) . '</a>' );
		}
	}
	$ways[] = array( yacp_t( 'Questions about Yallapp itself', 'أسئلة عن Yallapp نفسه' ), esc_html( yacp_t( 'Your plan, a build or your Yallapp account: the Support link in your Yallapp dashboard opens WhatsApp with Yallapp’s team. Send a screenshot and the step you are on.', 'باقتك أو إصدار أو حسابك في Yallapp: رابط الدعم في لوحة تحكم Yallapp يفتح واتساب مع فريق Yallapp. أرسل لقطة شاشة والخطوة التي أنت فيها.' ) ) );
	$list   = '<dl class="yacp-dl">';
	foreach ( $ways as $w ) {
		$list .= '<div><dt>' . esc_html( $w[0] ) . '</dt><dd>' . $w[1] . '</dd></div>';
	}
	$list .= '</dl>';
	$form  = yacp_form_shortcode();
	$right = $form
		? '<div class="yacp-card"><h3>' . esc_html( yacp_t( 'Send us a message', 'أرسل لنا رسالة' ) ) . '</h3>' . $form . '</div>'
		: '<div class="yacp-card yacp-card--navy"><p class="yac-kicker yac-kicker--light">' . esc_html( yacp_t( 'Getting started', 'البداية' ) ) . '</p><h3>' . esc_html( yacp_t( 'How to start learning', 'كيف تبدأ التعلّم' ) ) . '</h3>' . yacp_list(
			array(
				yacp_t( 'Choose a course on the', 'اختر دورة من' ) . ' <a href="' . esc_url( yacp_courses_url() ) . '">' . esc_html( yacp_t( 'course list', 'قائمة الدورات' ) ) . '</a>' . yacp_t( ', or start with the', '، أو ابدأ بـ' ) . ' <a href="' . esc_url( yacp_page_url( 'studio' ) ) . '">' . esc_html( yacp_t( 'Studio handbook', 'دليل Studio' ) ) . '</a>',
				yacp_t( 'Create your free learner account and enrol', 'أنشئ حسابك المجاني كمتعلّم وسجّل في الدورة' ),
				yacp_t( 'Open a free Yallapp account to practise in while you learn', 'افتح حسابًا مجانيًا على Yallapp لتتدرّب فيه وأنت تتعلّم' ),
				yacp_t( 'Find your courses, progress and practice results in your student dashboard', 'تجد دوراتك وتقدّمك ونتائج تدريبك في لوحة الطالب' ),
			)
		) . '</div>';
	$s[]   = array(
		'id'   => 'get-in-touch',
		'pad'  => array( 110, 110 ),
		'gap'  => 40,
		'cols' => array(
			array(
				'w'     => 50,
				'items' => array( array( 'html' => yacp_heading( yacp_t( 'Get in touch', 'تواصل معنا' ), yacp_t( 'Talk to', 'تحدّث إلى' ), yacp_t( 'the academy.', 'الأكاديمية.' ) ) . $list ) ),
			),
			array(
				'w'     => 50,
				'items' => array( array( 'html' => $right ) ),
			),
		),
	);
	$s[]   = array_merge( yacp_sec_head( yacp_t( 'Where you learn', 'أين تتعلّم' ), yacp_t( 'Learn with', 'تعلّم' ), yacp_t( 'us.', 'معنا.' ), yacp_t( 'Courses and live sessions online, the community for your questions, and your own app to practise on.', 'دورات وجلسات مباشرة أونلاين، ومجتمع لأسئلتك، وتطبيقك أنت لتتدرّب عليه.' ), 'mist', 110 ), array( 'id' => 'where' ) );
	$loc   = yacp_sec_locations( true );
	unset( $loc['id'] );
	$loc['bg']  = 'mist';
	$loc['pad'] = array( 0, 110 );
	$s[]        = $loc;
	return $s;
}

/*
 * -------------------------------------------------------------------------
 * Simple pages.
 * -------------------------------------------------------------------------
 */

/**
 * Block content of a simple page.
 *
 * @param string $key Page key.
 * @return string
 */
function yacp_simple_content( $key ) {
	$contact = yacp_page_url( 'contact' );
	$studio  = yacp_page_url( 'studio' );
	$publish = yacp_page_url( 'publish' );
	$a       = function ( $url, $text ) {
		return '<a href="' . esc_url( $url ) . '">' . esc_html( $text ) . '</a>';
	};
	switch ( $key ) {
		case 'faq':
			return yacp_prose_to_blocks(
				array(
					array( 'p', yacp_t( 'Answers to the questions we hear most often. Can’t find what you need?', 'إجابات عن الأسئلة التي نسمعها كثيرًا. لم تجد ما تبحث عنه؟' ) . ' ' . $a( $contact, yacp_t( 'Contact us', 'تواصل معنا' ) ) . '.' ),
					array(
						'faq',
						array(
							'title' => yacp_t( 'About the academy', 'عن الأكاديمية' ),
							'items' => array(
								array( yacp_t( 'Who is Yalla Academy for?', 'لمن أكاديمية يلا؟' ), yacp_t( 'For anyone who wants to build, publish and grow their own app with Yallapp: shop owners, teachers, clinics, restaurants, schools and everyone in between. You don’t need to be technical.', 'لكل من يريد بناء تطبيقه الخاص ونشره وتنميته مع Yallapp: أصحاب المتاجر والمعلّمون والعيادات والمطاعم والمدارس وغيرهم. ولا تحتاج إلى أن تكون تقنيًا.' ) ),
								array( yacp_t( 'Are the courses free?', 'هل الدورات مجانية؟' ), yacp_t( 'Yes, the courses are free. Yallapp’s plans, Studio Market templates and store developer fees are paid to Yallapp, Google and Apple, not to us.', 'نعم، الدورات مجانية. أما باقات Yallapp وقوالب ماركت Studio ورسوم حسابات المطوّرين فتُدفع إلى Yallapp وGoogle وApple، لا إلينا.' ) ),
								array( yacp_t( 'How do I learn: online, live or in the app?', 'كيف أتعلّم: أونلاين أم مباشرة أم في التطبيق؟' ), yacp_t( 'All three. Courses run online at your own pace, live sessions are announced in the', 'الثلاثة معًا. الدورات أونلاين بالسرعة التي تناسبك، ومواعيد الجلسات المباشرة تُعلن في' ) . ' ' . $a( yacp_page_url( 'journal' ), yacp_t( 'Journal', 'المدونة' ) ) . yacp_t( ', the Yallapp Community answers questions, and you practise on your own app with Preview your app.', '، ومجتمع Yallapp يجيب عن الأسئلة، وتتدرّب على تطبيقك أنت عبر معاينة تطبيقك.' ) ),
								array( yacp_t( 'Do I need a Yallapp account?', 'هل أحتاج إلى حساب على Yallapp؟' ), yacp_t( 'To practise, yes. Your Yallapp account is active as soon as you sign up with your name, email, WhatsApp number and a password of at least 10 characters, and you can design and try your app before you choose a plan.', 'للتدرّب، نعم. يصبح حسابك في Yallapp نشطًا بمجرد التسجيل باسمك وبريدك ورقم واتساب وكلمة مرور لا تقل عن 10 أحرف، ويمكنك تصميم تطبيقك وتجربته قبل أن تختار باقة.' ) ),
								array( yacp_t( 'Is the academy in Arabic?', 'هل الأكاديمية بالعربية؟' ), yacp_t( 'The site and its pages are in English and Arabic. Yallapp itself translates your app into Arabic and Turkish, and Arabic apps turn right to left.', 'الموقع وصفحاته بالإنجليزية والعربية. وYallapp نفسه يترجم تطبيقك إلى العربية والتركية، والتطبيقات العربية تنقلب من اليمين إلى اليسار.' ) ),
							),
						),
					),
					array(
						'faq',
						array(
							'title' => yacp_t( 'Yallapp Studio and your app', 'Yallapp Studio وتطبيقك' ),
							'items' => array(
								array( yacp_t( 'App editor or Yallapp Studio: which should I pick?', 'محرر التطبيق أم Yallapp Studio: أيهما أختار؟' ), yacp_t( 'The App editor is quick and simple, with ready pages you fill in. Yallapp Studio lets you design every screen element by element and makes bigger apps too. Start from your kind of business: each demo says where it opens. See the', 'محرر التطبيق سريع وبسيط، بصفحات جاهزة تملؤها. أما Yallapp Studio فتصمّم فيه كل شاشة عنصرًا عنصرًا، ويصنع تطبيقات أكبر أيضًا. ابدأ من نوع نشاطك: كل عرض يوضّح أين يُفتح. اطّلع على' ) . ' ' . $a( $studio, yacp_t( 'Studio handbook', 'دليل Studio' ) ) . '.' ),
								array( yacp_t( 'Does each app need its own plan?', 'هل يحتاج كل تطبيق إلى باقة خاصة؟' ), yacp_t( 'Yes. Each app has its own plan and price and is renewed on its own. Regular apps are on Starter, Growth, Pro or Business; Studio projects are on Studio’s own plans. An account can hold up to 20 apps.', 'نعم. لكل تطبيق باقته وسعره ويُجدَّد وحده. التطبيقات العادية على Starter أو Growth أو Pro أو Business، ومشاريع Studio على باقات Studio الخاصة. ويمكن أن يضم الحساب الواحد حتى 20 تطبيقًا.' ) ),
								array( yacp_t( 'Can I try my app before I build it?', 'هل يمكنني تجربة تطبيقي قبل بنائه؟' ), yacp_t( 'Yes. Preview your app runs your real app in your browser, with your current setup and content, and its QR code opens it on your phone for an hour. The preview never sends sign-in codes or takes payments.', 'نعم. معاينة تطبيقك تشغّل تطبيقك الحقيقي في المتصفح بإعدادك ومحتواك الحاليين، ورمز QR يفتحه على هاتفك لمدة ساعة. ولا ترسل المعاينة رموز دخول ولا تأخذ مدفوعات.' ) ),
								array( yacp_t( 'Do new pages need a new version of my app?', 'هل تحتاج الصفحات الجديدة إلى نسخة جديدة من تطبيقي؟' ), yacp_t( 'No. Pages, look, languages and content show the next time the app opens. A new build is needed when you change the app’s name, icon, logo or colours.', 'لا. الصفحات والمظهر واللغات والمحتوى تظهر عند فتح التطبيق في المرة التالية. والإصدار الجديد يلزم حين تغيّر اسم التطبيق أو أيقونته أو شعاره أو ألوانه.' ) ),
							),
						),
					),
					array(
						'faq',
						array(
							'title' => yacp_t( 'Publishing to the stores', 'النشر على المتاجر' ),
							'items' => array(
								array( yacp_t( 'Will my app be in my own name?', 'هل سيكون تطبيقي باسمي؟' ), yacp_t( 'Yes. You open your own Google Play developer account and Apple Developer Program membership, and your app is published under your name.', 'نعم. تفتح حساب مطوّر على Google Play وعضوية في Apple Developer Program باسمك، ويُنشر تطبيقك باسمك.' ) ),
								array( yacp_t( 'Who uploads each version?', 'من يرفع كل إصدار؟' ), yacp_t( 'On every plan, Yallapp uploads each new version to Google Play and to App Review for you. On Galaxy Store, AppGallery and GetApps you send the first version yourself, then connect your account and every version goes there by itself. See the', 'في كل الباقات، يرفع Yallapp كل إصدار جديد إلى Google Play وإلى مراجعة App Store نيابةً عنك. أما على Galaxy Store وAppGallery وGetApps فترسل الإصدار الأول بنفسك، ثم تربط حسابك فيصل إليها كل إصدار تلقائيًا. اطّلع على' ) . ' ' . $a( $publish, yacp_t( 'publishing guide', 'دليل النشر' ) ) . '.' ),
								array( yacp_t( 'What if a store rejects my app?', 'ماذا لو رفض المتجر تطبيقي؟' ), yacp_t( 'The Publishing page says why in plain words and where to fix it. The usual causes are sign-in for the reviewers, missing privacy information, too little content and prices on iPhone.', 'تقول صفحة النشر السبب بكلمات بسيطة ومكان الإصلاح. أكثر الأسباب شيوعًا: دخول المراجعين، ونقص معلومات الخصوصية، وقلة المحتوى، والأسعار على iPhone.' ) ),
								array( yacp_t( 'Why does my iPhone app show no buy button for courses?', 'لماذا لا يعرض تطبيق iPhone زر شراء للدورات؟' ), yacp_t( 'Apple’s rules ask iPhone apps to sell digital content, such as courses, through the App Store’s own payment. Free courses can be joined on both phones; paid ones need in-app purchases turned on.', 'تطلب قواعد Apple أن تبيع تطبيقات iPhone المحتوى الرقمي، مثل الدورات، عبر دفع App Store نفسه. ويمكن التسجيل في الدورات المجانية على الهاتفين، أما المدفوعة فتحتاج إلى تفعيل الشراء داخل التطبيق.' ) ),
							),
						),
					),
					array(
						'faq',
						array(
							'title' => yacp_t( 'Your learner account', 'حسابك كمتعلّم' ),
							'items' => array(
								array( yacp_t( 'Where do I find my courses?', 'أين أجد دوراتي؟' ), yacp_t( 'Your courses, progress and results are in your', 'دوراتك وتقدّمك ونتائجك في' ) . ' ' . $a( yacp_page_url( 'dashboard' ), yacp_t( 'student dashboard', 'لوحة الطالب' ) ) . yacp_t( ' once you sign in.', ' بعد تسجيل الدخول.' ) ),
								array( yacp_t( 'Can I practise before a real project?', 'هل يمكنني التدرّب قبل مشروع حقيقي؟' ), yacp_t( 'Yes. Take the', 'نعم. خذ' ) . ' ' . $a( yacp_page_url( 'practice' ), yacp_t( 'practice exams', 'الامتحانات التدريبية' ) ) . yacp_t( ' and see your score as soon as you send your answers.', ' وشاهد نتيجتك بمجرد إرسال إجاباتك.' ) ),
								array( yacp_t( 'What about refunds?', 'ماذا عن الاسترداد؟' ), yacp_t( 'The courses are free. For anything bought from our store, read the', 'الدورات مجانية. ولأي شيء تشتريه من متجرنا، اقرأ' ) . ' ' . $a( yacp_page_url( 'refund' ), yacp_t( 'Refund & Cancellation Policy', 'سياسة الاسترداد والإلغاء' ) ) . '.' ),
								array( yacp_t( 'Where do I ask about my Yallapp plan or a build?', 'أين أسأل عن باقتي في Yallapp أو عن إصدار؟' ), yacp_t( 'Yallapp’s team answers those: the Support link in your Yallapp dashboard opens WhatsApp with them. For anything about our courses,', 'فريق Yallapp يجيب عنها: رابط الدعم في لوحة تحكم Yallapp يفتح واتساب معهم. ولأي شيء يخص دوراتنا،' ) . ' ' . $a( $contact, yacp_t( 'contact us', 'تواصل معنا' ) ) . '.' ),
							),
						),
					),
				)
			);
		case 'practice':
			return yacp_prose_to_blocks(
				array(
					array( 'p', yacp_t( 'Practise before you build for real. Choose a practice exam below, answer within the time limit, and see your score as soon as you send your answers.', 'تدرّب قبل أن تبني فعلًا. اختر امتحانًا تدريبيًا أدناه، وأجب في الوقت المحدد، وشاهد نتيجتك بمجرد إرسال إجاباتك.' ) ),
					array(
						'ul',
						array(
							yacp_t( '<b>Studio</b>: the editor, its elements, the settings every element has, templates and Studio Market.', '<b>Studio</b>: المحرر وعناصره، والإعدادات المشتركة بين العناصر، والقوالب وماركت Studio.' ),
							yacp_t( '<b>Publishing</b>: developer accounts, each store, builds, updates and what the reviewers check.', '<b>النشر</b>: حسابات المطوّرين وكل متجر والإصدارات والتحديثات وما يتحقق منه المراجعون.' ),
						),
					),
					array( 'shortcode', '[yac_setup_note]' . yacp_t( 'Add the practice quizzes here: a Yalla LMS quiz, or a quiz plugin’s shortcode. This note is only visible to editors.', 'أضف اختبارات التدريب هنا: اختبار من Yalla LMS، أو الكود المختصر لإضافة اختبارات. هذه الملاحظة تظهر للمحررين فقط.' ) . '[/yac_setup_note]' ),
					array( 'p', yacp_t( 'Your earlier attempts are saved under', 'محاولاتك السابقة محفوظة في' ) . ' ' . $a( yacp_page_url( 'results' ), yacp_t( 'My past results', 'نتائجي السابقة' ) ) . '.' ),
				)
			);
		case 'results':
			return yacp_prose_to_blocks(
				array(
					array( 'p', yacp_t( 'Your scores from earlier practice exams, so you can see your progress and go back to the lessons you missed.', 'نتائجك في الامتحانات التدريبية السابقة، لترى تقدّمك وتعود إلى الدروس التي فاتتك.' ) ),
					array( 'shortcode', '[yac_setup_note]' . yacp_t( 'Add the results list here: the Yalla LMS quiz results, or a quiz plugin’s results shortcode. This note is only visible to editors.', 'أضف قائمة النتائج هنا: نتائج اختبارات Yalla LMS، أو الكود المختصر لنتائج إضافة اختبارات. هذه الملاحظة تظهر للمحررين فقط.' ) . '[/yac_setup_note]' ),
					array( 'p', yacp_t( 'Ready for another try? Go back to the', 'جاهز لمحاولة أخرى؟ ارجع إلى' ) . ' ' . $a( yacp_page_url( 'practice' ), yacp_t( 'practice exams', 'الامتحانات التدريبية' ) ) . '.' ),
				)
			);
		case 'free':
			return yacp_prose_to_blocks(
				array(
					array( 'p', yacp_t( 'Short lessons anyone can open, with no account needed: a taste of how we teach, with the real Yallapp screens.', 'دروس قصيرة يفتحها أي شخص دون حساب: لتتعرّف على طريقتنا في التعليم بشاشات Yallapp الحقيقية.' ) ),
					array( 'shortcode', '[yac_setup_note]' . yacp_t( 'Add the free lessons here: Yalla LMS lessons marked as a free preview, or YouTube or Vimeo videos. This note is only visible to editors.', 'أضف الدروس المجانية هنا: دروس Yalla LMS المحددة كمعاينة مجانية، أو فيديوهات YouTube أو Vimeo. هذه الملاحظة تظهر للمحررين فقط.' ) . '[/yac_setup_note]' ),
					array( 'p', yacp_t( 'Ready for the full program? Start with the', 'جاهز للبرنامج الكامل؟ ابدأ بـ' ) . ' ' . $a( $studio, yacp_t( 'Studio handbook', 'دليل Studio' ) ) . yacp_t( ' or the', ' أو' ) . ' ' . $a( $publish, yacp_t( 'publishing guide', 'دليل النشر' ) ) . '.' ),
				)
			);
		case 'cart':
			return yacp_prose_to_blocks( array( array( 'shortcode', '[woocommerce_cart]' ) ) );
		case 'checkout':
			return yacp_prose_to_blocks( array( array( 'shortcode', '[woocommerce_checkout]' ) ) );
		case 'myaccount':
			return yacp_prose_to_blocks( array( array( 'shortcode', '[woocommerce_my_account]' ) ) );
		case 'dashboard':
			/* Made and kept by Yalla LMS: never built here. */
			return '';
	}
	return '';
}
