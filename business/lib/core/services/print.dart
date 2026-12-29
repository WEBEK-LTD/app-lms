import 'package:flutter/services.dart';

/// 306 The phone's own print window on a PDF: AirPrint on iPhone, the print
/// service on Android; both also save it as a file
/// (`ios/Runner/AppDelegate.swift`, `OrderPrinter.kt`).
abstract class PdfPrinter {
  /// [name]: the job's, and the file's when it is saved. [card]: an A6 page
  /// on its side, not an A4 one.
  Future<void> printPdf(
    Uint8List pdf, {
    required String name,
    bool card = false,
  });
}

class PlatformPdfPrinter implements PdfPrinter {
  const PlatformPdfPrinter();

  static const _channel = MethodChannel('tr.com.yallapp.business/print');

  @override
  Future<void> printPdf(
    Uint8List pdf, {
    required String name,
    bool card = false,
  }) => _channel.invokeMethod<void>('pdf', {
    'data': pdf,
    'name': name,
    'card': card,
  });
}
