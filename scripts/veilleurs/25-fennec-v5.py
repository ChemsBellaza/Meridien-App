# Fennec V5 (25 déc.) : portraits (src/235 : stade 3 refait avec la gourde ornée d'or), six humeurs par stade (src/234, 238, 239).
# Fond relié au bord ; le blanc peint entre les mèches est retiré ; les poches de papier relevées sont percées.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
POCHES = {238: [(938, 728)]}
def traite(src, noms, colonnes):
    I = lire(src)
    p = np.median(I[:10].reshape(-1, 3), 0); e = nd.gaussian_filter(np.abs(I - p).max(2), .7)
    lb, _ = nd.label(e < 9); bord = np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))
    dehors = np.isin(lb, bord[bord > 0]); plein = nd.binary_fill_holes(nd.binary_opening(~dehors))
    a = np.clip((e - 6) / 30, 0, 1) * nd.binary_dilation(plein); a[nd.binary_erosion(plein, iterations=2)] = 1
    creux, _ = nd.label(I.min(2) > 222)
    for x, y in POCHES.get(src, []):
        assert creux[y, x], (src, x, y); a[nd.binary_dilation(creux == creux[y, x], iterations=2) & (I.min(2) > 190)] = 0
    a[nd.binary_dilation(nd.binary_dilation(dehors, iterations=130, mask=dehors | (I.min(2) > 222))) & (I.min(2) > 200)] = 0
    a = np.minimum(a, nd.gaussian_filter(nd.minimum_filter(a, 3), .6))
    par_case('fennec', I, a, p, noms, colonnes)
traite(235, ['1', '2', '3'], (.3, .64))
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 234), (2, 238), (3, 239)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
# export : même cadrage que les portraits. Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1': (203, 183, 95), '2': (95, 152, 82), '3': (88, 132, 74),
    '1-joie': (214, 163, 90), '1-triste': (181, 106, 95), '1-surprise': (118, 168, 88), '1-boude': (229, 111, 95), '1-malin': (130, 174, 92), '1-dodo': (189, 170, 90),
    '2-joie': (198, 128, 78), '2-triste': (143, 80, 80), '2-surprise': (113, 145, 78), '2-boude': (188, 85, 80), '2-malin': (95, 120, 80), '2-dodo': (147, 140, 78),
    '3-joie': (193, 128, 75), '3-triste': (148, 72, 75), '3-surprise': (113, 125, 75), '3-boude': (205, 70, 75), '3-malin': (95, 135, 75), '3-dodo': (140, 145, 75)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 97, '3': 98}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('fennec', TETES, cadre)
