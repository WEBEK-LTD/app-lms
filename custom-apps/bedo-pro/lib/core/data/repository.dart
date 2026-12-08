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

  // ——— Account ———

  /// Sends a code to [email] (creating an account, or a forgotten password).
  Future<CodeRequest> requestCode(String email);

  /// Checks the code; with [reset], for a forgotten password.
  Future<Verified> verifyCode(CodeRequest request, String code, {bool reset = false});
  Future<Student> register(String signupToken, {required String name, required String password});
  Future<Student> resetPassword(String resetToken, String password);
  Future<Student> updateProfile({required String name, String? email});
  Future<void> changePassword(String current, String next);
  Future<List<DeviceInfo>> devices();
  Future<void> removeDevice(String id);
  Future<List<Certificate>> certificates();

  /// Deletes the account and its data on the academy's site (App Store and Google Play rule).
  Future<void> deleteAccount();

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
