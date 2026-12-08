import 'package:flutter/widgets.dart';

/// The app's words in English and Arabic. The academy's own lines come from
/// its WDA website.
class S {
  const S._(this.ar);
  final bool ar;

  static S of(BuildContext context) => S._(Localizations.localeOf(context).languageCode == 'ar');

  /// The words in one language ('en' or 'ar'), outside a screen.
  factory S.language(String code) => S._(code == 'ar');

  String _(String en, String arabic) => ar ? arabic : en;

  /// Texts the academy changed in Studio (Look.textKeys): key → language → text.
  static Map<String, Map<String, String>> overrides = const {};

  String _o(String key, String en, String arabic) {
    final changed = overrides[key]?[ar ? 'ar' : 'en']?.trim();
    return changed == null || changed.isEmpty ? _(en, arabic) : changed;
  }

  // Brand
  String get appName => _('Bedo Pro', 'بيدو برو');
  String get academy => _('Australian Dental Academy', 'الأكاديمية الأسترالية لطب الأسنان');
  String get academyLine => _('Postgraduate dental education, online and in person.', 'تعليم عالٍ في طب الأسنان، عبر الإنترنت وحضوريًا.');
  String get visionA => _o('visionA', 'Our vision,', 'رؤيتنا،');
  String get visionB => _o('visionB', 'your future.', 'مستقبلك.');

  // Welcome and sign-in
  String get heroA => _o('heroA', 'Advance your clinical career with', 'طوّر مسيرتك السريرية');
  String get heroB => _o('heroB', 'confidence.', 'بثقة.');
  String get heroLine => _o(
    'heroLine',
    'Preparation for the ADC Part 1 and Part 2 exams — live online classes and hands-on onsite courses in Melbourne and Parramatta, taught by dentists registered in Australia.',
    'التحضير لاختباري ADC الجزء الأول والثاني: حصص مباشرة عبر الإنترنت ودورات عملية حضورية في ملبورن وباراماتا، يقدّمها أطباء أسنان مسجّلون في أستراليا.',
  );
  String get enrolling => _('Part 2 courses now enrolling', 'دورات الجزء الثاني متاحة للتسجيل الآن');
  String get signIn => _('Sign in', 'تسجيل الدخول');
  String get signInTitle => _('Sign in.', 'تسجيل الدخول.');
  String get signInLine => _('Use your Australian Dental Academy student account.', 'استخدم حساب الطالب في الأكاديمية الأسترالية لطب الأسنان.');
  String get emailLabel => _('Email or username', 'البريد الإلكتروني أو اسم المستخدم');
  String get passwordLabel => _('Password', 'كلمة المرور');
  String get show => _('Show', 'إظهار');
  String get hide => _('Hide', 'إخفاء');
  String get continueBtn => _('Continue', 'متابعة');
  String get explore => _('Explore the program', 'استكشف البرنامج');
  String get browseFirst => _('Look around first', 'تصفّح أولًا');
  String get badCredentials => _('That email and password don’t match an academy account.', 'البريد الإلكتروني وكلمة المرور لا يطابقان حسابًا في الأكاديمية.');
  String get offline => _('You’re offline. Check your connection and try again.', 'لا يوجد اتصال. تحقّق من الاتصال وحاول مرة أخرى.');
  String get somethingWrong => _('Something went wrong on our side. Try again in a moment.', 'حدث خطأ من جهتنا. حاول مرة أخرى بعد قليل.');
  String get fillBoth => _('Enter your email and password.', 'أدخل بريدك الإلكتروني وكلمة المرور.');
  String get newHere => _('New to the academy? Your account is the one you use on the website.', 'جديد في الأكاديمية؟ حسابك هو نفسه الذي تستخدمه على الموقع.');

  // Tabs
  String get tabHome => _('Home', 'الرئيسية');
  String get tabCourses => _('Courses', 'الدورات');
  String get tabLearning => _('Learning', 'تعلّمي');
  String get tabExams => _('Exams', 'الاختبارات');
  String get tabAccount => _('Account', 'حسابي');

  // Home
  String goodMorning(String name) => _('Good morning, $name', 'صباح الخير، $name');
  String goodAfternoon(String name) => _('Good afternoon, $name', 'مساء الخير، $name');
  String goodEvening(String name) => _('Good evening, $name', 'مساء الخير، $name');
  String get welcome => _('Welcome', 'أهلًا بك');
  String get keepGoing => _('Pick up where you left off.', 'تابع من حيث توقفت.');
  String get resume => _('Resume', 'متابعة');
  String nextUp(String t) => _('Next · $t', 'التالي · $t');
  String lessonsOf(int done, int total) => _('$done of $total done', '$done من $total مكتمل');
  String get theProgram => _('The program', 'البرنامج');
  String get oneProgram => _('One program.\nTwo parts.', 'برنامج واحد.\nجزآن.');
  String get part1 => _('Part 1', 'الجزء الأول');
  String get part2 => _('Part 2', 'الجزء الثاني');
  String get part1Kind => _('Written exam', 'الاختبار الكتابي');
  String get part2Kind => _('Practical exam', 'الاختبار العملي');
  String get part1Title => _('ADC Part 1 preparation', 'التحضير للجزء الأول من ADC');
  String get part2Title => _('ADC Part 2 preparation', 'التحضير للجزء الثاني من ADC');
  String get part1Line => _('The ADC written exam, topic by topic.', 'اختبار ADC الكتابي، موضوعًا بموضوع.');
  String get part2Line => _('Technical + OSCE · onsite & online.', 'تقني + OSCE · حضوريًا وعبر الإنترنت.');
  String get examTools => _('Exam centre', 'مركز الاختبارات');
  String get examToolsLine => _('Practise for the real day.', 'تدرّب ليوم الاختبار الحقيقي.');
  String get startWith => _('Courses', 'الدورات');
  String get startWithLine => _('Start with a single course.', 'ابدأ بدورة واحدة.');
  String get seeAll => _('See all', 'عرض الكل');
  String get whyKicker => _('Why the academy', 'لماذا الأكاديمية');
  String get whyLine => _('Learned the way it’s practised.', 'تُتعلَّم كما تُمارَس.');
  String get champions => _('Our champions', 'أبطالنا');
  String get championsLine => _('Real candidates.\nReal results.', 'مرشحون حقيقيون.\nنتائج حقيقية.');
  String get recommend => _('recommend us', 'يوصون بنا');
  String get reviewsOnFacebook => _('reviews on Facebook', 'مراجعة على فيسبوك');
  String get liveKicker => _('Live sessions', 'الجلسات المباشرة');
  String get liveLine => _('Live sessions with your lecturers.', 'جلسات مباشرة مع محاضريك.');
  String get liveTonight => _('Tonight · 7:00 pm', 'الليلة · 7:00 مساءً');
  String get liveTitle => _('Communication OSCE roleplays', 'لعب أدوار OSCE التواصل');
  String get join => _('Join', 'انضم');
  String streak(int d) => _('$d-day streak', 'استمرار $d أيام');

  // Why
  String get why1 => _('Hands-on clinical workshops', 'ورش سريرية عملية');
  String get why1Line => _('Every part ends in supervised sessions on models and patients.', 'ينتهي كل جزء بجلسات تحت الإشراف على النماذج والمرضى.');
  String get why2 => _('Small cohorts', 'مجموعات صغيرة');
  String get why2Line => _('Limited seats so every participant gets direct feedback.', 'مقاعد محدودة ليحصل كل مشارك على ملاحظات مباشرة.');
  String get why3 => _('Certificate per part', 'شهادة لكل جزء');
  String get why3Line => _('A separate certificate on completing Part 1 and Part 2.', 'شهادة مستقلة عند إتمام الجزء الأول والثاني.');
  String get why4 => _('Two campuses', 'حرمان');
  String get why4Line => _(
    'Melbourne Docklands — minutes from the ADC exam centre — and Parramatta, Sydney.',
    'ملبورن دوكلاندز، على بعد دقائق من مركز اختبار ADC، وباراماتا في سيدني.',
  );

  // Courses
  String get coursesTitle => _('Courses', 'الدورات');
  String get coursesLine => _('ADC Part 1 and Part 2, onsite and online.', 'الجزء الأول والثاني من ADC، حضوريًا وعبر الإنترنت.');
  String get all => _('All', 'الكل');
  String get search => _('Search courses', 'ابحث في الدورات');
  String get noResults => _('No course matches that.', 'لا توجد دورة مطابقة.');
  String get noResultsLine => _('Try another word, or look through Part 1 and Part 2.', 'جرّب كلمة أخرى، أو تصفّح الجزء الأول والثاني.');
  String get clear => _('Clear search', 'مسح البحث');
  String lessons(int n) => _('$n lessons', '$n دروس');
  String get enrolled => _('Enrolled', 'مسجّل');
  String get newBadge => _('New', 'جديد');
  String get popularBadge => _('Most chosen', 'الأكثر اختيارًا');

  // Course
  String get aboutCourse => _('About this course', 'عن هذه الدورة');
  String get youLearn => _('What you’ll practise', 'ما ستتدرّب عليه');
  String get whoFor => _('Who it’s for', 'لمن هذه الدورة');
  String get curriculum => _('Curriculum', 'المنهج');
  String topics(int n) => _('$n topics', '$n مواضيع');
  String minutes(int n) =>
      n >= 60 ? _('${n ~/ 60} h${n % 60 == 0 ? '' : ' ${n % 60} min'}', '${n ~/ 60} س${n % 60 == 0 ? '' : ' ${n % 60} د'}') : _('$n min', '$n د');
  String get preview => _('Preview', 'معاينة');
  String get startLearning => _('Start learning', 'ابدأ التعلّم');
  String get continueLearning => _('Continue learning', 'تابع التعلّم');
  String get joinFree => _('Join for free', 'انضم مجانًا');
  String get forStudents => _('Open to enrolled students', 'متاحة للطلاب المسجّلين');
  String get forStudentsLine =>
      _('Your lessons appear here once the academy adds you to this course.', 'تظهر دروسك هنا بعد أن تضيفك الأكاديمية إلى هذه الدورة.');
  String get certificate => _('Certificate', 'شهادة');
  String get rating => _('Rating', 'التقييم');
  String get ratings => _('Ratings', 'التقييمات');
  String get level => _('Level', 'المستوى');
  String get length => _('Length', 'المدة');
  String get kindQuiz => _('Mock', 'اختبار');
  String get kindLive => _('Live', 'مباشر');
  String get kindTask => _('Task', 'مهمة');

  // Lesson
  String get markDone => _('Mark as done', 'تحديد كمكتمل');
  String get done => _('Done', 'مكتمل');
  String get previous => _('Previous', 'السابق');
  String get next => _('Next', 'التالي');
  String get notesTitle => _('In this lesson', 'في هذا الدرس');
  String get playLesson => _('Play lesson', 'تشغيل الدرس');

  // My learning
  String get learningTitle => _('My learning', 'تعلّمي');
  String get inProgress => _('In progress', 'قيد التعلّم');
  String get completed => _('Completed', 'مكتملة');
  String get nothingYet => _('No courses here yet', 'لا توجد دورات هنا بعد');
  String get nothingYetLine =>
      _('Courses you’re enrolled in appear here, with where you stopped.', 'تظهر هنا الدورات المسجّل فيها، مع المكان الذي توقفت عنده.');
  String get nothingDone => _('Nothing finished yet', 'لم تكتمل أي دورة بعد');
  String get nothingDoneLine => _('Finished courses and their certificates appear here.', 'تظهر هنا الدورات المكتملة وشهاداتها.');
  String get signInToSee => _('Sign in to see your courses', 'سجّل الدخول لترى دوراتك');
  String get signInToSeeLine =>
      _('Your lessons, progress and certificates follow your academy account.', 'دروسك وتقدّمك وشهاداتك مرتبطة بحسابك في الأكاديمية.');
  String percentDone(int p) => _('$p% done', '$p٪ مكتمل');

  // Exams
  String get examsTitle => _('Exam centre', 'مركز الاختبارات');
  String get examsLine =>
      _('Mock exams, your results, free lectures and ID verification.', 'الاختبارات التجريبية ونتائجك والمحاضرات المجانية والتحقق من الهوية.');
  String get mockExam => _('Mock exam', 'الاختبار التجريبي');
  String get mockLine => _('Timed mock exams with instant results.', 'اختبارات تجريبية موقوتة بنتائج فورية.');
  String get mockBody => _(
    'Practise under exam conditions, answer within the time limit and review your results straight away.',
    'تدرّب في ظروف الاختبار، وأجب ضمن الوقت المحدد، وراجع نتائجك فورًا.',
  );
  String get startMock => _('Start a mock exam', 'ابدأ اختبارًا تجريبيًا');
  String get pastResults => _('My past results', 'نتائجي السابقة');
  String get pastResultsLine => _('Your previous attempts, saved.', 'محاولاتك السابقة، محفوظة.');
  String get freeLectures => _('Free lectures', 'محاضرات مجانية');
  String get freeLecturesLine =>
      _('Free recorded lectures from our tutors — a taste of how we teach.', 'محاضرات مسجّلة مجانية من مدرّسينا، لتتعرّف على طريقتنا في التدريس.');
  String get verification => _('ID verification', 'التحقق من الهوية');
  String get verificationLine => _('On the verification portal.', 'عبر بوابة التحقق.');
  String get timed => _('Timed', 'موقوت');
  String get webOnPhone => _('This page opens inside the app on your phone.', 'تُفتح هذه الصفحة داخل التطبيق على هاتفك.');
  String get webSignedIn => _('You stay signed in to the academy.', 'تبقى مسجّلًا في الأكاديمية.');
  String get reload => _('Reload', 'إعادة التحميل');
  String get close => _('Close', 'إغلاق');
  String get pageNotLoaded => _('The page didn’t load', 'لم تُحمَّل الصفحة');

  // Account
  String get accountTitle => _('Account', 'حسابي');
  String get guest => _('Guest', 'زائر');
  String get guestLine => _('Sign in to keep your progress and certificates.', 'سجّل الدخول لتحفظ تقدّمك وشهاداتك.');
  String get certificates => _('Certificates', 'الشهادات');
  String get notifications => _('Notifications', 'الإشعارات');
  String get settings => _('Settings', 'الإعدادات');
  String get language => _('Language', 'اللغة');
  String get appearance => _('Appearance', 'المظهر');
  String get light => _('Light', 'فاتح');
  String get dark => _('Dark', 'داكن');
  String get system => _('Auto', 'تلقائي');
  String get signOut => _('Sign out', 'تسجيل الخروج');
  String get privacy => _('Privacy policy', 'سياسة الخصوصية');
  String get terms => _('Terms', 'الشروط');
  String get help => _('Help & FAQ', 'المساعدة والأسئلة الشائعة');
  String get learningGroup => _('Learning', 'التعلّم');
  String get appGroup => _('App', 'التطبيق');
  String get academyGroup => _('The academy', 'الأكاديمية');
  String get remindMe => _('Study reminders', 'تذكيرات الدراسة');
  String get remindMeLine => _('A nudge on days you haven’t studied.', 'تنبيه في الأيام التي لم تدرس فيها.');
  String get liveAlerts => _('Live session alerts', 'تنبيهات الجلسات المباشرة');
  String get liveAlertsLine => _('Before a live session starts.', 'قبل بدء الجلسة المباشرة.');
  String get version => _('Version', 'الإصدار');
  String get allCaughtUp => _('You’re all caught up', 'لا جديد الآن');
  String get allCaughtUpLine => _('New lessons, live sessions and academy news appear here.', 'تظهر هنا الدروس الجديدة والجلسات المباشرة وأخبار الأكاديمية.');
  String get unread => _('New', 'جديد');
  String get earlier => _('Earlier', 'سابقًا');
  String get tryAgain => _('Try again', 'حاول مرة أخرى');

  // Surfaces
  String get cancel => _('Cancel', 'إلغاء');
  String get notNow => _('Not now', 'ليس الآن');
  String get permTitle => _('Know when it starts', 'اعرف متى تبدأ');
  String get permLine => _('Bedo Pro tells you only what matters to your preparation.', 'يخبرك بيدو برو فقط بما يهم استعدادك.');
  String get permLessons => _('When a new lesson is ready in your course.', 'عندما يصبح درس جديد جاهزًا في دورتك.');
  String get permAllow => _('Allow notifications', 'السماح بالإشعارات');
  String get saved => _('Saved', 'تم الحفظ');
  String get lessonDone => _('Lesson marked as done', 'تم تحديد الدرس كمكتمل');
  String get signedOutToast => _('You’re signed out', 'تم تسجيل خروجك');
  String get deviceRemoved => _('That device is signed out', 'تم تسجيل خروج ذلك الجهاز');
  String get passwordChanged => _('Password changed', 'تم تغيير كلمة المرور');
  String get signOutAsk => _('Sign out of Bedo Pro?', 'تسجيل الخروج من بيدو برو؟');
  String get signOutAskLine =>
      _('Your progress stays with your academy account. Sign in again any time.', 'يبقى تقدّمك مع حسابك في الأكاديمية. سجّل الدخول مجددًا في أي وقت.');

  // Landing
  String get chapter1 => _('The program', 'البرنامج');
  String get chapter2 => _('How you learn', 'كيف تتعلّم');
  String get chapter3 => _('Why Bedo Pro', 'لماذا بيدو برو');
  String get storyLearn => _(
    'Live online classes, recorded lectures and supervised practice on manikins — in Melbourne, Parramatta and online.',
    'حصص مباشرة عبر الإنترنت ومحاضرات مسجّلة وتدريب تحت الإشراف على النماذج، في ملبورن وباراماتا وعبر الإنترنت.',
  );
  String get storyWhy1 => _('Your courses, lessons and progress in one place.', 'دوراتك ودروسك وتقدّمك في مكان واحد.');
  String get storyWhy2 => _('Mock exams and your past results, a tap away.', 'الاختبارات التجريبية ونتائجك السابقة على بعد لمسة.');
  String get storyWhy3 => _('Live sessions with your lecturers, on time.', 'جلسات مباشرة مع محاضريك في موعدها.');
  String get createAccount => _('Create account', 'إنشاء حساب');
  String get guestGo => _('Continue as guest', 'المتابعة كزائر');

  // Account creation, codes, passwords
  String get createTitle => _('Create your account.', 'أنشئ حسابك.');
  String get createLine => _('We’ll send a 6-digit code to your email to confirm it’s yours.', 'سنرسل رمزًا من 6 أرقام إلى بريدك للتأكد من أنه لك.');
  String get emailOnly => _('Email', 'البريد الإلكتروني');
  String get sendCode => _('Send code', 'إرسال الرمز');
  String get codeTitle => _('Check your email.', 'تحقّق من بريدك.');
  String codeLine(String email) => _('Enter the 6-digit code we sent to $email.', 'أدخل الرمز المكوّن من 6 أرقام الذي أرسلناه إلى $email.');
  String get codeWrong => _('That code isn’t right. Check the latest email and try again.', 'الرمز غير صحيح. تحقّق من آخر رسالة وحاول مرة أخرى.');
  String resendIn(int s) => _('Send a new code in 0:${s.toString().padLeft(2, '0')}', 'إرسال رمز جديد بعد 0:${s.toString().padLeft(2, '0')}');
  String get resend => _('Send a new code', 'إرسال رمز جديد');
  String get codeHint => _('Codes work once and expire after 5 minutes.', 'الرموز تعمل مرة واحدة وتنتهي بعد 5 دقائق.');
  String get finishTitle => _('Almost there.', 'اقتربت.');
  String get finishLine => _('Your name as it should appear on your certificates, and a password.', 'اسمك كما يجب أن يظهر على شهاداتك، وكلمة مرور.');
  String get fullName => _('Full name', 'الاسم الكامل');
  String get newPassword => _('New password', 'كلمة المرور الجديدة');
  String get currentPassword => _('Current password', 'كلمة المرور الحالية');
  String get passwordRule => _('At least 8 characters.', '8 أحرف على الأقل.');
  String get termsNote =>
      _('By creating an account you agree to the academy’s terms and privacy policy.', 'بإنشاء حساب فإنك توافق على شروط الأكاديمية وسياسة الخصوصية.');
  String get forgot => _('Forgot password?', 'نسيت كلمة المرور؟');
  String get forgotTitle => _('Set a new password.', 'عيّن كلمة مرور جديدة.');
  String get forgotLine =>
      _('Enter your account’s email. We’ll send a code, then you choose a new password.', 'أدخل بريد حسابك. سنرسل رمزًا ثم تختار كلمة مرور جديدة.');
  String get savePassword => _('Save password', 'حفظ كلمة المرور');
  String get tooShort => _('Use at least 8 characters.', 'استخدم 8 أحرف على الأقل.');
  String get expiredTitle => _('You’ve been signed out.', 'تم تسجيل خروجك.');
  String get expiredLine => _(
    'For your security, sessions end when your password changes or after a long time away. Sign in again to carry on where you stopped.',
    'لأمانك، تنتهي الجلسات عند تغيير كلمة المرور أو بعد غياب طويل. سجّل الدخول مجددًا لتتابع من حيث توقفت.',
  );

  // Search
  String get searchTitle => _('Search', 'البحث');
  String get recent => _('Recent', 'الأخيرة');
  String get suggested => _('Try', 'جرّب');
  String results(int n) => _('$n results', '$n نتائج');

  // Account pages
  String get editProfile => _('Edit profile', 'تعديل الملف الشخصي');
  String get save => _('Save', 'حفظ');
  String get changePassword => _('Change password', 'تغيير كلمة المرور');
  String get changePasswordLine => _('Your other devices are signed out after the change.', 'يتم تسجيل خروج أجهزتك الأخرى بعد التغيير.');
  String get devices => _('Devices', 'الأجهزة');
  String get devicesLine => _('Where your academy account is signed in.', 'الأماكن التي سُجّل فيها دخول حسابك في الأكاديمية.');
  String get thisDevice => _('This device', 'هذا الجهاز');
  String lastSeen(String when) => _('Last active $when', 'آخر نشاط $when');
  String get signOutDevice => _('Sign out', 'تسجيل الخروج');
  String get privacyTitle => _('Privacy & data', 'الخصوصية والبيانات');
  String get privacyLine => _('What the app keeps, and how to remove it.', 'ما يحفظه التطبيق، وكيف تحذفه.');
  String get privacyKeep => _(
    'Bedo Pro keeps only what your academy account already has: your name, email, courses and progress. Your password is never stored on this phone.',
    'يحفظ بيدو برو فقط ما يملكه حسابك في الأكاديمية: اسمك وبريدك ودوراتك وتقدّمك. ولا تُحفظ كلمة مرورك على هذا الهاتف أبدًا.',
  );
  String get deleteAccount => _('Delete account', 'حذف الحساب');
  String get deleteLine => _(
    'Removes your academy account, your progress and your certificates. This can’t be undone.',
    'يحذف حسابك في الأكاديمية وتقدّمك وشهاداتك. لا يمكن التراجع عن ذلك.',
  );
  String get deleteAsk => _('Delete your account?', 'حذف حسابك؟');
  String get deleteForever => _('Delete forever', 'حذف نهائي');
  String get helpTitle => _('Help & contact', 'المساعدة والتواصل');
  String get helpLine => _('Questions, answered — and where to find us.', 'أسئلة وإجابات، وأين تجدنا.');
  String get campuses => _('Campuses', 'الفروع');
  String get melbourne => _('Melbourne · Docklands', 'ملبورن · دوكلاندز');
  String get melbourneLine => _(
    'Opposite The District Docklands, about 5 minutes from the ADC examination centre.',
    'مقابل The District Docklands، على بعد 5 دقائق تقريبًا من مركز اختبار ADC.',
  );
  String get parramatta => _('Sydney · Parramatta', 'سيدني · باراماتا');
  String get parramattaLine =>
      _('Westmead Dental Academy, about 5 minutes from Parramatta Station.', 'أكاديمية ويستميد لطب الأسنان، على بعد 5 دقائق تقريبًا من محطة باراماتا.');
  String get writeToUs => _('Write to the academy', 'راسل الأكاديمية');
  String get contactPage => _('Contact page', 'صفحة التواصل');
  String get cookies => _('Cookie policy', 'سياسة ملفات تعريف الارتباط');
  String get faqTitle => _('FAQ', 'الأسئلة الشائعة');
  String get deleteWeb => _('Delete on the website', 'الحذف عبر الموقع');
  String get deleteWebLine =>
      _('The academy’s account deletion page, if you prefer to ask on the web.', 'صفحة حذف الحساب في الأكاديمية، إن فضّلت الطلب عبر الموقع.');
  String get legal => _('Legal', 'القانونية');
  String get about => _('About Bedo Pro', 'عن بيدو برو');
  String get aboutLine => _(
    'The Australian Dental Academy’s app: its ADC Part 1 and Part 2 courses, exams and live sessions.',
    'تطبيق الأكاديمية الأسترالية لطب الأسنان: دوراتها واختباراتها وجلساتها المباشرة للجزأين الأول والثاني من ADC.',
  );
  String get myProgress => _('My progress', 'تقدّمي');
  String coursesCount(int n) => _('$n courses', '$n دورات');
  String get certificatesLine => _('Awarded on completing each part.', 'تُمنح عند إتمام كل جزء.');
  String issuedOn(String d) => _('Issued $d', 'صدرت في $d');
  String get viewCertificate => _('View', 'عرض');
  String get noCertificates => _('No certificates yet', 'لا توجد شهادات بعد');
  String get noCertificatesLine => _('Finish a course and its certificate appears here.', 'أكمل دورة وستظهر شهادتها هنا.');
  String get devicesEmpty => _('Only this device', 'هذا الجهاز فقط');
  String get faq1 => _('Who are these courses for?', 'لمن هذه الدورات؟');
  String get faq1a => _(
    'Overseas-qualified dentists preparing for the Australian Dental Council (ADC) exams: the written exam (Part 1) and the Practical Examination (Part 2).',
    'لأطباء الأسنان المؤهلين من خارج أستراليا الذين يستعدون لاختبارات مجلس طب الأسنان الأسترالي: الاختبار الكتابي (الجزء الأول) والاختبار العملي (الجزء الثاني).',
  );
  String get faq2 => _('Can I study online?', 'هل يمكنني الدراسة عبر الإنترنت؟');
  String get faq2a => _(
    'Yes. The communication OSCE course and the online technical course run live on Zoom over 2–3 months.',
    'نعم. تُقدَّم دورة OSCE التواصل والدورة التقنية عبر الإنترنت مباشرة على Zoom خلال شهرين إلى ثلاثة.',
  );
  String get faq3 => _('Where are the onsite courses held?', 'أين تُقام الدورات الحضورية؟');
  String get faq3a => _(
    'In Melbourne (Docklands, about five minutes from the ADC examination centre) and in Parramatta, Sydney (near Westmead).',
    'في ملبورن (دوكلاندز، على بعد خمس دقائق تقريبًا من مركز اختبار ADC) وفي باراماتا بسيدني (قرب ويستميد).',
  );
  String get tryAgainLater => _('Pull down or tap below to try again.', 'اسحب للأسفل أو اضغط بالأسفل للمحاولة مجددًا.');
  String get offlineTitle => _('No internet connection', 'لا يوجد اتصال بالإنترنت');
  String get english => 'English';
  String get arabic => 'العربية';
}

extension StringsOf on BuildContext {
  S get s => S.of(this);
}
