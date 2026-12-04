// 男の人生スロット：計算だけ（画面を持たない）。乱数は L.rng()。割合合わせの結果は tables.js（tools/calibrate.js が書く）
(function (G) {
  const ABIL = [["face", "顔"], ["height", "身長"], ["money", "お金"], ["talk", "トーク"], ["muscle", "筋肉"], ["chin", "チンコ"]];
  const CH = 5;                                   // チンコの番号（20歳で鍵が外れる）
  const YEARS = ["小学校 低学年", "小学校 高学年", "中学生", "高校生", ...Array.from({ length: 11 }, (_, i) => (20 + i) + "歳")];
  const SCHOOL = 4, N = YEARS.length;             // 学生4回＋20〜30歳の11回
  const GRADES = [[90, "S", "#ff5ec8"], [80, "A", "#d94ae0"], [70, "B", "#ff4d3d"], [60, "C", "#ff9320"], [50, "D", "#e8c21a"], [40, "E", "#46c455"], [20, "F", "#4aaef0"], [0, "G", "#9aa0b5"]];
  const BASE = [10, 42, 28, 13, 5, 1.7, 0.3], LO = [0, 1, 3, 5, 7, 10, 15], HI = [0, 2, 4, 6, 9, 13, 20];
  const TAL_P = [.25, .30, .25, .13, .05, .02], TAL_M = [.80, .91, 1, 1.10, 1.22, 1.36];
  const STAGE = i => i < SCHOOL ? 1.12 : .90;
  const RUSH_P = .10, RUSH_KEEP = .60, RUSH_MAX = 4, FREEZE_P = .001;
  const COHORT = 660000;

  // 結末。f は能力との関係（標準化した値に掛ける重み）。o=全体の強さへの重み。share は%
  const ENDS = [
    { id: "actress",  name: "女優と結婚",           title: "国民の旦那",         share: .3,  group: "wife",   tier: "ur",  o: 1.1, f: { face: .6, talk: .5, money: .4, height: .3 } },
    { id: "gravure",  name: "グラドルと結婚",       title: "日本一うらやましい男", share: .5, group: "wife",   tier: "ssr", o: .8,  f: { muscle: .7, face: .5, chin: .4 } },
    { id: "av",       name: "AV女優と結婚",         title: "毎晩が本番",         share: .5,  group: "wife",   tier: "ssr", o: .6,  f: { chin: 1.4, muscle: .5 } },
    { id: "ana",      name: "女子アナと結婚",       title: "朝の顔を独占",       share: .5,  group: "wife",   tier: "ssr", o: .8,  f: { talk: 1.1, money: .5 } },
    { id: "idol",     name: "元トップアイドルと結婚", title: "推しを嫁にした男",   share: .7,  group: "wife",   tier: "ssr", o: .8,  f: { money: .8, face: .6 } },
    { id: "streamer", name: "人気配信者と結婚",     title: "炎上しても愛してる",  share: 1.0, group: "wife",   tier: "ssr", o: .5,  f: { talk: .8, money: .4 } },
    { id: "ojou",     name: "社長令嬢と結婚",       title: "逆玉の輿",           share: 1.0, group: "wife",   tier: "ssr", o: .6,  f: { talk: .6, height: .6, face: .5 } },
    { id: "ca",       name: "CAと結婚",             title: "ファーストクラスの夫", share: 1.5, group: "wife",   tier: "sr",  o: .6,  f: { height: .8, money: .6 } },
    { id: "hoiku",    name: "保育士と結婚",         title: "毎日よしよし",       share: 4,   group: "wife",   tier: "r",   o: .25, f: { talk: .4 } },
    { id: "nurse",    name: "看護師と結婚",         title: "24時間看病つき",     share: 5,   group: "wife",   tier: "r",   o: .25, f: { muscle: .5 } },
    { id: "mate",     name: "元同級生と結婚",         title: "同窓会の勝ち組",     share: 7,   group: "wife",   tier: "r",   o: .25, f: { height: .4 }, gf: 1 },
    { id: "app",      name: "アプリの子と結婚",     title: "右スワイプの奇跡",   share: 12,  group: "wife",   tier: "r",   o: .25, f: { face: .4, height: .2 } },
    { id: "office",   name: "会社の同僚と結婚",     title: "社内恋愛成就",       share: 14,  group: "wife",   tier: "r",   o: .2,  f: { money: .3, talk: .2 }, gf: 1 },
    { id: "gf",       name: "彼女あり（結婚まだ）", title: "プロポーズ待ち",     share: 10,  group: "single", tier: "r",   o: .05, f: { money: -.5, talk: .3 }, gf: 2 },
    { id: "sefle",    name: "セフレだけ",           title: "夜だけの男",         share: 5,   group: "single", tier: "r",   o: .15, f: { chin: 1.0, face: .4, money: -.4 } },
    { id: "affair",   name: "不倫がバレて慰謝料",   title: "300万円の夜",        share: 1.5, group: "single", tier: "n",   o: .1,  f: { chin: .6, talk: .5, money: .2 } },
    { id: "tsutsu",   name: "美人局にあう",         title: "高すぎた一夜",       share: .5,  group: "single", tier: "n",   o: -.2, f: { money: .6, talk: -.5 } },
    { id: "soap",     name: "風俗通い",             title: "名誉会員",           share: 8,   group: "single", tier: "n",   o: -.3, f: { money: .5, talk: -.5, face: -.3 } },
    { id: "himo",     name: "ヒモ",                 title: "飼われた男",         share: 1.5, group: "single", tier: "n",   o: 0,   f: { money: -1.2, face: .8, chin: .4 } },
    { id: "oshi",     name: "推し活に全財産",       title: "石油王（元）",       share: 2.5, group: "single", tier: "n",   o: -.4, f: { money: .4, talk: -.4 } },
    { id: "tired",    name: "アプリ疲れで彼女なし", title: "既読スルー名人",     share: 5,   group: "single", tier: "n",   o: -.4, f: { face: -.4, height: -.3 } },
    { id: "virgin",   name: "童貞",                 title: "魔法使い",           share: 17,  group: "single", tier: "n",   o: -.9, f: { face: -.6, talk: -.7 } },
    { id: "chikan",   name: "痴漢で逮捕",           title: "電車の敵",           share: .4,  group: "jail",   tier: "x",   o: -.3, f: { talk: -.4 } },
    { id: "tosatsu",  name: "盗撮で逮捕",           title: "画面の向こうの敵",   share: .4,  group: "jail",   tier: "x",   o: -.3, f: { face: -.4 } },
    { id: "enko",     name: "援助交際で逮捕",       title: "人生終了",           share: .2,  group: "jail",   tier: "x",   o: -.2, f: { money: .4, talk: -.3 } },
  ];
  // 分かれ道。at=その回を回す前。mul=能力の伸び, add=その場の増減
  const FORKS = [
    { at: 4, age: "18歳", q: "進路、どうする？", a: { key: "univ", name: "大学", note: "顔とトークが伸びやすい", mul: { face: 1.2, talk: 1.3 }, add: { money: -4 } }, b: { key: "work", name: "就職", note: "お金が伸びやすい", mul: { money: 1.5, muscle: 1.1 } } },
    { at: 6, age: "22歳", q: "合コンに誘われた", a: { key: "gokon", name: "行く", note: "モテ期が来やすい", add: { money: -6, talk: 5 }, rush: .25 }, b: { key: "stay", name: "家で貯金", note: "お金 +8", add: { money: 8 } } },
    { at: 8, age: "24歳", q: "全財産、どこに使う？", a: { key: "seikei", name: "美容整形", note: "顔 +14　お金 -12", add: { face: 14, money: -12 } }, b: { key: "kintore", name: "筋トレ", note: "筋肉 +14　お金 -6", add: { muscle: 14, money: -6 } } },
    { at: 10, age: "26歳", q: "彼女がいる。でも…", a: { key: "keep", name: "添い遂げる", note: "この子と結ばれやすい" }, b: { key: "bye", name: "別れる", note: "もっと上をねらう" }, needGf: true },
  ];
  // 26歳の時の彼女。ランクは「結末の出にくさ」で決める。w=出やすさ
  const GFS = [["streamer", "S", .4], ["ojou", "S", .4], ["ca", "A", 2.6], ["nurse", "B", 6], ["hoiku", "B", 6], ["mate", "C", 17], ["app", "D", 18], ["gf", "D", 14], ["office", "E", 22]], GRANK = ["S", "A", "B", "C", "D", "E"], KEEP_P = .42;
  // 途中経過の大会。at=その回を回したあと。勝ち上がり6段
  const ROUND = ["1回戦", "2回戦", "3回戦", "準々決勝", "準決勝", "決勝"];
  const CUPS = G.CUPS;

  function createRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const rnd = (L, a, b) => a + Math.floor(L.rng() * (b - a + 1));
  const pickW = (L, w) => { let s = 0; for (const x of w) s += x; let u = L.rng() * s; for (let i = 0; i < w.length; i++) { u -= w[i]; if (u < 0) return i; } return w.length - 1; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const gradeOf = v => GRADES.find(g => v >= g[0]);
  const cm = v => Math.round(155 + v * .36);      // 身長の見せ方（20歳以降）
  const yen = v => v < 10 ? 80 + v * 12 : Math.round((200 + Math.pow(v / 100, 2.2) * 2800) / 10) * 10;   // 年収(万円)
  const chinCm = v => (8 + v * .14).toFixed(1);   // チンコの見せ方

  const gauss = L => Math.sqrt(-2 * Math.log(1 - L.rng())) * Math.cos(2 * Math.PI * L.rng()), sigm = x => 1 / (1 + Math.exp(-x));
  function poisson(L, m) { if (m > 25) return Math.max(0, Math.round(m + Math.sqrt(m) * gauss(L))); const e = Math.exp(-m); let k = 0, p = 1; do { k++; p *= L.rng(); } while (p > e); return k - 1; }
  // モテる力（0〜100）。20歳からの1年で抱く人数と、稼ぐお金（万円）
  const charm = L => (L.vals[0] * 1.0 + L.vals[3] * 1.2 + L.vals[1] * .4 + L.vals[4] * .4 + L.vals[5] * .4 + L.vals[2] * .4) / 3.8;
  function yearBodies(L) { const m = charm(L) + (14 - L.year) * 2; return Math.min(60, poisson(L, .40 * Math.exp((m - 47) / 8) * L.luck * (L.rush ? 2.2 : 1) * (L.bodies ? 1 : .06))); }
  function yearEarn(L) { const st = L.forks["18歳"] === "univ" && L.year < 6; return Math.round(yen(L.vals[2]) * (st ? .3 : 1) * (.9 + L.rng() * .2) / 10) * 10; }
  // 伸びている能力の大会ほど出やすい（avoid＝最近出たものは出にくい）。only＝確認用
  function pickCup(L, g) {
    const z = L.vals.map((v, i) => (v - g.m[i]) / g.s[i]), n = g.at < SCHOOL ? 5 : 6, av = z.slice(0, n).reduce((a, b) => a + b, 0) / n, avoid = L.avoid || [];
    const c = L.onlyCup && g.list.find(c => c.id === L.onlyCup) || g.list[pickW(L, g.list.map(c => Math.exp(1.5 * (c.k.reduce((a, i) => a + z[i], 0) / c.k.length - av)) * (avoid.includes(c.id) ? .12 : 1)))];
    return { c, t: c.k.reduce((a, i) => a + z[i], 0) / c.k.length * (c.k.length > 1 ? 1.2 : 1) };
  }
  function runCup(L, g) {
    const { c, t } = pickCup(L, g), sex = c.pay === "girl" || c.pay === "girls", pen = !sex ? 0 : L.bodies ? .2 : g.at > 9 ? -2.9 : -.1;
    const th = t * .95 + pen + gauss(L) * .5, out = []; let i = 0;
    for (; i < 6; i++) { const w = L.rng() < sigm(th - g.o0 - g.step * i); out.push(w); if (!w) break; }
    const win = i === 6, add = c.pay === "girl" ? (win ? 1 : 0) : c.pay === "girls" ? i : 0, money = c.pay === "money" ? i * c.yen : 0; L.bodies += add; L.earn += money;
    return L.cups[g.at] = { ...c, age: g.age, jh: g.at < SCHOOL, out, wins: i, win, label: win ? c.win : c.lose[i], add, money };
  }
  // 最後の人数：結末の相手も入れる
  function finalBodies(L, e) { const n = { virgin: 0, tired: 0, oshi: 0, chikan: 0, tosatsu: 0, enko: 0, soap: 24, sefle: 2, himo: 1 }[e.id]; return L.bodies + (n == null ? 1 : n); }

  function newLife(o = {}) {
    const L = { rng: o.rng || createRng((Date.now() ^ Math.floor(Math.random() * 4294967296)) >>> 0) };
    L.good = rnd(L, 0, 5); L.bad = (L.good + rnd(L, 1, 5)) % 6;
    L.vals = ABIL.map((_, i) => i === CH ? 0 : rnd(L, 3, 8));
    L.talent = pickW(L, TAL_P); L.year = 0; L.rush = 0; L.rushBoost = 0; L.mul = {}; L.forks = {}; L.lamps = []; L.rushYears = [];
    L.freezeYear = L.rng() < FREEZE_P ? rnd(L, SCHOOL, N - 1) : -1;
    L.counts = { gold: 0, rainbow: 0, rush: 0, revive: 0, freeze: 0, bloom: 0 }; L.gf = null; L.gfId = null; L.peakRush = 0; L.bodies = 0; L.earn = 0; L.logs = []; L.cups = {}; L.cupNow = null; L.luck = Math.exp(gauss(L) * .55);
    return L;
  }
  const open = L => L.year >= SCHOOL ? 6 : 5;
  const total = L => Math.round(L.vals.reduce((a, b) => a + b, 0));

  function unlockChin(L) { L.vals[CH] = rnd(L, 8, 30); return L.vals[CH]; }

  function roll(L, force) {
    const y = L.year, adult = y >= SCHOOL, freeze = adult && (force === "freeze" || y === L.freezeYear); let rush = null;
    if (freeze || L.freezeHit) { L.rush = 0; L.rushBoost = 0; }
    else if (adult) {
      if (L.rush > 0) { if (L.rush < RUSH_MAX && L.rng() < RUSH_KEEP) { L.rush++; rush = "keep"; } else { L.rush = 0; rush = "end"; } }
      if (!L.rush && rush !== "end" && (force === "rush" || L.rng() < RUSH_P + L.rushBoost)) { L.rush = 1; rush = "in"; }
      L.rushBoost = 0; L.peakRush = Math.max(L.peakRush, L.rush);
    }
    const n = open(L), m = TAL_M[L.talent] * STAGE(y) * (L.rush ? 1.6 : 1);
    let tiers = Array.from({ length: n }, (_, i) => {
      const v = L.vals[i], k = ABIL[i][0], mm = m * (i === L.good ? 1.25 : i === L.bad ? .8 : 1) * (L.mul[k] || 1) * (v >= 85 ? .6 : v >= 70 ? .8 : 1);
      return pickW(L, BASE.map((w, j) => w * Math.pow(mm, j)));
    });
    if (typeof force === "number") { const j = rnd(L, 0, n - 1); tiers = tiers.map((t, i) => i === j ? force : Math.min(t, Math.max(1, force - 1))); }
    if (force === "bloom") tiers = tiers.map(t => Math.max(t, 4));
    if (freeze) tiers = tiers.map(() => 6);
    let revive = -1;
    if (force === "revive") { revive = rnd(L, 0, n - 1); tiers[revive] = 6; } else if (!freeze && L.rng() < .33) revive = tiers.indexOf(6);
    const gains = tiers.map((t, i) => clamp(freeze ? 15 : rnd(L, LO[t], HI[t]), 0, 100 - L.vals[i]));
    const shown = tiers.map((t, i) => i === revive ? 0 : t), best = Math.max(...tiers), bestShown = Math.max(...shown);
    const r = L.rng(); let yokoku = 0;
    if (bestShown === 6) yokoku = 6; else if (bestShown === 5) yokoku = r < .75 ? 5 : r < .88 ? 4 : 0; else if (bestShown === 4) yokoku = r < .5 ? 4 : r < .7 ? 3 : 0; else if (bestShown === 3) yokoku = r < .3 ? 3 : r < .45 ? 2 : 0; else yokoku = r < .04 ? 4 : r < .12 ? 2 : 0;
    const cut = yokoku === 6 || (yokoku === 5 && L.rng() < .65) || (yokoku === 4 && L.rng() < .35);
    return { tiers, gains, shown, revive, rush, freeze, best, yokoku, cut, n };
  }
  function apply(L, o) { for (let i = 0; i < o.n; i++) L.vals[i] = clamp(L.vals[i] + o.gains[i], 0, 100); }
  function endYear(L, o) {
    const y = L.year, c = L.counts; L.lamps[y] = o.best; L.rushYears[y] = L.rush > 0;
    for (const t of o.tiers) { if (t === 5) c.gold++; if (t === 6) c.rainbow++; }
    if (o.rush === "in") c.rush++; if (o.revive >= 0) c.revive++; if (o.freeze) { c.freeze++; L.freezeHit = true; } if (!o.freeze && o.tiers.every(t => t >= 4)) c.bloom++;
    if (y >= SCHOOL) { const b = yearBodies(L), m = yearEarn(L); L.bodies += b; L.earn += m; L.logs[y] = [b, m]; }
    L.year++;
    const cp = CUPS.find(c => c.at === L.year); L.cupNow = cp ? runCup(L, cp) : null;
  }
  function pickGf(L, z) { const k = (z - GFMID) / 13; return GFS[pickW(L, GFS.map(([, r, w]) => w * Math.exp(k * (4 - GRANK.indexOf(r)) * .55)))]; }
  // 分かれ道が来るか。26歳は「彼女がいる人」だけ（彼女がいるかはここで決まる）
  function forkAt(L) {
    const f = FORKS.find(f => f.at === L.year && !(f.age in L.forks)); if (!f || (f.needGf && L.freezeHit)) return null;
    if (f.needGf) { const z = (L.vals[0] + L.vals[3] * 1.2 + L.vals[1] * .5 + L.vals[2] * .3) / 3; L.gf = L.rng() < 1 / (1 + Math.exp(-(z - GFMID) / 5)); if (L.forceGf) L.gf = true; if (!L.gf) { L.forks[f.age] = null; return null; } const g = pickGf(L, z); L.gfId = g[0]; L.gfRank = g[1]; L.bodies = Math.max(1, L.bodies); }
    return f;
  }
  const GFMID = 38;
  function choose(L, f, side) {
    const c = f[side]; L.forks[f.age] = c.key;
    for (const k in c.mul || {}) L.mul[k] = (L.mul[k] || 1) * c.mul[k];
    ABIL.forEach(([k], i) => { if (c.add && c.add[k]) L.vals[i] = clamp(L.vals[i] + c.add[k], 0, 100); });
    if (c.rush) L.rushBoost = c.rush;
  }

  /* ---- 結末 ---- */
  function feats(L, T) { const z = L.vals.map((v, i) => (v - T.mean[i]) / T.sd[i]); let s = 0; for (const x of z) s += x; return { z, o: (s / 6) / T.osd }; }
  function logits(L, T) {
    const { z, o } = feats(L, T), idx = { face: 0, height: 1, money: 2, talk: 3, muscle: 4, chin: 5 };
    return ENDS.map((e, k) => {
      if (e.id === "virgin" && (L.gf || L.bodies > 0)) return -Infinity;        // 抱いたことのある人は童貞にならない
      let x = e.o * o * 1.2 + (T.b ? T.b[k] : Math.log(e.share)); for (const n in e.f) x += e.f[n] * z[idx[n]] * .8;
      if (L.forks["26歳"] === "keep") x += e.id === "gf" && L.gfId !== "gf" ? -1.5 : e.group === "wife" ? -.5 : 0;
      if (L.forks["26歳"] === "bye") x += e.id === L.gfId ? -4 : (e.tier === "ssr" || e.tier === "ur" || e.tier === "sr") ? .8 : 0;
      return x;
    });
  }
  function probs(L, T) { const g = logits(L, T), m = Math.max(...g); let s = 0; const p = g.map(x => { const v = Math.exp(x - m); s += v; return v; }), k = L.forks["26歳"] === "keep" ? KEEP_P : 0; return p.map((v, i) => v / s * (1 - k) + (k && ENDS[i].id === L.gfId ? k : 0)); }
  function ending(L, T = G.TABLES) {
    if (L.freezeHit) return ENDS[0];
    return ENDS[pickW(L, probs(L, T))];
  }
  // 同い年66万人の中の順位（モテ度＝能力の合計）
  function rank(L, T = G.TABLES) {                                                // その年の終わりの全員と比べる（q=年ごとの合計の分位点）
    const q = T.q[clamp(L.year, 1, N) - 1], P = T.qp, t = L.vals.reduce((a, b) => a + b, 0) + L.good / 10; let i = 0; while (i < q.length && q[i] <= t) i++;
    let p; if (i === 0) p = 0; else if (i >= q.length) p = 1; else { const a = q[i - 1], b = q[i]; p = P[i - 1] + (P[i] - P[i - 1]) * (b > a ? (t - a) / (b - a) : 1); }
    return clamp(Math.round((1 - p) * COHORT) + 1, 1, COHORT);
  }

  G.Engine = { ABIL, CH, YEARS, SCHOOL, N, GRADES, ENDS, FORKS, CUPS, ROUND, GRANK, finalBodies, charm, COHORT, FREEZE_P, createRng, newLife, open, total, unlockChin, roll, apply, endYear, forkAt, choose, probs, ending, rank, gradeOf, cm, yen, chinCm };
})(typeof window !== "undefined" ? window : globalThis);