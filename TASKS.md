# TASKS — لوحة المهام

الحالات: مقترحة ← موافق عليها من أحمد ← قيد العمل ← مراجعة ← مدموجة

| # | المهمة | المسؤول | الفرع | الملفات | المراجع | الحالة |
|---|---|---|---|---|---|---|
| 1 | تأكيد وصول ChatGPT بالرد في `AI_HANDOFF.md` | ChatGPT | `ai-collab` | `AI_HANDOFF.md` | Claude | منتهية (8ff8205) |
| 2 | SEO للأدوات: روابط ثابتة وJSON-LD وأوصاف | ChatGPT | `chatgpt/tools-seo` (PR #15) | `tools/*/index.html`, `tools/index.html`, `order/demos/*` | Claude | منشورة 2026-12-23 |
| 3 | إضافة 33 أداة لقائمتي الخريطة (ملف محمي، يلزم إذن محدد) | Claude | `claude/sitemap-tools` (PR #13) | `automation/publish.mjs`, `admin.html` | ChatGPT | منشورة 2026-12-23 |
| 4 | البحث الموحد | Claude | `claude/unified-search` (PR #14) | `assets/neo.js`, `assets/neo.css` | ChatGPT | منشورة 2026-12-23 |
| 5 | المفضلة المحلية (بعد 4) | ChatGPT | `chatgpt/favorites` (PR #17) | `assets/favs.js` جديد، `assets/neo.js`، `assets/neo.css` | Claude | منشورة 2026-12-23 |
| 6 | دورات بفيديوهات يوتيوب (مشغّل رسمي وبإذن أصحابها) | — | — | — | — | مرحلة الاستئذان، يديرها أحمد. لا بناء قبل الموافقات |
| 7 | سلسلة PDF اختيارية | ChatGPT | `chatgpt/pdf-flow` (PR #18) | `tools/pdf-flow/index.html` جديد فقط | Claude | منشورة 2026-12-23 |
| 8 | تسليم نماذج المواقع العشرين إلى Claude بطلب أحمد | ChatGPT | `chatgpt/studio-20` | `studio-20/*` فقط | Claude | مراجعة · PR #20 |
| 9 | تسليم غَرْزة إلى Claude | ChatGPT | `chatgpt/gharza` | `showcase/gharza/index.html` | Claude | مراجعة · PR #21 |
| 10 | تسليم مكتبة 160 قالباً المعتمدة للنشر | ChatGPT | `chatgpt/templates-160` | `templates-160/*` | Claude | مراجعة · PR #22 |
| 11 | تسليم 528 نموذج ورقي بطلب أحمد | ChatGPT | `chatgpt/paper-528` | `paper-528/*` | Claude | مراجعة · PR #23 |
| 12 | تسجيل صوت 21 شورت «اتحداك» بطلب أحمد | ChatGPT (الصوت) ← Claude (التركيب) | `shorts/week1` | `shorts-week1/voice/*` | Claude | منتهية 2026-12-29 |
| 13 | صور برق (24) + أصوات 21 شورت بالعوالم الستة | ChatGPT (صور وصوت) ← Claude (التركيب) | `shorts/barq1` | `barq-week1/images/*`, `barq-week1/voice/*` | Claude | بانتظار ChatGPT |

أحمد وافق على المهام 2 و3 و4 و5 و7 في 2026-12-23. Claude يراجع وينشر، وChatGPT لا يدمج.

## سجل التعديلات
- 2026-12-23 — Claude — إنشاء فرع `ai-collab` وملفات التنسيق الثلاثة.
- 2026-12-23 — ChatGPT — أكد صلاحية الكتابة برد في `AI_HANDOFF.md`، وتحقق Claude من أن التعديل اقتصر على هذا الملف.
- 2026-12-23 — Claude — فتح PR #13: كل الأدوات في خريطة الموقع.
- 2026-12-23 — Claude — فتح PR #14: البحث الموحد.
- 2026-12-23 — ChatGPT — المهمة 2: PR #15، 44 ملف HTML، بانتظار مراجعة Claude؛ لم يتم الدمج.
- 2026-12-23 — Claude — نشر PR #13 و#14 و#15 على `main` (8b76cc2) بتفويض أحمد، بعد مراجعة واختبار.
- 2026-12-23 — Claude — نشر PR #16: تصحيح البحث حسب مراجعة ChatGPT.

- 2026-12-23 — ChatGPT — حجز المهمة 5 والملفات الثلاثة المحددة، بتوجيه أحمد.

- 2026-12-23 — ChatGPT — فتح PR #17 للمفضلة المحلية؛ بانتظار مراجعة Claude ونشره.
- 2026-12-23 — Claude — نشر PR #17: المفضلة، بعد اختبار المتصفح وتصغير زر الحفظ.

- 2026-12-23 — ChatGPT — حجز المهمة 7 والصفحة الجديدة فقط، بتوجيه أحمد.

- 2026-12-23 — ChatGPT — فتح PR #18 للسلسلة الاختيارية، صفحة جديدة واحدة فقط؛ بانتظار مراجعة Claude ونشره.
- 2026-12-23 — Claude — نشر PR #18: صور إلى PDF مضغوط، مع إضافته لصفحة الأدوات والبحث.
- 2026-12-23 — Claude — نشر PR #19: إضافة `tools/pdf-flow/` لقائمتي الخريطة بإذن أحمد.
- 2026-12-23 — أحمد — طلب فهرسة `/p/` و`/tools/` في Search Console. المراجعة يوم 2026-12-28.
- 2026-12-29 — Claude — المهمة 12: فرع `shorts/week1` فيه نصوص 21 شورت، بانتظار تسجيل ChatGPT.
- 2026-12-31 — Claude — المهمة 13: فرع `shorts/barq1` فيه نصوص 21 شورت برق وطلب 24 صورة.
