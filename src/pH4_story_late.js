/* ============ L'HISTOIRE DES FAMILIERS, FIN (v116, lot D du lore « Le Fil ») ============
   Chapitre 7 « Le non-dit » (120 parties avec ce familier) et chapitre 8 « Ce qui vient ensuite » (200 parties) : le familier avoue ce qu'il taisait,
   puis ce qu'il espère à deux. Textes écrits à partir du caractère visible de chaque familier uniquement : le dépôt est public, aucun secret du monde
   (la vraie histoire du fil, des lampes, du Tracé) n'est ici. Les chapitres sont lus dans l'ordre 1 à 8 par petStory() (pH_story.js).
   « Fragments » : une phrase de Veilleur, une fois de temps en temps à l'accueil, à partir de 20 parties avec ce familier (petFragment, appelé par petToday).
   Placé après pP3_newpets2.js (il lit SPECIES). */
const LATE_NEED = [{ k: "games", v: 120 }, { k: "games", v: 200 }];
const LATE_TITLES = ["Le non-dit", "Ce qui vient ensuite"];
const STORY_LATE = {
  renard: ["Pyrénard ment encore parfois, pour rire, et son front le trahit à chaque fois. Il avoue qu'il aime ça : être deviné lui donne l'impression d'être connu.", "Il ne triche plus que pour te faire sourire, et tu le sais. Il espère qu'un jour, une vérité dite sans détour lui fera le même effet."],
  loutre: ["Marélou rit beaucoup pour mieux retenir, car elle a peur d'oublier. Elle avoue qu'un nom oublié lui pèse plus que dix noms appris.", "Elle a compris qu'on n'oublie pas ce qu'on a partagé. Elle te donne un nom de fleuve par jour, pour que tu le gardes à ta place."],
  koala: ["Sylvoala dort tout le temps, et il sait pourtant mieux que personne ce qu'on apprend. Il avoue qu'il fait semblant de dormir quand il ne sait pas répondre.", "Il a cessé de faire semblant. Il te demande de l'attendre quand il hésite : une bonne réponse arrive souvent en dormant."],
  lapin: ["Fulgurine court partout et ne sait jamais où elle va. Elle avoue qu'elle s'arrête rarement parce qu'elle craint de ne pas trouver sa route en silence.", "Elle découvre qu'on peut courir et savoir où l'on va, à condition d'être deux. Elle te laisse tenir la carte, et elle bondit."],
  ours: ["Montourse met trois jours à changer d'avis, et change d'avis à la première gentillesse. Il avoue qu'il craint de décevoir ceux qui comptent sur lui.", "Il n'a plus peur de se tromper : chaque pierre de plus rend le mur plus solide. Il te propose de l'appuyer, à ton tour, quand tu doutes."],
  tortue: ["Banquisa garde tout, et souffre de ne pas pouvoir tout partager. Elle avoue que certains hivers étaient si longs qu'elle n'a pas su les raconter.", "Elle en raconte un par saison, doucement. Elle sait maintenant qu'un souvenir dit à quelqu'un ne pèse plus la même chose."],
  aigle: ["Altaïgle voit tout de haut et rate ses propres plumes. Il avoue qu'il se sent seul à cette hauteur, et qu'il descend de plus en plus souvent.", "Il se pose à côté de toi pour regarder la même carte. Il espère que tu lui diras ce qu'il ne voit pas de là-haut."],
  panda: ["Grandmaîtrao est maître de combat et ne combat jamais. Il avoue qu'il a peur de ce qu'il pourrait casser s'il se laissait aller.", "Il a trouvé : la force sert à porter. Il te montre sa première planche intacte et dit qu'elle est plus belle ainsi."],
  tigre: ["Éclipsigre vise la première place et ne veut rien comparer. Il avoue qu'il a besoin des autres pour savoir où il en est, et qu'il déteste ça.", "Il a cessé de les compter. Il court contre lui-même, et il t'invite à mesurer l'écart : celui de la veille."],
  lion: ["Rugior donne tout et ne sait pas recevoir. Il avoue que les cadeaux le gênent, et qu'il les range sans les ouvrir.", "Il a ouvert un cadeau devant toi. Il a ri, puis il a dit merci, et il espère que tu entendras le mot, plus que l'or."],
  fennec: ["Saharaja entend tout et voudrait ne plus rien entendre. Elle avoue qu'il lui arrive de se boucher les oreilles pour avoir un instant de silence.", "Elle a trouvé son silence : le tien, quand tu réfléchis. Elle s'y repose, et elle entend le puits."],
  tortueninja: ["Kagetortue travaille pour qu'on ne la voie pas, et rêve qu'on la voie. Elle avoue qu'elle attend, chaque soir, un mot de son maître qui ne vient pas.", "Elle a compris que le mot n'est pas nécessaire. Elle te laisse la voir un instant, et elle repart dans l'ombre, plus légère."],
  singe: ["Wukong défie tout, puis dit « à vérifier ». Il avoue qu'il a encore peur de la montagne, et que c'est elle qui lui a appris la prudence.", "Il ne défie plus pour prouver, il défie pour comprendre. Il te propose un pari : celui qui doute le mieux gagne."],
  paon: ["Héliopaon brille pour les autres et n'ose pas pour lui. Il avoue qu'il n'a jamais ouvert sa roue un jour où personne ne doutait.", "Il l'a ouverte un matin, sans raison, devant le miroir d'une flaque. Il a trouvé ça beau, et il en parle encore."],
  aigleair: ["Tornaigle porte toutes les nouvelles et n'en écoute aucune. Il avoue qu'il ne se souvient plus du dernier message qu'on lui a vraiment adressé.", "Il s'arrête pour t'écouter jusqu'au bout, avant de repartir. Il dit que c'est son plus long vol, et que tu l'as accompagné."],
  chouette: ["Athénuit doute de tout, et c'est ce qui rassure. Elle avoue qu'elle doute aussi de sa propre sagesse, et qu'elle n'en a parlé à personne.", "Elle a douté à voix haute, devant toi, et rien ne s'est effondré. Elle dit que c'est la plus belle constellation de la nuit."],
  faon: ["Édencerf craint d'écraser, et il avance. Il avoue qu'il a longtemps cru que la forêt qui le suivait lui reprochait chaque pas.", "Il a compris qu'elle le suivait par amitié. Il marche maintenant au milieu, et il t'invite à le suivre un peu."],
  dragonperle: ["Perlodragon sait presque tout et ne donne que des questions. Il avoue qu'il garde une question sans réponse depuis très longtemps, sa préférée.", "Il te la confie. Il ne veut pas que tu y répondes : il veut que tu la gardes avec lui, et que tu la changes un peu."],
  colibri: ["Vibracolibri bouge sans cesse pour rester immobile. Il avoue qu'il a peur de ce qu'il verrait s'il se posait pour de bon.", "Il s'est posé sur ton épaule. Il a regardé longtemps, et il a trouvé que ça ne faisait pas si peur."],
  luciole: ["Aurélume éclaire tout le monde et se croit invisible. Elle avoue qu'elle a peur de s'éteindre sans avoir servi à quelque chose.", "Elle brille encore, et tu l'as regardée jusqu'au bout. Elle sait désormais que servir, c'est parfois seulement être là."],
  elephant: ["Mammouthéon rend service en tout et retient tout. Il avoue que ses souvenirs pèsent, et qu'il n'ose pas en poser un seul.", "Il a posé un souvenir devant toi, doucement. Il n'a pas disparu, et c'est la première fois qu'il l'a vu de loin."],
  baleine: ["Abyssonge chante lentement, et sa chanson arrive en retard. Elle avoue qu'elle a perdu le début de son chant, et qu'elle chante le reste pour le retrouver.", "Elle a chanté avec toi. Le début n'est pas revenu, mais le reste a trouvé de nouveaux mots."],
  araignee: ["Arachnelle relie tout le monde et ne sait pas se laisser relier. Elle avoue qu'elle garde toujours un nœud de rechange, au cas où.", "Elle a laissé quelqu'un tirer sur un fil. Il a tenu, et elle l'a noué elle-même."],
  cigale: ["Chronigale ne se souvient pas de ce qu'elle a fait pendant ses longs sommeils. Elle avoue qu'elle en a honte, un peu, quand tu reviens.", "Tu es revenu, et elle a chanté plus fort. Elle dit que le temps qu'on lui garde n'est jamais perdu."]
};
const LATE_FRAGMENTS = [
  "Un Veilleur raconte : « Je ne savais pas qu'on pouvait apprendre en s'ennuyant. Puis on m'a montré une carte. »",
  "Un Veilleur raconte : « Chaque jour à la même heure, quelqu'un tire sur le fil. Je l'attends toujours. »",
  "Un Veilleur raconte : « Ce qu'on oublie ne disparaît pas toujours. Parfois, ça se déplace. »",
  "Un Veilleur raconte : « J'ai vu un lieu changer de place. Il n'avait pas l'air perdu. »",
  "Un Veilleur raconte : « On est plus lourd à plusieurs, et pourtant on porte plus loin. »",
  "Un Veilleur raconte : « Un jour manqué, ce n'est pas un jour perdu. C'est un jour qu'on rattrape. »",
  "Un Veilleur raconte : « Il y a des nuits où le fil chante. Il faut se taire pour l'entendre. »",
  "Un Veilleur raconte : « Les cartes sont belles quand elles sont tracées, et plus belles quand elles servent. »",
  "Un Veilleur raconte : « On m'a dit que je n'avais pas besoin de tout savoir. J'ai mis longtemps à le croire. »",
  "Un Veilleur raconte : « Il suffit d'une personne qui apprend pour qu'un morceau de carte se redessine. »",
  "Un Veilleur raconte : « Ce soir, j'ai compté mes chapitres. Il m'en reste. Ça me rassure. »",
  "Un Veilleur raconte : « Je n'ai jamais su qui a tendu le premier fil. Je le tiens quand même. »"
];
// chapitres 7 et 8 : lus dans petStory (pH_story.js) après le chapitre 6
function lateChaps(pet, got, prog) {
  const T = STORY_LATE[pet.species]; if (!T) return [];
  return T.map((txt, i) => got >= 3 && prog.games >= LATE_NEED[i].v
    ? { open: true, html: `<li class="chap"><b>Chapitre ${i + 7} · ${LATE_TITLES[i]}</b><p>${esc(txt)}</p></li>` }
    : { open: false, html: `<li class="chap lock"><b>Chapitre ${i + 7} · ???</b><p>${I.lock}<span> Se débloque après ${LATE_NEED[i].v} parties avec ce familier${got >= 3 ? ` : encore ${Math.max(0, LATE_NEED[i].v - prog.games)}` : ""}.</span></p></li>` });
}
// une phrase de Veilleur, environ un jour sur cinq, à partir de 20 parties avec ce familier
function petFragment(pet, k) {
  let X; try { X = petProg(pet.species); } catch (e) { return null; }
  if (!X || (X.games || 0) < 20 || hashSeed(k + pet.species + "frag") % 5 !== 0) return null;
  const open = Math.min(LATE_FRAGMENTS.length, 3 + Math.floor(((X.games || 0) - 20) / 15)); // la réserve s'ouvre avec les parties
  return LATE_FRAGMENTS[hashSeed(k + pet.species + "fragn") % open];
}
