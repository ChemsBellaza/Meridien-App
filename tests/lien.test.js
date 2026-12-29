// Le lien avec le familier : fiche, caresse, chapitres, carte à deux (pH7_lien.js), joués en touchant vraiment les boutons.
// Usage : node tests/lien.test.js [adresse de la page]
const { chromium, URL: APP } = require("./lib");
(async () => {
  const b = await chromium.launch({}), out = {}, errs = [], bad = [];
  const ok = (n, v, info) => { out[n] = !!v; if (!v) bad.push(n + (info !== undefined ? " : " + JSON.stringify(info) : "")); };
  const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, reducedMotion: "reduce" }), p = await ctx.newPage();
  p.on("pageerror", e => errs.push(e.message));
  await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
  const url = process.argv[2] || APP, ev = f => p.evaluate(f), tap = s => p.click(s, { timeout: 4000 });
  await p.goto(url); await p.waitForTimeout(400);
  const prof = g => ev(`(() => { try { stopTimer(); } catch (e) {} game = null;
    store.profile = { name: "Alex", group: "Les Amis", code: "ABCD12", created: addDays(today(), -40), pet: { species: "renard", stage: "1", shiny: "normal", bg: "type" }, petBook: { renard: { games: ${g}, days: [], lu: [0] } }, petBookV: 1, tuto: { done: true, seen: { carnet: 1 } }, seen: [], newsSeen: "v999", revealSeen: { local: today() } };
    store.profile.seen = unlockedIds(progress()); store.learned = []; delete store.memo; store.plays = {}; ui.sheet = null; ui.evo = null; save(); go("group"); ui.tab = "today"; render(); })()`);

  // 1) avant la première partie : pas d'invitation, la carte explique quoi faire
  await prof(0); ok("pas d'invitation avant de jouer", !(await p.$(".pinvite")));
  await tap('[data-act="jeudet"]'); await tap('[data-act="gopet"]'); ok("fiche ouverte", await p.$(".dexcard button.stage"));
  ok("carte : jouer d'abord", /Joue ton jeu du jour/.test(await p.textContent('[aria-label="Votre carte"]')));

  // 2) caresse : l'expression et la phrase changent
  const im = () => p.$eval(".dexcard .stage", e => (e.innerHTML.match(/veilleurs\/[^"]+/) || ["vecteur"])[0]), av = await im(), sv = await p.textContent("#petsay");
  await p.focus(".dexcard .stage"); await p.keyboard.press("Enter"); await p.waitForTimeout(500); // au clavier
  ok("caresse au clavier", (await p.textContent("#petsay")) !== sv);
  const vus = new Set([av]); for (let i = 0; i < 5; i++) { await tap(".dexcard .stage"); await p.waitForTimeout(700); vus.add(await im()); }
  ok("plusieurs expressions", url.startsWith("file:") ? true : vus.size >= 5, [...vus]);

  // 3) chapitre qui s'ouvre à la 8e partie, annoncé puis lu
  await prof(7);
  await ev(() => startGame(true, "nature")); await tap('[data-g="start"]');
  for (let r = 0; r < 3; r++) { await tap('[data-g="diff"][data-v="0"]');
    for (let n = await ev(() => game.qs.length); n--;) { await tap('[data-g="opt"][data-v="0"]'); await tap('[data-g="next"]'); } }
  await p.waitForTimeout(300); ok("rien devant le score", !(await p.$(".confirm.evo,.confirm.cine")));
  await p.waitForFunction(() => ui.evo && ui.evo.kind === "stage", null, { timeout: 8000 }); await p.waitForTimeout(400); ok("évolution toute seule après le score", await p.$(".confirm.cine")); await tap(".evoskip"); await tap(`[data-act="evoclose"]`);
  ok("chapitre annoncé en fin de partie", await p.$('[data-g="tochap"]'));
  const L = await ev(() => store.learned); ok("souvenirs avec leur question", L.length >= 3 && L.every(l => l.q && l.a && l.o.length === 3), L[0]);
  await tap('[data-g="tochap"]'); await p.waitForTimeout(200);
  ok("lecteur ouvert au bon chapitre", /Chapitre 2 sur 8/.test(await p.textContent(".histoire")));
  ok("lecture gardée", (await ev(() => store.profile.petBook.renard.lu)).includes(1));
  await tap('.histoire [data-act="chap"][data-v="2"]'); ok("chapitre verrouillé masqué", /\?\?\?/.test(await p.textContent(".histoire h3")) && !(await ev(() => store.profile.petBook.renard.lu)).includes(2));
  await p.goBack(); await p.waitForTimeout(300); ok("retour ferme le lecteur", !(await p.$(".histoire")) && await p.$(".dexcard"));

  // 4) la carte à deux : invitation, partie complète, reprise après rechargement, une fois par jour
  const avant = await ev(() => [petProg("renard").games, progress().gems, Object.keys(store.plays).length].join());
  await tap('.lien [data-act="memo"]'); ok("séance ouverte", await p.$(".mq"));
  await tap('[data-act="memorep"][data-v="0"]'); ok("bonne réponse : un point", (await ev(() => filOf("renard"))) === 1);
  ok("réponses bloquées ensuite", await p.$eval('[data-act="memorep"]', e => e.disabled));
  await ev(() => memoAnswer(0)); ok("double appui sans effet", (await ev(() => [filOf("renard"), store.memo.a.length].join())) === "1,1");
  await p.reload(); await p.waitForTimeout(400); await ev(() => { go("pet"); });
  ok("reprise après rechargement", /Reprendre/.test(await p.textContent('.lien [data-act="memo"]')));
  await tap('.lien [data-act="memo"]'); ok("reprise à la 2e question", /2\/3/.test(await p.textContent(".mcount")));
  await tap('[data-act="memorep"][data-v="1"]'); ok("erreur : pas de point, bonne réponse montrée", (await ev(() => filOf("renard"))) === 1 && await p.$(".opt.ok"));
  await tap('[data-act="memonext"]'); await tap('[data-act="memorep"][data-v="0"]'); await tap('[data-act="memonext"]');
  ok("fin de séance", /\+2 points sur sa carte/.test(await p.textContent(".mres")));
  await p.goBack(); await p.waitForTimeout(300); ok("retour à la fiche", await p.$(".dexcard"));
  ok("une fois par jour", !(await p.$('.lien [data-act="memo"]')) && /C'est fait/.test(await p.textContent('[aria-label="Votre carte"]')));
  const g = await ev(() => [petProg("renard").games, progress().gems, Object.keys(store.plays).length].join()); ok("aucun effet sur les parties, les boussoles et le classement", g === avant, [avant, g]);
  const demain = await ev(() => { const t = today(); store.learned.forEach(l => { l.d = addDays(t, -9); }); const a = memoPick(t, "renard").map(q => q.key), r = store.learned.filter(l => l.r).map(l => l.t + "|" + l.f); return [a.some(x => r.includes(x)), a.length]; });
  ok("un souvenir retrouvé ne revient pas tout de suite", !demain[0], demain);

  // 5) carte terminée, puis la suivante
  await ev(() => { delete store.memo; store.learned.forEach(l => delete l.r); petXPOf("renard").fil = 9; go("pet"); });
  await tap('.lien [data-act="memo"]'); for (let i = 0; i < 3; i++) { await tap('[data-act="memorep"][data-v="0"]'); await tap('[data-act="memonext"]'); }
  ok("carte terminée", /Carte n° 1 terminée/.test(await p.textContent(".mres")));
  ok("carte suivante", (await ev(() => { petXPOf("renard").fil = 13; const c = carteState("renard"); petXPOf("renard").fil = 12; return [c.no, c.at].join(); })) === "1,1");

  // 6) fusion entre deux appareils, données absentes ou abîmées, anciennes données
  ok("fusion", (await ev(() => { petXPOf("renard").fil = 5; petXPOf("renard").lu = [0]; petBookMerge({ renard: { games: 8, days: [], fil: 11, lu: [0, 1, "x"] } }); return JSON.stringify([filOf("renard"), petXPOf("renard").lu]); })) === "[11,[0,1]]");
  ok("anciens souvenirs", await ev(() => { delete store.memo; store.learned = [{ t: "Atteindre 214", f: "4 × 50" }, { t: "🇵🇾 Paraguay", f: "capitale Asuncion", d: "2026-11-02" }, { t: "Capitale du Laos", f: "Vientiane", d: "2026-11-02" }, { t: "", f: "" }]; const q = memoPick(today(), "renard"); return q.length === 2 && q.every(x => x.bad.length === 2 && !x.bad.includes(x.ok)); }));
  // 7) tous les familiers : fiche, huit chapitres et carte sans débordement
  const all = await ev(() => { const r = []; for (const sp in SPECIES) { store.profile.pet = { species: sp, stage: "3", shiny: "normal", bg: "type" }; petXPOf(sp).games = 210; go("pet"); if (document.documentElement.scrollWidth > innerWidth) r.push(sp + " fiche"); const n = petChapters(store.profile.pet).length; if (n !== 8) r.push(sp + " " + n + " chapitres"); for (let i = 0; i < n; i++) { openChap(i); render(); const s = document.querySelector(".histoire"); if (!s || s.scrollWidth > s.clientWidth || /undefined|NaN/.test(s.innerHTML)) r.push(sp + " " + i); } ui.sheet = null; for (let no = 0; no < 4; no++) if (/NaN|undefined/.test(carteSVG(sp, no, 7))) r.push(sp + " carte " + no); } return r; });
  ok("24 familiers, 8 chapitres chacun", !all.length, all);
  ok("aucune erreur", !errs.length, errs);
  await b.close();
  console.log(JSON.stringify({ ok: !bad.length, n: Object.keys(out).length, bad }, null, 1)); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.log(JSON.stringify({ ok: false, erreur: e.message })); process.exit(1); });
