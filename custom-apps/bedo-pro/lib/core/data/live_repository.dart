import 'dart:math';

import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'models.dart';
import 'repository.dart';

/// The academy's WordPress site through the Yallapp plugin's REST API
/// (the build config's API, normally `<site>/wp-json/yallapp/v1`), the contract in docs/api/openapi.yaml that
/// the main Yallapp app uses: password sign-in, token refresh, the catalog,
/// the student's courses and lessons, and one-time signed-in links to the
/// site's own pages.
class LiveRepository implements Repository {
  LiveRepository({required String siteUrl, String? apiUrl, required this.language, this.onExpired, FlutterSecureStorage? storage})
    : _site = siteUrl.replaceAll(RegExp(r'/+$'), ''),
      _api = apiUrl,
      _storage = storage ?? const FlutterSecureStorage() {
    _dio = Dio(
      BaseOptions(
        baseUrl: _api ?? '$_site/wp-json/yallapp/v1',
        connectTimeout: const Duration(seconds: 15),
        receiveTimeout: const Duration(seconds: 30),
        contentType: Headers.jsonContentType,
        responseType: ResponseType.json,
      ),
    );
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (o, h) async {
          o.headers['Accept-Language'] = language();
          final token = _access ?? await _storage.read(key: _accessKey);
          if (token != null && o.extra['auth'] != false) o.headers['Authorization'] = 'Bearer $token';
          h.next(o);
        },
        onError: (e, h) async {
          // An expired access token: refresh once (the refresh token rotates), then ask again.
          final retried = e.requestOptions.extra['retried'] == true;
          if (e.response?.statusCode == 401 && !retried && await _refresh()) {
            final o = e.requestOptions..extra['retried'] = true;
            o.headers['Authorization'] = 'Bearer $_access';
            try {
              return h.resolve(await _dio.fetch<Object?>(o));
            } on DioException catch (again) {
              return h.next(again);
            }
          }
          h.next(e);
        },
      ),
    );
  }

  final String _site;
  final String? _api;
  final String Function() language;

  /// Called when the kept session can't be refreshed any more (signed out elsewhere, password changed).
  final void Function()? onExpired;
  final FlutterSecureStorage _storage;
  late final Dio _dio;
  String? _access;

  static const _accessKey = 'bedo.access';
  static const _refreshKey = 'bedo.refresh';
  static const _studentKey = 'bedo.student';
  static const _deviceKey = 'bedo.device';

  ApiProblem _problem(DioException e) {
    final data = e.response?.data;
    if (data is Map && data['code'] is String) return ApiProblem(data['code'] as String, data['message'] as String?);
    if (e.type == DioExceptionType.connectionError || e.type == DioExceptionType.connectionTimeout) return const ApiProblem('offline');
    return ApiProblem('http_${e.response?.statusCode ?? 0}');
  }

  Future<Map<String, Object?>> _get(String path, [Map<String, Object?>? query]) async {
    try {
      final r = await _dio.get<Object?>(path, queryParameters: query);
      return (r.data as Map).cast<String, Object?>();
    } on DioException catch (e) {
      throw _problem(e);
    }
  }

  Future<Map<String, Object?>> _post(String path, [Object? body, bool auth = true]) async {
    try {
      final r = await _dio.post<Object?>(
        path,
        data: body,
        options: Options(extra: {'auth': auth}),
      );
      final d = r.data;
      return d is Map ? d.cast<String, Object?>() : const {};
    } on DioException catch (e) {
      throw _problem(e);
    }
  }

  List<Map<String, Object?>> _items(Map<String, Object?> page) =>
      (page['items'] as List? ?? const []).whereType<Map>().map((m) => m.cast<String, Object?>()).toList();

  Future<String> _deviceId() async {
    final prefs = await SharedPreferences.getInstance();
    var id = prefs.getString(_deviceKey);
    if (id == null) {
      final r = Random.secure();
      id = List.generate(16, (_) => r.nextInt(256).toRadixString(16).padLeft(2, '0')).join();
      await prefs.setString(_deviceKey, id);
    }
    return id;
  }

  Future<bool> _refresh() async {
    final refresh = await _storage.read(key: _refreshKey);
    if (refresh == null) return false;
    try {
      final r = await _post('/auth/refresh', {'refresh_token': refresh}, false);
      await _keep(r);
      return true;
    } on ApiProblem {
      await _storage.deleteAll();
      _access = null;
      onExpired?.call();
      return false;
    }
  }

  Future<void> _keep(Map<String, Object?> tokens) async {
    _access = tokens['access_token'] as String?;
    await _storage.write(key: _accessKey, value: _access);
    await _storage.write(key: _refreshKey, value: tokens['refresh_token'] as String?);
  }

  // ——— Catalog ———

  final Map<Pathway, int?> _pathwayCategory = {};

  Future<int?> _categoryOf(Pathway p) async {
    if (_pathwayCategory.containsKey(p)) return _pathwayCategory[p];
    final cats = _items(await _get('/categories'));
    for (final c in cats) {
      _pathwayCategory.putIfAbsent(Course.pathwayOf(['${c['name']}']), () => c['id'] as int?);
    }
    return _pathwayCategory[p];
  }

  @override
  Future<List<Course>> courses({Pathway? pathway, String? search}) async {
    final query = <String, Object?>{'per_page': 30, 'orderby': 'popular'};
    if (pathway != null) {
      final cat = await _categoryOf(pathway);
      if (cat == null) return const [];
      query['category'] = cat;
    }
    if (search != null && search.trim().isNotEmpty) query['search'] = search.trim();
    final list = _items(await _get('/courses', query)).map(Course.fromJson).toList();
    return pathway == null ? list : list.map((c) => c.pathway == Pathway.other ? _withPathway(c, pathway) : c).toList();
  }

  Course _withPathway(Course c, Pathway p) => Course(
    id: c.id,
    title: c.title,
    photo: c.photo,
    teacher: c.teacher,
    lessonCount: c.lessonCount,
    rating: c.rating,
    ratingCount: c.ratingCount,
    enrolled: c.enrolled,
    isFree: c.isFree,
    badge: c.badge,
    pathway: p,
  );

  @override
  Future<Course> course(int id) async =>
      Course.fromJson(await _get('/courses/$id', {'platform': defaultTargetPlatform == TargetPlatform.iOS ? 'ios' : 'android'}));

  @override
  Future<List<Topic>> curriculum(int courseId) async =>
      ((await _get('/courses/$courseId/curriculum'))['topics'] as List? ?? const []).whereType<Map>().map((t) => Topic.fromJson(t.cast())).toList();

  // ——— Learning ———

  @override
  Future<List<MyCourse>> myCourses({bool completed = false}) async =>
      _items(await _get('/me/courses', {'status': completed ? 'completed' : 'in_progress', 'per_page': 30})).map(MyCourse.fromJson).toList();

  @override
  Future<Lesson> lesson(int id) async => Lesson.fromJson(await _get('/lessons/$id'));

  @override
  Future<void> completeLesson(int id) => _post('/lessons/$id/complete');

  @override
  Future<void> joinFreeCourse(int courseId) => _post('/courses/$courseId/enroll');

  @override
  Future<List<Notice>> notifications() async => _items(await _get('/me/notifications', {'per_page': 30})).map(Notice.fromJson).toList();

  @override
  Future<LiveSession?> nextLive() async {
    final items = _items(await _get('/me/live-sessions', {'when': 'upcoming', 'per_page': 1}));
    return items.isEmpty ? null : LiveSession.fromJson(items.first);
  }

  // ——— The student ———

  @override
  Future<Student> signIn(String email, String password) async {
    return _signedIn(await _post('/auth/password', {'email': email.trim(), 'password': password, 'device': await _device()}, false));
  }

  @override
  Future<Student?> restore() async {
    final kept = await _storage.read(key: _studentKey);
    if (kept == null || await _storage.read(key: _refreshKey) == null) return null;
    final p = kept.split('|');
    return Student(id: int.tryParse(p[0]) ?? 0, name: p.length > 1 ? p[1] : '', email: p.length > 2 && p[2].isNotEmpty ? p[2] : null);
  }

  @override
  Future<void> signOut() async {
    try {
      await _post('/auth/logout');
    } on ApiProblem {
      // Signed out on this phone whatever the site answers.
    }
    _access = null;
    await _storage.deleteAll();
  }

  Future<Map<String, Object?>> _device() async => {
    'id': await _deviceId(),
    'platform': defaultTargetPlatform == TargetPlatform.iOS ? 'ios' : 'android',
    'name': 'Bedo Pro',
    'app_version': '1.0.0',
  };

  Future<Student> _signedIn(Map<String, Object?> session) async {
    await _keep(session);
    final student = Student.fromJson((session['user'] as Map).cast());
    await _storage.write(key: _studentKey, value: '${student.id}|${student.name}|${student.email ?? ''}');
    return student;
  }

  @override
  Future<CodeRequest> requestCode(String email) async {
    final r = await _post('/auth/email/request', {'email': email.trim()}, false);
    return CodeRequest(
      id: '${r['request_id']}',
      email: email.trim(),
      length: (r['code_length'] as num?)?.toInt() ?? 6,
      resendAfter: (r['resend_after_seconds'] as num?)?.toInt() ?? 60,
    );
  }

  @override
  Future<Verified> verifyCode(CodeRequest request, String code, {bool reset = false}) async {
    final r = await _post('/auth/otp/verify', {'request_id': request.id, 'code': code, 'device': await _device(), if (reset) 'purpose': 'reset'}, false);
    if (r['reset_token'] is String) return Verified(resetToken: r['reset_token'] as String);
    if (r['signup_token'] is String) return Verified(signupToken: r['signup_token'] as String);
    return Verified(student: await _signedIn(r));
  }

  @override
  Future<Student> register(String signupToken, {required String name, required String password}) async =>
      _signedIn(await _post('/auth/register', {'signup_token': signupToken, 'name': name.trim(), 'password': password, 'device': await _device()}, false));

  @override
  Future<Student> resetPassword(String resetToken, String password) async =>
      _signedIn(await _post('/auth/password/reset', {'reset_token': resetToken, 'password': password, 'device': await _device()}, false));

  @override
  Future<Student> updateProfile({required String name, String? email}) async {
    try {
      final r = await _dio.patch<Object?>('/me', data: {'name': name.trim(), 'email': ?email?.trim()});
      final student = Student.fromJson((r.data as Map).cast());
      await _storage.write(key: _studentKey, value: '${student.id}|${student.name}|${student.email ?? ''}');
      return student;
    } on DioException catch (e) {
      throw _problem(e);
    }
  }

  @override
  Future<void> changePassword(String current, String next) async {
    try {
      await _dio.put<Object?>('/me/password', data: {'current_password': current, 'password': next});
    } on DioException catch (e) {
      throw _problem(e);
    }
  }

  @override
  Future<List<DeviceInfo>> devices() async => _items(await _get('/me/devices')).map(DeviceInfo.fromJson).toList();

  @override
  Future<void> removeDevice(String id) async {
    try {
      await _dio.delete<Object?>('/me/devices/$id');
    } on DioException catch (e) {
      throw _problem(e);
    }
  }

  @override
  Future<List<Certificate>> certificates() async => _items(await _get('/me/certificates')).map(Certificate.fromJson).toList();

  @override
  Future<void> deleteAccount() async {
    try {
      await _dio.delete<Object?>('/me');
    } on DioException catch (e) {
      throw _problem(e);
    }
    _access = null;
    await _storage.deleteAll();
  }

  /// 124.9 A one-time link that signs the student in on the academy's site
  /// and lands on [page]; only for the site's own pages, else [page] itself.
  @override
  Future<Uri> signedInPage(Uri page, {bool appView = true}) async {
    final site = Uri.parse(_site);
    String bare(String h) => h.toLowerCase().replaceFirst(RegExp(r'^www\.'), '');
    if (bare(page.host) != bare(site.host) || await _storage.read(key: _refreshKey) == null) return page;
    try {
      final r = await _post('/auth/web-link', {'url': page.toString(), 'app_view': appView}).timeout(const Duration(seconds: 10));
      final link = Uri.tryParse('${r['url']}');
      return link != null && bare(link.host) == bare(site.host) ? link : page;
    } catch (_) {
      return page;
    }
  }
}
