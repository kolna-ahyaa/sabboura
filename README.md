# Sabboura (سبورة) - sabboura-sc

PWA عربي لصناعة فيديوهات Whiteboard Animation من الهاتف والمتصفح.

## الرؤية
تحويل (نص + صوت + صور لاحقاً) إلى فيديو سبورة بيضاء مرسومة تدريجياً بمزامنة صوت المعلم.

## الحالة
- Phase A (قيد التنفيذ): مشاهد + كلمات متتابعة + قلم يتبع الكلمة
- Phase B (لاحقاً): مكتبة SVG + رسم تدريجي بـ stroke-dashoffset
- Phase C (لاحقاً): ربط ذكي + Timeline + AI

## التقنيات
- HTML / CSS / JS خالص
- MediaRecorder + patchDuration (بلا FFmpeg.wasm)
- Cloudflare Pages / Workers / D1 / R2
- خطوط: Cairo + Aref Ruqaa

## المعمارية
راجع [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## التطوير محلياً
npx serve public
