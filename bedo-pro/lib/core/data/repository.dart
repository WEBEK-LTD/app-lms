import 'models.dart';

/// Everything the screens ask for. [LiveRepository] asks the academy's
/// WordPress site (the Yallapp plugin's REST API, the contract the main
/// Yallapp app uses); [DemoRepository] answers from the app's own fixtures,
/// for screenshots, tests and a store reviewer without an account.
abstract class Repository {
  Future<List<Course>> courses({Pathway? pathway, String? search});
  Future<Course> course(int id);
  Future<List<Topic>> curriculum(int courseId);
  Future<List<MyCourse>> myCourses({bool completed = false});
  Future<Lesson> lesson(int id);
  Future<void> completeLesson(int id);
  Future<void> joinFreeCourse(int courseId);
  Future<List<Notice>> notifications();

  /// The student's next live class, if any.
  Future<LiveSession?> nextLive();

  /// Signs in with the academy account's email (or username) and password.
  Future<Student> signIn(String email, String password);

  /// The student kept from the last session, if still signed in.
  Future<Student?> restore();
  Future<void> signOut();

  /// [page] on the academy's site with the student signed in there (a
  /// one-time link, `POST /auth/web-link`), or [page] itself.
  Future<Uri> signedInPage(Uri page, {bool appView = true});
}

class ApiProblem implements Exception {
  const ApiProblem(this.code, [this.message]);
  final String code;
  final String? message;

  bool get badCredentials => code == 'invalid_credentials';
  bool get offline => code == 'offline';

  @override
  String toString() => 'ApiProblem($code${message == null ? '' : ': $message'})';
}
