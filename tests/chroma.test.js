// Couleurs chromatiques (pP7_chroma.js) : images, fiche, textes, déblocage, secours, évolutions.
// Usage : node tests/chroma.test.js [adresse de la page, servie en http avec les dossiers veilleurs et chroma]
const { chromium, URL: APP } = require("./lib"), fs = require("fs"), path = require("path");
(async () => {
  const url = process.argv[2] || APP, b = await chromium.launch({}), out = {}, bad = [], errs = [];
  const ok = (n, v, i) => { out[n] = !!v; if (!v) bad.push(n + (i !== undefined ? " : " + JSON.stringify(i) : "")); };
  const page = async o => { const p = await (await b.newContext({ viewport: { width: 360, height: 740 }, serviceWorkers: "block", ...o })).newPage(); p.on("pageerror", e => errs.push(e.message)); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); await p.goto(url); return p; };
  const prof = (p, sp, st, shiny = "shiny") => p.evaluate(([sp, st, shiny]) => { game = null; ui.evo = null; ui.sheet = null; ui.evoQueue = [];
    store.profile = { name: "Alex", group: "G", code: "A", created: addDays(today(), -40), debloc: 1, pet: { species: sp, stage: st, shiny, bg: "type" }, petBook: { [sp]: { games: 60, days: [], lu: [0] } }, petBookV: 1, tuto: { done: true, seen: { carnet: 1, caresse: 1 } }, kept: [`shiny:shiny@${sp}`], newsSeen: NEWS[0].id, revealSeen: { local: today() } };
    store.plays = {}; store.profile.seen = unlockedIds(progress()); save(); go("pet"); render(); }, [sp, st, shiny]);
  const im = (p, q = ".dexcard .stage image") => p.$eval(q, e => e.getAttribute("href"));
  await Promise.all([
    (async () => {
      const p = await page(), L = await p.evaluate(() => ({ n: Object.keys(ILLUS), sp: Object.keys(SPECIES).filter(k => !(k in CHROMA)), t: Object.values(CHROMA).filter(c => !c[0] || !c[1] || c[1].length > 110).length }));
      const D = path.join(__dirname, "..", "public", "chroma"); ok("une image chromatique par dessin", !L.n.filter(n => !fs.existsSync(path.join(D, n + ".webp"))).length); ok("24 noms et 24 faits courts", !L.sp.length && !L.t, L.sp);
      const R = await p.evaluate(async () => { const r = []; await Promise.all(Object.keys(ILLUS).filter(n => /^\w+-\d$/.test(n)).map(async n => { const [a, c] = await Promise.all([illusURL(n), illusURL(n, true)].map(u => new Promise(ok => { const i = new Image(); i.onload = () => ok(i.naturalWidth + "x" + i.naturalHeight); i.onerror = () => ok("absente"); i.src = u; }))); if (a !== c) r.push(n + " " + a + " " + c); })); return r; }); ok("mêmes tailles que les originaux", !R.length, R);
      await prof(p, "renard", "1"); ok("fiche : dessin chromatique", (await im(p)) === "chroma/renard-1.webp", await im(p)); ok("fiche : nom et fait réel", /Aurore boréale/.test(await p.textContent(".chro")) && /revontulet/.test(await p.textContent(".chro"))); ok("texte accordé", /luit/.test(await p.textContent(".dextext")));
      await p.click('[data-act="caresse"]'); await p.waitForTimeout(500); ok("caresse : expression chromatique", /^chroma\/renard-1-/.test(await im(p)), await im(p));
      await prof(p, "renard", "1", "normal"); ok("couleurs normales : rien ne change", (await im(p)) === "veilleurs/renard-1.webp" && !(await p.$(".chro")) && /rougeoie/.test(await p.textContent(".dextext")));
      await prof(p, "panda", "2"); await p.evaluate(() => { openChap(1); render(); }); ok("chapitre accordé", /bandeau doré/.test(await p.textContent(".chtext"))); ok("scène du chapitre", /^chroma\//.test(await im(p, ".histoire image")));
      ok("silhouette : aucun dessin chromatique chargé", await p.evaluate(() => !/chroma/.test(petSVG({ species: "ours", stage: "3", shiny: "shiny" }, { sil: true }))));
      ok("carte à partager", await p.evaluate(async () => /data:image\/webp/.test(await petSVGCopie({ species: "ours", stage: "2", shiny: "shiny", bg: "type" }))));
      const W = await p.evaluate(() => { const r = []; for (const sp in SPECIES) for (const st of ["1", "3"]) { Object.assign(store.profile.pet, { species: sp, stage: st }); petXPOf(sp).games = 60; go("pet"); render(); if (document.documentElement.scrollWidth > innerWidth || !/^chroma/.test(document.querySelector(".dexcard .stage image").getAttribute("href"))) r.push(sp + st); } return r; }); ok("24 fiches, sans débordement", !W.length, W);
    })(),
    (async () => { // déblocage : avant, après, nom et fait
      const p = await page(); await prof(p, "loutre", "2", "normal"); await p.evaluate(() => { ui.evo = evoState(store.profile.pet, 1, 1, "shiny"); render(); }); await p.waitForFunction(() => ui.evo.ready); ok("nouvelles couleurs : la scène dessinée", await p.evaluate(() => !!document.querySelector(".cinebox") && Object.keys(CHROMA).every(k => CHROS[k])));
      await p.evaluate(() => cineSkip(ui.evo)); await p.waitForSelector(".cend:not([hidden])"); ok("nouvelles couleurs : nom et fait", /Rivière aux cinq couleurs.*Caño Cristales/s.test(await p.textContent(".cend")));
      ok("chaque scène chromatique se dessine sans erreur, aux trois stades", (await p.evaluate(() => { const L = []; cancelAnimationFrame(cineRAF); for (const k of Object.keys(CHROMA)) for (const n of [1, 2, 3]) { ui.evo = evoState({ ...defaultPet(k), shiny: "shiny" }, n, n, "shiny"); render(); cancelAnimationFrame(cineRAF); ui.evo.ready = true; for (const t of [1, 3.3, 5.5, 8.6, 10, 11.5, 15]) try { ui.evo.t = t; cineDraw(ui.evo); } catch (x) { L.push(k + n + "@" + t + " " + x.message); } } ui.evo = null; return L; })).join() === "");
      // le menu des cinématiques : ce qui est vécu se revoit, le reste reste caché, et rien n'est écrit
      await prof(p, "ours", "1", "normal"); await p.evaluate(() => { store.profile.petBook.ours = { games: 0, days: [], vu: 1 }; store.profile.kept = []; store.profile.seen = []; go("pet"); render(); }); ok("menu : le reste est caché", await p.evaluate(() => document.querySelectorAll(".scns button").length === 1 && document.querySelectorAll(".scns .lock").length === 3 && !/kintsugi|réparée|Rocours/.test(document.querySelector(".scns").textContent)));
      await prof(p, "ours", "3"); await p.evaluate(() => { save(); go("pet"); render(); }); const av = await p.evaluate(() => JSON.stringify([store.profile.pet, store.profile.kept, store.profile.seen])); await p.click('.scns [data-v="ours|c"]'); await p.waitForFunction(() => ui.evo && ui.evo.ready); await p.evaluate(() => cineSkip(ui.evo)); await p.click('.cend [data-act="evoclose"]'); ok("menu : revoir ne change rien", (await p.evaluate(() => JSON.stringify([store.profile.pet, store.profile.kept, store.profile.seen]))) === av && await p.evaluate(() => !ui.evo && ui.view === "pet"));
      await prof(p, "fennec", "3"); await p.evaluate(() => { openEvo(store.profile.pet, 2, 3); render(); }); await p.waitForFunction(() => ui.evo.ready); await p.evaluate(() => { cancelAnimationFrame(cineRAF); ui.evo.t = 11; cineDraw(ui.evo); }); ok("récit accordé", /écharpe safran/.test(await p.textContent('[data-c="S"]')));
      await p.evaluate(() => { ui.evo = { ...evoState(defaultPet("panda"), 0, 1, "species") }; render(); }); await p.waitForTimeout(300); ok("rencontre : couleurs normales", await p.evaluate(() => dCh === null));
    })(),
    (async () => { // hors ligne : l'image normale prend la place
      const p = await page(); await p.route(/chroma\//, r => r.abort()); await prof(p, "ours", "2"); await p.waitForFunction(() => /^veilleurs/.test(document.querySelector(".dexcard .stage image").getAttribute("href")), null, { timeout: 5000 }).catch(() => {}); ok("image absente : dessin normal", (await im(p)) === "veilleurs/ours-2.webp", await im(p));
      await p.evaluate(() => { openEvo(store.profile.pet, 1, 2); render(); }); await p.waitForFunction(() => ui.evo.ready); await p.waitForTimeout(400); ok("évolution : dessin normal", await p.evaluate(() => /veilleurs/.test(dImg("ours-1").src) && dImg("ours-1").naturalWidth > 0));
      ok("carte à partager sans image chromatique", await p.evaluate(async () => /data:image\/webp/.test(await petSVGCopie({ species: "lion", stage: "2", shiny: "shiny", bg: "type" }))));
    })()
  ]);
  if (errs.length) bad.push("erreurs : " + errs.join(" | ")); console.log(JSON.stringify({ ok: !bad.length, n: Object.keys(out).length, bad }, null, 1)); await b.close(); process.exit(bad.length ? 1 : 0);
})();
