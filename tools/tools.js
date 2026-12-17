/* Techno Fact tools: one list for the hub page, the tool switcher and the "other tools" links. */
(function () {
  var CATS = [
    ['convert', 'تحويل الملفات'],
    ['security', 'أمان وخصوصية'],
    ['ai', 'ذكاء اصطناعي'],
    ['dev', 'للمبرمجين والمصممين'],
    ['daily', 'أدوات يومية']
  ];
  var TOOLS = [
    ['image-to-pdf', 'convert', 'تحويل الصور إلى PDF', 'اجمع صورك في ملف PDF واحد بالترتيب الذي تريده'],
    ['pdf-to-image', 'convert', 'تحويل PDF إلى صور', 'استخرج صفحات PDF كصور JPG أو PNG'],
    ['pdf-merge-split', 'convert', 'دمج وتقسيم PDF', 'ادمج عدة ملفات PDF أو استخرج صفحات منها'],
    ['image-converter', 'convert', 'تحويل وضغط الصور', 'حوّل بين JPG وPNG وWebP وصغّر حجم الصورة'],
    ['scam-message-checker', 'security', 'فاحص رسائل الاحتيال', 'اكشف علامات النصب في أي رسالة وصلتك'],
    ['link-checker', 'security', 'هل هذا الرابط مشبوه؟', 'افحص أي رابط قبل أن تضغط عليه'],
    ['password-leak-checker', 'security', 'هل تسرّبت كلمة سري؟', 'اعرف إن ظهرت كلمة سرك في تسريبات'],
    ['password-checker', 'security', 'فاحص قوة كلمة السر', 'كم يحتاج المخترق لتخمين كلمتك'],
    ['password-generator', 'security', 'مولّد كلمات السر', 'كلمة سر قوية وعشوائية بضغطة زر'],
    ['security-checklist', 'security', 'قائمة فحص أمان حساباتك', 'اعرف نسبة حماية حساباتك وما ينقصها'],
    ['privacy-check', 'security', 'ماذا تعرف المواقع عنك؟', 'شاهد ما يراه أي موقع عن جهازك ومتصفحك'],
    ['security-answers', 'security', 'مولّد إجابات أسئلة الأمان', 'إجابات عشوائية لا يخمّنها أحد'],
    ['prompt-generator', 'ai', 'مولّد البرومبتات', 'برومبت مرتب لأي مهمة بالذكاء الاصطناعي'],
    ['prompt-library', 'ai', 'مكتبة البرومبتات', 'برومبتات جاهزة ومجرّبة، انسخ واستخدم'],
    ['json-formatter', 'dev', 'منسّق JSON', 'رتّب وافحص واختصر بيانات JSON'],
    ['encoder', 'dev', 'Base64 والروابط وUUID', 'ترميز وفك ترميز Base64 والروابط، وتوليد UUID'],
    ['color-contrast', 'dev', 'فاحص الألوان والتباين', 'هل النص مقروء على الخلفية؟ مع أكواد الألوان'],
    ['qr-generator', 'daily', 'مولّد رمز QR', 'لرابط أو نص أو شبكة واي فاي']
  ];
  window.TF_TOOLS = { cats: CATS, tools: TOOLS };
  var here = (location.pathname.match(/tools\/([^\/]+)\//) || [])[1];
  var nav = document.getElementById('tnav');
  if (nav) {
    var sel = '<label class="sr" for="tsel">انتقل إلى أداة</label><select id="tsel" class="tsel"><option value="../">كل الأدوات</option>' +
      CATS.map(function (c) {
        return '<optgroup label="' + c[1] + '">' + TOOLS.filter(function (t) { return t[1] === c[0]; }).map(function (t) {
          return '<option value="../' + t[0] + '/"' + (t[0] === here ? ' selected' : '') + '>' + t[2] + '</option>';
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
      return '<a href="../' + t[0] + '/"><b>' + t[2] + '</b><small>' + t[3] + '</small></a>';
    }).join('') + '<a href="../"><b>كل الأدوات (' + TOOLS.length + ')</b><small>تصفّح الأدوات حسب القسم</small></a>';
  }
})();
