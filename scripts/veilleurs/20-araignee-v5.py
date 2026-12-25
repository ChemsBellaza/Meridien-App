# Araignée V5 (25 déc.) : six humeurs par stade (src/214, 215, 216) ; les portraits des trois stades ne changent pas.
# Les mailles de la toile et les creux entre les pattes sont du papier : on les perce, sauf près des yeux.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
YEUX = {214: [(955, 145, 1115, 240)], 215: [(975, 118, 1095, 188)]}
def traite(src, noms):
    I = lire(src)
    p = np.median(I[:10].reshape(-1, 3), 0); e = nd.gaussian_filter(np.abs(I - p).max(2), .7)
    lb, _ = nd.label(e < 9); bord = np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))
    plein = nd.binary_fill_holes(nd.binary_opening(~np.isin(lb, bord[bord > 0])))
    a = np.clip((e - 6) / 30, 0, 1) * nd.binary_dilation(plein, iterations=2)
    a[nd.binary_erosion(plein, iterations=2)] = 1
    avant = a.copy()
    sombre = I.max(2) < 90  # pupilles : un blanc qui les touche est un reflet, pas du papier
    creux, _ = nd.label(e < 11)
    for j, boite in enumerate(nd.find_objects(creux)):
        z = creux[boite] == j + 1
        if z.sum() < 60 or e[boite][z].mean() > 8: continue
        bord_z = nd.binary_dilation(np.pad(z, 6), iterations=4)
        y0, x0 = boite[0].start, boite[1].start
        autour = np.pad(sombre, 6)[y0:y0 + z.shape[0] + 12, x0:x0 + z.shape[1] + 12]
        if autour[bord_z].mean() > .12: continue
        a[boite][nd.binary_dilation(z, iterations=2) & (e[boite] < 15)] = 0
    for x0, y0, x1, y1 in YEUX.get(src, []): a[y0:y1, x0:x1] = avant[y0:y1, x0:x1]  # grands yeux ronds des « surprise »
    a = np.minimum(a, nd.gaussian_filter(nd.minimum_filter(a, 3), .6))
    par_case('araignee', I, a, p, noms, (1 / 3, 2 / 3))
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 214), (2, 215), (3, 216)): traite(src, [f'{stade}-{m}' for m in M])
# export : même cadrage que les portraits. Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1-joie': (168, 122, 82), '1-triste': (112, 105, 82), '1-surprise': (185, 130, 82), '1-boude': (195, 95, 82), '1-malin': (148, 100, 82), '1-dodo': (110, 105, 82),
    '2-joie': (172, 122, 80), '2-triste': (105, 90, 80), '2-surprise': (210, 80, 80), '2-boude': (180, 80, 80), '2-malin': (178, 82, 80), '2-dodo': (100, 112, 80),
    '3-joie': (200, 128, 70), '3-triste': (122, 125, 70), '3-surprise': (160, 122, 70), '3-boude': (210, 108, 70), '3-malin': (158, 108, 70), '3-dodo': (90, 190, 75)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 100, '3': 106}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('araignee', TETES, cadre)
