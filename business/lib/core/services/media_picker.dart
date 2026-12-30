import 'dart:io';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:image_picker/image_picker.dart';

/// 59 A file chosen for Media, read in chunks so a 5 GB video never sits in
/// memory.
abstract class PickedFile {
  String get path;
  String get name;
  int get size;
  String get type;
  Future<List<int>> read(int start, int end);
}

enum PickSource { cameraPhoto, cameraVideo, gallery }

abstract class MediaPicker {
  Future<PickedFile?> pick(PickSource source);

  /// 315 Photos for an entry (a product, a hotel, a home), small enough to send:
  /// one from the camera, or up to [max] from the gallery.
  Future<List<Uint8List>> photos({required bool camera, required int max});

  /// The file of an upload that was left unfinished, if it's still there.
  Future<PickedFile?> reopen(String path, String name, int size, String type);
}

class DiskFile implements PickedFile {
  DiskFile(this.path, this.name, this.size, this.type);

  @override
  final String path;
  @override
  final String name;
  @override
  final int size;
  @override
  final String type;

  @override
  Future<List<int>> read(int start, int end) async {
    final file = await File(path).open();
    try {
      await file.setPosition(start);
      return await file.read(end - start);
    } finally {
      await file.close();
    }
  }
}

/// The content type the media gate takes, from the file's name.
String? mediaTypeOf(String name) {
  final ext = name.split('.').last.toLowerCase();
  return switch (ext) {
    'jpg' || 'jpeg' => 'image/jpeg',
    'png' => 'image/png',
    'webp' => 'image/webp',
    'gif' => 'image/gif',
    'mp4' || 'm4v' => 'video/mp4',
    'mov' => 'video/quicktime',
    'webm' => 'video/webm',
    'pdf' => 'application/pdf',
    _ => null,
  };
}

class ImagePickerMediaPicker implements MediaPicker {
  final _picker = ImagePicker();

  @override
  Future<PickedFile?> pick(PickSource source) async {
    final XFile? file = switch (source) {
      PickSource.cameraPhoto => await _picker.pickImage(
        source: ImageSource.camera,
        imageQuality: 90,
      ),
      PickSource.cameraVideo => await _picker.pickVideo(
        source: ImageSource.camera,
      ),
      PickSource.gallery => await _picker.pickMedia(),
    };
    if (file == null) return null;
    final type = file.mimeType ?? mediaTypeOf(file.name) ?? '';
    return DiskFile(file.path, file.name, await file.length(), type);
  }

  static const _side = 2000.0;

  @override
  Future<List<Uint8List>> photos({
    required bool camera,
    required int max,
  }) async {
    final List<XFile> files;
    if (camera || max == 1) {
      final one = await _picker.pickImage(
        source: camera ? ImageSource.camera : ImageSource.gallery,
        maxWidth: _side,
        maxHeight: _side,
        imageQuality: 85,
      );
      files = [?one];
    } else {
      files = await _picker.pickMultiImage(
        maxWidth: _side,
        maxHeight: _side,
        imageQuality: 85,
        limit: max,
        requestFullMetadata: false,
      );
    }
    return [for (final f in files) await fitPhoto(await f.readAsBytes())];
  }

  @override
  Future<PickedFile?> reopen(
    String path,
    String name,
    int size,
    String type,
  ) async {
    final file = File(path);
    if (!await file.exists() || await file.length() != size) return null;
    return DiskFile(path, name, size, type);
  }
}

/// 315 The largest photo the server takes for an entry.
const photoBytes = 2 * 1024 * 1024;

/// A photo in a form the server takes: a JPEG or a PNG of 2 MB at most. The
/// phone made it smaller already; what is still too big (a PNG) or of
/// another kind (WebP) is drawn again.
Future<Uint8List> fitPhoto(Uint8List bytes) async {
  bool known(Uint8List b) =>
      b.length > 4 &&
      ((b[0] == 0xFF && b[1] == 0xD8) || (b[0] == 0x89 && b[1] == 0x50));
  if (bytes.length <= photoBytes && known(bytes)) return bytes;
  for (final side in const [1600, 1200, 800]) {
    final buffer = await ui.ImmutableBuffer.fromUint8List(bytes);
    final codec = await ui.instantiateImageCodecWithSize(
      buffer,
      getTargetSize: (width, height) {
        final scale = side / (width > height ? width : height);
        return scale >= 1
            ? ui.TargetImageSize(width: width, height: height)
            : ui.TargetImageSize(
                width: (width * scale).round(),
                height: (height * scale).round(),
              );
      },
    );
    final image = (await codec.getNextFrame()).image;
    final data = await image.toByteData(format: ui.ImageByteFormat.png);
    image.dispose();
    codec.dispose();
    if (data != null && data.lengthInBytes <= photoBytes) {
      return data.buffer.asUint8List();
    }
  }
  return bytes;
}
