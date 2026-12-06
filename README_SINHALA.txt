SCHOOL ATTENDANCE APP - APK READY PROJECT

මේ project එකේ ඔයා upload කරපු current app files use කරලා Android app එකකට package කරන්න සූදානම් කරලා තියෙනවා.

IMPORTANT
- Firebase login/cloud data දිගටම use වෙනවා.
- Excel export එක ඔයා දුන්න template එක (attendance-template.xlsx) use කරනවා.
- script.js එකේ duplicate/old Excel export function එක ඉවත් කරලා තියෙනවා.
- PWA install support එකත් add කරලා තියෙනවා.

ANDROID APK BUILD (Windows)
1. Node.js LTS install කරන්න.
2. Android Studio install කරන්න. Android SDK + SDK Platform + Android SDK Build-Tools install කරන්න.
3. මේ folder එක open කරලා CMD/PowerShell එකක් open කරන්න.
4. Run:
   npm install
   npx cap add android
   npx cap sync android
   npx cap open android
5. Android Studio open වුණාම Gradle sync complete වෙනකම් ඉන්න.
6. Build > Build Bundle(s) / APK(s) > Build APK(s).
7. APK එක android/app/build/outputs/apk/debug/app-debug.apk තුළ ලැබේ.

PWA INSTALL (APK build නොකර phone app වගේ use කරන්න)
1. Project එක localhost/online HTTPS site එකක run කරන්න.
2. Android Chrome open කරන්න.
3. Menu (⋮) > Add to Home screen / Install app.

NOTE
- Firebase සහ CDN libraries නිසා login/cloud sync සහ Excel library සඳහා internet අවශ්‍යයි.
- APK එක install කරලා internet තිබුණාම current Firebase system එක වැඩ කරයි.
