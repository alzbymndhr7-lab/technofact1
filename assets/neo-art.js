/* Techno Fact: picks a category and a card picture for every article.
   Shared by the browser (home, header) and by automation/article-page.mjs (p/index.html). */
(function (g) {
  var RULES = [
    ['ai', ['ai', 'openai', 'ai-agents', 'chatgpt', 'ai-safety', 'gemini', 'claude', 'anthropic']],
    ['news', ['news', 'cybersecurity', 'eu', 'outage', 'regulation', 'starlink', 'nvidia', 'chips', 'bitcoin', 'china']],
    ['sec', ['security', 'privacy', 'malware', 'scams', 'phishing', 'passwords', 'encryption', 'account-recovery', 'data-breach']],
    ['phone', ['android', 'iphone', 'ios', 'samsung', 'whatsapp', 'storage', 'battery', 'photos']]
  ];
  var POOL = { ai: ['aichip', 'chip', 'vr'], news: ['cloud', 'code', 'quantum', 'chip'], sec: ['shield', 'code', 'phone4', 'cloud'], phone: ['phone2', 'phone1', 'phone3', 'phone4'], tips: ['laptop', 'code', 'cloud'] };
  var NAMES = { ai: ['الذكاء الاصطناعي', 'AI'], sec: ['الأمن السيبراني', 'Security'], phone: ['الهواتف', 'Phones'], news: ['الأخبار', 'News'], tips: ['نصائح تقنية', 'Tips'] };
  function cat(p) {
    var t = p.tags || [];
    for (var i = 0; i < RULES.length; i++) if (t.some(function (x) { return RULES[i][1].indexOf(x) > -1; })) return RULES[i][0];
    return 'tips';
  }
  /* oldest first, so an article keeps its picture when newer ones are added */
  function assign(posts) {
    var n = {}, last = [], map = {};
    posts.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)) || String(a.slug).localeCompare(String(b.slug)); }).forEach(function (p) {
      var c = cat(p), pool = POOL[c], im, k = 0;
      do { n[c] = (n[c] || 0) + 1; im = pool[(n[c] - 1) % pool.length]; } while (last.slice(-3).indexOf(im) > -1 && ++k < 5);
      last.push(im); map[p.slug] = im;
    });
    return map;
  }
  g.NeoArt = { cat: cat, assign: assign, names: NAMES };
})(typeof globalThis !== 'undefined' ? globalThis : window);
