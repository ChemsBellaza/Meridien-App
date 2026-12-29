/* =================== CONFORT SMARTPHONE ===================
   1) Clavier : la hauteur du clavier (visualViewport) est exposée dans --kb ; l'écran de jeu et le chat s'arrêtent au-dessus,
      et le champ en cours de saisie est ramené dans la zone visible.
   2) Bouton retour (Android, geste iOS) : ferme la fenêtre / la confirmation, ou revient à l'écran précédent, sans quitter l'app.
   3) Vibrations légères (Android) sur bonne / mauvaise réponse, désactivables.
   4) Installation sur l'écran d'accueil (Android : bouton ; iPhone : mode d'emploi).
   Placé juste après pA_core.js : render() appelle syncBack() dès le chargement. */

/* ---------- 1) clavier ---------- */
(function () {
  const vv = window.visualViewport; if (!vv) return;
  let last = -1;
  // un clavier n'existe que si un champ de saisie a le focus : sur iPhone, visualViewport garde parfois l'ancienne hauteur après la fermeture du clavier,
  // ce qui coupait l'écran en deux (jeu ou barre de message arrêtés à mi-hauteur)
  const editing = () => { const a = document.activeElement; return !!(a && a.matches && a.matches('input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]):not([type="submit"]),textarea,[contenteditable="true"]')); };
  // la barre de message se cale sur le BAS DE L'ÉCRAN VISIBLE (et non sur celui de la page) : sur iPhone, après le clavier, la page peut garder
  // une hauteur « raccourcie » et la barre restait flottante au milieu ; le bas de visualViewport, lui, est toujours juste
  const pin = () => { const S = document.documentElement.style, z = vv.scale > 1.01; S.setProperty("--vvb", Math.round(vv.offsetTop + vv.height) + "px");
    z ? (S.removeProperty("--vvt"), S.removeProperty("--vvh")) : (S.setProperty("--vvt", Math.round(vv.offsetTop) + "px"), S.setProperty("--vvh", Math.round(vv.height) + "px")); // la page du groupe remplit l'écran visible (sauf si on a zoomé avec les doigts)
    document.documentElement.classList.add("hasvv"); };
  const update = () => {
    pin();
    // v95 : pendant la saisie d'un message sur écran tactile, la barre d'onglets se retire (Android réduit la page au lieu de signaler le clavier)
    document.documentElement.classList.toggle("typing", editing() && document.activeElement.id === "msg" && !!window.matchMedia && matchMedia("(pointer:coarse)").matches);
    const raw = Math.round(window.innerHeight - vv.height - vv.offsetTop);
    const kb = raw > 140 && editing() ? raw : 0; // en dessous : barre d'adresse qui bouge, pas un clavier
    if (kb === last) return; last = kb;
    document.documentElement.style.setProperty("--kb", kb + "px");
    document.documentElement.classList.toggle("kbopen", kb > 0);
    if (kb > 0) setTimeout(() => { const a = document.activeElement; if (a && a.matches && a.matches("input,textarea")) a.scrollIntoView({ block: "nearest", behavior: "auto" }); }, 80);
  };
  vv.addEventListener("resize", update); vv.addEventListener("scroll", pin); vv.addEventListener("resize", pin); update();
  window.addEventListener("scroll", pin, { passive: true }); window.addEventListener("orientationchange", () => { setTimeout(update, 120); setTimeout(update, 500); });
  document.addEventListener("focusin", () => { setTimeout(update, 60); setTimeout(update, 350); });
  document.addEventListener("focusout", () => { setTimeout(update, 60); setTimeout(update, 400); });
  window.addEventListener("pageshow", update); document.addEventListener("visibilitychange", update);
})();

/* ---------- 2) bouton retour ---------- */
let backPushed = false, backIgnore = false, backWant = false;
const isRootView = () => ["hub", "onboard", "welcome", "emailcode"].includes(ui.view) || (ui.view === "group" && !(store.profile && store.profile.srv && tutoState().done));
/* v130 : à la première ouverture, le retour du téléphone remonte d'une étape (formulaire, familier, installation) au lieu de quitter l'appli */
const onbDeep = () => !store.profile && ui.view === "onboard" && !!ui.onbStep && ui.onbStep !== "welcome";
function onbBackStep() { if (ui.onbStep === "form") { captureDrafts(); ui.onbStep = "pet"; } else ui.onbStep = "welcome"; window.scrollTo(0, 0); render(); }
const backDepth = () => !!(typeof game !== "undefined" && game) || onbDeep() || !!ui.sheet || !!ui.confirm || ui.view === "recover" || !!(store.profile && !isRootView());
function pushBack() { try { history.pushState({ meridien: 1 }, ""); backPushed = true; } catch (e) { backPushed = false; } }
function syncBack() {
  const deep = backDepth();
  if (backIgnore) { backWant = deep; return; } // un retour programmatique est en cours : on conclut à son popstate
  if (deep && !backPushed) pushBack();
  else if (!deep && backPushed) { backPushed = false; backIgnore = true; try { history.back(); } catch (e) { backIgnore = false; } }
}
window.addEventListener("popstate", () => {
  if (backIgnore) { backIgnore = false; if (backWant) { backWant = false; pushBack(); } return; }
  backPushed = false; // l'entrée vient d'être consommée par le joueur
  if (ui.confirm) { ui.confirm = null; game ? renderGame() : render(); }
  else if (game) { const q = document.querySelector('[data-g="quit"]'); if (q) q.click(); else exitGame(); }
  else if (ui.sheet) { ui.sheet = false; render(); }
  else if (onbDeep()) onbBackStep();
  else if (ui.view === "recover") { ui.rec = null; ui.view = store.profile ? "group" : "onboard"; render(); }
  else if (store.profile && !isRootView()) { const b = document.querySelector('[data-act="back"]'); if (b) b.click(); else if (gpLa() && ui.stickers) gpFerme(); else if (gpLa() && ui.seg === "scores") { ui.seg = "chat"; render(); } else if (ui.view === "group" && ui.tab === "today" && srvOn()) go("hub"); else { ui.tab = "today"; go("group"); } }
  syncBack();
});

/* ---------- 3) vibrations ---------- */
const hapticsOn = () => !!navigator.vibrate && !(store.prefs && store.prefs.haptics === false);
function buzz(pattern) { try { if (hapticsOn() && !reduceMotion() && !(navigator.userActivation && !navigator.userActivation.hasBeenActive)) navigator.vibrate(pattern); } catch (e) {} } // le navigateur refuse de vibrer avant le premier toucher

/* ---------- 4) installation ---------- */
let deferredInstall = null;
const isStandalone = () => (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferredInstall = e; try { if (!game && ui.sheet) render(); } catch (err) {} });
window.addEventListener("appinstalled", () => { deferredInstall = null; try { if (!game) render(); } catch (err) {} });
function installNow() { if (!deferredInstall) return; const d = deferredInstall; deferredInstall = null; d.prompt(); Promise.resolve(d.userChoice).finally(() => { if (!game) render(); }); }

/* blocs du menu : vibrations et installation */
function mobileSheetBlocks() {
  let h = pushBlock();
  if (navigator.vibrate) h += `<div><div class="kicker" style="margin-bottom:6px">Vibrations</div><div class="seg light" role="group" aria-label="Vibrations">${[[true, "Oui"], [false, "Non"]].map(([v, l]) => `<button data-act="hapticpref" data-v="${v}" aria-pressed="${hapticsOn() === v}">${l}</button>`).join("")}</div></div>`;
  if (!isStandalone()) {
    if (deferredInstall || isMobileDev()) h += `<div><div class="kicker" style="margin-bottom:6px">Application</div><button class="btn ghost" data-act="installpage">📲 Ajouter à l'écran d'accueil</button><p class="note">Elle s'ouvre en plein écran, comme une vraie application, et marche aussi sans connexion.</p></div>`;
  }
  return h;
}
