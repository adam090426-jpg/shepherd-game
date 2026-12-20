# تطبيق Android (APK) — كردفان راعي الإبل

ده تطبيق صغير (TWA — Trusted Web Activity) بيفتح اللعبة من **GitHub Pages** في شاشة كاملة، بالعرض، وبأيقونة وش الراعي.
اللعبة نفسها ما جوه الـ APK: بيحمّلها من الموقع. عشان كدا **أي تحديث بترفعه للموقع بيوصل التطبيق براهو**، وما محتاج APK جديد إلا لو غيّرت الاسم أو الأيقونة أو الرابط.

كل البناء بيحصل في GitHub Actions — **ما محتاج تنزّل أي حاجة في جهازك**.

| الملف | شنو |
|---|---|
| `twa-manifest.template.json` | إعدادات التطبيق (الاسم، الألوان، بالعرض، standalone، الأيقونات). `__HOST__` وغيرها بتتملى براها |
| `generate.mjs` | بيولّد مشروع Android بـ Bubblewrap (`@bubblewrap/core`) من الرابط الحي |
| `../.github/workflows/build-android-apk.yml` | بيبني ويوقّع الـ APK ويرفعه |

الرابط بيتحسب من اسم الريبو: `https://USER.github.io/REPO/` (أو `https://USER.github.io/` لو الريبو اسمه `USER.github.io`).
لو عندك دومين خاص، اكتبه في خانة `site_url` لما تشغّل الـ workflow.

---

## 1) ابني الـ APK (من المتصفح)

**الطريقة أ — Release (الأسهل للتلفون):**
1. في صفحة الريبو: **Releases ← Draft a new release**.
2. في **Choose a tag** اكتب `apk-v1.0.0` واختار **Create new tag**.
3. **Publish release**.
4. تبويب **Actions**: انتظر "Build Android APK" يخلص (~5–8 دقايق).
5. الـ `kordofan.apk` بيظهر في صفحة الـ Release. تقدر تنزّله من التلفون طوالي.

**الطريقة ب — تشغيل يدوي:**
**Actions ← Build Android APK ← Run workflow**. الـ APK بيكون في **Artifacts** تحت صفحة التشغيل (`kordofan-apk.zip` — فكّه).

> لازم الموقع يكون شغال (Deploy to GitHub Pages نجح)، لأن الأيقونة والإعدادات بتتنزّل منه.

## 2) ركّبه في التلفون (Android)
1. نزّل `kordofan.apk` وافتحه (من الإشعار أو من تطبيق الملفات).
2. Android بيقول إنو التطبيق من مصدر غير معروف: **الإعدادات ← اسمح من المصدر ده** (*Install unknown apps*) للمتصفح أو تطبيق الملفات، وارجع اضغط **تثبيت**.
3. **Play Protect** ممكن يقول «تطبيق غير معروف» أو يطلب فحصه. ده عادي لأي APK برّه Play Store: اختار **تثبيت على أي حال** (*Install anyway*). ولو سألك عن الفحص، الفحص ما بيضر.
4. لازم **Chrome** يكون في التلفون ومحدّث، لأن TWA بيشتغل بيه. لو مافي، التطبيق بيفتح في Custom Tab بشريط.

## 3) خلّي شريط العنوان يختفي (assetlinks.json)
أول ما تركّب، اللعبة بتفتح وفوقها **شريط رفيع فيه الرابط**. ده طبيعي لحدي ما Chrome يتأكد إنو التطبيق والموقع بتاعين نفس الزول، وكل حاجة بتشتغل عادي في الوقت ده.

الـ workflow بيطلّع **`assetlinks.json` جاهز بالبصمة** (SHA-256) في الـ Artifact، والبصمة مكتوبة كمان في صفحة التشغيل (Summary).
Chrome بيدوّره في **جذر الدومين** بالظبط:

```
https://USER.github.io/.well-known/assetlinks.json
```

- **لو الريبو اسمه `USER.github.io`:** ارفع الملف في `site/.well-known/assetlinks.json`
  (أو حطه في `android-twa/assetlinks.json` في ريبو المشروع الكامل — `make_release.js` بينسخه).
- **لو الموقع في `/REPO/` (العادي):** الملف لازم يكون في ريبو تاني اسمه **`USER.github.io`**:
  1. اعمل ريبو جديد Public اسمه `USER.github.io` (اسمك بالظبط).
  2. **Add file ← Create new file**، الاسم `.well-known/assetlinks.json`، والصق المحتوى.
  3. أعمل ملف فاضي اسمه `.nojekyll` في نفس الريبو (عشان GitHub ما يخبّي فولدر `.well-known`).
  4. **Settings ← Pages ← Deploy from a branch ← main / root**.
  5. اتأكد إنو الرابط بيفتح في المتصفح. بعدها اقفل التطبيق وافتحه تاني، أو امسح بيانات Chrome لو الشريط لسه ظاهر.

## 4) مفتاح التوقيع (مهم لو حتبني نسخ جديدة)
- **بدون Secrets:** كل تشغيل بيعمل مفتاح جديد. التطبيق بيشتغل، بس:
  - **كل APK جديد لازم تمسح القديم قبل ما تركّبه** (Android بيرفض التحديث بمفتاح مختلف).
  - البصمة في assetlinks.json لازم تتبدّل.
  - لو بتبني مرة واحدة بس، ده كفاية.
- **بمفتاح ثابت (أحسن):** اعمل المفتاح مرة واحدة في **GitHub Codespaces** (من المتصفح، فيه Java):
  1. في الريبو: **Code ← Codespaces ← Create codespace**. في الـ Terminal اكتب:
     ```
     keytool -genkeypair -keystore android.keystore -alias kordofan -keyalg RSA -keysize 2048 -validity 10000
     base64 -w0 android.keystore > keystore.txt
     ```
     هو بيسألك عن كلمة سر، فاحفظها. وبعدها افتح `keystore.txt` وانسخ كل اللي فيه.
  2. **Settings ← Secrets and variables ← Actions ← New repository secret** وضيف:
     - `ANDROID_KEYSTORE_BASE64`: محتوى keystore.txt
     - `ANDROID_KEYSTORE_PASSWORD`: كلمة السر
     - `ANDROID_KEY_ALIAS`: `kordofan`
     - `ANDROID_KEY_PASSWORD`: نفس كلمة السر (لو ما ختيت واحدة مختلفة)
  3. نزّل `android.keystore` واحفظه في مكان آمن. لو ضاع ما بتقدر تحدّث نفس التطبيق.
     **ما ترفعه في الريبو**، وبعداك امسح الملفين والـ Codespace.
  بعد كدا البصمة ثابتة، وassetlinks.json بيتعمل مرة واحدة.

## تفاصيل
- الإصدار: `apk-vX.Y.Z` هو اسم النسخة. رقم البناء الداخلي (versionCode) = رقم تشغيل الـ workflow، وبيزيد براهو.
- Package: `io.github.USER.kordofan` (مكتوب في الـ Summary). لو غيّرته، ده تطبيق تاني.
- الـ Bubblewrap مثبّت على النسخة `@bubblewrap/core 1.28.1`. المشروع بيتعمل من القالب بتاعه بـ compileSdk 36 و minSdk 24 (Android 7+).
- جرّب محلياً (اختياري، للمطورين):
  ```
  cd android-twa && npm install
  TWA_OWNER=user TWA_REPO=repo node generate.mjs
  ```
  بيعمل `build/project`، بس البناء نفسه محتاج JDK 17 و Android SDK.
