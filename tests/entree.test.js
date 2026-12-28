// Entrée en jeu (pY_entree.js) : Appel, Entrée, Départ ; écran de lancement des 57 jeux ; toucher double, passage, retour ; serveur lent, refus, coupure. Usage : node tests/entree.test.js
const { chromium, URL: APP } = require("./lib");
(async () => {
  const b = await chromium.launch({}), bad = []; let n = 0; const ok = (nom, v, i) => { n++; if (!v) bad.push(nom + (i !== undefined ? " : " + JSON.stringify(i) : "")); };
  const ouvre = async (o = {}) => {
    const c = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, hasTouch: true, isMobile: (o.w || 390) < 900, reducedMotion: o.calme ? "reduce" : "no-preference" }), p = await c.newPage(); p.on("pageerror", e => bad.push("erreur JS : " + e.message)); await p.route(/^https?:\/\//, r => r.abort());
    await p.clock.setFixedTime(new Date((o.jour || "2026-12-28") + "T15:00:00Z")); await p.goto(APP); await p.waitForTimeout(350);
    await p.evaluate(o => {
      store.profile = { name: "Alex", group: "G", code: "ABCD12", created: "2026-11-01", pet: { species: "renard", stage: "1", shiny: "normal", bg: "type" }, petBook: {}, petBookV: 1, tuto: { done: true, seen: {} }, newsSeen: NEWS[0].id, seen: [], kept: [], revealSeen: o.appel ? {} : { local: today(), G1: today() } };
      if (o.serveur) { // faux serveur : on ne remplace que les appels réseau
        window.S = { sync: 300, essai: 200, ok: true, rep: null, appels: 0, jour: today(), envois: 0 }; store.profile.srv = { uid: "u1" }; SRV.sess = { user: { id: "u1" } }; SRV.gid = "G1"; SRV.group = { id: "G1", name: "G" }; SRV.groups = [SRV.group]; SRV.members = []; SRV.ov = []; SRV.syncedAt = 1;
        srvToday = () => S.jour; srvSync = async () => { S.syncs = (S.syncs || 0) + 1; await new Promise(r => setTimeout(r, S.sync)); if (S.pendant) S.pendant(); return S.ok; };
        srvRpc = async (f, a) => { if (f !== "start_try") return null; S.appels++; await new Promise(r => setTimeout(r, S.essai)); return S.rep || { ok: true, day: S.jour, fmt: fmtOf(S.jour), try_idx: (SRV.attempts[S.jour] || []).length, attempt_id: "a" + S.appels }; };
      }
      save(); go("group"); render();
    }, o); return p;
  };
  const etat = p => p.evaluate(() => ({ phase: game && game.phase, restes: document.querySelectorAll(".entfond,.entfx,.entdep,.entseg").length, anim: !!ENT, bouton: (document.querySelector("#app .entgo") || {}).textContent, actif: !!document.querySelector("#app .entgo:enabled"), essais: (store.plays[today()] || []).length, accueil: !!document.querySelector("#app .today"), msg: ui.homeMsg || "" }));
  const milieu = async (p, s) => { const r = await p.locator(s).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; }, pause = (p, t) => p.waitForTimeout(t);

  const tests = [
    ...[[320, 568], [375, 667], [390, 844], [1280, 720]].map(([w, h]) => async () => { // les 57 lancements
      const p = await ouvre({ w, h, calme: 1 }), R = await p.evaluate(() => { const L = []; for (const neuf of [0, 1]) for (const f of Object.keys(FORMATS)) for (let i = 0; i < 3; i++) {
        if (!FORMATS[f].how && neuf) continue; store.stats.fmts = neuf ? {} : { [f]: 1 }; game = null; startGame(true, f); const e = document.querySelector("#app .ent"), t = e.querySelector(".entn"), go = e.querySelector(".entgo").getBoundingClientRect(), pb = [];
        const s = getComputedStyle(e), W = s.getPropertyValue("--w").trim(), I = s.getPropertyValue("--i").trim(), a = entLum(W), c = entLum(I), k = (Math.max(a, c) + .05) / (Math.min(a, c) + .05);
        if (k < 4.5) pb.push("contraste " + k); if ([...t.querySelectorAll("i")].some(x => x.scrollWidth > t.clientWidth + 1)) pb.push("titre coupé"); if (go.bottom > innerHeight || go.height < 44) pb.push("bouton"); if (e.scrollWidth > e.clientWidth) pb.push("déborde");
        if ([...e.querySelectorAll(".entst span")].some(x => x.scrollWidth > x.clientWidth + 1)) pb.push("étape"); if (!neuf && e.scrollHeight > e.clientHeight + (innerHeight < 600 ? 40 : 0)) pb.push("défile " + (e.scrollHeight - e.clientHeight)); if (!e.querySelectorAll("[data-p]").length) pb.push("sans dessin"); if (pb.length) L.push(f + " " + pb); } return [...new Set(L)]; });
      ok(`${w}x${h} : 57 lancements`, !R.length, R);
    }),
    async () => { // entrée au doigt : double toucher, passage, départ
      const p = await ouvre(), [x, y] = await milieu(p, ".btn[data-act=play]"); await p.touchscreen.tap(x, y); await pause(p, 60); let e = await etat(p); ok("la ligne part tout de suite", e.phase === "intro" && e.anim && e.restes === 2, e);
      await p.touchscreen.tap(x, y); e = await etat(p); ok("double toucher sans effet", e.phase === "intro" && !e.essais, e);
      await pause(p, 420); await p.touchscreen.tap(60, 200); await pause(p, 60); e = await etat(p); ok("un toucher passe l’animation", e.phase === "intro" && !e.anim && !e.restes && !e.essais, e);
      const [gx, gy] = await milieu(p, "#app .entgo"); await p.touchscreen.tap(gx, gy); await p.touchscreen.tap(gx, gy); await pause(p, 60); e = await etat(p); ok("départ : un seul essai, écran de difficulté déjà là", e.phase === "diff" && e.essais === 1 && e.restes === 4, e);
      await pause(p, 1300); e = await etat(p); ok("départ : rien ne reste", !e.restes, e); await p.tap('[data-g=diff][data-v="0"]'); await pause(p, 80); ok("le jeu commence", (await etat(p)).phase === "q");
    },
    async () => { // jusqu'au bout sans toucher, puis difficulté choisie pendant le départ, puis 2e essai
      const p = await ouvre(); await p.tap(".btn[data-act=play]"); await pause(p, 2300); let e = await etat(p); ok("fin naturelle", !e.anim && !e.restes && e.actif, e); ok("aucun style oublié", await p.evaluate(() => ![...document.querySelectorAll("#app .ent [style*=opacity],#app .ent [style*=transform]")].filter(x => x.style.opacity || x.style.transform).length));
      await p.tap("#app .entgo"); await p.evaluate(() => document.querySelector('[data-g=diff][data-v="1"]').click()); await pause(p, 40); e = await etat(p); ok("jouer pendant le départ", e.phase === "q" && !e.restes, e);
      await p.evaluate(() => { exitGame(); }); await p.tap(".btn[data-act=play]"); await pause(p, 80); ok("2e essai : version courte", await p.evaluate(() => ENT && ENT.mode === "vite" && game.tryIdx === 1)); await pause(p, 700); ok("2e essai annoncé", /Essai 2 sur 2/.test(await p.textContent("#app .ents")));
    },
    async () => { // l'Appel
      const p = await ouvre({ appel: 1 }); await pause(p, 500); let e = await etat(p); ok("l’Appel part tout seul", e.anim && e.phase === "intro" && !!(await p.$(".entnt")), e); await pause(p, 3300); e = await etat(p); ok("il mène au lancement", !e.anim && !e.restes && e.actif, e);
      await p.tap("[data-g=quit]"); await pause(p, 80); e = await etat(p); ok("la croix ramène à l’accueil sans essai", e.accueil && !e.essais, e); await p.evaluate(() => render()); await pause(p, 80); ok("une seule fois par jour", !(await etat(p)).phase);
      const q = await ouvre({ appel: 1, jour: "2027-01-03" }); await pause(q, 600); await q.touchscreen.tap(100, 300); await pause(q, 80); await q.tap("#app .entgo"); await pause(q, 100); e = await etat(q); ok("dimanche : passer puis partir", e.phase === "diff" && e.essais === 1, e);
    },
    async () => { // animations réduites, clavier, règles, retour du téléphone
      const p = await ouvre({ calme: 1 }); await p.tap(".btn[data-act=play]"); let e = await etat(p); ok("animations réduites : écran direct", e.phase === "intro" && !e.anim && !e.restes, e); await p.tap("[data-g=regles]"); ok("règles ouvertes, focus dedans", await p.evaluate(() => !!document.activeElement.closest(".entreg"))); await p.keyboard.press("Escape"); ok("Échap ferme les règles", !(await p.$(".entreg")) && (await etat(p)).phase === "intro");
      await p.tap("[data-g=regles]"); await p.goBack().catch(() => {}); await pause(p, 100); ok("retour ferme les règles", !(await p.$(".entreg")) && (await etat(p)).phase === "intro"); await p.goBack().catch(() => {}); await pause(p, 100); ok("puis ramène à l’accueil", (await etat(p)).accueil);
      await p.focus(".btn[data-act=play]"); await p.keyboard.press("Enter"); await pause(p, 60); await p.keyboard.press("Escape"); ok("Échap ramène à l’accueil", (await etat(p)).accueil); await p.evaluate(() => { startGame(false); }); await p.tap("#app .entgo"); e = await etat(p); ok("départ sans animation", e.phase === "diff" && !e.restes, e);
      const q = await ouvre(); await q.focus(".btn[data-act=play]"); await pause(q, 1600); await q.keyboard.press("Enter"); await pause(q, 2200); ok("au clavier, le bouton reçoit le focus", await q.evaluate(() => document.activeElement.classList.contains("entgo"))); ok("le jeu est annoncé", /^Chaîne de mots\./.test(await q.evaluate(() => document.getElementById("live").textContent)));
    },
    async () => { // pannes de l'animation, rotation du téléphone, réaffichage
      const p = await ouvre(); await p.evaluate(() => { entDraw = () => { throw new Error("panne"); }; }); await p.tap(".btn[data-act=play]"); await pause(p, 100); let e = await etat(p); ok("animation en panne : le jeu reste jouable", e.phase === "intro" && !e.restes && e.actif, e); await p.tap("#app .entgo"); await pause(p, 60); ok("et démarre", (await etat(p)).phase === "diff");
      const q = await ouvre(); await q.tap(".btn[data-act=play]"); await pause(q, 300); await q.evaluate(() => { render(); render(); }); ok("réaffichage : l’animation continue", await q.evaluate(() => !!ENT && document.querySelector("#app .ent").style.clipPath !== "")); await q.setViewportSize({ width: 844, height: 390 }); await pause(q, 80); e = await etat(q); ok("téléphone tourné : écran final", !e.anim && !e.restes && e.phase === "intro", e);
      const z = await ouvre(); await z.tap(".btn[data-act=play]"); await pause(z, 200); await z.evaluate(() => { game = null; go("me"); render(); document.querySelector("[data-act=menu]").click(); }); ok("écran quitté en cours de route : le premier toucher compte", await z.evaluate(() => !!document.querySelector(".sheet") && !ENT));
      const r = await ouvre(); await r.evaluate(() => { document.querySelector(".btn[data-act=play]").click(); requestAnimationFrame = () => 0; cancelAnimationFrame(ENT.raf); }); await pause(r, 4400); e = await etat(r); ok("images bloquées : le secours finit", !e.anim && !e.restes && e.actif, e);
    },
    async () => { // gestes propres et bandeau du dimanche
      const p = await ouvre({ calme: 1 }), R = await p.evaluate(() => { const bad = []; for (const f of Object.keys(ENT_GESTE)) {
        const d = document.createElement("div"); d.style.cssText = "position:fixed;inset:0"; d.innerHTML = `<svg viewBox="0 0 400 240" width="400" height="240"><g>${entArt(f, "x")}</g></svg>`; document.body.append(d); const M = () => [...d.querySelectorAll("[data-p]")].map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height, getComputedStyle(e).opacity * 1, e.firstElementChild.style.strokeDasharray ? 1 : 0]; });
        entGeste(d, f, 1.33); const a = M(); entGeste(d, f, null); const z = M(); if (a.some((x, i) => x.some((v, j) => Math.abs(v - z[i][j]) > (j > 3 ? .02 : 1.5)))) bad.push(f + " ne finit pas en place"); if (d.querySelector("[style*=opacity],[style*=transform],[style*=dash]") && [...d.querySelectorAll("[data-p],[data-p]>*")].some(e => e.style.transform || e.style.opacity || e.style.strokeDasharray)) bad.push(f + " laisse un style"); d.remove(); } return bad; });
      ok("les gestes finissent sur le dessin", !R.length, R); ok("cinq dessins à eux", await p.evaluate(() => new Set(["quiz", "convoi", "boussole", "derive", "fleuve", "frisev"].map(f => entArt(f, "x"))).size) === 6);
      const q = await ouvre({ w: 320, h: 568, jour: "2027-01-03", calme: 1 }), B = await q.evaluate(() => { const L = []; startGame(false); game.phase = "diff"; for (const f of [...new Set([...EXPED_SLOTS, ...expReserve("2027-06-06")[1]].flatMap(s => s.pool))]) { game.round = 0; game.exp.fmts[0] = f; game.manches[0].label = FORMATS[f].name; renderGame(); const b = document.querySelector(".theme-banner"), h = b.querySelector("h2"), m = b.querySelector(".entmini").getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(h); const t = r.getBoundingClientRect(); if (t.right > m.left || m.right > b.getBoundingClientRect().right || b.scrollWidth > b.clientWidth) L.push(f + " " + Math.round(t.right - m.left)); } return L; }); ok("bandeau du dimanche à 320 px", !B.length, B);
      const s = await ouvre({ jour: "2027-01-03" }); await s.evaluate(() => startGame(false)); await s.tap("#app .entgo"); await pause(s, 700); ok("le geste se joue dans le bandeau", await s.evaluate(() => !!entMn)); await s.evaluate(() => renderGame()); await pause(s, 1500); ok("puis s’arrête sans trace", await s.evaluate(() => !entMn && ![...document.querySelectorAll(".entmini [data-p]")].some(e => e.style.transform || e.style.opacity)));
      await s.evaluate(() => renderGame()); ok("il ne se rejoue pas", await s.evaluate(() => !entMn));
    },
    async () => { // serveur normal puis lent
      const p = await ouvre({ serveur: 1 }); await p.evaluate(() => { S.sync = 1800; S.essai = 900; }); await p.tap(".btn[data-act=play]"); await pause(p, 80); let e = await etat(p); ok("l’ouverture n’attend pas le serveur", e.anim && e.phase === "intro", e); await pause(p, 1300); e = await etat(p); ok("bouton en attente de la vérification", e.bouton === "Connexion…" && !e.actif, e); await pause(p, 1200); e = await etat(p); ok("puis prêt", e.actif && e.bouton === "C'est parti", e);
      const [x, y] = await milieu(p, "#app .entgo"); for (let i = 0; i < 3; i++) await p.touchscreen.tap(x, y); await pause(p, 550); ok("départ lent annoncé", /Ton essai démarre/.test(await p.textContent("#app .ents"))); ok("pas encore en jeu", (await etat(p)).phase === "intro"); await pause(p, 700); e = await etat(p); ok("un seul essai demandé", e.phase === "diff" && await p.evaluate(() => S.appels) === 1, e);
    },
    async () => { // refus et coupures
      const p = await ouvre({ serveur: 1 }); await p.evaluate(() => { S.ok = false; }); await p.tap(".btn[data-act=play]"); await pause(p, 600); let e = await etat(p); ok("pas de connexion : accueil et message", e.accueil && /Connexion nécessaire/.test(e.msg) && !e.restes && !e.phase, e); ok("aucun essai demandé", await p.evaluate(() => S.appels) === 0);
      await p.evaluate(() => { S.ok = true; S.rep = { ok: false, error: "no_tries_left" }; }); await p.tap(".btn[data-act=play]"); await pause(p, 1500); await p.tap("#app .entgo"); await pause(p, 400); e = await etat(p); ok("essai refusé : accueil et message", e.accueil && /2 essais/.test(e.msg), e);
      await p.evaluate(() => { S.rep = null; S.pendant = () => { SRV.attempts[S.jour] = [{ score: 5 }, { score: 6 }]; }; }); await p.tap(".btn[data-act=play]"); await pause(p, 700); e = await etat(p); ok("déjà joué ailleurs : accueil et message", e.accueil && /2 essais/.test(e.msg), e);
      const q = await ouvre({ serveur: 1 }); await q.evaluate(() => { S.sync = 700; S.pendant = () => { S.jour = addDays(S.jour, 1); }; }); const av = await q.evaluate(() => fmtOf(today())); await q.tap(".btn[data-act=play]"); await pause(q, 1100); const ap = await q.evaluate(() => [game.fmt, fmtOf(today()), game.k === today(), document.querySelector("#app .entn").getAttribute("aria-label") === FORMATS[game.fmt].name]); ok("le jour change pendant l’ouverture : bon jeu affiché", ap[0] === ap[1] && ap[0] !== av && ap[2] && ap[3], [av, ap]);
      const r = await ouvre({ serveur: 1 }); await r.evaluate(() => { S.sync = 900; }); await r.tap(".btn[data-act=play]"); await pause(r, 450); await r.evaluate(() => document.querySelector("[data-g=quit]").click()); await pause(r, 900); e = await etat(r); ok("quitter pendant la vérification", e.accueil && !e.phase && !e.restes && !(await r.evaluate(() => ui.busyPlay)), e); await r.tap(".btn[data-act=play]"); await pause(r, 1900); ok("puis rejouer", (await etat(r)).actif);
      const s = await ouvre({ serveur: 1, appel: 1 }); await pause(s, 400); ok("en ligne, l’Appel part aussi", await s.evaluate(() => !!ENT && ENT.mode === "appel" && /14 h 30/.test(document.querySelector(".entnt").textContent)));
    }
  ];
  await Promise.all([0, 1, 2, 3].map(async w => { for (let i = w; i < tests.length; i += 4) try { await tests[i](); } catch (e) { bad.push("test " + i + " : " + e.message.slice(0, 200)); } }));
  console.log(JSON.stringify({ ok: !bad.length, n, bad }, null, 1).slice(0, 6000)); await b.close(); process.exit(bad.length ? 1 : 0);
})();
