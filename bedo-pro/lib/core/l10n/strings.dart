import 'package:flutter/widgets.dart';

/// The app's words in English and Arabic. The academy's own lines come from
/// its WDA website.
class S {
  const S._(this.ar);
  final bool ar;

  static S of(BuildContext context) => S._(Localizations.localeOf(context).languageCode == 'ar');

  String _(String en, String arabic) => ar ? arabic : en;

  // Brand
  String get appName => _('Bedo Pro', 'بيدو برو');
  String get academy => _('Australian Dental Academy', 'الأكاديمية الأسترالية لطب الأسنان');
  String get academyLine => _('Postgraduate dental education, online and in person.', 'تعليم عالٍ في طب الأسنان، عبر الإنترنت وحضوريًا.');
  String get visionA => _('Our vision,', 'رؤيتنا،');
  String get visionB => _('your future.', 'مستقبلك.');

  // Welcome and sign-in
  String get heroA => _('Advance your clinical career with', 'طوّر مسيرتك السريرية');
  String get heroB => _('confidence.', 'بثقة.');
  String get heroLine => _(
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
  String get english => 'English';
  String get arabic => 'العربية';
}

extension StringsOf on BuildContext {
  S get s => S.of(this);
}
