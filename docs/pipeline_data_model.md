# Pipeline Data Model — Sabboura V3

## `SceneV2`
- `id`, `schemaVersion: 1`, `type: 'composite'` (إلزامي)
- `order`, `concept`, `narrationText`, `sourceRefs`, `elements`, `layout`
- اختياري: `locked`, `userEdits`, `legacySource`
- ⚠️ لا يحتوي `startMs/endMs` — الزمن المطلق مسؤولية `Timeline`.

## `ElementV2`
الأنواع المسموحة: `text`, `svg`, `image`, `diagram`, `highlight`.
- `id`, `type`, `data`, `startPct` (0..1), `endPct` (0..1), `endPct > startPct`
- `box {x,y,w,h}`, `entrance`, `semantic`, `zIndex`

## `MaterialBundle` (المدخلات)
`text`, `audio?`, `images[]`, `userHints?`, `consent`.

## `ImageAsset`
`id` ثابت، `order`، `sha256`، `width/height`، `blobKey` (IndexedDB MVP) أو `r2Key` مستقبلاً.

## `Timeline`
المصدر الوحيد للزمن المطلق:
`scenes: [{sceneId, startMs, endMs, elements: [{elementId, startMs, endMs}]}]`

## `AnalysisResult`
`provider`, `language`, `imageInsights`, `textSegments`, `audioTextAlignment?`, `suggestedShapes`, `confidence`.

## `EntitlementToken`
JWT موقّع من الخادم: `sub`, `plan`, `entitlements {maxSec, maxQuality, watermark, dailyVideos, aiCallsPerDay}`, `exp`.

## قواعد أساسية
- التحقق من الصلاحيات على الخادم إلزامي للعمليات المحمية.
- `render_tickets` تمنع الخصم المزدوج (idempotency).
- محاذاة الصوت: التشابه النصي ≠ ثقة المحاذاة الزمنية ≠ الدقة الفعلية.
