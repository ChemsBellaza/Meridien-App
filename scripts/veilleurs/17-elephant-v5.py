# Éléphant V5 (25 déc.) : trois stades (src/202) et six humeurs par stade (src/203, 204, 205). Lancer depuis le dossier de travail.
# Fond relié au bord ; papier enfermé entre ficelle, trompe et pattes percé.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
POCHES = {203: [(275, 665), (1186, 720), (722, 340)], 204: [(327, 179), (713, 597)], 205: [(366, 153), (562, 342), (299, 657), (1196, 709)]}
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
    par_case('elephant', I, a, p, noms, colonnes)
traite(202, ['1', '2', '3'], (.33, .612))
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 203), (2, 204), (3, 205)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
# export : même cadrage que 3-export.py (à lancer après lui). Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1': (200, 118, 92), '2': (166, 96, 76), '3': (160, 88, 68),
    '1-joie': (170, 110, 76), '1-triste': (160, 116, 80), '1-surprise': (150, 110, 76), '1-boude': (172, 112, 76), '1-malin': (170, 110, 76), '1-dodo': (145, 130, 76),
    '2-joie': (155, 96, 72), '2-triste': (135, 96, 72), '2-surprise': (162, 96, 72), '2-boude': (135, 96, 72), '2-malin': (162, 96, 72), '2-dodo': (130, 134, 70),
    '3-joie': (205, 108, 62), '3-triste': (105, 96, 62), '3-surprise': (162, 80, 62), '3-boude': (248, 86, 60), '3-malin': (155, 80, 62), '3-dodo': (160, 148, 62)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 100, '3': 104}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('elephant', TETES, cadre)
