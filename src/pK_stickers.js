/* =================== AUTOCOLLANTS ANIMÉS ET GIF POUR LE CHAT ===================
   1) Autocollants : catalogue intégré (v38 : une soixantaine, rangés par thèmes). Le familier de l'expéditeur joue une émotion,
      animée en CSS (aucune image externe, aucune clé, marche hors ligne). Un autocollant est un message ordinaire dont le texte
      est « ::s:<id> » ; chaque téléphone le dessine avec le familier de l'auteur.
   2) GIF (Giphy) : onglet « GIF » avec recherche, actif seulement si GIPHY_KEY est renseignée (clé publique par conception, comme
      celle de Supabase, à créer sur developers.giphy.com). Un GIF est un message « ::g:<identifiant Giphy> » ; les images viennent de
      media.giphy.com. Seuls les profils en ligne l'utilisent. Seuls les GIF classés « pg » sont proposés. */
const GIPHY_KEY = "H9BpKyAedVHMXt3CqpZS60KsdpXFKvus"; // clé Giphy du propriétaire (publique par conception) ; vide = pas d'onglet GIF
const STICKERS = [
  // joie
  { id: "bravo", cat: "joie", label: "Bravo !", ico: "👏", mood: "joy", anim: "bounce" },
  { id: "gg", cat: "joie", label: "GG !", ico: "🏆", mood: "joy", anim: "pulse" },
  { id: "fete", cat: "joie", label: "On fête ça", ico: "🎉", mood: "joy", anim: "bounce" },
  { id: "top", cat: "joie", label: "Top !", ico: "👍", mood: "joy", anim: "wiggle" },
  { id: "yes", cat: "joie", label: "Yes !", ico: "✅", mood: "joy", anim: "pop" },
  { id: "danse", cat: "joie", label: "On danse", ico: "💃", mood: "joy", anim: "wiggle" },
  { id: "content", cat: "joie", label: "Content", ico: "😄", mood: "joy", anim: "pulse" },
  { id: "cool", cat: "joie", label: "Trop cool", ico: "😎", mood: "joy", anim: "tilt" },
  { id: "etoile", cat: "joie", label: "Étoile", ico: "⭐", mood: "joy", anim: "pulse" },
  { id: "champion", cat: "joie", label: "Champion", ico: "🥇", mood: "joy", anim: "bounce" },
  { id: "bravoi", cat: "joie", label: "Bien joué", ico: "🤝", mood: "joy", anim: "tilt" },
  { id: "feu", cat: "joie", label: "En feu", ico: "🔥", mood: null, anim: "pulse" },
  // rire
  { id: "rire", cat: "rire", label: "Mort de rire", ico: "😂", mood: "joy", anim: "shake" },
  { id: "haha", cat: "rire", label: "Haha", ico: "😆", mood: "joy", anim: "bounce" },
  { id: "larmes", cat: "rire", label: "Aux larmes", ico: "🤣", mood: "joy", anim: "shake" },
  { id: "clown", cat: "rire", label: "Je fais le clown", ico: "🤡", mood: "joy", anim: "wiggle" },
  { id: "malin", cat: "rire", label: "Petit malin", ico: "😏", mood: null, fine: "malin", anim: "tilt" },
  { id: "oupsrire", cat: "rire", label: "Oups", ico: "🙈", mood: "joy", anim: "pop" },
  { id: "blague", cat: "rire", label: "C'était une blague", ico: "😜", mood: "joy", anim: "wiggle" },
  // idées et surprises
  { id: "wow", cat: "surprise", label: "Wow !", ico: "😮", mood: null, anim: "pop" },
  { id: "choc", cat: "surprise", label: "Choc", ico: "😱", mood: "sad", fine: "surprise", anim: "shake" },
  { id: "tete", cat: "surprise", label: "Incroyable", ico: "🤯", mood: null, anim: "pop" },
  { id: "hmm", cat: "surprise", label: "Hmm…", ico: "🤔", mood: null, anim: "tilt" },
  { id: "idee", cat: "surprise", label: "Idée !", ico: "💡", mood: "joy", anim: "pulse" },
  { id: "cerveau", cat: "surprise", label: "Je réfléchis", ico: "🧠", mood: null, anim: "tilt" },
  { id: "loupe", cat: "surprise", label: "J'enquête", ico: "🔎", mood: null, anim: "wiggle" },
  { id: "pasur", cat: "surprise", label: "Pas sûr…", ico: "🤨", mood: null, anim: "tilt" },
  { id: "sanvoix", cat: "surprise", label: "Sans voix", ico: "😶", mood: null, anim: "droop" },
  // humeur (tristesse, colère)
  { id: "aie", cat: "humeur", label: "Aïe", ico: "😢", mood: "sad", anim: "droop" },
  { id: "snif", cat: "humeur", label: "Snif", ico: "🥲", mood: "sad", anim: "droop" },
  { id: "pleure", cat: "humeur", label: "Je pleure", ico: "😭", mood: "sad", anim: "shake" },
  { id: "rate", cat: "humeur", label: "Raté", ico: "💔", mood: "sad", anim: "droop" },
  { id: "pluie", cat: "humeur", label: "Journée grise", ico: "🌧️", mood: "sad", anim: "droop" },
  { id: "argh", cat: "humeur", label: "Argh !", ico: "😤", mood: "sad", fine: "boude", anim: "shake" },
  { id: "grr", cat: "humeur", label: "Grr", ico: "😠", mood: "sad", fine: "boude", anim: "shake" },
  { id: "diable", cat: "humeur", label: "Vengeance", ico: "😈", mood: null, fine: "malin", anim: "wiggle" },
  { id: "fatigue", cat: "humeur", label: "Fatigué", ico: "🥱", mood: "sad", fine: "dodo", anim: "droop" },
  // amour et merci
  { id: "amour", cat: "amour", label: "Merci", ico: "❤️", mood: "joy", anim: "pulse" },
  { id: "bisou", cat: "amour", label: "Bisou", ico: "😘", mood: "joy", anim: "pop" },
  { id: "calin", cat: "amour", label: "Câlin", ico: "🤗", mood: "joy", anim: "bounce" },
  { id: "coeur", cat: "amour", label: "Je t'adore", ico: "💖", mood: "joy", anim: "pulse" },
  { id: "merci2", cat: "amour", label: "Merci beaucoup", ico: "🙏", mood: "joy", anim: "tilt" },
  { id: "courage", cat: "amour", label: "Courage !", ico: "💪", mood: "joy", anim: "pulse" },
  { id: "desole", cat: "amour", label: "Désolé", ico: "🥺", mood: "sad", anim: "droop" },
  // salutations
  { id: "salut", cat: "salut", label: "Salut", ico: "👋", mood: "joy", anim: "wiggle" },
  { id: "coucou", cat: "salut", label: "Coucou", ico: "🙋", mood: "joy", anim: "bounce" },
  { id: "bonjour", cat: "salut", label: "Bonjour", ico: "☀️", mood: "joy", anim: "pulse" },
  { id: "bye", cat: "salut", label: "À demain", ico: "🫡", mood: "joy", anim: "tilt" },
  { id: "nuit", cat: "salut", label: "Bonne nuit", ico: "🌙", mood: null, fine: "dodo", anim: "droop" },
  { id: "dodo", cat: "salut", label: "Dodo", ico: "😴", mood: null, fine: "dodo", anim: "droop" },
  { id: "bienvenue", cat: "salut", label: "Bienvenue !", ico: "🎈", mood: "joy", anim: "bounce" },
  // jeu
  { id: "pret", cat: "jeu", label: "Prêt ?", ico: "🚀", mood: null, anim: "pop" },
  { id: "facile", cat: "jeu", label: "Trop facile", ico: "😌", mood: "joy", anim: "tilt" },
  { id: "dur", cat: "jeu", label: "Trop dur", ico: "🥵", mood: "sad", anim: "shake" },
  { id: "savais", cat: "jeu", label: "Je le savais", ico: "😉", mood: "joy", fine: "malin", anim: "wiggle" },
  { id: "piege", cat: "jeu", label: "Question piège", ico: "🪤", mood: null, anim: "pop" },
  { id: "boussole", cat: "jeu", label: "Boussoles !", ico: "🧭", mood: "joy", anim: "pulse" },
  { id: "podium", cat: "jeu", label: "Sur le podium", ico: "🏅", mood: "joy", anim: "bounce" },
  { id: "temps", cat: "jeu", label: "Plus de temps", ico: "⏱️", mood: "sad", fine: "surprise", anim: "shake" },
  { id: "triche", cat: "jeu", label: "Tu as triché ?", ico: "🕵️", mood: null, fine: "malin", anim: "tilt" },
  { id: "revanche", cat: "jeu", label: "Revanche !", ico: "⚔️", mood: null, anim: "wiggle" },
  { id: "monde", cat: "jeu", label: "Le monde entier", ico: "🌍", mood: "joy", anim: "pulse" },
  { id: "serie", cat: "jeu", label: "Ma série continue", ico: "📅", mood: "joy", anim: "pop" },
  // vie de tous les jours
  { id: "cafe", cat: "vie", label: "Un café ?", ico: "☕", mood: null, anim: "tilt" },
  { id: "miam", cat: "vie", label: "Miam", ico: "😋", mood: "joy", anim: "wiggle" },
  { id: "pizza", cat: "vie", label: "Pizza ?", ico: "🍕", mood: "joy", anim: "bounce" },
  { id: "sport", cat: "vie", label: "Sport", ico: "🏃", mood: "joy", anim: "bounce" },
  { id: "soleil", cat: "vie", label: "Grand soleil", ico: "🌞", mood: "joy", anim: "pulse" },
  { id: "musique", cat: "vie", label: "Musique", ico: "🎵", mood: "joy", anim: "wiggle" },
  { id: "film", cat: "vie", label: "Soirée ciné", ico: "🍿", mood: "joy", anim: "pop" },
  { id: "bureau", cat: "vie", label: "Au boulot", ico: "💻", mood: null, anim: "tilt" }
];
const stickerOf = text => { const m = /^::s:([a-z0-9]+)$/.exec(text || ""); return m && STICKERS.some(s => s.id === m[1]) ? m[1] : null; };
const gifOf = text => { const m = /^::g:([A-Za-z0-9]{5,32})$/.exec(text || ""); return m ? m[1] : null; };
const gifUrl = id => `https://media.giphy.com/media/${id}/200w.gif`;
const msgKind = text => (stickerOf(text) ? "sticker" : gifOf(text) ? "gifmsg" : "");
/* ---------- les douze émotions (v167) ----------
   Une petite scène par émotion : ton familier passe d'un visage à un autre (ses dessins habituels, cadrés sur la tête), puis un accessoire arrive.
   Les identifiants existaient déjà : un téléphone pas encore à jour sait les afficher, et les anciens autocollants gardent leur texte.
   [nom, visage de départ, visage d'arrivée, geste, accessoire, fond] ; "" = visage de tous les jours. */
const EMOS = {
  champion: ["Gagné", "surprise", "joie", "saut", "couronne", "#FFD67A"], facile: ["Trop facile", "dodo", "malin", "doux", "coche", "#9ADFC6"],
  revanche: ["Revanche", "boude", "malin", "fonce", "drapeau", "#F7A48B"], amour: ["Merci", "", "joie", "doux", "coeurs", "#F9BAD0"],
  rate: ["Raté", "surprise", "triste", "tombe", "nuage", "#B9C3D9"], aie: ["Si près", "joie", "triste", "tombe", "cible", "#F2CDA0"],
  tete: ["Impossible", "", "surprise", "trem", "excl", "#F6A79B"], grr: ["Grr", "triste", "boude", "trem", "gribouille", "#E8917F"],
  bravoi: ["Bien joué", "surprise", "joie", "saut", "etoiles", "#A8D98C"], courage: ["Courage", "malin", "", "saut", "fanion", "#8FCBEA"],
  choc: ["Quoi\u00a0?", "", "surprise", "recul", "question", "#B7A8F2"], bye: ["À demain", "", "dodo", "doux", "lune", "#5B50A8"]
};
const EMO_RANGS = { gagne: ["Quand ça gagne", ["champion", "facile", "revanche", "amour"]], perd: ["Quand ça perd", ["rate", "aie", "tete", "grr"]], autres: ["Pour les autres", ["bravoi", "courage", "choc", "bye"]] };
const EMO_GESTE = { bounce: "saut", pulse: "doux", wiggle: "doux", pop: "saut", tilt: "doux", shake: "trem", droop: "tombe" }; // anciens autocollants
const EMO_T = 'stroke="#29212F" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
const emoEtoile = (x,y,r,f)=> `<path d="${Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.48:r;return(i?"L":"M")+(x+q*Math.cos(a)).toFixed(1)+" "+(y+q*Math.sin(a)).toFixed(1)}).join("")}Z" fill="${f}" ${EMO_T}/>`;
const emoCoeur = (x,y,s,f)=> `<path d="M${x} ${y+6*s}C${x-11*s} ${y-1*s} ${x-7*s} ${y-10*s} ${x} ${y-4*s}C${x+7*s} ${y-10*s} ${x+11*s} ${y-1*s} ${x} ${y+6*s}Z" fill="${f}" ${EMO_T}/>`;
// dessinés dans le repère de la vignette ; h : le sommet de la tête (x, h)
const EMO_ACC = {
 couronne:h => `<g class="eP chute"><path d="M${h.x-15} ${h.h+3}l-3-17 9 7 9-12 9 12 9-7-3 17z" fill="#FFC24A" ${EMO_T}/><circle cx="${h.x}" cy="${h.h-2}" r="2.2" fill="#E2589F"/></g>`,
 coche:()=> `<g class="eP"><circle cx="99" cy="30" r="13" fill="#7FD6B4" ${EMO_T}/><path d="M93 30l4.5 5 8-9.500" fill="none" ${EMO_T} stroke-width="3.6"/></g>`,
 drapeau:()=> `<g class="eP drap"><path d="M104 80V10" ${EMO_T} stroke-width="3.6" fill="none"/><path d="M104 11c7-5 12 4 20 0v18c-8 4-13-5-20 0z" fill="#E5483A" ${EMO_T}/></g>`,
 coeurs:()=> `<g class="eP monte">${emoCoeur(98,34,1.5,"#E2589F")}${emoCoeur(20,30,1.05,"#FF8FB8")}${emoCoeur(108,10,.85,"#FF8FB8")}</g>`,
 nuage:()=> `<g class="eP"><path d="M78 22a10 10 0 0 1 4-19 13 13 0 0 1 24 2 8.500 8.500 0 0 1 3 17z" fill="#8D93A8" ${EMO_T}/></g><g stroke="#4AA3D8" stroke-width="3.4" stroke-linecap="round"><path class="ePl" d="M84 29l-2 7"/><path class="ePl" d="M95 31l-2 7"/><path class="ePl" d="M106 29l-2 7"/></g>`,
 cible:()=> `<g class="eP"><circle cx="99" cy="28" r="16" fill="#fff" ${EMO_T}/><circle cx="99" cy="28" r="9.500" fill="#E5483A"/><circle cx="99" cy="28" r="4" fill="#fff"/></g><g class="eP fleche"><path d="M108 21L124 3" fill="none" ${EMO_T} stroke-width="3.6"/><path d="M117 11l1-9 5-5 1 7 7 1-5 5z" fill="#7FD6B4" ${EMO_T}/></g>`,
 excl:()=> `<g class="eP" fill="#E5483A" ${EMO_T}><path d="M90 8l11-2-3 24-6 .500z"/><circle cx="95.500" cy="38" r="4"/><path d="M106 10l11 1-6 22-6-1z"/><circle cx="107" cy="41" r="4"/></g>`,
 gribouille:()=> `<g class="eP"><path d="M86 26c-4-12 14-22 24-13s2 24-9 22-9-15 1-16 11 9 4 11" fill="none" stroke="#29212F" stroke-width="4" stroke-linecap="round"/></g>`,
 etoiles:()=> `<g class="eP monte">${emoEtoile(100,28,14,"#FFC24A")}${emoEtoile(18,34,9,"#FFE08A")}${emoEtoile(84,4,7,"#FFE08A")}</g>`,
 fanion:()=> `<g class="eP drap"><path d="M20 84L14 14" ${EMO_T} stroke-width="3.6" fill="none"/><path d="M14 15l27 8-25 12z" fill="#FFC24A" ${EMO_T}/></g>`,
 question:()=> `<g class="eP"><path d="M89 18c0-17 26-16 25 1 0 9-9 9-10 16h-8c0-11 9-11 9-17 0-5-7-5-8 1z" fill="#fff" ${EMO_T}/><circle cx="100" cy="43" r="4.300" fill="#fff" ${EMO_T}/></g>`,
 lune:()=> `<g class="eP"><path d="M104 8a15 15 0 1 0 13 23 13 13 0 0 1-13-23z" fill="#FFE08A" ${EMO_T}/></g><g class="eP monte"><g><path d="M18 30h9l-9 10h9" fill="none" stroke="#29212F" stroke-width="7.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 30h9l-9 10h9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g><g><path d="M30 12h7.2l-7.2 8.0h7.2" fill="none" stroke="#29212F" stroke-width="7.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 12h7.2l-7.2 8.0h7.2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></g>`};
let emoN = 0;
const emoVis = v => ({ mood: { joie: "joy", triste: "sad" }[v] || null, fine: /^(surprise|malin|boude|dodo)$/.test(v) ? v : undefined, noFX: true, noacc: true });
const emoCorps = (pet, v) => creatureSVG(pet, emoVis(v)).svg.replace(/<ellipse[^>]*fill="#000"[^>]*\/>/, "");
const emoBox = (pet, v) => ILLUS[illusName(pet, emoVis(v))] || [6, 0, 108, 114, 60, 45, 22]; // cadre de l'image, puis centre et rayon de la tête
const emoEnvers = (pet, v) => pet.species === "colibri" && v === "joie"; // sa joie est un looping, dessiné tête en bas : on le remet à l'endroit
function emoPose(pet, v) { // toutes les têtes à la même taille et à la même place ; un familier couché descend au bas du cercle
  const [, y, , h, hx, hy, hr] = emoBox(pet, v), k = Math.min(25 / hr, 1.75), cy = Math.min(v === "dodo" ? 78 : 62, Math.max(50, 106 - (y + h - hy) * k));
  if (emoEnvers(pet, v)) return { t: `translate(60 50) scale(${k.toFixed(3)}) rotate(180) translate(${-hx} ${-hy})`, x: 60, h: 24 };
  return { t: `translate(${(60 - hx * k).toFixed(1)} ${(cy - hy * k).toFixed(1)}) scale(${k.toFixed(3)})`, x: 60, h: Math.max(4, cy - Math.min(hr * k * 1.02, (hy - y) * k)) };
}
function emoDe(id, pet) { const e = EMOS[id]; return e && id === "courage" && pet.species === "koala" && stageOf(pet) < 3 ? [e[0], "joie", "malin", ...e.slice(3)] : e; } // le jeune koala dort dans son dessin habituel
function stickerHTML(id, pet, go) { // go : la scène se joue ; sinon, sa dernière image
  const s = STICKERS.find(x => x.id === id); if (!s) return "";
  const [lab, a, b, geste, acc, fond] = emoDe(id, pet) || [s.label, "", s.fine || { joy: "joie", sad: "triste" }[s.mood] || "", EMO_GESTE[s.anim] || "doux", "", "#DDD6F3"], B = emoPose(pet, b), c = "emo" + (++emoN), t = go && ui.gpGoT ? Math.round(ui.gpGoT - performance.now()) : 0;
  return `<span class="emo${go ? " go" : ""}" role="img" aria-label="${esc(lab)}"${t ? ` style="--t:${t}ms"` : ""}><svg viewBox="0 -6 122 122" aria-hidden="true"><defs><clipPath id="${c}"><path d="M14 64a46 46 0 0 0 92 0c0-10-4-18-6-26C96 6 84-14 60-14S24 6 20 38c-2 8-6 16-6 26z"/></clipPath></defs><circle cx="60" cy="64" r="46" fill="${fond}" ${EMO_T}/><g clip-path="url(#${c})"><g class="eA ${geste}">${go && EMOS[id] ? `<g class="eU"><g transform="${emoPose(pet, a).t}">${emoCorps(pet, a)}</g></g>` : ""}<g class="${EMOS[id] ? "eV" : ""}"><g transform="${B.t}">${emoCorps(pet, b)}</g></g></g></g><path d="M14 64a46 46 0 0 0 92 0" fill="none" ${EMO_T}/>${acc ? EMO_ACC[acc](B) : ""}</svg><b>${esc(lab)}</b></span>`;
}
// les deux visages sont chargés avant de jouer la scène ; on n'attend jamais plus d'une seconde et demie
function emoPret(id, pet) {
  const e = emoDe(id, pet); if (!e) return Promise.resolve();
  const L = [e[1], e[2]].flatMap(v => [...emoCorps(pet, v).matchAll(/href="([^"]+\.webp[^"]*)"/g)].map(m => { const i = new Image(); i.src = m[1]; return i.decode().catch(() => {}); }));
  return Promise.race([Promise.all(L), new Promise(r => setTimeout(r, 1500))]);
}
// le visage du familier pour une réaction ; la donnée enregistrée reste l'emoji
const EMO_REACT = { "👍": "", "😂": "joie", "🔥": "malin", "😮": "surprise", "👏": "joie" };
function emoTete(pet, e) { const v = EMO_REACT[e] || "", [, , , , hx, hy, hr] = emoBox(pet, v), r = hr * 1.45; return `<svg viewBox="${[hx - r, hy - r * 1.06, 2 * r, 2 * r].map(f1).join(" ")}" aria-hidden="true">${emoEnvers(pet, v) ? `<g transform="rotate(180 ${hx} ${hy})">${emoCorps(pet, v)}</g>` : emoCorps(pet, v)}</svg>`; }
// la ligne qui va avec ta place du jour passe devant
function emoOrdre() { const me = dayResults(today()).played.find(p => p.me); return !me ? ["autres", "gagne", "perd"] : me.pos === 1 ? ["gagne", "autres", "perd"] : me.pos <= 3 ? ["gagne", "perd", "autres"] : ["perd", "autres", "gagne"]; }
function emoJoue(mid) { ui.gpGo = mid; ui.gpGoT = performance.now(); clearTimeout(emoJoue.t); emoJoue.t = setTimeout(() => { ui.gpGo = null; ui.gpGoT = 0; }, 4000); } // une seule fois ; un réaffichage reprend la scène où elle en était
// contenu d'une bulle de message : autocollant, GIF ou texte
const msgBody = (e, go) => { const id = stickerOf(e.text), g = gifOf(e.text); return id ? stickerHTML(id, (e.p && e.p.pet) || store.profile.pet, go) : g ? `<img class="gifimg" src="${gifUrl(g)}" alt="GIF" loading="lazy" referrerpolicy="no-referrer">` : esc(e.text); };

/* ---------- panneau : onglets de thèmes + GIF ---------- */
const GIF = { q: "", res: [], busy: false, err: "", cache: {}, t: 0 };
const gifOn = () => !!GIPHY_KEY && srvOn();
const GIF_IDEAS = ["Bravo", "Rire", "Applaudir", "Wow", "Merci", "Triste", "Danse", "Facepalm"];
function stickerPanel() {
  const gif = ui.stkMode === "gif" && gifOn();
  const tb = (a, v, t) => `<button type="button" data-act="${a}" aria-pressed="${gif === v}">${t}</button>`;
  const tete = `<div class="gp-pt" role="group" aria-label="Mimiques ou GIF">${gif ? tb("stkopen", false, "Mimiques") : `<button type="button" aria-pressed="true">Mimiques</button>`}${gifOn() ? (gif ? `<button type="button" aria-pressed="true">GIF</button>` : tb("gifopen", true, "GIF")) : ""}<button type="button" class="stkclose" data-act="stkclose" aria-label="Fermer le panneau">✕</button></div>`;
  if (gif) {
    if (!GIF.res.length && !GIF.busy && !GIF.err) setTimeout(() => gifFetch(GIF.q), 0);
    return `<div class="stkpanel gifmode" role="group" aria-label="Rechercher un GIF">
      ${tete}<div class="stkhead"><div class="gifbar"><input id="gifq" type="search" class="gifq" maxlength="40" placeholder="Chercher un GIF…" aria-label="Chercher un GIF" value="${esc(GIF.q)}" autocomplete="off" enterkeyhint="search"></div>
        <div class="gifideas" role="group" aria-label="Idées de recherche">${GIF_IDEAS.map(w => `<button type="button" class="gifidea ${GIF.q.toLowerCase() === w.toLowerCase() ? "on" : ""}" data-act="gifq" data-v="${esc(w)}">${esc(w)}</button>`).join("")}</div></div>
      <div class="stkscroll"><div class="gifgrid" id="gifgrid">${gifGridHTML()}</div><small class="giphycred">Propulsé par GIPHY · les recherches passent par Giphy</small></div></div>`;
  }
  return `<div class="stkpanel" role="group" aria-label="Mimiques">${tete}<div class="gp-gr">${emoOrdre().map(k => `<h3>${EMO_RANGS[k][0]}</h3><div>${EMO_RANGS[k][1].map(id => `<button type="button" class="stkbtn" data-act="stksend" data-v="${id}" aria-label="Envoyer : ${esc(EMOS[id][0])}">${stickerHTML(id, store.profile.pet)}</button>`).join("")}</div>`).join("")}</div></div>`;
}
function gifGridHTML() {
  if (GIF.busy && !GIF.res.length) return `<p class="note">Recherche…</p>`;
  if (GIF.err) return `<p class="note" role="status">${esc(GIF.err)}</p>`;
  if (!GIF.res.length) return `<p class="note">Aucun GIF trouvé.</p>`;
  return GIF.res.map(g => `<button type="button" class="gifbtn" data-act="gifsend" data-v="${g.id}" aria-label="Envoyer ce GIF : ${esc(g.title || "GIF")}"><img src="${esc(g.t)}" alt="" loading="lazy" referrerpolicy="no-referrer"></button>`).join("");
}
function gifPaint() { const el = document.getElementById("gifgrid"); if (el) el.innerHTML = gifGridHTML(); }
async function gifFetch(q) {
  if (!gifOn()) return;
  const key = String(q || "").trim().toLowerCase();
  if (GIF.cache[key]) { GIF.res = GIF.cache[key]; GIF.err = ""; return gifPaint(); }
  GIF.busy = true; GIF.err = ""; gifPaint();
  try {
    const url = key ? `https://api.giphy.com/v1/gifs/search?api_key=${GIPHY_KEY}&q=${encodeURIComponent(key)}&limit=24&rating=pg&lang=fr` : `https://api.giphy.com/v1/gifs/trending?api_key=${GIPHY_KEY}&limit=24&rating=pg`;
    const c = new AbortController(), t = setTimeout(() => c.abort(), 10000), r = await fetch(url, { signal: c.signal }); clearTimeout(t);
    const j = await r.json();
    GIF.res = (j.data || []).map(x => ({ id: x.id, t: x.images && (x.images.fixed_width_small || x.images.fixed_width || {}).url || "", title: x.title || "" })).filter(g => g.t && /^[A-Za-z0-9]{5,32}$/.test(g.id));
    GIF.cache[key] = GIF.res;
  } catch (e) { GIF.err = "Impossible de charger les GIF pour le moment."; GIF.res = []; }
  GIF.busy = false; gifPaint();
}
document.addEventListener("input", e => { // recherche de GIF : on attend une pause dans la frappe
  if (!e.target || e.target.id !== "gifq") return;
  GIF.q = e.target.value; clearTimeout(GIF.t); GIF.t = setTimeout(() => gifFetch(GIF.q), 450);
});
function sendSticker(id) {
  ui.stickers = false;
  if (srvOn()) { srvSendMessage("::s:" + id, null); render(); return; }
  const k = today(); (store.chat[k] = store.chat[k] || []).push({ from: "me", text: "::s:" + id, at: minutesNow() }); save(); render(); chatToEnd();
}
function sendGif(id) {
  if (!gifOn() || !/^[A-Za-z0-9]{5,32}$/.test(id || "")) return;
  ui.stickers = false; srvSendMessage("::g:" + id, null); render();
}
