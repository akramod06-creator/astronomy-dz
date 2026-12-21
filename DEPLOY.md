# نشر Astronomy DZ بدون سيرفر محلي

## 1) GitHub Pages (مباشر للناس)
1. ارفع المشروع إلى GitHub.
2. اجعل الفرع الرئيسي `main` أو `master`.
3. من إعدادات المستودع: `Settings > Pages` اختر `GitHub Actions`.
4. الملف `.github/workflows/deploy-pages.yml` سينشر التطبيق تلقائيًا بعد كل `push`.
5. الرابط النهائي سيكون بصيغة:
   `https://USERNAME.github.io/REPO/`

## 2) Netlify (بديل سريع)
1. اربط المستودع بـ Netlify.
2. إعدادات النشر جاهزة مسبقًا عبر `netlify.toml`.
3. سيكون لك رابط مباشر قابل للمشاركة فور النشر.

## 3) استرجاع صوت المعلق الوثائقي (HamedNeural) على الرابط العام
- ملف `api/tts.py` و`tts_engine.py` و`requirements.txt` و`render.yaml` جاهزة للنشر المجاني على **Vercel** أو **Render** لتشغيل صوت `ar-SA-HamedNeural` الوثائقي عبر `/api/tts`.
- **على Vercel (الأسرع)**:
  1. ادخل إلى `vercel.com` ← **Add New Project** ← اختر مستودع `astronomy-dz` ← **Deploy**.
  2. ستحصل على رابط مثل `https://astronomy-dz.vercel.app`.
- **على Render (بديل)**:
  1. ادخل إلى `render.com` ← **New Web Service** أو **Blueprint** ← اختر مستودع `astronomy-dz` (يقرأ `render.yaml` تلقائياً).
- **لربطه بالرابط العام على GitHub Pages**:
  - افتح الرابط بإضافة `?tts_api=https://YOUR-APP.vercel.app` مرة واحدة في المتصفح، أو ضع الرابط في `PUBLIC_NEURAL_TTS_BASE` داخل `ai/text-to-speech.js` (و`mobile-web/ai/text-to-speech.js`) ثم ارفعه.

## 4) Offline بعد أول زيارة
- تم تفعيل `Service Worker` و`manifest.webmanifest`.
- بعد أول تحميل ناجح، يمكن فتح الصفحات الأساسية حتى بدون إنترنت.

## ملاحظة مهمة
- فتح `index.html` مباشرة من `file://` قد يقيّد بعض الميزات الحديثة (خاصة WebAudio/Modules/Service Worker).
- الأفضل دائمًا رابط نشر فعلي (GitHub Pages أو Netlify).

