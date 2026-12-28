# Cigale V5 (25 déc.) : six humeurs par stade (src/217, 218, 219) ; les portraits des trois stades ne changent pas.
# Fond relié au bord ; les ailes pâles restent pleines, seules les poches de papier relevées sont percées.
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
    creux, _ = nd.label(e < 9)
    for x, y in POCHES.get(src, []):
        assert creux[y, x], (src, x, y); a[nd.binary_dilation(creux == creux[y, x], iterations=2) & (e < 15)] = 0
    a = np.minimum(a, nd.gaussian_filter(nd.minimum_filter(a, 3), .6))
    par_case('cigale', I, a, p, noms, colonnes)
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 217), (2, 218), (3, 219)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
# export : même cadrage que les portraits. Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1-joie': (132, 166, 76), '1-triste': (118, 118, 76), '1-surprise': (110, 172, 76), '1-boude': (124, 160, 76), '1-malin': (104, 160, 76), '1-dodo': (146, 126, 76),
    '2-joie': (178, 96, 70), '2-triste': (84, 70, 70), '2-surprise': (138, 96, 70), '2-boude': (136, 92, 70), '2-malin': (128, 96, 70), '2-dodo': (158, 78, 70),
    '3-joie': (196, 86, 64), '3-triste': (86, 58, 64), '3-surprise': (150, 94, 64), '3-boude': (80, 86, 64), '3-malin': (92, 92, 64), '3-dodo': (142, 64, 64)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 100, '3': 106}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('cigale', TETES, cadre)
