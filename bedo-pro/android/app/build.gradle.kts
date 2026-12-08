plugins {
    id("com.android.application")
    // The Flutter Gradle Plugin must be applied after the Android and Kotlin Gradle plugins.
    id("dev.flutter.flutter-gradle-plugin")
}

// The app's id and name, set once for both platforms in identity.xcconfig.
val identity: Map<String, String> =
    rootProject.file("../identity.xcconfig").readLines()
        .map { it.trim() }
        .filter { it.isNotEmpty() && !it.startsWith("//") && it.contains("=") }
        .associate { it.substringBefore("=").trim() to it.substringAfter("=").trim() }

// Release signing with the upload key, from the environment only (the release
// workflow writes the keystore from repository secrets to the runner's temp
// folder): BEDO_KEYSTORE_PATH, BEDO_KEYSTORE_PASSWORD, BEDO_KEY_ALIAS,
// BEDO_KEY_PASSWORD. No keystore or password is ever in the repository.
val keystorePath: String? = System.getenv("BEDO_KEYSTORE_PATH")?.takeIf { it.isNotBlank() }

android {
    namespace = "com.australiandentalacademy.bedopro"
    compileSdk = flutter.compileSdkVersion
    ndkVersion = flutter.ndkVersion

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    defaultConfig {
        applicationId = identity.getValue("APP_ID")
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
        if (keystorePath != null) {
            create("upload") {
                storeFile = file(keystorePath)
                storePassword = System.getenv("BEDO_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("BEDO_KEY_ALIAS") ?: "upload"
                keyPassword = System.getenv("BEDO_KEY_PASSWORD") ?: System.getenv("BEDO_KEYSTORE_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            // Without the upload key (local builds, pull request checks) the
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
