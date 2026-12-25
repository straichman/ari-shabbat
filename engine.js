// המורה ליסה וחזרה מרווחת (עמית, 25.12.2026): שדה teacher בסט, ובכל שאלה right, wrong, intro, rev. הרכיב: teacher.js.
// תרגול שבת של אריקו (גן חובה, הכנה לכיתה א׳). הסט נטען מ-weeks/wNN.json לפי ?w=N (בלי w: האחרון).
// כל שאלה מוקראת בקול. התוצאות נשלחות לטופס גוגל 1_RjcGHLtk_P5wn2sHwYe2QTwVwjVQqvRVM34fnUODCM.
const FORM = { url: "https://docs.google.com/forms/d/e/1FAIpQLSfbt14DW3iIq_9mIwMpaUROsc03Si94jkwR8q6K_iVLbtYgfA/formResponse",
  f: { name: "entry.1226166259", week: "entry.1752973619", score: "entry.1078633349", total: "entry.2057531519", detail: "entry.1975917299", fun: "entry.335765896" } };

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v) } catch (e) { return d } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const PRAISE = ["כׇּל הַכָּבוֹד!", "מְצֻיָּן!", "יֹפִי!", "אַלּוּף!", "וָאוּ!", "נָכוֹן!"];

let TCH = {}, W, Q = [], qi = 0, res = [], tried = false, done = false, fun = null, effort = null, hl = [], gw = 0, showRight = null;

// ---------- קול ----------
let heVoice = null;
function pickVoice() { const v = speechSynthesis.getVoices(); heVoice = v.find(x => /^he/i.test(x.lang)) || null }
if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice }
function say(t) {
  if (!("speechSynthesis" in window) || !t) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(String(t).replace(/[״"?!]/g, ""));
  u.lang = "he-IL"; u.rate = .82; if (heVoice) u.voice = heVoice;
  speechSynthesis.speak(u);
}

// ---------- קונפטי ----------
const cv = $("#confetti"), cx = cv.getContext("2d"); let parts = [];
function burst(n = 60) {
  cv.width = innerWidth; cv.height = innerHeight;
  const C = ["#ffb300", "#ff5c8a", "#2f6fff", "#1faa6b", "#a259ff"];
  const start = !parts.length;
  for (let i = 0; i < n; i++) parts.push({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 14, vy: Math.random() * -12 - 3, c: C[i % 5], r: Math.random() * 7 + 4, a: 1 });
  if (start) requestAnimationFrame(tick);
}
function tick() {
  cx.clearRect(0, 0, cv.width, cv.height);
  parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .4; p.a -= .012; cx.globalAlpha = Math.max(p.a, 0); cx.fillStyle = p.c; cx.fillRect(p.x, p.y, p.r, p.r) });
  parts = parts.filter(p => p.a > 0 && p.y < cv.height + 20);
  if (parts.length) requestAnimationFrame(tick); else cx.clearRect(0, 0, cv.width, cv.height);
}

// ---------- פתיחה: מפת התחנות ----------
function mapHtml(cur) {
  return `<div class="map">${W.stations.map((s, i) =>
    `<div class="stn ${i < cur ? "done" : ""} ${i === cur ? "cur" : ""}" style="background:${esc(s.color || "#2f6fff")}"><span class="e">${s.emoji}</span>${esc(s.title)}</div>`).join("")}</div>`;
}
function intro() {
  document.documentElement.style.setProperty("--hero", W.color || "#2f6fff");
  $("#app").innerHTML = `
   <div class="hero"><h1>${esc(W.title)}</h1><p>${esc(W.subtitle || "")}</p><div class="big">${W.emoji}</div></div>
   <div class="card center">
     <div style="font-size:30px;font-weight:700">שָׁלוֹם אֲרִיקוֹ! 👋</div>
     <div style="font-size:24px;color:var(--muted)">הַיּוֹם יֵשׁ ${W.stations.length} תַּחֲנוֹת. בְּכׇל תַּחֲנָה מְקַבְּלִים כּוֹכָבִים ⭐</div>
     ${mapHtml(-1)}
     <div style="font-size:20px;color:var(--muted)">🔊 לוֹחֲצִים עַל הָרַמְקוֹל וְשׁוֹמְעִים אֶת הַשְּׁאֵלָה</div>
     <div class="nav"><button class="btn go" id="start">יַאלְלָה, מַתְחִילִים! 🚀</button></div>
   </div>`;
  TCH = W.teacher || {};
  if (W.teacher) { Teacher.mount($("#teacher"), { name: TCH.name, face: TCH.face, speak: say }); Teacher.say(TCH.hello) }
  $("#start").onclick = () => { say("יַאלְלָה, מַתְחִילִים!"); setTimeout(() => station(0), 900) };
}

// ---------- מסך תחנה ----------
function station(si) {
  const s = W.stations[si];
  $("#app").innerHTML = `<div class="card center">
     ${mapHtml(si)}
     <div style="font-size:90px;animation:spin .8s ease">${s.emoji}</div>
     <div style="font-size:36px;font-weight:700">תַּחֲנָה ${si + 1}: ${esc(s.title)}</div>
     <div class="nav"><button class="btn go" id="go">קָדִימָה ⬅</button></div></div>`;
  say(`תַּחֲנָה ${si + 1}. ${s.title}`);
  $("#go").onclick = () => question();
  if (si > 0) burst(80);
}

// ---------- שאלה ----------
function question() {
  const it = Q[qi]; tried = false; done = false; gw = 0; showRight = null; hl[qi] = hl[qi] || { n: 0, w: 0 };
  let body = "";
  if (it.show) body += `<div class="show ${it.word ? "word" : ""}">${esc(it.show)}</div>`;
  if (it.t === "mc") body += `<div class="opts">${it.o.map((o, i) => {
      const num = !o[0] && /^[0-9]+$/.test(o[1]);
      return `<button class="opt ${num ? "num" : ""}" data-i="${i}">${!it.hide && o[1] && o[0] ? `<span class="ear" data-say="${i}">🔊</span>` : ""}${o[0] ? `<span class="e">${o[0]}</span>` : ""}${it.hide ? "" : `<span class="t">${esc(o[1])}</span>`}</button>`}).join("")}</div>`;
  if (it.t === "sort") body += `<div class="bins">${it.bins.map((b, i) =>
      `<div class="bin" data-b="${i}"><div class="bt"><span class="e">${b[0]}</span>${esc(b[1])}</div><div class="in"></div></div>`).join("")}</div>
      <div class="pool">${shuffle(it.items.map((x, i) => [x, i])).map(([x, i]) =>
      `<button class="it" data-i="${i}"><span class="e">${x[0]}</span>${esc(x[1])}</button>`).join("")}</div>`;
  if (it.t === "build") body += `<div class="target"><span class="e">${it.e}</span></div>
      <div class="slots">${it.letters.map(() => `<div class="slot"></div>`).join("")}</div>
      <div class="tiles">${shuffle(it.letters.concat(it.extra || [])).map(l => `<button class="tile">${esc(l)}</button>`).join("")}</div>`;
  if (it.t === "letters") body += `<div class="lgrid">${it.grid.map(l => `<button class="lg">${esc(l)}</button>`).join("")}</div>
      <div class="left" id="left"></div>`;
  const st = W.stations[it.si];
  $("#app").innerHTML = `<div class="card" style="border-color:${esc(st.color || "#2f6fff")}">
     ${it.rev ? `<div class="revtag">🔁 ${esc(it.rev.tag || "חֲזָרָה")}</div>` : ""}
     <div class="qhead"><button class="spk" id="spk">🔊</button><div class="qbox">${esc(it.q)}</div></div>
     ${body}
     <div id="gw"></div><div id="gmsg"></div>
     <div class="fb" id="fb"></div>
     <div class="nav"><button class="btn" id="next" style="display:none">${qi + 1 < Q.length ? "הַבָּא ⬅" : "סִיַּמְתִּי! 🎉"}</button></div>
     <div class="prog">${st.emoji} ${esc(st.title)} · ${qi + 1} מִתּוֹךְ ${Q.length}</div><div class="bar"><i style="width:${qi / Q.length * 100}%"></i></div></div>`;
  $("#spk").onclick = () => say(it.say || it.q);
  Guide.box($("#gw"), Guide.stepsOf(it, "he"), { speak: say, onReveal: n => hl[qi].n = n });
  if (it.t === "mc") showRight = () => { const b = document.querySelector(`.opt[data-i="${it.a}"]`); if (b) b.classList.add("g-right") };
  $("#next").onclick = next;
  if (it.t === "mc") document.querySelectorAll(".opt").forEach(b => b.onclick = e => {
    if (e.target.dataset.say != null) return say(it.o[+e.target.dataset.say][1]);
    judge(+b.dataset.i === it.a, b);
  });
  if (it.t === "sort") sortSetup(it);
  if (it.t === "build") buildSetup(it);
  if (it.t === "letters") lettersSetup(it);
  if (W.teacher && it.intro) Teacher.show(it.intro);
  setTimeout(() => say((W.teacher && it.intro ? it.intro + ". " : "") + (it.say || it.q)), 250);
  scrollTo({ top: 0, behavior: "smooth" });
}
function next() {
  qi++;
  if (qi >= Q.length) return finish();
  if (Q[qi].si !== Q[qi - 1].si) return station(Q[qi].si);
  question();
}

function mark(ok) { if (!tried) { res[qi] = ok; tried = true } }
function success() {
  done = true; const fb = $("#fb");
  const p = PRAISE[qi % PRAISE.length];
  fb.className = "fb ok"; fb.textContent = p + " ⭐";
  if (W.teacher) Teacher.say(Q[qi].right || (gw ? TCH.fixed : "") || p); else say(p);
  $("#next").style.display = ""; burst(50);
  document.querySelector(".bar i").style.width = (qi + 1) / Q.length * 100 + "%";
}
function oops(el, cls = "wrong") {
  if (el) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls) }
  const fb = $("#fb"); fb.className = "fb bad"; fb.textContent = "כִּמְעַט! נַסֵּה שׁוּב 💪"; say("כִּמְעַט! נַסֵּה שׁוּב");
  guided(el);
}

// ---------- למידה מודרכת (עמית, 17.12.2026) ----------
// עזרה בשלבים עם תמונה והקראה. טעות ראשונה: רמז בקול. טעות שנייה: כל השלבים, והתשובה הנכונה מהבהבת.
// המורה: לכל תשובה שגויה תגובה משלה (wrong: רשימה לפי התשובות ב-mc, משפט אחד בשאר הסוגים). היא באה במקום הרמז.
function wrongLine(it, el) {
  const w = it.wrong; if (!w || !W.teacher) return "";
  if (Array.isArray(w)) { const b = el && el.closest ? el.closest(".opt") : null; return (b && b.dataset.i != null && w[+b.dataset.i]) || "" }
  return w;
}
function guided(el) {
  const it = Q[qi], box = $("#gmsg"); if (!box) return;
  gw++; hl[qi].w = gw;
  if (gw === 1) { box.innerHTML = ""; const line = wrongLine(it, el); if (line) Teacher.say(line); else Guide.hint(box, Guide.hintOf(it, "he"), { speak: say }) }
  else if (gw === 2) { Teacher.show(TCH.together); box.innerHTML = ""; $("#gw").innerHTML = ""; Guide.full(box, Guide.fullOf(it, "he"), "", { speak: say }); $("#fb").textContent = "בּוֹא נַעֲשֶׂה אֶת זֶה יַחַד 👇" }
  if (gw >= 2 && showRight) showRight();
}
function helpNote(i) {
  const h = hl[i]; if (!h) return "";
  const x = []; if (h.n) x.push(`עזרה: ${h.n} שלבים`); if (h.w === 1) x.push("אחרי רמז"); if (h.w >= 2) x.push("אחרי הסבר");
  return x.length ? ` [${x.join(", ")}]` : "";
}
function judge(ok, el) {
  if (done) return;
  mark(ok);
  if (ok) { el.classList.add("right"); success() } else oops(el);
}

// מיון לסלים: לוחצים על פריט ואז על הסל
function sortSetup(it) {
  let pick = null, left = it.items.length, miss = false;
  showRight = () => { if (!pick) return; const bin = document.querySelector(`.bin[data-b="${it.items[+pick.dataset.i][2]}"]`); if (bin) bin.classList.add("g-right") };
  document.querySelectorAll(".it").forEach(b => b.onclick = () => {
    if (done) return;
    document.querySelectorAll(".it").forEach(x => x.classList.remove("pick"));
    pick = b; b.classList.add("pick"); say(it.items[+b.dataset.i][1]);
    document.querySelectorAll(".bin").forEach(x => x.classList.remove("g-right")); if (gw >= 2 && showRight) showRight();
  });
  document.querySelectorAll(".bin").forEach(bin => bin.onclick = () => {
    if (!pick || done) return;
    const x = it.items[+pick.dataset.i];
    if (x[2] === +bin.dataset.b) {
      bin.querySelector(".in").insertAdjacentHTML("beforeend", x[0]);
      pick.remove(); pick = null; left--; bin.classList.remove("g-right");
      if (!left) { mark(!miss); success() } else burst(15);
    } else { miss = true; oops(bin) }
  });
}

// כתיבה פונטית: בונים מילה מאותיות, לפי הסדר (מימין לשמאל)
function buildSetup(it) {
  let k = 0, miss = false; const slots = document.querySelectorAll(".slot");
  showRight = () => { document.querySelectorAll(".tile").forEach(t => t.classList.remove("g-right"));
    const t = [...document.querySelectorAll(".tile")].find(t => !t.classList.contains("used") && t.textContent === it.letters[k]); if (t) t.classList.add("g-right") };
  document.querySelectorAll(".tile").forEach(t => t.onclick = () => {
    if (done) return;
    if (t.textContent === it.letters[k]) {
      slots[k].textContent = t.textContent; slots[k].classList.add("fill"); t.classList.add("used"); t.classList.remove("g-right"); k++;
      if (gw >= 2 && k < it.letters.length) showRight();
      if (k === it.letters.length) { mark(!miss); say(it.w); setTimeout(success, 900) }
    } else { miss = true; oops(t) }
  });
}

// מציאת אות: לוחצים על כל האותיות שמחפשים
function lettersSetup(it) {
  let left = it.grid.filter(l => l === it.find).length, miss = false;
  showRight = () => document.querySelectorAll(".lg").forEach(b => { if (b.textContent === it.find && !b.classList.contains("right")) b.classList.add("g-right") });
  const upd = () => $("#left").textContent = left ? `נִשְׁאֲרוּ עוֹד ${left}` : "";
  upd();
  document.querySelectorAll(".lg").forEach(b => b.onclick = () => {
    if (done || b.classList.contains("right")) return;
    if (b.textContent === it.find) { b.classList.add("right"); b.classList.remove("g-right"); left--; upd(); if (!left) { mark(!miss); success() } }
    else { miss = true; oops(b) }
  });
}

// ---------- סוף ----------
function finish() {
  const score = res.filter(Boolean).length, total = Q.length;
  if (!window.DEMO) { const stk = get("ari-stickers", {}); stk[W.n] = W.sticker; put("ari-stickers", stk) }
  burst(160);
  $("#app").innerHTML = `<div class="card center">
     <div style="font-size:34px;font-weight:700">סִיַּמְתָּ אֶת כׇּל הַתַּחֲנוֹת!</div>
     <div class="stars">${res.map(r => r ? "⭐" : "☆").join("")}</div>
     <div style="font-size:26px">${score} כּוֹכָבִים מִתּוֹךְ ${total}</div>
     <div class="sticker">${W.sticker}</div>
     <div style="font-size:26px">קִבַּלְתָּ מַדְבֵּקָה חֲדָשָׁה לָאַלְבּוֹם!</div>
     <hr style="border:none;border-top:3px dashed var(--line);margin:18px 0">
     <div style="font-size:28px;font-weight:700">אֵיךְ הָיָה לְךָ? 📏</div>
     <div class="fun effort">${EFFORT.map((x, i) => `<button class="eff" data-i="${i}"><span class="e">${x[0]}</span>${x[1]}</button>`).join("")}</div>
     <hr style="border:none;border-top:3px dashed var(--line);margin:18px 0">
     <div style="font-size:28px;font-weight:700">מָה הָיָה הֲכִי כֵּיף? 🤔</div>
     <div class="fun funpick">${W.stations.map((s, i) => `<button data-i="${i}"><span class="e">${s.emoji}</span>${esc(s.title)}</button>`).join("")}</div>
     <div class="nav"><button class="btn go" id="send">📬 שְׁלַח לְאַבָּא</button>${window.DEMO
       ? `<a class="btn ghost" href="${location.href}" style="text-decoration:none">🔁 מֵהַהַתְחָלָה</a>`
       : `<a class="btn ghost" href="./" style="text-decoration:none">🏠 לָאַלְבּוֹם</a>`}</div>
     <div class="fb ok" id="sent"></div></div>`;
  const bye = TCH.bye ? (score === total ? TCH.bye.all : score >= total - 3 ? TCH.bye.most : TCH.bye.some) : "";
  if (bye) Teacher.say(bye + " אֵיךְ הָיָה לְךָ?"); else say(`כׇּל הַכָּבוֹד אֲרִיקוֹ! קִבַּלְתָּ ${score} כּוֹכָבִים. אֵיךְ הָיָה לְךָ?`);
  document.querySelectorAll(".eff").forEach(b => b.onclick = () => {
    document.querySelectorAll(".eff").forEach(x => x.classList.toggle("sel", x === b));
    effort = EFFORT[+b.dataset.i][2]; say(EFFORT[+b.dataset.i][1]);
  });
  document.querySelectorAll(".funpick button").forEach(b => b.onclick = () => {
    document.querySelectorAll(".funpick button").forEach(x => x.classList.toggle("sel", x === b));
    fun = W.stations[+b.dataset.i].title; say(fun);
  });
  $("#send").onclick = () => send(score, total);
}

// סרגל המאמץ (עמית, 12.12.2026): הבחירה נשלחת בשורה האחרונה של הפירוט, "מאמץ: ..."
const EFFORT = [["😴", "קַל מִדַּי", "קל מדי"], ["🙂", "בְּדִיּוּק", "בדיוק"], ["😅", "קָשֶׁה", "קשה"]];
async function send(score, total) {
  if (window.DEMO) { $("#sent").textContent = "זוֹ רַק דֻּגְמָה, שׁוּם דָּבָר לֹא נִשְׁלַח 🙂"; $("#send").disabled = true; return }
  const detail = Q.map((q, i) => `${i + 1}. ${res[i] ? "✓" : "✗"}${helpNote(i)}${q.rev ? ` [חזרה משבוע ${q.rev.d}]` : ""} [${W.stations[q.si].title}] ${q.q}${q.show ? " (" + q.show + ")" : ""}`).join("\n")
    + "\nמאמץ: " + (effort || "-");
  if ($("#send").disabled) return;
  $("#send").disabled = true;
  const p = new URLSearchParams();
  p.append(FORM.f.name, "אריקו"); p.append(FORM.f.week, W.n); p.append(FORM.f.score, score); p.append(FORM.f.total, total);
  p.append(FORM.f.detail, detail); p.append(FORM.f.fun, fun || "-");
  try { await fetch(FORM.url, { method: "POST", mode: "no-cors", body: p }) } catch (e) { $("#send").disabled = false; $("#sent").textContent = "לֹא הִצְלַחְתִּי לִשְׁלֹחַ, נַסֵּה שׁוּב"; return }
  $("#sent").textContent = "נִשְׁלַח לְאַבָּא! 🎉"; say("נִשְׁלַח לְאַבָּא!");
  $("#send").textContent = "📬 נִשְׁלַח"; $("#send").disabled = true; burst(120);
}

(async () => {
  try {
    const idx = await (await fetch("weeks/index.json", { cache: "no-store" })).json();
    const want = +new URLSearchParams(location.search).get("w") || (window.DEMO ? 1 : idx.weeks[idx.weeks.length - 1].n);
    W = await (await fetch(`weeks/w${String(want).padStart(2, "0")}.json`, { cache: "no-store" })).json();
    W.stations.forEach((s, si) => s.items.forEach(it => Q.push(Object.assign({ si }, it))));
    document.title = "תרגול שבת: " + W.title;
    intro();
  } catch (e) { $("#app").innerHTML = `<div class="loading">לֹא הִצְלַחְתִּי לִטְעֹן. נַסֵּה לְרַעְנֵן 🔄</div>` }
})();
