// v152 : barèmes corrigés (La Mise, Relier, Classement), record personnel, parcours de jeu. Usage : node tests/bareme.test.js [adresse de la page]
const { chromium, URL: APP } = require("./lib");
(async () => {
  const b = await chromium.launch({}), errs = [], bad = []; let n = 0;
  const ok = (name, v, info) => { n++; if (!v) bad.push(name + (info !== undefined ? " : " + JSON.stringify(info) : "")); };
  const p = await (await b.newContext({ viewport: { width: 375, height: 667 }, reducedMotion: "reduce" })).newPage();
  p.on("pageerror", e => errs.push(e.message)); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
  const ev = (f, a) => p.evaluate(f, a), tap = s => p.click(s, { timeout: 4000 });
  await p.clock.install({ time: new Date("2027-02-01T12:00:00") }); // un lundi : le dimanche n'a qu'un essai
  await p.goto(process.argv[2] || APP); await p.waitForTimeout(500);
  await ev(() => { store.profile = { name: "Alex", group: "G", code: "A", created: addDays(today(), -3), pet: { species: "renard", stage: "1", shiny: "normal", bg: "type" }, petBook: { renard: { games: 7, days: [], lu: [0] } }, petBookV: 1, tuto: { done: true, seen: {} }, seen: [], newsSeen: "v999", revealSeen: { local: today() } }; store.profile.seen = unlockedIds(progress()); store.plays = {}; store.best = {}; save(); go("group"); });
  const start = (f, d, k) => ev(([f, d, k]) => { if (game) exitGame(); startGame(true, f); if (k) game.k = k; chooseDiff(d); }, [f, d, k]);
  const pts = () => ev(() => game.roundPts[0]);

  // La Mise, quitte ou double : 50, 75, 100 % des points, zéro à la première erreur (détail : clarte.test.js)
  const juste = async (n = 1) => { for (let i = 0; i < n; i++) { if (i) { await p.clock.runFor(400); await tap('[data-g="misecont"]'); } await tap(`[data-g="misego"][data-v="${await ev(() => miseSide(game.qs[game.qi], game.st.n))}"]`); } };
  for (const [k, gain] of [[1, 50], [2, 75], [3, 100]]) { await start("lamise", 0); await juste(k); if (k < 3) { await p.clock.runFor(400); await tap('[data-g="misebank"]'); } ok("mise : gain " + k, (await pts()) === gain, await pts()); }
  await start("lamise", 1); await ev(() => chronoTimeout(game)); ok("mise : temps écoulé", (await pts()) === 0 && await p.$(".reveal"));

  // Relier : avant et après la date
  const paire = async (l, r) => { await tap(`[data-g="pl"][data-v="${l}"]`); await tap(`[data-g="pr"][data-v="${r}"]`); };
  await start("relier", 0, "2027-01-10"); for (const x of [1, 2, 3, 4]) await paire(0, x); ok("relier : ancien barème sans arrêt", (await ev(() => game.phase)) === "q");
  for (let i = 0; i < 5; i++) await paire(i, i); ok("relier : ancien total", (await pts()) === 240, await pts());
  await start("relier", 2, "2027-02-01"); await paire(0, 0); await paire(1, 1); for (const x of [3, 4, 3]) await paire(2, x);
  ok("relier : arrêt à la 3e erreur", (await ev(() => game.phase)) === "reveal" && (await pts()) === 150, await pts());
  await start("relier", 2, "2027-02-01"); for (let i = 0; i < 5; i++) await paire(i, i); ok("relier : sans faute", (await pts()) === 600);

  // Classement : 20 % par inversion
  const ordre = async (perm, k) => { await start("classement", 0, k); const s = await ev(() => { const q = game.qs[0]; return q.items.map((x, i) => i).sort((a, b) => q.stat === "chrono" ? q.items[a].v - q.items[b].v : q.items[b].v - q.items[a].v); }); for (const i of perm) await tap(`[data-g="ord"][data-v="${s[i]}"]`); await tap('[data-g="ordok"]'); return pts(); };
  for (const [perm, k, v] of [[[0, 1, 2, 3, 4], "2027-02-01", 150], [[1, 0, 2, 3, 4], "2027-02-01", 120], [[4, 0, 1, 2, 3], "2027-02-01", 30], [[4, 3, 2, 1, 0], "2027-02-01", 0], [[4, 0, 1, 2, 3], "2027-01-10", 0], [[1, 0, 2, 3, 4], "2027-01-10", 90]]) { const r = await ordre(perm, k); ok("classement " + perm + " " + k, r === v, r); }

  // dimanche : les points annoncés sont ceux qu'on gagne
  await ev(() => { exitGame(); window.EXP_FORCE = ["lamise", "carte", "classement"]; startGame(true, "megaquiz"); chooseDiff(1); });
  const promis = await ev(() => +document.querySelectorAll(".ptl b")[2].textContent.replace(/\D/g, "")); await juste(3);
  ok("dimanche : promis = gagné", promis === await pts(), [promis, await pts()]);

  // vraie partie du jour, deux essais : record, détail, score d'abord, persistance
  const jouer = async v => { await ev(() => { if (game) exitGame(); startGame(false); }); await tap('[data-g="start"]'); for (let r = 0; r < 3; r++) { await tap('[data-g="diff"][data-v="0"]'); await ev(x => { while (game.phase === "q") { award(x, { ans: "Test." }); if (game.qi < game.qs.length - 1) nextStep(); } }, v); await tap('[data-g="next"]'); } };
  await jouer(20); await p.waitForTimeout(200); const s1 = await ev(() => game.score);
  ok("pas de record la première fois", !/record à ce jeu/i.test(await p.textContent(".endhero, .lghero")) && (await ev(() => store.best[fmtOf(today())].s)) === s1);
  ok("rien devant le score", !(await p.$(".confirm.evo"))); ok("détail par manche", (await p.$$(".breakdown .bd")).length === 3);
  await p.reload(); await p.waitForTimeout(500); await ev(() => startGame(false)); ok("record gardé et affiché", /Ton record/.test(await p.evaluate(() => { document.querySelector(`[data-g="regles"]`).click(); return document.querySelector(".entreg").textContent; }).then(x => x))); await ev(() => { stopTimer(); game = null; });
  await jouer(30); await p.waitForFunction(() => game.lgFin); ok("nouveau record", /Nouveau record à ce jeu/.test(await p.textContent(".endhero, .lghero")), await ev(() => [game.score, game.prevBest]));
  ok("deux essais, pas plus", await ev(() => { exitGame(); startGame(false); return game === null && store.plays[today()].length === 2; }));
  ok("l'entraînement ne fait pas de record", await ev(() => { const a = JSON.stringify(store.best); startGame(true, "quiz"); game.phase = "end"; game.score = 9999; game.diffs = [0, 0, 0]; finishTry(); const r = JSON.stringify(store.best) === a; stopTimer(); game = null; return r; }));
  ok("aucune erreur", !errs.length, errs);
  await b.close(); console.log(JSON.stringify({ ok: !bad.length, n, bad }, null, 1)); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.log(JSON.stringify({ ok: false, erreur: e.message.slice(0, 700) })); process.exit(1); });
