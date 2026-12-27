// Cinématique de rencontre (pV_rencontre.js) : partie qui débloque, geste, choix du familier, passer, animations réduites, petits écrans.
// Usage : node tests/rencontre.test.js <adresse de la page, servie en http avec le dossier veilleurs>
const { chromium, URL: APP } = require("./lib");
(async () => {
  const url = process.argv[2] || APP, b = await chromium.launch({}), bad = [], errs = []; let n = 0;
  const ok = (nom, v, i) => { n++; if (!v) bad.push(nom + (i !== undefined ? " : " + JSON.stringify(i) : "")); };
  const page = async o => { const p = await (await b.newContext({ viewport: { width: 360, height: 740 }, serviceWorkers: "block", ...o })).newPage(); p.on("pageerror", e => errs.push(e.message)); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); await p.goto(url); await p.waitForTimeout(300); return p; };
  const fin = (p, sp) => p.evaluate(sp => { // vraie fin de partie, un familier à annoncer
    try { stopTimer(); } catch (e) {} ui.evo = null; ui.evoQueue = []; if (game) game = null;
    store.profile = { name: "Alex", group: "Les Amis", code: "ABCD12", created: addDays(today(), -40), debloc: 1, pet: { species: "loutre", stage: "2", shiny: "normal", bg: "type" }, petBook: { loutre: { games: 14, days: [], lu: [0, 1] } }, petBookV: 1, tuto: { done: true }, kept: ["stage:2@loutre"] };
    store.stats.fmts = { quiz: 14 }; store.profile.seen = [...new Set(["stage:2@loutre", ...Object.keys(SPECIES).map(k => "species:" + k), ...unlockedIds(progress())])].filter(x => x !== "species:" + sp); store.profile.attente = ["species:" + sp];
    startGame(true, "lamise"); chooseDiff(0); game.phase = "end"; game.roundPts = [50, 50, 50]; finishTry(); renderGame(); }, sp);
  const auto = p => p.waitForFunction(() => ui.evo && ui.evo.kind === "species", null, { timeout: 8000 }); // la scène part toute seule après le score
  const ouvre = async (p, sp) => { // un familier du départ n'est jamais annoncé après un score : on ouvre sa scène directement
    if (await p.evaluate(sp => !!SPECIES[sp].need, sp)) { await fin(p, sp); await auto(p); }
    else await p.evaluate(sp => { if (game) game = null; ui.evoQueue = []; ui.evo = evoState(defaultPet(sp), 1, 1, "species"); render(); }, sp); };
  const pret = p => p.waitForFunction(() => ui.evo && ui.evo.ready, null, { timeout: 8000 });
  await Promise.all([
    (async () => { // vrai temps, geste, « jouer avec »
      const p = await page(); await fin(p, "panda"); ok("le score d'abord", !(await p.$(".cine"))); await auto(p); await pret(p); ok("rencontre ouverte", await p.$(".renc"));
      const t0 = Date.now(); await p.waitForFunction(() => ui.evo.t > 12.2, null, { timeout: 25000 }); await p.mouse.click(100, 420);
      ok("le geste se pose là où on touche", JSON.stringify(await p.evaluate(() => ui.evo.main)) === "[100,420]"); await p.waitForSelector(".cend:not([hidden])", { timeout: 9000 }); ok("durée avec le geste : 12 à 18 s", Date.now() - t0 > 12000 && Date.now() - t0 < 18000, Date.now() - t0);
      ok("rien ne change sans choix", (await p.evaluate(() => store.profile.pet.species)) === "loutre"); ok("deux choix", /Garder .*Jouer avec Pandoux/s.test(await p.textContent(".cbtn")), await p.textContent(".cbtn"));
      await p.click('[data-act="rencjouer"]'); const r = await p.evaluate(() => ({ s: store.profile.pet.species, st: store.profile.pet.stage, l: store.profile.petBook.loutre, e: !ui.evo, g: !!game })); ok("jouer avec Pandoux : loutre gardée au stade 2", r.s === "panda" && r.st === "1" && r.l.stage === "2" && r.l.games === 15 && r.e && r.g, r);
      ok("pas de nouvelle annonce", await p.evaluate(() => !rencFile().length));
    })(),
    (async () => { // sans geste, il vient tout seul ; garder ; étapes ; réaffichage
      const p = await page(); await fin(p, "tigre"); await auto(p); await pret(p); await p.evaluate(() => { ui.evo.t = 14.5; }); await p.waitForSelector(".cend:not([hidden])", { timeout: 8000 }); ok("sans geste, il vient quand même", !(await p.evaluate(() => ui.evo.main)));
      ok("ancien seuil : pas de chiffre faux", (await p.evaluate(() => rencExploit({ species: "faon" })[1])) === "Tu as fait tout ce chemin."); await p.click('.cbtn [data-act="evoclose"]'); ok("garder son familier", await p.evaluate(() => store.profile.pet.species === "loutre" && !ui.evo));
      await fin(p, "aigleair"); await auto(p); await pret(p); let k = 0; while (!(await p.$(".cend:not([hidden])")) && k < 12) { await p.mouse.click(180, 300); await p.waitForTimeout(110); k++; } ok("quelques touchers mènent à la fin", k >= 4 && k <= 7, k);
      await fin(p, "panda"); await auto(p); await p.waitForFunction(() => ui.evo.t > .6); const a = await p.evaluate(() => { const t = ui.evo.t; renderGame(); return t; }); await p.waitForTimeout(200); ok("reprise après réaffichage", (await p.evaluate(() => ui.evo.t)) >= a);
      await p.click('[data-act="cineskip"]'); await p.waitForSelector(".cend:not([hidden])"); ok("passer mène au résultat", true); await p.keyboard.press("Escape"); ok("Échap ferme sans changer", await p.evaluate(() => !ui.evo && store.profile.pet.species === "loutre"));
ok("les 24 familiers ont leur rencontre", await p.evaluate(() => Object.keys(SPECIES).every(k => k in RENC) && Object.keys(RENC).length === 24));
ok("les familiers du départ viennent seuls", await p.evaluate(() => Object.keys(RENC).every(k => !!RENC[k].seul === !SPECIES[k].need)));
    })(),
    (async () => { const p = await page({ reducedMotion: "reduce" }); for (const sp of await p.evaluate(() => Object.keys(RENC))) { await ouvre(p, sp); await pret(p); ok("dessins prêts avant de commencer " + sp, await p.evaluate(() => [...Object.values(dImgs), ...Object.values(oukiIm)].every(i => i.complete && i.naturalWidth))); await p.waitForTimeout(120); await p.screenshot({ path: `renc-calme-${sp}.png` }); let k = 0; while (!(await p.$(".cend:not([hidden])")) && k < 6) { await p.mouse.click(180, 300); await p.waitForTimeout(150); k++; } ok("animations réduites " + sp, k >= 1 && k <= 3, k); } })(),
    ...[0, 1, 2].map(async m => { const p = await page({ viewport: { width: 320, height: 568 } }); for (const sp of (await p.evaluate(() => Object.keys(RENC))).filter((k, i) => i % 3 === m)) { await ouvre(p, sp); await pret(p);
      const r = await p.evaluate(() => { cancelAnimationFrame(cineRAF); const e = ui.evo, box = document.querySelector(".cinebox"), N = box.querySelector('[data-c="N"]'), o = { dits: new Set(), trou: 0, vite: [] }; const R = rencT(e), L = []; for (let t = 0; t <= R.fin; t += .05) { e.t = t; cineDraw(e); { const s = box.querySelector(".csay").textContent; o.dits.add(s); if (s !== (L.at(-1) || [])[0]) L.push([s, 0]); L.at(-1)[1] += .05; } if (t > R.app && (N.style.visibility !== "visible" || N.style.clipPath !== "none")) o.trou++; } const B = [...box.querySelectorAll(".cbtn .btn")].map(b => b.getBoundingClientRect()), H = box.querySelector(".cend h2"); for (const [s, d] of L) if (t0(s) > d) o.vite.push([s, d]); function t0(s) { return !s || s === L.at(-1)[0] ? 0 : Math.max(.85, s.length / 24); } return { dits: o.dits.size, deux: L.length - o.dits.size, vite: o.vite, trou: o.trou, bas: Math.max(...B.map(b => b.bottom)), dx: H.scrollWidth - H.clientWidth }; });
      ok("scène complète " + sp, r.dits >= 7 && r.deux <= 2 && !r.vite.length && !r.trou && r.bas <= 568 && r.dx <= 0, r); } }),
    (async () => { const p = await page({ viewport: { width: 390, height: 844 } }); await fin(p, "singe"); await auto(p); await pret(p);
      const r = await p.evaluate(() => { cancelAnimationFrame(cineRAF); const e = ui.evo, S = document.querySelector(".cinebox .csay"), L = []; for (let t = 0; t < 12; t += .1) { e.t = t; cineDraw(e); if (S.textContent && L.at(-1) !== S.textContent) L.push(S.textContent); } return L; });
      ok("Ouki : le récit, dans l'ordre", r.length === 7 && r[1].startsWith("Lui aussi") && r[5] === "Toi." && !/caillou|œuf|pierre/i.test(r.join()), r); })(),
    ...[[320, 568], [360, 640], [430, 932], [740, 360], [1200, 800]].map(async ([width, height]) => { const p = await page({ viewport: { width, height }, reducedMotion: "reduce" });
      for (const sp of ["panda", "tigre", "aigleair"]) { await ouvre(p, sp); await pret(p); await p.click('[data-act="cineskip"]'); await p.waitForSelector(".cend:not([hidden])"); await p.waitForTimeout(150);
        const r = await p.evaluate(() => { const B = [...document.querySelectorAll(".cbtn .btn")].map(b => b.getBoundingClientRect()), H = document.querySelector(".cend h2"), hr = H.getBoundingClientRect(); return { bas: Math.max(...B.map(b => b.bottom)), h: Math.min(...B.map(b => b.height)), dx: H.scrollWidth - H.clientWidth, g: hr.left, d: hr.right }; }); ok(`tient à l'écran ${width}×${height} ${sp}`, r.bas <= height && r.h >= 44 && r.dx <= 0 && r.g >= 0 && r.d <= width, r); if (sp === "aigleair") await p.screenshot({ path: `renc-${width}.png` }); } })
  ]);
  if (errs.length) bad.push("erreurs : " + [...new Set(errs)].join(" | ")); console.log(JSON.stringify({ ok: !bad.length, n, bad }, null, 1)); await b.close(); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
