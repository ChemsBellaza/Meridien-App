// L'interface commune (src/pO_interface.js) : boost, en-têtes de groupe, réglages, historique, sens des flèches, palmarès, pile des fenêtres.
const { chromium, URL: APP } = require("./lib"), fs = require("fs"), path = require("path"), DEMO = fs.readFileSync(path.join(__dirname, "demo-groupes.js"), "utf8");
(async () => {
  let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log((c ? "  ok  " : "  NON ") + n + (c || x === undefined ? "" : " → " + JSON.stringify(x).slice(0, 700))); };
  const b = await chromium.launch();
  const page = async (w, h, sch, o = {}) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", colorScheme: sch }), p = await c.newPage(); p.err = []; p.on("pageerror", e => p.err.push(e.message));
    await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); await p.clock.setFixedTime(new Date("2026-12-30T19:42:00Z")); await p.goto(APP); await p.waitForTimeout(300); await p.evaluate(DEMO + `;DEMO(${JSON.stringify(o)})`); p.txt = s => p.evaluate(s => { const e = document.querySelector("#app " + s); return e ? e.textContent : null; }, s); p.clic = s => p.click("#app " + s); p.vu = (e, a) => p.evaluate(e, a); return p;
  };
  const p = await page(390, 844, "light");
  // 1) le boost
  ok("boost : visible sur la page du groupe, juste avant « Jouer »", await p.vu(() => { const a = document.querySelector(".gp-j button.boo"), g = document.querySelector(".gp-j .btn"); return a && a.getBoundingClientRect().bottom <= g.getBoundingClientRect().top + 1 && g.getBoundingClientRect().bottom < innerHeight; }));
  await p.clic("button.boo"); ok("boost : demande confirmation, rien n'est activé avant", await p.vu(() => !!document.querySelector(".confirm") && !SRV.boost.active_today));
  await p.clic('[data-act="confirm-yes"]'); await p.waitForTimeout(80); ok("boost : activé, et ça se voit", /Boost activé/.test(await p.txt("p.boo.on")) && !(await p.txt("button.boo")));
  await p.vu(() => { SRV.boost = { ...SRV.boost, active_today: false, used: true, can_use: false }; render(); }); ok("boost : déjà utilisé, plus rien ne s'affiche", !(await p.txt(".boo")));
  await p.vu(() => { SRV.boost = null; render(); }); ok("boost : sans réponse du serveur, rien d'inventé", !(await p.txt(".boo")));
  // 2) les fenêtres : une pile
  await p.clic(".ghgo"); ok("groupe : toucher le nom ouvre sa fenêtre", (await p.txt(".shtop h3")) === "BCN Gang" && !(await p.$("#app .shtop [data-act=shback]")));
  ok("groupe : code, copier, inviter, palmarès, historique, classement, membres, quitter", await p.vu(() => ["copy", "gshare", "hall", "ghist", "season", "gleave"].every(a => document.querySelector(`.sheet [data-act="${a}"]`)) && document.querySelectorAll(".mbr li").length === 8));
  await p.vu(() => { document.querySelector(".sheet").scrollTop = 60; }); await p.clic(".sheet .hac"); ok("palmarès ouvert depuis le groupe : flèche de retour", !!(await p.$("#app .shtop [data-act=shback]")) && (await p.txt(".shtop h3")) === "Palmarès");
  await p.clic("[data-act=shback]"); ok("retour : la fenêtre du groupe, à la même hauteur", await p.vu(() => ui.sheet === "ginfo" && Math.abs(document.querySelector(".sheet").scrollTop - 60) < 3));
  await p.clic(".sheet .hac"); await p.keyboard.press("Escape"); ok("Échap : un pas en arrière", await p.vu(() => ui.sheet === "ginfo")); await p.keyboard.press("Escape"); ok("Échap encore : tout est fermé", await p.vu(() => !ui.sheet && !SHP.pile.length));
  await p.vu(() => { ui.view = "me"; render(); }); await p.clic("[data-act=menu]"); await p.clic('[data-v="set:app"]'); await p.vu(() => window.dispatchEvent(new PopStateEvent("popstate"))); await p.waitForTimeout(60); ok("retour du téléphone : de la page « Application » aux réglages", await p.vu(() => ui.sheet === true), await p.vu(() => ui.sheet));
  await p.clic('[data-v="set:compte"]'); await p.clic(".shtop [data-act=closesheet]"); ok("croix : ferme tout d'un coup", await p.vu(() => !ui.sheet));
  // 3) quoi de neuf
  await p.clic("[data-act=news]"); ok("Quoi de neuf : titre et croix, sans faux « Retour »", /Quoi de neuf/.test(await p.txt(".shtop h3")) && !(await p.$("#app .shtop [data-act=shback]"))); await p.clic(".shtop [data-act=closesheet]"); ok("Quoi de neuf : on revient sur Moi", await p.vu(() => ui.view === "me"));
  await p.vu(() => { ui.sheet = "jeu"; ui.view = "group"; ui.tab = "today"; render(); ui.sheet = "news"; render(); }); await p.clic("[data-act=shback]"); ok("Quoi de neuf depuis une autre fenêtre : la flèche y ramène", await p.vu(() => ui.sheet === "jeu"));
  // 4) réglages : tout est là
  const R = await p.vu(() => { const o = []; ui.sheet = false; ui.view = "me"; render(); ui.sheet = true; render(); const A = s => [...document.querySelectorAll(".sheet [data-act]")].map(e => e.dataset.act); o.push(...A()); for (const k in SET) { ui.sheet = k; render(); o.push(...A()); if (document.querySelector(".sheet").textContent.length < 40) o.push("vide:" + k); } ui.sheet = false; render(); return o; });
  ok("réglages : profil, points, tutoriel, réinitialiser, rappel, vibrations, compte", ["goprofile", "points", "tuto", "askreset"].every(a => R.includes(a)) && R.length > 14 && !R.some(x => /^vide/.test(x)), [...new Set(R)]);
  // 5) historique du groupe, sens du temps
  for (const [g, nom] of [["G1", "BCN Gang"], ["G2", "FitnaParty🦁🦊"], ["G3", "Hesseux"]]) {
    await p.vu(g => { ui.view = "group"; ui.tab = "today"; srvSwitchGroup(g); }, g); await p.clic(".ghhis");
    const r = await p.vu(() => ({ t: document.querySelector(".pgtop small").textContent, k: HI.cles.slice(), sel: HI.sel, av: document.querySelector('.dnb[data-v="-1"]').disabled, ap: document.querySelector('.dnb[data-v="1"]').disabled, x: [...document.querySelectorAll(".hday")].map(e => e.getBoundingClientRect().left), vis: document.querySelector(".hday.on").getBoundingClientRect().right <= innerWidth }));
    ok(`historique « ${nom} » : uniquement ce groupe`, r.t === nom && r.k.length > 9 && r.k.every(x => x.endsWith("|" + g)), r);
    ok("  du plus ancien (gauche) au plus récent (droite), ouvert sur le plus récent, flèche droite éteinte", r.k.every((x, i) => !i || r.k[i - 1] < x) && r.x.every((x, i) => !i || x > r.x[i - 1]) && r.sel === r.k[r.k.length - 1] && r.ap && !r.av && r.vis, r);
    await p.clic('.dnb[data-v="-1"]'); const a = await p.vu(() => HI.sel); await p.clic('.dnb[data-v="1"]'); const z = await p.vu(() => HI.sel); ok("  flèche gauche = plus ancien, flèche droite = plus récent", a === r.k[r.k.length - 2] && z === r.sel, [a, z]);
    await p.vu(() => { ui.histSel = HI.cles[0]; render(); }); ok("  au plus ancien : flèche gauche éteinte, lien vers le plus récent", await p.vu(() => document.querySelector('.dnb[data-v="-1"]').disabled && !document.querySelector('.dnb[data-v="1"]').disabled && !!document.querySelector('.dnfin [data-v="today"]')));
    await p.focus('#app .dnb[data-v="1"]'); await p.keyboard.press("ArrowRight"); ok("  clavier : flèche droite avance", await p.vu(() => HI.sel === HI.cles[1])); await p.clic('.dnfin [data-v="today"]'); ok("  « le plus récent » y va", await p.vu(() => HI.sel === HI.cles[HI.cles.length - 1]));
    await p.clic("[data-act=back]"); ok("  retour : la page du même groupe", await p.vu(g => ui.view === "group" && SRV.gid === g, g));
  }
  ok("historique : tous les jours s'affichent sans erreur, sans dévoiler le jeu du jour non joué", await p.vu(() => { srvSwitchGroup("G1"); ui.view = "history"; ui.histIn = true; ui.hmode = "all"; ui.histSel = null; render(); const K = HI.cles.slice(); K.forEach(x => { ui.histSel = x; render(); }); return K.length > 30 && !K.some(x => x.startsWith(today())); }));
  ok("historique : les données ne bougent pas", await p.vu(() => { const a = JSON.stringify([SRV.hist, SRV.ov, SRV.hall]); HI.cles.forEach(x => { ui.histSel = x; render(); }); ui.sheet = "hall"; render(); ui.sheet = false; render(); return a === JSON.stringify([SRV.hist, SRV.ov, SRV.hall]); }));
  await p.vu(() => { ui.view = "group"; ui.tab = "scores"; ui.rsub = "day"; ui.rday = null; render(); }); await p.clic('.dnb[data-v="-1"]'); ok("Classement du jour : mêmes flèches, même sens", /Hier/.test(await p.txt(".dnl b")) && await p.vu(() => !document.querySelector('.dnb[data-v="1"]').disabled));
  // 6) palmarès
  await p.vu(() => { ui.sheet = "hall"; render(); }); const H = await p.vu(() => ({ s: document.querySelector(".hahe small").textContent, n: document.querySelectorAll(".hasa>li").length, cer: document.querySelectorAll('.sheet [data-act="ceropen"]').length, m: SRV.hall.G1.length, s0: SRV.hall.G1[0].season, tot: document.querySelector(".hahe").textContent.replace(/\s/g, "").includes(String(SRV.hall.G1[0].top[0].total)) }));
  ok("palmarès : dernière saison en grand, les autres dessous, chaque cérémonie accessible, vrais totaux", H.s.includes("Saison " + H.s0) && H.n === H.m - 1 && H.cer === H.m && H.tot, H);
  await p.vu(() => { ui.sheet = false; srvSwitchGroup("G3"); ui.sheet = "hall"; render(); }); ok("palmarès vide : dit la vérité", /Pas encore de saison terminée/.test(await p.txt(".havide")));
  ok("aucune erreur", !p.err.length, p.err);
  // 7) tout l'écran, trois tailles, clair et sombre : rien ne déborde, cibles de 44 px, textes lisibles
  const VUES = ["ui.view='group';ui.tab='today'", "ui.view='group';ui.tab='scores';ui.rsub='season'", "ui.view='group';ui.tab='scores';ui.rsub='day'", "ui.view='history';ui.histIn=true", "ui.view='history';ui.histIn=false", "ui.view='hub'", "ui.sheet='ginfo'", "ui.sheet='hall'", "ui.sheet='groups'", "ui.sheet=true", "ui.sheet='set:rappel'", "ui.sheet='set:app'", "ui.sheet='set:compte'", "ui.sheet='news'", "ui.sheet='must'", "ui.sheet='points'", "ui.sheet='jeu'", "ui.sheet='scenes'", "ui.sheet='rename'"];
  await Promise.all([[320, 568, "dark"], [390, 844, "light"], [1280, 800, "dark"]].map(async ([w, h, sch]) => {
    const q = await page(w, h, sch, { gr: [["G4", "Les copains du dimanche soir"], ["G5", "🎲 Jeux de Noël"]] }), L = [];
    for (const g of ["G1", "G4"]) for (const v of VUES) L.push(...await q.evaluate(async ([g, v]) => {
      if (SRV.gid !== g) await srvSwitchGroup(g); ui.sheet = false; ui.view = "group"; render(); (0, eval)(v); render(); const o = [], F = document.querySelector("#app .sheet") || document.querySelector("#app"), nt = m => o.push(g + " " + v + " : " + m);
      if (document.documentElement.scrollWidth > innerWidth) nt("page trop large"); if (ui.sheet && F.scrollWidth > F.clientWidth + 1) nt("fenêtre trop large");
      if (ui.sheet && !F.querySelector(".shtop [data-act=closesheet]")) nt("sans croix"); if (ui.sheet && [...F.querySelectorAll("button")].some(e => /^Fermer$/.test(e.textContent.trim()))) nt("double « Fermer »");
      for (const e of F.querySelectorAll(".ghead button,.shtop button,.lsr,.mbtn,.boo,.hac,.quitte,.dnav button,.dnfin button,.invit button,.pgtop button")) { const r = e.getBoundingClientRect(); if ((e.tagName === "BUTTON" && (r.width < 43.9 || r.height < 43.9))) nt("petite cible " + (e.dataset.act || e.className) + " " + Math.round(r.width) + "×" + Math.round(r.height)); }
      for (const e of F.querySelectorAll(".ltx,.hatx,.bot,.shtt,.ghx,.invit>div")) { const s = e.nextElementSibling, r = document.createRange(); r.selectNodeContents(e); const a = r.getBoundingClientRect(), z = s && s.getBoundingClientRect(); if (z && z.width && z.top < a.bottom && z.bottom > a.top && a.right > z.left + 1 && !e.matches(".ghx")) nt("textes l'un sur l'autre " + e.parentNode.className + " " + e.textContent.slice(0, 40)); }
      const n = F.querySelector(".ghname"); if (n && n.scrollHeight > n.clientHeight + 2) nt("nom du groupe coupé"); return o;
    }, [g, v]));
    ok(`${w}×${h} ${sch} : ${VUES.length * 2} écrans propres`, !L.length && !q.err.length, [...L.slice(0, 12), ...q.err]);
  }));
  await b.close(); console.log(bad ? `\n${bad} échec(s)` : "\nTout est bon"); process.exit(bad ? 1 : 0);
})();
