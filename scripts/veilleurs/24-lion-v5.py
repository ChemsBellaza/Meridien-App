# Lion V5 (25 déc.) : portraits (src/231 : queue entière au stade 2, stade 3 refait), six humeurs par stade (src/232, 229, 233).
# Fond relié au bord ; le blanc peint entre les mèches est retiré ; les poches de papier relevées sont percées.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
POCHES = {229: [(629, 741)], 231: [(846, 469)], 232: [(657, 746), (1062, 748)], 233: [(604, 349), (634, 744), (1055, 753)]}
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
    par_case('lion', I, a, p, noms, colonnes)
traite(231, ['1', '2', '3'], (.31, .64))
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 232), (2, 229), (3, 233)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
# export : même cadrage que les portraits. Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1': (194, 144, 100), '2': (111, 132, 92), '3': (127, 143, 92),
    '1-joie': (190, 118, 92), '1-triste': (112, 118, 95), '1-surprise': (132, 128, 95), '1-boude': (172, 125, 95), '1-malin': (120, 112, 95), '1-dodo': (118, 122, 92),
    '2-joie': (188, 105, 90), '2-triste': (108, 108, 92), '2-surprise': (134, 122, 92), '2-boude': (168, 108, 92), '2-malin': (100, 105, 92), '2-dodo': (112, 118, 92),
    '3-joie': (188, 118, 90), '3-triste': (92, 118, 92), '3-surprise': (134, 122, 92), '3-boude': (166, 118, 92), '3-malin': (140, 118, 92), '3-dodo': (108, 118, 92)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 97, '3': 98}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('lion', TETES, cadre)
