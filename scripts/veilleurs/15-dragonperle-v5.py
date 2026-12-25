# Dragon à la perle V5 (25 déc.) : trois stades (src/194) et six humeurs par stade (src/195, 196, 197). Lancer depuis le dossier de travail.
# Perle et nuages proches du papier : fond relié au bord, creux très unis entre les anneaux, halos fondus.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
HALOS = {194: (1175, 275, 37, 92), 195: (351, 160, 47, 90), 196: (335, 118, 35, 82), 197: (122, 205, 27, 76)}
POCHES = {194: [(1267, 244), (1394, 390), (1327, 199)], 195: [(941, 247)], 196: [(167, 208), (272, 206)],
    197: [(604, 168), (247, 152), (1072, 152), (239, 185), (704, 271), (961, 298), (307, 286), (1124, 288), (208, 565), (162, 684), (664, 751), (278, 760)]}
def traite(src, noms, colonnes):
    I = lire(src); H, W = I.shape[:2]
    p = np.median(I[:10].reshape(-1, 3), 0); e = nd.gaussian_filter(np.abs(I - p).max(2), .7)
    lb, _ = nd.label(e < 9); bord = np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))
    plein = nd.binary_fill_holes(nd.binary_opening(~np.isin(lb, bord[bord > 0])))
    a = np.clip((e - 6) / 30, 0, 1) * nd.binary_dilation(plein)
    a[nd.binary_erosion(plein, iterations=2)] = 1
    creux, _ = nd.label(e < 6)
    for j, boite in enumerate(nd.find_objects(creux)):
        z = creux[boite] == j + 1
        if z.sum() > 150 and e[boite][z].mean() < 2.8: a[boite][nd.binary_dilation(z) & (e[boite] < 11)] = 0
    # papier enfermé entre les anneaux, la gorge et les bras : points relevés sur la planche (nuages et perles restent pleins)
    creux, _ = nd.label(e < 9)
    for x, y in POCHES[src]:
        z = creux == creux[y, x]; assert creux[y, x], (src, x, y)
        a[nd.binary_dilation(z, iterations=2) & (e < 15)] = 0
    a = np.minimum(a, nd.gaussian_filter(nd.minimum_filter(a, 3), .6))
    # perle qui brille : halo redessiné en dégradé rond (centre x, y, rayon de la perle, rayon du halo, sur la planche)
    if src in HALOS:
        cx, cy, r, R = HALOS[src]; y, x = np.ogrid[:H, :W]; d = np.hypot(x - cx, y - cy)
        clair, _ = nd.label((e < 40) & (d > r + 2)); dehors = np.unique(np.concatenate([clair[0], clair[-1], clair[:, 0], clair[:, -1]]))
        pale = np.isin(clair, dehors[dehors > 0]) & (d < R + 80)
        a = np.where(pale, np.clip((R - d) / (R - r), 0, 1) * .9, a)
    par_case('dragonperle', I, a, p, noms, colonnes)
traite(194, ['1', '2', '3'], (.3, .64))
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 195), (2, 196), (3, 197)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
# export : même cadrage que 3-export.py (à lancer après lui). Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1': (171, 114, 100), '2': (158, 110, 62), '3': (158, 100, 52),
    '1-joie': (185, 112, 85), '1-triste': (125, 118, 85), '1-surprise': (135, 122, 85), '1-boude': (96, 116, 85), '1-malin': (93, 124, 85), '1-dodo': (110, 118, 85),
    '2-joie': (195, 100, 65), '2-triste': (80, 108, 65), '2-surprise': (172, 108, 65), '2-boude': (170, 108, 65), '2-malin': (88, 108, 65), '2-dodo': (110, 110, 70),
    '3-joie': (143, 92, 50), '3-triste': (88, 108, 50), '3-surprise': (196, 85, 50), '3-boude': (141, 98, 50), '3-malin': (114, 98, 50), '3-dodo': (122, 130, 55)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 100, '3': 102}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('dragonperle', TETES, cadre)
