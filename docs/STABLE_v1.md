# نسخة مستقرة — Sabboura v1 (Pen & Hand Engine)

**التاريخ:** [اكتب التاريخ هنا]
**المستوى:** نقطة استقرار معتمدة قبل مكتبة الرسومات المتخصصة.

## ما تم اعتماده
- الكتابة العربية RTL تدريجية بخط Aref Ruqaa مع هامش آمن.
- يد وقلم واقعيان بحجم متناسب (scale 0.78)، يتبعان مسار SVG الفعلي عبر `getPointAtLength`.
- دعم المشاهد المركّبة (`type: 'composite'`) بعناصر متعددة (نص، دائرة، سهم) في سبورة كاملة.
- انتقال سلس للقلم بين العناصر (`smoothstep`) دون اختفاء.
- مزامنة دقيقة مع الصوت (`audio.currentTime`) دون قفزات.
- تصدير 30 FPS موحّد للمعاينة والتسجيل (`FRAME_MS = 33`، `captureStream(30)`، `videoBitsPerSecond: 2500000`).
- إصلاح ترويسة MP4 عبر `patchDuration` لضمان عرض المدة الصحيحة على أندرويد.
- علامة مائية `Sabboura` لخطة FREE.

## العقود المحفوظة
`window.tl`, `window.render`, `window.boardLines`, `resetBoardText`,
`SabbouraPlan`, `SabbouraAudio`, `SabbouraDraw`, `SabbouraSvg`, `SabbouraShapes`,
`SabbouraPen`, `SabbouraWatermark`, `SabbouraCap`, `SabbouraQuality`,
`SabbouraMp4`, `SabbouraRecorder`, `SabbouraText`, `SabbouraDemo`.

## الاختبارات المعتمدة
- [x] تشغيل المشهد التجريبي (نص + دائرة + سهم) في المعاينة.
- [x] تسجيل بدون صوت والتحقق من ظهور العناصر الثلاثة واليد في MP4.
- [x] تسجيل مع صوت والتحقق من التزامن والمدة الصحيحة.
- [x] فتح MP4 في معرض الهاتف بنجاح.

## المرحلة التالية
مكتبة الرسومات المتخصصة متعددة المجالات (علمية، تسويقية، تقنية، تاريخية، إدارية، عامة)،
مع الحفاظ على إمكانية تطوير محرك اليد والقلم مستقبلاً دون إعادة البناء.
