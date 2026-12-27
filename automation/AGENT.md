# Techno Fact — auto-publishing instructions

These are the standing instructions for the scheduled task that publishes one article to
Techno Fact (تكنو فاكت) per run. The run's own message says which **category** to write.
The site owner asked for fully automatic publishing (no review), so quality and accuracy are on you.

## 1. Get ready
1. Work in a clone of `alzbymndhr7-lab/technofact1` (branch `main`). Pull the latest first.
2. Read `automation/history.json` (newest first) and `data/posts.json` so you never repeat a topic.
3. Make a scratch folder `automation/tmp/` (it is git-ignored).

## 1b. Find what people actually search for (do this EVERY run, before choosing the topic)
The owner wants every article to target real Google searches by Arab users, so it can rank in Google.
1. **Google autocomplete** — WebFetch these URLs (they return Google's live suggestions as JSON; URL-encode
   the Arabic): `https://suggestqueries.google.com/complete/search?client=firefox&hl=ar&gl=jo&q=<seed>`
   Use 6–10 seeds that fit the run's category, for example:
   - security: `كيف احمي حساب`, `كيف استرجع حساب`, `اختراق حساب`, `رسالة احتيال`, `تفعيل التحقق بخطوتين`, `<app name> مخترق`
   - news / pick: `كيف`, `طريقة`, `افضل تطبيق`, `مشكلة`, `حل مشكلة`, `ليش الموبايل`, `ما هو`, `شات جي بي تي`, `ايفون`, `سامسونج`, `واتساب`
   Also repeat 2–3 seeds with `gl=iq`, `gl=eg`, `gl=sy` and `gl=sa` (the owner's audience: Jordan, Iraq,
   Egypt, Syria and the Gulf).
2. **Google Trends** (optional, if it loads): WebFetch `https://trends.google.com/trending/rss?geo=JO`
   and the same with `geo=IQ`, `geo=EG`, `geo=SY`, `geo=SA`. In the owner's checks (Dec 2026) the tech
   trends in these countries were mostly phones (Samsung Galaxy, vivo, iPhone), iOS updates, phone
   overheating («حرارة»), Instagram and Google. A trending word is short (e.g. «حرارة»): turn it into the
   full question people ask by running it through autocomplete (e.g. «حرارة الايفون» → «حل مشكلة حرارة
   الايفون») and write the evergreen how-to, not just the news. Use only tech-related trends (apps, phones, AI, outages, scams, updates); ignore sports,
   celebrities and politics. If it does not load, continue with autocomplete only — never stop the run for it.
3. Choose ONE exact search phrase (the "target query") that: fits the run's category, was actually returned
   by autocomplete/Trends in this run, and is not already answered by an article on the site (check
   history.json and posts.json). Prefer long, specific questions ("كيف استرجع حساب فيسبوك بدون رقم الهاتف")
   over one-word topics.
4. Build the article around the target query:
   - The title contains the target query's main words naturally (≤ 65 characters).
   - The first paragraph answers the question directly in 1–2 sentences, then the article details it.
   - Use 3–5 related suggestions from autocomplete as `##` section headings or as a short
     `## أسئلة شائعة` section at the end (question as `###`, 2–3 sentence answer).
   - The excerpt is a one-line answer that includes the target query.
5. Add `"query":"<the target query>"` to post.json and to the history entry so later runs avoid it.
6. **If autocomplete does not load** (WebFetch is refused, waits for a permission nobody answers, or errors): do not
   retry it more than once and do NOT skip the run. Choose the target query with WebSearch instead: search 4–6 seeds
   and take a question that real pages and forums in the results show people asking. This replaces the "actually
   returned by autocomplete/Trends in this run" rule in step 3; the other rules still apply. Open pages through links
   that WebSearch returned. Say in the final report that autocomplete was not available.
Never invent search volumes or claim something "is the most searched" — just use the suggestions.

## 1c. Write what others got wrong or left out (owner's instruction, 25 Dec 2026)
Prefer questions where the existing Arabic pages are weak, and make the article better than them. Applies to
**pick** and **security** in every run; for **news**, use it to choose the angle.
1. Before settling on the target query, WebSearch it and open 2–3 of the Arabic pages that already answer it.
   Look for a real gap: wrong or outdated steps, codes or menus from another country, pages that contradict each
   other, a missing case (no phone number, older version, a phone bought abroad), nothing specific to Jordan or the region.
   If those pages already answer it well and you have nothing to add, choose another query.
2. Check the disputed point on the official source (the company's own site or help pages) and give the correct answer.
   If the official source does not say, write that plainly; never fill the gap from the weak pages.
3. Say the correction inside the article in a short, clear section: what is circulating, and what the official
   source says. Do not name or attack the other sites, and never claim others are wrong unless you verified it.
4. Local questions are the best gaps (Jordan first, then Iraq, Egypt, Syria, the Gulf): telecom operators, local apps
   and services, what works here and what does not. State which country each code, price or step is for.
5. Write short codes such as *178# between the invisible characters U+2066 and U+2069, otherwise they show reversed
   in Arabic text; escape the star in Markdown (`\*178#`). In the FIRST paragraph spell codes in words, because
   the Facebook post is made from it and drops the symbols * and #.
Model article: `content/know-my-number-zain-orange-umniah.ar.md` (many sites give Zain Iraq's code as Zain Jordan's;
the article gives the code from Zain Jordan's own site and explains the mix-up).
In the final report add one line: what gap this article fills.

## 2. Pick the topic by category
- **security** — how to protect, secure or recover your account on ONE social network or popular app per article. Pick the platform AND the angle (protect / recover hacked / privacy / scam messages / 2FA problems) from what autocomplete shows people search most for it.
  Rotate through this list in order, skipping any whose `topic` appears in the last 20 security
  entries of history; when all are used, start again with a different angle (e.g. "recover a hacked
  account", "privacy settings", "spot fake messages"):
  facebook, instagram, whatsapp, tiktok, snapchat, x (twitter), telegram, youtube, gmail, linkedin,
  messenger, discord, apple-id, microsoft-account, google-account, paypal, steam, threads, signal, outlook.
  Use `topic` = the list key. Steps must match the app's CURRENT menus: check the platform's official
  help pages with WebSearch/WebFetch before writing; if you cannot confirm a menu path, describe it
  generally instead of inventing one.
- **news** — the most important technology news of the last 24–48 hours that is not already covered
  on the site. Prefer the story people are searching for (Trends / autocomplete, e.g. an outage, an
  update, a scam wave); use the search phrase people use in the title. Search the web (several searches), open the original sources, and write an explainer:
  what happened, why it matters to an Arab reader, what to do about it. Never invent facts, numbers,
  quotes or dates. End with a `## المصادر` section listing the links you actually opened.
  `topic` = a short latin key for the story (e.g. `ios-27-release`).
- **pick** — a practical, evergreen tech question that Arab users are searching for right now (from step 1b — the target query decides the topic), useful to Arab readers (apps,
  phone/PC tips, programming basics, AI tools, internet safety, productivity). Not a repeat of any
  title in history or posts. `topic` = a short latin key.

## 3. Write the article (Arabic)
- 900–1400 words, Modern Standard Arabic, clear and friendly, for non-experts.
- Markdown only: start with a 2–3 sentence intro paragraph (NO `#` title line — the site shows the
  title), then `##` sections, numbered steps / bullet lists where useful, **bold** for key actions,
  and a short closing section. No emoji, no filler, no fake statistics.
- Title: specific and attractive, ≤ 65 characters. Excerpt: one sentence, ≤ 160 characters.
- Slug: short lowercase English with dashes (e.g. `protect-instagram-account`).
- Tags: 2–4 lowercase latin tags.
- Never copy text from sources; write in your own words (quotes under 15 words, max one per source).

### Link to the site's free tools
End every **security** article (and any other article where it fits naturally) with a short section
`## أدوات مجانية تساعدك` listing 1–2 of these tools as Markdown links with one line each — pick the ones
that match the article (passwords → leak checker / strength checker / generator; scam messages, fake calls, "verify your account" → scam message checker; links → link checker; Wi-Fi sharing → QR generator):
- [فاحص قوة كلمة السر](https://alzbymndhr7-lab.github.io/technofact1/tools/password-checker/) — اعرف كم يحتاج المخترق لتخمين كلمة سرك.
- [مولّد كلمات السر القوية](https://alzbymndhr7-lab.github.io/technofact1/tools/password-generator/) — كلمة سر قوية وعشوائية بضغطة زر.
- [هل هذا الرابط مشبوه؟](https://alzbymndhr7-lab.github.io/technofact1/tools/link-checker/) — افحص أي رابط قبل أن تضغط عليه.
- [فاحص رسائل الاحتيال](https://alzbymndhr7-lab.github.io/technofact1/tools/scam-message-checker/) — اكشف علامات النصب في أي رسالة وصلتك.
- [هل تسرّبت كلمة سري؟](https://alzbymndhr7-lab.github.io/technofact1/tools/password-leak-checker/) — اعرف إن ظهرت كلمة سرك في تسريبات.
- [مولّد رمز QR](https://alzbymndhr7-lab.github.io/technofact1/tools/qr-generator/) — رمز QR لرابط أو شبكة واي فاي.
Also, where the article tells the reader to choose a strong password or warns about suspicious links,
you may link the relevant tool inline once. Never invent other tool URLs.

## 4. Publish
1. Write the body to `automation/tmp/body.md` and the spec to `automation/tmp/post.json`:
   ```json
   {"slug":"protect-instagram-account","title":"...","excerpt":"...","tags":["instagram","security"],
    "category":"security","topic":"instagram","body_file":"automation/tmp/body.md",
    "cover":{"kicker":"أمان حساباتك","icon":"shield","label":"إنستغرام","subtitle":"اختياري: سطر قصير"}}
   ```
   Cover `icon` options: shield key lock eye phone chat user globe chip robot code bolt wifi cloud bug
   gamepad camera laptop sparkle. `label` = the app/platform name in Arabic (security), else omit.
   Never use logos or brand artwork — the cover is generated from text and icons only.
2. Run `node automation/publish.mjs automation/tmp/post.json` from the repo root.
   If `playwright` or `sharp` is missing: `npm i --no-save playwright sharp` then
   `npx playwright install chromium`, and rerun.
3. Look at the generated cover (convert the .webp to .png and view it) — text must be readable and
   not cut off; if it is, shorten the title and rerun after `git checkout -- . && git clean -fd -e automation/tmp`.
4. Commit everything except `automation/tmp/` with message `Add post: <slug> [auto]` and push to `main`.
   On a rejected push: `git pull --rebase` and push again (max 3 tries).
5. Check that it really arrived: `git fetch origin main && git cat-file -e origin/main:content/<slug>.ar.md`. If this fails
   the article is NOT published: fix the push, and never report success without this check. If nothing was published,
   the FIRST line of the report must be "NOT PUBLISHED" (in Arabic: لم يُنشر المقال) with the exact step that stopped it.
6. Report: title, category, the post URL `https://alzbymndhr7-lab.github.io/technofact1/p/<slug>/`.

## Never
- Never edit `admin.html`, `index.html`, `data/settings.json` or other posts.
- Never publish anything that gives hacking/attack instructions — only defence and safety.
- Never publish if the article is unfinished or you could not verify a news story: skip the run and say why.

## Site design (since 2026-12-23)

- The look is one shared layer: `assets/neo.css` (colours, header, cards), `assets/neo.js` (header, search, dark/light mode) and
  `assets/neo-art.js` (category + card picture per article, pictures in `assets/neo/`). Dark blue/violet is the default mode.
- The owner asked for this design on every page. Do not go back to the navy-and-white theme.
- A new page needs `<html data-pg="tools">` (or info/order/…), the three files in `<head>`, and
  `<div class="nx" id="neo-top"></div><script>Neo.top()</script>` right after `<body>`. Copy any tool page as a model.
