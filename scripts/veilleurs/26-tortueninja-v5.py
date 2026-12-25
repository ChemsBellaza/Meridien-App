# Tortue ninja V5 (25 déc.) : stades 1 et 2 (src/240), stade 3 refait qui fait « chut » (src/241), six humeurs par stade (src/242-244).
# Fond relié au bord ; le blanc peint entre les mèches est retiré ; les poches de papier relevées sont percées.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
POCHES = {241: [(295, 666)], 244: [(1731, 225), (937, 442), (914, 975)]}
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
    par_case('tortueninja', I, a, p, noms, colonnes)
traite(240, ['1', '2', None], (.34, .62))
traite(241, ['3'], ())
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 242), (2, 243), (3, 244)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
# export : même cadrage que les portraits. Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1': (205, 110, 108), '2': (170, 80, 80), '3': (160, 65, 62),
    '1-joie': (185, 95, 95), '1-triste': (170, 95, 93), '1-surprise': (160, 95, 95), '1-boude': (185, 95, 95), '1-malin': (170, 90, 92), '1-dodo': (100, 105, 95),
    '2-joie': (205, 90, 88), '2-triste': (215, 100, 100), '2-surprise': (175, 90, 85), '2-boude': (190, 90, 92), '2-malin': (175, 85, 85), '2-dodo': (95, 150, 92),
    '3-joie': (222, 62, 60), '3-triste': (165, 78, 75), '3-surprise': (205, 62, 60), '3-boude': (210, 75, 78), '3-malin': (165, 60, 62), '3-dodo': (130, 115, 70)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 97, '3': 98}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('tortueninja', TETES, cadre)
