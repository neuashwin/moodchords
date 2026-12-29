#!/bin/bash
# Installs the APK on the virtual phone and waits for the home screen, online and then offline.
set -e
adb install Moodchords.apk
look_for() { # text, screenshot name
  for _ in $(seq 1 20); do
    adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || true
    if adb shell cat /sdcard/ui.xml 2>/dev/null | grep -q "$1"; then
      sleep 2; adb exec-out screencap -p > "$2.png"; echo "OK: $2"; return 0
    fi
    sleep 3
  done
  adb exec-out screencap -p > "$2-FAILED.png"; adb logcat -d | grep -iE "chromium|moodchords|AndroidRuntime" | tail -40
  echo "FAILED: $2"; return 1
}
adb shell am start -W -n com.ashwin.moodchords/.MainActivity
look_for "vibe tonight" android-home
sleep 5 # let the offline copy finish saving
adb shell am force-stop com.ashwin.moodchords
adb shell svc wifi disable; adb shell svc data disable; sleep 4
adb shell am start -W -n com.ashwin.moodchords/.MainActivity
look_for "vibe tonight" android-offline
