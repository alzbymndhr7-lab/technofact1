/* Techno Fact tools: one list for the hub page, the tool switcher and the "other tools" links. */
(function () {
  var CATS = [
    ['organize', 'تنظيم PDF'],
    ['optimize', 'تحسين PDF'],
    ['convert', 'تحويل PDF والصور'],
    ['edit', 'تعديل PDF'],
    ['protect', 'حماية PDF'],
    ['security', 'أمان الحسابات'],
    ['ai', 'ذكاء اصطناعي'],
    ['dev', 'للمبرمجين والمصممين'],
    ['daily', 'أدوات يومية']
  ];
  // [id, category, title, description, path (optional)]
  var TOOLS = [
    ['merge-pdf', 'organize', 'دمج PDF', 'اجمع عدة ملفات PDF في ملف واحد بالترتيب الذي تريده', 'pdf-merge-split/?m=merge'],
    ['split-pdf', 'organize', 'تقسيم PDF', 'استخرج صفحات معيّنة، أو اجعل كل صفحة ملفاً منفصلاً', 'pdf-merge-split/?m=split'],
    ['organize-pdf', 'organize', 'تنظيم صفحات PDF', 'رتّب الصفحات بالسحب، واحذف ما لا تحتاجه، وأضف صفحات فارغة'],
    ['rotate-pdf', 'organize', 'تدوير PDF', 'دوّر كل الصفحات أو صفحات معيّنة فقط'],
    ['compress-pdf', 'optimize', 'ضغط PDF', 'صغّر حجم الملف بثلاثة مستويات، وشاهد كم وفّرت'],
    ['repair-pdf', 'optimize', 'إصلاح PDF', 'أصلح ملفاً تالفاً أو لا يفتح، واستعد ما يمكن منه'],
    ['image-to-pdf', 'convert', 'JPG إلى PDF', 'حوّل الصور إلى ملف PDF واحد، مع الترتيب والهوامش'],
    ['pdf-flow', 'convert', 'صور إلى PDF مضغوط', 'اجمع صورك في ملف واحد واضغطه في نفس المكان، بدون تنزيل ورفع بين الخطوتين'],
    ['pdf-to-image', 'convert', 'PDF إلى JPG', 'حوّل صفحات PDF إلى صور JPG أو PNG بالدقة التي تريدها'],
    ['pdf-to-text', 'convert', 'PDF إلى نص', 'استخرج النص من الملف بصيغة TXT أو Markdown'],
    ['word-to-pdf', 'convert', 'Word إلى PDF', 'حوّل ملفات docx إلى PDF بدون برنامج Word'],
    ['excel-to-pdf', 'convert', 'Excel إلى PDF', 'حوّل جداول xlsx وcsv إلى صفحات PDF مرتبة'],
    ['pdf-to-word', 'convert', 'PDF إلى Word', 'استخرج نص الملف إلى مستند Word قابل للتعديل'],
    ['html-to-pdf', 'convert', 'HTML إلى PDF', 'الصق كود HTML أو نصاً وحوّله إلى PDF مرتب'],
    ['scan-to-pdf', 'convert', 'مسح بالكاميرا إلى PDF', 'صوّر أوراقك بالجوال وحسّن وضوحها واجمعها في ملف'],
    ['ocr', 'convert', 'استخراج النص من الصور (OCR)', 'حوّل صورة أو ملفاً ممسوحاً إلى نص عربي قابل للنسخ'],
    ['image-converter', 'convert', 'تحويل وضغط الصور', 'حوّل بين JPG وPNG وWebP وصغّر حجم الصورة'],
    ['page-numbers', 'edit', 'أرقام الصفحات', 'رقّم الصفحات بالعربي أو الإنجليزي، في المكان الذي تختاره'],
    ['watermark-pdf', 'edit', 'علامة مائية', 'أضف نصاً أو شعاراً على كل الصفحات، بالشفافية والزاوية التي تريدها'],
    ['edit-pdf', 'edit', 'تعديل PDF', 'أضف نصاً عربياً أو صورة، أو غطِّ كلمة خاطئة بالأبيض'],
    ['crop-pdf', 'edit', 'قص PDF', 'حدّد الجزء الذي تريده وأزل الهوامش الزائدة'],
    ['sign-pdf', 'edit', 'توقيع PDF', 'ارسم توقيعك أو اكتبه بخط عربي، وضعه في أي مكان'],
    ['protect-pdf', 'protect', 'حماية PDF بكلمة سر', 'تشفير AES-256 مع منع الطباعة والنسخ'],
    ['unlock-pdf', 'protect', 'فك حماية PDF', 'أزل كلمة السر والقيود من ملف تملكه'],
    ['redact-pdf', 'protect', 'تعتيم PDF', 'أخفِ المعلومات الحساسة وتُحذف فعلياً من الملف'],
    ['compare-pdf', 'protect', 'مقارنة ملفي PDF', 'اعرف ما أُضيف وما حُذف بين نسختين من المستند'],
    ['scam-message-checker', 'security', 'فاحص رسائل الاحتيال', 'اكشف علامات النصب في أي رسالة وصلتك'],
    ['link-checker', 'security', 'هل هذا الرابط مشبوه؟', 'افحص أي رابط قبل أن تضغط عليه'],
    ['password-leak-checker', 'security', 'هل تسرّبت كلمة سري؟', 'اعرف إن ظهرت كلمة سرك في تسريبات'],
    ['password-checker', 'security', 'فاحص قوة كلمة السر', 'كم يحتاج المخترق لتخمين كلمتك'],
    ['password-generator', 'security', 'مولّد كلمات السر', 'كلمة سر قوية وعشوائية بضغطة زر'],
    ['security-checklist', 'security', 'قائمة فحص أمان حساباتك', 'اعرف نسبة حماية حساباتك وما ينقصها'],
    ['privacy-check', 'security', 'ماذا تعرف المواقع عنك؟', 'شاهد ما يراه أي موقع عن جهازك ومتصفحك'],
    ['temp-mail', 'security', 'بريد مؤقت', 'عنوان جاهز بدون تسجيل، يستقبل كود التفعيل ويحمي بريدك الحقيقي'],
    ['security-answers', 'security', 'مولّد إجابات أسئلة الأمان', 'إجابات عشوائية لا يخمّنها أحد'],
        ['ai-pdf', 'ai', 'تلخيص وترجمة PDF', 'جهّز نص الملف مع طلب جاهز لتلخيصه أو ترجمته في Claude أو ChatGPT'],
['prompt-generator', 'ai', 'مولّد البرومبتات', 'برومبت مرتب لأي مهمة بالذكاء الاصطناعي'],
    ['prompt-library', 'ai', 'مكتبة البرومبتات', 'برومبتات جاهزة ومجرّبة، انسخ واستخدم'],
    ['json-formatter', 'dev', 'منسّق JSON', 'رتّب وافحص واختصر بيانات JSON'],
    ['encoder', 'dev', 'Base64 والروابط وUUID', 'ترميز وفك ترميز Base64 والروابط، وتوليد UUID'],
    ['color-contrast', 'dev', 'فاحص الألوان والتباين', 'هل النص مقروء على الخلفية؟ مع أكواد الألوان'],
    ['cv-maker', 'daily', 'تصميم سيرة ذاتية', '540 نموذجاً: للشركات العالمية، فاخرة بصورتك، وللسوشال ميديا. PDF وصورة وطباعة'],
    ['qr-generator', 'daily', 'مولّد رمز QR', 'لرابط أو نص أو شبكة واي فاي']
  ];
  function href(t){ return t[4] || (t[0] + '/'); }
  window.TF_TOOLS = { cats: CATS, tools: TOOLS, href: href };
  var folder = (location.pathname.match(/tools\/([^\/]+)\//) || [])[1], mq = (location.search.match(/[?&]m=(\w+)/) || [])[1];
  var here = (TOOLS.filter(function (t) { return href(t).split('/')[0] === folder && (!t[4] || !mq || t[4].indexOf('m=' + mq) > -1); })[0] || [folder])[0];
  var nav = document.getElementById('tnav');
  if (nav) {
    var sel = '<label class="sr" for="tsel">انتقل إلى أداة</label><select id="tsel" class="tsel"><option value="../">كل الأدوات</option>' +
      CATS.map(function (c) {
        return '<optgroup label="' + c[1] + '">' + TOOLS.filter(function (t) { return t[1] === c[0]; }).map(function (t) {
          return '<option value="../' + href(t) + '"' + (t[0] === here ? ' selected' : '') + '>' + t[2] + '</option>';
        }).join('') + '</optgroup>';
      }).join('') + '</select><a href="../">كل الأدوات</a>';
    nav.innerHTML = sel;
    document.getElementById('tsel').addEventListener('change', function () { location.href = this.value; });
  }
  var more = document.getElementById('tmore');
  if (more) {
    var cur = TOOLS.filter(function (t) { return t[0] === here; })[0];
    var same = TOOLS.filter(function (t) { return t[0] !== here && cur && t[1] === cur[1]; });
    var others = TOOLS.filter(function (t) { return t[0] !== here && (!cur || t[1] !== cur[1]); });
    more.innerHTML = same.concat(others).slice(0, 6).map(function (t) {
      return '<a href="../' + href(t) + '"><b>' + t[2] + '</b><small>' + t[3] + '</small></a>';
    }).join('') + '<a href="../"><b>كل الأدوات (' + TOOLS.length + ')</b><small>تصفّح الأدوات حسب القسم</small></a>';
  }
})();
