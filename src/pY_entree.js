/* ============ ENTRÉE EN JEU : la ligne du méridien ============
   Trois moments, une seule ligne dorée :
   - l'Appel (première ouverture après 14 h 30) : le globe tourne, s'arrête, la ligne s'ouvre sur le jeu du jour ;
   - l'Entrée (« Jouer ») : la ligne naît sous le doigt et s'ouvre ; version courte pour un 2e essai, un rattrapage ou un entraînement ;
   - le Départ (« C'est parti ») : l'écran se relève jusqu'à l'horizon de l'en-tête, l'illustration s'y pose, la ligne des étapes devient celle des trois manches.
   L'écran de lancement (vEntree) est complet et utilisable SANS animation : ce fichier ne fait que le dévoiler. En cas d'erreur, il reste en place.
   Un seul temps t (secondes réelles) commande tout : entDraw(t) dessine l'image exacte de cet instant, même après un réaffichage de la page.
   Animations réduites : rien ne bouge. Aucune règle de jeu ici, aucun essai consommé. Placé après pY_reveal.js. */
const ENT_OPEN = { appel: 1.35, entree: .16, vite: .02 }, ENT_FIN = { appel: 2.85, entree: 1.6, vite: .6 }, ENT_PRET = { appel: 2.25, entree: 1.05, vite: .35 };
const enCl = x => Math.max(0, Math.min(1, x)), enSeg = (t, a, d) => enCl((t - a) / d), enMix = (a, b, p) => a + (b - a) * p;
const enOut = p => 1 - (1 - p) ** 5, enOut3 = p => 1 - (1 - p) ** 3, enIO = p => p < .5 ? 16 * p ** 5 : 1 - (2 - 2 * p) ** 5 / 2, enOuvre = p => p < .5 ? (2 * p) ** 2.3 / 2 : 1 - (2 - 2 * p) ** 2.3 / 2;
const enBack = p => 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2, enCloche = p => Math.sin(Math.PI * p);
let ENT = null, entDoigt = null, entAv = null; // animation en cours ; dernier point touché ; calque du départ
document.addEventListener("pointerdown", e => { entDoigt = { x: e.clientX, y: e.clientY, at: performance.now() }; }, true);

/* ---------- couleur, titre et illustration ---------- */
const entLum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const entSombre = (h, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
function entCouleur(hex) { // les jeux dorés gardent leur couleur, texte sombre ; les autres sont foncés jusqu'à un contraste d'au moins 5:1 avec le blanc
  if ((entLum(hex) + .05) / (entLum("#1C1C1E") + .05) >= 7) return { bg: hex, ink: "#1C1C1E" };
  let k = .8; while (1.05 / (entLum(entSombre(hex, k)) + .05) < 5) k -= .04;
  return { bg: entSombre(hex, k), ink: "#FFFFFF" };
}
const entMots = nom => nom.replace(/ ([?!:»])/g, "\u00a0$1").replace(/« /g, "«\u00a0").split(" ");
let entCvs = null;
function entTitre(nom, larg, haut, maxi, pen = .35) { // coupe le nom en lignes pour l'écrire le plus grand possible
  const W = entMots(nom), c = entCvs = entCvs || document.createElement("canvas").getContext("2d"); c.font = '800 100px Unbounded, "Arial Black", sans-serif';
  const l = s => c.measureText(s).width * .97; let best = null;
  for (let m = 0; m < 1 << (W.length - 1); m++) {
    const L = [W[0]]; W.slice(1).forEach((w, i) => { if (m >> i & 1) L.push(w); else L[L.length - 1] += " " + w; }); if (L.length > 4) continue;
    const px = Math.min(maxi, larg / Math.max(...L.map(l)) * 100, haut / L.length / 1.08); const note = px / (1 + pen * (L.length - 1)); if (!best || note > best.note) best = { note, px: Math.floor(px), L }; // une ligne de plus seulement si le nom y gagne vraiment
  }
  return best;
}
const ENT_ART = {};
function entArt(fmt, k) { // l'illustration du jeu, sans son fond, ses rayons ni ses étincelles ; chaque pièce peut bouger seule
  if (ENT_ART[fmt + k]) return ENT_ART[fmt + k];
  const d = document.createElement("div"); d.innerHTML = art(fmt, k); let av = "", ap = "";
  const etincelle = { test: s => { const q = s.split("Q").slice(1).map(x => x.split(" ").slice(0, 2).join(" ")); return q.length === 4 && new Set(q).size === 1; } }, tri = L => [...L].filter(n => !(n.tagName === "path" && etincelle.test(n.getAttribute("d") || "")));
  let P = tri([...d.firstElementChild.children].slice(2)); if (P.length === 1 && P[0].tagName === "g") { av = `<g transform="${P[0].getAttribute("transform") || ""}">`; ap = "</g>"; P = tri(P[0].children); } // dessin tenu dans un seul groupe : on l'ouvre
  return ENT_ART[fmt + k] = av + P.map((n, i) => `<g data-p="${i}">${n.outerHTML}</g>`).join("") + ap;
}
/* le geste de chaque jeu : i = pièce de l'illustration, u = secondes depuis l'ouverture. t : déplacement, c : centre, o : opacité, l : part du trait déjà tracée. Les autres jeux : la pièce se pose. */
const enPop = (u, a, d = .3) => `scale(${Math.max(.01, enBack(enSeg(u, a, d)))})`; // une pièce qui grandit d'un coup, à partir de l'instant a
const ENT_GESTE = {
  carte: (i, u) => { if (i === 9) { const p = enSeg(u, .62, .26); return { t: `translateY(${enMix(-190, 0, p * p)}px) scaleY(${1 - .2 * enCloche(enSeg(u, .88, .2))})`, c: "299px 115px", o: p > 0 ? 1 : 0 }; } if (i > 6) return { o: enSeg(u, i === 8 ? .75 : .5, .2) }; return { t: `scaleX(${Math.max(.02, enBack(enSeg(u, .18, .45)))})`, c: "286px 136px", o: u > .18 ? 1 : 0 }; },
  voisins: (i, u) => { const p = enOut(enSeg(u, .15, .6)), k = enCloche(enSeg(u, .62, .2)) * 5, s = i < 2 || i === 4 ? -1 : 1; return { t: `translateX(${s * enMix(170, 0, p) + s * k}px) rotate(${s * enMix(14, 0, p)}deg)`, c: s < 0 ? "260px 128px" : "340px 128px" }; },
  classement: (i, u) => { if (!i) return { o: enSeg(u, .75, .2) }; const n = (i - 1) % 4; return i < 5 ? { t: `scaleY(${Math.max(.01, enBack(enSeg(u, .16 + n * .12, .38)))})`, c: "300px 210px" } : { o: enSeg(u, .42 + n * .12, .12) }; },
  chaine: (i, u) => { if (i === 4) return { o: enSeg(u, .86, .12) }; const p = enBack(enSeg(u, .14 + i * .15, .36)); return { t: `translateY(${enMix(-210, 0, p)}px) rotate(${enMix(i % 2 ? 40 : -40, 0, p)}deg)`, c: `${233 + i * 46}px ${i % 2 ? 149 : 103}px`, o: p > 0 ? 1 : 0 }; },
  megaquiz: (i, u) => { const p = enBack(enSeg(u, .42, .55)); return { t: `rotate(${enMix(-140, 0, p)}deg) scale(${Math.max(.01, p)})`, c: "296px 118px" }; },
  // lot 2 : les jeux arrivés en semaine fin décembre
  interro: (i, u) => { const C = [0, 0, 1, 1, 2, 2, 3, 4, 4, 5, 5][i], croix = [1, 3, 5, 8, 10].includes(i); if (i > 11) { const p = enOut(enSeg(u, .62, .4)); return { t: `translate(${enMix(90, 0, p)}px,${enMix(70, 0, p)}px)`, o: enSeg(u, .62, .12) }; } if (i === 11) return { t: `scale(${Math.max(.01, enBack(enSeg(u, .78, .25)))})`, c: "344px 148px" }; return croix ? { l: enSeg(u, .34 + C * .07, .12) } : { t: `translateY(${enMix(-30, 0, enBack(enSeg(u, .12 + C * .04, .3)))}px)`, o: enSeg(u, .12 + C * .04, .1) }; },
  grandtour: (i, u) => { if (i < 2) return { l: enIO(enSeg(u, .2, .7)) }; const C = [0, 1, 1, 2, 2, 3, 3, 4][i - 2], X = [[204, 176], [246, 74], [304, 142], [340, 58], [384, 156]][C]; return { t: `scale(${Math.max(.01, enBack(enSeg(u, .16 + C * .15, .28)))})`, c: `${X[0]}px ${X[1]}px` }; },
  echelle: (i, u) => i === 1 ? { t: `scale(${enMix(.35, 1, enBack(enSeg(u, .2, .55)))})`, c: "308px 128px", o: enSeg(u, .12, .1) } : i === 2 ? { t: `scale(${enMix(.5, 1, enBack(enSeg(u, .42, .4)))})`, c: "310px 130px", o: enSeg(u, .42, .1) } : { t: `rotate(${enMix(-50, 0, enOut3(enSeg(u, .15, .8)))}deg)`, c: "308px 128px", o: enSeg(u, .15, .3) },
  dezoom: (i, u) => i === 1 ? { t: `scale(${enMix(.3, 1, enOut3(enSeg(u, .3, .6)))})`, c: "268px 111px", o: enSeg(u, .28, .1) } : i === 2 ? { t: `scale(${Math.max(.01, enBack(enSeg(u, .12, .3)))})`, c: "268px 111px" } : i === 3 ? { t: `scale(${enMix(.5, 1, enBack(enSeg(u, .6, .35)))})`, c: "268px 111px", o: enSeg(u, .6, .1) } : { o: i ? enSeg(u, .8, .2) : 1 }, // le cadre d'abord, puis le pays se découvre
  damier: (i, u) => { if (i < 9) { const x = i % 3, y = (i - x) / 3; return i === 4 ? { t: enPop(u, .62, .34), c: "302px 116px" } : { t: enPop(u, .1 + (x + y) * .07, .28), c: `${252 + x * 50}px ${66 + y * 50}px` }; } return i === 9 ? { l: enOut3(enSeg(u, .84, .24)), o: u > .84 ? 1 : 0 } : { l: enOut3(enSeg(u, .4, .26)), o: u > .4 ? 1 : 0 }; }, // la grille se pose, les deux flèches se croisent, la case s'allume
  diner: (i, u) => { if (i > 7) return { t: `translateY(${enMix(120, 0, enOut(enSeg(u, .08, .4)))}px)`, o: enSeg(u, .08, .08) }; const n = i >> 1; return { t: enPop(u, .36 + n * .13, .34), c: `${236 + n * 50}px 128px` }; }, // la table arrive, puis les invités s'assoient un par un
  douanier: (i, u) => { const choc = enCloche(enSeg(u, .7, .16)); if (i === 5) { const p = enSeg(u, .5, .2); return { t: `scale(${enMix(2.4, 1, p * p)}) rotate(${enMix(18, 0, p)}deg)`, c: "355px 129px", o: enSeg(u, .5, .08) }; } return { t: `translateY(${enMix(150, 0, enOut(enSeg(u, .12, .45))) + choc * 5}px) rotate(${choc * -2}deg)`, c: "264px 180px", o: enSeg(u, .12, .1) }; },
  standard: (i, u) => { if (i === 7) { const p = enBack(enSeg(u, .5, .3)), s = enSeg(u, .75, .4); return { t: `rotate(${Math.sin(s * Math.PI * 6) * 9 * (1 - s)}deg) scale(${Math.max(.01, p)})`, c: "372px 108px" }; } if (i === 1) return { t: `rotate(${enMix(-420, 0, enOut3(enSeg(u, .14, .85)))}deg)`, c: "266px 112px", o: enSeg(u, .16, .1) }; return { t: `scale(${Math.max(.01, enBack(enSeg(u, .1, .4)))})`, c: "266px 112px" }; },
  lamise: (i, u) => { if (i === 12) return { l: enIO(enSeg(u, .5, .42)) }; if (i === 13) return { t: `scale(${Math.max(.01, enBack(enSeg(u, .86, .2)))})`, c: "336px 32px" }; const [s, j] = i < 2 ? [0, i] : i < 6 ? [1, i - 2] : [2, i - 6], p = enSeg(u, .12 + s * .1 + j * .055, .2); return { t: `translateY(${enMix(-150, 0, p * p)}px)`, o: p > 0 ? 1 : 0 }; },
  // lot 3 : les prochains jeux de la semaine
  popculture: (i, u) => { const p = enSeg(u, .46, .16), clac = enCloche(enSeg(u, .62, .16)); if (!i) return { o: enSeg(u, .6, .12) }; const y = enMix(70, 0, enOut(enSeg(u, .1, .4))) + clac * 6, o = enSeg(u, .1, .1); return i === 1 ? { t: `translateY(${y}px)`, o } : i === 2 ? { t: `translateY(${y}px) rotate(${enMix(-17, 0, p * p)}deg)`, c: "216px 86px", o } : { t: `scale(${Math.max(.01, enBack(enSeg(u, .68, .3)))})`, c: "293px 138px" }; },
  gastronomie: (i, u) => { const p = enSeg(u, .14, .34), k = enCloche(enSeg(u, .48, .22)) - .45 * enCloche(enSeg(u, .7, .2)); return i === 3 ? { l: enSeg(u, .82, .25) } : { t: `translateY(${enMix(-190, 0, p * p)}px) scale(${1 + .1 * k},${1 - .18 * k})`, c: "296px 190px", o: p > 0 ? 1 : 0 }; },
  langues: (i, u) => { if (!i) return { o: enSeg(u, .75, .2) }; const deux = i === 3 || i === 5, p = enSeg(u, deux ? .48 : .14, .36); return { t: `scale(${Math.max(.01, enBack(p))}) rotate(${enMix(deux ? 14 : -14, 0, enOut3(p))}deg)`, c: deux ? "388px 182px" : "224px 148px" }; },
  mythes: (i, u) => { if (i === 1) return { t: `scaleY(${Math.max(.01, enBack(enSeg(u, .55, .45)))})`, c: "296px 150px" }; if (i === 3 || i === 4) return { t: `scaleX(${Math.max(.01, enBack(enSeg(u, .3, .38)))})`, c: "296px 160px" }; return i === 5 ? { l: enOut3(enSeg(u, .7, .35)) } : { t: `scaleX(${Math.max(.01, enOut(enSeg(u, .12, .4)))})`, c: "296px 160px" }; },
  corps: (i, u) => { if (i === 2) return { l: enIO(enSeg(u, .4, .45)) }; const b = enCloche(enSeg(u, .8, .16)) + .6 * enCloche(enSeg(u, 1, .18)); return { t: `scale(${Math.max(.01, enBack(enSeg(u, .12, .4))) + .08 * b})`, c: "296px 120px" }; },
  chanson: (i, u) => { if (!i) return { o: enSeg(u, .85, .2) }; if (i > 2) return { l: enIO(enSeg(u, i === 3 ? .4 : .72, i === 3 ? .4 : .2)) }; const p = enSeg(u, i === 1 ? .12 : .26, .5); return { t: `translateY(${-90 * Math.abs(Math.cos(p * Math.PI * 1.5)) * (1 - p) ** 1.3}px)`, o: p > 0 ? 1 : 0 }; },
  histoirefr: (i, u) => { if (i < 2) return { t: `scaleY(${Math.max(.01, enBack(enSeg(u, .12, .45)))})`, c: "296px 200px" }; if (i === 2) return { t: `scaleY(${Math.max(.01, enOut(enSeg(u, .46, .3)))})`, c: "296px 200px" }; if (i === 3) return { l: enOut3(enSeg(u, .55, .22)) }; const s = enSeg(u, .72, .55); return { t: `scaleX(${Math.max(.01, enOut3(enSeg(u, .72, .22)))}) skewY(${Math.sin(s * Math.PI * 4) * 16 * (1 - s)}deg)`, c: "296px 37px" }; },
  sprint: (i, u) => { const p = enBack(enSeg(u, .1, .5)); if (!i) return { t: `translateX(${enMix(-70, 0, enOut3(enSeg(u, .4, .4)))}px)`, o: enSeg(u, .4, .2) }; const x = `translateX(${enMix(-230, 0, p)}px)`, o = enSeg(u, .1, .08); return i === 17 || i === 18 ? { t: `${x} rotate(${enMix(i === 17 ? -1080 : -90, 0, enOut3(enSeg(u, .15, 1)))}deg)`, c: "290px 126px", o } : { t: x, o }; },
  quiz: (i, u) => { if (i > 3) { const p = enSeg(u, .58, .13); return { t: `translate(${enMix(40, 0, p)}px,${enMix(-190, 0, p * p)}px)`, o: p <= 0 ? 0 : u > .76 && u < .81 ? .25 : 1 }; } const k = enCloche(enSeg(u, .7, .25)); return { t: `scale(${Math.max(.01, enBack(enSeg(u, i === 3 ? .34 : .12, .34)))}) rotate(${k * -4}deg)`, c: i === 3 ? "280px 98px" : "234px 160px" }; },
  motdujour: (i, u) => i === 4 ? { t: `translateY(${enMix(40, 0, enBack(enSeg(u, .1, .35)))}px)`, o: enSeg(u, .1, .12) } : { t: `scaleY(${Math.max(.01, enBack(enSeg(u, .34 + i * .14, .3)))})`, c: `${228 + i * 46}px ${i % 2 ? 124 : 102}px` },
  nature: (i, u) => { const s = enSeg(u, .12, 1); return i === 2 ? { l: enIO(enSeg(u, .5, .45)) } : { t: `rotate(${enMix(40, 0, enOut3(enSeg(u, .12, .6))) + Math.sin(s * Math.PI * 4) * 5 * (1 - s)}deg) scale(${Math.max(.01, enBack(enSeg(u, .12, .5)))})`, c: "296px 190px" }; },
  // lot 4 : la suite du calendrier
  frise: (i, u) => { if (i > 10) return { t: `translateX(${enMix(i === 11 ? -80 : 80, 0, enOut(enSeg(u, i === 11 ? .6 : .72, .35)))}px)`, o: enSeg(u, i === 11 ? .6 : .72, .1) }; if (!i) return { o: enSeg(u, .6, .12) }; if (i === 4) return { l: enSeg(u, .62, .18) }; if (i === 5) return { t: `scaleY(${Math.max(.01, enOut3(enSeg(u, .74, .45)))})`, c: "292px 186px" }; return { t: `rotate(${enMix(-180, 0, enBack(enSeg(u, .12, .48)))}deg)`, c: "292px 117px", o: enSeg(u, .08, .08) }; },
  paysmystere: (i, u) => { if (i > 5) return { t: enPop(u, .72), c: "232px 190px" }; if (i > 1 && i < 5) { const p = enOut3(enSeg(u, .3, .6)); return { t: `translateX(${enMix(-46, 0, p)}px) scaleX(${Math.max(.01, p)})`, c: "290px 120px" }; } return { t: enPop(u, .12, .36), c: "290px 120px" }; },
  petitbac: (i, u) => { if (!i) return { t: `translateY(${enMix(200, 0, enOut(enSeg(u, .1, .45)))}px) rotate(${enMix(12, 0, enOut3(enSeg(u, .1, .5)))}deg)`, c: "293px 126px", o: enSeg(u, .1, .08) }; const s = enSeg(u, .52, .62); return { t: `translate(${enMix(60, 0, enOut3(enSeg(u, .46, .2))) - Math.abs(Math.sin(s * Math.PI * 3)) * 44 * (1 - s)}px,${enMix(-60, 0, enOut3(enSeg(u, .46, .2))) - 26 * (1 - s) + 3 * Math.sin(s * 40) * (1 - s)}px)`, o: enSeg(u, .46, .1) }; },
  rebus: (i, u) => i < 3 ? { t: enPop(u, .12, .34), c: "240px 178px" } : i < 7 ? { t: enPop(u, .4), c: "246px 100px" } : i === 7 ? { t: `${enPop(u, .56)} rotate(${enMix(-140, 0, enOut3(enSeg(u, .56, .4)))}deg)`, c: "301px 104px" } : { t: enPop(u, .72, .34), c: "350px 100px" },
  inventions: (i, u) => { const y = `translateY(${enMix(-170, 0, enBack(enSeg(u, .1, .42)))}px)`, o = enSeg(u, .1, .08); if (i === 3) return { l: enSeg(u, .52, .2) }; return { t: y, o: i === 1 ? (u < .72 ? .35 * o : u < .78 ? 1 : u < .84 ? .35 : 1) : i ? o : enSeg(u, .84, .08) }; },
  plusmoins: (i, u) => { const p = enBack(enSeg(u, i < 3 ? .12 : .32, .45)), f = enCloche(enSeg(u, i < 3 ? .5 : .7, .3)); return { t: `translateY(${(i < 3 ? 1 : -1) * enMix(170, 0, p) + (i === 2 ? -9 : i === 5 ? 9 : 0) * f}px)`, o: enSeg(u, i < 3 ? .12 : .32, .1) }; },
  citations: (i, u) => i === 3 ? { t: `translateY(${enMix(-60, 0, enBack(enSeg(u, .46, .36)))}px) rotate(${enMix(-30, 0, enOut3(enSeg(u, .46, .36)))}deg)`, c: "294px 104px", o: enSeg(u, .46, .1) } : { t: enPop(u, .12, .4), c: "360px 196px" },
  capitales: (i, u) => { if (!i) return { o: enSeg(u, .95, .15) }; if (i < 3) return { t: `scaleY(${Math.max(.01, enOut(enSeg(u, .1, .3)))})`, c: "290px 206px" }; if (i < 8) return { t: `scaleY(${Math.max(.01, enOut3(enSeg(u, .26 + i * .035, .22)))})`, c: "290px 184px" }; if (i === 8) { const p = enSeg(u, .5, .18); return { t: `translateY(${enMix(-110, 0, p * p)}px)`, o: enSeg(u, .5, .06) }; } if (i < 12) return { t: `scaleY(${Math.max(.01, enBack(enSeg(u, .68, .3)))})`, c: "290px 80px" }; return i === 12 ? { t: `scaleY(${Math.max(.01, enOut3(enSeg(u, .88, .14)))})`, c: "290px 26px" } : { t: `scaleX(${Math.max(.01, enBack(enSeg(u, .98, .24)))})`, c: "292px 9px" }; },
  expressions: (i, u) => i === 2 ? { t: `scaleX(${enMix(2, 1, enBack(enSeg(u, .46, .4)))})`, c: "294px 112px", o: enSeg(u, .46, .1) } : { t: enPop(u, .12, .4), c: "244px 192px" },
  lecap: (i, u) => { const c = "296px 120px"; if (i === 2) return { t: `scaleX(${Math.max(.01, enBack(enSeg(u, .78, .35)))})`, c }; if (i > 14) { const s = enSeg(u, .2, 1.05), k = enPop(u, .14, .3); return { t: `rotate(${Math.sin(s * Math.PI * 4) * 80 * (1 - s)}deg) ${k}`, c }; } return { t: enPop(u, .1, .4), c }; },
  monuments: (i, u) => { if (!i) return { o: enSeg(u, .86, .16) }; if (i === 1) return { t: `scaleX(${Math.max(.01, enOut(enSeg(u, .1, .3)))})`, c: "296px 199px" }; if (i === 2) { const p = enSeg(u, .68, .18); return { t: `translateY(${enMix(-120, 0, p * p) + 4 * enCloche(enSeg(u, .86, .14))}px)`, o: enSeg(u, .68, .06) }; } return { t: `scaleY(${Math.max(.01, enBack(enSeg(u, .16 + i * .07, .3)))})`, c: "296px 186px" }; },
  neavant: (i, u) => { if (i === 12) return { t: `rotate(${enMix(-180, 0, enBack(enSeg(u, .72, .42)))}deg)`, c: "302px 209px", o: enSeg(u, .68, .1) }; const d = i > 5, a = d ? .3 : .12, p = enOut(enSeg(u, a, .4)); return i === 4 || i === 5 || i === 10 || i === 11 ? { t: enPop(u, a + .34, .26), c: d ? "378px 102px" : "290px 74px" } : { t: `translate(${(d ? 1 : -1) * enMix(150, 0, p)}px,${enMix(40, 0, p)}px) rotate(${(d ? 1 : -1) * enMix(22, 0, p)}deg)`, c: d ? "352px 142px" : "264px 114px", o: enSeg(u, a, .1) }; },
  // lot 5 : les derniers jeux de la semaine, puis deux mini-jeux du dimanche
  drapeaux: (i, u) => { const g = i > 5, a = g ? .34 : .1; if (i < 2 || i === 6) return { t: `translateY(${enMix(190, 0, enOut(enSeg(u, a, .35)))}px)`, o: enSeg(u, a, .06) }; const s = enSeg(u, a + .24, .8); return { t: `scaleX(${Math.max(.01, enOut3(enSeg(u, a + .24, .34)))}) skewY(${Math.sin(s * Math.PI * 4) * 9 * (1 - s)}deg)`, c: g ? "176px 140px" : "239px 90px" }; },
  connexions: (i, u) => { if (!i) return { o: enSeg(u, .1, .15) }; if (i === 17) return { l: enIO(enSeg(u, .72, .35)) }; if (i > 17) return { t: enPop(u, .62 + (i - 18) * .1), c: i === 18 ? "281px 141px" : "363px 184px" }; const x = (i - 1) % 4, y = (i - 1) >> 2; return { t: enPop(u, .14 + (x + y) * .055, .26), c: `${240 + x * 41}px ${55 + y * 43}px` }; },
  anagrammes: (i, u) => { if (i === 6) return { o: enSeg(u, .85, .2) }; const p = enOut(enSeg(u, .14 + i * .05, .6)), X = [[0, 0], [-60, 70], [-90, 20], [60, -60], [40, -90], [-120, -40]][i]; return { t: `translate(${enMix(X[0], 0, p) * 1.2}px,${enMix(X[1], 0, p) * 1.2}px) rotate(${enMix(i % 2 ? 50 : -50, 0, p)}deg)`, c: `${[233, 285, 341, 259, 319, 371][i]}px ${[95, 79, 97, 157, 163, 153][i]}px`, o: enSeg(u, .1 + i * .03, .1) }; },
  intrus: (i, u) => { if (i === 4) return { t: `rotate(${enMix(-120, 0, enOut3(enSeg(u, .78, .5)))}deg) ${enPop(u, .74)}`, c: "330px 166px" }; const p = enOut3(enSeg(u, i === 3 ? .4 : .1 + i * .07, .55)); return { t: `translate(${(i === 3 ? -1 : 1) * enMix(210, 0, p)}px,${Math.sin(p * 9) * 7 * (1 - p)}px)`, o: enSeg(u, i === 3 ? .4 : .1 + i * .07, .08) }; },
  quisuisje: (i, u) => { if (i < 2) return { t: `translateY(${enMix(200, 0, enOut(enSeg(u, .1, .45)))}px)`, o: enSeg(u, .1, .06) }; if (i === 2) return { t: enPop(u, .82), c: "300px 122px" }; const p = enIO(enSeg(u, .4, .6)); return { t: `translate(${enMix(110, 0, p) }px,${enMix(-60, 0, p) + 26 * enCloche(p)}px)`, o: enSeg(u, .38, .12) }; },
  top10: (i, u) => { if (!i) return { o: enSeg(u, .6, .15) }; if (i < 4) return { t: `scaleY(${Math.max(.01, enBack(enSeg(u, [0, .22, .34, .1][i], .34)))})`, c: "299px 212px" }; if (i === 4) return { t: enPop(u, .56, .24), c: "299px 166px" }; const s = enSeg(u, .64, .6), p = enSeg(u, .6, .2); return { t: `translateY(${enMix(-130, 0, p * p)}px) rotate(${Math.sin(s * Math.PI * 4) * 12 * (1 - s)}deg)`, c: "299px 40px", o: enSeg(u, .6, .06) }; },
  distance: (i, u) => { if (!i) return { o: enSeg(u, .42, .3) }; if (i === 3) return { t: `translateX(${enMix(170, 0, enOut(enSeg(u, .68, .4)))}px)`, o: enSeg(u, .68, .08) }; const a = i === 1 ? .12 : .48, p = enSeg(u, a, .2), k = enCloche(enSeg(u, a + .2, .16)); return { t: `translateY(${enMix(-170, 0, p * p)}px) scaleY(${1 - .2 * k})`, c: i === 1 ? "222px 168px" : "362px 96px", o: p > 0 ? 1 : 0 }; },
  silhouettes: (i, u) => { if (i < 2) return { t: enPop(u, .12, .4), c: "300px 125px" }; if (i === 2) return { o: enSeg(u, .66, .3) }; const p = enIO(enSeg(u, .34, .75)); return { t: `translate(${enMix(-120, 0, p)}px,${enMix(-90, 0, p) - 40 * enCloche(p)}px)`, o: enSeg(u, .34, .12) }; },
  relier: (i, u) => { if (i < 8) return { t: enPop(u, .1 + (i >> 1) * .06 + (i % 2) * .04, .28), c: `${i % 2 ? 364 : 226}px ${52 + (i >> 1) * 46}px` }; return i === 11 ? { o: enSeg(u, .88, .2) } : { l: enIO(enSeg(u, .3 + (i - 8) * .16, .36)) }; },
  sigles: (i, u) => i < 2 ? { t: `scaleX(${Math.max(.01, enBack(enSeg(u, .12, .42)))})`, c: "296px 110px" } : i === 2 ? { t: `scale(${enMix(1.7, 1, enOut3(enSeg(u, .44, .26)))})`, c: "296px 112px", o: enSeg(u, .44, .14) } : { t: `scaleX(${Math.max(.01, enOut3(enSeg(u, .66 + (i - 3) * .12, .22)))})`, c: `${224 + (i - 3) * 52}px 180px` },
  vraifaux: (i, u) => { const d = i > 2, a = d ? .42 : .12; if (i === 2 || i === 5) return { l: enOut3(enSeg(u, a + .24, .26)) }; return { t: enPop(u, a, .36), c: d ? "338px 160px" : "256px 96px" }; },
  blocs: (i, u) => { const p = enOut(enSeg(u, .12, .46)), k = enCloche(enSeg(u, .54, .18)) * 6; if (i === 6) return { t: `scaleX(${Math.max(.01, enBack(enSeg(u, .64, .3)))})`, c: "287px 128px" }; if (i === 5) return { t: `rotate(${enMix(-140, 0, enOut3(enSeg(u, .74, .4)))}deg) ${enPop(u, .74)}`, c: "330px 134px" }; const g = i < 3 ? -1 : 1; return { t: `translateX(${g * (enMix(180, 0, p) + k)}px) rotate(${g * enMix(16, 0, p)}deg)`, c: g < 0 ? "236px 118px" : "330px 144px", o: enSeg(u, .12, .08) }; },
  histoiremonde: (i, u) => { if (i === 4) return { t: `scaleY(${Math.max(.01, enBack(enSeg(u, .12, .38)))})`, c: "296px 124px" }; if (i < 2) return { t: `scaleY(${Math.max(.01, enBack(enSeg(u, .12, .38)))})`, c: "296px 124px" }; return i === 2 ? { t: `translateY(${enMix(-26, 0, enOut3(enSeg(u, .42, .3)))}px)`, o: enSeg(u, .42, .16) } : { t: `scaleY(${Math.max(.01, enIO(enSeg(u, .6, .6)))})`, c: "296px 190px" }; },
  sports: (i, u) => { if (i === 4) return { t: `scaleX(${Math.max(.01, enBack(enSeg(u, .1, .32)))})`, c: "298px 178px" }; if (i === 3) return { t: `scaleY(${Math.max(.01, enOut(enSeg(u, .3, .22)))})`, c: "298px 168px" }; if (i === 1) return { t: `scaleX(${Math.max(.01, enBack(enSeg(u, .72, .36)))})`, c: "298px 96px" }; const p = enSeg(u, .42, .2), k = enCloche(enSeg(u, .62, .2)); return { t: `translateY(${enMix(-170, 0, p * p)}px) scale(${1 + .08 * k},${1 - .12 * k})`, c: "298px 140px", o: p > 0 ? 1 : 0 }; },
  itineraire: (i, u) => i < 2 ? { o: enSeg(u, .3, .4) } : i < 5 ? { t: enPop(u, .1 + (i - 2) * .2), c: ["214px 176px", "278px 158px", "314px 116px"][i - 2] } : i === 5 ? { l: enOut3(enSeg(u, .68, .22)) } : { t: `scaleX(${Math.max(.01, enBack(enSeg(u, .84, .32)))})`, c: "377px 41px" },
  coalition: (i, u) => i ? i === 6 ? { l: enOut3(enSeg(u, .86, .26)) } : { t: enPop(u, .1 + i * .09), c: ["232px 132px", "300px 74px", "372px 112px", "336px 182px", "252px 180px"][i - 1] } : { o: enSeg(u, .62, .3) },
  // les mini-jeux du dimanche : le geste se joue dans le bandeau de la manche
  boussole: (i, u) => { const c = "286px 126px"; if (i === 2) return { t: `rotate(${enMix(-398, 0, enOut3(enSeg(u, .1, 1)))}deg)`, c }; if (i === 3) { const s = enSeg(u, .1, 1.1); return { t: `rotate(${Math.sin(s * Math.PI * 5) * 70 * (1 - s)}deg)`, c }; } return i > 3 ? { o: enSeg(u, .7, .3) } : {}; },
  convoi: (i, u) => { if (i === 1 || i === 2) return { t: `translate(${enMix(-190, 0, enOut3(enSeg(u, .05, .7)))}px,${Math.abs(Math.sin(u * 22)) * -4 * (1 - enSeg(u, .2, .6))}px)`, o: enSeg(u, .05, .1) }; if (i === 3) return { t: `translateX(${enMix(90, 0, enOut3(enSeg(u, .35, .5)))}px)`, o: enSeg(u, .35, .2) }; if (i === 4) return { o: u < .8 ? 0 : u < .88 ? 1 : u < .94 ? .2 : 1 }; return {}; },
  derive: (i, u) => { if (i === 1) { const p = enIO(enSeg(u, .15, .85)); return { t: `translate(${enMix(90, 0, p)}px,${enMix(-60, 0, p)}px) rotate(${10 * enCloche(p)}deg)`, c: "250px 142px" }; } if (!i) return { o: enSeg(u, .4, .3) }; if (i === 2) return { o: enSeg(u, .85, .2) }; return { t: `translateX(${Math.sin(u * 5) * 9 * (1 - enSeg(u, .3, .9))}px)` }; },
  fleuve: (i, u) => { if (!i) return { t: `translateY(${enMix(50, 0, enBack(enSeg(u, .05, .4)))}px)`, o: enSeg(u, .05, .1) }; if (i < 3) return { l: enIO(enSeg(u, .2, .6)), o: u > .2 ? 1 : 0 }; if (i === 3) return { o: enSeg(u, .75, .2) }; const p = enOut3(enSeg(u, .45, .6)); return { t: `translate(${enMix(-70, 0, p)}px,${enMix(-14, 0, p) + 3 * Math.sin(u * 14) * (1 - p)}px)`, o: enSeg(u, .45, .12) }; },
  frisev: (i, u) => i === 3 ? { l: enOut3(enSeg(u, .05, .5)) } : { t: `scaleY(${Math.max(.01, enBack(enSeg(u, .2 + i * .2, .38)))})`, c: "290px 196px" }
};
const entGeste = (r, f, u) => { const G = ENT_GESTE[f] || entPose1; r.querySelectorAll("[data-p]").forEach((e, i) => {
  const o = u === null ? {} : G(i, u), x = e.firstElementChild; e.style.transform = o.t || ""; e.style.transformOrigin = o.c || ""; e.style.opacity = /\(0\.0[12][,)]/.test(o.t || "") ? 0 : o.o === undefined ? "" : o.o; // pièce encore réduite à rien : cachée, sinon son contour laisse un filet
  if (o.l !== undefined && o.l < 1 && x.getTotalLength) { const n = x.dataset.n || (x.dataset.n = x.getTotalLength() + 1); x.style.strokeDasharray = `${n} ${n}`; x.style.strokeDashoffset = n * (1 - o.l); e.style.opacity = o.l > 0 ? e.style.opacity : 0; } else if (x.style.strokeDasharray) x.style.strokeDasharray = x.style.strokeDashoffset = "";
}); };
const entCadre = s => { const b = s.firstElementChild.getBBox(); if (b.width) s.setAttribute("viewBox", [b.x - 4, b.y - 4, b.width + 8, b.height + 8].map(v => v.toFixed(1)).join(" ")); };
/* l'illustration de l'en-tête (pG_entete.js) joue son geste une fois à l'arrivée d'une manche */
let entMn = null;
function entBandeau(g) {
  const s = document.querySelector("#app .entmini svg"); if (!s) return; const f = g.exp ? g.exp.fmts[g.round] : g.fmt, cle = [g.k, g.tryIdx, g.round].join("|");
  try { entCadre(s); } catch (e) { return; }
  if (!g.exp && !g.round) return; // en semaine, le dessin arrive tout droit de l'écran de lancement : il ne se rejoue pas
  if (reduceMotion() || document.hidden || entBandeau.vu === cle && !entMn) return;
  if (entBandeau.vu !== cle) { entBandeau.vu = cle; if (entMn) cancelAnimationFrame(entMn.raf); entMn = { t0: performance.now() + (g.round ? 120 : 480), raf: 0 }; } else cancelAnimationFrame(entMn.raf); // 1re manche : le départ vient s'y poser d'abord
  const A = entMn, pas = () => { if (entMn !== A) return; const e = document.querySelector("#app .entmini"), u = (performance.now() - A.t0) / 1000; if (!e || u > 1.35) { entMn = null; if (e) entGeste(e, f, null); return; } try { entGeste(e, f, Math.max(0, u)); } catch (x) { entMn = null; entGeste(e, f, null); return; } A.raf = requestAnimationFrame(pas); }; pas();
}
const entPose1 = (i, u) => ({ t: `translateY(${enMix(-46, 0, enBack(enSeg(u, .16 + Math.min(i, 8) * .05, .4)))}px)`, o: enSeg(u, .16 + Math.min(i, 8) * .05, .14) });

/* ---------- l'écran de lancement ---------- */
function entNote(g) {
  if (g.practice) return "Entraînement, sans effet sur ton classement";
  if (g.catchup) return "Un seul essai, compté dès que tu pars";
  const b = srvOn() && SRV.boost, t = triesOf(g.k) === 1 ? "Un seul essai" : `Essai ${g.tryIdx + 1} sur ${triesOf(g.k)}`;
  return `${t}, compté dès que tu pars${b && b.active_today ? ". Boost ×1,5 actif" : b && b.can_use && !g.tryIdx ? ". Ton boost ×1,5 s'active sur la page du groupe, avant de partir" : ""}`;
}
function vEntree(g) {
  const F = FORMATS[g.fmt], sun = g.fmt === "megaquiz", C = entCouleur(F.color), neuf = F.how && !((store.stats.fmts || {})[g.fmt] > 0), att = ui.busyPlay || g.starting;
  const kick = g.practice ? "Entraînement" : g.catchup ? `Rattrapage du ${shortDate(g.k)}` : sun ? "Grand jeu du dimanche, boussoles doublées" : `Jeu du jour n°${issueNo(g.k)}`;
  return `<div class="game ent${C.ink === "#1C1C1E" ? " clair" : ""}${g.starting ? " part" : ""}" style="--w:${C.bg};--i:${C.ink}">
    <svg class="entgr" viewBox="0 0 390 844" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="${C.ink}" stroke-width="2" class="entgl">${[.3, .82, 1.34, 1.87, 2.39, 2.91].map(a => `<ellipse cx="195" cy="300" rx="${Math.round(330 * Math.abs(Math.sin(a + 1.4)))}" ry="520"/>`).join("")}<path d="M-20 90Q195 40 410 90M-20 300H410M-20 510Q195 560 410 510"/></g></svg>
    <div class="entin">
      <div class="entop"><button class="roundbtn" data-g="quit" aria-label="Quitter">${I.close}</button><button class="entr" data-g="regles">Règles</button></div>
      <div class="entob" aria-hidden="true"><svg preserveAspectRatio="xMidYMid meet" viewBox="180 30 216 200"><g>${entArt(g.fmt, g.k)}</g></svg></div>
      <div class="enttx"><span class="entk">${kick}</span><h2 class="entn" aria-label="${esc(F.name)}">${esc(F.name)}</h2>
        ${neuf ? howList(F) : `<p class="entp">${fr(F.sub)}</p>`}
        <ol class="entst" aria-label="Trois manches">${g.manches.map((m, i) => `<li><i class="entl" aria-hidden="true"></i><b class="num" aria-hidden="true">${i + 1}</b><span>${esc(m.label)}</span></li>`).join("")}</ol>
        <button class="btn entgo" data-g="start"${att ? " disabled" : ""}>${ui.busyPlay ? "Connexion…" : "C'est parti"}</button><p class="ents">${g.starting ? "Ton essai démarre…" : fr(entNote(g))}</p></div>
    </div></div>${g.regles ? entRegles(g) : ""}`;
}
function entRegles(g) { // tout ce que l'ancien écran affichait d'un bloc, rangé derrière « Règles »
  const F = FORMATS[g.fmt], f = (t, x) => `<div class="f"><span class="kicker">${t}</span><span>${x}</span></div>`, B = typeof bestOf === "function" && bestOf(g.fmt); // record personnel : arrive avec la branche des familiers (v152)
  return `<div class="confirm"><div class="form entreg" role="dialog" aria-label="Règles de ${esc(F.name)}"><h3 class="display">Règles</h3><p class="muted">${fr(F.sub)}</p>${F.how ? howList(F) : ""}
    <div class="facts">${f("Difficulté", `<b>À choisir avant chaque manche.</b> Facile ${fmtMult(CONFIG.mult[0])}, Moyen ${fmtMult(CONFIG.mult[1])}, Difficile ${fmtMult(CONFIG.mult[2])}.`)}
    ${f("Essais", g.practice ? "Contenu au hasard, sans effet sur ton classement." : g.catchup ? "<b>Rattrapage : un seul essai.</b> Ton score est classé face aux joueurs de ce jour-là, sans changer leur place." : triesOf(g.k) === 1 ? "<b>Un seul essai.</b> Jeu spécial du dimanche : boussoles doublées." : `<b>${triesOf(g.k)} essais.</b> Seul ton meilleur score compte, et le 2e essai change le contenu.`)}
    ${CHRONO[g.fmt] ? f("Chrono", `<b>${chronoLabel(g.fmt)}</b> ${["connexions", "relier", "paysmystere", "plusmoins"].includes(g.fmt) ? "pour la manche" : "par question"}. Quand le temps est écoulé, ce qui est en cours est validé.`) : ""}
    ${B && !g.practice ? f("Ton record", `<b class="num">${fmtNum(B.s)} pts</b>`) : ""}</div><button class="btn" data-g="regles">J'ai compris</button></div></div>`;
}
/* après chaque affichage : titre à la bonne taille, illustration cadrée ; reprend l'animation là où elle en est */
function entApres() {
  const r = document.querySelector("#app .ent"); if (!r) return;
  const dit = [game.k, game.fmt, game.tryIdx, game.gid && game.practice ? game.gid : 0].join("|"); if (entApres.dit !== dit) { entApres.dit = dit; announce(`${FORMATS[game.fmt].name}. ${FORMATS[game.fmt].sub}`); }
  try {
    const h = r.querySelector(".entn"), petit = innerHeight < 620, T = entTitre(FORMATS[game.fmt].name, h.clientWidth, innerWidth > 899 ? 260 : petit ? 74 : Math.min(150, innerHeight * .18), innerWidth > 899 ? 104 : 62);
    h.style.fontSize = T.px + "px"; h.innerHTML = T.L.map(x => `<span aria-hidden="true"><i>${esc(x)}</i></span>`).join("");
    entCadre(r.querySelector(".entob svg"));
    if (ENT) entDraw((performance.now() - ENT.t0) / 1000);
  } catch (e) { entFin(); logError("entrée", e.message); }
}

/* ---------- ouverture ---------- */
function entOuvre(mode) { // à appeler AVANT startGame : l'écran quitté reste visible derrière la ligne
  entFin(); if (reduceMotion() || document.hidden) return;
  try {
    const W = innerWidth, H = innerHeight, d = entDoigt && performance.now() - entDoigt.at < 1500 && mode !== "appel" ? entDoigt : { x: W / 2, y: H / 2 }, fond = document.createElement("div"), fx = document.createElement("div");
    fond.className = "entfond"; fx.className = "entfx"; fond.setAttribute("aria-hidden", "true"); fx.setAttribute("aria-hidden", "true"); fond.inert = true;
    const ell = n => "<ellipse/>".repeat(n);
    if (mode === "appel") { const s = Math.min(W * .73, H * .36, 330), cy = H * .36; fond.classList.add("nuit"); fond.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><g fill="none" stroke="#FFC24A" stroke-width="2">${ell(7)}<path d="M${W / 2 - s} ${cy}h${2 * s}M${W / 2 - s * .89} ${cy - s * .46}q${s * .89} ${-s * .14} ${s * 1.78} 0M${W / 2 - s * .89} ${cy + s * .46}q${s * .89} ${s * .14} ${s * 1.78} 0"/><circle cx="${W / 2}" cy="${cy}" r="${s}"/></g></svg>`; fond.s = s; fond.cy = cy; }
    else { const a = $app.getBoundingClientRect(), c = $app.cloneNode(true); c.removeAttribute("id"); c.classList.remove("enter"); c.querySelectorAll("[id]").forEach(n => n.removeAttribute("id")); c.querySelectorAll("canvas").forEach(n => n.remove()); Object.assign(c.style, { position: "absolute", left: a.left + "px", top: a.top + "px", width: a.width + "px", margin: 0 }); fond.append(c); }
    fx.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><g fill="none" stroke="#FFC24A">${ell(3)}</g><rect fill="#FFC24A" width="5"/></svg>${mode === "appel" ? `<div class="entnt"><b></b><span></span></div>` : ""}`;
    document.body.append(fond, fx); window.scrollTo(0, 0);
    ENT = { mode, W, H, x: enCl(d.x / W) * W, y: d.y, t0: performance.now(), fond, fx, raf: 0, garde: performance.now() + 350, clavier: mode !== "appel" && !(entDoigt && performance.now() - entDoigt.at < 1500), lens: null };
    const pas = () => { if (!ENT) return; const t = (performance.now() - ENT.t0) / 1000; try { entDraw(t); } catch (e) { entFin(); return; } if (ENT && t >= entDuree()) entFin(); else if (ENT) ENT.raf = requestAnimationFrame(pas); };
    ENT.raf = requestAnimationFrame(pas); ENT.sur = setTimeout(entFin, 4200); // secours : l'écran final est toujours atteint
    ENT.vib = setTimeout(() => { if (ENT) buzz(18); }, ENT_OPEN[mode] * 1000);
  } catch (e) { entFin(); }
}
const entDim = () => !!game && game.fmt === "megaquiz" && ENT && ENT.mode !== "vite", entDuree = () => ENT_FIN[ENT.mode] + (entDim() ? .4 : 0);
const entPret = () => !ENT || performance.now() - ENT.t0 > (ENT_PRET[ENT.mode] + (entDim() ? .35 : 0)) * 1000;
function entDraw(t) {
  const A = ENT, r = document.querySelector("#app .ent"); if (!A) return; if (!r || !game) { entFin(); return; } // écran quitté par un autre chemin : rien ne doit rester actif
  const v = A.mode === "vite", ap = A.mode === "appel", dim = entDim(), u = t - ENT_OPEN[A.mode], { W, H, x, fx, fond } = A, nL = dim ? 3 : 0, D = v ? .34 : .74, R = Math.max(x, W - x) * 1.12 + 6, ry = H * 1.15;
  const ouv = i => enMix(2.5, R, enOuvre(enSeg(u, i * .16, D))), cp = q => `ellipse(${q.toFixed(1)}px ${ry.toFixed(0)}px at ${x.toFixed(1)}px ${H / 2}px)`, rx = ouv(nL), S = (e, o) => { if (e) for (const k in o) e.style[k] = o[k]; };
  const uu = u - nL * .112 - (v ? 0 : .1), q = v ? 0 : 1, vis = u > nL * .16;
  if (dim && !A.lens) { A.lens = game.manches.map(m => { const e = document.createElement("div"); e.className = "entlens"; e.style.background = m.color; fond.append(e); return e; }); }
  (A.lens || []).forEach((e, i) => S(e, { display: u > i * .16 ? "block" : "none", clipPath: cp(ouv(i)) }));
  S(r, { visibility: vis ? "visible" : "hidden", clipPath: rx >= R - 1 ? "none" : cp(rx) });
  if (ap) {
    const th = 5.2 * enOut3(enSeg(t, 0, 1.25)), nt = fx.querySelector(".entnt"); fond.querySelectorAll("ellipse").forEach((e, i) => { e.setAttribute("cx", W / 2); e.setAttribute("cy", fond.cy); e.setAttribute("rx", Math.abs(fond.s * Math.sin(th + i * Math.PI / 7)).toFixed(1)); e.setAttribute("ry", fond.s); });
    if (!nt.dataset.ok) { nt.dataset.ok = 1; const m = typeof CONFIG.dayStartMin === "number" ? CONFIG.dayStartMin : 870; nt.firstElementChild.textContent = game.fmt === "megaquiz" ? "Dimanche" : srvOn() ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}` : "Aujourd'hui"; nt.lastElementChild.textContent = game.fmt === "megaquiz" ? "Trois jeux, un seul essai" : "Le jeu du jour vient de changer"; }
    S(nt, { opacity: enSeg(t, .1, .25) * (1 - enSeg(u, 0, .16)), transform: `translateY(${enMix(14, 0, enOut3(enSeg(t, .1, .4)))}px)` });
  }
  const ne = A.mode === "entree" ? enOut3(enSeg(t, 0, .16)) : 1, y0 = ap ? H / 2 : A.y, L = fx.querySelector("rect"); L.setAttribute("x", x - 2.5); L.setAttribute("y", y0 * (1 - ne)); L.setAttribute("height", Math.max(0, ne * H)); L.style.opacity = u < .3 ? 1 - enSeg(u, .15, .15) : 0;
  fx.querySelectorAll("ellipse").forEach((e, i) => { e.setAttribute("cx", x); e.setAttribute("cy", H / 2); e.setAttribute("rx", (ouv(0) * [1, 1.28, 1.7][i]).toFixed(1)); e.setAttribute("ry", ry * [1, 1.04, 1.1][i]); e.setAttribute("stroke-width", [6, 3, 2][i]); e.style.opacity = u < 0 || u > .85 ? 0 : [1, .7, .4][i]; });
  // l'écran de lancement se remplit
  const g3 = 1.4 * enOut3(enSeg(uu, 0, 1.4)); if (!v) r.querySelectorAll(".entgr ellipse").forEach((e, i) => e.setAttribute("rx", Math.abs(330 * Math.sin(.3 + g3 + i * Math.PI / 6)).toFixed(1)));
  entGeste(r.querySelector(".entob"), game.fmt, v ? null : uu);
  const monte = (e, s, d = .4, y = 26) => S(e, { opacity: enSeg(uu, s * q, d * .6), transform: v ? "" : `translateY(${enMix(y, 0, enOut(enSeg(uu, s, d))).toFixed(1)}px)` });
  r.querySelectorAll(".entn i").forEach((e, i) => S(e, { transform: `translateY(${enMix(115, 0, enOut(enSeg(uu, (.3 + i * .09) * q, .5))).toFixed(1)}%)` }));
  monte(r.querySelector(".entk"), .34); monte(r.querySelector(".entp,.ghow"), .5); r.querySelectorAll(".entst b,.entst span").forEach((e, i) => monte(e, .58 + (i >> 1) * .06, .35, 12)); r.querySelectorAll(".entl").forEach((e, i) => S(e, { transform: `scaleX(${enCl(enOut3(enSeg(uu, .55 * q, .45)) * 3 - i)})` }));
  monte(r.querySelector(".entgo"), .62, .35, 18); monte(r.querySelector(".ents"), .74, .3, 0); monte(r.querySelector(".entop"), .6, .2, 0);
}
function entFin() { // fin, passage ou secours : tout reprend sa place, sans trace dans la page
  const A = ENT; ENT = null; if (!A) return;
  cancelAnimationFrame(A.raf); clearTimeout(A.sur); clearTimeout(A.vib); A.fond.remove(); A.fx.remove();
  const r = document.querySelector("#app .ent"); if (!r) return;
  r.style.visibility = r.style.clipPath = ""; entGeste(r.querySelector(".entob"), "", null); r.querySelectorAll(".entn i,.entk,.entp,.ghow,.entst b,.entst span,.entl,.entgo,.ents,.entop").forEach(e => { e.style.transform = e.style.opacity = e.style.transformOrigin = ""; });
  const b = r.querySelector(".entgo"), f = document.activeElement; if (A.clavier && b && !b.disabled && (!f || f === document.body)) b.focus({ preventScroll: true });
}

/* ---------- départ : photo de l'écran de lancement avant, pliage après. Le vrai écran est déjà dessous et répond tout de suite ---------- */
function entPhoto() {
  entFin(); entDepFin(); const r = document.querySelector("#app .ent"); if (!r || reduceMotion() || document.hidden) return null;
  const R = e => e.getBoundingClientRect(), c = r.cloneNode(true); c.className = "entdep" + (r.classList.contains("clair") ? " clair" : ""); c.setAttribute("aria-hidden", "true"); c.inert = true;
  return { c, ob: R(r.querySelector(".entob svg g")), l: [...r.querySelectorAll(".entl")].map(R), w: getComputedStyle(r).getPropertyValue("--w").trim(), i: getComputedStyle(r).getPropertyValue("--i").trim() };
}
function entDepart(P) {
  if (!P) return; const ban = document.querySelector("#app .hz.scene"), pr = [...document.querySelectorAll("#app .hze i")], des = document.querySelector("#app .hz .entmini svg g"); if (!ban || !des || pr.length !== 3) return;
  try {
    const T = pr.map(e => e.getBoundingClientRect()), tc = pr.map(e => getComputedStyle(e).backgroundColor), bc = getComputedStyle(ban).getPropertyValue("--w").trim(), O = des.getBoundingClientRect(), sol = document.querySelector("#app .hzg").getBoundingClientRect().top + 6, W = innerWidth, H = innerHeight, c = P.c, seg = P.l.map(() => { const e = document.createElement("i"); e.className = "entseg"; e.setAttribute("aria-hidden", "true"); return e; });
    c.querySelectorAll("[id]").forEach(n => n.removeAttribute("id")); document.body.append(c, ...seg); c.scrollTop = 0;
    const tx = c.querySelector(".enttx"), top = c.querySelector(".entop"), ob = c.querySelector(".entob svg"), gr = c.querySelector(".entgr"), t0 = performance.now(), k = Math.min(1, O.height / P.ob.height), dx = O.left + O.width / 2 - (P.ob.left + P.ob.width / 2), dy = O.bottom - P.ob.height * k / 2 - (P.ob.top + P.ob.height / 2);
    const A = entAv = { els: [c, ...seg], raf: 0, sur: setTimeout(() => entDepFin(), 1500) }; buzz(12);
    const pas = () => {
      if (entAv !== A) return; const t = (performance.now() - t0) / 1000, z = enIO(enSeg(t, .04, .56)), y = enIO(enSeg(t, 0, .6)), s = 1 - enSeg(t, .02, .2);
      c.style.clipPath = `inset(0 0 ${(H - sol) * z}px 0)`; c.style.backgroundColor = `color-mix(in srgb, ${bc} ${z * 100}%, ${P.w})`; c.style.opacity = 1 - enSeg(t, .62, .16);
      tx.style.opacity = top.style.opacity = s; gr.style.opacity = .15 * (1 - z); ob.style.transform = `translate(${dx * z}px,${dy * z}px) scale(${enMix(1, k, z)})`;
      seg.forEach((e, i) => { const a = P.l[i], b = T[i]; Object.assign(e.style, { left: enMix(a.left, b.left, y) + "px", top: enMix(a.top, b.top, y) + "px", width: enMix(a.width, b.width, y) + "px", height: enMix(a.height, b.height, y) + "px", background: `color-mix(in srgb, ${tc[i]} ${y * 100}%, ${P.i === "#1C1C1E" ? P.i : "#FFC24A"})`, borderRadius: "99px", opacity: 1 - enSeg(t, .6, .14) }); });
      if (t >= .8) entDepFin(); else A.raf = requestAnimationFrame(pas);
    }; pas();
  } catch (e) { entDepFin(); }
}
function entDepFin() { const A = entAv; entAv = null; if (!A) return; cancelAnimationFrame(A.raf); clearTimeout(A.sur); A.els.forEach(e => e.remove()); }

/* ---------- toucher, clavier, rotation du téléphone ---------- */
document.addEventListener("click", e => { // un toucher pendant l'ouverture montre l'écran final ; un double toucher sur « Jouer » ne peut pas lancer l'essai
  if (!ENT) return; if (!game || !document.querySelector("#app .ent")) { entFin(); return; } const b = e.target.closest && e.target.closest("[data-g]");
  if (b && (b.dataset.g === "quit" || entPret() && e.isTrusted || !e.isTrusted)) { entFin(); return; }
  e.stopPropagation(); e.preventDefault(); if (performance.now() > ENT.garde) entFin();
}, true);
document.addEventListener("keydown", e => {
  if (e.key !== "Escape" || !game || game.phase !== "intro" || game.tuto || ui.confirm) return; e.preventDefault();
  if (game.regles) { game.regles = false; renderGame(); } else { entFin(); exitGame(); }
});
window.addEventListener("resize", () => { if (!game || game.phase !== "intro" || game.tuto) return; entFin(); entApres(); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!ENT && game && game.phase === "intro") entApres(); });
