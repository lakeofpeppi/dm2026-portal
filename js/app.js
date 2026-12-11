/* dm2026 study portal app. plain js, no libraries.
   state lives in localStorage; on the claude-hosted page it also syncs through the artifact db. */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const strip = h => String(h).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const L = DM.lectures, Q = DM.questions;
const lecById = id => L.find(l => l.id === id);
const VIEW = $("#view");
const KEY = "dm2026-portal-v1";

/* ---------- state ---------- */
const blank = () => ({ v: 1, done: {}, visited: {}, current: "l1a", bookmarks: {}, difficult: {}, revise: {}, attempts: {}, wrong: {}, scores: [], checks: {}, updatedAt: 0, seeded: false, atlas: { status: {}, explored: {}, wrong: {}, confused: {} } });
let S = blank();
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(blank(), JSON.parse(raw)); } catch (e) { /* storage blocked: run in memory */ }
// first run: copy the weak topics from the ntu cool quiz scores
if (!S.seeded) { DM.weakSeeds.forEach(w => { S.difficult["seed:" + w.topic] = { lec: w.lec, topic: w.topic, note: w.note, ts: 0 }; }); S.seeded = true; }

let db = null, dbDoc = null, syncNote = "This device only", saveTimer = null, writing = false, pendingWrite = false;
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
function save(quiet) {
  S.updatedAt = Date.now();
  persist();
  // batch db writes so a burst of clicks is one write
  if (dbDoc) { clearTimeout(saveTimer); saveTimer = setTimeout(pushRemote, 1200); }
  if (!quiet) renderRail();
}
async function pushRemote() {
  if (!dbDoc) return;
  if (writing) { pendingWrite = true; return; } // one write at a time per doc
  writing = true;
  try { await dbDoc.set({ json: JSON.stringify(S), updatedAt: S.updatedAt }); syncNote = "Synced to your Claude account"; }
  catch (e) { syncNote = "Sync failed: saved on this device"; }
  writing = false;
  if (pendingWrite) { pendingWrite = false; pushRemote(); }
}
// first time this device meets the account copy: combine both so nothing is lost
function merge(a, b) {
  const out = Object.assign(blank(), b);
  ["done", "bookmarks", "difficult", "revise", "checks", "wrong"].forEach(k => out[k] = Object.assign({}, a[k], b[k]));
  out.visited = Object.assign({}, a.visited); Object.entries(b.visited || {}).forEach(([k, v]) => out.visited[k] = Math.max(v, out.visited[k] || 0));
  out.attempts = Object.assign({}, a.attempts); Object.entries(b.attempts || {}).forEach(([k, v]) => { if (!out.attempts[k] || v.ts > out.attempts[k].ts) out.attempts[k] = v; });
  const seen = new Set(); out.scores = [...(a.scores || []), ...(b.scores || [])].filter(s => !seen.has(s.ts) && seen.add(s.ts)).sort((x, y) => x.ts - y.ts);
  out.current = (b.updatedAt || 0) > (a.updatedAt || 0) ? b.current : a.current;
  // atlas progress: keep both sides; for status the newer copy wins, missed counts take the larger number
  const aa = a.atlas || {}, ba = b.atlas || {}, newer = (b.updatedAt || 0) > (a.updatedAt || 0);
  out.atlas = { status: newer ? Object.assign({}, aa.status, ba.status) : Object.assign({}, ba.status, aa.status), explored: Object.assign({}, aa.explored, ba.explored), wrong: {}, confused: {} };
  ["wrong", "confused"].forEach(k => [aa[k] || {}, ba[k] || {}].forEach(m => Object.entries(m).forEach(([x, v]) => out.atlas[k][x] = Math.max(v, out.atlas[k][x] || 0))));
  return out;
}
let linked = false;
function applyRemote(snap) {
  if (!snap.exists) { linked = true; pushRemote(); return; }
  const d = snap.data();
  if (!d || !d.json) return;
  if (!linked) {
    linked = true;
    try { S = merge(S, JSON.parse(d.json)); save(true); pushRemote(); route(true); } catch (e) {}
    syncNote = "Synced to your Claude account"; return;
  }
  if ((d.updatedAt || 0) > (S.updatedAt || 0)) {
    try { S = Object.assign(blank(), JSON.parse(d.json)); localStorage.setItem(KEY, JSON.stringify(S)); route(true); renderRail(); } catch (e) {}
  } else if ((d.updatedAt || 0) < (S.updatedAt || 0)) pushRemote();
  syncNote = "Synced to your Claude account";
}
// only works on the claude-hosted page; anywhere else window.claude is missing and we stay local
(async () => {
  if (!window.claude || !window.claude.use) return;
  try {
    const [d, u] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
    if (!d || !u) return;
    const uid = await u.id();
    if (!uid) return;
    db = d; dbDoc = db.doc("data/users/" + uid + "/portal");
    syncNote = "Connecting to your Claude account…";
    const t = setTimeout(() => { syncNote = "Can't reach sync yet: saved on this device"; }, 10000);
    dbDoc.onSnapshot(s => { clearTimeout(t); applyRemote(s); if (location.hash === "#sync") route(true); }, () => { clearTimeout(t); syncNote = "Sync unavailable: saved on this device"; });
  } catch (e) {}
})();

function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 1800); }

/* ---------- theme ---------- */
const root = document.documentElement, hostTheme = root.getAttribute("data-theme");
let theme = "auto"; try { theme = localStorage.getItem(KEY + "-theme") || "auto"; } catch (e) {}
function applyTheme() {
  if (theme === "auto") { hostTheme ? root.setAttribute("data-theme", hostTheme) : root.removeAttribute("data-theme"); }
  else root.setAttribute("data-theme", theme);
  $("#themeBtn").title = "Theme: " + theme;
}
$("#themeBtn").onclick = () => { theme = theme === "auto" ? "dark" : theme === "dark" ? "light" : "auto"; try { localStorage.setItem(KEY + "-theme", theme); } catch (e) {} applyTheme(); toast("Theme: " + theme); };
applyTheme();

/* ---------- derived numbers ---------- */
const lecDone = () => L.filter(l => S.done[l.id]).length;
function qStats(filter) {
  const qs = Q.filter(filter || (() => true));
  let tried = 0, ok = 0;
  qs.forEach(q => { const a = S.attempts[q.id]; if (a) { tried++; if (a.ok) ok++; } });
  return { total: qs.length, tried, ok };
}
const openWrong = () => Object.keys(S.wrong).filter(id => !S.wrong[id].fixed && Q.find(q => q.id === id));

/* ---------- navigation chrome ---------- */
const NAV = [["home", "⌂", "Dashboard"], ["library", "❒", "Lecture library"], ["formulas", "Σ", "Formulas & algorithms"], ["atlas", "◈", "Data Mining Atlas"], ["practice", "✎", "Practice & quiz"], ["weak", "!", "Weak topics & progress"], ["revision", "★", "Final revision"], ["sync", "⇅", "Save, sync & export"]];
function navHTML(cur) {
  const lid = cur.startsWith("lec-") ? cur.slice(4) : "";
  return `<a class="brand" href="#home"><i></i>DM2026 Study Portal</a><nav>${NAV.map(n => `<a href="#${n[0]}" class="${cur === n[0] || (n[0] === "atlas" && cur.startsWith("atlas-")) ? "on" : ""}"><span aria-hidden="true">${n[1]}</span>${n[2]}</a>`).join("")}</nav>
  <div class="grp">Lectures</div><nav class="lec">${L.map(l => `<a href="#lec-${l.id}" class="${lid === l.id ? "on" : ""}"><span class="dot ${S.done[l.id] ? "done" : S.current === l.id ? "cur" : ""}"></span>${esc(l.code)} · ${esc(l.title)}</a>`).join("")}</nav>
  <p class="small muted" style="margin:18px 10px 0">${esc(syncNote)}</p>`;
}
function renderRail() { const cur = (location.hash || "#home").slice(1) || "home"; $("#rail").innerHTML = navHTML(cur); if ($("#drawer").classList.contains("open")) $("#drawerPanel").innerHTML = navHTML(cur); }
const drawer = $("#drawer");
function openDrawer() { $("#drawerPanel").innerHTML = navHTML((location.hash || "#home").slice(1)); drawer.classList.add("open"); }
$("#menuBtn").onclick = openDrawer;
$("#moreTab").onclick = e => { e.preventDefault(); openDrawer(); };
drawer.addEventListener("click", e => { if (e.target.dataset.close !== undefined || e.target.closest("a")) drawer.classList.remove("open"); });

/* ---------- router (plain #name hashes only) ---------- */
let scrollTarget = null;
const atlasCtx = { get S() { return S; }, save, go: (h, t) => go(h, t), esc, toast: m => toast(m), VIEW, lecById };
function go(hash, target) { scrollTarget = target || null; if (location.hash === "#" + hash) route(); else location.hash = hash; }
function route(keepScroll) {
  const h = (location.hash || "#home").slice(1) || "home";
  const y = window.scrollY;
  if (h.startsWith("lec-") && lecById(h.slice(4))) viewLecture(h.slice(4));
  // the atlas lives in its own file (atlas.js); hand it the portal's helpers so it shares state and sync
  else if (h.startsWith("atlas") && window.Atlas) window.Atlas.view(h, atlasCtx);
  else ({ home: viewHome, library: viewLibrary, formulas: viewFormulas, practice: viewPractice, weak: viewWeak, revision: viewRevision, sync: viewSync }[h] || viewHome)();
  $$("#tabbar a").forEach(a => a.classList.toggle("on", a.dataset.r === h || (h.startsWith("lec-") && a.dataset.r === "library")));
  renderRail();
  if (scrollTarget) { const el = document.getElementById(scrollTarget); if (el) { if (el.tagName === "DETAILS") el.open = true; el.scrollIntoView({ block: "start" }); } scrollTarget = null; }
  else if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
}
window.addEventListener("hashchange", () => route());

/* ---------- small pieces ---------- */
function ring(pct) {
  const r = 50, c = 2 * Math.PI * r, off = c * (1 - pct);
  return `<svg class="ring" viewBox="0 0 120 120" role="img" aria-label="${Math.round(pct * 100)}% of lectures complete"><circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--line)" stroke-width="12"/><circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--red)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 60 60)"/><text x="60" y="58" text-anchor="middle" font-size="26" font-weight="700" fill="var(--ink)">${Math.round(pct * 100)}%</text><text x="60" y="80" text-anchor="middle" font-size="11" fill="var(--mute)">lectures done</text></svg>`;
}
function plate() {
  return `<div class="plate">${L.map(l => `<a href="#lec-${l.id}" class="${S.done[l.id] ? "done" : ""} ${S.current === l.id ? "cur" : ""} ${l.taught ? "taught" : ""}" title="${esc(l.title)}"><b>${esc(l.code)}</b><span>${esc(l.title)}</span></a>`).join("")}</div>
  <div class="legend"><span><i style="background:var(--okbg);border:1px solid var(--ok)"></i>completed</span><span><i style="border:2px solid var(--red)"></i>current</span><span><i style="background:var(--blue);border-radius:50%"></i>taught in a session</span></div>`;
}
const fmtDate = ts => ts ? new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "";

/* ---------- dashboard ---------- */
function viewHome() {
  const done = lecDone(), st = qStats(), cur = lecById(S.current) || L[0];
  const recent = Object.entries(S.visited).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id, ts]) => [lecById(id), ts]).filter(x => x[0]);
  const review = [...Object.entries(S.revise).map(([k, v]) => ({ k, ...v, kind: "Revise" })), ...Object.entries(S.difficult).map(([k, v]) => ({ k, ...v, kind: "Difficult" }))].slice(0, 6);
  const wrong = openWrong();
  const keyF = ["f-bayes", "f-gain", "f-pr", "f-cos", "f-sil", "f-attn"].map(id => DM.formulas.find(f => f.id === id)).filter(Boolean);
  VIEW.innerHTML = `
  <section class="hero">
    <div class="card">
      <div class="kicker">${esc(DM.course.full)}</div>
      <h1>Data Mining final, ${done} of ${L.length} lectures done</h1>
      <p class="muted">${esc(DM.course.prof)} · ${esc(DM.course.exam)}</p>
      <div class="ringwrap">${ring(done / L.length)}
        <div><div class="small muted">Current topic</div><div style="font-weight:600;font-size:18px">${esc(cur.code)} · ${esc(cur.title)}</div>
        <div class="row" style="margin-top:10px"><a class="btn pri" href="#lec-${cur.id}">Continue studying</a><a class="btn" href="#practice">Practice</a></div></div>
      </div>
      <div class="stats"><div class="stat"><b>${st.tried}/${st.total}</b><span>questions tried</span></div><div class="stat"><b>${st.tried ? Math.round(100 * st.ok / st.tried) : 0}%</b><span>correct on last try</span></div><div class="stat"><b>${wrong.length}</b><span>wrong answers to redo</span></div></div>
    </div>
    <div class="card"><h3 style="margin-bottom:12px">Semester map</h3>${plate()}
      <div class="gprog">${[...new Set(L.map(l => l.group))].map(g => { const ls = L.filter(l => l.group === g), d = ls.filter(l => S.done[l.id]).length; return `<div><span>${esc(g)}</span><span class="bar"><i style="width:${100 * d / ls.length}%"></i></span><span class="small muted">${d}/${ls.length}</span></div>`; }).join("")}</div></div>
  </section>
  <div class="grid">
    <div class="card"><h3>Recently studied</h3>${recent.length ? `<ul class="list">${recent.map(([l, ts]) => `<li><a href="#lec-${l.id}">${esc(l.code)} · ${esc(l.title)}</a><span class="small muted">${fmtDate(ts)}</span></li>`).join("")}</ul>` : `<p class="muted">Open a lecture and it appears here.</p>`}</div>
    <div class="card"><h3>Still to review</h3>${review.length ? `<ul class="list">${review.map(r => `<li><span>${esc(r.topic)} <span class="small muted">${esc(r.note || "")}</span></span><a class="badge ${r.kind === "Revise" ? "blue" : "red"}" href="#lec-${esc(r.lec)}">${r.kind}</a></li>`).join("")}</ul>` : `<p class="muted">Nothing marked. Use the ! and ↻ buttons on any lecture section.</p>`}<a class="btn sm" href="#weak" style="margin-top:8px">All weak topics</a></div>
    <div class="card"><h3>Quick formulas</h3>${keyF.map(f => `<div style="margin:6px 0"><div class="small muted">${esc(f.name)}</div><div class="fx" style="font-size:15px;margin:2px 0">${f.f}</div></div>`).join("")}<a class="btn sm" href="#formulas">Formula bank</a></div>
    <div class="card"><h3>Practice now</h3><p class="muted">${Q.length} questions from your slides and every NTU COOL quiz. Answers stay hidden until you submit.</p>
      <div class="row"><button class="btn pri" data-set="all">10 random questions</button><button class="btn" data-set="quiz">10 quiz-style</button>${wrong.length ? `<button class="btn" data-set="wrong">Redo ${wrong.length} wrong</button>` : ""}</div></div>
  </div>
  <div class="card" style="margin-top:14px"><h3>How this professor writes questions</h3><ul>${DM.course.style.map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>`;
  $$("[data-set]", VIEW).forEach(b => b.onclick = () => startSet(b.dataset.set, "10"));
}

/* ---------- library ---------- */
function viewLibrary() {
  const groups = [...new Set(L.map(l => l.group))];
  VIEW.innerHTML = `<h1>Lecture library</h1><p class="muted">${L.length} lectures in the original order. Lectures marked "taught" have been covered in a study session; the rest are full notes from the slides, waiting for their interactive lesson.</p>
  ${groups.map(g => `<div class="sec-title"><h2>${esc(g)}</h2></div><div class="grid">${L.filter(l => l.group === g).map(l => {
    const qs = qStats(q => q.lec === l.id);
    return `<a class="card" href="#lec-${l.id}" style="text-decoration:none;color:inherit;display:block">
      <div class="row" style="justify-content:space-between"><span class="badge ${S.done[l.id] ? "ok" : ""}">${S.done[l.id] ? "Completed" : l.id === S.current ? "Current" : "Not completed"}</span>${l.taught ? `<span class="badge blue">Taught</span>` : l.extra ? `<span class="badge">Lab + my addition</span>` : `<span class="badge">Slide notes</span>`}</div>
      <h3 style="margin:10px 0 4px">${esc(l.code)} · ${esc(l.title)}</h3><div class="small muted">${esc(l.sessions)}</div><p class="small">${esc(l.summary)}</p>
      <div class="small muted">${l.sections.length} sections · ${qs.total} questions · ${qs.tried} tried</div></a>`;
  }).join("")}</div>`).join("")}`;
}

/* ---------- lecture page ---------- */
function viewLecture(id) {
  const l = lecById(id), i = L.indexOf(l), prev = L[i - 1], next = L[i + 1];
  S.visited[id] = Date.now(); S.current = id; save(true);
  const qs = Q.filter(q => q.lec === id);
  VIEW.innerHTML = `<div class="reading">
  <div class="lec-head"><div class="kicker">${esc(l.group)} · ${esc(l.sessions)}</div><h1>${esc(l.code)} · ${esc(l.title)}</h1>
    <div class="meta">${l.taught ? `<span class="badge blue">Taught in a study session</span>` : l.extra ? `<span class="badge">Lab 1 + my addition</span>` : `<span class="badge">Notes from the slides · interactive lesson pending</span>`}<span class="badge">${l.sections.length} sections</span><span class="badge">${qs.length} practice questions</span></div>
    <p>${esc(l.summary)}</p>
    <div class="row"><button class="btn ${S.done[id] ? "" : "pri"}" id="doneBtn" aria-pressed="${!!S.done[id]}">${S.done[id] ? "✓ Completed" : "Mark lecture completed"}</button>
    <button class="btn" id="openAll">Expand all</button><button class="btn" id="closeAll">Collapse all</button></div>
    ${window.Atlas && window.Atlas.forLecture(id).length ? `<p class="small" style="margin:12px 0 0"><b>In the Atlas:</b> ${window.Atlas.forLecture(id).filter(n => n.k === "algorithm" || n.k === "family").map(n => `<a href="#atlas-n-${n.id}">${esc(n.n)}</a>`).join(" · ") || `<a href="#atlas">open the map</a>`}</p>` : ""}
    <nav class="chips" style="margin-top:12px" aria-label="Sections">${l.sections.map(s => `<a class="chip" href="#lec-${id}" data-jump="${id}-${s.id}">${esc(s.title)}</a>`).join("")}<a class="chip" href="#lec-${id}" data-jump="${id}-practice">Practice</a></nav>
  </div>
  ${l.sections.map((s, k) => { const key = id + ":" + s.id;
    return `<details class="sec" id="${id}-${s.id}" ${k < 2 || s.id === "quiz" ? "open" : ""}><summary><span>${esc(s.title)}</span><span class="acts">
      <button class="mk bm" data-bm="${key}" aria-pressed="${!!S.bookmarks[key]}" title="Bookmark this section" aria-label="Bookmark">★</button>
      <button class="mk" data-diff="${key}" aria-pressed="${!!S.difficult[key]}" title="Mark as difficult" aria-label="Mark difficult">!</button>
      <button class="mk" data-rev="${key}" aria-pressed="${!!S.revise[key]}" title="Mark for revision" aria-label="Mark for revision">↻</button></span></summary>
      <div class="secbody">${s.html.replace(/<table>/g, '<div class="tbl"><table>').replace(/<\/table>/g, "</table></div>")}</div></details>`; }).join("")}
  <div class="exambox"><h3>Important exam points</h3><ul>${l.exam.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
  ${l.connections ? `<h4>Connections to other lectures</h4><ul>${l.connections.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</div>
  <h2 id="${id}-practice">Practice for ${esc(l.code)}</h2><p class="muted small">Answers stay hidden until you submit. Wrong answers are saved to your weak list.</p>
  <div class="row" style="margin-bottom:8px"><button class="btn pri sm" id="lecSet">Practice all ${qs.length} as a scored set</button><button class="btn sm" id="lecQuizOnly">Only NTU COOL quiz questions</button></div>
  <div id="lecQs">${qs.map(qHTML).join("")}</div>
  <div class="pn">${prev ? `<a class="btn" href="#lec-${prev.id}">← ${esc(prev.code)}</a>` : "<span></span>"}${next ? `<a class="btn" href="#lec-${next.id}">${esc(next.code)} →</a>` : ""}</div></div>`;
  $("#doneBtn").onclick = () => { S.done[id] ? delete S.done[id] : (S.done[id] = Date.now()); save(); viewLecture(id); toast(S.done[id] ? "Lecture marked completed" : "Marked not completed"); };
  $("#openAll").onclick = () => $$("details.sec", VIEW).forEach(d => d.open = true);
  $("#closeAll").onclick = () => $$("details.sec", VIEW).forEach(d => d.open = false);
  $$("[data-jump]", VIEW).forEach(a => a.onclick = e => { e.preventDefault(); const el = document.getElementById(a.dataset.jump); if (el) { if (el.tagName === "DETAILS") el.open = true; el.scrollIntoView({ block: "start" }); } });
  // the three marker buttons sit inside <summary>; stop the click from toggling the section
  $$("[data-bm],[data-diff],[data-rev]", VIEW).forEach(b => b.onclick = e => {
    e.preventDefault(); e.stopPropagation();
    const kind = b.dataset.bm ? "bookmarks" : b.dataset.diff ? "difficult" : "revise";
    const key = b.dataset.bm || b.dataset.diff || b.dataset.rev, sid = key.split(":")[1], sec = l.sections.find(s => s.id === sid);
    if (S[kind][key]) delete S[kind][key]; else S[kind][key] = { lec: id, sec: sid, topic: l.code + " · " + sec.title, note: "", ts: Date.now() };
    b.setAttribute("aria-pressed", !!S[kind][key]); save();
    toast(kind === "bookmarks" ? (S[kind][key] ? "Bookmarked" : "Bookmark removed") : kind === "difficult" ? (S[kind][key] ? "Marked difficult" : "Unmarked") : (S[kind][key] ? "Added to revision list" : "Removed from revision list"));
  });
  $("#lecSet").onclick = () => startSet("lecture:" + id, "all");
  $("#lecQuizOnly").onclick = () => { pf = { lec: id, sub: "", type: "", diff: "", src: "quiz", only: "", kw: "", size: pf.size }; currentSet = null; go("practice"); };
  wireQs($("#lecQs"));
}

/* ---------- questions ---------- */
const TYPE = { mcq: "Multiple choice", multi: "Select all that apply", tf: "True / false", num: "Numerical", short: "Short answer", match: "Matching" };
const DIFF = ["", "Basic", "Intermediate", "Advanced", "Professor-level"];
function qHTML(q) {
  const a = S.attempts[q.id], lec = lecById(q.lec);
  let body = "";
  if (q.type === "mcq" || q.type === "tf") {
    const opts = q.type === "tf" ? ["True", "False"] : q.options;
    body = `<div class="opts">${opts.map((o, i) => `<label class="opt"><input type="radio" name="${q.id}" value="${i}"><span>${esc(o)}</span></label>`).join("")}</div>`;
  } else if (q.type === "multi") {
    body = `<div class="opts">${q.options.map((o, i) => `<label class="opt"><input type="checkbox" value="${i}"><span>${esc(o)}</span></label>`).join("")}</div>`;
  } else if (q.type === "num") {
    body = `<input type="number" step="any" inputmode="decimal" placeholder="Your answer" aria-label="Your numeric answer">`;
  } else if (q.type === "short") {
    body = `<textarea placeholder="Write your answer, then submit to compare with the model answer" aria-label="Your answer"></textarea>`;
  } else if (q.type === "match") {
    body = q.items.map((it, i) => `<div class="mrow" data-i="${i}"><span>${esc(it[0])}</span><select aria-label="Match for ${esc(it[0])}"><option value="">Choose…</option>${q.choices.map(c => `<option>${esc(c)}</option>`).join("")}</select></div>`).join("");
  }
  const sec = lec && lec.sections.find(x => x.id === q.sub);
  return `<article class="q" data-q="${q.id}"><div class="qmeta"><span class="badge">${TYPE[q.type]}</span><span class="badge">${DIFF[q.diff]}</span><span class="badge ${q.src.startsWith("Quiz") ? "red" : ""}">${esc(q.src)}</span>${lec ? `<span class="badge">${esc(lec.code)}${sec && sec.id !== "quiz" ? " · " + esc(sec.title) : ""}</span>` : ""}${a ? `<span class="badge ${a.ok ? "ok" : "red"}">Last: ${a.ok ? "correct" : "wrong"}</span>` : ""}</div>
  <div class="prompt">${esc(q.prompt)}</div>${q.html || ""}${q.img ? `<img class="qimg" src="${q.img}" alt="Question figure" loading="lazy">` : ""}${body}
  <div class="row" style="margin-top:12px"><button class="btn blue sm" data-act="submit">Submit</button></div><div class="fbwrap"></div></article>`;
}
function record(q, ok) {
  const prev = S.attempts[q.id];
  S.attempts[q.id] = { ok, n: (prev ? prev.n : 0) + 1, ts: Date.now() };
  if (!ok) S.wrong[q.id] = { ts: Date.now(), fixed: false };
  else if (S.wrong[q.id]) S.wrong[q.id].fixed = true;
  save(true);
  if (currentSet) setProgress(q.id, ok);
}
function grade(card) {
  const q = Q.find(x => x.id === card.dataset.q), fb = $(".fbwrap", card);
  let ok = false, msg = "", answered = true;
  if (q.type === "mcq" || q.type === "tf") {
    const sel = $("input:checked", card); if (!sel) answered = false;
    else {
      const v = +sel.value, ans = q.type === "tf" ? (q.answer ? 0 : 1) : q.answer; ok = v === ans;
      $$("label.opt", card).forEach((lb, i) => { if (i === ans) lb.classList.add("good"); else if (i === v) lb.classList.add("bad"); });
      msg = ok ? "Correct." : `Not quite. Answer: ${esc(q.type === "tf" ? (q.answer ? "True" : "False") : q.options[ans])}.`;
    }
  } else if (q.type === "multi") {
    const sel = $$("input:checked", card).map(x => +x.value); if (!sel.length) answered = false;
    else {
      let right = 0, wrongT = 0;
      $$("label.opt", card).forEach((lb, i) => { const inA = q.answer.includes(i), t = sel.includes(i);
        if (inA && t) { lb.classList.add("good"); right++; } else if (!inA && t) { lb.classList.add("bad"); wrongT++; } else if (inA) lb.classList.add("miss"); });
      ok = right === q.answer.length && wrongT === 0;
      // partial credit like ntu cool: each right tick earns, each wrong tick costs
      const pts = Math.max(0, right - wrongT) / q.answer.length;
      msg = ok ? "Correct: every right option and nothing extra." : `Partial: ${right} of ${q.answer.length} right ticks, ${wrongT} wrong tick${wrongT === 1 ? "" : "s"} (≈ ${Math.round(pts * 100)}% credit). Dashed green = options you missed.`;
    }
  } else if (q.type === "num") {
    const raw = $("input", card).value.trim(); if (raw === "") answered = false;
    else { const v = parseFloat(raw.replace(",", ".")); ok = Math.abs(v - q.answer) <= (q.tol || 1e-9) + 1e-9; msg = ok ? `Correct (${q.answer}).` : `Not quite. Answer: ${q.answer}.`; }
  } else if (q.type === "match") {
    const rows = $$(".mrow", card); if (rows.some(r => !$("select", r).value)) answered = false;
    else { let c = 0; rows.forEach((r, i) => { const good = $("select", r).value === q.items[i][1]; r.classList.add(good ? "good" : "bad"); if (good) c++;
        else if (!$(".ans", r)) r.insertAdjacentHTML("beforeend", `<span class="small ans" style="color:var(--ok)">→ ${esc(q.items[i][1])}</span>`); });
      ok = c === rows.length; msg = ok ? "All matched correctly." : `${c} of ${rows.length} correct.`; }
  } else if (q.type === "short") {
    if (!$("textarea", card).value.trim()) answered = false;
    else {
      fb.innerHTML = `<div class="fb neutral"><b>Model answer</b>${esc(q.answer)}<div class="row" style="margin-top:10px"><button class="btn sm" data-self="1">I got it right</button><button class="btn sm" data-self="0">I missed something</button></div></div>`;
      $$("[data-self]", fb).forEach(b => b.onclick = () => { const good = b.dataset.self === "1"; record(q, good); fb.innerHTML = `<div class="fb ${good ? "good" : "bad"}"><b>${good ? "Marked correct" : "Saved to your weak list"}</b>${esc(q.answer)}</div>` + retryBtn(); wireRetry(card); });
      $("[data-act=submit]", card).disabled = true; return;
    }
  }
  if (!answered) { toast("Answer first, then submit"); return; }
  record(q, ok);
  $$("input,select,textarea", card).forEach(x => x.disabled = true);
  $("[data-act=submit]", card).disabled = true;
  fb.innerHTML = `<div class="fb ${ok ? "good" : "bad"}"><b>${msg}</b>${q.explain ? esc(q.explain) : ""}${keyNote(q)}</div>` + retryBtn();
  wireRetry(card);
}
// says where the answer key came from: the professor's ntu cool key, the slides, or claude
function keyNote(q) {
  const where = q.src.startsWith("Quiz") ? "Official answer from the NTU COOL key" : q.ai ? "AI-generated solution (not an official professor answer)" : /Practice/.test(q.src) ? "Practice question written by Claude; answer by Claude" : "Answer from the lecture slides";
  return `<div class="small muted" style="margin-top:6px">${where}${q.ref ? " · " + esc(q.ref) : ""}</div>`;
}
const retryBtn = () => `<div class="row" style="margin-top:8px"><button class="btn sm" data-act="retry">Try again</button></div>`;
function wireRetry(card) { const b = $("[data-act=retry]", card); if (b) b.onclick = () => { const q = Q.find(x => x.id === card.dataset.q); const n = document.createElement("div"); n.innerHTML = qHTML(q); card.replaceWith(n.firstElementChild); wireQs($(`[data-q="${q.id}"]`).parentElement); }; }
function wireQs(scope) { $$("[data-act=submit]", scope).forEach(b => { if (!b._w) { b._w = 1; b.onclick = () => grade(b.closest(".q")); } }); }

/* ---------- practice center ---------- */
let pf = { lec: "", sub: "", type: "", diff: "", src: "", only: "", kw: "", size: "10" }, currentSet = null;
function pool() {
  const kw = pf.kw.trim().toLowerCase();
  return Q.filter(q => (!pf.lec || q.lec === pf.lec) && (!pf.sub || q.sub === pf.sub) && (!pf.type || q.type === pf.type) && (!pf.diff || q.diff === +pf.diff) &&
    (!pf.src || (pf.src === "quiz" ? q.src.startsWith("Quiz") : !q.src.startsWith("Quiz"))) &&
    (!pf.only || (pf.only === "wrong" ? S.wrong[q.id] && !S.wrong[q.id].fixed : pf.only === "new" ? !S.attempts[q.id] : true)) &&
    // keyword search looks at the question text, its options and where it came from, never the answer
    (!kw || [q.prompt, q.src, (q.options || []).join(" "), (q.items || []).map(x => x[0]).join(" ")].join(" ").toLowerCase().includes(kw)));
}
// kind: quiz | wrong | filtered | all | lecture:<id> | semester
function startSet(kind, sizeOverride) {
  let p, label;
  if (kind === "quiz") { p = Q.filter(q => q.src.startsWith("Quiz")); label = "Quiz-style set"; }
  else if (kind === "wrong") { p = Q.filter(q => S.wrong[q.id] && !S.wrong[q.id].fixed); label = "Redo wrong answers"; }
  else if (kind === "filtered") { p = pool(); label = "Filtered set"; }
  else if (kind.startsWith("lecture:")) { const l = lecById(kind.slice(8)); p = Q.filter(q => q.lec === l.id); label = "All of " + l.code + " · " + l.title; }
  else if (kind === "semester") { p = Q.slice(); label = "Whole semester"; }
  else { p = Q.slice(); label = "Random set"; }
  const size = sizeOverride || pf.size;
  p = p.slice().sort(() => Math.random() - .5);
  if (size !== "all") p = p.slice(0, +size);
  if (!p.length) { toast("No questions match"); return; }
  currentSet = { ids: p.map(q => q.id), res: {}, label };
  go("practice");
}
function setProgress(id, ok) {
  if (!currentSet || !currentSet.ids.includes(id) || id in currentSet.res) return;
  currentSet.res[id] = ok;
  const n = Object.keys(currentSet.res).length, c = Object.values(currentSet.res).filter(Boolean).length;
  const bar = $("#setbar"); if (bar) $("span", bar).textContent = `${currentSet.label}: ${n}/${currentSet.ids.length} answered · ${c} correct`;
  if (n === currentSet.ids.length) {
    S.scores.push({ ts: Date.now(), label: currentSet.label, c, t: n }); save(true);
    toast(`Set finished: ${c}/${n}`);
    if (bar) bar.insertAdjacentHTML("beforeend", `<b>Score saved: ${c}/${n}</b>`);
  }
}
function drawQList() {
  const list = currentSet ? currentSet.ids.map(id => Q.find(q => q.id === id)) : pool();
  $("#qcount").textContent = currentSet ? "" : `${list.length} question${list.length === 1 ? "" : "s"} match`;
  $("#qlist").innerHTML = list.map(qHTML).join("") || `<p class="muted">No questions match these filters.</p>`;
  wireQs($("#qlist"));
}
function viewPractice() {
  const opt = (arr, v) => arr.map(([val, lab]) => `<option value="${val}" ${String(v) === String(val) ? "selected" : ""}>${esc(lab)}</option>`).join("");
  const st = qStats(), lec = lecById(pf.lec);
  const subs = lec ? lec.sections.filter(x => Q.some(q => q.lec === lec.id && q.sub === x.id)) : [];
  VIEW.innerHTML = `<h1>Practice &amp; quiz center</h1>
  <p class="muted">${Q.length} questions: every NTU COOL quiz question you've sent (${Q.filter(q => q.src.startsWith("Quiz")).length}), the slides' worked exercises, and practice questions. Answers appear only after you submit.</p>
  <div class="stats" style="max-width:560px"><div class="stat"><b>${st.tried}</b><span>tried</span></div><div class="stat"><b>${st.ok}</b><span>correct last try</span></div><div class="stat"><b>${openWrong().length}</b><span>to redo</span></div></div>
  <div class="toolbar"><input type="search" id="fKw" placeholder="Search questions by keyword (e.g. FP-tree, zip code, overfitting)" value="${esc(pf.kw)}" aria-label="Search questions"></div>
  <div class="toolbar">
    <select id="fLec" aria-label="Lecture"><option value="">All lectures</option>${opt(L.map(l => [l.id, l.code + " · " + l.title]), pf.lec)}</select>
    ${lec ? `<select id="fSub" aria-label="Subtopic"><option value="">All subtopics</option>${opt(subs.map(x => [x.id, x.id === "quiz" ? "Other quiz questions" : x.title]), pf.sub)}</select>` : ""}
    <select id="fType" aria-label="Type"><option value="">All types</option>${opt(Object.entries(TYPE), pf.type)}</select>
    <select id="fDiff" aria-label="Difficulty"><option value="">All levels</option>${opt([[1, "Basic"], [2, "Intermediate"], [3, "Advanced"], [4, "Professor-level"]], pf.diff)}</select>
    <select id="fSrc" aria-label="Source"><option value="">All sources</option>${opt([["quiz", "NTU COOL quizzes"], ["other", "Slides & practice"]], pf.src)}</select>
    <select id="fOnly" aria-label="Show"><option value="">Everything</option>${opt([["new", "Not tried yet"], ["wrong", "My wrong answers"]], pf.only)}</select>
  </div>
  <div class="row"><select id="fSize" aria-label="Set size" class="btn">${opt([["10", "Sets of 10"], ["20", "Sets of 20"], ["all", "All matching"]], pf.size)}</select>
    <button class="btn pri" id="setF">Practice set from these filters</button>
    ${lec ? `<button class="btn" id="setLec">All ${Q.filter(q => q.lec === lec.id).length} questions of ${esc(lec.code)}</button>` : ""}
    <button class="btn" id="setSem">Whole semester (${Q.length})</button>${currentSet ? `<button class="btn" id="endSet">End set</button>` : ""}</div>
  ${currentSet ? `<div class="setbar" id="setbar"><span>${esc(currentSet.label)}: ${Object.keys(currentSet.res).length}/${currentSet.ids.length} answered</span></div>` : ""}
  <p class="small muted" id="qcount"></p><div id="qlist"></div>`;
  [["fLec", "lec"], ["fSub", "sub"], ["fType", "type"], ["fDiff", "diff"], ["fSrc", "src"], ["fOnly", "only"]].forEach(([id, k]) => { const el = $("#" + id); if (el) el.onchange = e => { pf[k] = e.target.value; if (k === "lec") pf.sub = ""; currentSet = null; viewPractice(); }; });
  $("#fSize").onchange = e => { pf.size = e.target.value; };
  // redraw only the list while typing so the search box keeps focus
  let t; $("#fKw").oninput = e => { clearTimeout(t); t = setTimeout(() => { pf.kw = e.target.value; currentSet = null; const b = $("#setbar"); if (b) b.remove(); drawQList(); }, 200); };
  $("#setF").onclick = () => startSet("filtered");
  $("#setSem").onclick = () => startSet("semester", "all");
  if ($("#setLec")) $("#setLec").onclick = () => startSet("lecture:" + lec.id, "all");
  if ($("#endSet")) $("#endSet").onclick = () => { currentSet = null; viewPractice(); };
  drawQList();
}

/* ---------- formula & algorithm bank ---------- */
let ff = { q: "", topic: "" };
function viewFormulas() {
  const topics = [...new Set(DM.formulas.map(f => f.topic))];
  VIEW.innerHTML = `<h1>Formula &amp; algorithm bank</h1><p class="muted">${DM.formulas.length} formulas and ${DM.algorithms.length} algorithms, each linked to its lecture. Formulas marked "my addition" are not on the slides.</p>
  <div class="toolbar"><input type="search" id="fq" placeholder="Filter formulas (e.g. entropy, recall, cosine)" value="${esc(ff.q)}" aria-label="Filter formulas"></div>
  <div class="chips" id="fchips"><button class="chip ${ff.topic ? "" : "on"}" data-t="">All</button>${topics.map(t => `<button class="chip ${ff.topic === t ? "on" : ""}" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>
  <div class="grid" id="fgrid" style="margin-top:12px"></div>
  <div class="sec-title"><h2>Algorithms</h2></div><div class="grid">${DM.algorithms.map(a => `<div class="card" id="${a.id}"><h3>${esc(a.name)}</h3><div class="small muted"><a href="#lec-${a.lec}">${esc(lecById(a.lec).code)}</a> · input: ${esc(a.input)} · output: ${esc(a.output)}</div>
    <ol class="small">${a.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol><div class="small"><b>Complexity:</b> ${esc(a.cx)}<br><b>Pros:</b> ${esc(a.pros)}<br><b>Cons:</b> ${esc(a.cons)}</div></div>`).join("")}</div>
  <div class="sec-title"><h2>Comparisons</h2></div>${DM.comparisons.map(c => `<div class="card" style="margin:12px 0"><h3>${esc(c.title)}</h3><div class="tbl">${c.html}</div></div>`).join("")}`;
  const draw = () => {
    const q = ff.q.toLowerCase();
    const list = DM.formulas.filter(f => (!ff.topic || f.topic === ff.topic) && (!q || strip([f.name, f.f, f.vars, f.when, f.ex, f.topic].join(" ")).toLowerCase().includes(q)));
    $("#fgrid").innerHTML = list.map(f => `<div class="card fcard" id="${f.id}"><div class="row" style="justify-content:space-between"><span class="badge">${esc(f.topic)}</span><a class="small" href="#lec-${f.lec}">${esc(lecById(f.lec).code)}</a></div>
      <h3 style="margin-top:8px">${esc(f.name)} ${f.add ? '<span class="tag add">my addition</span>' : ""}</h3><div class="fx">${f.f}</div>
      <dl><dt>Variables</dt><dd>${f.vars}</dd><dt>Use when</dt><dd>${f.when}</dd><dt>Example</dt><dd>${f.ex}</dd><dt>Watch out</dt><dd>${f.mist}</dd></dl></div>`).join("") || `<p class="muted">No formula matches.</p>`;
  };
  draw();
  $("#fq").oninput = e => { ff.q = e.target.value; draw(); };
  $$("#fchips .chip").forEach(c => c.onclick = () => { ff.topic = c.dataset.t; $$("#fchips .chip").forEach(x => x.classList.toggle("on", x === c)); draw(); });
}

/* ---------- weak topics & progress ---------- */
function viewWeak() {
  const diff = Object.entries(S.difficult), rev = Object.entries(S.revise), bms = Object.entries(S.bookmarks);
  const wrong = openWrong().map(id => Q.find(q => q.id === id));
  const sc = S.scores.slice(-12);
  const row = (k, v, kind) => `<li><span><a href="#lec-${esc(v.lec)}" data-goto="${esc(v.lec)}" data-sec="${esc(v.sec || "")}">${esc(v.topic)}</a> <span class="small muted">${esc(v.note || "")}</span></span><button class="btn sm" data-rm="${kind}" data-k="${esc(k)}">Remove</button></li>`;
  VIEW.innerHTML = `<h1>Weak topics &amp; progress</h1>
  <div class="grid">
    <div class="card"><h3>Lecture progress</h3><ul class="list">${L.map(l => { const s = qStats(q => q.lec === l.id); return `<li><a href="#lec-${l.id}">${esc(l.code)} · ${esc(l.title)}</a><span class="row" style="gap:6px">${s.tried ? `<span class="badge">${s.ok}/${s.tried}</span>` : ""}<span class="badge ${S.done[l.id] ? "ok" : ""}">${S.done[l.id] ? "Done" : "—"}</span></span></li>`; }).join("")}</ul></div>
    <div class="card"><h3>Quiz score history</h3>${sc.length ? `<div class="bars">${sc.map(s => `<div style="height:${Math.max(4, 100 * s.c / s.t)}%" title="${esc(s.label)} ${fmtDate(s.ts)}"><span>${s.c}/${s.t}</span></div>`).join("")}</div><p class="small muted">Last ${sc.length} finished sets of 10, oldest left.</p>` : `<p class="muted">Finish a set of 10 in the Practice center and your scores appear here.</p>`}
      <h4>Per question type</h4><ul class="list">${Object.entries(TYPE).map(([t, n]) => { const s = qStats(q => q.type === t); return `<li><span>${n}</span><span class="small muted">${s.tried ? `${s.ok}/${s.tried} correct` : "not tried"}</span></li>`; }).join("")}</ul></div>
  </div>
  <div class="sec-title"><h2>Topics marked difficult</h2><span class="small muted">From your quiz scores and the ! button</span></div>
  <div class="card">${diff.length ? `<ul class="list">${diff.map(([k, v]) => row(k, v, "difficult")).join("")}</ul>` : `<p class="muted">None.</p>`}
    <form id="addWeak" class="toolbar" style="margin-top:10px"><select id="wLec" aria-label="Lecture">${L.map(l => `<option value="${l.id}">${esc(l.code)}</option>`).join("")}</select><input type="search" id="wTopic" placeholder="Add a topic you find hard" aria-label="Topic"><button class="btn sm">Add</button></form></div>
  <div class="sec-title"><h2>Revision list</h2></div><div class="card">${rev.length ? `<ul class="list">${rev.map(([k, v]) => row(k, v, "revise")).join("")}</ul>` : `<p class="muted">Use the ↻ button on any lecture section.</p>`}</div>
  <div class="sec-title"><h2>Bookmarks</h2></div><div class="card">${bms.length ? `<ul class="list">${bms.map(([k, v]) => row(k, v, "bookmarks")).join("")}</ul>` : `<p class="muted">Use the ★ button on any lecture section.</p>`}</div>
  <div class="sec-title"><h2>Questions you got wrong (${wrong.length})</h2>${wrong.length ? `<button class="btn sm pri" id="redo">Redo as a set</button>` : ""}</div>
  <div id="wq">${wrong.map(qHTML).join("") || `<p class="muted">No open wrong answers. Questions you later answer correctly leave this list.</p>`}</div>`;
  $$("[data-rm]", VIEW).forEach(b => b.onclick = () => { delete S[b.dataset.rm][b.dataset.k]; save(); viewWeak(); });
  $$("[data-goto]", VIEW).forEach(a => a.onclick = e => { e.preventDefault(); go("lec-" + a.dataset.goto, a.dataset.sec ? a.dataset.goto + "-" + a.dataset.sec : null); });
  $("#addWeak").onsubmit = e => { e.preventDefault(); const t = $("#wTopic").value.trim(); if (!t) return; S.difficult["u:" + Date.now()] = { lec: $("#wLec").value, topic: t, note: "added by you", ts: Date.now() }; save(); viewWeak(); };
  if ($("#redo")) $("#redo").onclick = () => startSet("wrong", "all");
  wireQs($("#wq"));
}

/* ---------- final revision ---------- */
function viewRevision() {
  VIEW.innerHTML = `<h1>Final exam revision</h1><p class="muted">Condensed notes, cheat-sheet formulas, glossary, traps and a readiness checklist. Print this page (or save as PDF) for a paper copy.</p>
  <div class="chips"><a class="chip" href="#revision" data-j="rv-notes">Condensed notes</a><a class="chip" href="#revision" data-j="rv-cheat">Cheat sheet</a><a class="chip" href="#revision" data-j="rv-gloss">Glossary</a><a class="chip" href="#revision" data-j="rv-mem">Memorize vs understand</a><a class="chip" href="#revision" data-j="rv-check">Readiness checklist</a></div>
  <div class="sec-title" id="rv-notes"><h2>Condensed notes and exam traps</h2></div>
  ${L.map(l => `<div class="card" style="margin:10px 0"><h3><a href="#lec-${l.id}">${esc(l.code)} · ${esc(l.title)}</a></h3><p class="small muted">${esc(l.summary)}</p><ul>${l.exam.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}
  <div class="sec-title" id="rv-cheat"><h2>Formula cheat sheet</h2><span class="small muted">Draft for your one-paper sheet</span></div>
  <div class="card cheat">${DM.formulas.map(f => `<div class="item"><b>${esc(f.name)}</b><div class="fx">${f.f}</div></div>`).join("")}<div class="item"><b>Z values</b><div class="fx">90% 1.65 · 95% 1.96 · 98% 2.33 · 99% 2.58</div></div></div>
  <div class="sec-title" id="rv-gloss"><h2>Glossary</h2></div>
  <div class="card"><div class="tbl"><table class="stack"><thead><tr><th>Term</th><th>Definition</th></tr></thead><tbody>${DM.glossary.map(g => `<tr><td><b>${esc(g[0])}</b></td><td>${esc(g[1])}</td></tr>`).join("")}</tbody></table></div></div>
  <div class="sec-title" id="rv-mem"><h2>Memorize vs understand</h2></div>
  <div class="grid"><div class="card"><h3>Memorize</h3><ul>${DM.memorize.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div><div class="card"><h3>Understand deeply</h3><ul>${DM.understand.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></div>
  <div class="sec-title" id="rv-check"><h2>Readiness checklist</h2><span class="small muted">${DM.checklist.filter((_, i) => S.checks[i]).length} / ${DM.checklist.length}</span></div>
  <div class="card"><ul class="list check">${DM.checklist.map((c, i) => `<li style="justify-content:flex-start"><input type="checkbox" id="ck${i}" ${S.checks[i] ? "checked" : ""}><label for="ck${i}">${esc(c)}</label></li>`).join("")}</ul></div>`;
  $$("[data-j]", VIEW).forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById(a.dataset.j).scrollIntoView({ block: "start" }); });
  $$(".check input", VIEW).forEach((c, i) => c.onchange = () => { c.checked ? S.checks[i] = 1 : delete S.checks[i]; save(true); });
}

/* ---------- save, sync, export ---------- */
async function download(name, text) {
  // on claude the frame blocks normal downloads, so ask the downloads capability first
  try { if (window.claude && window.claude.use) { const d = await window.claude.use("downloads"); if (d) { await d.save({ filename: name, data: text }); return true; } } } catch (e) {}
  try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "application/json" })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); return true; } catch (e) { return false; }
}
function viewSync() {
  const local = (() => { try { localStorage.setItem(KEY + "-t", "1"); localStorage.removeItem(KEY + "-t"); return true; } catch (e) { return false; } })();
  VIEW.innerHTML = `<div class="reading"><h1>Save, sync &amp; export</h1>
  <div class="card"><h3>Where your progress lives</h3><p><b>${esc(syncNote)}.</b> ${local ? "This browser also keeps a copy." : "This browser blocks storage, so progress lasts only while the page is open: export before closing."}</p>
  <ul class="small"><li><b>Claude-hosted page:</b> progress syncs through your Claude account, so the same link on your MacBook, iPhone and iPad shows the same progress when you are signed in.</li>
  <li><b>Downloaded file or your own website (GitHub Pages, Netlify):</b> progress stays in that one browser. Use export and import below to move it between devices.</li></ul></div>
  <div class="card" style="margin-top:14px"><h3>Export progress</h3><p class="small muted">Completed lectures, bookmarks, weak topics, quiz attempts, scores and checklist.</p>
  <div class="row"><button class="btn pri" id="exp">Download backup (.json)</button><button class="btn" id="cpy">Copy backup text</button></div>
  <textarea class="io" id="expText" readonly aria-label="Backup text"></textarea></div>
  <div class="card" style="margin-top:14px"><h3>Import progress</h3><p class="small muted">Choose a backup file or paste backup text. This replaces the progress on this device${dbDoc ? " and in your Claude account" : ""}.</p>
  <div class="row"><input type="file" id="impFile" accept=".json,application/json" aria-label="Backup file"></div>
  <textarea class="io" id="impText" placeholder="…or paste backup text here" aria-label="Paste backup text"></textarea>
  <div class="row" style="margin-top:8px"><button class="btn blue" id="imp">Import pasted text</button></div><p id="impMsg" class="small"></p></div>
  <div class="card" style="margin-top:14px"><h3>Start over</h3><p class="small muted">Clears all progress. Export first if you might want it back.</p><button class="btn" id="reset">Reset progress…</button><span id="resetConfirm"></span></div></div>`;
  const dump = () => JSON.stringify(S);
  $("#expText").value = dump();
  $("#exp").onclick = async () => { const ok = await download("dm2026-progress-" + new Date().toISOString().slice(0, 10) + ".json", dump()); toast(ok ? "Backup saved" : "Download blocked: use Copy instead"); };
  $("#cpy").onclick = async () => { try { await navigator.clipboard.writeText(dump()); toast("Backup copied"); } catch (e) { $("#expText").select(); toast("Select-all is on: copy with ⌘C"); } };
  const doImport = txt => { try { const o = JSON.parse(txt); if (!o || typeof o !== "object" || !("done" in o)) throw 0; S = Object.assign(blank(), o); save(); $("#impMsg").textContent = "Imported. Your progress is restored."; toast("Progress imported"); } catch (e) { $("#impMsg").textContent = "That doesn't look like a DM2026 backup."; } };
  $("#impFile").onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => doImport(r.result); r.readAsText(f); };
  $("#imp").onclick = () => doImport($("#impText").value);
  $("#reset").onclick = () => { $("#resetConfirm").innerHTML = ` <button class="btn sm pri" id="reset2">Yes, clear everything</button>`; $("#reset2").onclick = () => { S = blank(); DM.weakSeeds.forEach(w => { S.difficult["seed:" + w.topic] = { lec: w.lec, topic: w.topic, note: w.note, ts: 0 }; }); S.seeded = true; save(); viewSync(); toast("Progress reset"); }; };
}

/* ---------- search ---------- */
const IDX = [];
L.forEach(l => l.sections.forEach(s => IDX.push({ kind: "Lecture " + l.code, title: s.title, text: strip(s.html), go: () => go("lec-" + l.id, l.id + "-" + s.id) })));
DM.formulas.forEach(f => IDX.push({ kind: "Formula", title: f.name, text: strip([f.f, f.vars, f.when, f.ex].join(" ")), go: () => { ff = { q: "", topic: "" }; go("formulas", f.id); } }));
DM.algorithms.forEach(a => IDX.push({ kind: "Algorithm", title: a.name, text: a.steps.join(" "), go: () => go("formulas", a.id) }));
if (window.Atlas) window.Atlas.nodes.forEach(n => IDX.push({ kind: "Atlas concept", title: n.n, text: n.d || "", go: () => go("atlas-n-" + n.id) }));
DM.glossary.forEach(g => IDX.push({ kind: "Glossary", title: g[0], text: g[1], go: () => go("revision", "rv-gloss") }));
Q.forEach(q => IDX.push({ kind: "Question · " + (lecById(q.lec) || {}).code, title: q.prompt.slice(0, 90), text: q.prompt, go: () => { pf = { lec: q.lec, sub: q.sub, type: "", diff: "", src: "", only: "", kw: q.prompt.slice(0, 40), size: pf.size }; currentSet = null; go("practice", null); } }));
const ov = $("#overlay"), si = $("#sInput"), sr = $("#sRes");
let hits = [], selI = 0;
function openSearch() { ov.classList.add("open"); si.value = ""; sr.innerHTML = `<p class="muted small" style="padding:10px">Type at least 2 letters. Searches every lecture section, formula, algorithm, atlas concept, glossary term and question.</p>`; setTimeout(() => si.focus(), 30); }
function closeSearch() { ov.classList.remove("open"); }
function snippet(t, q) { const i = t.toLowerCase().indexOf(q); if (i < 0) return esc(t.slice(0, 110)); const a = Math.max(0, i - 50); return (a ? "…" : "") + esc(t.slice(a, i)) + "<mark>" + esc(t.slice(i, i + q.length)) + "</mark>" + esc(t.slice(i + q.length, i + q.length + 70)) + "…"; }
si.oninput = () => {
  const q = si.value.trim().toLowerCase(); selI = 0;
  if (q.length < 2) { sr.innerHTML = ""; hits = []; return; }
  hits = IDX.map(x => ({ x, s: (x.title.toLowerCase().includes(q) ? 3 : 0) + (x.text.toLowerCase().includes(q) ? 1 : 0) })).filter(h => h.s).sort((a, b) => b.s - a.s).slice(0, 40);
  sr.innerHTML = hits.length ? hits.map((h, i) => `<a href="#" data-i="${i}" class="${i === 0 ? "sel" : ""}"><b>${esc(h.x.title)}</b><small>${esc(h.x.kind)} · ${snippet(h.x.text, q)}</small></a>`).join("") : `<p class="muted small" style="padding:10px">No matches.</p>`;
  $$("a", sr).forEach(a => a.onclick = e => { e.preventDefault(); closeSearch(); hits[+a.dataset.i].x.go(); });
};
si.onkeydown = e => {
  if (e.key === "Escape") closeSearch();
  if (!hits.length) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); selI = (selI + (e.key === "ArrowDown" ? 1 : hits.length - 1)) % hits.length; $$("a", sr).forEach((a, i) => a.classList.toggle("sel", i === selI)); $$("a", sr)[selI].scrollIntoView({ block: "nearest" }); }
  if (e.key === "Enter") { e.preventDefault(); closeSearch(); hits[selI].x.go(); }
};
ov.onclick = e => { if (e.target === ov) closeSearch(); };
$("#searchBtn").onclick = openSearch;
document.addEventListener("keydown", e => { if ((e.key === "/" || (e.key === "k" && (e.metaKey || e.ctrlKey))) && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); } });

persist();
route();
}
