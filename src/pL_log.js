/* =================== JOURNAL D'ERREURS (v93) ===================
   Une erreur chez un joueur ne doit plus rester invisible. On envoie au serveur le message technique, la version, le type d'appareil
   et l'écran concerné ; JAMAIS le pseudo, l'e-mail ni le contenu des messages. Chaque erreur n'est envoyée qu'une fois par lancement,
   10 au plus. Ce journal ne doit jamais gêner le jeu : tout échec d'envoi est ignoré. */
const LOG = { seen: new Set(), queue: [], n: 0, timer: 0 };
function logPlatform() { const u = navigator.userAgent || ""; return /iPhone|iPad|iPod/.test(u) ? "ios" : /Android/.test(u) ? "android" : "ordinateur"; }
function logContext() { try { return String(ui.view || "?") + (typeof game !== "undefined" && game ? ` · ${game.fmt} · ${game.phase} · manche ${game.round + 1}` : ""); } catch (e) { return "démarrage"; } }
// retire ce qui pourrait identifier quelqu'un (adresses e-mail, jetons, paramètres d'adresse)
const logClean = m => String(m).replace(/\S+@\S+/g, "@").replace(/\?[^\s)]*/g, "").replace(/[A-Za-z0-9_-]{40,}/g, "…").slice(0, 300);
function logError(kind, message) {
  try {
    const m = logClean(message), key = kind + m;
    if (!m || LOG.seen.has(key) || LOG.n >= 10 || !/^https?:$/.test(location.protocol)) return;
    LOG.seen.add(key); LOG.n++;
    LOG.queue.push({ kind, message: m, context: logContext() });
    clearTimeout(LOG.timer); LOG.timer = setTimeout(logFlush, 4000); // le temps que la session en ligne soit prête
  } catch (e) {}
}
async function logFlush() {
  try {
    if (!srvOn() || srvLost()) return; // profil local : rien n'est envoyé
    while (LOG.queue.length) {
      const x = LOG.queue[0];
      const r = await srvRpc("log_client_error", { p_version: (typeof NEWS !== "undefined" && NEWS[0] && NEWS[0].id) || "?", p_platform: logPlatform(), p_kind: x.kind, p_message: x.message, p_context: x.context });
      if (r && r.error === "offline") return; // on réessaiera à la prochaine erreur ou synchronisation
      LOG.queue.shift();
    }
  } catch (e) {}
}
window.addEventListener("error", e => { if (e && e.message) logError("erreur", `${e.message} (ligne ${e.lineno || "?"}:${e.colno || "?"})`); });
window.addEventListener("unhandledrejection", e => { const x = e && e.reason; logError("promesse", x && x.stack ? String(x.stack).split("\n").slice(0, 2).join(" ") : String(x)); });
