/// The Studio pages this build takes its look from: its own origin (Studio
/// serves the preview beside itself) and any given at build time with
/// `--dart-define=BEDO_STUDIO_ORIGINS=https://a.example,https://b.example`.
const _builtStudioOrigins = String.fromEnvironment('BEDO_STUDIO_ORIGINS');

/// Every origin [ownOrigin] and [built] (comma separated) allow, each an
/// https (or local http) scheme and host only.
Set<String> studioOrigins(String ownOrigin, [String built = _builtStudioOrigins]) => {
  for (final origin in [ownOrigin, ...built.split(',')]) ?_origin(origin.trim()),
};

/// Whether a message from [origin] comes from one of [allowed].
bool isStudioOrigin(String origin, Set<String> allowed) => allowed.contains(origin);

String? _origin(String value) {
  final uri = Uri.tryParse(value);
  if (uri == null || uri.host.isEmpty || uri.userInfo.isNotEmpty) return null;
  final local = uri.host == 'localhost' || uri.host == '127.0.0.1';
  if (uri.scheme != 'https' && !(uri.scheme == 'http' && local)) return null;
  if (uri.path.isNotEmpty && uri.path != '/') return null;
  if (uri.hasQuery || uri.hasFragment) return null;
  return uri.origin;
}
