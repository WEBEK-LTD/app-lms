/// What the app reads from the Yallapp WordPress plugin (docs/api/openapi.yaml
/// in this repository: CourseSummary, CourseDetail, Topic, CurriculumItem,
/// MyCourse, Progress, Lesson, User). Only the fields Bedo Pro shows; a price
/// is never read: the app shows none.
library;

int _int(Object? v) => v is num ? v.toInt() : int.tryParse('$v') ?? 0;
String? _str(Object? v) => v is String && v.trim().isNotEmpty ? v : null;
List<Object?> _list(Object? v) => v is List ? v : const [];
Map<String, Object?> _map(Object? v) => v is Map ? v.cast<String, Object?>() : const {};

/// A photo: a web address, or one of the app's own pictures (`asset:`).
class Photo {
  const Photo(this.ref);
  final String ref;
  bool get isAsset => ref.startsWith('asset:');
  String get path => isAsset ? ref.substring(6) : ref;
  static Photo? maybe(Object? v) => _str(v) == null ? null : Photo(v as String);
}

/// Which part of the ADC pathway a course prepares for, read from its
/// category names (the academy files its courses under Part 1 and Part 2).
enum Pathway { part1, part2, other }

class Course {
  const Course({
    required this.id,
    required this.title,
    this.photo,
    this.teacher,
    this.lessonCount = 0,
    this.rating,
    this.ratingCount = 0,
    this.enrolled = false,
    this.isFree = false,
    this.badge,
    this.pathway = Pathway.other,
    this.tagline,
    this.durationMinutes,
    this.level,
    this.studentCount,
    this.descriptionHtml,
    this.learn = const [],
    this.audience = const [],
    this.hasCertificate = false,
  });

  final int id;
  final String title;
  final Photo? photo;
  final String? teacher;
  final int lessonCount;
  final double? rating;
  final int ratingCount;
  final bool enrolled;

  /// Free courses can be joined in the app; paid ones never show a price
  /// or a way to pay (App Store 3.1.1, Google Play payments policy).
  final bool isFree;
  final String? badge;
  final Pathway pathway;

  /// A short line under the name (the course's format: "Onsite · 3 weeks").
  final String? tagline;
  final int? durationMinutes;
  final String? level;
  final int? studentCount;
  final String? descriptionHtml;
  final List<String> learn;
  final List<String> audience;
  final bool hasCertificate;

  static Pathway pathwayOf(Iterable<String> categories) {
    final all = categories.join(' ').toLowerCase();
    if (RegExp(r'part\s*2|part ii|الجزء الثاني').hasMatch(all)) return Pathway.part2;
    if (RegExp(r'part\s*1|part i\b|الجزء الأول').hasMatch(all)) return Pathway.part1;
    return Pathway.other;
  }

  factory Course.fromJson(Map<String, Object?> j) {
    final instructor = _map(j['instructor']);
    final about = _map(j['about']);
    final cats = _list(j['categories']).map((c) => c is Map ? '${c['name'] ?? ''}' : '$c');
    return Course(
      id: _int(j['id']),
      title: '${j['title'] ?? ''}',
      photo: Photo.maybe(j['image_url']),
      teacher: _str(instructor['name']),
      lessonCount: _int(j['lesson_count']),
      rating: (j['rating'] as num?)?.toDouble(),
      ratingCount: _int(j['rating_count']),
      enrolled: j['enrolled'] == true,
      isFree: _map(j['price'])['is_free'] == true,
      badge: _str(j['badge']),
      pathway: pathwayOf(cats),
      durationMinutes: j['duration_minutes'] == null ? null : _int(j['duration_minutes']),
      level: _str(j['level']),
      studentCount: j['student_count'] == null ? null : _int(j['student_count']),
      descriptionHtml: _str(j['description_html']),
      learn: _list(about['learn']).whereType<String>().toList(),
      audience: _list(about['audience']).whereType<String>().toList(),
      hasCertificate: j['has_certificate'] == true,
    );
  }
}

enum ItemKind { lesson, quiz, assignment, live }

class CurriculumItem {
  const CurriculumItem({
    required this.id,
    required this.kind,
    required this.title,
    this.minutes,
    this.locked = false,
    this.completed = false,
    this.preview = false,
  });

  final int id;
  final ItemKind kind;
  final String title;
  final int? minutes;
  final bool locked;
  final bool completed;
  final bool preview;

  factory CurriculumItem.fromJson(Map<String, Object?> j) => CurriculumItem(
    id: _int(j['id']),
    kind: ItemKind.values.firstWhere((k) => k.name == j['type'], orElse: () => ItemKind.lesson),
    title: '${j['title'] ?? ''}',
    minutes: j['duration_minutes'] == null ? null : _int(j['duration_minutes']),
    locked: j['locked'] == true,
    completed: j['completed'] == true,
    preview: j['preview'] == true,
  );
}

class Topic {
  const Topic({required this.id, required this.title, required this.items});
  final int id;
  final String title;
  final List<CurriculumItem> items;

  factory Topic.fromJson(Map<String, Object?> j) =>
      Topic(id: _int(j['id']), title: '${j['title'] ?? ''}', items: _list(j['items']).map((i) => CurriculumItem.fromJson(_map(i))).toList());
}

class MyCourse {
  const MyCourse({required this.course, required this.percent, required this.done, required this.total, this.next, this.completed = false});
  final Course course;
  final int percent;
  final int done;
  final int total;
  final CurriculumItem? next;
  final bool completed;

  factory MyCourse.fromJson(Map<String, Object?> j) {
    final p = _map(j['progress']);
    final next = _map(j['next_item']);
    return MyCourse(
      course: Course.fromJson(_map(j['course'])),
      percent: _int(p['percent']),
      done: _int(p['completed_items']),
      total: _int(p['total_items']),
      completed: p['course_completed'] == true,
      next: next.isEmpty ? null : CurriculumItem.fromJson(next),
    );
  }
}

class Lesson {
  const Lesson({
    required this.id,
    required this.courseId,
    required this.title,
    this.html,
    this.videoUrl,
    this.poster,
    this.completed = false,
    this.previousId,
    this.nextId,
    this.webviewUrl,
  });

  final int id;
  final int courseId;
  final String title;
  final String? html;
  final String? videoUrl;
  final Photo? poster;
  final bool completed;
  final int? previousId;
  final int? nextId;
  final String? webviewUrl;

  factory Lesson.fromJson(Map<String, Object?> j) {
    final video = _map(j['video']);
    return Lesson(
      id: _int(j['id']),
      courseId: _int(j['course_id']),
      title: '${j['title'] ?? ''}',
      html: _str(j['html']),
      videoUrl: _str(video['url']),
      poster: Photo.maybe(video['poster_url']),
      completed: j['completed'] == true,
      previousId: j['previous_id'] == null ? null : _int(j['previous_id']),
      nextId: j['next_id'] == null ? null : _int(j['next_id']),
      webviewUrl: _str(j['webview_url']),
    );
  }
}

class Student {
  const Student({required this.id, required this.name, this.email, this.avatar});
  final int id;
  final String name;
  final String? email;
  final Photo? avatar;

  String get firstName => name.trim().split(RegExp(r'\s+')).first;
  String get initials {
    final parts = name.trim().split(RegExp(r'\s+')).where((p) => p.isNotEmpty).toList();
    if (parts.isEmpty) return '·';
    return (parts.first[0] + (parts.length > 1 ? parts.last[0] : '')).toUpperCase();
  }

  factory Student.fromJson(Map<String, Object?> j) =>
      Student(id: _int(j['id']), name: '${j['name'] ?? ''}', email: _str(j['email']), avatar: Photo.maybe(j['avatar_url']));
}

class Notice {
  const Notice({required this.id, required this.title, required this.body, required this.at, this.read = false, this.kind = 'academy'});
  final int id;
  final String title;
  final String body;
  final DateTime at;
  final bool read;
  final String kind;

  factory Notice.fromJson(Map<String, Object?> j) => Notice(
    id: _int(j['id']),
    title: '${j['title'] ?? ''}',
    body: '${j['body'] ?? ''}',
    at: DateTime.tryParse('${j['created_at']}') ?? DateTime.now(),
    read: j['read'] == true,
    kind: '${j['type'] ?? 'academy'}',
  );
}

/// A live class of one of the student's courses (`GET /me/live-sessions`).
class LiveSession {
  const LiveSession({
    required this.id,
    required this.title,
    required this.courseTitle,
    required this.startsAt,
    required this.minutes,
    this.live = false,
    this.joinUrl,
  });
  final int id;
  final String title;
  final String courseTitle;
  final DateTime startsAt;
  final int minutes;
  final bool live;

  /// The meeting link, from 15 minutes before it starts (opened outside the app).
  final String? joinUrl;

  factory LiveSession.fromJson(Map<String, Object?> j) => LiveSession(
    id: _int(j['id']),
    title: '${j['title'] ?? ''}',
    courseTitle: '${j['course_title'] ?? ''}',
    startsAt: DateTime.tryParse('${j['starts_at']}')?.toLocal() ?? DateTime.now(),
    minutes: _int(j['duration_minutes']),
    live: j['status'] == 'live',
    joinUrl: _str(j['join_url']),
  );
}

/// A code sent by email (`POST /auth/email/request`).
class CodeRequest {
  const CodeRequest({required this.id, required this.email, this.length = 6, this.resendAfter = 60});
  final String id;
  final String email;
  final int length;
  final int resendAfter;
}

/// What a verified code leads to: signed in, a new account to finish, or a new password to set.
class Verified {
  const Verified({this.student, this.signupToken, this.resetToken});
  final Student? student;
  final String? signupToken;
  final String? resetToken;
}

class DeviceInfo {
  const DeviceInfo({required this.id, required this.name, required this.platform, required this.lastSeen, this.current = false});
  final String id;
  final String name;
  final String platform;
  final DateTime lastSeen;
  final bool current;

  factory DeviceInfo.fromJson(Map<String, Object?> j) => DeviceInfo(
    id: '${j['id']}',
    name: '${j['name'] ?? ''}',
    platform: '${j['platform'] ?? 'android'}',
    lastSeen: DateTime.tryParse('${j['last_seen_at']}')?.toLocal() ?? DateTime.now(),
    current: j['current'] == true,
  );
}

class Certificate {
  const Certificate({required this.courseId, required this.title, required this.url, this.issued});
  final int courseId;
  final String title;
  final String url;
  final DateTime? issued;

  factory Certificate.fromJson(Map<String, Object?> j) => Certificate(
    courseId: _int(j['course_id']),
    title: '${j['course_title'] ?? ''}',
    url: '${j['url'] ?? ''}',
    issued: DateTime.tryParse('${j['issued_at']}'),
  );
}
