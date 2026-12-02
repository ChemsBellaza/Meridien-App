/* ============ LES FAMILIERS QUI PARLENT (v112) ============
   1. LINES_MORE : répliques en plus (2 par humeur et par espèce) ; petLine (p4_draw.js) les ajoute à celles de l'espèce.
   2. petMemory : souvenirs (anniversaire, série, parties ensemble, pays, victoires), dits à l'ouverture du jeu du jour.
   3. petBanter : relations en groupe. REL (v113) : ce qu'un familier dit d'un autre familier du groupe (18 paires, dans les deux sens, plus « le même que moi ») ; à défaut, il réagit à celui ou celle qui mène la journée ; les paires principales sont celles du chapitre 4. Les répliques ne disent que ce que le joueur peut savoir (le dépôt est public) : aucun secret.
   4. seasonChap : chapitre 6 « La saison », débloqué quand le joueur a traversé la fin d'une saison.
   Rien ici ne touche aux points, aux boussoles ni aux classements : lecture seule. Placé après pH2_story.js. */
const LINES_MORE = {
  renard: { hello: ["J'ai trouvé un raccourci. Enfin, presque.", "Aujourd'hui, je dis toujours la vérité. À peu près."], good: ["Tu vois, la ruse et le savoir font la paire.", "Rien à cacher, cette fois : c'était juste bon."], mid: ["J'ai un plan pour la prochaine fois. Il est presque vrai.", "On a joué fin, mais pas assez."], bad: ["On dira que le jeu était truqué. Non ? Bon.", "Un blanc honnête, c'est déjà un début."] },
  loutre: { hello: ["Les questions, c'est comme les galets : ça se lance.", "L'eau est calme, le défi est frais."], good: ["Cabriole ! Je n'ai pas lâché un seul galet.", "On a fait des vagues, et des bonnes."], mid: ["Quelques éclaboussures, mais on est passés.", "On a bien nagé. Un peu en rond."], bad: ["J'ai bu la tasse, mais j'ai appris des noms.", "Le courant était contre nous. Demain, on le suit."] },
  lapin: { hello: ["Un bond et on y est.", "J'ai déjà lu la question avant qu'elle sorte."], good: ["Trois bonds, trois bonnes réponses.", "Je n'ai même pas eu le temps de douter."], mid: ["Je lirai jusqu'au bout la prochaine fois, promis.", "Vite, mais pas trop mal."], bad: ["Je suis arrivée à côté. Il fallait lire les deux noms.", "Trop vite. C'est ma spécialité, hélas."] },
  ours: { hello: ["Un jeu, un pot de miel, et la journée est belle.", "On s'installe ? Il n'y a pas d'urgence."], good: ["Hm. Voilà qui mérite un bon festin.", "Solide, tranquille, efficace."], mid: ["On a avancé pas à pas. C'est la bonne méthode.", "Ni vite ni mal. Pour un ours, c'est parfait."], bad: ["J'ai posé une pierre à chaque erreur. Elles tiennent debout.", "On retourne à la tanière réfléchir."] },
  tortue: { hello: ["Mille hivers, et chaque défi me surprend encore.", "Viens, je te raconte comment on faisait avant."], good: ["Le temps fait bien les choses.", "J'en ai vu passer, des champions. Tu en es un."], mid: ["Une couche de plus sous le glacier.", "Ce n'est pas la course, c'est le chemin."], bad: ["Rien ne se perd, même une erreur.", "J'ai connu des jours plus rudes. Celui-ci passera."] },
  panda: { hello: ["Une pousse de bambou et une bonne question : parfait.", "Respire avant de répondre."], good: ["Le bambou n'a pas plié. Nous non plus.", "Belle harmonie, belle assiette."], mid: ["L'équilibre tient encore. C'est l'essentiel.", "Une partie douce, comme un thé tiède."], bad: ["On a tenu la carte trop fort. On la lâche.", "Même un maître trébuche sur une pousse."] },
  koala: { hello: ["Cinq minutes de plus… non, allons-y.", "J'ai rêvé d'un fleuve. Je te dirai son nom si je le retrouve."], good: ["Je ne dormais qu'à moitié, et ça a suffi.", "Ce rêve-là était le bon."], mid: ["J'ai somnolé sur une manche. Pas de regrets.", "Une sieste et ça ira mieux."], bad: ["C'était mon heure de sieste. Je plaide non coupable.", "J'ai rêvé la mauvaise réponse."] },
  tigre: { hello: ["Aujourd'hui, je vise le trait de la veille.", "Les autres peuvent courir. Je prends mon élan."], good: ["Un trait de plus sur ma carte.", "Proie attrapée. Suivante."], mid: ["Je suis meilleur qu'hier, c'est déjà ça.", "Pas mon meilleur. Mais je rattrape."], bad: ["Je ne compare pas. Mais je n'oublie pas.", "Un mauvais jour. Le trait de demain sera plus long."] },
  aigle: { hello: ["Je vois la journée d'en haut. Elle est claire.", "Un coup d'aile pour repérer le terrain."], good: ["Pile sur la cible, comme prévu.", "D'en haut, c'était évident."], mid: ["J'ai bien vu, mais pas assez bas. À vérifier.", "Correct. Je redescends contrôler les détails."], bad: ["Je regardais trop haut. Je descends.", "La frontière avait bougé. Je corrige."] },
  lion: { hello: ["Qu'on ouvre les portes du royaume.", "Aujourd'hui, je partage la couronne."], good: ["Le royaume est content.", "Un roi généreux gagne aussi."], mid: ["Un roi digne : ni trop, ni trop peu.", "Le trône attendra une manche."], bad: ["Même le soleil se couche. Il revient.", "Je donne aux autres un jour d'avance."] },
  fennec: { hello: ["Chut. J'entends la question arriver.", "Le désert est calme. Bon signe."], good: ["Tout s'entendait, il suffisait d'écouter.", "Pas un mot de trop, juste ce qu'il fallait."], mid: ["J'ai entendu l'essentiel. Pas tout.", "Un puits à moitié plein, c'est déjà de l'eau."], bad: ["Trop de bruit autour. Je recommence en silence.", "J'ai mal écouté. Ça arrive, même avec de grandes oreilles."] },
  tortueninja: { hello: ["Silence. L'entraînement commence.", "Un geste répété cent fois devient une réponse."], good: ["Pas un bruit, pas une faute.", "Le geste était juste."], mid: ["Un défaut dans mon geste. Je le corrige cette nuit.", "Correct. Je m'entraînerai dans l'ombre."], bad: ["Personne ne m'a vue rater. Compris ?", "Je repasse sur chaque détail ce soir."] },
  singe: { hello: ["Dernière montagne avant le ciel, on y va ?", "Je passais par là. Enfin, j'espère."], good: ["Soixante-douze tours et une victoire.", "Le Ciel n'est qu'un toit, et je l'ai escaladé."], mid: ["Un petit saut manqué. Je rebondis.", "Pas mal, mais je peux faire soixante-douze fois mieux."], bad: ["Je n'ai pas perdu. J'ai changé de forme.", "À vérifier, comme on dit chez moi."] },
  paon: { hello: ["Aujourd'hui, la lumière est pour tout le monde.", "Je déploie la roue, et on commence."], good: ["Toute la salle brille, pas que moi.", "Quelle belle journée."], mid: ["Un peu de lumière, un peu d'ombre. C'est bien.", "Je garde ma roue ouverte pour la suite."], bad: ["Une page sombre. On la rouvre demain, ensemble.", "Je ne commente pas. Je regarde de nouveau."] },
  aigleair: { hello: ["Un vent frais, une nouvelle à porter.", "J'ai tant de choses à te raconter. Après la partie."], good: ["Ce message-là, je le porte partout.", "Le vent nous a portés, et loin."], mid: ["J'ai oublié la moitié du message. Je repars la chercher.", "Pas mal. J'en dirai plus tout bas."], bad: ["Je parlais trop vite. J'écoute, maintenant.", "Le vent a tout emporté. On refait demain."] },
  chouette: { hello: ["Et si on doutait un peu avant de répondre ?", "Je n'ai pas dormi : j'ai réfléchi à tes questions."], good: ["Le doute a servi. Il sert toujours.", "Une étoile de plus a retrouvé son nom."], mid: ["Une question reste en suspens. J'aime ça.", "On a douté au bon endroit. Presque."], bad: ["Et si ce n'était pas ça ? Voilà la question.", "Rien de grave : une étoile attendra demain."] },
  faon: { hello: ["Je marche doucement, mais j'avance.", "Il y a une fleur au pied du défi, je crois."], good: ["Une forêt entière a poussé sous nos pas.", "On a bien arrosé : ça fleurit."], mid: ["Un peu de vert qui revient. C'est déjà bien.", "On avance, doucement."], bad: ["On n'a pas écrasé grand-chose. Ça repoussera.", "Je te laisse un pétale. Il paraît que ça aide."] },
  dragonperle: { hello: ["Quelle est la question que tu n'oses pas poser ?", "La perle est tiède. Une partie s'annonce."], good: ["Tu as trouvé seul. Tu ne l'oublieras pas.", "La perle brille plus fort quand on partage."], mid: ["Ce n'est pas encore la bonne question. La suite arrive.", "La perle hésite. Moi aussi, un peu."], bad: ["Ce que tu ne sais pas, un autre le sait peut-être.", "Garde ce blanc : il appelle quelqu'un à venir voir."] },
  colibri: { hello: ["Je ne me pose pas, je regarde. Prêt ?", "Un battement d'ailes et on commence."], good: ["J'ai tout vu, sans un mouvement de trop.", "Un nectar de choix."], mid: ["J'ai butiné vite. Je reviens plus lentement.", "Presque. L'attention est une forme de mouvement."], bad: ["J'étais trop vif. Je m'arrête une seconde, en plein vol.", "J'ai raté une fleur. Il y en a mille autres."] }
};

/* ---------- souvenirs ---------- */
const plur = (n, un, plu) => n > 1 ? plu : un;
function petMemory(pet, k) {
  let P, X; try { P = progress(); X = petProg(pet.species); } catch (e) { return null; }
  const made = store.profile.created, days = made ? diffDays(made, k) : 0, n = x => x || 0;
  if ([7, 30, 60, 100, 200, 365].includes(days)) return { strong: true, line: `Déjà ${days} jours depuis notre rencontre. Je m'en souviens très bien.` };
  if ([3, 7, 14, 30, 50].includes(n(P.streak))) return { strong: true, line: `${P.streak} jours de suite qu'on joue ensemble. Je les ai tous gardés.` };
  if ([10, 25, 50, 100, 200].includes(n(X.games))) return { strong: true, line: `${X.games} parties ensemble. Je me rappelle chacune, même les ratées.` };
  const soft = [];
  if (n(P.carnet) >= 10) soft.push(`On a tamponné ${P.carnet} pays ensemble. Je me souviens de chaque tampon.`);
  if (n(P.wins) >= 1) soft.push(`Tu as remporté ${P.wins} ${plur(P.wins, "journée", "journées")}. Je ne l'oublie pas.`);
  if (n(P.fmts) >= 8) soft.push(`${P.fmts} jeux différents déjà. Je n'en ai oublié aucun.`);
  if (days >= 2) soft.push(`On joue ensemble depuis ${days} jours. Ça passe vite.`);
  if (n(P.gems) >= 150) soft.push(`${fmtNum(P.gems)} boussoles à nous deux depuis le début. Je les ai comptées.`);
  if (!soft.length) return null;
  return { strong: false, line: soft[hashSeed(k + pet.species + "mem") % soft.length] };
}

/* ---------- relations en groupe ---------- */
const PET_PAIRS = [["renard", "ours"], ["loutre", "tortue"], ["koala", "faon"], ["lapin", "tortueninja"], ["panda", "singe"], ["tigre", "paon"], ["aigle", "chouette"], ["fennec", "aigleair"], ["lion", "colibri"]];
const pairOf = (a, b) => PET_PAIRS.some(p => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a));
// ce que dit un familier (clé de gauche) d'un autre familier du groupe (clé de droite) ; {n} = nom du familier de l'autre, {p} = son joueur.
// Uniquement ce que le joueur peut savoir : rien ici ne révèle un secret.
const REL = {
  "renard>ours": ["{n}, c'est {p}. Il pose une pierre à chaque doute, et je les compte.", "Entre {n} et moi, c'est sept pierres et un chemin."],
  "ours>renard": ["{n} de {p} est dans le coin. Je ne dis pas qu'il va tricher. Je vérifie.", "Hm. {n} de {p}. Il m'a déjà raconté une rivière. Elle n'existait pas."],
  "loutre>tortue": ["{n} de {p} joue aussi. Je lui poserai une question sur son premier fleuve.", "Si {n} sourit aujourd'hui, c'est grâce à moi."],
  "tortue>loutre": ["{n} de {p} est là. Elle me demande toujours un souvenir, et je finis par en raconter un.", "Je réponds à {n} dans le désordre, désormais."],
  "koala>faon": ["{n} de {p}… Sa forêt marche. Ma sieste aussi, parfois.", "Si je m'endors près de {n}, il me porte. Il ne le sait pas."],
  "faon>koala": ["{n} de {p} dort peut-être sur mes racines. Pardon, je continue doucement.", "Avec {n}, on peut marcher doucement et arriver quand même."],
  "lapin>tortueninja": ["{n} de {p} joue ? Je file… non, je lis d'abord. Elle m'a appris ça.", "{n} ne dit rien. C'est son plus beau compliment."],
  "tortueninja>lapin": ["{n} de {p} est là. Elle court encore. Elle apprendra.", "{n} a fait une fois tout le trajet à mon allure. Je ne l'ai pas oublié."],
  "panda>singe": ["{n} de {p} est dans le coin. Soixante-douze formes. Il lui manque la suivante : s'asseoir.", "Je garde un bambou pour {n}. Il dira qu'il passait par là."],
  "singe>panda": ["Maître {n} de {p}. Soixante-douze fois, et lui mange toujours son bambou.", "{n} de {p} est là ? Je n'ai pas perdu. Je passais par là."],
  "tigre>paon": ["{n} de {p} éclaire le sol devant mes pattes. Je regarde le chemin, maintenant.", "Je ne suis plus son rival. Ça m'agace un peu."],
  "paon>tigre": ["{n} de {p} ralentit près de moi. Il fait comme s'il n'avait pas besoin de moi.", "Je laisse ma roue ouverte, au cas où {n} passerait."],
  "aigle>chouette": ["{n} de {p} doute de ma carte. Je descends vérifier, comme chaque soir.", "{n} m'a appris à reconnaître un lac au son. En échange, je lui montre le pays."],
  "chouette>aigle": ["{n} de {p} affirme. Et si ce n'était pas ça ? Je l'attends ce soir.", "{n} passe chaque soir. Il fait semblant de ne pas attendre ma réponse."],
  "fennec>aigleair": ["{n} de {p} est là. Je l'écoute en entier avant de répondre, c'est mon seul secret.", "Il crie cent messages. Un seul compte. Je l'entends."],
  "aigleair>fennec": ["{n} de {p}… Je lui dis les nouvelles importantes tout bas, pour m'entendre.", "Elle me fait répéter. Il en manquait toujours la moitié."],
  "lion>colibri": ["{n} de {p} joue ? Qu'on lui garde une fleur, immobile.", "{n} me fait rester immobile. Je n'ai jamais regardé quelqu'un aussi longtemps."],
  "colibri>lion": ["{n} de {p} partage son repas sans compter. Je suis resté tout un après-midi à le regarder.", "Je ne bats pas des ailes devant {n}. Ça se voit ?"],
  "renard>singe": ["{n} de {p} est dans le coin. Entre complices, on se comprend à demi-mot."],
  "singe>renard": ["{n} de {p} ? Une farce en vue. Je passais par là."],
  "tigre>lion": ["{n} de {p} partage tout. Moi, je compte les places. Il me regarde et rit."],
  "lion>tigre": ["{n} de {p} vise la première place. Il y a de la place à table, tu sais."],
  "loutre>colibri": ["{n} de {p} ne se pose jamais. Je lui apprends à ralentir en l'éclaboussant."],
  "colibri>loutre": ["{n} de {p} éclabousse. Je m'arrête une seconde pour voir la goutte."],
  "ours>tortue": ["{n} de {p}. On se comprend sans parler. C'est reposant."],
  "tortue>ours": ["{n} de {p} est là. Il met trois jours à répondre. Je l'attends avec plaisir."],
  "aigle>aigleair": ["{n} de {p} vole au même endroit que moi. Je vois les frontières, il porte les nouvelles."],
  "aigleair>aigle": ["{n} de {p} fait le tour du continent. Je lui raconte ce qu'il a survolé."],
  "fennec>tortueninja": ["{n} de {p} est silencieuse. Je suis la seule à l'entendre."],
  "tortueninja>fennec": ["{n} de {p} m'entend. Je n'ai pas dit que ça me gênait."],
  "lapin>tortue": ["{n} de {p} arrive toujours la dernière. Je l'attends : ça m'énerve, et ça me repose."],
  "tortue>lapin": ["{n} de {p} court partout. Je lui répondrai demain, elle sera arrivée."],
  "panda>lion": ["{n} de {p} porte une couronne. Je la salue, avec le bambou."],
  "lion>panda": ["Maître {n} de {p}. Il refuse tout, et accepte un repas."],
  "koala>panda": ["{n} de {p} fait la sieste mieux que moi, et il s'entraîne en plus."],
  "panda>koala": ["{n} de {p} dort. Je l'envie un peu."]
};
const REL_SAME = ["Le même familier que moi : {n} de {p}. On se croirait devant un miroir.", "{n} de {p} me ressemble. Ça fait toujours un petit effet."];
const relFill = (s, r) => s.replace(/\{n\}/g, petName(r.pet)).replace(/\{p\}/g, r.name);
function petBanter(k, pet) {
  let res; try { res = dayResults(k); } catch (e) { return ""; }
  const pl = (res && res.played) || []; if (pl.length < 2) return "";
  // 1. un familier du groupe que le mien connaît (ou le même que lui) : sa réplique, deux jours sur trois
  const known = pl.filter(r => !r.me && r.pet && r.pet.species && (r.pet.species === pet.species || REL[pet.species + ">" + r.pet.species]));
  if (known.length && hashSeed(k + pet.species + "rel") % 3 !== 0) {
    const r = known.includes(pl[0]) ? pl[0] : known[hashSeed(k + pet.species) % known.length];
    const L = r.pet.species === pet.species ? REL_SAME : REL[pet.species + ">" + r.pet.species];
    return relFill(L[hashSeed(k + pet.species + r.pet.species + "l") % L.length], r);
  }
  const lead = pl[0], me = pl.find(r => r.me), other = lead.me ? pl[1] : lead;
  if (!other || !other.pet || !other.pet.species) return "";
  const sp = pet.species, os = other.pet.species, on = petName(other.pet), who = other.name, h = hashSeed(k + sp + os);
  const pair = pairOf(sp, os) && sp !== os;
  if (lead.me) {
    if (sp === "dragonperle") return `On est devant. ${on} de ${who} me pose déjà une question.`;
    return pair ? `On est devant, mais ${on} de ${who} n'est pas loin. On se connaît trop bien pour se lâcher.`
      : [`On mène la journée. ${on} de ${who} ne lâchera pas facilement.`, `En tête pour l'instant. ${who} et ${on} vont vouloir répondre.`][h % 2];
  }
  if (me && me.pos === lead.pos) return `On est à égalité avec ${who}. ${on} et moi, on se regarde.`;
  if (sp === "dragonperle") return `${on} de ${who} est devant. Je les connais tous : celui-là aime les réponses rapides.`;
  return pair ? `${on} de ${who} est devant. On se connaît : ça ne durera pas.`
    : [`${who} et ${on} sont devant. On les rattrape ?`, `${on} mène avec ${who}. Gardons-les en vue.`, `Devant, il y a ${on} de ${who}. J'ai un œil dessus.`][h % 3];
}

/* ---------- retour après une absence (v117, lot E du lore) ----------
   store.visit = { last, gap } : dernier jour d'ouverture et écart (en jours) avec la visite d'avant. Paliers 3, 7, 14 et 30 jours.
   Jamais de reproche : un jour manqué détend le fil, il ne le casse pas. Message dit toute la journée du retour, puis il disparaît. */
const ABSENCE_TIERS = [30, 14, 7, 3];
const ABSENCE = {
  3: ["Te revoilà. Trois jours, ce n'est rien : j'ai gardé ta place.", "Le fil s'était un peu détendu. Il suffit de le reprendre ensemble.", "Je t'attendais sans compter. Enfin, un peu."],
  7: ["Une semaine ! Le fil est resté là, et moi aussi.", "Tu as manqué quelques jeux, pas moi : j'ai gardé les souvenirs.", "Bon retour. On reprend doucement, sans rien rattraper."],
  14: ["Deux semaines, et tu es là. Je n'ai pas oublié une seule de nos parties.", "Le fil a un peu dormi. Il se réveille quand tu le tiens.", "Quelle joie. Rien n'a changé, sauf que j'ai de quoi te raconter."],
  30: ["Un mois. Je n'ai jamais cessé de garder ton bout du fil.", "Te voilà enfin. Je ne te demande rien : raconte-moi juste où tu étais.", "Longtemps, mais jamais trop. Tout est là, intact."]
};
const ABSENCE_CIGALE = {
  3: ["Trois jours. J'ai compté sur mes ailes, et je me suis trompée d'un. Bon retour."],
  7: ["Sept jours. J'ai chanté un peu, puis je me suis tue pour t'attendre."],
  14: ["Quatorze jours. Je viens d'en rattraper sept sur mes ailes. Il m'en reste sept."],
  30: ["Un mois. Mon sablier ne s'est pas vidé tout à fait : il t'attendait."]
};
function noteVisit(k) { // appelée à l'ouverture de « Aujourd'hui » ; ne change rien tant que le jour est le même
  const v = store.visit || (store.visit = { last: "", gap: 0 });
  if (v.last === k) return;
  v.gap = v.last ? Math.max(0, diffDays(v.last, k)) : 0; v.last = k; save();
}
function petAbsence(pet, k) {
  noteVisit(k);
  const gap = store.visit.gap || 0, tier = ABSENCE_TIERS.find(t => gap >= t); if (!tier) return null;
  const pool = pet.species === "cigale" ? ABSENCE_CIGALE[tier].concat(ABSENCE[tier]) : ABSENCE[tier];
  return pool[hashSeed(k + pet.species + "abs") % pool.length];
}

/* ---------- ce que dit le familier en haut de « Aujourd'hui » ---------- */
function petToday(pet, k, used, left, best) {
  const away = petAbsence(pet, k); // un retour passe avant tout le reste, toute la journée
  if (away && !used) return away;
  if (!used) {
    const m = petMemory(pet, k);
    if (m && (m.strong || hashSeed(k + "mem") % 3 === 0)) return m.line;
    const fr = typeof petFragment === "function" ? petFragment(pet, k) : null; // v116 : fragment de Veilleur (pH4_story_late.js)
    if (fr) return fr;
    const b = petBanter(k, pet);
    if (b && hashSeed(k + "ban") % 2 === 0) return b;
    return petLine(pet.species, "hello", k);
  }
  if (left > 0) return petLine(pet.species, "mid", k);
  const b = petBanter(k, pet);
  if (b && hashSeed(k + "fin") % 2 === 0) return b;
  return petLine(pet.species, best >= 400 ? "good" : "mid", k + "d");
}

/* ---------- chapitre 6 : « La saison » ---------- */
const SEASON_TITLE = "La saison";
const STORY_SEASON = {
  renard: "À la fin de la saison, les Veilleurs se retrouvent sur la ligne du Méridien. Pyrénard n'a plus de raccourci à raconter. Il pose sa carte à côté des autres, avec ses blancs. Ce sont les seuls que personne ne conteste.",
  ours: "Quand une saison finit, Montourse compte ses pierres. Il en a posé une à chaque erreur, et il les regarde sans amertume : elles forment un muret, et on peut s'y asseoir. Il fait de la place à qui passe.",
  loutre: "Marélou termine la saison en remontant un fleuve jusqu'à sa source. Elle y retrouve les noms du début, un peu usés, et les répète une dernière fois avant de repartir. On ne descend un fleuve qu'après l'avoir remonté.",
  tortue: "Banquisa ajoute une couche à son glacier à chaque fin de saison. Celle-ci contient ton nom et le jour où tu as commencé. Elle prétend n'avoir rien choisi. La glace, pourtant, est plus claire à cet endroit.",
  koala: "Sylvoala dort toute la dernière nuit de la saison, et c'est la seule fois où il ne rêve de rien. Au réveil, la carte des forêts compte de nouveaux arbres. Il dit qu'il n'y est pour rien : tu les as appris pendant qu'il dormait.",
  faon: "À chaque fin de saison, Édencerf s'arrête et regarde derrière lui. Là où il est passé, le gris a cédé au vert. Il ne s'en vante pas. Il demande seulement qui a réappris le nom de cette vallée, et il t'attend à l'orée.",
  lapin: "Fulgurine fait le tour de toutes les liaisons à la fin d'une saison. Pour une fois, elle ne court pas : elle suit chaque ligne à pas lents, en lisant les deux noms. C'est la seule façon, découvre-t-elle, de ne pas arriver à côté.",
  tortueninja: "La dernière nuit de la saison, Kagetortue refait chaque geste appris depuis le début. Rien ne manque. Personne ne l'a vue, et la carte des détails est intacte. Au matin, elle laisse un trait sur ta page. Tu ne le remarqueras pas.",
  panda: "Grandmaîtrao ne fête pas la fin de la saison. Il pose la patte au centre de la carte, respire, et sourit : les plis sont détendus. Il dit que c'est le meilleur résultat, et qu'aucun classement ne le mesure.",
  singe: "Wukong rentre de chaque saison avec des noms du bord de la carte. Cette fois, il en rapporte un qu'il n'a pas inventé. Il le montre à tout le monde avant de dire « à vérifier ». Il est très fier de cette phrase.",
  tigre: "Éclipsigre relit sa carte des chemins parcourus à la fin de la saison. Elle est plus longue que la dernière fois. C'est la seule comparaison qu'il s'autorise, et elle lui suffit.",
  paon: "À la fin de la saison, Héliopaon ouvre sa roue sur les pages qu'on n'osait plus lire. Quelques-unes ont retrouvé leur couleur. Il ne dit pas lesquelles : il laisse chacun reconnaître la sienne.",
  aigle: "Altaïgle survole toutes les frontières à la fin de la saison et descend vérifier celles qui ont bougé. Il en note trois. Il garde l'ancien tracé de chacune, sans regret : ce sont les cartes d'hier qui expliquent celles d'aujourd'hui.",
  chouette: "En fin de saison, Athénuit rallume une dernière étoile. Elle en laisse une autre sans nom, exprès, pour la saison suivante. Elle te demande, sans insister, ce que tu voudrais comprendre d'ici là.",
  lion: "Rugior confie sa couronne, le dernier soir de la saison, aux Veilleurs un par un. Elle fait le tour de la table et lui revient intacte. Il dit que c'est la seule façon de la porter sans qu'elle pèse.",
  fennec: "Saharaja écoute la fin de la saison dans le sable : tout ce qui a été dit, et ce qui ne l'a pas été. Elle garde le second pour elle, doucement. Un jour, elle te le répétera, quand tu seras prêt à l'entendre.",
  aigleair: "À chaque fin de saison, Tornaigle porte un seul message, très court, qu'il a mis des mois à apprendre. Il le dit à voix basse à celui qui a joué jusqu'au bout. Il vient de te le dire : il parle de toi.",
  colibri: "Vibracolibri reste immobile en plein vol à la fin de la saison, pour tout voir d'un coup : les noms retrouvés, les fleurs butinées, la carte un peu plus pleine. Aucun de ses battements d'ailes n'a été perdu. Il est reconnaissant.",
  dragonperle: "Perlodragon réunit les Veilleurs une fois par saison et leur pose une seule question. Cette fois : « Qu'avez-vous appris, et de qui ? » Personne n'a de mal à répondre. Ils citent tous quelqu'un qui joue."
};
// vrai quand une saison s'est terminée depuis l'arrivée du joueur (il en a donc vécu une fin)
const seasonLived = () => { const c = store.profile.created; return !!c && c < seasonOf(today()).start; };
function seasonChap(pet, got) {
  const txt = STORY_SEASON[pet.species]; if (!txt) return null;
  if (got >= 3 && seasonLived()) return { open: true, html: `<li class="chap"><b>Chapitre 6 · ${SEASON_TITLE}</b><p>${esc(txt)}</p></li>` };
  return { open: false, html: `<li class="chap lock"><b>Chapitre 6 · ???</b><p>${I.lock}<span> Se débloque quand une saison se termine, une fois ton familier évolué au 3e stade.</span></p></li>` };
}
