// 逕ｷ縺ｮ莠ｺ逕溘せ繝ｭ繝�ヨ�夂判髱｢縺ｨ貍泌�
(function () {
  const E = Engine, D = DATA, $ = id => document.getElementById(id), Z = LZ, T = LZ.T;
  const phone = $("phone"), cab = $("cab"), fx = Fx.create($("fx"));
  const { RAINBOW, GOLDS, PINKS } = Fx;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
  const fmt = n => Number(n).toLocaleString("ja-JP");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const retrig = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
  const at = el => { const a = el.getBoundingClientRect(), b = phone.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 }; };
  const tapOn = el => new Promise(r => el.addEventListener("click", r, { once: true }));
  const mem = {}, store = { get(k, d) { try { const v = localStorage.getItem("otoko_" + k); return v == null ? (k in mem ? mem[k] : d) : JSON.parse(v); } catch { return k in mem ? mem[k] : d; } }, set(k, v) { mem[k] = v; try { localStorage.setItem("otoko_" + k, JSON.stringify(v)); } catch { } } };
  const man = Z.money;
  const A = p => { p = Z.img(p); return (window.__A && window.__A[p]) || p; };
  const DEMO = (location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname)) ? new URLSearchParams(location.search) : new URLSearchParams();
  const ICON = ["face", "height", "money", "talk", "muscle", "chin"];
  const FIC = { univ: "talk", work: "money", gokon: "talk", stay: "money", seikei: "face", kintore: "muscle", keep: "crown", bye: "chin" };
  const TIERC = ["", "", "#39aaff", "#27e07c", "#ff2e4d", "#ffc93c", "#ffffff"];
  let L = null, U = { busy: false, skip: false, force: null, name: "", end: null, png: null };

  const show = id => { document.querySelectorAll(".scr").forEach(s => s.classList.toggle("on", s.id === id)); };
  function toast(t) { const el = $("toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 1800); }
  const wait = (ms, hard) => sleep(U.skip && !hard ? Math.min(ms, 25) : ms);
  const setBg = k => { $("bg").classList.toggle("is-title", k === "title_bg"); $("bg").style.backgroundImage = `url(${A("ui/" + k + ".webp")})`; };

  /* ---- 繧ｹ繝ｭ繝�ヨ逕ｻ髱｢ ---- */
  const LO = [0, 1, 3, 5, 7, 10, 15], HI = [0, 2, 4, 6, 9, 13, 20];
  const cell = (t, g, cls = "") => t >= 5 ? `<div class="cell t${t} ${cls}"><b><u>+${g}</u><s>+${g}</s></b></div>` : `<div class="cell t${t} ${cls}"><b>+${g}</b></div>`;
  const randCell = cls => { const w = [6, 30, 24, 14, 7, 3, 1]; let u = Math.random() * 85, t = 0; while ((u -= w[t]) > 0 && t < 6) t++; return cell(t, rnd(LO[t], HI[t]), cls); };
  const locked = i => i === E.CH && L.year < E.SCHOOL;
  function valText(i) { const v = L.vals[i], a = L.year >= E.SCHOOL; return i === 1 && a ? E.cm(v) + "cm" : i === 2 && a ? Z.short(E.yen(v)) : i === 5 ? E.chinCm(v) + "cm" : v; }
  function buildRail() { $("rail").innerHTML = E.YEARS.map((_, i) => (i === E.SCHOOL ? '<i class="lamp sep"></i>' : "") + `<i class="lamp" data-i="${i}"></i>`).join(""); }
  function paintRail(now = L.year) { document.querySelectorAll(".rail .lamp[data-i]").forEach(el => { const i = +el.dataset.i; el.className = "lamp" + (L.lamps[i] != null ? " t" + L.lamps[i] : "") + (i === now ? " now" : ""); }); }
  function buildReels() {
    $("reels").innerHTML = E.ABIL.map(([, n], i) => `<div class="reel${i === L.good ? " good" : ""}" data-i="${i}"><div class="rhead"><img src="${A("ui/ic_" + (locked(i) ? "lock" : ICON[i]) + ".webp")}" alt=""><span class="rname">${locked(i) ? "�滂ｼ滂ｼ�" : n}</span><b class="grade"></b><span class="val"></span></div><div class="win${locked(i) ? " locked" : ""}">${locked(i) ? `<img src="${A("ui/ic_lock.webp")}" alt="">` : `<div class="strip">${cell(0, "?", "mid").replace("+", "")}</div><i class="wfx"></i>`}</div><div class="gauge"><i></i></div></div>`).join("");
    E.ABIL.forEach((_, i) => paintPlate(i));
  }
  const reelEl = i => $("reels").children[i], winOf = i => reelEl(i).querySelector(".win");
  function paintPlate(i, anim) {
    const el = reelEl(i); if (locked(i)) return false;
    const v = L.vals[i], [, g, col] = E.gradeOf(v), ge = el.querySelector(".grade"), ch = ge.textContent && ge.textContent !== g;
    ge.textContent = g; ge.style.color = col; el.querySelector(".val").textContent = valText(i); const b = el.querySelector(".gauge i"); b.style.width = v + "%"; b.style.background = col; return anim && ch;
  }
  function marquee(t) { $("marquee").textContent = t; }
  function paintHud() {
    const y = Math.min(L.year, E.N - 1); $("yearMain").textContent = E.YEARS[y];
    $("yearSub").textContent = L.name + "縲" + (y < E.SCHOOL ? T("蟄ｦ逕�") : L.freezeHit ? T("螂ｳ蜆ｪ遒ｺ螳�") : L.rush ? T("繝｢繝�悄RUSH {0}蟷ｴ逶ｮ", L.rush) : L.forks["18豁ｳ"] === "work" ? T("莨夂､ｾ蜩｡") : y < 6 ? T("螟ｧ蟄ｦ逕�") : T("遉ｾ莨壻ｺｺ")) + (L.year > E.SCHOOL ? T("縲謚ｱ縺�◆{0}莠ｺ繝ｻ遞ｼ縺施1}", fmt(L.bodies), man(L.earn)) : "");
    setBg(D.bg(y)); paintRail();
  }
  function paintTotal(a, b) { const t0 = performance.now(), el = $("totalNum"); (function st(n) { const k = Math.min(1, (n - t0) / 500); el.textContent = Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(st); })(t0); if (b > a) { const d = $("totalDelta"); d.textContent = "+" + (b - a); retrig(d, "show"); } }
  function paintRank() { const el = $("totalRank"), r = L.year ? E.rank(L) : null; el.innerHTML = r ? T("蜷後＞蟷ｴ縺ｮ逕ｷ<br>66荳�ｺｺ荳ｭ<b>{0}<small>菴�</small></b>", fmt(r)) : T("蜷後＞蟷ｴ縺ｮ逕ｷ<b>66<small>荳�ｺｺ</small></b>"); }

  /* ---- 貍泌� ---- */
  function flash(c = "gold") { const f = $("ovFlash"); f.className = "ov-flash " + c; retrig(f, "go"); }
  function edge(c) { const e = $("ovEdge"); e.dataset.c = c; retrig(e, "go"); }
  function shake(k = "") { phone.classList.remove("shake", "shake-l", "shake-xl"); retrig(phone, "shake" + k); }
  function word(img, text, sub = "", long = false) { if (img && !Z.hasImg(img)) img = ""; const w = $("ovWord"), i = $("ovWordImg"); $("ovWordWi").hidden = !img; $("ovWordWi").style.display = img ? "" : "none"; if (img) { const u = A("ui/" + img + ".webp"); i.src = u; $("ovWordSh").style.setProperty("--m", `url(${u})`); } w.classList.toggle("long", !!long); $("ovWordText").textContent = img ? "" : text; $("ovWordSub").textContent = sub; retrig(w, "go"); }
  $("ovWord").addEventListener("animationend", e => { if (e.target.id === "ovWord") e.target.classList.remove("go"); });
  $("ovCut").addEventListener("animationend", e => { if (e.target.id === "ovCut") e.target.classList.remove("go"); });
  function cutIn(lv, who) {
    const c = $("ovCut"), adult = L.year >= E.SCHOOL; c.dataset.c = lv; c.classList.toggle("uranai", !adult);
    if (adult) { const g = who || pick(D.cuts), k = lv === 4 ? 1 : lv === 5 ? 2 : 3; $("cutImg").style.backgroundImage = `url(${A("media/cut_" + g + "_" + k + ".webp")})`; const ci = Math.floor(Math.random() * D.cutSay[lv].length); $("cutText").textContent = D.cutSay[lv][ci]; Sound.voice(`${g}_c${lv}${ci}`, 320); }
    else { $("cutImg").style.backgroundImage = `url(${A("ui/uranai.webp")})`; $("cutText").textContent = D.uranai[lv]; }
    $("cutText").style.fontSize = Math.min(10, 41 / Math.max(...$("cutText").textContent.split("¥n").map(s => Z.vlen(s)))).toFixed(2) + "cqw";
    Sound.cut(lv); retrig(c, "go"); if (lv >= 5) shake();
  }
  function party(t) { if (t >= 6) { flash("rainbow"); fx.rain(RAINBOW, 140); shake("-l"); } else { flash("gold"); fx.rain(GOLDS, 80); shake(); } }
  // 蜈峨�辷�匱繧偵∝ｽ薙◆縺｣縺溘�繧ｹ縺ｮ菴咲ｽｮ縺九ｉ蜃ｺ縺�
  function focusAt(c) { for (const id of ["ovFlash", "ovDim"]) { $(id).style.setProperty("--fx", c.x + "px"); $(id).style.setProperty("--fy", c.y + "px"); } }
  function burst(c, kind) { const b = $("ovBurst"), s = $("ovStreak"); for (const el of [b, s]) { el.style.setProperty("--bx", c.x + "px"); el.style.setProperty("--by", c.y + "px"); } b.className = "ov-burst " + kind; s.className = "ov-streak " + kind; retrig(b, "go"); retrig(s, "go"); }
  // 蠖薙◆繧翫�謨ｰ蟄励ｒ謇句燕縺ｫ螟ｧ縺阪￥蜃ｺ縺励※縲√�繧ｹ縺ｫ蜿弱ａ繧�
  function bigNum(c, t, g) { const n = $("ovNum"), w = phone.clientWidth, x = Math.max(w * .3, Math.min(w * .7, c.x)); n.className = "ov-num " + (t === 6 ? "rainbow" : "gold"); n.querySelector("u").textContent = n.querySelector("s").textContent = "+" + g; n.style.setProperty("--nx", x + "px"); n.style.setProperty("--ny", c.y + "px"); n.style.setProperty("--dx", (c.x - x) + "px"); retrig(n, "go"); }
  let auraT = 0; function aura(cls, ms) { const a = $("ovAura"); a.className = "ov-aura on " + cls; clearTimeout(auraT); auraT = setTimeout(() => a.classList.remove("on"), ms); }
  function spot(i, on) { document.querySelectorAll(".reel").forEach((r, k) => r.classList.toggle("hot", on && k === i)); phone.classList.toggle("focus", !!on); if (on) focusAt(at(winOf(i))); $("ovDim").classList.toggle("on", !!on); }
  function hit(c, t) {
    if (t === 3) fx.burst(c.x, c.y, { n: 12, colors: ["#27e07c", "#b9ffd9"], speed: 220, life: .5 });
    if (t === 4) { fx.burst(c.x, c.y, { n: 34, colors: ["#ff2e4d", "#ff9aa8", "#fff"], speed: 420 }); fx.ring(c.x, c.y, "#ff2e4d", 120, 8); shake(); }
    if (t === 5) { focusAt(c); burst(c, "gold"); flash("gold"); aura("goldy", 1500); fx.ring(c.x, c.y, "#fff3c0", 260, 5); setTimeout(() => fx.ring(c.x, c.y, "#ffc93c", 190, 3), 90); fx.burst(c.x, c.y, { n: 46, colors: GOLDS, kind: "spark", speed: 620, life: 1.1, size: 5, g: 160 }); fx.burst(c.x, c.y, { n: 54, colors: GOLDS, kind: "foil", speed: 460, life: 1.7, size: 3.4, g: 260 }); fx.burst(c.x, c.y, { n: 10, colors: ["#ffd98a"], kind: "bokeh", speed: 150, life: 1.6, size: 16, g: -30 }); shake(); }
    if (t === 6) { focusAt(c); burst(c, "rainbow"); flash("rainbow"); aura("", 3200); ["#ffffff", "#ff8ac8", "#8ad8ff", "#c9a0ff"].forEach((k, n) => setTimeout(() => fx.ring(c.x, c.y, k, 330 - n * 45, 6 - n), n * 85)); fx.burst(c.x, c.y, { n: 70, colors: RAINBOW.concat("#fff"), kind: "spark", speed: 780, life: 1.5, size: 6, g: 120 }); fx.burst(c.x, c.y, { n: 50, colors: RAINBOW, kind: "foil", speed: 560, life: 2, size: 3.6, g: 240 }); fx.burst(c.x, c.y, { n: 16, colors: RAINBOW, kind: "bokeh", speed: 190, life: 2.2, size: 20, g: -30 }); fx.rain(RAINBOW.concat("#fff"), 70, "foil"); shake("-l"); }
  }
  function startSpin(i) { const w = winOf(i); w.classList.remove("land", "slow", "reach6"); delete w.dataset.t; w.querySelector(".strip").className = "strip"; w.querySelector(".strip").innerHTML = Array.from({ length: 8 }, () => randCell()).join(""); w.classList.add("spinning"); }
  function stopReel(i, t, g, big) {
    const w = winOf(i); w.classList.remove("spinning", "slow", "reach6"); w.querySelector(".strip").className = "strip rest"; w.querySelector(".strip").innerHTML = randCell("ghost") + cell(t, g, "mid") + randCell("ghost"); w.dataset.t = t; retrig(w, "land");
    L.vals[i] = Math.min(100, L.vals[i] + g); const up = paintPlate(i, g > 0); if (!big) Sound.stop(t, i); if (up) setTimeout(() => Sound.grade(i), 130);
    hit(at(w), t); if (t >= 5 && !U.multi) bigNum(at(w), t, g);
  }
  async function reviveSeq(i, t, g) {
    const w = winOf(i); await sleep(500); spot(i, true); w.classList.add("dying"); Sound.yokoku(3); await sleep(650);
    Sound.cutoff(); retrig($("ovCrt"), "on"); await sleep(1350); $("ovCrt").classList.remove("on"); w.classList.remove("dying");
    flash("rainbow"); shake("-xl"); fx.rain(RAINBOW, 150); stopReel(i, t, g, true); Sound.kyuin("rush"); Sound.stop(t, i); await sleep(700); spot(i, false); word("w_fukkatsu", T("蠕ｩ豢ｻ"), `${E.ABIL[i][1]} +${g}`); await sleep(1800);
  }
  // 繝｢繝�悄RUSH�壼ｹ輔′髢峨§繧� 竊� 蜈峨�邱� 竊� 髢九￥縺ｨ陌ｹ濶ｲ縺ｮ荳也阜
  let emT = 0; function emit(on) { clearInterval(emT); emT = 0; if (on) emT = setInterval(() => { if (document.hidden) return; const r = phone.getBoundingClientRect(); fx.rise(Math.random() * r.width, r.height + 20, Math.random() < .45 ? "heart" : Math.random() < .5 ? "bokeh" : "spark", pickA(PINKS.concat(RAINBOW))); }, 130); }
  const pickA = a => a[Math.floor(Math.random() * a.length)];
  function paintRush() { $("rushbar").innerHTML = "<em>RUSH</em>" + [1, 2, 3, 4].map(n => `<i class="${n <= L.rush ? "on" : ""}"></i>`).join("") + "<em>" + T("邯咏ｶ� 60%") + "</em>"; }
  async function rushEnter() {
    marquee(""); Sound.cutoff(); retrig($("ovGate"), "go"); await sleep(620); Sound.drum(.5); await sleep(420);
    phone.classList.add("is-rush"); paintRush(); paintHud(); emit(true); Sound.rushIn(); setTimeout(() => Sound.bgm(true), 1700); shake("-l");
    const c = at(cab); focusAt(c); await sleep(120); burst(c, "rainbow"); aura("", 2600); word("w_rush", T("繝｢繝�悄RUSH"), T("驥代→陌ｹ縺悟�繧�☆縺�"), true);
    fx.burst(c.x, c.y, { n: 80, colors: PINKS, kind: "heart", speed: 720, life: 2, size: 6, g: -10 }); fx.burst(c.x, c.y, { n: 60, colors: RAINBOW.concat("#fff"), kind: "spark", speed: 800, life: 1.6, size: 6, g: 40 }); fx.rain(PINKS.concat(RAINBOW), 60, "foil");
    await sleep(2100); $("ovGate").classList.remove("go"); marquee(T("繝｢繝�悄RUSH縲{0}蟷ｴ逶ｮ", 1));
  }
  // 繝輔Μ繝ｼ繧ｺ�壽ｭ｢縺ｾ繧� 竊� 辟｡髻ｳ 竊� 鮠灘虚 竊� 蟷� 竊� 闊槫床 竊� 螂ｳ蜆ｪ髯崎� 竊� 6繝槭せ縺碁��↓陌ｹ 竊� 螂ｳ蜆ｪ遒ｺ螳�
  let ftLoaded = false; function loadFeathers() { if (ftLoaded) return; ftLoaded = true; fx.sprites(Array.from({ length: 8 }, (_, i) => { const m = new Image(); m.src = A(`ui/ft_${i}.webp`); return m; })); ["fz_curtain", "fz_stage", "fz_bg", "w_freeze", "w_kakutei"].forEach(k => { new Image().src = A(`ui/${k}.webp`); }); }
  let stT = 0; function star(on) { phone.classList.toggle("is-star", on); clearInterval(stT); stT = 0; if (on) { loadFeathers(); stT = setInterval(() => { if (!document.hidden && $("scrSlot").classList.contains("on")) { fx.feathers(1); const r = phone.getBoundingClientRect(); fx.rise(Math.random() * r.width, r.height + 10, Math.random() < .5 ? "bokeh" : "spark", pickA(GOLDS)); } }, 620); } }
  function popFlash() { const f = document.createElement("i"); f.className = "fz-pop"; f.style.left = 4 + Math.random() * 92 + "%"; f.style.top = 46 + Math.random() * 50 + "%"; $("ovFz").appendChild(f); Sound.shutter(); setTimeout(() => f.remove(), 520); }
  async function freezeSeq(o) {
    loadFeathers(); const z = $("ovFz"), strips = [...document.querySelectorAll(".win.spinning .strip")];
    await sleep(850);
    Sound.cutoff(); Sound.bgm(false); strips.forEach(s => s.style.animationPlayState = "paused"); phone.classList.add("fz-still"); marquee(""); await sleep(1500);   // 豁｢縺ｾ繧九�濶ｲ縺梧ｶ医∴繧九�辟｡髻ｳ
    z.className = "ov-fz on"; await sleep(1500);                                                                                                          // 逵溘▲證�
    for (let k = 0; k < 2; k++) { Sound.heart(); retrig(z, k ? "b2" : "b1"); await sleep(k ? 1250 : 1050); }                                               // 鮠灘虚
    $("fzCap").textContent = T("1000莠ｺ縺ｫ1莠ｺ縺ｮ縲∽ｺｺ逕溘�"); z.classList.add("s2"); Sound.curtain(); await sleep(2500);                                             // 蟷輔→繧ｹ繝昴ャ繝医Λ繧､繝�
    z.classList.add("s3"); Sound.grand(); await sleep(260); const c = { x: phone.clientWidth / 2, y: phone.clientHeight * .40 }; focusAt(c); flash("white"); // 蟷輔′髢九￥
    fx.feathers(34, true); fx.rain(GOLDS, 50, "foil"); for (let k = 0; k < 11; k++) setTimeout(popFlash, 250 + k * 190 + Math.random() * 120);
    await sleep(2100);
    const w = { x: c.x, y: phone.clientHeight * .5 }; focusAt(w); burst(w, "gold"); flash("gold"); Sound.kyuin("freeze"); Sound.boom(); shake("-l"); word("w_freeze", T("螂ｳ蜆ｪ髯崎�"), T("螂ｳ蜆ｪ縺ｨ縺ｮ邨仙ｩ壹′縲∵ｱｺ縺ｾ縺｣縺�"), true); z.classList.add("s4");
    fx.burst(w.x, w.y, { n: 80, colors: GOLDS, kind: "spark", speed: 820, life: 1.8, size: 6, g: 60 }); fx.burst(w.x, w.y, { n: 60, colors: GOLDS, kind: "foil", speed: 620, life: 2.4, size: 3.6, g: 220 }); fx.feathers(16, true);
    await sleep(2700);
    z.classList.add("s5"); await sleep(620);                                                                                                               // 逋ｽ縺城｣帙�縺励※蜿ｰ縺ｸ
    phone.classList.remove("fz-still"); strips.forEach(s => s.style.animationPlayState = ""); star(true); marquee(T("螂ｳ蜆ｪ縺ｨ縺ｮ邨仙ｩ壹遒ｺ螳�")); $("yearSub").textContent = L.name + "縲" + T("螂ｳ蜆ｪ遒ｺ螳�"); z.className = "ov-fz out"; await sleep(650); z.className = "ov-fz";
    U.multi = true; for (let i = 0; i < o.n; i++) { const p = at(winOf(i)); stopReelSoft(i, 6, o.gains[i]); Sound.cascade(i); fx.ring(p.x, p.y, "#fff", 150, 4); fx.burst(p.x, p.y, { n: 22, colors: RAINBOW.concat("#fff"), kind: "spark", speed: 420, life: 1.1, size: 4.5, g: 80 }); await sleep(190); } U.multi = false;
    await sleep(350); const q = at(cab); focusAt(q); burst(q, "rainbow"); setTimeout(() => burst(q, "gold"), 420); aura("goldy", 3600); Sound.rainbow(); shake("-l"); word("w_kakutei", T("螂ｳ蜆ｪ遒ｺ螳�"), T("蜈ｨ閭ｽ蜉� +15"), true); fx.feathers(14, true); await sleep(2700); if (L.rush) Sound.bgm(true);
  }
  function stopReelSoft(i, t, g) { const w = winOf(i); w.classList.remove("spinning", "slow", "reach6"); w.querySelector(".strip").className = "strip rest"; w.querySelector(".strip").innerHTML = randCell("ghost") + cell(t, g, "mid") + randCell("ghost"); w.dataset.t = t; retrig(w, "land"); L.vals[i] = Math.min(100, L.vals[i] + g); paintPlate(i, true); }
  async function spinYear() {
    if (U.busy) { U.skip = true; return; } if (!L || L.year >= E.N) return;
    U.busy = true; U.skip = false; Sound.init(); Sound.press(); $("spinBtn").classList.add("busy");
    const f = U.force ?? U.see ?? null; U.force = null; if (U.see === "freeze" || U.see === "rush") U.see = null; const before = E.total(L), o = E.roll(L, f), y = L.year, lab = E.YEARS[y]; paintHud();
    delete cab.dataset.edge;
    if (o.rush === "in") { await rushEnter(); }
    else if (o.rush === "keep") { marquee(T("繝｢繝�悄RUSH縲{0}蟷ｴ逶ｮ", L.rush)); paintRush(); const c = at(cab); focusAt(c); burst(c, "rainbow"); flash("pink"); aura("", 1600); word("", T("邯咏ｶ�"), T("RUSH {0}蟷ｴ逶ｮ", L.rush)); fx.burst(c.x, c.y, { n: 60, colors: PINKS, kind: "heart", speed: 520, life: 1.6, size: 5, g: -20 }); fx.burst(c.x, c.y, { n: 40, colors: RAINBOW, kind: "spark", speed: 640, life: 1.2, size: 5, g: 60 }); Sound.rushKeep(); paintHud(); await wait(1250, true); }
    else if (o.rush === "end") { phone.classList.add("drain"); Sound.bgm(false); Sound.rushEnd(); marquee(T("繝｢繝�悄縺檎ｵゅｏ縺｣縺溪ｦ")); await sleep(850); phone.classList.remove("is-rush"); emit(false); await sleep(250); phone.classList.remove("drain"); }
    else if (!L.rush) marquee(L.freezeHit ? T("{0}縲螂ｳ蜆ｪ遒ｺ螳�", lab) : lab);
    for (let i = 0; i < o.n; i++) startSpin(i); Sound.spin();
    if (o.freeze) { await freezeSeq(o);
    } else {
      const lv = o.yokoku;
      if (lv) { Sound.yokoku(lv); if (lv <= 5) cab.dataset.edge = lv; if (lv >= 4) edge(lv); if (lv === 6) flash("rainbow"); if (o.cut) { cutIn(lv); await wait(1050, lv >= 5); } else await wait(lv >= 4 ? 520 : 260); }
      await wait(420);
      const SH = o.shown, order = [...Array(o.n).keys()].filter(i => SH[i] < 5).concat([...Array(o.n).keys()].filter(i => SH[i] >= 5));
      for (const i of order) {
        if (SH[i] >= 5) { spot(i, true); winOf(i).classList.add("slow"); if (SH[i] === 6) winOf(i).classList.add("reach6"); Sound.reach(); await wait(SH[i] === 6 ? 1500 : 1050, true); Sound.spinStop(); await sleep(SH[i] === 6 ? 240 : 130); }
        stopReel(i, SH[i], i === o.revive ? 0 : o.gains[i]);
        if (SH[i] === 6) { await sleep(950); spot(i, false); word("w_kakusei", T("隕夐�"), `${E.ABIL[i][1]} +${o.gains[i]}`); await wait(1500, true); } else if (SH[i] === 5) { await wait(1050, true); spot(i, false); await wait(160, true); } else await wait(SH[i] === 4 ? 230 : 135);
      }
      Sound.spinStop();
      if (o.revive >= 0) await reviveSeq(o.revive, 6, o.gains[o.revive]);
      else if (o.tiers.every(t => t >= 4)) { word("", T("蜈ｨ髢玖干"), T("蜈ｨ驛ｨ縺ｮ繝槭せ縺悟､ｧ蠖薙◆繧�")); party(6); await wait(1400, true); }
    }
    E.endYear(L, o); paintTotal(before, E.total(L)); paintRank(); await sleep(U.skip ? 150 : 420);
    await afterYear(); $("spinBtn").classList.remove("busy"); U.busy = false; U.skip = false;
  }
  async function afterYear() {
    if (L.year > E.SCHOOL) { const g = L.logs[L.year - 1]; marquee(T("{0}縲謚ｱ縺�◆+{1}莠ｺ縲遞ｼ縺�+{2}", E.YEARS[L.year - 1], g[0], Z.short(g[1]))); paintHud(); }
    if (L.year >= E.N) { await sleep(400); return ending(); }
    if (L.cupNow) { const c = L.cupNow; L.cupNow = null; store.set("cups", [c.id, ...store.get("cups", []).filter(x => x !== c.id)].slice(0, 9)); await sleep(350); await cup(c); const g = L.logs[L.year - 1]; if (g && (c.add || c.money)) marquee(T("{0}縲謚ｱ縺�◆+{1}莠ｺ縲遞ｼ縺�+{2}", E.YEARS[L.year - 1], g[0] + c.add, Z.short(g[1] + c.money))); }
    const f = E.forkAt(L); if (f) { await sleep(300); await fork(f); }
    if (L.year === E.SCHOOL && !L.vals[E.CH]) { await sleep(300); await unlock(); }
    buildIfNeeded(); paintRail(); show("scrSlot");
  }
  let built = -1; function buildIfNeeded() { const k = L.year >= E.SCHOOL ? 6 : 5; if (k !== built) { built = k; buildReels(); } }

  /* ---- 20豁ｳ縺ｮ隗｣謾ｾ ---- */
  async function unlock() {
    phone.classList.remove("is-rush"); emit(false); $("ulVal").textContent = ""; $("scrUnlock").classList.remove("open"); $("ulBtn").hidden = true; show("scrUnlock"); Sound.drum(1.2); await sleep(1100);
    $("scrUnlock").classList.add("open"); Sound.unlock(); flash("pink"); fx.rain(PINKS, 90, "heart"); shake("-l"); const v = E.unlockChin(L); await sleep(1200);
    $("ulVal").textContent = T("縺ゅ↑縺溘�繝√Φ繧ｳ {0}cm��{1}��", E.chinCm(v), E.gradeOf(v)[1]); $("ulBtn").hidden = false; await tapOn($("ulBtn")); Sound.press();
  }
  /* ---- 騾比ｸｭ邨碁℃��1蝗樊姶縲懈ｱｺ蜍晢ｼ� ---- */
  async function cup(c) {
    phone.classList.remove("is-rush"); emit(false); Sound.bgm(false); spot(0, false);
    const jh = c.jh, gp = c.pay === "girls", duel = c.kind === "duel", lad = $("ladder"), res = $("cupRes"), tiles = $("cupTiles"), btn = $("cupBtn"); let fast = false; const w = ms => sleep(fast ? Math.min(ms, 50) : ms), speed = () => { fast = true; };
    const girl = c.girl ? pick(c.girl) : null, prize = gp ? D.prize.map(pick) : [];
    $("cupAge").textContent = c.age; $("cupTitle").textContent = c.title; $("cupSub").textContent = girl ? T("縺顔嶌謇具ｼ嘴0}", D.girls[girl].name) : c.sub; $("cupUse").innerHTML = T("蜍晁ｲ�縺ｮ閭ｽ蜉�") + "縲" + c.k.map(i => { const [, g, col] = E.gradeOf(L.vals[i]); return `${E.ABIL[i][1]}<b style="color:${col}">${g}</b>`; }).join("縲");
    lad.className = "ladder" + (gp ? " gp" : ""); lad.innerHTML = c.rows.map((r, i) => `<li><i>${E.ROUND[i]}</i>${gp ? `<u style="background-image:url(${pic(prize[i])});background-position:50% ${D.girls[prize[i]].py}%"></u>` : ""}<span>${gp ? `<small>${T(c.six ? "{0}繧�" : "{0}繧偵°縺代※ 蟇ｾ", D.girls[prize[i]].name)}</small>` : ""}${esc(r)}</span><em></em></li>`).join("");
    const face = $("scrCup").querySelector(".cup-h"); face.style.setProperty("--face", girl ? `url(${pic(girl)})` : gp ? "none" : `url(${A("ui/ic_" + ICON[c.k[0]] + ".webp")})`); face.style.setProperty("--py", girl ? D.girls[girl].py + "%" : "50%"); face.classList.toggle("has", !gp); face.classList.toggle("icon", !gp && !girl); $("cupTitle").style.fontSize = Math.min(4.4, (gp ? 38 : 25.6) / Z.vlen(c.title)).toFixed(2) + "cqh";
    res.className = "cup-res"; tiles.className = "cup-tiles"; btn.style.visibility = "hidden"; setBg(c.bg);
    const b0 = L.bodies - c.add, tile = (n, v, u, d = "") => `<div><small>${n}</small><p><b data-n="${v}">0</b>${u}</p><i>${d}</i></div>`, rankName = n => D.bodyName.find(x => n >= x[0])[1];
    tiles.innerHTML = jh ? tile(T("蜍昴■謨ｰ"), c.wins, T("蜍�"), T(c.wins >= 5 ? "蟄ｦ譬｡縺ｮ莨晁ｪｬ" : c.wins >= 3 ? "縺ｪ縺九↑縺�" : c.wins ? "縺ｵ縺､縺�" : "縺ｾ縺�縺ｾ縺�")) + tile(T("繝｢繝�ｺｦ"), E.total(L), "", T("66荳�ｺｺ荳ｭ {0}菴�", fmt(E.rank(L)))) : tile(T("謚ｱ縺�◆螂ｳ"), L.bodies, T("莠ｺ"), (c.add ? T("莉雁､� +{0}莠ｺ縲", c.add) : "") + rankName(L.bodies)) + (Z.lang !== "en" ? tile(T("遞ｼ縺�□縺企≡"), L.earn, T("荳��"), c.money ? T("莉雁屓 +{0}", man(c.money)) : T("繝｢繝�ｺｦ縺ｮ鬆�ｽ� {0}菴�", fmt(E.rank(L)))) : tile(T("遞ｼ縺�□縺企≡"), L.earn, "", c.money ? T("莉雁屓 +{0}", man(c.money)) : T("繝｢繝�ｺｦ縺ｮ鬆�ｽ� {0}菴�", fmt(E.rank(L)))).replace("<b ", '<b data-m="1" '));
    show("scrCup"); $("scrCup").addEventListener("click", speed); Sound.drum(.6); await w(750);
    const rows = [...lad.children], good = T(duel ? "蜍昴■" : "謌仙粥"), bad = T(duel ? "謨鈴" : "螟ｱ謨�");
    for (let i = 0; i < c.out.length; i++) {
      const li = rows[i], last = i === 5; li.classList.add("now"); i >= 3 ? Sound.heart() : Sound.tap(); await w(i >= 4 ? 900 : i >= 2 ? 620 : 480); li.classList.remove("now");
      const q = at(li); if (c.out[i]) {
        li.classList.add("ok"); li.querySelector("em").textContent = good; Sound.stop(last ? 4 : Math.min(3, 1 + (i >> 1)), i); fx.burst(q.x, q.y, { n: 14 + i * 7, colors: i >= 3 ? GOLDS : PINKS, kind: i >= 3 ? "spark" : "heart", speed: 260 + i * 60, life: .9, size: 4.5, g: 60 }); if (i >= 3) fx.ring(q.x, q.y, "#ffe9a0", 120 + i * 24, 4); if (gp && i >= 3) shake(); await w(260 + i * 40);
      } else { li.classList.add("ng"); li.querySelector("em").textContent = bad; Sound.lose(); await w(520); }
    }
    rows.slice(c.out.length).forEach(li => li.classList.add("off"));
    $("cupKick").textContent = T(c.win ? (duel ? "6騾｣蜍�" : "縺懊ｓ縺ｶ謌仙粥") : duel ? "邨先棡" : "縺薙％縺ｾ縺ｧ"); $("cupLabel").textContent = c.label; res.classList.toggle("top", c.win); res.classList.add("on");
    if (c.win) { const q = at(res); focusAt(q); if (gp) { burst(q, "rainbow"); flash("rainbow"); aura("", 2600); Sound.rainbow(); fx.rain(RAINBOW.concat("#fff"), 90, "foil"); shake("-l"); } else { burst(q, "gold"); flash("gold"); aura("goldy", 1800); Sound.gold(); fx.rain(GOLDS, 60, "foil"); shake(); } if (girl) { await w(700); cutIn(5, girl); await w(1500); } }
    await w(350); tiles.classList.add("on"); tiles.querySelectorAll("b").forEach(b => { const n = +b.dataset.n, t0 = performance.now(), d = fast ? 120 : 800; (function st(t) { const k = Math.min(1, Math.max(0, t - t0) / d); b.textContent = (b.dataset.m ? man : fmt)(Math.round(n * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(st); })(t0); }); Sound.grade(0);
    await sleep(fast ? 300 : 900); $("scrCup").removeEventListener("click", speed); btn.style.visibility = ""; await tapOn(btn); Sound.press(); paintHud(); if (L.rush) { phone.classList.add("is-rush"); paintRush(); emit(true); Sound.bgm(true); }
  }
  /* ---- 蛻�°繧碁％ ---- */
  async function fork(f) {
    $("fkAge").textContent = T(f.age); $("fkQ").textContent = f.q; const cs = [...document.querySelectorAll(".fcard")]; let sel = null;
    ["a", "b"].forEach((s, i) => { cs[i].className = "fcard"; cs[i].innerHTML = `<img src="${A("ui/ic_" + FIC[f[s].key] + ".webp")}" alt="">${esc(f[s].name)}<i>${esc(f[s].note)}</i>`; });
    const gf = f.needGf && L.gfId ? D.girls[L.gfId] : null, box = $("fkGf"); box.hidden = !gf; $("scrFork").classList.toggle("has-gf", !!gf);
    if (gf) { const col = (E.GRADES.find(g => g[1] === L.gfRank) || [, , "#fff"])[2]; $("gfPic").style.backgroundImage = `url(${pic(L.gfId)})`; $("gfPic").style.backgroundPosition = `50% ${gf.py}%`; $("gfName").textContent = D.gfLabel[L.gfId] || gf.name; $("gfRank").textContent = L.gfRank; box.style.setProperty("--rc", col); box.dataset.r = L.gfRank; $("gfScale").innerHTML = E.GRANK.map(r => `<li class="${r === L.gfRank ? "on" : ""}">${r}</li>`).join(""); cs[0].querySelector("i").innerHTML = T("邏�濠蛻��遒ｺ邇�〒<br>縺薙�蟄舌→邨舌�繧後ｋ"); cs[1].querySelector("i").innerHTML = T("CA莉･荳翫�螟ｧ迚ｩ縺ｨ<br>邨仙ｩ壹＠繧�☆縺�"); }
    $("fkBtn").disabled = true; $("fkLabel").textContent = T("縺ｩ縺｡繧峨°繧帝∈縺ｶ"); show("scrFork"); Sound.grade(0); flash("pink"); if (gf) { retrig(box, "go"); if ("SA".includes(L.gfRank)) setTimeout(() => { const q = at($("gfRank")); focusAt(q); burst(q, L.gfRank === "S" ? "rainbow" : "gold"); Sound.grade(2); fx.burst(q.x, q.y, { n: 40, colors: L.gfRank === "S" ? RAINBOW : GOLDS, kind: "spark", speed: 420, life: 1.1, size: 5, g: 60 }); }, 520); }
    const h = e => { const c = e.target.closest(".fcard"); if (!c) return; sel = c.dataset.side; Sound.tap(); cs.forEach(x => { x.classList.toggle("sel", x === c); x.classList.toggle("un", x !== c); }); $("fkBtn").disabled = false; $("fkLabel").textContent = f[sel].name; };
    cs.forEach(c => c.addEventListener("click", h)); while (!sel) await tapOn($("fkBtn")); cs.forEach(c => c.removeEventListener("click", h));
    Sound.press(); const c = at(cs[sel === "a" ? 0 : 1]); fx.burst(c.x, c.y, { n: 60, colors: PINKS, kind: "heart", speed: 500, life: 1 }); E.choose(L, f, sel); paintTotal(E.total(L), E.total(L)); await sleep(800);
    $("fkBtn").disabled = true; buildIfNeeded(); E.ABIL.forEach((_, i) => paintPlate(i)); marquee(`${T(f.age)} ${f[sel].name}`);
  }

  /* ---- 邨先忰 ---- */
  const pic = id => A(`media/face_${id}.webp`);
  async function ending() {
    phone.classList.remove("is-rush"); emit(false); star(false); spot(0, false); Sound.bgm(false); fx.clear();
    const e = U.end = E.ending(L); U.life = (store.get("life", 0)) + 1; store.set("life", U.life);
    const girl = D.girls[e.id]; if (girl) { preload(e.id, 1).then(() => preload(e.id, 2)); new Image().src = pic(e.id); } const seen = new Set(store.get("seen", [])); if (girl) seen.add(e.id); store.set("seen", [...seen]);
    const sc = $("scrEnd"); sc.classList.remove("show"); $("enQ").textContent = T(e.group === "wife" ? "驕句多縺ｮ逶ｸ謇九�窶ｦ" : "31豁ｳ縺ｮ縺ゅ↑縺溘�窶ｦ"); $("enT").textContent = ""; $("enS").textContent = ""; $("enBtn").hidden = true; $("enPic").style.visibility = "hidden";
    const lose = D.lose[e.id]; setBg("bg_hotel"); show("scrEnd"); Sound.drum(2.0); await sleep(2000);
    $("enQ").textContent = ""; $("enPic").src = girl ? pic(e.id) : A(`ui/${lose[0]}.webp`); $("enPic").style.visibility = "visible"; $("enT").textContent = e.name; $("enS").textContent = girl ? T("縲鶏0}縲�", girl.say) : lose[1];
    sc.classList.add("show"); Sound.fanfare(e.tier); if (girl) Sound.voice(e.id + "_say", 1100); if (e.tier === "ur" || e.tier === "ssr") party(6); else if (e.tier === "sr") party(5); else if (e.group === "wife") { flash("pink"); fx.rain(PINKS, 80, "heart"); } else if (e.tier === "x") { flash("pink"); shake(); }
    await sleep(1600); if (girl) await within(preload(e.id, 1), 9000); $("enBtn").hidden = false; await tapOn($("enBtn")); Sound.press();
    Sound.voiceStop(); if (girl) await hScene(e, girl);
    await result(e);
  }
  // H 縺ｮ蜍慕判繧帝��↓隕九○繧具ｼ�n 譛ｬ�峨ょ､ｱ謨励＠縺溘ｉ髱呎ｭ｢逕ｻ
  // 蜈ｬ髢句�(Cloudflare)縺ｯ蜍慕判縺ｮ縲悟ｰ代＠縺壹▽隱ｭ縺ｿ縲阪↓蟇ｾ蠢懊＠縺ｦ縺�↑縺� 竊� iPhone 縺ｮ Safari 縺ｯ蜀咲函縺ｧ縺阪↑縺�％縺ｨ縺後≠繧九ょ�縺ｫ蜈ｨ驛ｨ隱ｭ繧薙〒謇句�縺ｮ迚ｩ(blob)繧貞�逕溘☆繧�
  const vFile = (id, n) => A(`media/h_${id}_${n}.mp4`), vMem = {}, useBlob = /^https?:$/.test(location.protocol) && !window.__A;
  function preload(id, n) {
    const u = vFile(id, n); if (!useBlob) return Promise.resolve(u); if (vMem[u]) return vMem[u].p;
    const m = vMem[u] = { url: null }; const get = k => fetch(u).then(r => { if (!r.ok) throw 0; return r.blob(); }).catch(e => k ? sleep(700).then(() => get(k - 1)) : Promise.reject(e));
    return m.p = get(2).then(b => m.url = URL.createObjectURL(b.type === "video/mp4" ? b : new Blob([b], { type: "video/mp4" }))).catch(() => { delete vMem[u]; return u; });
  }
  const vReady = (id, n) => useBlob ? (vMem[vFile(id, n)] || {}).url : vFile(id, n);
  const vDrop = keep => { for (const u in vMem) if (!u.includes(`h_${keep}_`) && vMem[u].url) { URL.revokeObjectURL(vMem[u].url); delete vMem[u]; } };
  const within = (p, ms) => Promise.race([p, sleep(ms)]);
  // Safari 縺ｯ蜷後§ video 縺ｮ src 繧貞ｷｮ縺励°縺医ｋ縺ｨ2譛ｬ逶ｮ縺九ｉ邨ｵ縺檎悄縺｣鮟偵↓縺ｪ繧具ｼ磯浹縺�縺鷹ｳｴ繧具ｼ俄� 1譛ｬ縺斐→縺ｫ譁ｰ縺励＞ video 縺ｫ縺吶ｋ
  function nextVideo() {
    const old = $("hv"), v = document.createElement("video"); old.removeAttribute("id"); old.onerror = null; old.muted = true; old.pause();
    v.id = "hv"; v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", ""); v.loop = true; v.preload = "auto"; v.muted = Sound.muted;
    old.after(v); let gone = false; const drop = () => { if (gone) return; gone = true; old.remove(); old.removeAttribute("src"); old.load(); };   // 譁ｰ縺励＞邨ｵ縺悟�縺ｦ縺九ｉ蜑阪�蜍慕判繧呈ｶ医☆�磯ｻ偵＞髢薙ｒ菴懊ｉ縺ｪ縺�ｼ�
    if (!old.getAttribute("src") || old.hidden) drop(); else { v.addEventListener("playing", () => setTimeout(drop, 60), { once: true }); v.addEventListener("error", drop, { once: true }); setTimeout(drop, 2500); }
    return v;
  }
  async function hScene(e, girl, only) {
    let v; const p = $("hpic"), n = girl.n; show("scrH"); vDrop(e.id); $("hName").textContent = girl.name;
    for (let i = 1; i <= n; i++) {
      p.hidden = true; let failed = false; v = nextVideo(); if (i === 1) v.poster = pic(e.id); v.onerror = () => { if (!v.getAttribute("src")) return; failed = true; v.hidden = true; p.hidden = false; p.src = pic(e.id); };
      { const go = u => { if (v !== $("hv")) return; v.src = u; $("hWait").hidden = true; v.play().catch(() => { if (v !== $("hv") || failed) return; v.muted = true; v.play().catch(() => { }); if (!Sound.muted) { $("hTap").hidden = false; $("hTap").onclick = ev => { ev.stopPropagation(); $("hTap").hidden = true; v.muted = false; v.play().catch(() => { }); }; } }); }; $("hTap").hidden = true; const u = vReady(e.id, i); if (u) go(u); else { $("hWait").hidden = false; v.poster = pic(e.id); preload(e.id, i).then(go); } }
      if (i < n) preload(e.id, i + 1).then(() => i + 1 < n && preload(e.id, i + 2)); $("hSay").textContent = i === 1 ? girl.say : ""; $("hSay").hidden = i !== 1; $("hLabel").textContent = i < n ? T("縺､縺弱∈��{0}/{1}��", i, n) : T("縺翫ｏ繧�"); const c = at($("hBtn")); fx.burst(c.x, c.y - 60, { n: 14, colors: PINKS, kind: "heart", speed: 200, g: -60, life: 1 });
      if (i < n && !vReady(e.id, i + 1)) { const lab = $("hLabel").textContent; $("hBtn").disabled = true; $("hLabel").textContent = T("隱ｭ縺ｿ縺薙∩荳ｭ窶ｦ"); await within(preload(e.id, i + 1), 9000); $("hBtn").disabled = false; $("hLabel").textContent = lab; }
      await tapOn($("hBtn")); Sound.press(); if (failed && i < n) continue;
    }
    v.pause(); v.removeAttribute("src"); v.load(); $("hWait").hidden = $("hTap").hidden = true;
    if (D.lose[e.id] && D.lose[e.id][0]) { $("enQ").textContent = T("縺ｨ縺薙ｍ縺娯ｦ"); const sc = $("scrEnd"); sc.classList.remove("show"); $("enT").textContent = e.name; $("enS").textContent = D.lose[e.id][1]; $("enPic").src = A(`ui/${D.lose[e.id][0]}.webp`); $("enPic").style.visibility = "visible"; $("enBtn").hidden = true; show("scrEnd"); void sc.offsetWidth; sc.classList.add("show"); Sound.lose(); shake(); await sleep(1400); $("enBtn").hidden = false; await tapOn($("enBtn")); Sound.press(); }
  }

  /* ---- 邨先棡繧ｫ繝ｼ繝� ---- */
  const TIERIMG = { ur: "frame_ur", ssr: "frame_ssr", sr: "frame_sr", r: "frame_r", n: "frame_n", x: "frame_n" };
  const bodyN = e => E.finalBodies(L, e);
  async function result(e) {
    const c = $("card"), r = E.rank(L), t = E.total(L), girl = D.girls[e.id]; c.dataset.tier = e.tier;
    $("cArt").style.backgroundPosition = girl ? `50% ${girl.py ?? 10}%` : "50% 20%"; $("cArt").style.backgroundImage = `url(${girl ? pic(e.id) : A("ui/" + D.lose[e.id][0] + ".webp")})`; $("cFrame").src = A(`ui/${TIERIMG[e.tier]}.webp`);
    $("cLife").textContent = T("{0}蝗樒岼縺ｮ莠ｺ逕�", U.life); $("cName").textContent = L.name; $("cTitle").textContent = e.title; $("cTitle").style.setProperty("--ts", (60 / Math.max(6.6, Z.vlen(e.title))).toFixed(2) + "cqw"); $("cEnd").textContent = e.name; $("cPct").textContent = T("縺薙�邨先忰縺ｫ縺ｪ繧狗｢ｺ邇� {0}%", e.share);
    $("cTotal").textContent = t; $("cRank").textContent = T("{0}菴�", fmt(r));
    $("cAbil").innerHTML = E.ABIL.map(([, n], i) => { const [, g, col] = E.gradeOf(L.vals[i]); return `<li>${n}<b style="color:${col}">${g}</b><i>${valText(i)}</i></li>`; }).join("");
    $("cPips").innerHTML = Array.from({ length: 6 }, (_, i) => `<i class="${i <= L.talent ? "on" : ""}"></i>`).join(""); $("cFoot").textContent = T("謚ｱ縺�◆{0}莠ｺ縲遞ｼ縺施1}", fmt(bodyN(e)), man(L.earn));
    $("after").textContent = e.id === "virgin" ? T("窶ｦ窶ｦ縺ｾ縺ゅ∵ｬ｡縺ｮ莠ｺ逕溘′縺ゅｋ縲�") : T("邏�雉ｪ {0}��6縲驥捜1}蝗槭陌ｹ{2}蝗槭RUSH{3}蝗�", L.talent + 1, L.counts.gold, L.counts.rainbow, L.counts.rush);
    // 蠎�相��5%縺ｧ縺翫°縺壹Γ繧､繧ｫ繝ｼ縲�95%縺ｧ繧ｬ繝ｼ繝ｫ繧ｺ繝舌�謾ｻ逡･險�
    const ok = DEMO.has("ad") ? DEMO.get("ad") === "ok" : Math.random() < .05; $("cta").hidden = ok; $("ctaOk").hidden = !ok;
    { const m = (window.MERO || {})[e.id], k = $("moreType"); k.hidden = !m; if (m) { k.href = `/osusume/${m[1]}/`; k.querySelector("b").textContent = T("縲鶏0}縲阪�莠ｺ豌嶺ｽ懷刀繧定ｦ九ｋ", m[0]); } }   // 繝｡繝ｭ繧ｫ繝弱�荳ｭ縺ｫ縺ゅｋ譎ゅ□縺大�繧�
    $("ctaLead").textContent = T({ virgin: "邱ｴ鄙偵☆繧九↑繧�", tired: "霑比ｺ九′霑斐▲縺ｦ縺上ｋ蟄舌↑繧�", soap: "繧ゅ▲縺ｨ螳峨￥莨壹∴繧九↑繧�", oshi: "縺懊ｓ縺ｶ迢ｬ繧雁頃繧√☆繧九↑繧�", tsutsu: "螳牙�縺ｪ蟄舌↑繧�", affair: "縺�繧後↓繧ゅヰ繝ｬ縺ｪ縺�↑繧�" }[e.id] || (e.group === "wife" ? "繧ゅ≧1莠ｺ縲√⊇縺励￥縺ｪ縺｣縺溘ｉ" : "迴ｾ螳滄�∩縺吶ｋ縺ｪ繧�"));
    $("againSub").textContent = T("{0}蝗樒岼縺ｮ莠ｺ逕溘∈", U.life + 1); setBg("title_bg"); show("scrRes"); document.querySelector(".res-scroll").scrollTop = 0; Sound.fanfare(e.tier); U.png = null;
  }
  function start() {
    L = E.newLife({}); L.name = U.name || Z.name(); L.avoid = store.get("cups", []); built = -1; buildRail(); buildIfNeeded(); paintHud(); $("totalNum").textContent = E.total(L); paintRank(); marquee(T("繝懊ち繝ｳ繧呈款縺励※1蟷ｴ繧偵∪繧上☆")); phone.classList.remove("is-rush", "fz-still"); emit(false); star(false); $("ovFz").className = "ov-fz"; U.busy = U.skip = false; $("spinBtn").classList.remove("busy"); show("scrSlot"); window.__L = DEMO.has("demo") ? L : null;
    { const c = { cup1: 2, cup2: 6, cup3: 11, kanojo: 9 }, n = Object.keys(c).find(x => DEMO.has(x)); if (n) { L.onlyCup = DEMO.get(n); if (n === "kanojo") L.forceGf = true; window.__demo.jump(c[n]); marquee("遒ｺ隱咲畑�壹�繧ｿ繝ｳ繧呈款縺吶→蜃ｺ縺ｾ縺�"); return; } }
    const k = ["freeze", "rush", "gold", "rainbow", "revive"].find(x => DEMO.has(x)); U.see = k ? { freeze: "freeze", rush: "rush", gold: 5, rainbow: 6, revive: "revive" }[k] : null; if (k) { window.__demo.jump(8); marquee("遒ｺ隱咲畑�壹�繧ｿ繝ｳ繧呈款縺吶→蜃ｺ縺ｾ縺�"); }
  }

  /* ---- 繧ｷ繧ｧ繧｢繝ｻ菫晏ｭ假ｼ医き繝ｼ繝峨ｒ逕ｻ蜒上↓縺吶ｋ�� ---- */
  const loadImg = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = s; });
  async function cardPNG() {
    const W = 720, H = 1080, cv = document.createElement("canvas"); cv.width = W * 1.5; cv.height = H * 1.5; const c = cv.getContext("2d"), e = U.end, girl = D.girls[e.id];
    c.scale(1.5, 1.5); c.imageSmoothingQuality = "high";
    const [fx0, ft, fb] = { r: [.046, .032, .033], sr: [.0355, .03, .031], ssr: [.042, .035, .033], ur: [.038, .036, .033] }[e.tier] || [.027, .019, .02];
    try { await Promise.all([document.fonts.load(`800 60px ${Z.font.lux}`, e.title), document.fonts.load(`700 24px ${Z.font.jp}`, e.name + L.name + T("繝｢繝�ｺｦ") + T("縺薙�邨先忰縺ｫ縺ｪ繧狗｢ｺ邇� {0}%", 1) + T("蜷後＞蟷ｴ縺ｮ逕ｷ 66荳�ｺｺ荳ｭ") + E.ABIL.map(a => a[1]).join("")), document.fonts.load("700 50px Oswald", "0123456789")]); } catch { }
    const notch = e.tier === "n" || e.tier === "x";
    c.fillStyle = "#12040d"; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); if (notch) { const x0 = W * fx0, x1 = W - x0, y0 = H * ft, y1 = H * (1 - fb), d = 40; [[x0 + d, y0], [x1 - d, y0], [x1 - d, y0 + 14], [x1 - 14, y0 + d], [x1, y0 + d], [x1, y1 - d], [x1 - 14, y1 - d], [x1 - d, y1 - 14], [x1 - d, y1], [x0 + d, y1], [x0 + d, y1 - 14], [x0 + 14, y1 - d], [x0, y1 - d], [x0, y0 + d], [x0 + 14, y0 + d], [x0 + d, y0 + 14]].forEach((q, n) => n ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); } else c.roundRect ? c.roundRect(W * fx0, H * ft, W * (1 - 2 * fx0), H * (1 - ft - fb), 26) : c.rect(W * fx0, H * ft, W * (1 - 2 * fx0), H * (1 - ft - fb)); c.clip(); c.fillStyle = "#0a0309"; c.fillRect(0, 0, W, H);
    const art = await loadImg(girl ? pic(e.id) : A(`ui/${D.lose[e.id][0]}.webp`)); if (art) { const k = Math.max(W / art.width, 760 / art.height), w = art.width * k, h = art.height * k; c.drawImage(art, (W - w) / 2, 0 - Math.max(0, h - 760) * (girl ? (girl.py ?? 10) / 100 : .2), w, h); }
    const gr = c.createLinearGradient(0, 180, 0, 760); gr.addColorStop(0, "rgba(10,0,8,.1)"); gr.addColorStop(.7, "rgba(10,0,8,.85)"); gr.addColorStop(1, "#0a0309"); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = "#0a0309"; c.fillRect(0, 800, W, H - 800); c.restore();
    const lg = await loadImg(A("ui/logo.webp")); if (lg) c.drawImage(lg, 84, 84, 210, 210 * lg.height / lg.width);
    const txt = (s, x, y, f, col = "#fff", al = "left") => { c.font = f; c.fillStyle = col; c.textAlign = al; c.shadowColor = "#000"; c.shadowBlur = 10; c.fillText(s, x, y); c.shadowBlur = 0; }, JP = Z.font.jp, DG = Z.font.lux;
    txt(L.name + "縲" + T("{0}蝗樒岼縺ｮ莠ｺ逕�", U.life), 104, 612, `700 26px ${JP}`); txt(e.title, 104, 685, `800 ${Math.min(64, 500 / Math.max(7, Z.vlen(e.title))).toFixed(0)}px ${DG}`, "#ffd24a"); txt(e.name, 104, 728, `700 30px ${JP}`); txt(T("縺薙�邨先忰縺ｫ縺ｪ繧狗｢ｺ邇� {0}%", e.share), 104, 764, `700 26px ${JP}`, "#ff9bd0");
    txt(T("繝｢繝�ｺｦ"), 104, 814, `700 22px ${JP}`); txt(String(E.total(L)), 104, 868, `700 58px Oswald`, "#ffd24a"); txt(T("蜷後＞蟷ｴ縺ｮ逕ｷ 66荳�ｺｺ荳ｭ"), 356, 814, `700 22px ${JP}`); txt(T("{0}菴�", fmt(E.rank(L))), 356, 868, `700 52px Oswald`, "#ffd24a");
    E.ABIL.forEach(([, n], i) => { const x = i % 2 ? 368 : 104, y = 906 + (i >> 1) * 32, [, g, col] = E.gradeOf(L.vals[i]); txt(n, x, y, `700 24px ${JP}`); txt(g, x + 130, y, `700 30px Oswald`, col); txt(String(valText(i)), x + 165, y, `600 22px Oswald`, "#ddd"); });
    txt(T("謚ｱ縺�◆ {0}莠ｺ縲縲遞ｼ縺� {1}", fmt(bodyN(e)), man(L.earn)), 360, 1010, `700 25px ${JP}`, "#ffe9c0", "center");
    const fr = await loadImg(A(`ui/${TIERIMG[e.tier]}.webp`)); if (fr) c.drawImage(fr, 0, 0, W, H);
    return new Promise(r => cv.toBlob(r, "image/png"));
  }
  const shareText = () => T("{0}縺ｮ莠ｺ逕滂ｼ�{1}蝗樒岼�噂n縲鶏2}縲砿3}¥n繝｢繝�ｺｦ{4}繝ｻ蜷後＞蟷ｴ66荳�ｺｺ荳ｭ{5}菴構n謚ｱ縺�◆螂ｳ{6}莠ｺ繝ｻ遞ｼ縺�□縺企≡{7}¥n縺薙�邨先忰縺ｫ縺ｪ繧狗｢ｺ邇� {8}%¥n#逕ｷ縺ｮ莠ｺ逕溘せ繝ｭ繝�ヨ", L.name, U.life, U.end.title, U.end.name, E.total(L), fmt(E.rank(L)), fmt(bodyN(U.end)), man(L.earn), U.end.share);
  $("shareBtn").onclick = async () => {
    Sound.tap(); U.png = U.png || await cardPNG(); const url = new URL("r/" + U.end.id + "/", location.href.split(/[?#]/)[0]).href;
    if (U.png && navigator.canShare && matchMedia("(pointer:coarse)").matches) { const f = new File([U.png], "otoko.png", { type: "image/png" }); if (navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: shareText() + "¥n" + url }); } catch { } return; } }
    open("https://x.com/intent/post?text=" + encodeURIComponent(shareText()) + "&url=" + encodeURIComponent(url), "_blank", "noopener");
  };
  $("saveBtn").onclick = async () => { Sound.tap(); U.png = U.png || await cardPNG(); const a = document.createElement("a"); a.href = URL.createObjectURL(U.png); a.download = "otoko-slot.png"; a.click(); toast(T("逕ｻ蜒上ｒ菫晏ｭ倥＠縺ｾ縺励◆")); };
  $("againBtn").onclick = () => { Sound.press(); start(); };

  /* ---- 隕玖ｿ斐＠ ---- */
  function album() {
    const seen = new Set(store.get("seen", [])); $("alGrid").innerHTML = Object.entries(D.girls).map(([id, g]) => `<button data-id="${id}" ${seen.has(id) ? "" : "disabled"} style="${seen.has(id) ? `background-image:url(${pic(id)})` : ""}">${seen.has(id) ? esc(g.name) : "�滂ｼ滂ｼ�"}</button>`).join(""); show("scrAlbum");
  }
  $("alGrid").onclick = async e => { const b = e.target.closest("button[data-id]"); if (!b || b.disabled) return; const id = b.dataset.id, en = E.ENDS.find(x => x.id === id); Sound.init(); await hScene({ id, lose: 0 }, D.girls[id]); album(); };
  const back = () => { const t = U.end ? "scrRes" : "scrTitle"; show(t); };
  $("albumBtn").onclick = $("albumBtn2").onclick = () => { Sound.init(); album(); }; $("albumClose").onclick = back;

  /* ---- 騾｣謇薙＠縺ｦ繧ら判髱｢縺梧僑螟ｧ縺励↑縺�ｈ縺�↓縺吶ｋ��iPhone 縺ｮ Safari 縺ｯ user-scalable=no 繧堤┌隕悶☆繧具ｼ� ---- */
  ["gesturestart", "gesturechange", "gestureend", "dblclick"].forEach(k => document.addEventListener(k, e => e.preventDefault(), { passive: false }));
  document.addEventListener("touchmove", e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  if (/iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) {
    let lt = 0, sx = 0, sy = 0, one = false;
    document.addEventListener("touchstart", e => { one = e.touches.length === 1; sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true, capture: true });
    document.addEventListener("touchend", e => {   // 0.4遘剃ｻ･蜀��2蝗樒岼縺ｮ繧ｿ繝���壽僑螟ｧ縺�縺第ｭ｢繧√※縲∵款縺励◆莠九↓縺ｯ縺吶ｋ
      const t = e.changedTouches[0], now = Date.now(), quick = now - lt < 400, still = one && Math.hypot(t.clientX - sx, t.clientY - sy) < 12; lt = now;
      if (!quick || !still || !e.cancelable || e.target.closest("input,textarea,select,a")) return; e.preventDefault(); const el = document.elementFromPoint(t.clientX, t.clientY) || e.target; if (!el.closest("button:disabled")) el.click();
    }, { passive: false });
  }

  /* ---- 髻ｳ繝ｻ蜃ｺ蜈ｸ繝ｻ蟋九∪繧� ---- */
  function sndLabel() { document.querySelectorAll("[data-snd]").forEach(b => b.textContent = T(Sound.muted ? "髻ｳ 蛻�" : "髻ｳ 蜈･")); }
  document.querySelectorAll("[data-snd]").forEach(b => b.onclick = e => { e.stopPropagation(); Sound.toggle(); sndLabel(); $("hv").muted = Sound.muted; });
  const W = E.ENDS; $("sheetBody").innerHTML = T(`<p>1莠ｺ縺ｮ莠ｺ逕溘�邨先忰縺後√←縺ｮ蜑ｲ蜷医〒蜃ｺ繧九°縺ｧ縺吶り�蜉帙′鬮倥＞莠ｺ縺ｻ縺ｩ荳翫�邨先忰縺悟�繧�☆縺上∝�蜩｡繧貞粋繧上○繧九→縺薙�蜑ｲ蜷医↓縺ｪ繧九ｈ縺�↓菴懊▲縺ｦ縺ゅｊ縺ｾ縺吶�</p>`) + `<table>${W.map(e => `<tr><td>${e.name}</td><td>${e.share}%</td></tr>`).join("")}</table>` + T(`<p>迢ｬ霄ｫ52%繝ｻ遶･雋�17%縺ｯ邨ｱ險医°繧芽ｨ育ｮ励＠縺ｾ縺励◆��30縲�34豁ｳ逕ｷ諤ｧ縺ｮ譛ｪ蟀夂紫51.8%縲∵悴蟀夂塙諤ｧ縺ｮ邏�3莠ｺ縺ｫ1莠ｺ縺檎ｫ･雋橸ｼ峨ら嶌謇九�閨ｷ讌ｭ縺ｪ縺ｩ縺ｯ莉ｮ縺ｮ謨ｰ蟄励〒縺吶るｮ謐輔�迴ｾ螳滂ｼ育ｴ�0.04%�峨ｈ繧翫ｏ縺悶→螟壹￥縺励※縺ゅｊ縺ｾ縺吶�</p><p>蜃ｺ蜈ｸ��<a href="https://www.ipss.go.jp/syoushika/tohkei/Data/Popular2025/T12-36.files/sheet001.htm">蝗ｽ遶狗､ｾ莨壻ｿ晞囿繝ｻ莠ｺ蜿｣蝠城｡檎�皮ｩｶ謇</a>縲�<a href="https://gendai.media/articles/-/99978">迴ｾ莉｣繝薙ず繝阪せ</a>縲�<a href="https://www.gender.go.jp/public/kyodosankaku/2026/202606/202606_05.html">蜀�魅蠎懃塙螂ｳ蜈ｱ蜷悟盾逕ｻ螻</a></p><p>蠖薙◆繧翫�蜃ｺ繧�☆縺包ｼ医�繧ｹ1縺､�会ｼ�+0 10%�冗區 42%�城搨 28%�冗ｷ� 13%�剰ｵ､ 5%�城≡ 1.7%�剰匯 0.3%</p><p>逋ｻ蝣ｴ莠ｺ迚ｩ縺ｯ縺吶∋縺ｦ20豁ｳ莉･荳翫�譫ｶ遨ｺ縺ｮ莠ｺ迚ｩ縺ｧ縺吶ょｭｦ逕溘�蟷ｴ縺ｫ縺ｯ諱区�繧�ｧ逧�↑蝣ｴ髱｢縺ｯ蜃ｺ縺ｾ縺帙ｓ縲�</p><p>謚ｱ縺�◆莠ｺ謨ｰ繝ｻ遞ｼ縺�□縺企≡繝ｻ騾比ｸｭ縺ｮ螟ｧ莨壹�蠖ｼ螂ｳ縺ｮ繝ｩ繝ｳ繧ｯ縺ｯ縲√ご繝ｼ繝�逕ｨ縺ｫ菴懊▲縺滓焚蟄励〒縺吶よ干縺�◆莠ｺ謨ｰ縺ｯ20豁ｳ縺九ｉ縺ｮ蛻�〒縺吶�26豁ｳ縺ｧ蠖ｼ螂ｳ縺後＞繧倶ｺｺ縺後梧ｷｻ縺�≠縺偵ｋ縲阪ｒ驕ｸ縺ｶ縺ｨ縲∫ｴ�濠蛻�′縺昴�蟄舌→邨舌�繧後∪縺吶�</p>`);
  document.querySelectorAll("[data-sheet]").forEach(b => b.onclick = () => { $("sheet").hidden = false; }); $("sheetClose").onclick = () => $("sheet").hidden = true;
  $("spinBtn").onclick = spinYear; cab.onclick = () => { if (U.busy) U.skip = true; };
  addEventListener("keydown", e => { if (e.code === "Space" && $("scrSlot").classList.contains("on")) { e.preventDefault(); spinYear(); } });
  $("ttForm").onsubmit = e => { e.preventDefault(); Sound.init(); Sound.press(); U.name = $("ttName").value.trim().slice(0, Z.nameMax); store.set("name", U.name); start(); };
  // 蛻･縺ｮ逕ｻ髱｢縺九ｉ謌ｻ縺｣縺溘ｉ縲∵ｭ｢縺ｾ縺｣縺ｦ縺�ｋ蜍慕判繧貞虚縺九☆
  const vAwake = () => { const v = $("hv"); if (!document.hidden && $("scrH").classList.contains("on") && v.getAttribute("src") && v.paused) v.play().catch(() => { }); };
  document.addEventListener("visibilitychange", vAwake); addEventListener("pageshow", vAwake);
  $("ttName").value = store.get("name", ""); $("ttLife").textContent = T("{0}蝗樒岼縺ｮ莠ｺ逕�", store.get("life", 0) + 1); sndLabel(); setBg("title_bg");
  $("gateYes").onclick = () => { store.set("adult", 1); show("scrTitle"); }; show(store.get("adult", 0) ? "scrTitle" : "scrGate");
  if (DEMO.toString() || window.__DEMO) window.__demo = { force: k => { U.force = k; }, U, get L() { return L; }, png: cardPNG, end: id => { const e = E.ENDS.find(x => x.id === id), o = E.ending; E.ending = () => e; L.year = E.N - 1; U.force = null; return e.name; }, unlock: () => { L.year = 4; unlock(); }, jump: y => { while (L.year < y) { if (L.year === E.SCHOOL && !L.vals[E.CH]) E.unlockChin(L); const f = E.forkAt(L); if (f) E.choose(L, f, "a"); const o = E.roll(L); E.apply(L, o); E.endYear(L, o); } L.cupNow = null; if (L.year >= E.SCHOOL && !L.vals[E.CH]) E.unlockChin(L); L.rush = 0; buildIfNeeded(); paintHud(); $("totalNum").textContent = E.total(L); paintRank(); show("scrSlot"); } };
})();