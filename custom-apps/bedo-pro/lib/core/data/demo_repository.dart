import 'dart:async';

import 'models.dart';
import 'repository.dart';

/// The academy as the app shows it without a server: the Australian Dental
/// Academy's own courses and words (its WDA website), on its own photos.
/// Used by screenshots, the tests, and `--dart-define=BEDO_DEMO=true`.
enum DemoMode { normal, loading, offline, empty }

class DemoRepository implements Repository {
  DemoRepository({this.signedIn = true, bool Function()? arabic, this.latency = Duration.zero, this.mode = DemoMode.normal})
    : _arabic = arabic ?? (() => false);

  /// For the screenshots of each state: everything loading, the phone offline, or nothing yet.
  final DemoMode mode;

  bool signedIn;
  final bool Function() _arabic;
  bool get arabic => _arabic();
  final Duration latency;
  final Set<int> _done = {};

  Future<T> _later<T>(T Function() v) async {
    if (mode == DemoMode.loading) return Completer<T>().future;
    if (latency > Duration.zero) await Future<void>.delayed(latency);
    if (mode == DemoMode.offline) throw const ApiProblem('offline');
    return v();
  }

  bool get _empty => mode == DemoMode.empty;

  String _t(String en, String ar) => arabic ? ar : en;

  static const _academy = 'Australian Dental Academy';

  List<Course> get _courses => [
    Course(
      id: 101,
      title: _t('Three-week technical course', 'الدورة التقنية لثلاثة أسابيع'),
      tagline: _t('Onsite · Melbourne & Parramatta', 'حضوري · ملبورن وباراماتا'),
      photo: const Photo('asset:assets/photos/lab.jpg'),
      teacher: _academy,
      lessonCount: 18,
      rating: 4.9,
      ratingCount: 126,
      enrolled: true,
      pathway: Pathway.part2,
      badge: 'bestseller',
      level: _t('ADC Part 2', 'الجزء الثاني من ADC'),
      hasCertificate: true,
      descriptionHtml: _t(
        '<p>An intensive program built for the technical day of the ADC Practical Examination. Each day runs 9:30 am – 5:30 pm with a one-hour break.</p><p>Weeks 1–2 run six days a week with demos and practice. Week 3 is five practice days and a technical mock in exam-like conditions.</p>',
        '<p>برنامج مكثّف مصمَّم لليوم التقني في اختبار ADC العملي. يمتد كل يوم من 9:30 صباحًا حتى 5:30 مساءً مع استراحة لمدة ساعة.</p><p>يمتد الأسبوعان الأول والثاني ستة أيام في الأسبوع مع عروض توضيحية وتدريب. والأسبوع الثالث خمسة أيام تدريب واختبار تقني تجريبي في ظروف مشابهة للاختبار.</p>',
      ),
      learn: arabic
          ? const ['ترميم الحشوات المركّبة من الصنف الرابع والثاني', 'تحضير فتحة الوصول اللبي', 'تحضير تاج خزفي معدني', 'صناعة التاج المؤقت']
          : const [
              'Class IV and Class II composite restorations',
              'Endodontic access cavity preparation',
              'Metal-ceramic (PFM) crown preparation',
              'Provisional crown fabrication',
            ],
      audience: arabic
          ? const ['أطباء الأسنان المؤهلون من خارج أستراليا الذين اجتازوا الاختبار الكتابي.']
          : const ['Overseas-qualified dentists who have passed the written exam.'],
    ),
    Course(
      id: 102,
      title: _t('Skilled OSCE course', 'دورة OSCE المهارات'),
      tagline: _t('Onsite · 1.5 days', 'حضوري · يوم ونصف'),
      photo: const Photo('asset:assets/photos/osce.jpg'),
      teacher: _academy,
      lessonCount: 9,
      rating: 4.9,
      ratingCount: 88,
      pathway: Pathway.part2,
      durationMinutes: 12 * 60,
      level: _t('ADC Part 2', 'الجزء الثاني من ADC'),
      hasCertificate: true,
      descriptionHtml: _t(
        '<p>Complete coverage of all skilled OSCE tasks, with pre-recorded sessions and a full PDF guide.</p>',
        '<p>تغطية كاملة لكل مهام OSCE المهارات، مع جلسات مسجّلة مسبقًا ودليل PDF كامل.</p>',
      ),
      learn: arabic
          ? const ['أخذ الأشعة على نموذج الأشعة', 'الحاجز المطاطي: الوضع واختيار المشبك', 'الإنعاش القلبي الرئوي', 'تقنيات التخدير الموضعي']
          : const [
              'X-ray taking on an X-ray manikin',
              'Rubber dam: placement and clamp selection',
              'CPR on a resuscitation manikin',
              'Local anaesthesia techniques',
            ],
    ),
    Course(
      id: 103,
      title: _t('Communication OSCE course', 'دورة OSCE التواصل'),
      tagline: _t('Online · live on Zoom', 'عبر الإنترنت · مباشر على Zoom'),
      photo: const Photo('asset:assets/photos/class.jpg'),
      teacher: _academy,
      lessonCount: 16,
      rating: 4.8,
      ratingCount: 64,
      enrolled: true,
      pathway: Pathway.part2,
      badge: 'new',
      level: _t('ADC Part 2', 'الجزء الثاني من ADC'),
      descriptionHtml: _t(
        '<p>2–3 months of live Zoom classes, detailed PDF guides for every case and 1-on-1 roleplays answering ADC-style cases, with tutor support until you pass.</p>',
        '<p>شهران إلى ثلاثة أشهر من الحصص المباشرة على Zoom، وأدلة PDF مفصّلة لكل حالة، ولعب أدوار فردي على حالات بأسلوب ADC، مع دعم المدرّسين حتى تنجح.</p>',
      ),
    ),
    Course(
      id: 104,
      title: _t('Online technical course', 'الدورة التقنية عبر الإنترنت'),
      tagline: _t('Online · live demos', 'عبر الإنترنت · عروض مباشرة'),
      photo: const Photo('asset:assets/photos/sim-lab.jpg'),
      teacher: _academy,
      lessonCount: 12,
      rating: 4.8,
      ratingCount: 41,
      pathway: Pathway.part2,
      level: _t('ADC Part 2', 'الجزء الثاني من ADC'),
    ),
    Course(
      id: 105,
      title: _t('Third practice week', 'أسبوع التدريب الثالث'),
      tagline: _t('Onsite · supervised', 'حضوري · تحت الإشراف'),
      photo: const Photo('asset:assets/photos/workshop.jpg'),
      teacher: _academy,
      lessonCount: 5,
      rating: 4.9,
      ratingCount: 37,
      pathway: Pathway.part2,
      level: _t('ADC Part 2', 'الجزء الثاني من ADC'),
    ),
    Course(
      id: 106,
      title: _t('Endodontics I: Access to Obturation', 'علاج الجذور 1: من الوصول إلى الحشو'),
      tagline: _t('Part 1 · Foundations', 'الجزء الأول · الأساسيات'),
      photo: const Photo('asset:assets/photos/candidate.jpg'),
      teacher: _academy,
      lessonCount: 14,
      rating: 4.7,
      ratingCount: 52,
      enrolled: true,
      isFree: false,
      pathway: Pathway.part1,
      level: _t('ADC Part 1', 'الجزء الأول من ADC'),
      descriptionHtml: _t(
        '<p>A focused course on safe, predictable root canal treatment — from access cavity to final obturation.</p>',
        '<p>دورة مركّزة على علاج قنوات الجذور الآمن والمتوقَّع، من فتحة الوصول حتى الحشو النهائي.</p>',
      ),
    ),
  ];

  Course _find(int id) => _courses.firstWhere((c) => c.id == id, orElse: () => _courses.first);

  @override
  Future<List<Course>> courses({Pathway? pathway, String? search}) => _later(() {
    var list = _courses;
    if (pathway != null) list = list.where((c) => c.pathway == pathway).toList();
    final q = search?.trim().toLowerCase() ?? '';
    if (q.isNotEmpty) list = list.where((c) => c.title.toLowerCase().contains(q) || (c.tagline ?? '').toLowerCase().contains(q)).toList();
    return list;
  });

  @override
  Future<Course> course(int id) => _later(() => _find(id));

  CurriculumItem _i(int id, String en, String ar, {ItemKind kind = ItemKind.lesson, int? min, bool done = false, bool locked = false, bool preview = false}) =>
      CurriculumItem(id: id, kind: kind, title: _t(en, ar), minutes: min, completed: done || _done.contains(id), locked: locked, preview: preview);

  @override
  Future<List<Topic>> curriculum(int courseId) => _later(() {
    final enrolled = _find(courseId).enrolled && signedIn;
    final l = !enrolled;
    if (courseId == 102) {
      return [
        Topic(
          id: 21,
          title: _t('Day 1 · Skilled tasks', 'اليوم الأول · المهام المهارية'),
          items: [
            _i(2101, 'X-ray taking on an X-ray manikin', 'أخذ الأشعة على نموذج الأشعة', min: 40, preview: true),
            _i(2102, 'Pit and fissure sealants', 'سدّ الشقوق والحفر', min: 30, locked: l),
            _i(2103, 'Rubber dam: placement, clamp selection, time management', 'الحاجز المطاطي: الوضع واختيار المشبك وإدارة الوقت', min: 45, locked: l),
            _i(2104, 'CPR on a resuscitation manikin', 'الإنعاش القلبي الرئوي على نموذج', min: 35, locked: l),
          ],
        ),
        Topic(
          id: 22,
          title: _t('Day 2 · Clinical skills', 'اليوم الثاني · المهارات السريرية'),
          items: [
            _i(2201, 'Principles of extraction on a simulated manikin', 'مبادئ القلع على نموذج محاكاة', min: 40, locked: l),
            _i(2202, 'Suturing techniques', 'تقنيات الخياطة', min: 30, locked: l),
            _i(2203, 'Local anaesthesia techniques on an LA manikin', 'تقنيات التخدير الموضعي على نموذج', min: 45, locked: l),
          ],
        ),
      ];
    }
    return [
      Topic(
        id: 11,
        title: _t('Restorations of pre-prepared teeth', 'ترميم الأسنان المحضّرة مسبقًا'),
        items: [
          _i(1101, 'Infection-control demo', 'عرض مكافحة العدوى', min: 25, done: enrolled, preview: true),
          _i(1102, 'Class IV composite restoration', 'ترميم مركّب من الصنف الرابع', min: 55, done: enrolled, locked: l),
          _i(1103, 'Class II composite restoration', 'ترميم مركّب من الصنف الثاني', min: 50, done: enrolled, locked: l),
          _i(1104, 'Provisional crown fabrication', 'صناعة التاج المؤقت', min: 45, locked: l),
        ],
      ),
      Topic(
        id: 12,
        title: _t('Preparation tasks', 'مهام التحضير'),
        items: [
          _i(1201, 'Class III composite cavity preparation', 'تحضير تجويف مركّب من الصنف الثالث', min: 40, locked: l),
          _i(1202, 'Class II composite cavity preparation', 'تحضير تجويف مركّب من الصنف الثاني', min: 40, locked: l),
          _i(1203, 'Endodontic access cavity preparation', 'تحضير فتحة الوصول اللبي', min: 50, locked: l),
          _i(1204, 'Metal-ceramic (PFM) crown preparation', 'تحضير تاج خزفي معدني', min: 60, locked: l),
        ],
      ),
      Topic(
        id: 13,
        title: _t('Exam-like conditions', 'ظروف مشابهة للاختبار'),
        items: [
          _i(1301, 'Technical mock with feedback', 'اختبار تقني تجريبي مع ملاحظات', kind: ItemKind.quiz, min: 180, locked: l),
          _i(1302, 'Live review with your tutor', 'مراجعة مباشرة مع مدرّسك', kind: ItemKind.live, min: 60, locked: l),
        ],
      ),
    ];
  });

  @override
  Future<List<MyCourse>> myCourses({bool completed = false}) => _later(() {
    if (!signedIn || _empty) return const [];
    if (completed) {
      return [MyCourse(course: _find(106), percent: 100, done: 14, total: 14, completed: true)];
    }
    return [
      MyCourse(course: _find(101), percent: 42, done: 3, total: 18, next: _i(1104, 'Provisional crown fabrication', 'صناعة التاج المؤقت', min: 45)),
      MyCourse(
        course: _find(103),
        percent: 68,
        done: 11,
        total: 16,
        next: _i(3105, 'Roleplay 6 · Breaking bad news', 'لعب الأدوار 6 · إبلاغ الأخبار الصعبة', min: 50),
      ),
    ];
  });

  @override
  Future<Lesson> lesson(int id) => _later(
    () => Lesson(
      id: id,
      courseId: 101,
      title: _t('Provisional crown fabrication', 'صناعة التاج المؤقت'),
      poster: const Photo('asset:assets/photos/sim-lab.jpg'),
      completed: _done.contains(id),
      previousId: 1103,
      nextId: 1201,
      html: _t(
        '<p>Fabricate a provisional crown on the prepared tooth the way the examiners mark it: marginal fit, contour, contacts and occlusion.</p><h3>On the day</h3><ul><li>Bring safety glasses, photo ID and protective shoes.</li><li>Work to the clock: the technical day runs to time.</li><li>Ask your tutor to assess your final crown before you finish.</li></ul>',
        '<p>اصنع تاجًا مؤقتًا على السن المحضّر كما يقيّمه الممتحنون: انطباق الحواف، والشكل، ونقاط التماس، والإطباق.</p><h3>في يوم الاختبار</h3><ul><li>أحضر نظارات السلامة وهوية بصورة وحذاءً واقيًا.</li><li>اعمل وفق الوقت: يسير اليوم التقني بدقة.</li><li>اطلب من مدرّسك تقييم تاجك النهائي قبل أن تنتهي.</li></ul>',
      ),
    ),
  );

  @override
  Future<void> completeLesson(int id) => _later(() => _done.add(id));

  @override
  Future<void> joinFreeCourse(int courseId) => _later(() {});

  @override
  Future<List<Notice>> notifications() => _later(
    () => signedIn && !_empty
        ? [
            Notice(
              id: 1,
              kind: 'live_class_soon',
              title: _t('Live session tonight', 'جلسة مباشرة الليلة'),
              body: _t('Communication OSCE · roleplays with your lecturers at 7:00 pm.', 'OSCE التواصل · لعب أدوار مع محاضريك الساعة 7:00 مساءً.'),
              at: DateTime(2026, 12, 7, 15, 10),
            ),
            Notice(
              id: 2,
              kind: 'new_lesson',
              title: _t('New lesson', 'درس جديد'),
              body: _t('Endodontic access cavity preparation is ready in your technical course.', 'تحضير فتحة الوصول اللبي جاهز في دورتك التقنية.'),
              at: DateTime(2026, 12, 6, 9, 30),
            ),
            Notice(
              id: 3,
              kind: 'announcement',
              read: true,
              title: _t('2027 intakes open', 'التسجيل لدفعات 2027 مفتوح'),
              body: _t('Part 2 courses are now enrolling in Melbourne and Parramatta.', 'دورات الجزء الثاني متاحة للتسجيل الآن في ملبورن وباراماتا.'),
              at: DateTime(2026, 12, 2, 11, 0),
            ),
          ]
        : const [],
  );

  @override
  Future<LiveSession?> nextLive() => _later(
    () => signedIn && !_empty
        ? LiveSession(
            id: 9,
            title: _t('Roleplays with your lecturers', 'لعب أدوار مع محاضريك'),
            courseTitle: _t('Communication OSCE course', 'دورة OSCE التواصل'),
            startsAt: DateTime(2026, 12, 7, 19),
            minutes: 90,
          )
        : null,
  );

  static const demoStudent = Student(id: 7, name: 'Lina Haddad', email: 'lina@example.com');
  Student _student = demoStudent;

  @override
  Future<Student> signIn(String email, String password) => _later(() {
    if (password.isEmpty) throw const ApiProblem('invalid_credentials');
    signedIn = true;
    return demoStudent;
  });

  @override
  Future<Student?> restore() async => signedIn ? _student : null;

  @override
  Future<void> signOut() => _later(() => signedIn = false);

  @override
  Future<CodeRequest> requestCode(String email) => _later(() => CodeRequest(id: 'demo', email: email.trim()));

  @override
  Future<Verified> verifyCode(CodeRequest request, String code, {bool reset = false}) => _later(() {
    if (code.length != request.length) throw const ApiProblem('invalid_code');
    if (reset) return const Verified(resetToken: 'demo-reset');
    return const Verified(signupToken: 'demo-signup');
  });

  @override
  Future<Student> register(String signupToken, {required String name, required String password}) => _later(() {
    signedIn = true;
    _student = Student(id: 7, name: name.trim(), email: 'lina@example.com');
    return _student;
  });

  @override
  Future<Student> resetPassword(String resetToken, String password) => _later(() {
    signedIn = true;
    return _student;
  });

  @override
  Future<Student> updateProfile({required String name, String? email}) =>
      _later(() => _student = Student(id: 7, name: name.trim(), email: email ?? _student.email));

  @override
  Future<void> changePassword(String current, String next) => _later(() {
    if (current.isEmpty) throw const ApiProblem('invalid_credentials');
  });

  @override
  Future<List<DeviceInfo>> devices() => _later(
    () => [
      DeviceInfo(id: 'a', name: 'iPhone 15', platform: 'ios', lastSeen: DateTime(2026, 12, 7, 18), current: true),
      if (!_removed.contains('b')) DeviceInfo(id: 'b', name: 'Galaxy Tab S9', platform: 'android', lastSeen: DateTime(2026, 12, 3, 21, 40)),
    ],
  );

  final Set<String> _removed = {};

  @override
  Future<void> removeDevice(String id) => _later(() => _removed.add(id));

  @override
  Future<List<Certificate>> certificates() => _later(
    () => signedIn && !_empty
        ? [
            Certificate(
              courseId: 106,
              title: _t('Endodontics I: Access to Obturation', 'علاج الجذور 1: من الوصول إلى الحشو'),
              url: 'https://australiandentalacademy.com/dashboard/',
              issued: DateTime(2026, 11, 14),
            ),
          ]
        : const [],
  );

  @override
  Future<void> deleteAccount() => _later(() => signedIn = false);

  @override
  Future<Uri> signedInPage(Uri page, {bool appView = true}) async => page;
}
