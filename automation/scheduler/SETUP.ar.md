# ربط الجدولة بفيسبوك وإنستغرام (مرة وحدة بس)

> مهم: المفتاح اللي رح تطلّعه بيعطي صلاحية النشر على صفحتك. **لا تبعته لحدا ولا تلصقه بالمحادثة** — بتحطه بس بأسرار GitHub (الخطوة 6).

## قبل ما تبلّش
- حساب إنستغرام @technofact.jo لازم يكون **احترافي** (Business أو Creator).
- ومربوط بصفحة تكنو فاكت: من الصفحة ← الإعدادات ← الحسابات المرتبطة ← Instagram.

## 1. اعمل التطبيق
1. افتح developers.facebook.com وادخل بحسابك اللي بيدير الصفحة ← **My Apps** ← **Create App**.
2. اسم التطبيق: `Techno Fact Scheduler`، وإيميلك.
3. لما يسألك عن الاستخدام (Use cases) اختار:
   - **Manage everything on your Page**
   - **Manage messaging & content on Instagram**
4. إذا سألك عن Business portfolio اختار صفحتك أو «لا أريد ربطه الآن»، وكمّل حتى ينعمل التطبيق.
5. خلّي التطبيق بوضع **Development** — ما في داعي تنشره ولا تقدّمه للمراجعة، لأنه لحساباتك إنت بس.

## 2. فعّل الصلاحيات
من لوحة التطبيق ← **Use cases** ← افتح كل واحد ← **Customize** وتأكد إنه هدول مضافين:
`pages_show_list` · `pages_read_engagement` · `pages_manage_posts` · `instagram_basic` · `instagram_content_publish` · `business_management`

## 3. طلّع مفتاح مؤقت
1. افتح **Graph API Explorer** (developers.facebook.com/tools/explorer).
2. فوق على اليمين: اختار تطبيقك من **Meta App**.
3. من **Permissions** ضيف الصلاحيات الست اللي فوق.
4. اضغط **Generate Access Token**، ووافق، واختار صفحة تكنو فاكت وحساب الإنستا لما يسألك.

## 4. حوّله لمفتاح طويل
1. اضغط على أيقونة **ⓘ** جنب المفتاح ← **Open in Access Token Tool**.
2. تحت اضغط **Extend Access Token** وانسخ المفتاح الجديد.
3. ارجع للـ Explorer، الصق المفتاح الجديد بخانة Access Token، واكتب بخانة الطلب:
   `me/accounts?fields=name,id,access_token`
   واضغط **Submit**.
4. رح يطلع اسم صفحتك ومعه:
   - `id` ← هذا **رقم الصفحة** (FB_PAGE_ID)
   - `access_token` ← هذا **مفتاح الصفحة** (META_PAGE_TOKEN) — مفتاح ما بينتهي طالما ما غيّرت كلمة السر أو شلت الصلاحيات.

## 5. رقم حساب الإنستغرام
بنفس الـ Explorer اكتب (حط رقم الصفحة مكان PAGE_ID):
`PAGE_ID?fields=instagram_business_account`
وانسخ الرقم اللي جوا `instagram_business_account` ← هذا **IG_USER_ID**.

## 6. حط الثلاثة بأسرار GitHub
1. افتح github.com/alzbymndhr7-lab/technofact1 ← **Settings** ← **Secrets and variables** ← **Actions**.
2. **New repository secret** ثلاث مرات:
   | Name | Secret |
   |---|---|
   | `META_PAGE_TOKEN` | مفتاح الصفحة |
   | `FB_PAGE_ID` | رقم الصفحة |
   | `IG_USER_ID` | رقم الإنستغرام |

## 7. جرّب
1. من الريبو ← **Actions** ← **social-scheduler** ← **Run workflow**. لازم يطلع ✓ أخضر.
2. من لوحة التحكم ← **الجدولة**: جدول منشور نصي لفيسبوك بعد 15 دقيقة، وصورة للاثنين.
3. لما ينزلوا ويطلعوا «✓ نُشر»، جرّب ريل. إذا كله تمام، بتقدر توقف Metricool.

## إذا طلع خطأ
- «انتهت صلاحية مفتاح Meta» ← أعد الخطوات 3–4 وحدّث `META_PAGE_TOKEN`.
- «لا يملك صلاحية» ← ارجع للخطوة 2 وتأكد من الصلاحيات، وبعدين الخطوة 3 من جديد.
- «تعذّر على Meta قراءة الملف» ← تأكد إن الفيديو MP4 عمودي وأقل من 90 ثانية.
