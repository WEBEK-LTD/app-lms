plugins {
    id("com.android.application")
    // The Flutter Gradle Plugin must be applied after the Android and Kotlin Gradle plugins.
    id("dev.flutter.flutter-gradle-plugin")
}

import java.util.Properties

// The app's ids and name, set once for both platforms in identity.xcconfig
// (written from the build config by tool/apply_config.dart).
val identity: Map<String, String> =
    rootProject.file("../identity.xcconfig").readLines()
        .map { it.trim() }
        .filter { it.isNotEmpty() && !it.startsWith("//") && it.contains("=") }
        .associate { it.substringBefore("=").trim() to it.substringAfter("=").trim() }

// Release signing with the client's upload key: the build pipeline writes
// android/key.properties for the build and deletes it after
// (build/scripts/android.sh), as for every client app. Never committed.
val signing = Properties().apply {
    val file = rootProject.file("key.properties")
    if (file.exists()) file.inputStream().use { load(it) }
}

android {
    namespace = "com.australiandentalacademy.bedopro"
    compileSdk = flutter.compileSdkVersion
    ndkVersion = flutter.ndkVersion

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    defaultConfig {
        applicationId = identity.getValue("ANDROID_APP_ID")
        manifestPlaceholders["appName"] = identity.getValue("APP_NAME")
        minSdk = flutter.minSdkVersion
        // Google Play: new apps and updates must target Android 15 (API 35)
        // or later; Flutter's default is 36.
        targetSdk = maxOf(flutter.targetSdkVersion, 35)
        // The version and build number from pubspec.yaml, or --build-name and
        // --build-number (the release workflow sets a build number that only goes up).
        versionCode = flutter.versionCode
        versionName = flutter.versionName
    }

    signingConfigs {
        if (signing.getProperty("storeFile") != null) {
            create("upload") {
                storeFile = file(signing.getProperty("storeFile"))
                storePassword = signing.getProperty("storePassword")
                keyAlias = signing.getProperty("keyAlias")
                keyPassword = signing.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            // Without key.properties (local builds, pull request checks) the
            // release build is signed with the debug key: it runs, but Google
            // Play won't take it.
            signingConfig = signingConfigs.findByName("upload") ?: signingConfigs.getByName("debug")
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
    }
}

kotlin {
    compilerOptions {
        jvmTarget = org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17
    }
}

flutter {
    source = "../.."
}
