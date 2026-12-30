import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.plugin.compose")
}

// The phone app's upload key (android/key.properties, never committed): the
// two talk to each other only when signed alike, and Google Play takes them
// as one app.
val signing = Properties().apply {
    val file = rootProject.file("../android/key.properties")
    if (file.exists()) file.inputStream().use { load(it) }
}

// The phone app's version (pubspec.yaml), or the release workflow's.
val pubspec = Regex("""(?m)^version:\s*([0-9.]+)\+(\d+)""").find(rootProject.file("../pubspec.yaml").readText())!!
val appVersion = (findProperty("versionName") as String?) ?: pubspec.groupValues[1]
val appBuild = ((findProperty("versionCode") as String?) ?: pubspec.groupValues[2]).toInt()

android {
    namespace = "tr.com.yallapp.business.wear"
    compileSdk = 37

    defaultConfig {
        applicationId = "tr.com.yallapp.business"
        // Wear OS 3 and later.
        minSdk = 30
        targetSdk = 36
        // Google Play wants another number than the phone's for the same app.
        versionCode = 500_000_000 + appBuild
        versionName = appVersion
    }

    signingConfigs {
        if (signing.getProperty("storeFile") != null) {
            create("release") {
                storeFile = file(signing.getProperty("storeFile"))
                storePassword = signing.getProperty("storePassword")
                keyAlias = signing.getProperty("keyAlias")
                keyPassword = signing.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
            signingConfig = signingConfigs.findByName("release") ?: signingConfigs.getByName("debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    buildFeatures { compose = true }

    androidResources { localeFilters += listOf("en", "ar", "tr") }

    testOptions {
        unitTests.isIncludeAndroidResources = true
        // What Robolectric's own drawing reaches inside Java.
        // Android itself, which it downloads, from the same copy of Maven Central (settings.gradle.kts).
        unitTests.all {
            it.jvmArgs("--add-opens=java.base/java.nio=ALL-UNNAMED")
            it.systemProperty("robolectric.dependency.repo.id", "google-maven-central")
            it.systemProperty("robolectric.dependency.repo.url", "https://maven-central.storage-download.googleapis.com/maven2/")
        }
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2026.11.01"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.activity:activity-compose:1.13.1")
    implementation("androidx.wear.compose:compose-material3:1.7.2")
    implementation("androidx.wear.compose:compose-foundation:1.7.2")
    implementation("androidx.wear.compose:compose-navigation:1.7.2")
    implementation("androidx.wear:wear-remote-interactions:1.2.0")
    implementation("androidx.wear.tiles:tiles:1.6.2")
    implementation("androidx.wear.protolayout:protolayout-material3:1.4.2")
    implementation("androidx.wear.watchface:watchface-complications-data-source-ktx:1.3.0")
    implementation("com.google.android.gms:play-services-wearable:20.0.1")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-guava:1.11.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.11.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-play-services:1.11.0")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.robolectric:robolectric:4.18.1")
    testImplementation("androidx.compose.ui:ui-test-junit4")
    testImplementation("androidx.wear.tiles:tiles-testing:1.6.2")
    debugImplementation("androidx.compose.ui:ui-test-manifest")
}
