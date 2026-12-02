/* ============ LES FAMILIERS QUI PARLENT (v112) ============
   1. LINES_MORE : répliques en plus (2 par humeur et par espèce) ; petLine (p4_draw.js) les ajoute à celles de l'espèce.
   2. petMemory : souvenirs (anniversaire, série, parties ensemble, pays, victoires), dits à l'ouverture du jeu du jour.
   3. petBanter : relations en groupe, selon le familier de celui ou celle qui mène la journée ; les paires sont celles du chapitre 4.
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
function petBanter(k, pet) {
  let res; try { res = dayResults(k); } catch (e) { return ""; }
  const pl = (res && res.played) || []; if (pl.length < 2) return "";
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

/* ---------- ce que dit le familier en haut de « Aujourd'hui » ---------- */
function petToday(pet, k, used, left, best) {
  if (!used) {
    const m = petMemory(pet, k);
    if (m && (m.strong || hashSeed(k + "mem") % 3 === 0)) return m.line;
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
