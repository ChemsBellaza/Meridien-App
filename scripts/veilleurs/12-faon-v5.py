# Faon V5 (25 déc.) : trois stades (src/182) et six humeurs par stade (src/183, 184, 185). Lancer depuis le dossier de travail.
# Aquarelle claire (herbe, pétales) : fond relié au bord, puis les creux très unis entre les bois et les pattes.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
def traite(src, noms, colonnes):
    I = lire(src)
    p = np.median(I[:10].reshape(-1, 3), 0); e = nd.gaussian_filter(np.abs(I - p).max(2), .7)
    lb, _ = nd.label(e < 9); bord = np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))
    plein = nd.binary_fill_holes(nd.binary_opening(~np.isin(lb, bord[bord > 0])))
    a = np.clip((e - 6) / 30, 0, 1) * nd.binary_dilation(plein)
    a[nd.binary_erosion(plein, iterations=2)] = 1
    creux, _ = nd.label(e < 7)
    for j, boite in enumerate(nd.find_objects(creux)):
        z = creux[boite] == j + 1
        if z.sum() > 25 and e[boite][z].mean() < 3.4: a[boite][nd.binary_dilation(z) & (e[boite] < 12)] = 0
    # grandes poches de papier entre les pattes et l'herbe, un peu moins unies que les autres
    creux, _ = nd.label(e < 9)
    for j, boite in enumerate(nd.find_objects(creux)):
        z = creux[boite] == j + 1
        if z.sum() > 250 and e[boite][z].mean() < 5.2: a[boite][nd.binary_dilation(z, iterations=2) & (e[boite] < 15)] = 0
    a = np.minimum(a, nd.gaussian_filter(nd.minimum_filter(a, 3), .6))
    par_case('faon', I, a, p, noms, colonnes)
traite(182, ['1', '2', '3'], (.333, .665))
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 183), (2, 184), (3, 185)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
# export : même cadrage que 3-export.py (à lancer après lui). Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1': (93, 108, 90), '2': (158, 93, 65), '3': (108, 129, 50),
    '1-joie': (207, 112, 75), '1-triste': (96, 106, 75), '1-surprise': (145, 117, 75), '1-boude': (220, 106, 75), '1-malin': (99, 117, 75), '1-dodo': (110, 127, 75),
    '2-joie': (207, 110, 68), '2-triste': (117, 110, 68), '2-surprise': (139, 104, 68), '2-boude': (220, 104, 68), '2-malin': (86, 110, 68), '2-dodo': (175, 125, 68),
    '3-joie': (108, 130, 48), '3-triste': (127, 142, 48), '3-surprise': (145, 134, 48), '3-boude': (210, 138, 48), '3-malin': (99, 138, 48), '3-dodo': (130, 180, 55)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 100, '3': 102}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('faon', TETES, cadre)
