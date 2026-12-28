# Baleine V5 (25 déc.) : trois stades (src/210) et six humeurs par stade (src/211, 212, 213). Lancer depuis le dossier de travail.
# Fond relié au bord ; bulles et jet restent pleins, seules les poches de papier relevées sont percées.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
POCHES = {213: [(1119, 732)]}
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
    par_case('baleine', I, a, p, noms, colonnes)
traite(210, ['1', '2', '3'], (.337, .627))
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 211), (2, 212), (3, 213)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))

# export : même cadrage que 3-export.py (à lancer après lui). Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1': (292, 200, 92), '2': (108, 195, 90), '3': (142, 185, 80),
    '1-joie': (256, 212, 90), '1-triste': (105, 182, 90), '1-surprise': (100, 172, 90), '1-boude': (270, 165, 90), '1-malin': (125, 212, 90), '1-dodo': (140, 195, 90),
    '2-joie': (265, 195, 88), '2-triste': (90, 165, 88), '2-surprise': (110, 182, 88), '2-boude': (262, 145, 88), '2-malin': (112, 172, 88), '2-dodo': (105, 170, 88),
    '3-joie': (135, 168, 80), '3-triste': (90, 192, 80), '3-surprise': (110, 175, 80), '3-boude': (262, 180, 80), '3-malin': (112, 180, 80), '3-dodo': (108, 212, 80)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 98, '3': 106}[n[0]] / h, 112 / w); return k, 106 - h * k
exporte('baleine', TETES, cadre)
