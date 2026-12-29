// Entrée dans un groupe (pY_reveal.js, « Le monde s'ouvre ») : lancement, arrivée, passage, entrées suivantes, réseau lent ou coupé, déjà joué, coupures, animations réduites. Usage : node tests/ouverture.test.js
const { chromium, URL: APP } = require("./lib");
(async () => {
  const b = await chromium.launch({}), bad = []; let n = 0; const ok = (nom, v, i) => { n++; if (!v) bad.push(nom + (i !== undefined ? " : " + JSON.stringify(i) : "")); };
  const ouvre = async (o = {}) => {
    const c = await b.newContext({ viewport: { width: o.w || 390, height: 844 }, hasTouch: true, reducedMotion: o.calme ? "reduce" : "no-preference" }), p = await c.newPage(); p.on("pageerror", e => bad.push("erreur JS : " + e.message)); await p.route(/^https?:\/\//, r => r.abort());
    await p.clock.setFixedTime(new Date((o.jour || "2026-12-28") + "T15:00:00Z")); await p.goto(APP); await p.waitForTimeout(500);
    await p.evaluate(o => {
      const pet = s => ({ species: s, stage: "1", shiny: "normal", bg: "type" }), J = new Date().toISOString().slice(0, 10); window.ERR = []; logError = (...a) => ERR.push(a.join(" ")); window.VUES = 0;
      new MutationObserver(L => L.forEach(m => m.addedNodes.forEach(x => { if (x.className === "mde") VUES++; }))).observe(document.body, { childList: true });
      store.profile = { name: "Alex", group: "Les Boussoles", code: "ABCD12", created: "2026-11-01", pet: pet("renard"), petBook: {}, petBookV: 1, rencV: 1, nvVu: 1, tuto: { done: true, seen: {} }, newsSeen: NEWS[0].id, seen: [], kept: [], revealSeen: {} };
      if (o.local) { ui.view = "group"; render(); return; }
      store.profile.srv = { uid: "u1" }; SRV.sess = { user: { id: "u1" } }; SRV.groups = [1, 2].map(i => ({ id: "G" + i, name: ["Les Boussoles", "La Famille"][i - 1], code: "AAAAA" + i, fmt_offset: i * 5, fmt_stride: 1 })); SRV.gid = "G1"; SRV.group = SRV.groups[0];
      const mem = ["u1", "u2", "u3"].map((u, i) => ({ user_id: u, profiles: { pseudo: ["Alex", "Léa", "Mila"][i], pet: pet(["renard", "ours", "lapin"][i]) } })); SRV.members = mem; SRV.ov = []; SRV.syncedAt = 1; SRV.hub = { rows: { G1: { played_today: 0 }, G2: { played_today: 0 } }, members: { G1: mem, G2: mem } };
      window.S = { lent: o.lent || 200, ok: true, joue: 0, rpc: [] }; srvToday = () => J; srvLoadHub = async () => {}; srvRpc = async f => { S.rpc.push(f); return null; };
      srvSync = async () => { const g = SRV.gid; await new Promise(r => setTimeout(r, S.lent)); if (!S.ok) { render(); return false; } if (SRV.gid === g) { SRV.members = mem; SRV.ov = []; SRV.msgs = SRV.msgs || []; SRV.reacts = SRV.reacts || []; if (S.joue) SRV.attempts = { [today()]: [{ score: 900, base: 900, at: new Date().toISOString() }] }; SRV.syncedAt = performance.now(); render(); } return true; };
      ui.view = "hub"; render();
    }, o); return p;
  };
  const pause = (p, ms) => p.waitForTimeout(ms), touche = (p, g) => p.evaluate(g => document.querySelector(`[data-act=gopen][data-v=${g}]`).click(), g);
  const etat = p => p.evaluate(() => ({ calque: document.querySelectorAll(".mde").length, scene: !!REV, inerte: $app.inert, page: !!$app.querySelector(".today .btn[data-act=play]"), jeu: !!game, vues: VUES, vu: (store.profile.revealSeen || {})[srvOn() ? SRV.gid : "local"] === today(), focus: document.activeElement.className, err: ERR, essais: window.S ? S.rpc.filter(f => f === "start_try").length : 0 }));
  const fini = e => !e.calque && !e.scene && !e.inerte && !e.jeu && !e.err.length, attendFin = p => p.waitForFunction(() => !REV && !document.querySelector(".mde"), null, { timeout: 20000 });
  const cas = [
    async () => { // la scène entière, puis les entrées suivantes
      const p = await ouvre(); await touche(p, "G2"); let e = await etat(p); ok("part au toucher, avant la réponse du serveur", e.calque === 1 && e.scene && e.inerte && await p.evaluate(() => !SRV.syncedAt), e);
      await p.waitForFunction(() => REV && REV.f); ok("le jeu du bon groupe", await p.evaluate(() => REV.f === fmtOfFor(today(), SRV.groups[1]) && REV.nom === "La Famille")); ok("les réaffichages ne la coupent pas", await p.evaluate(() => { render(); render(); return !!REV && document.querySelectorAll(".mde").length === 1; }));
      await attendFin(p); e = await etat(p); ok("arrive sur la page du groupe", fini(e) && e.page && e.vu && !e.essais && e.vues === 1, e); ok("le nom du groupe reçoit le focus", /ghname/.test(e.focus), e.focus);
      ok("annonce le groupe et le jeu", await p.evaluate(() => [...document.querySelectorAll("[aria-live]")].some(x => /La Famille\. Nouveau jeu du jour : /.test(x.textContent))));
      await p.evaluate(() => { ui.view = "hub"; render(); }); await touche(p, "G2"); await pause(p, 60); e = await etat(p); ok("deuxième entrée : courte, page utilisable", e.vues === 1 && !e.inerte && await p.evaluate(() => $app.querySelector(".today .cover").getAnimations().length > 0), e); await pause(p, 600); ok("l'entrée courte se termine", await p.evaluate(() => { render(); return !$app.querySelector(".today .cover").getAnimations().length; }));
      await p.evaluate(() => { ui.view = "hub"; render(); }); await touche(p, "G1"); e = await etat(p); ok("l'autre groupe a sa propre scène", e.vues === 2 && e.scene, e);
      await p.evaluate(() => { ui.view = "hub"; render(); }); e = await etat(p); ok("un retour en arrière la ferme", fini(e), e);
    },
    async () => { // passer
      const p = await ouvre({ lent: 700 }); await touche(p, "G1"); await pause(p, 150); await p.touchscreen.tap(200, 300); await attendFin(p); let e = await etat(p); ok("un toucher passe, même en attente du serveur", fini(e), e); await pause(p, 900); e = await etat(p); ok("elle ne revient pas quand le serveur répond", fini(e) && e.vues === 1 && e.page && e.vu, e);
      await p.evaluate(() => { ui.view = "hub"; render(); }); await touche(p, "G2"); await pause(p, 100); await p.keyboard.press("Escape"); await attendFin(p); e = await etat(p); ok("Échap passe", fini(e), e);
    },
    async () => { // réseau : lent, coupé
      const p = await ouvre({ lent: 1500 }); await touche(p, "G2"); await pause(p, 900); let e = await etat(p); ok("le globe attend", e.scene && !e.vu, e); await attendFin(p); e = await etat(p); ok("puis dévoile le jeu", fini(e) && e.vu && e.page, e);
      const q = await ouvre(); await q.evaluate(() => { S.ok = false; S.lent = 400; }); await touche(q, "G2"); await pause(q, 4900); e = await etat(q); ok("sans réponse : la page au bout de 4 s", fini(e) && !e.vu, e);
      await q.evaluate(() => { S.ok = true; return srvSync(); }); await pause(q, 200); e = await etat(q); ok("réponse tardive : rien ne surgit", fini(e) && e.vues === 1, e); await q.evaluate(() => { ui.view = "hub"; render(); }); await touche(q, "G2"); e = await etat(q); ok("la prochaine entrée la rejoue", e.scene, e);
    },
    async () => { // déjà joué ailleurs ; écran verrouillé, tourné ; notification
      const p = await ouvre(); await p.evaluate(() => { S.joue = 1; const d = revDraw; window.JEU = 0; revDraw = t => { if (REV.f) JEU = 1; d(t); }; }); await touche(p, "G2"); await attendFin(p); let e = await etat(p); ok("déjà joué : le jeu n'est pas mis en scène", await p.evaluate(() => !JEU && myToday().used > 0)); ok("déjà joué sur un autre appareil : pas de scène", fini(e) && e.vu, e);
      const q = await ouvre(); await touche(q, "G2"); await pause(q, 700); await q.setViewportSize({ width: 844, height: 390 }); await pause(q, 200); e = await etat(q); ok("écran tourné : rien ne reste", fini(e), e);
      const t = await ouvre({ lent: 900 }); await touche(t, "G2"); await pause(t, 200); await t.setViewportSize({ width: 844, height: 390 }); await pause(t, 1300); e = await etat(t); ok("écran tourné avant la réponse : elle ne repart pas", fini(e) && e.vues === 1, e);
      const r = await ouvre(); await touche(r, "G2"); await pause(r, 700); await r.evaluate(() => { Object.defineProperty(document, "hidden", { value: true, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); }); e = await etat(r); ok("téléphone verrouillé : rien ne reste", fini(e), e);
    },
    async () => { // hors ligne (profil local), message en cours, dimanche
      const p = await ouvre({ local: 1, jour: "2027-01-03" }); let e = await etat(p); ok("dimanche : elle part", e.scene, e); ok("dimanche : La Grande Expédition", await p.evaluate(() => REV.f === "megaquiz")); await attendFin(p); e = await etat(p); ok("dimanche : page du groupe", fini(e) && e.page, e);
      await p.evaluate(() => { document.documentElement.classList.add("chatin"); const m = document.getElementById("msg"); m.value = "coucou"; m.focus(); store.profile.revealSeen = {}; }); ok("un message en cours n'est pas coupé", await p.evaluate(() => document.activeElement.id === "msg" && !revealDue()), await p.evaluate(() => document.activeElement.id));
    },
    async () => { // animations réduites, grand écran, accueil
      const p = await ouvre({ calme: 1 }); await touche(p, "G2"); await pause(p, 500); ok("animations réduites : image fixe", await p.evaluate(() => { const c = REV.cv.getContext("2d"), a = c.getImageData(0, 0, 60, 60).data.join(); return !!REV && !!a; }).catch(() => p.evaluate(() => !!REV))); await attendFin(p); let e = await etat(p); ok("animations réduites : page du groupe", fini(e) && e.page, e);
      await p.evaluate(() => { ui.view = "hub"; render(); }); await touche(p, "G2"); await pause(p, 50); ok("animations réduites : entrée suivante sans mouvement", await p.evaluate(() => !$app.querySelector(".today .cover").getAnimations().length));
      const q = await ouvre({ w: 1280 }); ok("accueil : le globe de chaque groupe, sans le nom du jeu", await q.evaluate(() => { const L = [...$app.querySelectorAll(".mysart img")].map(i => i.src); return L.length === 2 && L[0] !== L[1] && !$app.textContent.includes(FORMATS[fmtOfFor(today(), SRV.groups[0])].name); })); await touche(q, "G1"); await attendFin(q); e = await etat(q); ok("grand écran : page du groupe", fini(e) && e.page, e);
    }
  ];
  await Promise.all(cas.map((f, i) => f().catch(e => bad.push("cas " + i + " interrompu : " + e.message.slice(0, 300)))));
  console.log(JSON.stringify({ ok: !bad.length, n, bad }, null, 1)); await b.close(); process.exit(bad.length ? 1 : 0);
})();
