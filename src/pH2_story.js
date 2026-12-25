/* ============ L'HISTOIRE DES FAMILIERS, SUITE (v97) : chapitres 4 et 5 ============
   RÈGLES DU MONDE (à respecter pour toute nouvelle histoire)
   1. Les premiers cartographes ont tracé le Méridien, la ligne d'où l'on mesure tout. Les Veilleurs en sont des étincelles tombées.
   2. Quand une connaissance est oubliée, un morceau de la carte s'efface.
   3. Chaque Veilleur garde un morceau de la carte, et ne peut le redessiner qu'avec quelqu'un qui apprend.
   4. Un Veilleur ne grandit jamais seul : au chapitre 4, il en rencontre un autre qui lui montre ce qui lui manque.
   5. Pas de combat, pas de méchant : ce qui menace la carte, c'est l'oubli.

   Chapitre 4 « La rencontre » : 50 parties avec ce familier. Chapitre 5 « Le morceau de carte » : 80 parties.
   Les noms employés sont ceux du 3e stade. Les rencontres vont par paires (le dragon-perle, 19e, les relie toutes).
   Placé après pH_story.js. */
const STORY_NEED = [{ k: "games", v: 50 }, { k: "games", v: 80 }];
const STORY_TITLES = ["La rencontre", "Le morceau de carte"];
const STORY_MORE = {
  renard: [
    "Un soir, Pyrénard traversa la montagne en jurant connaître un raccourci. Montourse ne répondit pas. Il posa une pierre au bord du chemin chaque fois que la flamme sur le front du renard restait éteinte. À la septième, Pyrénard s'assit. « Tu sais que je mens ? » Montourse réfléchit trois jours. « Je sais où tu t'es perdu », dit-il enfin. Depuis, les sept pierres marquent le seul raccourci qui existe vraiment.",
    "Son morceau de carte est celui des chemins que les cartographes avaient inventés pour ne pas avouer qu'ils ne savaient pas. Pyrénard les efface un à un. Il laisse du blanc à la place, et il y tient : un blanc honnête appelle quelqu'un à aller voir. Chaque fois que tu cherches au lieu de faire semblant, un vrai chemin apparaît."
  ],
  ours: [
    "Montourse suivait Pyrénard parce qu'il était le seul à ne pas voir quand on se moquait de lui. Le renard lui raconta une rivière qui n'existait pas. L'ours marcha deux jours pour la voir, puis revint avec une pierre. « Elle n'y est pas », dit-il, sans colère. Personne n'avait encore vérifié une histoire de Pyrénard. Le renard garda la pierre, et raconta moins vite.",
    "Son morceau de carte est celui des montagnes. On les croit finies pour toujours, elles montent et s'usent encore. Montourse les redessine très lentement, trait après trait, et recommence quand il se trompe. Les cartes qu'il corrige ne s'effacent plus : chaque erreur y a laissé une pierre, et ce sont elles qui tiennent le dessin."
  ],
  loutre: [
    "Marélou voulut faire rire Banquisa, qui n'avait pas souri depuis un hiver très long. Elle nagea sur le dos, jongla avec des galets, éclaboussa. Rien. Alors elle demanda le nom du premier fleuve qu'avait connu la tortue. Banquisa le chercha longtemps, le trouva, et sourit. Marélou comprit qu'une question posée au bon moment est aussi une façon de jouer.",
    "Son morceau de carte est celui des eaux : les fleuves, leurs sources et les endroits où ils se jettent. Un fleuve dont plus personne ne dit le nom devient un simple trait bleu. Marélou nage le long de ces traits en répétant les noms jusqu'à ce qu'ils reviennent. Il lui faut quelqu'un pour les répéter avec elle, sinon le courant les emporte."
  ],
  tortue: [
    "Banquisa portait mille hivers de souvenirs et n'en racontait aucun : ils étaient trop lourds à trier. Marélou en tira un au hasard, en jouant, puis un autre. La tortue protesta que ce n'était pas l'ordre. « Quel ordre ? » demanda la loutre. Banquisa y réfléchit une saison. Depuis, elle raconte, dans le désordre, et rien ne s'est perdu.",
    "Son morceau de carte est celui des choses disparues : les côtes d'autrefois, les villes englouties, les noms qu'on ne donne plus. Ils ne figurent sur aucune carte neuve. Banquisa les garde sous son glacier, en couches, une par année. Quand quelqu'un demande ce qu'il y avait là avant, la glace s'éclaircit et le vieux dessin remonte."
  ],
  koala: [
    "Sylvoala s'endormit au pied d'Édencerf, sans savoir que la forêt du cerf marchait. Il se réveilla très loin, entouré d'arbres qu'il ne connaissait pas. Il aurait pu s'inquiéter. Il apprit leurs noms, un par sieste. Le soir venu, il les récita au cerf, qui les avait fait pousser sans jamais savoir comment on les appelait.",
    "Son morceau de carte est celui des forêts. Il ne le dessine pas : il le rêve, et au réveil le trait est là. Mais un rêve ne range que ce qu'on lui a donné pendant la journée. C'est pourquoi Sylvoala attend que tu aies appris quelque chose avant de fermer les yeux. Les jours où rien n'entre, la carte ne bouge pas."
  ],
  faon: [
    "Édencerf trouva Sylvoala endormi sur ses racines et n'osa plus avancer. Toute la forêt attendit. Au troisième jour, le koala ouvrit un œil et dit qu'on pouvait très bien marcher avec quelqu'un qui dort, à condition d'aller doucement. Le cerf essaya. C'était la première fois qu'on lui demandait de continuer au lieu de faire attention.",
    "Son morceau de carte est celui des terres qu'on a crues perdues : champs brûlés, vallées abandonnées. Les cartographes les laissaient en gris. Édencerf les traverse sans se presser, et le vert revient derrière lui. Il ne revient que si quelqu'un accepte de réapprendre ce qui poussait là, car la terre ne se souvient pas toute seule."
  ],
  lapin: [
    "Fulgurine défia Kagetortue à la course et gagna avant que la tortue ait fait un pas. Puis elle s'aperçut qu'elle ignorait où était l'arrivée. Kagetortue marchait déjà dans la bonne direction. Elle ne dit rien, ne se retourna pas. Fulgurine revint, se plaça à côté d'elle et fit tout le trajet à son allure, une seule fois. Elle n'en a jamais oublié le chemin.",
    "Son morceau de carte est celui des liaisons : les routes, les câbles, tout ce qui relie vite un lieu à un autre. Quand une ligne s'efface, deux villes cessent de se parler. Fulgurine la retrace d'un bond, mais seulement après avoir lu les deux noms jusqu'au bout. Tracée trop vite, la ligne arrive à côté."
  ],
  tortueninja: [
    "Kagetortue s'entraînait la nuit, là où personne ne passait. Une nuit, un éclair s'arrêta net devant elle : Fulgurine, perdue. La lapine regarda le même geste répété cent fois et demanda à quoi il servait. La tortue n'avait jamais eu à l'expliquer. En cherchant les mots, elle découvrit un défaut dans son geste, qu'elle corrigea la nuit suivante.",
    "Son morceau de carte est celui des détails : la petite île, le col, la frontière qui fait un détour. Ce sont les premiers à s'effacer, parce qu'on croit pouvoir s'en passer. Kagetortue repasse sur chacun, chaque nuit, sans témoin. La carte paraît n'avoir jamais changé, et c'est la preuve que le travail a été fait."
  ],
  panda: [
    "Wukong voulut mesurer sa force à celle de Grandmaîtrao. Il changea soixante-douze fois de forme. Le panda finissait son bambou. À la dernière métamorphose, le singe, essoufflé, demanda pourquoi il ne se battait pas. « Tu n'avais pas fini de te montrer », répondit le maître en lui tendant une pousse. Ils mangèrent. Wukong dit encore qu'il n'a pas perdu.",
    "Son morceau de carte est celui du centre, là où le papier se plie et se déchire en premier. Grandmaîtrao n'y dessine presque rien. Il pose la patte dessus et respire jusqu'à ce que les plis se détendent. Alors les noms redeviennent lisibles. Il dit qu'on lit mal une carte quand on la tient trop fort, et que c'est pareil pour une question."
  ],
  singe: [
    "Après la montagne, Wukong chercha quelqu'un qui n'ait rien à lui apprendre, pour se reposer d'apprendre. Il choisit un panda qui dormait. Le lendemain, il savait respirer avant de répondre, tomber sans se vexer et reconnaître un bon bambou. Il en fut très contrarié. Il revient pourtant chaque printemps, en disant qu'il passait par là.",
    "Son morceau de carte est le bord : ce qui se trouve après la dernière montagne dessinée. Wukong y court le premier et en revient avec des noms. Avant, il aurait inventé le reste pour impressionner. Maintenant il trace ce qu'il a vu, s'arrête, et écrit « à vérifier ». C'est la phrase qui lui a coûté le plus d'effort."
  ],
  tigre: [
    "Une nuit d'éclipse, Éclipsigre croisa la seule lumière qui restait : Héliopaon. Il crut à un rival et voulut savoir lequel des deux on voyait le mieux. Le paon replia sa roue et éclaira seulement le sol, devant les pattes du tigre. Pour la première fois, Éclipsigre regarda le chemin au lieu du classement. Il vit qu'il avait déjà beaucoup avancé.",
    "Son morceau de carte est celui des chemins parcourus. Les autres cartes montrent où aller, la sienne montre d'où l'on vient. Sans elle, on se croit toujours au point de départ. Éclipsigre y ajoute un trait à chaque partie, bonne ou mauvaise. Il ne la compare à aucune autre : sur la sienne, le seul à rattraper est le trait de la veille."
  ],
  paon: [
    "Héliopaon voulut offrir sa lumière à Éclipsigre, qui répondit qu'il voyait très bien dans le noir. Le paon allait se replier, comme au temps où l'on se moquait de lui. Puis il remarqua que le tigre ralentissait près de lui. Il resta ouvert, sans rien dire. Ils firent la route jusqu'à l'aube, l'un faisant comme s'il n'avait pas besoin de l'autre.",
    "Son morceau de carte est celui des pages qu'on n'ose plus ouvrir : les matières où l'on s'est trompé une fois et qu'on évite depuis. L'encre pâlit à force de rester à l'ombre. Héliopaon ouvre sa roue au-dessus et attend. Il ne commente pas les erreurs. Il suffit qu'on regarde de nouveau pour que le trait reprenne sa couleur."
  ],
  aigle: [
    "Altaïgle se vantait de tout voir de haut. Athénuit lui demanda ce qu'il voyait la nuit. Rien, dut-il avouer. La chouette l'emmena voler sans bruit et lui apprit à reconnaître un lac au son. En échange, au matin, il lui montra la forme entière du pays qu'elle ne connaissait que par morceaux. Ni l'un ni l'autre n'avait la carte complète.",
    "Son morceau de carte est celui des frontières. Elles bougent plus que les montagnes, et une carte juste hier peut être fausse aujourd'hui. Altaïgle les survole, puis descend vérifier ligne par ligne. Il redessine sans prendre parti et sans regretter l'ancien tracé. Il garde tout de même les vieilles cartes : elles disent comment on en est arrivé là."
  ],
  chouette: [
    "Athénuit observa longtemps Altaïgle avant de lui parler. Il affirmait, elle doutait, et leurs conversations n'avançaient pas. Un jour, elle lui demanda : « Et si ta rivière était une route ? » Il rit, puis descendit voir. C'en était une. Depuis, l'aigle passe chaque soir lui demander de quoi il devrait douter, et fait semblant de ne pas attendre la réponse.",
    "Son morceau de carte est le ciel, par lequel les premiers cartographes trouvaient leur place. Une étoile qu'on ne sait plus nommer ne guide plus personne. Athénuit les rallume une à une, chaque fois qu'une question trouve sa réponse. Elle laisse exprès quelques points sans nom : une carte sans question en suspens ne donne plus envie de lever les yeux."
  ],
  fennec: [
    "Tornaigle arriva dans le désert avec cent messages et les cria tous à la fois. Saharaja se couvrit les oreilles, puis les découvrit : sous le vacarme, un message parlait d'un puits à sec. Elle le répéta seul, lentement. L'aigle se tut. Depuis, avant de porter une nouvelle importante, il passe la dire tout bas à la fennec, pour s'entendre.",
    "Son morceau de carte est celui des puits et des sources cachées, que rien ne montre à la surface. Les cartographes les trouvaient en écoutant ceux qui vivaient là. Quand on cesse de les écouter, les points d'eau disparaissent du dessin. Saharaja pose l'oreille sur le papier et attend. Elle n'ajoute un point que lorsqu'elle l'a entendu deux fois."
  ],
  aigleair: [
    "Tornaigle croyait que porter un message, c'était le dire vite. Saharaja lui fit répéter le sien à voix basse : il en manquait la moitié, la plus utile. Il retourna la chercher à l'autre bout du monde. Quand il revint, elle l'écouta en entier avant de répondre. Il découvrit que cela faisait du bien, et se mit à le faire pour les autres.",
    "Son morceau de carte est celui des vents. Aucun trait fixe : ils changent de saison et de force, et portent les graines, la pluie, les nouvelles. Une carte sans eux montre des pays qui ne se touchent pas. Tornaigle les dessine en passant, d'un coup d'aile. Chaque fois que tu expliques à quelqu'un ce que tu viens d'apprendre, il en ajoute un."
  ],
  lion: [
    "Rugior, qui donnait à tout le monde, ne savait pas quoi offrir à Vibracolibri : un grain de pollen lui suffisait. Le colibri lui demanda autre chose, de rester immobile avec lui devant une seule fleur. Le lion n'avait jamais regardé aussi longtemps quelqu'un sans rien lui donner. L'étoile de son front brilla quand même.",
    "Son morceau de carte est celui des lieux où l'on s'est entraidé : un gué qu'on a fait passer à un inconnu, une table où il restait une place. Aucun cartographe ne les marquait, faute de relief à dessiner. Rugior les note en or. Il refuse d'en faire un trésor : il montre la carte à qui veut, et c'est ainsi que les points se multiplient."
  ],
  colibri: [
    "Vibracolibri visitait mille fleurs par jour et croyait les connaître. Devant Rugior, il s'arrêta, intrigué : le lion partageait son repas sans compter. Le colibri resta en vol sur place tout un après-midi pour comprendre ce qu'il voyait. Il ne butina rien d'autre. C'est la seule journée dont il peut raconter chaque instant.",
    "Son morceau de carte est celui du minuscule : ce qu'on ne voit qu'en s'arrêtant. Le nom d'un ruisseau, la couleur d'un toit, le détail qui distingue deux lieux presque pareils. Vibracolibri se tient au-dessus, immobile à force de battre des ailes. Si ton attention part ailleurs, le point se brouille. Reviens, et il redevient net."
  ],
  dragonperle: [
    "Perlodragon alla voir chaque Veilleur avec une seule question : « Qu'est-ce que tu ne sais pas ? » Le renard mentit, puis se reprit. L'ours demanda trois jours. Le singe se fâcha. Le dragon notait chaque réponse dans sa perle. Quand il les relut ensemble, il vit que le blanc de l'un était souvent le savoir d'un autre. C'est lui qui les présente depuis.",
    "Son morceau de carte n'a aucun dessin : c'est la marge, là où les cartographes écrivaient leurs questions. On la découpe souvent pour gagner de la place. Perlodragon la recoud. Il n'y répond jamais lui-même. Il attend que quelqu'un lise une question, la reprenne à son compte et parte chercher. La carte entière commence toujours dans ce coin-là."
  ]
};
