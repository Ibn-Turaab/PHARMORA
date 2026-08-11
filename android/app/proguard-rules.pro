# ProGuard rules for Pharmacy Study Buddy
-keep class com.ibnturaab.pharmacystudybuddy.data.models.** { *; }
-keepclassmembers class * {
    @com.google.gson.annotations.SerializedName <fields>;
}

# Retrofit & OkHttp
-dontwarn okhttp3.**
-dontwarn retrofit2.**
-keep class retrofit2.** { *; }

# Jetpack Compose
-keepclassmembers class * extends androidx.compose.ui.node.LayoutNode { *; }
