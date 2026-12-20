# معمارية Sabboura (سبورة)

## 1. الطبقات والفصل بين المسؤوليات

| الطبقة | المسؤولية | المصدر |
|--------|-----------|--------|
| `capabilities.js` | قياس قدرات المتصفح والجهاز والأداء ديناميكياً | المتصفح |
| `plan.js` | حدود تجارية فقط (ثوانٍ/دقائق/علامة مائية/جودة) | Worker + D1 |
| `quality.js` | تحديد الجودة 720p / 1080p | plan + capabilities |
| `audio.js` | رفع/تشغيل الصوت والتزامن | المتصفح |
| `text.js` | إدارة النص والكلمات | الواجهة |
| `engine.js` | محرك الرسم (Scene/Elements) مستقل عن SVG | خالص |
| `recorder.js` | التسجيل + patchDuration | MediaRecorder |
| `CloudFallback` | معالجة سحابية عند عجز الجهاز | Cloudflare Worker |

## 2. المبادئ المحسومة (غير قابلة للكسر)

1. **فصل الخطة عن القدرة التقنية**:
   - حدود الخطة (8 ثوانٍ للمجاني، 410 دقيقة للمonthly...) تجارية.
   - قدرة الجهاز تقنية ويتم قياسها أثناء التشغيل.
   - الصيغة: `actualMaxSec = min(plan.maxSec, device.safeMaxSec, audio.duration)`.

2. **لا ربط ثابت بـ RAM أو نوع الهاتف**:
   - لا نرفض الفيديو بسبب جهاز قديم.
   - نقيس الأداء الفعلي ونختبر المتصفح (`MediaRecorder.isTypeSupported`, `captureStream`, إلخ).

3. **CloudFallback بدلاً من الرفض**:
   - إن لم يستطع الجهاز معالجة فيديو طويل بأمان → رفع الصوت/المشاهد للخادم وإرجاع MP4 جاهز.

4. **مستويات الجودة**:
   - 720p: متاح للجميع وفق الخطة.
   - 1080p: `plan.allow1080 && device.can1080 && duration <= safe1080Sec`.

5. **دعم متعدد المتصفحات**:
   - Chrome Android (أولوية 1)، Safari iOS (أولوية 2)، سطح المكتب.
   - فحص صيغ الصوت والفيديو والتصدير والمشاركة لكل متصفح.

6. **تقسيم MediaRecorder ليس حلاً نهائياً**:
   - أي تقسيم يجب أن يضمن عدم فقدان الصوت أو الإطارات أو التزامن.
   - إن لم نضمن الدمج الآمن → ننتقل مباشرة إلى CloudFallback.

7. **ممنوع FFmpeg.wasm**:
   - يستهلك ذاكرة A11 ويعلّق الجهاز.
   - نعتمد MediaRecorder + `patchDuration(arrayBuffer, durationMs)` لإصلاح `mvhd/tkhd/mdhd/mehd`.

## 3. عقود المحرك (Engine Contracts)

- `Scene { id, text, startTime, endTime, elements: [...] }`
- كل عنصر: `{ type, data, startPct, endPct, draw(localP, ctx) }`
- المحرك لا يعرف كيف يرسم SVG؛ كل عنصر مسؤول عن رسمه.
- العقود العامة:
  - `window.tl = { restart() }`
  - `window.resetBoardText()`
  - `window.boardLines`
  - `render()`

## 4. الكانفاس والنص
- 1280×720 (16:9) كأساس.
- `measureText()` + auto-wrap + تصغير تلقائي للخط عند تجاوز الحدود.

## 5. ترتيب السكربتات في app.html
`capabilities.js → plan.js → quality.js → audio.js → engine.js → text.js → recorder.js`

## 6. قواعد الكود
- كل ملف ≤ 50 سطراً (لتسهيل النسخ على الهاتف).
- لا `import` في `<script>` عادي (استخدم UMD أو `type="module"`).
- تغليف `document.fonts.ready` بـ `try/catch`.
- أسماء متغيرات فريدة عبر الملفات (لا تكرار `const audioPlayer`).
- اختبار بعد كل خطوة قبل الانتقال.

## 7. المراحل
- **Phase A (الحالية)**: مشاهد + كلمات متتابعة + قلم يتبع الكلمة.
- **Phase B (القادمة)**: مكتبة SVG + رسم تدريجي + `getPointAtLength()`.
- **Phase C (لاحقاً)**: ربط ذكي (كلمة→رسم) + محرر Timeline + AI.
