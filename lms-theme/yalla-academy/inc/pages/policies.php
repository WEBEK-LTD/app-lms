<?php
/**
 * Yalla Academy pages: legal pages (Privacy Policy, Refund & Cancellation Policy, Terms & Conditions,
 * Cookie Policy).
 *
 * Plain-language templates for an online academy that gives and sells courses through WooCommerce and
 * Yalla LMS. They name no country's law on purpose: each starts with a note (an HTML comment, hidden
 * from visitors) asking the site owner to review it and adapt it to the laws that apply to them.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

/**
 * The note that opens every policy (an HTML comment, shown only in the editor).
 *
 * @return array Prose node.
 */
function yacp_policy_note() {
	return array( 'html', '<!-- Template text. The site owner must review this policy, fill in the business details and adapt it to the laws that apply to the business before relying on it. -->' );
}

/**
 * "How to contact us" sentence used by every policy.
 *
 * @return string HTML.
 */
function yacp_policy_contact() {
	$c     = yacp_contact();
	$parts = array();
	if ( $c['email'] ) {
		/* Plain address (antispambot() encodes randomly, so every rebuild would change the text). */
		$parts[] = yacp_t( 'email', 'راسلنا على' ) . ' <a href="mailto:' . esc_attr( $c['email'] ) . '">' . esc_html( $c['email'] ) . '</a>';
	}
	if ( $c['phone'] ) {
		$same = preg_replace( '/[^0-9]/', '', (string) $c['phone'] ) === preg_replace( '/[^0-9]/', '', (string) $c['whatsapp'] );
		/* dir="ltr": keeps the number in order inside right-to-left text. */
		$parts[] = ( $same ? yacp_t( 'call or WhatsApp us on', 'اتصل بنا أو راسلنا على واتساب على' ) : yacp_t( 'call us on', 'اتصل بنا على' ) ) . ' <a href="tel:' . esc_attr( preg_replace( '/[^0-9+]/', '', (string) $c['phone'] ) ) . '" dir="ltr">' . esc_html( $c['phone'] ) . '</a>';
	} elseif ( $c['whatsapp'] ) {
		$parts[] = yacp_t( 'message us on WhatsApp on', 'راسلنا على واتساب على' ) . ' <a href="https://wa.me/' . esc_attr( preg_replace( '/[^0-9]/', '', (string) $c['whatsapp'] ) ) . '" dir="ltr">' . esc_html( $c['whatsapp'] ) . '</a>';
	}
	$parts[] = yacp_t( 'use the details on our', 'استخدم بيانات التواصل في' ) . ' <a href="' . esc_url( yacp_page_url( 'contact' ) ) . '">' . esc_html( yacp_t( 'Contact page', 'صفحة التواصل' ) ) . '</a>';
	$last    = array_pop( $parts );
	$or      = yacp_t( ' or ', ' أو ' );
	return yacp_t( 'Please ', 'من فضلك ' ) . ( $parts ? implode( yacp_t( ', ', '، ' ), $parts ) . $or : '' ) . $last . yacp_t( '.', '.' );
}

/**
 * Who "we" are.
 *
 * @return string
 */
function yacp_policy_entity() {
	$c    = yacp_contact();
	$name = yacp_t( 'Yalla Academy', 'أكاديمية يلا' );
	return $c['company'] ? $name . ' (' . esc_html( $c['company'] ) . ')' : $name;
}

/**
 * Policy content as a prose document.
 *
 * @param string $key privacy|refund|terms|cookies.
 * @return array
 */
function yacp_policy_doc( $key ) {
	$note    = yacp_policy_note();
	$updated = array( 'updated', '<strong>' . esc_html( yacp_t( 'Last updated:', 'آخر تحديث:' ) ) . '</strong> ' . esc_html( date_i18n( yacp_t( 'j F Y', 'j/n/Y' ) ) ) );
	$entity  = yacp_policy_entity();
	$contact = yacp_policy_contact();
	$link    = function ( $page, $en, $ar ) {
		return '<a href="' . esc_url( yacp_page_url( $page ) ) . '">' . esc_html( yacp_t( $en, $ar ) ) . '</a>';
	};
	$privacy = $link( 'privacy', 'Privacy Policy', 'سياسة الخصوصية' );
	$refund  = $link( 'refund', 'Refund & Cancellation Policy', 'سياسة الاسترداد والإلغاء' );
	$terms   = $link( 'terms', 'Terms & Conditions', 'الشروط والأحكام' );
	$cookies = $link( 'cookies', 'Cookie Policy', 'سياسة ملفات تعريف الارتباط' );

	switch ( $key ) {
		case 'privacy':
			return array(
				$note,
				$updated,
				array( 'p', yacp_t( 'This Privacy Policy explains how ', 'توضّح سياسة الخصوصية هذه كيف تجمع ' ) . $entity . yacp_t( ' (“the academy”, “we”, “us”) collects, uses, stores and shares your personal information when you visit this website, create a learner account, join a course or a live session, buy from our store or contact us.', ' («الأكاديمية» أو «نحن») معلوماتك الشخصية وتستخدمها وتخزّنها وتشاركها حين تزور هذا الموقع، أو تنشئ حسابًا كمتعلّم، أو تنضم إلى دورة أو جلسة مباشرة، أو تشتري من متجرنا، أو تتواصل معنا.' ) ),

				array( 'h2', yacp_t( 'The information we collect', 'المعلومات التي نجمعها' ) ),
				array( 'p', yacp_t( 'We only collect what we need to run our courses and this website. Depending on how you use them, this may include:', 'لا نجمع إلا ما نحتاج إليه لإدارة دوراتنا وهذا الموقع. وحسب طريقة استخدامك لهما، قد يشمل ذلك:' ) ),
				array(
					'ul',
					array(
						yacp_t( '<strong>Account details</strong>: your name, email address, phone or WhatsApp number if you give it, and your password (stored in hashed form, never readable by us).', '<strong>بيانات الحساب</strong>: اسمك وبريدك الإلكتروني ورقم هاتفك أو واتساب إن أعطيتنا إياه، وكلمة مرورك (تُخزَّن مشفّرة بطريقة لا يمكننا قراءتها).' ),
						yacp_t( '<strong>Learning information</strong>: the courses you join, your progress, quiz and practice exam answers and results, and certificates if a course gives one.', '<strong>معلومات التعلّم</strong>: الدورات التي تنضم إليها، وتقدّمك، وإجاباتك ونتائجك في الاختبارات والامتحانات التدريبية، والشهادات إن كانت الدورة تمنحها.' ),
						yacp_t( '<strong>Order details</strong>: for anything you buy from our store, the items, amounts, billing details and order status. Card details are handled by the payment provider, not by us (see “Payments”).', '<strong>بيانات الطلبات</strong>: لكل ما تشتريه من متجرنا، المنتجات والمبالغ وبيانات الفوترة وحالة الطلب. أما بيانات البطاقة فيتعامل معها مزوّد الدفع لا نحن (انظر «المدفوعات»).' ),
						yacp_t( '<strong>Live sessions</strong>: your name as shown in the session, and your questions or messages if you send them.', '<strong>الجلسات المباشرة</strong>: اسمك كما يظهر في الجلسة، وأسئلتك أو رسائلك إن أرسلتها.' ),
						yacp_t( '<strong>Communications</strong>: messages you send us by email, WhatsApp, a contact form or social media, and our replies.', '<strong>المراسلات</strong>: الرسائل التي ترسلها إلينا عبر البريد أو واتساب أو نموذج التواصل أو وسائل التواصل الاجتماعي، وردودنا عليها.' ),
						yacp_t( '<strong>Technical information</strong>: IP address, browser and device type, pages visited, sign-in attempts and cookies (see our ', '<strong>المعلومات التقنية</strong>: عنوان IP ونوع المتصفح والجهاز والصفحات التي زرتها ومحاولات تسجيل الدخول وملفات تعريف الارتباط (انظر ' ) . $cookies . ').',
					),
				),
				array( 'p', yacp_t( 'We don’t ask for sensitive information, and we ask you not to send it to us.', 'لا نطلب معلومات حساسة، ونرجو ألا ترسلها إلينا.' ) ),

				array( 'h2', yacp_t( 'How we collect it', 'كيف نجمعها' ) ),
				array( 'p', yacp_t( 'We collect personal information directly from you, when you register, join a course, take a quiz, buy something, fill in a form or contact us. We also receive confirmations from our service providers (for example, a payment confirmation) and collect technical information automatically when you use the website.', 'نجمع المعلومات الشخصية منك مباشرةً، حين تسجّل أو تنضم إلى دورة أو تجيب عن اختبار أو تشتري شيئًا أو تملأ نموذجًا أو تتواصل معنا. ونتلقى أيضًا تأكيدات من مزوّدي خدماتنا (مثل تأكيد الدفع)، ونجمع المعلومات التقنية تلقائيًا حين تستخدم الموقع.' ) ),

				array( 'h2', yacp_t( 'Why we use it', 'لماذا نستخدمها' ) ),
				array(
					'ul',
					array(
						yacp_t( 'To create and secure your account and let you sign in.', 'لإنشاء حسابك وتأمينه وتمكينك من تسجيل الدخول.' ),
						yacp_t( 'To give you access to courses, lessons, quizzes, practice exams, live sessions and your results.', 'لنمنحك الوصول إلى الدورات والدروس والاختبارات والامتحانات التدريبية والجلسات المباشرة ونتائجك.' ),
						yacp_t( 'To process orders and payments, and to send receipts and refunds.', 'لمعالجة الطلبات والمدفوعات، وإرسال الإيصالات والمبالغ المستردة.' ),
						yacp_t( 'To answer your questions and tell you about changes to a course or a session you joined.', 'للرد على أسئلتك وإبلاغك بأي تغيير في دورة أو جلسة انضممت إليها.' ),
						yacp_t( 'To send you news about new courses and sessions, if you agreed to receive it.', 'لإرسال أخبار الدورات والجلسات الجديدة إليك، إن وافقت على استلامها.' ),
						yacp_t( 'To keep the website safe, prevent fraud and misuse, and meet our legal obligations.', 'للحفاظ على أمان الموقع، ومنع الاحتيال وإساءة الاستخدام، والوفاء بالتزاماتنا القانونية.' ),
						yacp_t( 'To understand how the website is used and improve our courses.', 'لفهم طريقة استخدام الموقع وتحسين دوراتنا.' ),
					),
				),

				array( 'h2', yacp_t( 'Payments', 'المدفوعات' ) ),
				array( 'p', yacp_t( 'Our courses are free. When you buy something from our store, you pay through the payment methods shown at checkout. Card or bank details are entered on, and processed by, the payment provider; we never see or store your full card number or security code. We receive a confirmation and limited details such as your name, the amount and a transaction reference. The payment provider handles your information under its own privacy policy.', 'دوراتنا مجانية. وحين تشتري شيئًا من متجرنا، تدفع عبر وسائل الدفع الظاهرة عند إتمام الطلب. وتُدخل بيانات البطاقة أو الحساب البنكي لدى مزوّد الدفع وهو من يعالجها، فلا نرى رقم بطاقتك كاملًا ولا رمز الأمان ولا نخزّنهما. ونتلقى تأكيدًا وبيانات محدودة مثل اسمك والمبلغ ومرجع العملية. ويتعامل مزوّد الدفع مع معلوماتك وفق سياسة الخصوصية الخاصة به.' ) ),

				array( 'h2', yacp_t( 'Who we share it with', 'مع من نشاركها' ) ),
				array( 'p', yacp_t( 'We don’t sell your personal information. We share it only as needed with:', 'لا نبيع معلوماتك الشخصية. ولا نشاركها إلا عند الحاجة مع:' ) ),
				array(
					'ul',
					array(
						yacp_t( 'our teachers and the people who help run the academy;', 'معلّمينا ومن يساعدون في إدارة الأكاديمية؛' ),
						yacp_t( 'service providers who help us run the website and the courses, such as hosting, payment processing, email, video for live sessions and analytics;', 'مزوّدي الخدمات الذين يساعدوننا في تشغيل الموقع والدورات، مثل الاستضافة ومعالجة المدفوعات والبريد الإلكتروني والفيديو للجلسات المباشرة والإحصاءات؛' ),
						yacp_t( 'professional advisers, such as accountants and lawyers;', 'المستشارين المهنيين، مثل المحاسبين والمحامين؛' ),
						yacp_t( 'authorities, when the law requires it.', 'الجهات الرسمية، حين يتطلب القانون ذلك.' ),
					),
				),
				array( 'p', yacp_t( 'Our service providers may only use your information to provide their services to us. Some of them may store or process it in other countries; when they do, we take reasonable steps to make sure it stays protected.', 'لا يجوز لمزوّدي خدماتنا استخدام معلوماتك إلا لتقديم خدماتهم لنا. وقد يخزّنها بعضهم أو يعالجها في بلدان أخرى، وحينها نتخذ خطوات معقولة لضمان بقائها محمية.' ) ),

				array( 'h2', yacp_t( 'Yallapp and other services', 'Yallapp والخدمات الأخرى' ) ),
				array( 'p', yacp_t( 'Our courses teach Yallapp, which is a separate service. When you open a Yallapp account, use the Yallapp Community or publish on Google Play, the App Store or another store, your information is handled by that service under its own privacy policy, not this one.', 'تعلّم دوراتنا Yallapp، وهو خدمة مستقلة. وحين تفتح حسابًا على Yallapp أو تستخدم مجتمع Yallapp أو تنشر على Google Play أو App Store أو متجر آخر، تتعامل تلك الخدمة مع معلوماتك وفق سياسة الخصوصية الخاصة بها، لا وفق هذه السياسة.' ) ),

				array( 'h2', yacp_t( 'Cookies', 'ملفات تعريف الارتباط' ) ),
				array( 'p', yacp_t( 'The website uses cookies to keep you signed in, remember your cart and your choices and, if enabled, measure how the site is used. Our ', 'يستخدم الموقع ملفات تعريف الارتباط لإبقائك مسجّلًا، وتذكّر سلتك واختياراتك، وقياس طريقة استخدام الموقع إن كان ذلك مفعّلًا. وتوضّح ' ) . $cookies . yacp_t( ' has the details.', ' التفاصيل.' ) ),

				array( 'h2', yacp_t( 'News and marketing', 'الأخبار والتسويق' ) ),
				array( 'p', yacp_t( 'We send news about courses and sessions only if you agreed to receive it. Every message includes a way to stop, and you can ask us to stop at any time. We will still send messages about courses or orders you have.', 'لا نرسل أخبار الدورات والجلسات إلا إن وافقت على استلامها. وكل رسالة فيها طريقة لإيقافها، ويمكنك أن تطلب منا التوقف في أي وقت. وسنواصل إرسال الرسائل الخاصة بالدورات أو الطلبات التي لديك.' ) ),

				array( 'h2', yacp_t( 'How we protect and keep it', 'كيف نحميها ونحتفظ بها' ) ),
				array( 'p', yacp_t( 'We take reasonable steps to protect personal information from misuse, loss and unauthorised access, including encrypted connections, hashed passwords and limits on who can see it. No system is completely secure, so please keep your sign-in details private and tell us at once if you think your account has been misused.', 'نتخذ خطوات معقولة لحماية المعلومات الشخصية من إساءة الاستخدام والضياع والوصول غير المصرّح به، منها الاتصالات المشفّرة وكلمات المرور المشفّرة وتقييد من يمكنه الاطلاع عليها. ولا يوجد نظام آمن تمامًا، لذا احتفظ ببيانات دخولك لنفسك وأخبرنا فورًا إن ظننت أن حسابك أُسيء استخدامه.' ) ),
				array( 'p', yacp_t( 'We keep personal information only for as long as we need it for the purposes above, or as long as the law requires (for example, records of orders). After that, we delete it or make it anonymous.', 'نحتفظ بالمعلومات الشخصية فقط طالما احتجنا إليها للأغراض المذكورة أعلاه، أو طالما يشترط القانون ذلك (مثل سجلات الطلبات). وبعدها نحذفها أو نجعلها مجهولة الهوية.' ) ),

				array( 'h2', yacp_t( 'Your choices and rights', 'اختياراتك وحقوقك' ) ),
				array( 'p', yacp_t( 'You can ask to see the personal information we hold about you, to correct it, or to delete it, and you can update most account details yourself. Depending on where you live, the law may give you further rights, such as objecting to some uses or receiving a copy of your information. We may need to confirm your identity first, and we will answer within a reasonable time.', 'يمكنك أن تطلب الاطلاع على المعلومات الشخصية التي نحتفظ بها عنك، أو تصحيحها، أو حذفها، ويمكنك تحديث معظم بيانات حسابك بنفسك. وحسب مكان إقامتك، قد يمنحك القانون حقوقًا أخرى، مثل الاعتراض على بعض الاستخدامات أو الحصول على نسخة من معلوماتك. وقد نحتاج إلى التحقق من هويتك أولًا، وسنرد خلال مدة معقولة.' ) ),

				array( 'h2', yacp_t( 'Young learners', 'المتعلّمون الصغار' ) ),
				array( 'p', yacp_t( 'If you are under the age at which you can agree to this policy where you live, please ask a parent or guardian to read it with you and to agree on your behalf.', 'إن كنت دون السن التي تسمح لك بالموافقة على هذه السياسة في بلدك، فاطلب من أحد والديك أو وليّ أمرك أن يقرأها معك وأن يوافق نيابةً عنك.' ) ),

				array( 'h2', yacp_t( 'Concerns', 'الشكاوى' ) ),
				array( 'p', yacp_t( 'If you have a concern about how we handled your personal information, please contact us first so we can put it right. If you are not satisfied with our answer, you may be able to contact the data protection authority where you live.', 'إن كان لديك قلق بشأن طريقة تعاملنا مع معلوماتك الشخصية، فتواصل معنا أولًا لنصحّح الأمر. وإن لم تكن راضيًا عن ردنا، فقد يمكنك التواصل مع جهة حماية البيانات في بلدك.' ) ),

				array( 'h2', yacp_t( 'Changes to this policy', 'التغييرات على هذه السياسة' ) ),
				array( 'p', yacp_t( 'We may update this policy from time to time. The current version is always on this page, with the date it was last updated.', 'قد نحدّث هذه السياسة من وقت لآخر. والنسخة الحالية موجودة دائمًا في هذه الصفحة، مع تاريخ آخر تحديث.' ) ),

				array( 'h2', yacp_t( 'Contact us', 'تواصل معنا' ) ),
				array( 'p', yacp_t( 'For questions about privacy, or to make a request: ', 'لأي سؤال عن الخصوصية أو لتقديم طلب: ' ) . $contact ),
			);

		case 'refund':
			return array(
				$note,
				$updated,
				array( 'p', yacp_t( 'This policy explains how cancellations and refunds work at ', 'توضّح هذه السياسة كيف يتم الإلغاء والاسترداد في ' ) . $entity . yacp_t( '. It forms part of our ', '. وهي جزء من ' ) . $terms . yacp_t( '.', '.' ) ),

				array( 'h2', yacp_t( 'Free courses', 'الدورات المجانية' ) ),
				array( 'p', yacp_t( 'Our courses are free. You can join and leave a free course at any time; as nothing was paid, there is nothing to refund.', 'دوراتنا مجانية. يمكنك الانضمام إلى الدورة المجانية وتركها في أي وقت، وبما أنك لم تدفع شيئًا فلا يوجد ما يُسترد.' ) ),

				array( 'h2', yacp_t( 'Paid items', 'المشتريات المدفوعة' ) ),
				array( 'p', yacp_t( 'If we offer paid items, such as a paid course, a seat in a paid live session, downloadable materials or products from our store, the price is shown before you pay and these terms apply:', 'إن قدّمنا مشتريات مدفوعة، مثل دورة مدفوعة أو مقعد في جلسة مباشرة مدفوعة أو مواد قابلة للتنزيل أو منتجات من متجرنا، فإن السعر يظهر قبل الدفع وتنطبق عليها هذه الشروط:' ) ),
				array( 'h3', yacp_t( 'Paid courses and digital materials', 'الدورات المدفوعة والمواد الرقمية' ) ),
				array(
					'ul',
					array(
						yacp_t( 'Ask for a refund within <strong>14 days</strong> of your purchase, as long as you have completed no more than a small part of the course and have not downloaded its materials: <strong>full refund</strong>.', 'اطلب الاسترداد خلال <strong>14 يومًا</strong> من الشراء، ما دمت لم تُكمل إلا جزءًا صغيرًا من الدورة ولم تنزّل موادها: <strong>استرداد كامل</strong>.' ),
						yacp_t( 'After that, or once a large part has been completed or the materials downloaded, digital content can’t usually be refunded.', 'بعد ذلك، أو بعد إكمال جزء كبير منها أو تنزيل المواد، لا يمكن عادةً استرداد ثمن المحتوى الرقمي.' ),
					),
				),
				array( 'h3', yacp_t( 'Paid live sessions', 'الجلسات المباشرة المدفوعة' ) ),
				array(
					'ul',
					array(
						yacp_t( 'Cancel at least <strong>48 hours</strong> before the session starts: <strong>full refund</strong>, or a seat in another session if you prefer.', 'ألغِ قبل بدء الجلسة بـ<strong>48 ساعة</strong> على الأقل: <strong>استرداد كامل</strong>، أو مقعد في جلسة أخرى إن فضّلت.' ),
						yacp_t( 'Later than that, or if you don’t attend: no refund, but we will share the recording if the session was recorded.', 'بعد ذلك، أو إن لم تحضر: لا استرداد، لكننا سنشاركك التسجيل إن كانت الجلسة مسجّلة.' ),
					),
				),
				array( 'h3', yacp_t( 'Products from our store', 'منتجات متجرنا' ) ),
				array( 'p', yacp_t( 'Physical products can be returned unused, in their original condition, within <strong>14 days</strong> of delivery. Contact us first and we will tell you how to send them back. A faulty or wrong item is replaced or refunded in full, including the cost of sending it back.', 'يمكن إرجاع المنتجات المادية غير المستخدمة وبحالتها الأصلية خلال <strong>14 يومًا</strong> من الاستلام. تواصل معنا أولًا وسنخبرك بطريقة إعادتها. والمنتج المعيب أو الخاطئ يُستبدل أو يُسترد ثمنه كاملًا، شاملًا تكلفة إعادته.' ) ),

				array( 'h2', yacp_t( 'If we cancel or change something', 'إن ألغينا شيئًا أو غيّرناه' ) ),
				array( 'p', yacp_t( 'We may need to cancel or move a paid course or session. If we do, you can choose a full refund or the new date.', 'قد نضطر إلى إلغاء دورة أو جلسة مدفوعة أو تغيير موعدها. وحينها يمكنك اختيار الاسترداد الكامل أو الموعد الجديد.' ) ),

				array( 'h2', yacp_t( 'Discounts and offers', 'الخصومات والعروض' ) ),
				array( 'p', yacp_t( 'Items bought with a special offer may have their own terms, which are shown with the offer before you pay.', 'قد يكون للمشتريات بعرض خاص شروطها الخاصة، وتظهر مع العرض قبل الدفع.' ) ),

				array( 'h2', yacp_t( 'Yallapp, Google and Apple', 'Yallapp وGoogle وApple' ) ),
				array( 'p', yacp_t( 'Yallapp plans, Studio Market templates, and Google Play and Apple developer fees are not paid to us. Their refunds follow the policies of Yallapp, Google and Apple.', 'باقات Yallapp وقوالب ماركت Studio ورسوم حسابات المطوّرين لدى Google Play وApple لا تُدفع إلينا. واستردادها يخضع لسياسات Yallapp وGoogle وApple.' ) ),

				array( 'h2', yacp_t( 'How to ask for a refund', 'كيف تطلب الاسترداد' ) ),
				array( 'p', yacp_t( 'Write to us with your name, your order number and what you would like to cancel. The date we receive your request is the date we use. ', 'راسلنا باسمك ورقم طلبك وما تريد إلغاءه. والتاريخ الذي نستلم فيه طلبك هو التاريخ الذي نعتمده. ' ) . $contact ),
				array( 'p', yacp_t( 'Approved refunds are paid to the original payment method. How long they take to reach you depends on your bank or payment provider.', 'تُدفع المبالغ المستردة المعتمدة إلى وسيلة الدفع الأصلية. ويعتمد وقت وصولها إليك على بنكك أو مزوّد الدفع.' ) ),

				array( 'h2', yacp_t( 'Your rights', 'حقوقك' ) ),
				array( 'p', yacp_t( 'Nothing in this policy limits any right you have under the consumer laws that apply to you.', 'لا يحدّ شيء في هذه السياسة من أي حق تمنحك إياه قوانين حماية المستهلك التي تنطبق عليك.' ) ),
			);

		case 'terms':
			return array(
				$note,
				$updated,
				array( 'p', yacp_t( 'These Terms & Conditions apply when you use this website, create a learner account, join a course or a live session, or buy from the store of ', 'تنطبق هذه الشروط والأحكام حين تستخدم هذا الموقع، أو تنشئ حسابًا كمتعلّم، أو تنضم إلى دورة أو جلسة مباشرة، أو تشتري من متجر ' ) . $entity . yacp_t( ' (“the academy”, “we”, “us”). By using the website you agree to them, to our ', ' («الأكاديمية» أو «نحن»). وباستخدامك الموقع فإنك توافق عليها، وعلى ' ) . $refund . yacp_t( ' and to our ', ' و' ) . $privacy . yacp_t( '.', '.' ) ),

				array( 'h2', yacp_t( 'Your account', 'حسابك' ) ),
				array(
					'ul',
					array(
						yacp_t( 'Give us accurate details when you register, and keep them up to date.', 'أعطِنا بيانات صحيحة عند التسجيل، وحافظ على تحديثها.' ),
						yacp_t( 'Your account is personal. Don’t share your sign-in details or your access to courses with anyone else.', 'حسابك شخصي. لا تشارك بيانات دخولك أو وصولك إلى الدورات مع أي شخص آخر.' ),
						yacp_t( 'You are responsible for what happens under your account. Tell us at once if you think someone else is using it.', 'أنت مسؤول عما يحدث في حسابك. أخبرنا فورًا إن ظننت أن شخصًا آخر يستخدمه.' ),
					),
				),

				array( 'h2', yacp_t( 'Courses and live sessions', 'الدورات والجلسات المباشرة' ) ),
				array( 'p', yacp_t( 'Our courses are free unless a price is clearly shown. Courses are made of lessons, quizzes and practice exams you take online; live sessions are announced with their date and time. We may update a course or a session to keep it accurate, for example when a screen in Yallapp changes. If a change takes away something important from a paid item you bought, we will offer you a fair alternative or a refund for the affected part.', 'دوراتنا مجانية ما لم يظهر سعر بوضوح. وتتكوّن الدورات من دروس واختبارات وامتحانات تدريبية تأخذها أونلاين، وتُعلن الجلسات المباشرة بتاريخها ووقتها. وقد نحدّث دورة أو جلسة لتبقى دقيقة، مثلًا حين تتغيّر شاشة في Yallapp. وإن أزال التغيير شيئًا مهمًا من منتج مدفوع اشتريته، فسنعرض عليك بديلًا عادلًا أو استرداد الجزء المتأثر.' ) ),

				array( 'h2', yacp_t( 'Yallapp is a separate service', 'Yallapp خدمة مستقلة' ) ),
				array( 'p', yacp_t( 'The academy teaches how to use Yallapp. Yallapp accounts, plans, builds and support, Studio Market, and the Google Play, App Store and other store accounts are provided by those companies under their own terms. We don’t control them and we are not responsible for their decisions, prices or availability.', 'تعلّم الأكاديمية طريقة استخدام Yallapp. أما حسابات Yallapp وباقاته وإصداراته ودعمه، وماركت Studio، وحسابات Google Play وApp Store وغيرها من المتاجر، فتقدّمها تلك الشركات وفق شروطها الخاصة. ولا نتحكم فيها ولسنا مسؤولين عن قراراتها أو أسعارها أو توفرها.' ) ),

				array( 'h2', yacp_t( 'No guaranteed results', 'لا نتائج مضمونة' ) ),
				array( 'p', yacp_t( 'Our courses are made to help you build and publish your app, but we can’t guarantee a particular result. In particular, Google, Apple and the other stores decide whether to accept an app, and their rules can change.', 'صُمّمت دوراتنا لتساعدك على بناء تطبيقك ونشره، لكننا لا نستطيع ضمان نتيجة بعينها. وعلى وجه الخصوص، Google وApple والمتاجر الأخرى هي التي تقرّر قبول التطبيق، وقد تتغيّر قواعدها.' ) ),

				array( 'h2', yacp_t( 'Prices and payment', 'الأسعار والدفع' ) ),
				array(
					'ul',
					array(
						yacp_t( 'Prices of paid items are shown in the store’s currency before you pay, with any taxes that apply.', 'تظهر أسعار المشتريات المدفوعة بعملة المتجر قبل الدفع، مع أي ضرائب تنطبق عليها.' ),
						yacp_t( 'You pay through the payment methods shown at checkout. Your bank may charge its own fees.', 'تدفع عبر وسائل الدفع الظاهرة عند إتمام الطلب. وقد يفرض بنكك رسومه الخاصة.' ),
						yacp_t( 'An order is confirmed once payment is received and we have sent you a confirmation.', 'يُؤكَّد الطلب بمجرد استلام الدفع وإرسالنا تأكيدًا إليك.' ),
						yacp_t( 'Prices may change, but a change never affects an order already paid.', 'قد تتغيّر الأسعار، لكن التغيير لا يؤثر أبدًا في طلب مدفوع بالفعل.' ),
					),
				),

				array( 'h2', yacp_t( 'Cancellations and refunds', 'الإلغاء والاسترداد' ) ),
				array( 'p', yacp_t( 'Cancellations and refunds are covered by our ', 'يخضع الإلغاء والاسترداد لـ' ) . $refund . yacp_t( ', which forms part of these terms.', '، وهي جزء من هذه الشروط.' ) ),

				array( 'h2', yacp_t( 'Course materials', 'مواد الدورات' ) ),
				array( 'p', yacp_t( 'Lessons, videos, notes, quizzes and other course materials belong to the academy or to those who licensed them to us. When you join a course, you may use its materials for your own learning. You may not copy, sell, share, publish or reuse them to teach others without our written permission. Screens and names of Yallapp, Google, Apple and other companies belong to their owners.', 'الدروس والفيديوهات والملاحظات والاختبارات وغيرها من مواد الدورات ملك للأكاديمية أو لمن رخّصها لنا. وحين تنضم إلى دورة يمكنك استخدام موادها لتعلّمك الشخصي. ولا يجوز لك نسخها أو بيعها أو مشاركتها أو نشرها أو إعادة استخدامها لتعليم الآخرين دون إذن كتابي منا. أما شاشات Yallapp وGoogle وApple وغيرها من الشركات وأسماؤها فملك لأصحابها.' ) ),

				array( 'h2', yacp_t( 'Live sessions and recordings', 'الجلسات المباشرة والتسجيلات' ) ),
				array( 'p', yacp_t( 'We may record a live session to share it with learners, and we will say so at the start. Please don’t record or share sessions yourself. Join with a respectful name, keep questions on topic and follow the host’s instructions.', 'قد نسجّل الجلسة المباشرة لنشاركها مع المتعلّمين، وسنُعلن ذلك في بدايتها. ونرجو ألا تسجّل الجلسات أو تشاركها بنفسك. انضم باسم لائق، واجعل أسئلتك في صلب الموضوع، واتبع تعليمات مقدّم الجلسة.' ) ),

				array( 'h2', yacp_t( 'Conduct', 'السلوك' ) ),
				array( 'p', yacp_t( 'Be respectful to other learners, teachers and staff, on the website, in live sessions and in any group we run. Don’t post anything unlawful, abusive or misleading, or anyone else’s personal information. We may remove content and suspend accounts that break these rules.', 'كن محترمًا مع المتعلّمين الآخرين والمعلّمين والفريق، على الموقع وفي الجلسات المباشرة وفي أي مجموعة نديرها. ولا تنشر أي شيء مخالف للقانون أو مسيء أو مضلّل، ولا معلومات شخصية لغيرك. وقد نحذف المحتوى ونوقف الحسابات التي تخالف هذه القواعد.' ) ),

				array( 'h2', yacp_t( 'Links and other services', 'الروابط والخدمات الأخرى' ) ),
				array( 'p', yacp_t( 'The website links to other services, such as Yallapp, the Yallapp Community, video platforms and the app stores. Their own terms apply when you use them, and we are not responsible for their content or availability.', 'يحتوي الموقع على روابط لخدمات أخرى، مثل Yallapp ومجتمع Yallapp ومنصات الفيديو ومتاجر التطبيقات. وتنطبق شروطها الخاصة حين تستخدمها، ولسنا مسؤولين عن محتواها أو توفرها.' ) ),

				array( 'h2', yacp_t( 'Availability', 'توفر الموقع' ) ),
				array( 'p', yacp_t( 'We work to keep the website and the courses available, but they may sometimes be unavailable, for example during maintenance. We may change or stop a free course at any time.', 'نعمل على إبقاء الموقع والدورات متاحة، لكنها قد تتوقف أحيانًا، مثلًا أثناء الصيانة. وقد نغيّر دورة مجانية أو نوقفها في أي وقت.' ) ),

				array( 'h2', yacp_t( 'Liability', 'المسؤولية' ) ),
				array( 'p', yacp_t( 'To the extent the law allows, the academy is not liable for indirect or consequential loss, or for loss of income, profit or data, and our total liability for a paid item is limited to the amount you paid for it. Nothing in these terms limits any right or remedy that the law does not allow us to limit.', 'في الحدود التي يسمح بها القانون، لا تتحمل الأكاديمية مسؤولية الخسائر غير المباشرة أو التبعية، ولا خسارة الدخل أو الربح أو البيانات، وتقتصر مسؤوليتنا الكاملة عن أي منتج مدفوع على المبلغ الذي دفعته فيه. ولا يحدّ شيء في هذه الشروط من أي حق أو تعويض لا يسمح لنا القانون بتقييده.' ) ),

				array( 'h2', yacp_t( 'Ending your account', 'إنهاء حسابك' ) ),
				array( 'p', yacp_t( 'You can ask us to close your account at any time. We may suspend or close an account that breaks these terms; if we close it without a good reason, we will refund any paid item you can no longer use.', 'يمكنك أن تطلب منا إغلاق حسابك في أي وقت. وقد نوقف أو نغلق حسابًا يخالف هذه الشروط، وإن أغلقناه دون سبب وجيه فسنردّ إليك ثمن أي منتج مدفوع لم تعد تستطيع استخدامه.' ) ),

				array( 'h2', yacp_t( 'Changes to these terms', 'التغييرات على هذه الشروط' ) ),
				array( 'p', yacp_t( 'We may update these terms from time to time. The version on this page when you buy something applies to that purchase.', 'قد نحدّث هذه الشروط من وقت لآخر. والنسخة الموجودة في هذه الصفحة وقت الشراء هي التي تنطبق على عملية الشراء تلك.' ) ),

				array( 'h2', yacp_t( 'Governing law', 'القانون الحاكم' ) ),
				array( 'p', yacp_t( 'These terms are governed by the laws of the place where the academy is established, without taking away any protection the law of your own country gives you.', 'تخضع هذه الشروط لقوانين المكان الذي تأسست فيه الأكاديمية، دون المساس بأي حماية يمنحك إياها قانون بلدك.' ) ),

				array( 'h2', yacp_t( 'Contact us', 'تواصل معنا' ) ),
				array( 'p', $contact ),
			);

		case 'cookies':
			return array(
				$note,
				$updated,
				array( 'p', yacp_t( 'This Cookie Policy explains how ', 'توضّح سياسة ملفات تعريف الارتباط هذه كيف تستخدم ' ) . $entity . yacp_t( ' uses cookies and similar technologies on this website. Please read it together with our ', ' ملفات تعريف الارتباط والتقنيات المشابهة في هذا الموقع. ونرجو أن تقرأها مع ' ) . $privacy . yacp_t( '.', '.' ) ),

				array( 'h2', yacp_t( 'What cookies are', 'ما هي ملفات تعريف الارتباط' ) ),
				array( 'p', yacp_t( 'Cookies are small text files a website stores in your browser. They let the site remember things, such as that you are signed in or what is in your cart, between pages and visits. Similar technologies, such as local storage, work in a similar way.', 'ملفات تعريف الارتباط ملفات نصية صغيرة يحفظها الموقع في متصفحك. وتتيح للموقع تذكّر أشياء، مثل أنك مسجّل الدخول أو ما في سلتك، بين الصفحات والزيارات. وتعمل التقنيات المشابهة، مثل التخزين المحلي، بطريقة مشابهة.' ) ),

				array( 'h2', yacp_t( 'How we use cookies', 'كيف نستخدمها' ) ),
				array( 'h3', yacp_t( 'Essential cookies', 'ملفات أساسية' ) ),
				array( 'p', yacp_t( 'These are needed for the website to work. They keep you signed in to your account and your student dashboard, protect forms and sign-in from misuse, keep your course progress while you learn, and remember your cart through checkout. Examples include the WordPress sign-in cookies (<code>wordpress_logged_in_*</code>, <code>wordpress_sec_*</code>), the WooCommerce cart and session cookies (<code>woocommerce_cart_hash</code>, <code>woocommerce_items_in_cart</code>, <code>wp_woocommerce_session_*</code>) and the cookie that checks your browser accepts cookies (<code>wordpress_test_cookie</code>).', 'هذه الملفات ضرورية لعمل الموقع. فهي تبقيك مسجّلًا في حسابك ولوحة الطالب، وتحمي النماذج وتسجيل الدخول من إساءة الاستخدام، وتحفظ تقدّمك في الدورة أثناء التعلّم، وتتذكّر سلتك حتى إتمام الطلب. ومن أمثلتها ملفات تسجيل الدخول في WordPress ‏(<code>wordpress_logged_in_*</code>، <code>wordpress_sec_*</code>)، وملفات السلة والجلسة في WooCommerce ‏(<code>woocommerce_cart_hash</code>، <code>woocommerce_items_in_cart</code>، <code>wp_woocommerce_session_*</code>)، والملف الذي يتحقق من قبول متصفحك لملفات تعريف الارتباط (<code>wordpress_test_cookie</code>).' ) ),
				array( 'h3', yacp_t( 'Preference cookies', 'ملفات التفضيلات' ) ),
				array( 'p', yacp_t( 'These remember settings that make the site easier to use, such as your language or display choices.', 'تتذكّر هذه الملفات الإعدادات التي تسهّل استخدام الموقع، مثل لغتك أو اختيارات العرض.' ) ),
				array( 'h3', yacp_t( 'Analytics cookies', 'ملفات الإحصاءات' ) ),
				array( 'p', yacp_t( 'If analytics is enabled, cookies help us understand how visitors use the website, for example which lessons are popular, so we can improve it. This information is counted in aggregate.', 'إن كانت الإحصاءات مفعّلة، فإن هذه الملفات تساعدنا على فهم طريقة استخدام الزوار للموقع، مثل الدروس الأكثر رواجًا، لنحسّنه. وتُحتسب هذه المعلومات بشكل إجمالي.' ) ),
				array( 'h3', yacp_t( 'Other services', 'الخدمات الأخرى' ) ),
				array( 'p', yacp_t( 'Some pages include content from other services, such as videos, live session tools or social media. These services may set their own cookies when you view that content, under their own policies. Payments made at checkout may also use the payment provider’s cookies.', 'تتضمن بعض الصفحات محتوى من خدمات أخرى، مثل الفيديوهات وأدوات الجلسات المباشرة ووسائل التواصل الاجتماعي. وقد تضع هذه الخدمات ملفاتها الخاصة حين تشاهد ذلك المحتوى، وفق سياساتها. وقد يستخدم الدفع عند إتمام الطلب ملفات مزوّد الدفع أيضًا.' ) ),

				array( 'h2', yacp_t( 'Managing cookies', 'التحكم في ملفات تعريف الارتباط' ) ),
				array( 'p', yacp_t( 'You can block or delete cookies in your browser’s settings, and most browsers let you block only third-party cookies. If you block essential cookies, parts of the website, such as signing in, your courses and checkout, won’t work. Your browser’s help pages explain how.', 'يمكنك حظر ملفات تعريف الارتباط أو حذفها من إعدادات متصفحك، وتتيح معظم المتصفحات حظر ملفات الطرف الثالث فقط. وإن حظرت الملفات الأساسية فلن تعمل أجزاء من الموقع، مثل تسجيل الدخول ودوراتك وإتمام الطلب. وتشرح صفحات المساعدة في متصفحك طريقة ذلك.' ) ),

				array( 'h2', yacp_t( 'Changes to this policy', 'التغييرات على هذه السياسة' ) ),
				array( 'p', yacp_t( 'We may update this policy when we change the cookies we use. The date at the top shows when it was last updated.', 'قد نحدّث هذه السياسة حين نغيّر ملفات تعريف الارتباط التي نستخدمها. ويوضّح التاريخ في الأعلى متى حُدّثت آخر مرة.' ) ),

				array( 'h2', yacp_t( 'Contact us', 'تواصل معنا' ) ),
				array( 'p', yacp_t( 'Questions about cookies? ', 'لديك سؤال عن ملفات تعريف الارتباط؟ ' ) . $contact ),
			);
	}
	return array();
}

/**
 * Short intro shown in the page hero (post excerpt).
 *
 * @param string $key Policy key.
 * @return string
 */
function yacp_policy_excerpt( $key ) {
	$map = array(
		'privacy' => yacp_t( 'How we collect, use and protect your personal information.', 'كيف نجمع معلوماتك الشخصية ونستخدمها ونحميها.' ),
		'refund'  => yacp_t( 'How cancellations and refunds work for courses, live sessions and store items.', 'كيف يتم الإلغاء والاسترداد للدورات والجلسات المباشرة ومنتجات المتجر.' ),
		'terms'   => yacp_t( 'The terms that apply when you use this website and join our courses.', 'الشروط التي تنطبق حين تستخدم هذا الموقع وتنضم إلى دوراتنا.' ),
		'cookies' => yacp_t( 'The cookies this website uses and how you can control them.', 'ملفات تعريف الارتباط التي يستخدمها هذا الموقع وكيف تتحكّم فيها.' ),
	);
	return $map[ $key ] ?? '';
}
