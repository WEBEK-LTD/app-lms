// 315 Yallapp Business on Wear OS: a Gradle project of its own beside the
// phone's (business/android), so building the phone app never builds the
// watch's. README.md › Watches.
//
// Maven Central turns GitHub's machines away at busy times (429): Google's
// copy of it is asked first.
pluginManagement {
    repositories {
        google()
        maven("https://maven-central.storage-download.googleapis.com/maven2/")
        mavenCentral()
        gradlePluginPortal()
    }
}

plugins {
    // The phone app's versions (android/settings.gradle.kts).
    id("com.android.application") version "9.1.0" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.4.0" apply false
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        maven("https://maven-central.storage-download.googleapis.com/maven2/")
        mavenCentral()
    }
}

rootProject.name = "yallapp-business-wear"
include(":app")
