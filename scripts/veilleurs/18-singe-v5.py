# Singe V5 (25 déc.) : trois stades (src/206) et six humeurs par stade (src/207, 208, 209). Lancer depuis le dossier de travail.
# Fond relié au bord ; les nuages restent pleins, seules les poches de papier relevées sont percées.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
POCHES = {206: [(1326, 53), (901, 180), (720, 211), (784, 404), (1337, 423)], 208: [(685, 313), (628, 311), (681, 327), (536, 538), (585, 706), (223, 709), (227, 725)],
    209: [(1026, 62), (222, 65), (621, 82), (942, 237), (606, 456), (235, 457), (936, 533), (632, 718), (235, 720), (617, 732)]}
REBOUCHE = {208: [(480, 712, 750, 825)]}
def traite(src, noms, colonnes):
    I = lire(src)
    p = np.median(I[:10].reshape(-1, 3), 0); e = nd.gaussian_filter(np.abs(I - p).max(2), .7)
    lb, _ = nd.label(e < 9); bord = np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))
    plein = nd.binary_fill_holes(nd.binary_opening(~np.isin(lb, bord[bord > 0])))
    # nuage au contour ouvert (stade 2, air malin) : on le referme avant de le remplir
    for x0, y0, x1, y1 in REBOUCHE.get(src, []):
        z = np.pad(plein[y0:y1, x0:x1], 40)
        plein[y0:y1, x0:x1] |= nd.binary_fill_holes(nd.binary_closing(z, iterations=28))[40:-40, 40:-40]
    a = np.clip((e - 6) / 30, 0, 1) * nd.binary_dilation(plein)
    a[nd.binary_erosion(plein, iterations=2)] = 1
    creux, _ = nd.label(e < 9)
    for x, y in POCHES.get(src, []):
        assert creux[y, x], (src, x, y); a[nd.binary_dilation(creux == creux[y, x], iterations=2) & (e < 15)] = 0
    a = np.minimum(a, nd.gaussian_filter(nd.minimum_filter(a, 3), .6))
    par_case('singe', I, a, p, noms, colonnes)
traite(206, ['1', '2', '3'], (.34, .63))
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 207), (2, 208), (3, 209)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))

# export : même cadrage que 3-export.py (à lancer après lui). Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1': (196, 108, 88), '2': (146, 82, 58), '3': (146, 102, 50),
    '1-joie': (162, 100, 80), '1-triste': (156, 100, 80), '1-surprise': (170, 100, 80), '1-boude': (172, 108, 80), '1-malin': (172, 105, 80), '1-dodo': (115, 112, 80),
    '2-joie': (132, 102, 58), '2-triste': (112, 76, 58), '2-surprise': (180, 98, 58), '2-boude': (114, 76, 58), '2-malin': (156, 84, 58), '2-dodo': (152, 80, 60),
    '3-joie': (148, 112, 52), '3-triste': (112, 102, 52), '3-surprise': (158, 105, 52), '3-boude': (136, 102, 52), '3-malin': (146, 105, 52), '3-dodo': (162, 144, 54)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 100, '3': 106}[n[0]] / h, 112 / w); return k, 109 - h * k
exporte('singe', TETES, cadre)
