# Bedo Pro's release build is shrunk and minified (R8). Flutter and each
# plugin ship their own consumer rules; these cover what they leave out.

# Flutter's embedding refers to Play Core (deferred components), which this
# app doesn't use.
-dontwarn com.google.android.play.core.**

# flutter_secure_storage: Tink (through androidx.security.crypto) refers to
# annotations that aren't on the app's classpath.
-dontwarn com.google.errorprone.annotations.**
-dontwarn javax.annotation.**
-keep class com.it_nomads.fluttersecurestorage.** { *; }

# webview_flutter: the JavaScript channels are called by name from the page.
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class io.flutter.plugins.webviewflutter.** { *; }

# video_player (ExoPlayer / Media3): keep the plugin's platform channel classes.
-keep class io.flutter.plugins.videoplayer.** { *; }

# Keep the stack traces readable in Play Console (mapping file uploaded with the bundle).
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile
