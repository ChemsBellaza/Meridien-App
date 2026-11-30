/* Test de TOUS les jeux dans le navigateur, sans Node (poste sans droits administrateur).
   Lancement : build, puis copier ce fichier dans dist/_test.js, ouvrir l'aperçu local, charger le script et appeler
   await testerFormats()  (voir docs/FIABILITE.md). Ne jamais publier dist/_test.js.
   Pour chaque jeu, chaque difficulté et plusieurs jours : la partie va jusqu'au bout (chaque manche se termine par la fin de manche propre au jeu), et même en
   « score impossible » (1 000 000 points demandés) aucune manche ne dépasse le maximum accepté par le serveur.
  
   Le réseau est coupé : rien n'est envoyé au serveur. */
window.testerFormats = async function (options) {
  const o = Object.assign({ formats: Object.keys(FORMATS), jours: 2 }, options);
  const fetchAvant = window.fetch; window.fetch = () => Promise.reject(new Error("test : réseau coupé"));
  const sauvegarde = localStorage.getItem("meridien.v1"), profilAvant = store.profile;
  const bilan = { parties: 0, manchesAuMaximum: 0, echecs: [], depassements: [], erreurs: [] };
  const surErreur = e => bilan.erreurs.push(String(e.message || e.reason).slice(0, 160));
  window.addEventListener("error", surErreur); window.addEventListener("unhandledrejection", surErreur);
  const clic = s => { const e = document.querySelector(s); if (e && !e.disabled) { e.click(); return true; } return false; };
  for (const fmt of o.formats) {
    for (let jour = 0; jour < o.jours; jour++) for (const d of [0, 1, 2]) for (const mode of ["max", "chrono"]) {
      const quoi = `${fmt} · difficulté ${d} · jour ${jour} · ${mode}`;
      try {
        store.profile = { name: "Test" + jour + d, group: "G", code: "X", created: today(), pet: { species: "ours", stage: "1", shiny: "normal", bg: "type" }, tuto: { done: true, seen: {} }, seen: [] };
        startGame(true, fmt);
        const g = game; g.k = addDays("2026-12-01", jour * 43 + d * 7);
        clic('[data-g="start"]');
        let pas = 0;
        for (; pas < 400 && game && g.phase !== "end"; pas++) {
          if (g.phase === "diff") { if (!clic(`[data-g="diff"][data-v="${d}"]`)) break; }
          else if (g.phase === "q") {
            if (!document.getElementById("app") && !document.body.children.length) throw new Error("écran vide");
            // fin de manche par le code du jeu lui-même (fin de chrono) ; en mode « max », les points demandés sont gonflés au passage
            const vraiAward = window.award;
            if (mode === "max") window.award = (base, extra) => { window.award = vraiAward; vraiAward(1000000, extra); };
            try {
              const avant = g.qi + "-" + g.round;
              if (g.T && g.T.onEnd) { const fin = g.T.onEnd; stopTimer(); fin(); } else chronoTimeout(g);
              if (g.phase === "q" && avant === g.qi + "-" + g.round) award(0);
            } finally { window.award = vraiAward; }
          } else {
            const b = document.querySelector('[data-g="next"]') || document.querySelector('[data-g]:not([data-g="quit"]):not([data-g="joker"])');
            if (!b) break; b.click();
          }
        }
        bilan.parties++;
        if (g.phase !== "end") bilan.echecs.push(`${quoi} : bloqué à l'écran « ${g.phase} » (manche ${g.round + 1})`);
        g.roundPts.forEach((p, i) => { const max = Math.ceil(FORMATS[fmt].max * multAt(g.k)[g.diffs[i] || 0]); if (p === max) bilan.manchesAuMaximum++; if (p > max || p < 0 || !Number.isInteger(p)) bilan.depassements.push(`${quoi} : manche ${i + 1} = ${p} pour ${max}`); });
        exitGame();
      } catch (e) { bilan.echecs.push(`${quoi} : ${String(e.message || e).slice(0, 160)}`); try { exitGame(); } catch (_) {} }
      await new Promise(r => setTimeout(r, 0));
    }
  }
  window.removeEventListener("error", surErreur); window.removeEventListener("unhandledrejection", surErreur);
  store.profile = profilAvant; if (sauvegarde === null) localStorage.removeItem("meridien.v1"); else localStorage.setItem("meridien.v1", sauvegarde);
  window.fetch = fetchAvant;
  bilan.erreurs = [...new Set(bilan.erreurs)];
  bilan.ok = !bilan.echecs.length && !bilan.depassements.length && !bilan.erreurs.length;
  return bilan;
};
