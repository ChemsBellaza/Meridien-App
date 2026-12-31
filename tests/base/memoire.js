// La mémoire des questions (v178) : vraie appli contre une base LOCALE. APP=http://localhost:… node tests/base/memoire.js
const { chromium } = require("../lib"), { route, session, psql } = require("./pgrest"), { execFileSync } = require("child_process"); const id = c => "00000000-0000-0000-0000-0000000000" + c;
let n = 0; const bad = []; const ok = (t, v, i) => { n++; if (!v) { bad.push(t); console.log("ÉCHEC", t, i === undefined ? "" : JSON.stringify(i).slice(0, 600)); } };
process.on("unhandledRejection", e => { console.log("ARRÊT", String(e).slice(0, 700)); process.exit(1); });
const G = id("99"), CULT = "'sports','gastronomie','nature','langues','inventions','corps','chanson','mythes','popculture','monuments','histoirefr','histoiremonde','expressions'";
(async () => { const b = await chromium.launch();
  const regleJour = async (db, j) => { const r = await psql(db, `create or replace function public.game_day() returns date language sql stable as $$ select date '${j}' $$; create or replace function public.server_now() returns timestamptz language sql stable as $$ select timestamptz '${j} 20:00:00+00' $$`); if (r.err) throw r.err; }; // l'appli suit l'heure du serveur
  const prepare = async (db, regle) => { execFileSync("bash", [__dirname + "/base.sh", db], { stdio: ["ignore", "ignore", "ignore"] });
    const jour = (await psql(db, `select d::date from generate_series(date '2027-02-02', date '2027-05-30', interval '1 day') d where public.format_of(d::date, '${G}') in (${CULT}) order by 1 limit 1`)).out;
    await regleJour(db, jour); if (regle) await psql(db, regle); return jour; };
  const ouvre = async (db, c, jour, o = {}) => { const x = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" }); x.setDefaultTimeout(8000); await route(x, db, { log: false, ...o }); const p = await x.newPage(); p.on("pageerror", e => { bad.push("page"); console.log("ERREUR DE PAGE", e.message); });
    await session(p, id(c)); await p.goto(process.env.APP); await p.waitForFunction(() => MAP.ready);
    await p.evaluate(async () => { await srvRestoreProfile(); store.profile.newsSeen = NEWS[0].id; ui.sheet = false; ui.cer = null; go("hub"); await srvSync(true); }); return p; };
  // joue un essai jusqu'au bout des tirages : ce que chaque manche a posé
  const joue = (p, d = 1, o = {}) => p.evaluate(async ([d, o]) => { startGame(false, null, o.rattrape); const g = game; if (!g) return srvRpc("ouvrir_essai", { p_group: SRV.gid, p_day: null }); const r = await srvBeginTry(g); if (!r.ok) return r; const T = [];
    for (let m = 0; m < 3; m++) { g.round = m; g.phase = "diff"; chooseDiff(d); stopTimer(); T.push(g.tires ? g.tires.slice() : []); } const F = { fmt: g.fmt, k: g.k, essai: g.tryIdx, liste: g.tirage && Object.keys(g.tirage).length, T, q: T.flat(), id: g.attemptId };
    if (!o.pause) for (let i = 0; i < 40 && ((store.vus || []).length || SRV.noteBusy); i++) await new Promise(z => setTimeout(z, 50)); F.attente = (store.vus || []).length; game = null; ui.view = "group"; render(); return F; }, [d, o]);
  const eg = (a, c) => JSON.stringify(a.T) === JSON.stringify(c.T), commun = (a, c) => a.q.filter(x => c.q.includes(x)).length, vues = (db, c) => psql(db, `select count(*) from questions_vues where user_id='${id(c)}'`).then(x => +x.out);
  await Promise.all([
    (async () => { const d = "mem1", J = await prepare(d); // ce que donnerait le tirage habituel, puis la mémoire
      const t = await ouvre(d, "a1", J), base = await t.evaluate(() => { SRV.sansMem = 1; startGame(false); const g = game; g.attemptId = "x"; const T = [0, 1, 2].map(m => { g.round = m; g.phase = "diff"; chooseDiff(1); stopTimer(); return g.tires.slice(); }); game = null; SRV.sansMem = 0; render(); return { T, q: T.flat(), fmt: g.fmt }; });
      ok("tirage habituel : neuf questions", base.q.length === 9 && new Set(base.q).size === 9, base);
      await psql(d, `insert into questions_vues select '${id("a5")}', '${base.fmt}', x, date '${J}' - 5 from unnest(array[${base.q}]::bigint[]) x`); // a5 les a vues dans un autre groupe il y a cinq jours
      const [p, q] = await Promise.all([ouvre(d, "a4", J), ouvre(d, "a5", J)]), [A, B] = await Promise.all([joue(p), joue(q)]); // deux départs au même instant
      ok("rien de ce qu'un membre vient de voir", A.liste >= 9 && commun(A, base) === 0, [A, base]); ok("deux joueurs : mêmes questions", eg(A, B), [A, B]);
      ok("une seule liste pour le groupe", (await psql(d, "select count(*) from tirages")).out === "1"); ok("les questions vues sont notées", await vues(d, "a4") === 9 && await vues(d, "a5") === 18 && A.attente === 0, [await vues(d, "a4"), await vues(d, "a5")]);
      const A2 = await joue(p); ok("deuxième essai : d'autres questions, jamais celles du premier", A2.essai === 1 && commun(A2, A) === 0, A2);
      const s = await ouvre(d, "a2", J), C = await joue(s); ok("un membre arrivé après a toujours les mêmes", eg(C, A), C); const B2 = await joue(q); ok("deuxième essai identique pour tous", eg(B2, A2));
      const r3 = await joue(p); ok("trois essais : refusé comme avant", r3.error === "no_tries_left", r3);
      // droits
      const lit = await p.evaluate(async () => [await srvGet("/rest/v1/questions_vues?select=q"), await srvGet("/rest/v1/tirages?select=liste")]); ok("les téléphones ne lisent pas les tables", lit.every(x => !x.ok), lit);
      const vol = await p.evaluate(a => srvRpc("noter_questions", { p_attempt: a, p_fmt: "sports", p_q: "1,2" }), B.id); ok("on ne note que pour soi", vol && vol.error === "bad_note", vol);
      for (const [f, z] of [["quiz", "1"], [A.fmt, ""], [A.fmt, "1;drop"], [A.fmt, Array(80).fill(1).join()]]) { const r = await p.evaluate(([a, f, z]) => srvRpc("noter_questions", { p_attempt: a, p_fmt: f, p_q: z }), [A.id, f, z]); ok("note refusée " + z.slice(0, 6), r && r.error === "bad_note", r); }
      ok("scores et essais intacts", (await psql(d, `select count(*) from attempts where day='${J}'`)).out === "5"); })(),
    (async () => { const d = "mem2", J = await prepare(d); // réseau coupé pendant la note, puis suppression du compte
      let coupe = false; const p = await ouvre(d, "a3", J, { coupe: P => coupe && /noter_questions/.test(P) }); coupe = true; const A = await joue(p, 0, { pause: 1 }); await p.waitForTimeout(400); ok("sans réseau : la partie continue, la note attend", A.q.length === 9 && await vues(d, "a3") === 0 && await p.evaluate(() => store.vus.length) === 3, A);
      coupe = false; await p.evaluate(() => srvFlushPending()); await p.waitForTimeout(900); ok("réseau revenu : tout est noté", await vues(d, "a3") === 9 && await p.evaluate(() => store.vus.length) === 0, await vues(d, "a3"));
      await psql(d, `delete from profiles where id='${id("a3")}'`); ok("compte supprimé : sa mémoire aussi", await vues(d, "a3") === 0); })(),
    (async () => { const d = "mem3", J = await prepare(d, "drop function public.ouvrir_essai(uuid,date); drop function public.noter_questions(uuid,text,text);"); // appli en ligne avant le SQL
      const p = await ouvre(d, "a4", J), A = await joue(p); ok("SQL pas passé : on joue comme avant, un seul essai compté", A.q && A.q.length === 9 && !A.liste && A.attente === 0 && (await psql(d, `select count(*) from attempts where day='${J}'`)).out === "1", A); })(),
    (async () => { const d = "mem4", J = await prepare(d, "create or replace function public._memoire_fam(p_fmt text) returns text language plpgsql as $$ begin raise exception 'panne'; end $$;"); // panne de la mémoire
      const [p, q] = [await ouvre(d, "a4", J), await ouvre(d, "a2", J)], A = await joue(p, 1, { pause: 1 }), B = await joue(q, 1, { pause: 1 }); ok("mémoire en panne : on joue, mêmes questions pour tous", A.q && A.q.length === 9 && eg(A, B), [A, B]); })(),
    (async () => { const d = "mem5", J = await prepare(d, "select memoire_arreter();"), p = await ouvre(d, "a4", J), A = await joue(p); // interrupteur
      ok("coupée : rien de figé, mais noté", !A.liste && (await psql(d, "select count(*) from tirages")).out === "0" && await vues(d, "a4") === 9, A); await psql(d, "select memoire_ouvrir('2027-02-01')");
      const q = await ouvre(d, "a2", J), B = await joue(q); ok("rouverte en cours de journée : le groupe garde ses questions", eg(A, B), [A, B]); })(),
    (async () => { const d = "mem6", J = await prepare(d); // rattrapage
      const p = await ouvre(d, "a4", J), A = await joue(p);
      const dem = new Date(Date.parse(J) + 864e5).toISOString().slice(0, 10); await regleJour(d, dem);
      const q = await ouvre(d, "a2", dem), cu = await q.evaluate(() => SRV.catchup.map(x => x.day)); if (!cu.includes(J)) ok("rattrapage proposé", false, cu); else { const B = await joue(q, 1, { rattrape: J }); ok("rattrapage : les questions du groupe ce jour-là", B.k === J && B.q.length === 9 && eg(A, B), [A, B]); } })()
  ]);
  await b.close(); console.log(JSON.stringify({ ok: !bad.length, n, bad })); process.exit(bad.length ? 1 : 0);
})();
