/* data mining atlas: the interactive part (map, concept cards, method guide, scenarios, relationships, mock exam map, drills, progress).
   plain js, no libraries. app.js calls Atlas.view(hash, ctx) for every #atlas... route.
   ctx gives us the portal's own helpers and state, so progress lives in the same S object (S.atlas) and syncs the same way. */
window.Atlas = (function () {
const A = DM.atlas;
const byId = Object.fromEntries(A.nodes.map(n => [n.id, n]));
const areaById = Object.fromEntries(A.areas.map(a => [a.id, a]));
const kids = {}; A.nodes.forEach(n => { if (n.p) (kids[n.p] = kids[n.p] || []).push(n.id); });
const KIND = { area: "Area", family: "Family / group", algorithm: "Algorithm", technique: "Technique", measure: "Measure / formula", concept: "Concept", model: "Model" };
const STATUS = [["new", "Not studied"], ["learning", "Learning"], ["understood", "Understood"], ["revise", "Needs revision"]];
const TABS = [["atlas", "Map"], ["atlas-guide", "Method guide"], ["atlas-scen", "Scenarios"], ["atlas-links", "Relationships"], ["atlas-exam", "Mock exam map"], ["atlas-drill", "Drill"], ["atlas-prog", "Progress & coverage"]];
// every relation an edge takes part in, both directions
const rel = {}; A.edges.forEach((e, i) => { (rel[e.from] = rel[e.from] || []).push(i); (rel[e.to] = rel[e.to] || []).push(i); });

let C = null; // ctx from app.js (S getter, save, go, esc, toast, VIEW, lecById)
const esc = s => C.esc(s);
const st = () => { const S = C.S; if (!S.atlas) S.atlas = { status: {}, explored: {}, wrong: {}, confused: {} }; ["status", "explored", "wrong", "confused"].forEach(k => S.atlas[k] = S.atlas[k] || {}); return S.atlas; };
// turn the [i] / [ns] markers in the data into visible labels
const tx = s => esc(s).replace(/\[i(?::\s*([^\]]*))?\]/g, (m, t) => `<span class="tag odd" title="My interpretation, not stated on the slides">interpretation</span>${t ? ` <span class="muted">${t}</span>` : ""}`)
  .replace(/\[ns(?::\s*([^\]]*))?\]/g, (m, t) => `<span class="tag add" title="Not specified in the course materials">not specified</span>${t ? ` <span class="muted">${t}</span>` : ""}`);
const nlink = id => byId[id] ? `<a href="#atlas-n-${id}" class="nl a-${byId[id].a}">${esc(byId[id].n)}</a>` : esc(id);
const lecName = id => { const l = C.lecById(id); return l ? l.code + " · " + l.title : id; };
const chain = id => { const out = []; let n = byId[id]; while (n && n.p) { n = byId[n.p]; if (n) out.unshift(n); } return out; };
const statusOf = id => st().status[id] || "new";
const tabs = cur => `<div class="lec-head" style="margin-bottom:14px"><div class="kicker">Data Mining Atlas</div>
  <nav class="chips" aria-label="Atlas sections">${TABS.map(t => `<a class="chip ${cur === t[0] ? "on" : ""}" href="#${t[0]}">${t[1]}</a>`).join("")}</nav></div>`;
const legendNote = `<p class="small muted">Labels: <span class="tag odd">interpretation</span> = my reading, not stated on the slides. <span class="tag add">not specified</span> = the course materials don't say. Everything else comes from your lecture handouts, with slide numbers.</p>`;

/* =====================================================================
   MAP
   ===================================================================== */
// radial tree layout, computed once for the whole tree. each area gets a slice of the circle sized by how many leaves it has.
const POS = {};
(function layout() {
  const leaves = id => (kids[id] || []).length ? kids[id].reduce((s, k) => s + leaves(k), 0) : 1;
  const RAD = [0, 340, 660, 920, 1150, 1350];
  const place = (id, a0, a1, depth) => {
    const mid = (a0 + a1) / 2, r = RAD[Math.min(depth, RAD.length - 1)];
    POS[id] = { x: Math.cos(mid) * r, y: Math.sin(mid) * r, ang: mid, depth };
    const ch = kids[id] || [], tot = ch.reduce((s, k) => s + leaves(k), 0);
    let a = a0; ch.forEach(k => { const w = (a1 - a0) * leaves(k) / tot; place(k, a, a + w, depth + 1); a += w; });
  };
  // small areas get a bonus so they aren't squeezed into a sliver of the circle
  const wt = id => leaves(id) + 10, tot = A.areas.reduce((s, a) => s + wt(a.id), 0);
  let a = -Math.PI / 2;
  A.areas.forEach(ar => { const w = 2 * Math.PI * wt(ar.id) / tot; place(ar.id, a, a + w, 1); a += w; });
})();

const M = { expanded: new Set(A.areas.map(a => a.id)), sel: null, edge: null, lec: "", kind: "", q: "", showAll: false, vb: null };
const visible = id => { let n = byId[id]; while (n && n.p) { if (!M.expanded.has(n.p)) return false; n = byId[n.p]; } return true; };
const matches = n => (!M.lec || n.l === M.lec || (n.k === "area" && areaById[n.id].lec.includes(M.lec))) && (!M.kind || n.k === M.kind);
const reveal = id => chain(id).forEach(p => M.expanded.add(p.id));
const R = { area: 24, family: 13, algorithm: 11, technique: 9, measure: 8, concept: 8, model: 10 };

function svgMap() {
  const vis = A.nodes.filter(n => visible(n.id));
  const visSet = new Set(vis.map(n => n.id));
  const selRel = M.sel ? new Set((rel[M.sel] || []).flatMap(i => [A.edges[i].from, A.edges[i].to])) : null;
  if (selRel) { selRel.add(M.sel); (kids[M.sel] || []).forEach(k => selRel.add(k)); if (byId[M.sel].p) selRel.add(byId[M.sel].p); }
  const q = M.q.trim().toLowerCase();
  const hit = n => q.length > 1 && (n.n.toLowerCase().includes(q) || (n.d || "").toLowerCase().includes(q));
  let s = "";
  // tree lines (parent to child)
  vis.forEach(n => { if (n.p && visSet.has(n.p)) { const a = POS[n.p], b = POS[n.id]; const dim = selRel && !(selRel.has(n.id) && selRel.has(n.p)); s += `<line class="tl${dim ? " dim" : ""}" x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}"/>`; } });
  A.areas.forEach(ar => { const b = POS[ar.id]; s += `<line class="tl root${selRel ? " dim" : ""}" x1="0" y1="0" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}"/>`; });
  // relationship edges: only for the selected node (or all, if asked), and only between visible nodes
  const edgeIdx = M.sel ? (rel[M.sel] || []) : M.showAll ? A.edges.map((e, i) => i) : [];
  edgeIdx.forEach(i => {
    const e = A.edges[i]; if (!visSet.has(e.from) || !visSet.has(e.to)) return;
    const a = POS[e.from], b = POS[e.to];
    // bend the curve toward the middle so it doesn't sit on top of the tree lines
    const mx = (a.x + b.x) / 2 * 0.72, my = (a.y + b.y) / 2 * 0.72;
    const d = `M${a.x.toFixed(1)},${a.y.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}`;
    const on = M.edge === i;
    s += `<g class="re${on ? " on" : ""}" data-e="${i}"><path class="hit" d="${d}"/><path class="ln" d="${d}" marker-end="url(#arr)"/>`;
    if (M.sel || on) { const lx = 0.25 * a.x + 0.5 * mx + 0.25 * b.x, ly = 0.25 * a.y + 0.5 * my + 0.25 * b.y; s += `<g transform="translate(${lx.toFixed(1)},${ly.toFixed(1)})"><text class="el ns" text-anchor="middle">${esc(e.type)}</text></g>`; }
    s += `</g>`;
  });
  s += `<g class="ns"><circle class="core" r="40"/><text class="coret" y="5" text-anchor="middle">Data mining</text></g>`;
  vis.forEach(n => {
    const p = POS[n.id], r = R[n.k] || 8, hidden = (kids[n.id] || []).length && !M.expanded.has(n.id);
    const dim = (selRel && !selRel.has(n.id)) || !matches(n);
    // labels point away from the centre: right half to the right, left half to the left
    const right = Math.cos(p.ang) >= -0.01, lab = n.k === "area";
    const tX = right ? r + 7 : -r - 7, tY = lab ? 6 : 4;
    const stt = statusOf(n.id);
    s += `<g class="nd a-${n.a} k-${n.k} s-${stt}${dim ? " dim" : ""}${M.sel === n.id ? " sel" : ""}${hit(n) ? " hit" : ""}" data-n="${n.id}" transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)})" tabindex="0" role="button" aria-label="${esc(n.n)}"><g class="ns">
      <circle r="${r}"/>${stt !== "new" ? `<circle class="ring" r="${r + 4}"/>` : ""}${hidden ? `<text class="plus" y="4" text-anchor="middle">+</text>` : ""}
      <text class="lb${lab ? " big" : ""}" x="${tX}" y="${tY}" text-anchor="${right ? "start" : "end"}">${esc(n.n)}</text></g></g>`;
  });
  return s;
}

function panelHTML() {
  if (M.edge != null) {
    const e = A.edges[M.edge];
    return `<h3>Relationship</h3><p class="relline">${nlink(e.from)} <b class="rt">${esc(e.type)}</b> ${nlink(e.to)}</p><p>${tx(e.why)}</p>
      <div class="row"><button class="btn sm" data-pick="${e.from}">Go to ${esc(byId[e.from].n)}</button><button class="btn sm" data-pick="${e.to}">Go to ${esc(byId[e.to].n)}</button><button class="btn sm" data-clear>Close</button></div>`;
  }
  if (!M.sel) return `<h3>How to use the map</h3><ul class="small"><li>Click a dot to open it and see what it connects to. Dots with + have hidden children.</li><li>Drag to move, scroll or pinch to zoom.</li><li>When something is selected, its relationships appear as arrows with a label. Click an arrow to read why they connect.</li><li>Rings: green = understood, amber = learning, red = needs revision.</li></ul>${legendNote}`;
  const n = byId[M.sel], rs = rel[n.id] || [], hiddenN = rs.filter(i => { const e = A.edges[i]; return !visible(e.from) || !visible(e.to); }).length;
  const ch = chain(n.id);
  return `<div class="small muted">${ch.length ? ch.map(c => nlink(c.id)).join(" › ") + " ›" : "Area"}</div>
    <h3 style="margin-top:4px">${esc(n.n)}</h3><div class="row" style="gap:6px;margin-bottom:6px"><span class="badge">${KIND[n.k]}</span>${n.sup ? `<span class="badge blue">${esc(n.sup)}</span>` : ""}<span class="badge">${esc(C.lecById(n.l).code)}</span></div>
    <p>${tx(n.d)}</p>
    ${statusBtns(n.id)}
    <div class="row" style="margin:10px 0"><a class="btn pri sm" href="#atlas-n-${n.id}">Open full card</a>${(kids[n.id] || []).length ? `<button class="btn sm" data-tog="${n.id}">${M.expanded.has(n.id) ? "Collapse" : "Expand"}</button>` : ""}<button class="btn sm" data-clear>Deselect</button></div>
    ${rs.length ? `<h4>Connections (${rs.length})</h4><ul class="rels">${rs.map(i => { const e = A.edges[i], out = e.from === n.id; return `<li><button class="linkbtn" data-edge="${i}">${out ? `<b class="rt">${esc(e.type)}</b> ${esc(byId[e.to].n)}` : `${esc(byId[e.from].n)} <b class="rt">${esc(e.type)}</b> this`}</button></li>`; }).join("")}</ul>
      ${hiddenN ? `<button class="btn sm" data-showrel="${n.id}">Show ${hiddenN} connection${hiddenN > 1 ? "s" : ""} hidden in collapsed branches</button>` : ""}` : `<p class="small muted">No cross-links recorded for this one; see its parent and children.</p>`}`;
}
function statusBtns(id) {
  const cur = statusOf(id);
  return `<div class="stat-btns" role="group" aria-label="My status">${STATUS.map(s => `<button class="chip sm st-${s[0]} ${cur === s[0] ? "on" : ""}" data-st="${s[0]}" data-id="${id}">${s[1]}</button>`).join("")}</div>`;
}
function setStatus(id, s) { const a = st(); if (s === "new") delete a.status[id]; else a.status[id] = s; C.save(); C.toast(byId[id].n + ": " + STATUS.find(x => x[0] === s)[1]); }

function viewMap() {
  C.VIEW.innerHTML = `${tabs("atlas")}
  <h1 style="margin-bottom:6px">Data Mining Atlas</h1><p class="muted" style="margin-top:0">${A.nodes.length} concepts from your five handouts, arranged by what they are part of, with ${A.edges.length} labelled relationships between them.</p>
  <div class="toolbar">
    <input type="search" id="amQ" placeholder="Find a concept (e.g. silhouette, BM25, FP-tree)" value="${esc(M.q)}" aria-label="Find a concept">
    <select id="amLec" aria-label="Filter by lecture"><option value="">All lectures</option>${DM.lectures.map(l => `<option value="${l.id}" ${M.lec === l.id ? "selected" : ""}>${esc(l.code)} · ${esc(l.title)}</option>`).join("")}</select>
    <select id="amKind" aria-label="Filter by category"><option value="">All categories</option>${Object.entries(KIND).filter(k => k[0] !== "area").map(k => `<option value="${k[0]}" ${M.kind === k[0] ? "selected" : ""}>${k[1]}</option>`).join("")}</select>
  </div>
  <div class="row" style="margin-bottom:10px"><button class="btn sm" id="amExp">Expand all</button><button class="btn sm" id="amCol">Collapse to areas</button><button class="btn sm" id="amAll" aria-pressed="${M.showAll}">Show every relationship</button><button class="btn sm" id="amReset">Reset view</button></div>
  <div id="amHits"></div>
  <div class="amwrap"><div class="amstage" id="amStage"><svg id="amSvg" role="img" aria-label="Concept map">
    <defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="arrh"/></marker></defs><g id="amG"></g></svg>
    <div class="amzoom"><button class="iconbtn" id="amIn" aria-label="Zoom in">+</button><button class="iconbtn" id="amOut" aria-label="Zoom out">−</button></div></div>
    <aside class="card ampanel" id="amPanel" aria-live="polite"></aside></div>
  <div class="legend">${A.areas.map(a => `<span><i class="sw a-${a.id}"></i>${esc(a.n)}</span>`).join("")}</div>`;
  const svg = document.getElementById("amSvg"), g = document.getElementById("amG"), stage = document.getElementById("amStage");
  const applyVB = () => {
    const ar = stage.clientWidth / Math.max(1, stage.clientHeight); const w = M.vb.w, h = w / ar;
    svg.setAttribute("viewBox", `${M.vb.x} ${M.vb.y + (M.vb.h - h) / 2} ${w} ${h}`);
    // k = how many map units one screen pixel covers. scaling the dots/labels by k keeps them a fixed size on screen
    const k = w / Math.max(1, stage.clientWidth), ks = (Math.min(k, 3.2)).toFixed(3);
    g.querySelectorAll(".ns").forEach(e => e.setAttribute("transform", `scale(${ks})`));
    const mk = svg.querySelector("#arr"); mk.setAttribute("markerWidth", 9 * k); mk.setAttribute("markerHeight", 9 * k);
    svg.classList.toggle("far", k > 2.1); svg.classList.toggle("vfar", k > 3.4);
  };
  // fit the view around whatever is currently open
  const fit = () => {
    const ids = A.nodes.filter(n => visible(n.id)).map(n => n.id); let x0 = -60, y0 = -60, x1 = 60, y1 = 60;
    ids.forEach(id => { const p = POS[id]; x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
    // labels stick out sideways, so leave more room left and right than above and below
    const ar = stage.clientWidth / Math.max(1, stage.clientHeight), padX = 520, padY = 120;
    const w = Math.max(x1 - x0 + 2 * padX, (y1 - y0 + 2 * padY) * ar);
    M.vb = { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - w / 2, w, h: w };
  };
  const draw = () => { g.innerHTML = svgMap(); document.getElementById("amPanel").innerHTML = panelHTML(); wirePanel(); hitsList(); applyVB(); };
  const centerOn = id => { const p = POS[id]; M.vb.w = Math.min(M.vb.w, 1300); M.vb.h = M.vb.w; M.vb.x = p.x - M.vb.w / 2; M.vb.y = p.y - M.vb.h / 2; applyVB(); };
  // if the node or its children fall outside the view, slide (and if needed zoom out) so they're all in sight
  const ensureVisible = ids => {
    const ar = stage.clientWidth / Math.max(1, stage.clientHeight), vh = M.vb.w / ar, vy = M.vb.y + (M.vb.h - vh) / 2, m = 90;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    ids.forEach(id => { const p = POS[id]; x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
    if (x0 - m >= M.vb.x && x1 + m <= M.vb.x + M.vb.w && y0 - m >= vy && y1 + m <= vy + vh) return;
    const w = Math.max(M.vb.w, x1 - x0 + 2 * m + 260, (y1 - y0 + 2 * m) * ar);
    M.vb = { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - w / 2, w, h: w }; applyVB();
  };
  const select = (id, center) => {
    M.sel = id; M.edge = null; reveal(id); if ((kids[id] || []).length) M.expanded.add(id);
    st().explored[id] = st().explored[id] || Date.now(); C.save(true); draw();
    if (center) centerOn(id); else ensureVisible([id, ...(kids[id] || [])]);
  };
  function wirePanel() {
    const P = document.getElementById("amPanel");
    P.querySelectorAll("[data-edge]").forEach(b => b.onclick = () => { M.edge = +b.dataset.edge; const e = A.edges[M.edge]; reveal(e.from); reveal(e.to); draw(); });
    P.querySelectorAll("[data-pick]").forEach(b => b.onclick = () => select(b.dataset.pick, true));
    P.querySelectorAll("[data-clear]").forEach(b => b.onclick = () => { if (M.edge != null) M.edge = null; else M.sel = null; draw(); });
    P.querySelectorAll("[data-tog]").forEach(b => b.onclick = () => { const id = b.dataset.tog; M.expanded.has(id) ? M.expanded.delete(id) : M.expanded.add(id); draw(); });
    P.querySelectorAll("[data-showrel]").forEach(b => b.onclick = () => { (rel[b.dataset.showrel] || []).forEach(i => { reveal(A.edges[i].from); reveal(A.edges[i].to); }); draw(); });
    P.querySelectorAll("[data-st]").forEach(b => b.onclick = () => { setStatus(b.dataset.id, b.dataset.st); draw(); });
  }
  function hitsList() {
    const q = M.q.trim().toLowerCase(), H = document.getElementById("amHits");
    if (q.length < 2) { H.innerHTML = ""; return; }
    const hs = A.nodes.filter(n => n.n.toLowerCase().includes(q) || (n.d || "").toLowerCase().includes(q)).slice(0, 12);
    H.innerHTML = `<div class="chips" style="margin-bottom:8px">${hs.length ? hs.map(n => `<button class="chip" data-go="${n.id}">${esc(n.n)}</button>`).join("") : `<span class="small muted">No concept matches.</span>`}</div>`;
    H.querySelectorAll("[data-go]").forEach(b => b.onclick = () => select(b.dataset.go, true));
  }
  if (!M.vb) fit();
  draw(); window.addEventListener("resize", applyVB);

  // node and edge clicks go through one listener on the svg
  let moved = false;
  g.addEventListener("click", e => {
    if (moved) return;
    const nd = e.target.closest("[data-n]"), ed = e.target.closest("[data-e]");
    if (nd) { const id = nd.dataset.n; if (M.sel === id && (kids[id] || []).length) { M.expanded.has(id) ? M.expanded.delete(id) : M.expanded.add(id); draw(); if (M.expanded.has(id)) ensureVisible([id, ...kids[id]]); } else select(id); }
    else if (ed) { M.edge = +ed.dataset.e; draw(); }
  });
  g.addEventListener("keydown", e => { const nd = e.target.closest("[data-n]"); if (nd && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); select(nd.dataset.n); } });

  // pan and zoom: drag with one pointer, pinch with two, wheel to zoom around the cursor
  const pts = new Map(); let last = null, pinch = 0;
  const toSvg = (cx, cy) => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return { x: vb.x + (cx - r.left) / r.width * vb.width, y: vb.y + (cy - r.top) / r.height * vb.height }; };
  const zoom = (f, cx, cy) => {
    const p = cx == null ? { x: M.vb.x + M.vb.w / 2, y: M.vb.y + M.vb.h / 2 } : toSvg(cx, cy);
    const nw = Math.max(260, Math.min(5000, M.vb.w * f)); const k = nw / M.vb.w;
    M.vb.x = p.x - (p.x - M.vb.x) * k; M.vb.y = p.y - (p.y - M.vb.y) * k; M.vb.w = nw; M.vb.h = nw; applyVB();
  };
  svg.addEventListener("wheel", e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.12 : 1 / 1.12, e.clientX, e.clientY); }, { passive: false });
  svg.addEventListener("pointerdown", e => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = false; last = { x: e.clientX, y: e.clientY }; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); } });
  svg.addEventListener("pointermove", e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) zoom(pinch / d, (a.x + b.x) / 2, (a.y + b.y) / 2); pinch = d; moved = true; return; }
    const dx = e.clientX - last.x, dy = e.clientY - last.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) { moved = true; svg.setPointerCapture(e.pointerId); svg.classList.add("drag"); }
    if (moved) { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; M.vb.x -= dx * vb.width / r.width; M.vb.y -= dy * vb.height / r.height; applyVB(); }
    last = { x: e.clientX, y: e.clientY };
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; svg.classList.remove("drag"); setTimeout(() => moved = false, 0); };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  document.getElementById("amIn").onclick = () => zoom(1 / 1.25);
  document.getElementById("amOut").onclick = () => zoom(1.25);

  const $ = id => document.getElementById(id);
  $("amQ").oninput = e => { M.q = e.target.value; const q = M.q.trim().toLowerCase(); if (q.length > 1) A.nodes.filter(n => n.n.toLowerCase().includes(q)).forEach(n => reveal(n.id)); draw(); };
  $("amLec").onchange = e => { M.lec = e.target.value; if (M.lec) A.nodes.filter(n => n.l === M.lec).forEach(n => reveal(n.id)); draw(); };
  $("amKind").onchange = e => { M.kind = e.target.value; if (M.kind) A.nodes.filter(n => n.k === M.kind).forEach(n => reveal(n.id)); draw(); };
  $("amExp").onclick = () => { A.nodes.forEach(n => { if ((kids[n.id] || []).length) M.expanded.add(n.id); }); fit(); draw(); };
  $("amCol").onclick = () => { M.expanded = new Set(A.areas.map(a => a.id)); M.sel = null; M.edge = null; fit(); draw(); };
  $("amAll").onclick = e => { M.showAll = !M.showAll; e.target.setAttribute("aria-pressed", M.showAll); draw(); };
  $("amReset").onclick = () => { Object.assign(M, { expanded: new Set(A.areas.map(a => a.id)), sel: null, edge: null, lec: "", kind: "", q: "", showAll: false, vb: null }); viewMap(); };
  if (M.sel) centerOn(M.sel);
}

/* =====================================================================
   CONCEPT CARD (sections A to G)
   ===================================================================== */
const list = a => `<ul>${a.map(x => `<li>${tx(x)}</li>`).join("")}</ul>`;
const ns = `<p class="small muted"><span class="tag add">not specified</span> The slides don't go into this for this concept.</p>`;
function viewCard(id) {
  const n = byId[id]; if (!n) return viewMap();
  const a = st(); a.explored[id] = Date.now(); C.save(true);
  const ch = chain(id), sub = kids[id] || [], rs = rel[id] || [], lec = C.lecById(n.l);
  const sec = lec && lec.sections.find(s => s.id === n.s);
  const sib = A.nodes.filter(x => x.a === n.a), i = sib.indexOf(n), prev = sib[i - 1], next = sib[i + 1];
  const card = (letter, title, body) => `<section class="acard"><h2><span class="al">${letter}</span>${title}</h2>${body}</section>`;
  const io = n.io ? `<dl class="iodl"><dt>Input</dt><dd>${tx(n.io.in || "")}</dd>${n.io.lab ? `<dt>Needs labels?</dt><dd>${tx(n.io.lab)}</dd>` : ""}${n.io.out ? `<dt>Output</dt><dd>${tx(n.io.out)}</dd>` : ""}${n.io.mean ? `<dt>What the output means</dt><dd>${tx(n.io.mean)}</dd>` : ""}</dl>` : ns;
  const how = n.how ? `${n.how.idea ? `<p>${tx(n.how.idea)}</p>` : ""}${n.how.math ? `<div class="fx">${esc(n.how.math)}</div>` : ""}${n.how.steps ? `<ol>${n.how.steps.map(x => `<li>${tx(x)}</li>`).join("")}</ol>` : ""}${n.how.ex ? `<div class="callout ex"><b>Example from the slides.</b> ${tx(n.how.ex)}</div>` : ""}` : ns;
  const when = (n.use || n.avoid || n.alt) ? `${n.use ? `<h4>Use it when</h4>${list(n.use)}` : ""}${n.avoid ? `<h4>Avoid it / it struggles when</h4>${list(n.avoid)}` : ""}${n.alt ? `<h4>Alternatives</h4><ul>${n.alt.map(x => `<li>${nlink(x[0])}: ${tx(x[1])}</li>`).join("")}</ul>` : ""}` : ns;
  const conns = `${ch.length ? `<p><b>Part of:</b> ${ch.map(c => nlink(c.id)).join(" › ")}</p>` : `<p><b>Area</b> of the course map.</p>`}
    ${sub.length ? `<p><b>Contains:</b> ${sub.map(nlink).join(", ")}</p>` : ""}
    ${rs.length ? `<table class="reltbl"><thead><tr><th>Relationship</th><th>Why they connect</th></tr></thead><tbody>${rs.map(k => { const e = A.edges[k]; return `<tr><td>${e.from === id ? `<i>this</i> <b class="rt">${esc(e.type)}</b> ${nlink(e.to)}` : `${nlink(e.from)} <b class="rt">${esc(e.type)}</b> <i>this</i>`}</td><td>${tx(e.why)}</td></tr>`; }).join("")}</tbody></table>` : ""}
    ${n.conf ? `<h4>Often confused with</h4><ul>${n.conf.map(x => `<li>${nlink(x[0])}: ${tx(x[1])}</li>`).join("")}</ul>` : ""}`;
  const exq = (n.ex || []).map(e => A.exam.find(x => x.id === e)).filter(Boolean);
  const exam = (n.clue || n.trap || n.just || exq.length) ? `${n.clue ? `<h4>Words in a question that point here</h4>${list(n.clue)}` : ""}${n.just ? `<h4>How to justify choosing it</h4><p>${tx(n.just)}</p>` : ""}${n.trap ? `<h4>Traps</h4>${list(n.trap)}` : ""}
    ${exq.length ? `<h4>Appears in the mock final</h4><ul>${exq.map(x => `<li><a href="#atlas-exam" data-ex="${x.id}">Q${esc(x.id)}</a> ${esc(x.q)}</li>`).join("")}</ul>` : ""}` : ns;
  C.VIEW.innerHTML = `<div class="reading">${tabs("")}
    <div class="small muted"><a href="#atlas">Map</a> › ${ch.map(c => nlink(c.id)).join(" › ")}</div>
    <h1 style="margin:6px 0">${esc(n.n)}</h1>
    ${statusBtns(id)}
    ${card("A", "Identity", `<dl class="iodl"><dt>What it is</dt><dd>${KIND[n.k]}${ch.length ? ` in ${nlink(ch[ch.length - 1].id)}` : ""}</dd><dt>Area</dt><dd>${esc(areaById[n.a].n)}</dd>${n.sup ? `<dt>Learning type</dt><dd>${esc(n.sup)}</dd>` : ""}<dt>Lecture</dt><dd><a href="#lec-${n.l}" data-lec="${n.l}" data-sec="${n.s || ""}">${esc(lecName(n.l))}${sec ? " › " + esc(sec.title) : ""}</a></dd><dt>Slides</dt><dd>${esc(n.sl)}</dd></dl>`)}
    ${card("B", "Purpose", `<p>${tx(n.d)}</p>${n.why ? `<h4>Why it exists</h4><p>${tx(n.why)}</p>` : ""}`)}
    ${card("C", "Input and output", io)}
    ${card("D", "How it works", how)}
    ${card("E", "When to use it", when)}
    ${card("F", "Connections", conns)}
    ${card("G", "Exam recognition", exam)}
    ${legendNote}
    <div class="pn">${prev ? `<a class="btn" href="#atlas-n-${prev.id}">← ${esc(prev.n)}</a>` : "<span></span>"}<a class="btn" href="#atlas" id="showOnMap">Show on map</a>${next ? `<a class="btn" href="#atlas-n-${next.id}">${esc(next.n)} →</a>` : ""}</div></div>`;
  wireCommon();
  document.getElementById("showOnMap").onclick = e => { e.preventDefault(); M.sel = id; M.edge = null; reveal(id); M.vb = null; C.go("atlas"); };
}
function wireCommon() {
  C.VIEW.querySelectorAll("[data-st]").forEach(b => b.onclick = () => { setStatus(b.dataset.id, b.dataset.st); C.VIEW.querySelectorAll(`[data-st][data-id="${b.dataset.id}"]`).forEach(x => x.classList.toggle("on", x === b)); });
  C.VIEW.querySelectorAll("[data-lec]").forEach(a => a.onclick = e => { e.preventDefault(); C.go("lec-" + a.dataset.lec, a.dataset.sec ? a.dataset.lec + "-" + a.dataset.sec : null); });
  C.VIEW.querySelectorAll("[data-ex]").forEach(a => a.onclick = e => { e.preventDefault(); C.go("atlas-exam", "ex-" + a.dataset.ex.replace(".", "-")); });
}

/* =====================================================================
   METHOD GUIDE (start from the problem)
   ===================================================================== */
let gPath = [];
function viewGuide() {
  const G = A.guide, cur = gPath.length ? gPath[gPath.length - 1] : { step: G.start };
  const step = cur.step ? G.steps[cur.step] : null;
  const crumbs = gPath.filter(p => p.pick).map((p, i) => `<button class="chip" data-back="${i}">${esc(p.pick)}</button>`).join(`<span class="muted">›</span>`);
  let body;
  if (step) body = `<div class="card"><h2>${esc(step.q)}</h2>${step.help ? `<p class="muted">${esc(step.help)}</p>` : ""}<div class="gopts">${step.opts.map((o, i) => `<button class="btn gopt" data-o="${i}">${esc(o.t)}</button>`).join("")}</div></div>`;
  else body = `<div class="card"><h2>Candidates</h2>${cur.note ? `<p>${esc(cur.note)}</p>` : ""}<div class="grid">${cur.go.map(id => { const n = byId[id]; return `<a class="card cand a-${n.a}" href="#atlas-n-${id}"><h3>${esc(n.n)}</h3><p class="small">${tx(n.d)}</p>${n.avoid ? `<p class="small muted"><b>Watch out:</b> ${tx(n.avoid[0])}</p>` : ""}</a>`; }).join("")}</div>
    <p class="small muted">The guide narrows the field; the full card tells you whether the method really fits. This decision path is my arrangement of the slides' rules [i].</p></div>`;
  C.VIEW.innerHTML = `${tabs("atlas-guide")}<h1>Which method fits?</h1><p class="muted">Answer from the problem description. The guide only offers methods your lectures cover.</p>
    <div class="row" style="margin:10px 0">${crumbs || `<span class="small muted">Start below.</span>`}${gPath.length ? `<button class="btn sm" id="gRestart">Start over</button>` : ""}</div>${body.replace("[i]", tx("[i]"))}`;
  C.VIEW.querySelectorAll("[data-o]").forEach(b => b.onclick = () => {
    const o = step.opts[+b.dataset.o];
    if (gPath.length) gPath[gPath.length - 1].pick = o.t; else gPath.push({ step: G.start, pick: o.t });
    gPath.push(o.next ? { step: o.next } : { go: o.go, note: o.note });
    if (o.note && o.next) C.toast(o.note);
    viewGuide();
  });
  C.VIEW.querySelectorAll("[data-back]").forEach(b => b.onclick = () => { gPath = gPath.slice(0, +b.dataset.back + 1); delete gPath[gPath.length - 1].pick; viewGuide(); });
  const r = document.getElementById("gRestart"); if (r) r.onclick = () => { gPath = []; viewGuide(); };
}

/* =====================================================================
   SCENARIOS (answer hidden until you choose)
   ===================================================================== */
const scenPick = {};
function viewScen() {
  C.VIEW.innerHTML = `${tabs("atlas-scen")}<h1>Scenario practice</h1>
  <p class="callout ex small"><b>These are new practice scenarios written for you, not questions from the mock final.</b> Each one only uses methods from your lectures. Pick an answer first; the explanation appears after.</p>
  ${A.scenarios.map(s => { const p = scenPick[s.id]; return `<div class="q" id="sc-${s.id}"><div class="qmeta"><span class="tag add">generated practice</span></div><h3>${esc(s.t)}</h3>
    <p><b>Data:</b> ${esc(s.data)}<br><b>Goal:</b> ${esc(s.goal)}</p><div class="opts">${s.opts.map(o => `<button class="btn sopt ${p ? (o === s.ans ? "good" : o === p ? "bad" : "") : ""}" data-s="${s.id}" data-o="${o}" ${p ? "disabled" : ""}>${esc(byId[o].n)}</button>`).join("")}</div>
    ${p ? `<div class="fb ${p === s.ans ? "good" : "bad"}"><b>${p === s.ans ? "Right." : "Not this one. Best fit: " + esc(byId[s.ans].n) + "."}</b>${esc(s.why)}<ul>${s.whyNot.map(w => `<li>${nlink(w[0])}: ${esc(w[1])}</li>`).join("")}</ul><button class="btn sm" data-reset="${s.id}">Try again</button></div>` : ""}</div>`; }).join("")}`;
  C.VIEW.querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
    const s = A.scenarios.find(x => x.id === b.dataset.s), o = b.dataset.o; scenPick[s.id] = o;
    if (o !== s.ans) { const a = st(); a.wrong[s.ans] = (a.wrong[s.ans] || 0) + 1; const k = [o, s.ans].sort().join("|"); a.confused[k] = (a.confused[k] || 0) + 1; C.save(true); }
    const y = window.scrollY; viewScen(); window.scrollTo(0, y);
  });
  C.VIEW.querySelectorAll("[data-reset]").forEach(b => b.onclick = () => { delete scenPick[b.dataset.reset]; const y = window.scrollY; viewScen(); window.scrollTo(0, y); });
}

/* =====================================================================
   RELATIONSHIPS (every labelled edge, plus compare two concepts)
   ===================================================================== */
const LF = { t: "", q: "", a: "", b: "" };
function viewLinks() {
  const types = [...new Set(A.edges.map(e => e.type))].sort();
  const q = LF.q.trim().toLowerCase();
  const es = A.edges.map((e, i) => ({ e, i })).filter(({ e }) => (!LF.t || e.type === LF.t) && (!q || (byId[e.from].n + " " + byId[e.to].n + " " + e.why).toLowerCase().includes(q)));
  const opts = sel => `<option value="">Choose a concept</option>${A.areas.map(ar => `<optgroup label="${esc(ar.n)}">${A.nodes.filter(n => n.a === ar.id).map(n => `<option value="${n.id}" ${sel === n.id ? "selected" : ""}>${esc(n.n)}</option>`).join("")}</optgroup>`).join("")}`;
  let cmp = "";
  if (LF.a && LF.b && LF.a !== LF.b) {
    const direct = A.edges.filter(e => (e.from === LF.a && e.to === LF.b) || (e.from === LF.b && e.to === LF.a));
    const nb = id => new Set([...(rel[id] || []).map(i => A.edges[i].from === id ? A.edges[i].to : A.edges[i].from), byId[id].p].filter(Boolean));
    const na = nb(LF.a), nbb = nb(LF.b), shared = [...na].filter(x => nbb.has(x));
    const confA = (byId[LF.a].conf || []).filter(c => c[0] === LF.b), confB = (byId[LF.b].conf || []).filter(c => c[0] === LF.a);
    const ca = chain(LF.a).map(c => c.id), cb = chain(LF.b).map(c => c.id), common = ca.filter(x => cb.includes(x)).pop();
    cmp = `<div class="card" style="margin:12px 0"><h3>${nlink(LF.a)} and ${nlink(LF.b)}</h3>
      ${direct.length ? `<h4>Directly linked</h4><ul>${direct.map(e => `<li>${nlink(e.from)} <b class="rt">${esc(e.type)}</b> ${nlink(e.to)}: ${tx(e.why)}</li>`).join("")}</ul>` : `<p class="muted">No direct link recorded between these two.</p>`}
      ${[...confA, ...confB].length ? `<h4>The difference, in one line</h4><ul>${[...confA, ...confB].map(c => `<li>${tx(c[1])}</li>`).join("")}</ul>` : ""}
      <p><b>Closest common group:</b> ${common ? nlink(common) : "none below the whole course (different areas)"}</p>
      ${shared.length ? `<p><b>Both connect to:</b> ${shared.map(nlink).join(", ")}</p>` : ""}
      <table><thead><tr><th></th><th>${esc(byId[LF.a].n)}</th><th>${esc(byId[LF.b].n)}</th></tr></thead><tbody>
      <tr><th>What it is</th><td>${tx(byId[LF.a].d)}</td><td>${tx(byId[LF.b].d)}</td></tr>
      <tr><th>Use when</th><td>${byId[LF.a].use ? tx(byId[LF.a].use.join(" ")) : "—"}</td><td>${byId[LF.b].use ? tx(byId[LF.b].use.join(" ")) : "—"}</td></tr>
      <tr><th>Struggles when</th><td>${byId[LF.a].avoid ? tx(byId[LF.a].avoid.join(" ")) : "—"}</td><td>${byId[LF.b].avoid ? tx(byId[LF.b].avoid.join(" ")) : "—"}</td></tr></tbody></table></div>`;
  }
  C.VIEW.innerHTML = `${tabs("atlas-links")}<h1>Relationships</h1>
  <h2 style="font-size:20px">Compare two concepts</h2>
  <div class="toolbar"><select id="lkA" aria-label="First concept">${opts(LF.a)}</select><select id="lkB" aria-label="Second concept">${opts(LF.b)}</select></div>${cmp}
  <h2 style="font-size:20px;margin-top:24px">All ${A.edges.length} labelled relationships</h2>
  <div class="toolbar"><input type="search" id="lkQ" placeholder="Filter by concept or reason" value="${esc(LF.q)}"><select id="lkT"><option value="">All relationship types</option>${types.map(t => `<option ${LF.t === t ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></div>
  <p class="small muted">${es.length} shown. Click a row to read why.</p>
  <div class="edgelist">${es.map(({ e, i }) => `<details class="sec"><summary><span>${esc(byId[e.from].n)} <b class="rt">${esc(e.type)}</b> ${esc(byId[e.to].n)}</span></summary><div class="secbody"><p>${tx(e.why)}</p><p class="small">${nlink(e.from)} · ${nlink(e.to)}</p></div></details>`).join("")}</div>`;
  const $ = id => document.getElementById(id);
  $("lkA").onchange = e => { LF.a = e.target.value; viewLinks(); };
  $("lkB").onchange = e => { LF.b = e.target.value; viewLinks(); };
  $("lkT").onchange = e => { LF.t = e.target.value; viewLinks(); };
  $("lkQ").oninput = e => { LF.q = e.target.value; clearTimeout($("lkQ")._t); $("lkQ")._t = setTimeout(() => { viewLinks(); const i = $("lkQ"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); };
}

/* =====================================================================
   MOCK EXAM MAP
   ===================================================================== */
function viewExam() {
  const secs = [...new Set(A.exam.map(x => x.sec))];
  C.VIEW.innerHTML = `<div class="reading">${tabs("atlas-exam")}<h1>Mock final exam map</h1>
  <p class="callout ex small"><b>Source:</b> the Fall 2019 sample final you uploaded (16 questions). Question text here is a short paraphrase; use the PDF for the exact wording.
  The "approach" notes are my working, written for study. <b>They are not official answers.</b></p>
  ${secs.map(sc => `<h2 style="margin-top:22px">${esc(sc)}</h2>${A.exam.filter(x => x.sec === sc).map(x => `<div class="q" id="ex-${x.id.replace(".", "-")}">
    <div class="qmeta"><span class="tag quiz">mock exam Q${esc(x.id)}</span><span class="badge">${x.pts} pts</span></div>
    <p class="prompt">${esc(x.q)}</p>
    <p class="small"><b>Concepts:</b> ${x.nodes.map(nlink).join(", ")}</p>
    <p class="small"><b>What you need:</b> ${tx(x.need)}</p>
    <details><summary class="small"><b>Approach (AI-written study notes, not official)</b></summary><ol class="small">${x.steps.map(s => `<li>${tx(s)}</li>`).join("")}</ol>
    ${x.mistakes ? `<p class="small"><b>Common mistakes:</b></p><ul class="small">${x.mistakes.map(m => `<li>${tx(m)}</li>`).join("")}</ul>` : ""}</details></div>`).join("")}`).join("")}</div>`;
}

/* =====================================================================
   DRILL (generated from the atlas data itself)
   ===================================================================== */
let D = null;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
function makeQ(kind, focus) {
  const pool = A.nodes.filter(n => n.k !== "area" && (!focus || n.a === focus));
  if (kind === "id") { // definition -> name
    const n = pick(pool, 1)[0], sameArea = A.nodes.filter(x => x.a === n.a && x.id !== n.id && x.k !== "area");
    const opts = shuffle([n.id, ...pick(sameArea, 3).map(x => x.id)]);
    const d = n.d.replace(new RegExp(n.n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "____");
    return { kind: "Identify the concept", prompt: d, opts, ans: n.id, node: n.id, why: `${n.n}: ${n.d}` };
  }
  if (kind === "parent") { // x is part of which group
    const n = pick(pool.filter(x => x.p && byId[x.p].k !== "area"), 1)[0];
    const others = A.nodes.filter(x => (kids[x.id] || []).length && x.id !== n.p && x.k !== "area");
    const opts = shuffle([n.p, ...pick(others.filter(x => x.a === n.a).length >= 3 ? others.filter(x => x.a === n.a) : others, 3).map(x => x.id)]);
    return { kind: "Where does it belong?", prompt: `${n.n} is part of which group?`, opts, ans: n.p, node: n.id, why: `${n.n} sits under ${byId[n.p].n} (${chain(n.id).map(c => c.n).join(" › ")}).` };
  }
  // relationship: given two concepts, which label links them
  const es = A.edges.filter(e => !focus || byId[e.from].a === focus || byId[e.to].a === focus);
  const e = pick(es, 1)[0], types = [...new Set(A.edges.map(x => x.type))].filter(t => t !== e.type);
  return { kind: "Name the relationship", prompt: `${byId[e.from].n} ___ ${byId[e.to].n}`, opts: shuffle([e.type, ...pick(types, 3)]), ans: e.type, node: e.from, other: e.to, txt: true, why: e.why };
}
function viewDrill() {
  const a = st();
  if (!D) {
    C.VIEW.innerHTML = `${tabs("atlas-drill")}<h1>Drill</h1><p class="muted">Ten quick questions built from the atlas: identify a concept from its definition, place it in its group, and name the relationship between two concepts. For method selection, use <a href="#atlas-scen">Scenarios</a>.</p>
    <div class="card"><h3>Focus</h3><div class="row"><button class="btn pri" data-f="">All areas</button>${A.areas.map(ar => `<button class="btn" data-f="${ar.id}">${esc(ar.n)}</button>`).join("")}</div>
    ${Object.keys(a.wrong).length ? `<p style="margin-top:12px"><button class="btn blue" data-f="weak">Only my weak concepts (${Object.keys(a.wrong).length})</button></p>` : ""}</div>`;
    C.VIEW.querySelectorAll("[data-f]").forEach(b => b.onclick = () => {
      const f = b.dataset.f, qs = [];
      if (f === "weak") { Object.keys(a.wrong).filter(id => byId[id]).forEach(id => { const n = byId[id]; qs.push({ kind: "Identify the concept", prompt: n.d.replace(new RegExp(n.n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "____"), opts: shuffle([id, ...pick(A.nodes.filter(x => x.a === n.a && x.id !== id && x.k !== "area"), 3).map(x => x.id)]), ans: id, node: id, why: `${n.n}: ${n.d}` }); }); }
      const kinds = ["id", "parent", "rel"];
      while (qs.length < 10) qs.push(makeQ(kinds[qs.length % 3], f === "weak" ? "" : f));
      D = { qs: shuffle(qs).slice(0, 10), i: 0, ok: 0, picked: null };
      viewDrill();
    });
    return;
  }
  if (D.i >= D.qs.length) {
    C.VIEW.innerHTML = `${tabs("atlas-drill")}<h1>Drill done</h1><div class="card"><p style="font-size:22px"><b>${D.ok} / ${D.qs.length}</b></p><p class="muted">Missed concepts were added to your weak list in Progress.</p><div class="row"><button class="btn pri" id="dAgain">Another round</button><a class="btn" href="#atlas-prog">See progress</a></div></div>`;
    document.getElementById("dAgain").onclick = () => { D = null; viewDrill(); };
    return;
  }
  const q = D.qs[D.i], lab = o => q.txt ? esc(o) : esc(byId[o].n);
  C.VIEW.innerHTML = `${tabs("atlas-drill")}<div class="q"><div class="qmeta"><span class="tag add">generated practice</span><span class="badge">${D.i + 1} / ${D.qs.length}</span><span class="badge">${esc(q.kind)}</span></div>
    <p class="prompt">${tx(q.prompt)}</p><div class="opts">${q.opts.map(o => `<button class="btn sopt ${D.picked ? (o === q.ans ? "good" : o === D.picked ? "bad" : "") : ""}" data-o="${esc(o)}" ${D.picked ? "disabled" : ""}>${lab(o)}</button>`).join("")}</div>
    ${D.picked ? `<div class="fb ${D.picked === q.ans ? "good" : "bad"}"><b>${D.picked === q.ans ? "Right." : "Answer: " + lab(q.ans)}</b>${tx(q.why)}<p class="small">${nlink(q.node)}${q.other ? " · " + nlink(q.other) : ""}</p></div><button class="btn pri" id="dNext" style="margin-top:10px">Next</button>` : ""}</div>`;
  C.VIEW.querySelectorAll("[data-o]").forEach(b => b.onclick = () => {
    D.picked = b.dataset.o;
    if (D.picked === q.ans) D.ok++;
    else { a.wrong[q.node] = (a.wrong[q.node] || 0) + 1; if (!q.txt) { const k = [D.picked, q.ans].sort().join("|"); a.confused[k] = (a.confused[k] || 0) + 1; } C.save(true); }
    viewDrill();
  });
  const nx = document.getElementById("dNext"); if (nx) nx.onclick = () => { D.i++; D.picked = null; viewDrill(); };
}

/* =====================================================================
   PROGRESS AND COVERAGE AUDIT (all counts computed from the data)
   ===================================================================== */
function viewProg() {
  const a = st(), cnt = s => A.nodes.filter(n => statusOf(n.id) === s).length;
  const explored = A.nodes.filter(n => a.explored[n.id]).length;
  const weak = Object.entries(a.wrong).filter(([id]) => byId[id]).sort((x, y) => y[1] - x[1]);
  const rev = A.nodes.filter(n => statusOf(n.id) === "revise");
  const conf = Object.entries(a.confused).filter(([k]) => k.split("|").every(id => byId[id])).sort((x, y) => y[1] - x[1]);
  // coverage: which lecture sections have at least one atlas concept pointing at them
  const secRows = DM.lectures.map(l => { const nodes = A.nodes.filter(n => n.l === l.id); const covered = l.sections.filter(s => nodes.some(n => n.s === s.id)); const gaps = l.sections.filter(s => !nodes.some(n => n.s === s.id) && s.id !== "quiz"); return { l, nodes, covered, gaps }; });
  const full = A.nodes.filter(n => n.k !== "area" && n.d && n.how && (n.use || n.avoid) && (n.clue || n.trap || n.ex)).length;
  const examNodes = new Set(A.exam.flatMap(x => x.nodes)).size;
  C.VIEW.innerHTML = `${tabs("atlas-prog")}<h1>Progress & coverage</h1>
  <div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">${STATUS.map(s => `<div class="stat"><b>${cnt(s[0])}</b><span>${s[1]}</span></div>`).join("")}<div class="stat"><b>${explored} / ${A.nodes.length}</b><span>concepts opened</span></div></div>
  <div class="grid" style="margin-top:16px">
    <div class="card"><h3>Weak concepts</h3>${weak.length ? `<ul class="list">${weak.slice(0, 15).map(([id, c]) => `<li>${nlink(id)}<span class="badge red">missed ${c}×</span></li>`).join("")}</ul><button class="btn sm" id="pClrW" style="margin-top:8px">Clear missed counts</button>` : `<p class="muted">Nothing yet. Drill and scenario misses show up here.</p>`}</div>
    <div class="card"><h3>Marked "needs revision"</h3>${rev.length ? `<ul class="list">${rev.map(n => `<li>${nlink(n.id)}<span class="small muted">${esc(areaById[n.a].n)}</span></li>`).join("")}</ul>` : `<p class="muted">None marked.</p>`}</div>
    <div class="card"><h3>Pairs you mix up</h3>${conf.length ? `<ul class="list">${conf.slice(0, 12).map(([k, c]) => { const [x, y] = k.split("|"); return `<li><span>${nlink(x)} vs ${nlink(y)}</span><a class="badge blue" href="#atlas-links" data-cmp="${k}">compare</a></li>`; }).join("")}</ul>` : `<p class="muted">None recorded yet.</p>`}</div>
  </div>
  <h2 style="margin-top:28px">Coverage audit</h2>
  <p class="muted">Counted from the atlas data as it is now, not estimated.</p>
  <div class="tbl"><table><thead><tr><th>Area</th><th>Concepts</th><th>Algorithms</th><th>Measures</th><th>With a full A–G card</th></tr></thead><tbody>
  ${A.areas.map(ar => { const ns = A.nodes.filter(n => n.a === ar.id); return `<tr><td>${esc(ar.n)}<div class="small muted">${esc(ar.src)}</div></td><td>${ns.length}</td><td>${ns.filter(n => n.k === "algorithm").length}</td><td>${ns.filter(n => n.k === "measure").length}</td><td>${ns.filter(n => n.k !== "area" && n.how && (n.use || n.avoid) && (n.clue || n.trap || n.ex)).length}</td></tr>`; }).join("")}
  <tr><th>Total</th><th>${A.nodes.length}</th><th>${A.nodes.filter(n => n.k === "algorithm").length}</th><th>${A.nodes.filter(n => n.k === "measure").length}</th><th>${full}</th></tr></tbody></table></div>
  <ul class="small"><li>${A.edges.length} labelled relationships (${new Set(A.edges.map(e => e.type)).size} kinds), plus ${A.nodes.filter(n => n.p).length} parent links in the tree.</li>
  <li>Mock exam: ${A.exam.length} of 16 questions mapped, touching ${examNodes} concepts. ${A.scenarios.length} extra scenarios are marked as generated practice.</li>
  <li>${A.nodes.filter(n => /\[i/.test(JSON.stringify(n))).length} concepts contain at least one line labelled as my interpretation; ${A.nodes.filter(n => /\[ns/.test(JSON.stringify(n))).length} contain a "not specified" note.</li>
  <li>Concepts without a full card are supporting ideas: they have a definition, lecture link and slide numbers, but the slides don't give enough for all seven sections.</li></ul>
  <h3>Lecture sections with no atlas concept pointing at them</h3>
  <div class="tbl"><table><thead><tr><th>Lecture</th><th>Concepts</th><th>Sections covered</th><th>Not linked</th></tr></thead><tbody>
  ${secRows.map(r => `<tr><td><a href="#lec-${r.l.id}">${esc(r.l.code)} · ${esc(r.l.title)}</a></td><td>${r.nodes.length}</td><td>${r.covered.length} / ${r.l.sections.length}</td><td class="small">${r.gaps.length ? r.gaps.map(s => esc(s.title)).join("; ") : "—"}</td></tr>`).join("")}</tbody></table></div>
  <p class="small muted">"Not linked" usually means a quiz, lab walkthrough, recap or study-tip section rather than a concept. Check the list if you want something added.</p>`;
  const cw = document.getElementById("pClrW"); if (cw) cw.onclick = () => { a.wrong = {}; C.save(); viewProg(); };
  C.VIEW.querySelectorAll("[data-cmp]").forEach(b => b.onclick = e => { e.preventDefault(); [LF.a, LF.b] = b.dataset.cmp.split("|"); C.go("atlas-links"); });
}

/* ---------- entry point from app.js ---------- */
function view(h, ctx) {
  C = ctx; st();
  if (h.startsWith("atlas-n-")) return viewCard(h.slice(8));
  ({ "atlas-guide": viewGuide, "atlas-scen": viewScen, "atlas-links": viewLinks, "atlas-exam": viewExam, "atlas-drill": viewDrill, "atlas-prog": viewProg }[h] || viewMap)();
}
// small helpers app.js uses for search and the lecture pages
const forLecture = id => A.nodes.filter(n => n.l === id && n.k !== "area");
return { view, nodes: A.nodes, forLecture, byId };
})();
