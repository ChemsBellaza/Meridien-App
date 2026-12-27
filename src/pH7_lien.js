/* ============ LE LIEN : le familier réagit, son histoire se lit, et vous redessinez sa carte à deux ============
   Boucle : jouer → apprendre → se souvenir ensemble → sa carte se redessine → son histoire avance.
   Règle du monde (pH2_story.js) : « Quand une connaissance est oubliée, un morceau de la carte s'efface ; chaque Veilleur garde un morceau
   de la carte, et ne peut le redessiner qu'avec quelqu'un qui apprend. »
   AUCUN point, AUCUNE boussole, AUCUN effet sur le classement ni sur l'évolution : tout reste sur l'appareil, sauf petBook[espèce].fil et .lu.
   Données : petBook[espèce].fil = nombre de souvenirs retrouvés ; petBook[espèce].lu = numéros (0 à 7) des chapitres lus ;
   store.learned[i].r = dernier jour où ce souvenir a été retrouvé ; store.memo = la séance du jour { d, sp, qs, a, n0 }.
   Placé après pH6_accord.js. Uniquement des fonctions déclarées et des constantes. */

/* ---------- 1) les chapitres : une seule liste pour la fiche, le lecteur et les annonces ---------- */
function petChapters(pet) {
  const S = STORY[pet.species]; if (!S) return [];
  const names = SPECIES[pet.species].names, prog = petProg(pet.species), got = stageMax(pet.species), games = prog.games || 0;
  const byGames = (v, title, txt) => ({ title, txt, open: got >= 3 && games >= v, need: v, why: `S'ouvre après ${v} parties ensemble. Encore ${Math.max(0, v - games)}.` });
  const list = S.c.map((txt, i) => ({ title: names[i], txt, open: i < got, need: EVO_NEED[i] ? EVO_NEED[i].v : 0, why: EVO_NEED[i] ? `S'ouvre à sa prochaine évolution, dans ${Math.max(1, EVO_NEED[i].v - games)} partie${EVO_NEED[i].v - games > 1 ? "s" : ""}.` : "" }));
  (STORY_MORE[pet.species] || []).forEach((txt, i) => list.push(byGames(STORY_NEED[i].v, STORY_TITLES[i], txt)));
  if (STORY_SEASON[pet.species]) list.push({ title: SEASON_TITLE, txt: STORY_SEASON[pet.species], open: got >= 3 && seasonLived(), why: "S'ouvre à la fin d'une saison, une fois ton familier au 3e stade." });
  (STORY_LATE[pet.species] || []).forEach((txt, i) => list.push(byGames(LATE_NEED[i].v, LATE_TITLES[i], txt)));
  return list;
}
// chapitres lus ; la première fois, on considère les anciens comme lus et on propose le dernier ouvert
function chapsRead(pet) {
  const X = petXPOf(pet.species);
  if (!Array.isArray(X.lu)) { const open = petChapters(pet).map((c, i) => (c.open ? i : -1)).filter(i => i >= 0); X.lu = open.slice(0, -1); }
  return X.lu;
}
function chapNew(pet) { const lu = chapsRead(pet); return petChapters(pet).findIndex((c, i) => c.open && !lu.includes(i)); }
function chapMark(i) {
  const pet = store.profile.pet, lu = chapsRead(pet), c = petChapters(pet)[i];
  if (c && c.open && !lu.includes(i)) { lu.push(i); lu.sort((a, b) => a - b); save(); if (srvOn()) srvPushPet(); }
}
// charge d'avance des humeurs ou des stades, pour ne jamais montrer une vignette vide
const illusPretes = new Map();
function illusPret(pet, opts) { opts.forEach(o => { const n = illusName(pet, o), u = n && illusURL(n, chOn(pet)); if (n && !illusPretes.has(u)) { const i = new Image(); i.src = u; illusPretes.set(u, i); } }); }
function openChap(i) {
  const pet = store.profile.pet, sp = pet.species, p = PET_PAIRS.find(x => x.includes(sp)), at = n => ({ ...pet, stage: String(Math.min(3, n + 1)) });
  illusPret(at(i), [{}, ...({ 4: [{ fine: "malin" }], 5: [{ mood: "joy" }], 6: [{ mood: "sad" }], 7: [{ mood: "joy" }] }[i] || [])]); // l'image de ce chapitre passe avant les autres
  if (p && (i === 2 || i === 3)) illusPret({ species: p[p[0] === sp ? 1 : 0], stage: "3", shiny: "normal" }, [{}]);
  ui.sheet = "histoire"; ui.chap = i; chapMark(i);
}

/* illustration d'un chapitre : le familier au bon stade, dans une humeur qui suit le récit ; l'ami du chapitre 4 ; la carte du chapitre 5 */
function chapScene(pet, i, open) {
  const col = TYPES[SPECIES[pet.species].type].color, st = String(Math.min(3, i + 1)), look = pet.shiny, sil = !open;
  const one = (sp, stage, o = {}, cls = "") => `<span class="chsc ${cls}">${petSVG({ species: sp, stage, shiny: sp === pet.species ? look : "normal", bg: "type" }, { plain: true, ...o })}</span>`;
  let inner;
  if (i === 3) { const p = PET_PAIRS.find(x => x.includes(pet.species)), ami = p && p[p[0] === pet.species ? 1 : 0];
    inner = `<span class="chduo">${one(pet.species, "3", { sil })}${ami ? one(ami, "3", { sil: sil || !speciesOpen(ami, progress()) }) : ""}</span>`; }
  else if (i === 4) inner = `<span class="chmap">${carteSVG(pet.species, 0, open ? CARTE_N : 0)}</span>${one(pet.species, "3", { sil, fine: "malin" }, "coin")}`;
  else inner = one(pet.species, st, { sil, ...({ 5: { mood: "joy" }, 6: { mood: "sad" }, 7: { mood: "joy" } }[i] || {}) });
  return `<div class="chscene" style="--c:${col}" aria-hidden="true">${inner}</div>`;
}
function vHistoireSheet() {
  const pet = store.profile.pet, L = petChapters(pet), i = Math.max(0, Math.min(L.length - 1, ui.chap || 0)), c = L[i], lu = chapsRead(pet), read = L.filter(x => x.open).length;
  const dots = L.map((x, j) => `<button class="chdot ${j === i ? "on" : ""} ${x.open ? "" : "lock"}" data-act="chap" data-v="${j}" ${j === i ? 'aria-current="true"' : ""} aria-label="Chapitre ${j + 1}, ${x.open ? esc(x.title) + (lu.includes(j) ? "" : ", nouveau") : "verrouillé"}"><span>${x.open ? j + 1 : I.lock}</span></button>`).join("");
  return `<div class="scrim" data-act="closesheet"><div class="sheet histoire" role="dialog" aria-label="Histoire de ${esc(petName(pet))}" data-stop>
    <div class="sheethead"><button class="sheetback" data-act="closesheet" aria-label="Retour"><span aria-hidden="true">‹</span> Retour</button></div>
    ${chapScene(pet, i, c.open)}
    <article class="chtext"><span class="kicker">Chapitre ${i + 1} sur ${L.length}</span><h3>${c.open ? esc(c.title) : "???"}</h3>
      ${c.open ? `<p>${fr(chDit(pet, c.txt))}</p>` : `<p class="muted">${fr(c.why)}</p>`}
      ${i === 2 && c.open ? `<p class="sens"><b>Le sens</b> : ${fr(STORY[pet.species].s)}</p>` : ""}</article>
    <div class="chdots" role="group" aria-label="Chapitres, ${read} sur ${L.length} débloqués">${dots}</div>
    <div class="btnrow"><button class="btn ghost" data-act="chap" data-v="${i - 1}" ${i === 0 ? "disabled" : ""}>Précédent</button><button class="btn" data-act="chap" data-v="${i + 1}" ${i >= L.length - 1 ? "disabled" : ""}>Suivant</button></div>
  </div></div>`;
}
// bloc de la fiche : où en est l'histoire, un seul bouton
function petStory(pet) {
  const L = petChapters(pet); if (!L.length) return "";
  const neu = chapNew(pet), open = L.filter(c => c.open).length, next = L.find(c => !c.open), last = L.reduce((m, c, i) => (c.open ? i : m), 0), at = neu >= 0 ? neu : last;
  return `<section class="lien story" aria-label="Son histoire"><div class="lhead"><h2>Son histoire</h2><small>${open} chapitre${open > 1 ? "s" : ""} sur ${L.length}</small></div>
    <button class="chapgo" data-act="chap" data-v="${at}">${chapScene(pet, at, true)}<span class="grow">${neu >= 0 ? `<span class="newtag">Nouveau</span>` : ""}<b>Chapitre ${at + 1} · ${esc(L[at].title)}</b><small>${neu >= 0 ? "À lire maintenant" : "Relire son histoire"}</small></span><span class="nchev" aria-hidden="true">›</span></button>
    ${next ? `<p class="note">${I.lock} <span><b>Chapitre ${L.indexOf(next) + 1}.</b> ${fr(next.why)}</span></p>` : `<p class="note">Tu connais toute son histoire.</p>`}</section>`;
}

/* ---------- 2) toucher son familier : il réagit avec ses vraies expressions ---------- */
const CARESSE = [["joie", { mood: "joy" }], ["malin", { fine: "malin" }], ["surprise", { fine: "surprise" }], ["joie", { mood: "joy" }], ["boude", { fine: "boude" }], ["dodo", { fine: "dodo" }]];
const CARESSE_DIT = { surprise: ["Oh ! Je ne t'avais pas entendu.", "Hein ? Quoi ? Où ça ?"], boude: ["Bon. Ça fait beaucoup de chatouilles.", "Je réfléchissais, moi."], dodo: ["Zzz… cinq minutes…", "Je ferme juste un œil. Ou deux."] };
function caresse() {
  const pet = store.profile.pet, S = SPECIES[pet.species], stage = document.querySelector(".dexcard .stage"), say = document.getElementById("petsay"); if (!stage || !say) return;
  const T = store.profile.tuto; if (T && !(T.seen || {}).caresse) { (T.seen = T.seen || {}).caresse = true; save(); }
  const n = ui.caresse = (ui.caresse || 0) + 1, [m, o] = CARESSE[(n - 1) % CARESSE.length], pool = m === "malin" ? [S.quote] : CARESSE_DIT[m] || S.lines.hello;
  const show = () => { if (!stage.isConnected || ui.caresse !== n) return; stage.innerHTML = petSVG(pet, o); stage.classList.remove("hop"); void stage.offsetWidth; stage.classList.add("hop"); say.innerHTML = `« ${fr(pool[Math.floor((n - 1) / CARESSE.length) % pool.length])} »`; };
  const name = illusName(pet, o); buzz(12);
  illusPret(pet, CARESSE.map(c => c[1]));
  if (!name) return show();
  const img = new Image(); img.onload = img.onerror = show; img.src = illusURL(name, chOn(pet)); // l'image est prête avant d'être montrée : pas de vignette vide
}

/* ---------- 3) la carte à deux ---------- */
const CARTE_N = 12;
// contour, relief et trajet tirés de l'espèce et du numéro de la carte : toujours les mêmes pour un même familier
function cartePts(sp, no) {
  const r = rng("carte|" + sp + "|" + no), w = r() * 6;
  return Array.from({ length: CARTE_N }, (_, i) => [50 + i * 18.2 + (r() - .5) * 7, 90 + Math.sin(i * .95 + w) * 24 + (r() - .5) * 12]);
}
let carteId = 0;
function carteSVG(sp, no, n) {
  const r = rng("terre|" + sp + "|" + no), P = cartePts(sp, no), col = TYPES[SPECIES[sp].type].color, id = "ca" + (++carteId), f = v => v.toFixed(1);
  // une côte irrégulière : une ellipse déformée par quelques ondes
  const coast = (cx, cy, rx, ry, k, amp) => { const h = [2, 3, 5, 8, 13].map((q, i) => [q, r() * 6.3, amp / (1 + i * .55)]);
    return "M" + Array.from({ length: k }, (_, i) => { const t = i / k * Math.PI * 2, q = 1 + h.reduce((m, [a, ph, am]) => m + Math.sin(t * a + ph) * am, 0); return f(cx + Math.cos(t) * rx * q) + " " + f(cy + Math.sin(t) * ry * q); }).join("L") + "Z"; };
  const land = coast(150, 90, 118, 55, 90, .085), isles = coast(28, 30, 13, 8, 30, .13) + coast(262, 24, 17, 9, 30, .13) + coast(268, 154, 12, 7, 30, .13);
  const free = []; for (let t = 0; t < 400 && free.length < 15; t++) { const a = r() * 6.3, q = Math.sqrt(r()) * .74, x = 150 + Math.cos(a) * 118 * q, y = 90 + Math.sin(a) * 55 * q; // relief et bois, à l'écart du trajet
    if (P.every(p => Math.hypot(p[0] - x, p[1] - y) > 13) && free.every(p => Math.hypot(p[0] - x, p[1] - y) > 17)) free.push([x, y]); }
  const hill = free.slice(0, 8).map(([x, y]) => `M${f(x - 7)} ${f(y + 5)}L${f(x - 1)} ${f(y - 6)}L${f(x + 5)} ${f(y + 5)}M${f(x + 2)} ${f(y)}L${f(x + 5)} ${f(y - 3)}L${f(x + 9)} ${f(y + 5)}`).join("");
  const wood = free.slice(8).map(([x, y]) => [[-5, 2], [4, 3], [0, -4]].map(([u, v]) => `<circle cx="${f(x + u)}" cy="${f(y + v)}" r="3.6"/>`).join("")).join("");
  const waves = Array.from({ length: 9 }, (_, i) => { const x = 14 + (i * 67 + r() * 20) % 270, y = i % 2 ? 12 + r() * 14 : 156 + r() * 12; return `M${f(x)} ${f(y)}q4 -4 8 0q4 4 8 0`; }).join("");
  const rx = 95 + r() * 110, river = `M${f(rx)} 30q${f(14 - r() * 28)} 26 ${f(6 - r() * 12)} 52t${f(20 - r() * 40)} 70`;
  const done = P.slice(0, n), all = n >= CARTE_N, terre = `color-mix(in srgb,${col} 34%,#FBEFD3)`, bois = `color-mix(in srgb,${col} 62%,#4F6B3A)`;
  const draw = c => `<path d="${land}${isles}" fill="${c.land}" stroke="${c.ink}" stroke-width="2.2" stroke-linejoin="round"/><g clip-path="url(#${id}t)"><path d="${river}" fill="none" stroke="${c.water}" stroke-width="3.4" stroke-linecap="round"/></g><path d="${hill}" fill="none" stroke="${c.ink}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><g fill="${c.wood}">${wood}</g><path d="${waves}" fill="none" stroke="${c.water}" stroke-width="1.6" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 300 176" aria-hidden="true"><defs><clipPath id="${id}t"><path d="${land}"/></clipPath><clipPath id="${id}">${all ? `<rect width="300" height="176"/>` : done.map(p => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="34"/>`).join("") || `<rect width="0" height="0"/>`}</clipPath></defs>
    <rect width="300" height="176" fill="#F6ECD6"/><g opacity=".5">${draw({ land: "none", ink: "#C9B894", water: "#DACDB0", wood: "#E0D3B6" })}</g>
    <g clip-path="url(#${id})"><rect width="300" height="176" fill="#CFE8EC"/>${draw({ land: terre, ink: "#5B4A33", water: "#6FB4CE", wood: bois })}</g>
    ${done.length > 1 ? `<polyline points="${done.map(p => f(p[0]) + "," + f(p[1])).join(" ")}" fill="none" stroke="#B97A08" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 5"/>` : ""}
    ${P.map((p, i) => i < n ? `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="5.4" fill="#FFC24A" stroke="#5B4A33" stroke-width="1.8" ${i === n - 1 ? 'class="capt"' : ""}/>` : `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="3" fill="#F6ECD6" stroke="#A8966F" stroke-width="1.6"/>`).join("")}</svg>`;
}
const filOf = sp => petXPOf(sp).fil || 0;
// carte en cours : une carte finie reste affichée jusqu'au souvenir suivant
function carteState(sp) { const n = filOf(sp), full = n > 0 && n % CARTE_N === 0; return { n, no: full ? n / CARTE_N - 1 : Math.floor(n / CARTE_N), at: full ? CARTE_N : n % CARTE_N, full, done: Math.floor(n / CARTE_N) }; }

/* une question tirée d'un souvenir (store.learned) ; null si ce souvenir ne se demande pas bien (distances, listes, anagrammes…) */
const MEMO_CLUE = { quisuisje: "De qui ou de quoi parle-t-on ?", motdujour: "Quel est ce mot ?", piste: "Quel est ce lieu ?" };
function memoAsk(l, all, seed) {
  const r = rng(seed + (l.t || "") + (l.f || "")), pick = (list, ok) => shuffle([...new Set(list)].filter(x => x && x !== ok), r).slice(0, 2), done = (q, ok, bad, big) => (ok && bad.length === 2 ? { q, big: big || "", ok, bad, f: l.f || "", key: (l.t || "") + "|" + (l.f || "") } : null);
  if (l.q && Array.isArray(l.o)) return done(l.q, l.a, pick(l.o, l.a), l.b);
  const caps = () => { const c = COUNTRIES.find(x => x.cap === cap), near = COUNTRIES.filter(x => x.cap && x.cap !== cap && (!c || contGroup(x) === contGroup(c))); return pick(near.map(x => x.cap), cap); };
  let m, cap;
  if (/^Capitale d/.test(l.t || "") && l.f) { cap = l.f; return done(l.t + " ?", cap, caps()); }
  if ((m = /^capitale (.+)$/.exec(l.f || ""))) { cap = m[1]; return done(`Quelle est la capitale de ce pays : ${l.t} ?`, cap, caps()); }
  if (l.m === "frise" && (m = /^(.+) \((\d{3,4})\)$/.exec(l.t || ""))) { const y = +m[2]; return done(`En quelle année ? ${m[1]}`, m[2], pick([-1, 1].map(s => String(Math.min(2025, y + s * (6 + Math.floor(r() * Math.max(8, (2026 - y) / 6)))))), m[2])); }
  if (MEMO_CLUE[l.m] && l.f && !norm(l.f).includes(norm(l.t))) return done(MEMO_CLUE[l.m], l.t, pick(all.filter(x => x.m === l.m).map(x => x.t), l.t), l.f);
  return null;
}
// trois souvenirs : d'abord ceux des jours passés jamais retrouvés, puis les plus anciennement retrouvés
function memoPick(k, sp) {
  const L = store.learned || [], seen = new Set();
  const list = L.map(l => ({ l, q: memoAsk(l, L, k + sp) })).filter(x => x.q && !(x.l.r && diffDays(x.l.r, k) < 5));
  const rank = x => (x.l.d < k ? 0 : 1) * 1e4 + (x.l.r ? 5000 - Math.min(400, diffDays(x.l.r, k)) : 0) + hashSeed(k + x.q.key) % 1000;
  return list.sort((a, b) => rank(a) - rank(b)).filter(x => { const u = x.q.q + x.q.big + "|" + x.q.ok; if (seen.has(u)) return false; seen.add(u); return true; }).slice(0, 3).map(x => ({ ...x.q, order: shuffle([0, 1, 2], rng(k + x.q.key)) }));
}
/* état du rendez-vous du jour : "fait", "suite" (commencé), "pret", "jouer" (pas encore joué aujourd'hui avec lui), "peu" (pas assez de souvenirs) */
function memoState() {
  const k = today(), pet = store.profile.pet, M = store.memo;
  if (M && M.d === k) return M.a.length >= M.qs.length ? "fait" : M.sp === pet.species ? "suite" : "ailleurs";
  if (!(petXPOf(pet.species).days || []).includes(k)) return "jouer";
  return memoPick(k, pet.species).length === 3 ? "pret" : "peu";
}
function memoStart() {
  const k = today(), sp = store.profile.pet.species, s = memoState();
  if (s === "pret") { store.memo = { d: k, sp, qs: memoPick(k, sp), a: [], n0: filOf(sp) }; save(); }
  else if (s !== "suite") return;
  illusPret(store.profile.pet, [{ mood: "joy" }, { fine: "surprise" }, { fine: "malin" }]);
  ui.memoShow = false; if (ui.view !== "memo") ui.memoFrom = ui.view === "group" ? "group" : "pet"; go("memo");
}
function memoAnswer(v) {
  const M = store.memo; if (!M || ui.memoShow || M.a.length >= M.qs.length || !Number.isInteger(v)) return;
  const q = M.qs[M.a.length], ok = v === 0; M.a.push(v); ui.memoShow = true;
  if (ok) { petXPOf(M.sp).fil = filOf(M.sp) + 1; const l = (store.learned || []).find(x => (x.t || "") + "|" + (x.f || "") === q.key); if (l) l.r = M.d; }
  save(); if (srvOn()) srvPushPet(); buzz(ok ? 12 : [30, 40, 30]);
  announce(ok ? "Oui, c'est ça. Un point de la carte réapparaît." : `C'était ${q.ok}.`); render();
}
function vMemo() {
  const M = store.memo, pet = store.profile.pet; if (!M || M.d !== today() || M.sp !== pet.species) return vPet();
  const shown = ui.memoShow, i = shown ? M.a.length - 1 : M.a.length, end = !shown && M.a.length >= M.qs.length, C = carteState(M.sp), good = M.a.filter(v => v === 0).length;
  const say = (o, txt) => `<div class="mesay"><span class="mpet">${petSVG(pet, { head: true, ...o })}</span><p role="status"><b>${esc(petName(pet))}</b>${txt}</p></div>`;
  const top = `<div class="rowtop">${backBtn()}<span class="kicker">Vos souvenirs</span><span class="num mcount">${end ? "" : `${i + 1}/${M.qs.length}`}</span></div>`;
  const map = `<div class="mcarte" role="img" aria-label="Sa carte : ${C.at} points retrouvés sur ${CARTE_N}">${carteSVG(M.sp, C.no, C.at)}</div>`;
  if (end) {
    const full = C.full && filOf(M.sp) > M.n0;
    return `${top}${map}
      ${say(good ? { mood: "joy" } : { fine: "malin" }, full ? "La carte est entière. On l'a redessinée tous les deux, trait par trait." : good === 3 ? "Trois souvenirs, et pas un trait de travers." : good ? "On s'est rappelé l'essentiel. Le reste reviendra un autre jour." : "Tout est encore là, un peu pâle. On y repassera ensemble.")}
      <div class="mres"><b>${full ? `Carte n° ${C.done} terminée` : `+${good} point${good > 1 ? "s" : ""} sur sa carte`}</b><span>${full ? "Au prochain souvenir, vous en commencez une nouvelle." : `Encore ${CARTE_N - C.at} pour la terminer.`}</span></div>
      ${full ? `<p class="mfrag">${fr(LATE_FRAGMENTS[(C.done - 1) % LATE_FRAGMENTS.length])}</p>` : ""}
      <button class="btn" data-act="back">Terminer</button><p class="note center">Prochains souvenirs demain, après ton jeu.</p>`;
  }
  const q = M.qs[i], v = M.a[i];
  return `${top}${map}
    ${shown ? say(v === 0 ? { mood: "joy" } : { fine: "surprise" }, v === 0 ? "Oui ! Regarde, un point est revenu." : "Je l'avais oublié aussi. Maintenant, on le sait tous les deux.") : say({}, i === 0 ? "On a appris ça ensemble. Tu te souviens ?" : "Et celui-là ?")}
    <div class="mq">${q.big ? `<p class="mbig ${q.big.length > 14 ? "long" : ""}">${fr(q.big)}</p>` : ""}<h1 class="qtitle">${fr(q.q)}</h1></div>
    <div class="opts">${q.order.map((o, pos) => { const cls = shown ? (o === 0 ? "ok" : v === o ? "bad" : "") : "";
      return `<button class="opt ${cls}" data-act="memorep" data-v="${o}" ${shown ? "disabled" : ""}><span class="k">${"ABC"[pos]}</span><span class="tx">${fr(o === 0 ? q.ok : q.bad[o - 1])}</span>${cls === "ok" ? `<span class="mk" aria-hidden="true">✓</span><span class="sr">Bonne réponse</span>` : cls === "bad" ? `<span class="mk" aria-hidden="true">✗</span><span class="sr">Ta réponse, fausse</span>` : ""}</button>`; }).join("")}</div>
    ${shown ? `${q.f && q.f !== q.ok && q.f !== q.big ? `<p class="mfact">${fr(q.f)}</p>` : ""}<button class="btn" data-act="memonext">${M.a.length >= M.qs.length ? "Voir sa carte" : "Suivant"}</button>` : `<p class="note center">Sans chrono et sans points.</p>`}`;
}
// bloc de la fiche : la carte et le rendez-vous du jour
function vCarteCard(pet) {
  const C = carteState(pet.species), s = memoState();
  const txt = { fait: "C'est fait pour aujourd'hui. La suite demain, après ton jeu.", ailleurs: "Tu as déjà partagé tes souvenirs du jour avec un autre familier.", jouer: "Joue ton jeu du jour avec lui : vous vous souviendrez ensemble de ce que tu as appris.", peu: "Il vous faut encore quelques souvenirs. Ils viennent des jeux où l'on apprend une réponse." }[s];
  return `<section class="lien" aria-label="Votre carte"><div class="lhead"><h2>Votre carte</h2><small>${C.at} sur ${CARTE_N}${C.done ? ` · ${C.done} terminée${C.done > 1 ? "s" : ""}` : ""}</small></div>
    <div class="mcarte" role="img" aria-label="${C.at} points retrouvés sur ${CARTE_N}">${carteSVG(pet.species, C.no, C.at)}</div>
    ${txt ? `<p class="note">${txt}</p>` : `<p class="note">Un souvenir retrouvé, un point qui revient.</p><button class="btn" data-act="memo"><span class="stack">${s === "suite" ? "Reprendre vos souvenirs" : "Se souvenir ensemble"}<small>3 questions sur ce que tu as appris</small></span></button>`}</section>`;
}
// une seule invitation à la fois sous la phrase du familier : le chapitre à lire, sinon les souvenirs du jour
function lienInvite(pet) {
  if (!(petProg(pet.species).games > 0)) return ""; // pas avant la première partie
  const c = chapNew(pet); if (c >= 0) return `<button class="smallbtn pinvite" data-act="chap" data-v="${c}">Lire son chapitre ${c + 1}</button>`;
  const s = memoState(); return s === "pret" || s === "suite" ? `<button class="smallbtn pinvite" data-act="memo">${s === "suite" ? "Reprendre vos souvenirs" : "Se souvenir ensemble"}</button>` : "";
}
// barre de la fiche : la prochaine chose que vous gagnez à jouer ensemble
function lienNext(pet) {
  const g = petProg(pet.species).games || 0, S = SPECIES[pet.species], m = stageMax(pet.species), step = [[m > 1 ? 0 : EVO_NEED[1].v, `Évolution en ${S.names[1]}`], [m > 2 ? 0 : EVO_NEED[2].v, `Évolution en ${S.names[2]}`], ...STORY_NEED.map((n, i) => [n.v, `Chapitre ${i + 4} : ${STORY_TITLES[i]}`]), ...LATE_NEED.map((n, i) => [n.v, `Chapitre ${i + 7} : ${LATE_TITLES[i]}`])].find(x => g < x[0]);
  if (!step) return `<div class="lnext"><b>${g} parties ensemble</b></div>`;
  const left = step[0] - g;
  return `<div class="lnext"><span><b>${esc(step[1])}</b><small>encore ${left} partie${left > 1 ? "s" : ""}</small></span><div class="bar" role="progressbar" aria-label="${esc(step[1])}" aria-valuemin="0" aria-valuemax="${step[0]}" aria-valuenow="${g}"><i style="width:${Math.round(g / step[0] * 100)}%"></i></div><small>${g} partie${g > 1 ? "s" : ""} ensemble${filOf(pet.species) ? ` · ${filOf(pet.species)} souvenir${filOf(pet.species) > 1 ? "s" : ""} retrouvé${filOf(pet.species) > 1 ? "s" : ""}` : ""}</small></div>`;
}
// carte de fin de partie : un chapitre vient de s'ouvrir
const chapUnlockCard = i => { const c = petChapters(store.profile.pet)[i]; return c ? `<button class="unlock chapun" data-g="tochap" data-v="${i}"><span class="medal">${I.book(30)}</span><div><span class="mono">Nouveau chapitre</span><b>${esc(c.title)}</b><span class="usub">Touche pour lire la suite de son histoire</span></div></button>` : ""; };
