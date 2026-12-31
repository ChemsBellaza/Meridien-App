/* =================== LE NOUVEAU DÉPART DES FAMILIERS (spec validée par Chems le 27 déc. 2026) ===================
   Le serveur décide de tout (supabase/migrations/20270201000000_familiers_nouveau_depart.sql) : la date, le droit aux deux cadeaux, le départ une seule fois par compte,
   et les compteurs depuis le départ. Interrupteur coupé ou fichier SQL pas encore lancé : rien ne change dans l'appli.
   profile.nv = { d: date, comp: compagnon, dons: [2] ou null (à choisir), droit, base: parties d'avant, st: compteurs du serveur, plus: parties finies depuis la dernière lecture, pays: [] }
   profile.vieux = l'ancien chapitre, mis de côté tel quel : il revient si l'interrupteur est coupé.
   Points, séries, succès, carnet, souvenirs : jamais touchés. */
const NV_ORDRE = ["renard", "loutre", "lapin", "ours", "tortue"], NV_ETAPES = [["n_plays", 5], ["n_games", 25], ["n_fmts", 25], ["n_games", 60]];
// les quatre du départ non choisis : l'étape suit l'ordre d'arrivée, pas le familier ; ceux que le joueur a déjà sortent de la file
const nvFile = () => { const N = store.profile.nv; return NV_ORDRE.filter(k => k !== N.comp && !(N.dons || []).includes(k)); };
function nvEtape(id) {
  if (!nvOn() || store.profile.nv.comp === id) return null;
  const [k, v] = NV_ETAPES[Math.min(3, Math.max(0, nvFile().indexOf(id)))]; return { k, v };
}
const nvVide = () => ({ g: 0, j: [], f: [] });
function nvProg(p) {
  const N = store.profile.nv, s = N.st || {}, q = N.plus || nvVide(), jours = [...(s.jours || []), ...q.j], k = today();
  const depuis = Math.max(0, Math.round((Date.parse(k) - Date.parse(N.d)) / 864e5)) + (jours.includes(k) ? 1 : 0);
  return { ...p, n_gems: s.gems || 0, n_wins: s.wins || 0, n_champ: s.champ || 0, n_podium: s.podium || 0, n_plays: (s.plays || 0) + q.j.length, n_games: (s.games || 0) + q.g,
    n_fmts: new Set([...(s.jeux || []), ...q.f]).size, n_carnet: (N.pays || []).length, n_streak: Math.min(p.streak || 0, depuis) };
}
// fin de partie : compté tout de suite, sans attendre la prochaine lecture du serveur
function nvPartie(g) {
  if (!nvOn()) return; const N = store.profile.nv, q = N.plus = N.plus || nvVide(); SRV.famJeu = (SRV.famJeu || 0) + 1;
  N.pays = [...new Set([...(N.pays || []), ...(g.stamps || [])])];
  if (g.practice) return;
  q.g++; if (!q.j.includes(g.k) && !((N.st || {}).jours || []).includes(g.k)) q.j.push(g.k); if (!q.f.includes(g.fmt)) q.f.push(g.fmt);
}

/* ---------- lire et appliquer l'état du serveur ---------- */
async function famLire() {
  const r = await srvGet("/rest/v1/profiles?select=pet,pet_book,pet_v2,pet_book_v2&id=eq." + myUid()); return r.ok && Array.isArray(r.data) && r.data[0] ? r.data[0] : null;
}
async function famCharge() {
  if (SRV.famNo || !srvOn() || srvLost()) return;
  const attend = () => (store.pending || []).length || (game && game.submit === "pending"), n = SRV.famJeu || 0, av = attend(), e = await srvRpc("familiers_etat");
  if (!e || typeof e.actif !== "boolean") { if (e && e.error === "server" && e.detail && /PGRST202|42883/.test(e.detail.code || "")) SRV.famNo = true; return; } // fichier SQL pas encore lancé
  SRV.fam = e; const P = store.profile, N = P && P.nv; if (!P || !P.pet) return;
  if (!e.actif) { if (N) { const s = await famLire(); if (s) nvRetour(s); } return; }
  if (!e.commence) { if (!e.droit) await famNouveau(); return; }
  if (!N || N.comp !== e.compagnon) { if (ui.famBusy) return; const s = await famLire(); if (s) { nvDebut(e, s); ui.retro = null; } return; } // déjà parti, sur un autre appareil
  if (!N.dons && e.dons) nvDons(e.dons);
  if (!av && !attend() && n === (SRV.famJeu || 0)) { N.st = e.stats || {}; N.plus = nvVide(); } // une partie finie entre-temps n'y est peut-être pas : on garde nos compteurs jusqu'à la prochaine lecture
  save();
}
// jamais joué avant l'ouverture : départ normal, sans cadeaux ni retrouvailles
async function famNouveau() { const sp = store.profile.pet.species; if (NV_ORDRE.includes(sp)) await famDepart(sp, null); else if (!ui.nvPick) { ui.nvPick = 1; ui.draftPet = "renard"; } }
async function famDepart(comp, dons) {
  if (ui.famBusy) return { ok: false, error: "busy" }; ui.famBusy = true;
  try {
    const e = await srvRpc("familiers_depart", { p_comp: comp, p_dons: dons }); if (!e || !e.ok) return e || { ok: false };
    SRV.fam = e; nvDebut(e, await famLire()); return e;
  } finally { ui.famBusy = false; }
}

const NV_GARDE = ["pet", "petBook", "petBookV", "kept", "seen", "rencV", "attente", "scNeuf"];
// le nouveau chapitre commence sur cet appareil ; s : lignes lues sur le serveur (absentes : page d'essai, ou réseau coupé juste après)
function nvDebut(e, s) {
  const P = store.profile, av = P.nv, comp = e.compagnon, base = av ? av.base : Math.max(gamesTotal(), (e.voyage || {}).parties || 0);
  if (!av) { P.vieux = JSON.parse(JSON.stringify(Object.fromEntries(NV_GARDE.map(k => [k, P[k]])))); if (e.ancien) P.vieux.pet = e.ancien; }
  const V = P.vieux || {}, serie = ITEMS.bg.list.filter(i => i.need && i.need.k === "streak").map(i => "bg:" + i.id);
  // ce que le joueur a gagné, lui, le suit : souvenirs et fonds ; tout ce qui touche à un familier reste dans l'ancien chapitre
  const compte = [...new Set([...(V.kept || []), ...(V.seen || [])].filter(x => /^(acc|bg):/.test(x)).map(x => x.split("@")[0]))].filter(x => !serie.includes(x));
  const suite = !e.droit && !av && V.pet && V.pet.species === comp; // nouveau joueur : sa première partie a pu finir avant la réponse du serveur
  P.nv = { d: e.depart, comp, dons: e.dons || null, droit: !!e.droit, base: suite ? 0 : base, st: e.stats || {}, plus: nvVide(), pays: av ? av.pays : [] };
  P.pet = s && s.pet_v2 ? s.pet_v2 : suite ? P.pet : { ...defaultPet(comp), ...(V.pet && V.pet.acc ? { acc: V.pet.acc } : {}) };
  P.petBook = { [comp]: suite && (V.petBook || {})[comp] || { games: 0, days: [], vu: 1 } };
  P.petBookV = 1; P.rencV = 1; delete P.nvBr; delete P.scNeuf; delete P.attente; P.kept = compte;
  if (s && s.pet_book_v2) petBookMerge(s.pet_book_v2);
  P.seen = [...compte, ...unlockedIds(progress()).filter(x => x.includes("@"))];
  if (P.nv.dons) nvDons(P.nv.dons);
  save(); if (srvOn()) srvPushPet();
}
// les deux cadeaux : acquis tout de suite, annoncés et mis en scène après le prochain score
function nvDons(L) {
  const P = store.profile; P.nv.dons = L; P.kept = [...new Set([...(P.kept || []), ...L.map(k => "species:" + k)])];
  P.attente = [...new Set([...(P.attente || []), ...L.filter(k => !rencVu(k)).map(k => "species:" + k)])]; save();
}
// interrupteur coupé : l'ancien chapitre revient, exactement où il était
function nvRetour(s) {
  const P = store.profile, V = P.vieux || {}; delete P.nv; delete P.vieux; delete P.nvVu; delete P.nvBr;
  NV_GARDE.forEach(k => { if (V[k] === undefined) delete P[k]; else P[k] = V[k]; });
  if (s) { P.pet = s.pet; if (s.pet_book) petBookMerge(s.pet_book); } ui.retro = null; save();
}

/* ---------- les retrouvailles, à la première ouverture ---------- */
const nvAttend = () => { const e = SRV.fam; return !!(e && e.actif && !e.commence && e.droit && store.profile && !nvOn()); };
// v176, demande de Chems : on ne passe plus à côté. La scène ne se joue qu'une fois, mais le choix revient à chaque lancement et passe avant « Jouer », jusqu'à ce qu'il soit fait.
// Seule sortie : le serveur n'a pas pu enregistrer (retroFin). Le joueur joue quand même, et le choix revient au lancement suivant.
const nvDevant = () => nvAttend() && ui.nvPause !== today() && tutoState().done;
function nvAvantJeu() { if (!nvDevant()) return false; if (!ui.retro) nvLance(!store.profile.nvVu); return true; }
function nvLance(scene) {
  const P = store.profile, B = P.petBook || {}, K = [...(P.kept || []), ...(P.seen || [])], sp = P.pet.species;
  const o = { vue: ["group", "me"].includes(ui.view) ? ui.view : "", sp, stade: stageOf(P.pet), shiny: P.pet.shiny || "normal", parties: (B[sp] || {}).games || 0, connus: Object.keys(SPECIES).filter(k => k !== sp && (((B[k] || {}).games || 0) > 0 || K.includes("species:" + k))) };
  P.nvVu = 1; save(); const b = P.nvBr || {}; // choix déjà faits avant une fermeture : on les retrouve
  if (b.comp) Object.assign(o, { comp: b.comp, dons: (b.dons || []).filter(k => k in SPECIES && k !== b.comp) });
  if (scene) retroOuvre(o); else { ui.retro = { comp: NV_ORDRE.includes(sp) ? sp : "", dons: [], ...o, etape: b.comp && b.etape || "choix" }; window.scrollTo(0, 0); render(); }
}
// toute seule à chaque lancement tant que rien n'est choisi. Jamais pendant une partie, une fenêtre ou une saisie : elle attend son tour
let nvMin = 0;
function nvAuto() {
  clearTimeout(nvMin); if (!nvDevant() || game || ui.retro) return;
  const a = document.activeElement; if (!["hub", "group", "me"].includes(ui.view) || ui.evo || ui.sheet || ui.confirm || SRV.cerBusy || document.hidden || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) { nvMin = setTimeout(nvAuto, 1500); return; }
  nvLance(!store.profile.nvVu);
}
function nvVa(v) {
  if (v === "go") nvLance(false);
  else if (v === "dons" && nvOn() && !store.profile.nv.dons) { const V = (store.profile.vieux || {}), pr = progress(); ui.retro = { etape: "dons", tard: true, comp: store.profile.nv.comp, sp: (V.pet || {}).species, dons: [], connus: Object.keys(V.petBook || {}).filter(k => ((V.petBook || {})[k] || {}).games > 0), pris: Object.keys(SPECIES).filter(k => speciesOpen(k, pr)) }; window.scrollTo(0, 0); render(); }
  else if (v === "change" && nvChange()) { ui.nvPick = 1; ui.draftPet = store.profile.nv.comp; window.scrollTo(0, 0); render(); }
}
const nvChange = () => nvOn() && !store.profile.nv.droit && !progress().n_games && !gamesTotal(); // un nouveau joueur change d'avis jusqu'à sa première partie

/* ---------- ce qui s'affiche ---------- */
function nvCarte(lieu) {
  if (nvAttend()) return `<button class="hrow nvc" data-act="nv" data-v="go"><span class="rti">${retroImg(store.profile.pet.species)}</span><span class="grow"><b>Un nouveau chapitre t’attend</b><small>Choisis ton compagnon et tes deux cadeaux</small></span><span class="nchev" aria-hidden="true">›</span></button>`;
  if (lieu === "moi" && nvOn() && store.profile.nv.droit && !store.profile.nv.dons) return `<button class="hrow nvc" data-act="nv" data-v="dons"><span class="rti">${retroImg("luciole")}</span><span class="grow"><b>Tes deux cadeaux</b><small>Deux familiers à choisir, sans date limite</small></span><span class="nchev" aria-hidden="true">›</span></button>`;
  return "";
}
// « Premier voyage » : l'ancien familier, en souvenir
function nvVoyage() {
  const P = store.profile, V = nvOn() && P.nv.droit && P.vieux && P.vieux.pet; if (!V) return "";
  const n = Math.max((((P.vieux.petBook || {})[V.species]) || {}).games || 0, ((SRV.fam || {}).voyage || {}).ensemble || 0);
  return `<div class="hrow nvv">${petAv(V, "", petName(V))}<span class="grow"><b>Premier voyage</b><small>${esc(petName(V))}, stade ${stageOf(V)}${V.shiny === "shiny" ? ", chromatique" : ""}${n > 1 ? ` · ${fmtNum(n)} parties ensemble` : ""}</small></span></div>`;
}
// un cadeau ne passe pas pour un trophée : « Offert » laisse la place à « Saison gagnée » ou « Podium » s'il est mérité ensuite
function nvOffert(sp) {
  if (!nvOn()) return ""; const p = progress(), t = sp === "dragonperle" ? (p.n_champ ? "Saison gagnée" : "") : sp === "paon" ? (p.n_podium ? "Podium" : "") : null;
  if (t) return `<span class="tchip">${t}</span>`; return (store.profile.nv.dons || []).includes(sp) ? `<span class="tchip">Offert au nouveau chapitre</span>` : "";
}
function nvRencontrer() {
  if (!nvOn()) return ""; const pr = progress(), L = nvFile().filter(k => !speciesOpen(k, pr)); if (!L.length) return "";
  return `<section aria-label="Bientôt là"><h2>Bientôt là</h2><div class="frr">${L.map(k => { const n = SPECIES[k].need, h = Math.min(n.v, pr[n.k] || 0);
    return `<div>${retroImg(k)}<span><b>${esc(SPECIES[k].names[0])}</b><small>${esc(reqText(n))}</small><u aria-hidden="true"><i style="width:${Math.round(100 * h / n.v)}%"></i></u></span><b class="num">${h}/${n.v}</b></div>`; }).join("")}</div></section>`;
}
// la cérémonie d'une saison d'avant le départ montre les familiers de l'époque
const nvAvant = (d, p) => { const e = SRV.fam; return e && e.actif && e.anciens && d.d2 < e.depart ? e.anciens[p.id] : null; };
