/* =================== « SIGNALER CETTE QUESTION » (v100) ===================
   Sur l'écran de correction (profils en ligne) : une raison en un toucher, un mot facultatif. Le serveur (report_question) garde
   la question telle qu'elle a été jouée ; seul le propriétaire la lit, dans le SQL Editor (supabase/sante.sql, docs/FIABILITE.md).
   Le bloc se redessine seul : l'écran de jeu ne remonte pas et le texte tapé n'est pas perdu. Placé après pG_gameviews.js. */
const RP_REASONS = [["faux", "La réponse est fausse"], ["double", "Plusieurs réponses possibles"], ["texte", "Faute ou formulation"], ["autre", "Autre chose"]];
const rpKey = g => g.round + ":" + g.qi;
function rpState(g) { if (!g.report || g.report.key !== rpKey(g)) g.report = { key: rpKey(g), open: false, reason: "", note: "", sending: false, done: false, msg: "" }; return g.report; }
function vReport() {
  const g = game; if (!g || g.tuto || !srvOn() || srvLost()) return "";
  const r = rpState(g);
  if (r.done) return `<div id="rpbox" class="rpbox"><p class="note center" role="status">Signalement envoyé. Merci, il sera relu.</p></div>`;
  if (!r.open) return `<div id="rpbox" class="rpbox"><button class="linkbtn rplink" data-g="rpopen">Signaler cette question</button></div>`;
  return `<div id="rpbox" class="rpbox open"><b>Qu’est-ce qui ne va pas ?</b>
    <div class="rpreasons" role="group" aria-label="Raison">${RP_REASONS.map(([k, t]) => `<button type="button" data-g="rpreason" data-v="${k}" aria-pressed="${r.reason === k}">${t}</button>`).join("")}</div>
    <label for="rpnote">Précision (facultatif). Si la manche avait plusieurs questions, dis laquelle.</label>
    <input id="rpnote" maxlength="200" autocomplete="off" value="${esc(r.note)}">
    ${r.msg ? `<p class="err" role="alert">${esc(r.msg)}</p>` : ""}
    <div class="btnline"><button class="smallbtn" data-g="rpsend" ${r.sending ? "disabled" : ""}>${r.sending ? "Envoi…" : "Envoyer"}</button><button class="smallbtn ghost" data-g="rpclose">Annuler</button></div></div>`;
}
function rpPaint() {
  const b = document.getElementById("rpbox"); if (!b) return;
  b.outerHTML = vReport();
  const n = document.getElementById("rpbox"); if (n && n.classList.contains("open")) n.scrollIntoView({ block: "nearest" });
}
// la question telle qu'elle a été jouée (le contenu varie d'un jeu à l'autre), limitée en taille
function rpQuestion(g) { try { return JSON.stringify(g.qs[g.qi]).slice(0, 2000); } catch (e) { return String((g.answer && g.answer.ans) || g.fmt); } }
const rpPlain = s => { const d = document.createElement("div"); d.innerHTML = String(s || ""); return d.textContent.trim(); };
async function rpSend() {
  const g = game, r = rpState(g);
  if (r.sending) return;
  if (!r.reason) { r.msg = "Choisis d’abord une raison."; return rpPaint(); }
  r.sending = true; r.msg = ""; rpPaint();
  const res = await srvRpc("report_question", { p_fmt: g.fmt, p_day: g.k, p_diff: g.diffs[g.round], p_question: rpQuestion(g),
    p_shown: rpPlain(`${(g.answer && g.answer.ans) || ""} | ${(g.answer && g.answer.fact) || ""}`).slice(0, 600),
    p_reason: r.reason, p_note: r.note, p_version: (typeof NEWS !== "undefined" && NEWS[0] && NEWS[0].id) || "" });
  r.sending = false;
  if (res && res.ok) r.done = true;
  else r.msg = res && res.error === "offline" ? "Pas de connexion. Réessaie dans un instant." : res && res.error === "rate_limited" ? "Tu as déjà fait beaucoup de signalements aujourd’hui." : "Envoi impossible pour le moment.";
  if (game === g && g.phase === "reveal" && r.key === rpKey(g)) rpPaint();
}
function rpAct(g, a, v) {
  if (g.phase !== "reveal") return;
  const r = rpState(g);
  if (a === "rpsend") return rpSend();
  if (a === "rpopen") r.open = true;
  else if (a === "rpclose") { r.open = false; r.msg = ""; }
  else if (a === "rpreason") { r.reason = v; r.msg = ""; }
  rpPaint();
}
document.addEventListener("input", e => { if (game && e.target.id === "rpnote") rpState(game).note = e.target.value; });
