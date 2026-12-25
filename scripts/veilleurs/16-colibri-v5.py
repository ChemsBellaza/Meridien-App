# Colibri V5 (25 déc.) : trois stades (src/198) et six humeurs par stade (src/199, 200, 201). Lancer depuis le dossier de travail.
# Oiseaux, fleurs et pétales sur papier : fond relié au bord et creux très unis percés.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
POCHES = {}
def traite(src, noms, colonnes):
    I = lire(src)
    p = np.median(I[:10].reshape(-1, 3), 0); e = nd.gaussian_filter(np.abs(I - p).max(2), .7)
    lb, _ = nd.label(e < 9); bord = np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))
    plein = nd.binary_fill_holes(nd.binary_opening(~np.isin(lb, bord[bord > 0])))
    a = np.clip((e - 6) / 30, 0, 1) * nd.binary_dilation(plein)
    a[nd.binary_erosion(plein, iterations=2)] = 1
    creux, _ = nd.label(e < 6)
    for j, boite in enumerate(nd.find_objects(creux)):
        z = creux[boite] == j + 1
        if z.sum() > 150 and e[boite][z].mean() < 2.8: a[boite][nd.binary_dilation(z) & (e[boite] < 11)] = 0
    creux, _ = nd.label(e < 9)
    for x, y in POCHES.get(src, []):
        assert creux[y, x], (src, x, y); a[nd.binary_dilation(creux == creux[y, x], iterations=2) & (e < 15)] = 0
    a = np.minimum(a, nd.gaussian_filter(nd.minimum_filter(a, 3), .6))
    par_case('colibri', I, a, p, noms, colonnes)
traite(198, ['1', '2', '3'], (.335, .668))
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 199), (2, 200), (3, 201)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
# export : même cadrage que 3-export.py (à lancer après lui). Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1': (180, 98, 72), '2': (130, 82, 70), '3': (126, 80, 65),
    '1-joie': (185, 212, 68), '1-triste': (78, 85, 68), '1-surprise': (140, 92, 70), '1-boude': (136, 80, 68), '1-malin': (185, 80, 68), '1-dodo': (108, 92, 68),
    '2-joie': (208, 240, 65), '2-triste': (90, 70, 65), '2-surprise': (120, 62, 65), '2-boude': (165, 66, 65), '2-malin': (130, 66, 65), '2-dodo': (115, 70, 65),
    '3-joie': (212, 278, 58), '3-triste': (90, 70, 62), '3-surprise': (118, 62, 60), '3-boude': (152, 66, 60), '3-malin': (128, 68, 60), '3-dodo': (102, 68, 60)}
def cadre(n, w, h):
    k = min({'1': 90, '2': 98, '3': 104}[n[0]] / h, 112 / w); return k, 106 - h * k
exporte('colibri', TETES, cadre)
