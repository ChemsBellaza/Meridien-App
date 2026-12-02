/* Audit visuel automatique (v111), sans Node : copier ce fichier dans dist/_audit.js, ouvrir l'aperçu local en format téléphone (375 x 812),
   le charger par une balise script, puis :  audit('nom') renvoie les défauts de l'écran affiché (débordements, zones tactiles < 44 px,
   textes < 12 px, textes coupés, contrastes < 4,5:1) ; auditGames('dark' ou 'light', Object.keys(FORMATS)) remplit window.__g pour tous les jeux
   (intro, difficulté, question, correction, fin) ; auditSummary(liste) regroupe les résultats. Faux positifs connus : textes posés sur une illustration
   SVG ou une pastille, régions réservées aux lecteurs d'écran (#live, .sr), boutons .rx et .chips (zone tactile élargie par ::after).
   Recharger la page avant une capture d'écran. Supprimer dist/_audit.js ensuite : ne jamais publier. */
/* audit visuel automatique (temporaire, ne jamais publier) */
window.audit = function (label) {
  const W = innerWidth, out = { label, w: W, sw: document.documentElement.scrollWidth, over: [], small: [], tiny: [], clip: [], contrast: [] };
  const sig = e => e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "") + (e.id ? "#" + e.id : "");
  const txt = e => (e.getAttribute("aria-label") || e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 28);
  const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && parseFloat(cs.opacity) > 0.05; };
  const scrollable = e => { for (let p = e.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === "auto" || o === "scroll" || o === "hidden") { const r = p.getBoundingClientRect(); if (r.right <= W + 1) return true; } } return false; };
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const rgba = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(",").map(parseFloat); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const bgOf = e => { for (let p = e; p; p = p.parentElement) { const cs = getComputedStyle(p); if (cs.backgroundImage !== "none") return null; const c = rgba(cs.backgroundColor); if (c && c[3] > .9) return c; } return [255, 255, 255, 1]; };
  const seen = new Set(), add = (list, e, extra) => { const k = sig(e) + "|" + (extra || ""); if (seen.has(list + k)) return; seen.add(list + k); if (out[list].length < 12) out[list].push(sig(e) + " « " + txt(e) + " » " + (extra || "")); };
  document.querySelectorAll("body *").forEach(e => {
    const tg = e.tagName.toLowerCase(), svgText = tg === "text" || tg === "tspan";
    if (e.closest("svg") && tg !== "svg" && !svgText) return;
    if (!vis(e)) return;
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    if (svgText) {
      const fg = rgba(cs.fill) || rgba(cs.color), bg = bgOf(e.closest("svg")), op = parseFloat(cs.opacity) * (parseFloat(cs.fillOpacity) || 1);
      if (e.textContent.trim().length > 1 && fg && bg) { const f2 = [fg[0] * op + bg[0] * (1 - op), fg[1] * op + bg[1] * (1 - op), fg[2] * op + bg[2] * (1 - op)]; const a = lum(f2) + .05, b = lum(bg) + .05, ratio = Math.max(a, b) / Math.min(a, b), fs = parseFloat(cs.fontSize); if (ratio < 4.5) add("contrast", e, "svg " + ratio.toFixed(2) + " " + fs + "px"); if (fs < 11.95) add("tiny", e, "svg " + fs + "px"); }
      return;
    }
    if ((r.right > W + 1 || r.left < -1) && !scrollable(e) && !e.closest(".zoomctl,.toast,.confetti")) add("over", e, Math.round(r.left) + ".." + Math.round(r.right));
    const inter = e.matches("button,a[href],input:not([type=hidden]),select,textarea,[role=button],[role=tab],[data-act],[data-g],[data-nav]");
    if (inter && Math.min(r.width, r.height) < 43.5 && !e.closest(".kcursor")) add("small", e, Math.round(r.width) + "x" + Math.round(r.height));
    const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (own) {
      const fs = parseFloat(cs.fontSize); if (fs < 11.95) add("tiny", e, fs + "px");
      if ((cs.overflow === "hidden" || cs.textOverflow === "ellipsis") && e.scrollWidth > e.clientWidth + 2) add("clip", e, e.scrollWidth + ">" + e.clientWidth);
      const fg = rgba(cs.color), bg = bgOf(e);
      if (fg && bg && fg[3] > .5) { const a = lum(fg) + .05, b = lum(bg) + .05, ratio = Math.max(a, b) / Math.min(a, b), big = fs >= 24 || (fs >= 18.66 && parseInt(cs.fontWeight) >= 700); if (ratio < (big ? 3 : 4.5)) add("contrast", e, ratio.toFixed(2) + " " + cs.color); }
    }
  });
  return out;
};
window.auditSum = o => o.label + " | débord:" + o.over.length + " petit:" + o.small.length + " texte<12:" + o.tiny.length + " coupé:" + o.clip.length + " contraste:" + o.contrast.length + (o.sw > o.w + 1 ? " | PAGE LARGE " + o.sw : "");

/* pilote : tous les jeux */
window.auditGames = async (theme, formats) => {
  const w = ms => new Promise(r => setTimeout(r, ms)), clic = s => { const e = document.querySelector(s); if (e && !e.disabled) { e.click(); return true; } return false; };
  document.documentElement.setAttribute("data-theme", theme);
  for (const fmt of formats) {
    try {
      store.profile = { name: "Test", group: "G", code: "X", created: today(), pet: { species: "ours", stage: "1", shiny: "normal", bg: "type" }, tuto: { done: true, seen: {} }, seen: [] };
      startGame(true, fmt); await w(500); const g = game; if (!g) { __g.push({ label: theme + " " + fmt + " pas de partie" }); continue; }
      g.k = addDays("2026-12-05", 3); renderGame(); await w(450); __g.push(audit(theme + " " + fmt + " intro"));
      clic('[data-g="start"]'); await w(450); __g.push(audit(theme + " " + fmt + " difficulté"));
      clic('[data-g="diff"][data-v="1"]'); await w(1200); __g.push(audit(theme + " " + fmt + " question"));
      if (fmt !== "petitbac" && game === g && g.phase === "q") { award(40, { ans: "Réponse de test assez longue pour vérifier la mise en page sur deux lignes", fact: "Un fait un peu long qui sert à tester l'affichage du bloc Le saviez-vous sur un petit écran de téléphone.", extra: "" }); await w(900); __g.push(audit(theme + " " + fmt + " correction")); }
      if (game === g) { g.phase = "end"; try { finishTry(); } catch (e) {} renderGame(); await w(700); __g.push(audit(theme + " " + fmt + " fin")); }
      for (const b of [...document.querySelectorAll("button")]) if (["Passer", "Super !"].includes(b.textContent.trim())) b.click();
      if (game) { try { stopTimer(); } catch (e) {} game = null; }
    } catch (e) { __g.push({ label: theme + " " + fmt + " ERREUR " + e }); try { stopTimer(); } catch (_) {} game = null; }
  }
};
window.auditSummary = list => { const d = {}; list.forEach(o => { if (!o.over) { d["ERR " + o.label] = [o.label]; return; } if (o.over.length || o.sw > o.w + 1) { const k = "DÉBORD " + o.over.slice(0, 3).join(" ; ") + " sw" + o.sw; (d[k] = d[k] || []).push(o.label); } for (const k of ["small", "tiny", "clip", "contrast"]) o[k].forEach(x => { if (/#live|span\.sr|button\.rx|« A »|« W »|endlab|entraînement|non compté/.test(x)) return; const key = k + " " + x; (d[key] = d[key] || []).push(o.label); }); }); return Object.entries(d).sort((a, b) => b[1].length - a[1].length).map(([k, v]) => v.length + "× " + k.slice(0, 140) + "  <= " + v.slice(0, 2).join(", ")); };