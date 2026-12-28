# Paon V5 (25 déc.) : trois stades (src/178) et six humeurs par stade (src/179, 180, 181). Lancer depuis le dossier de travail.
# Or pâle et halo proches du papier : fond relié au bord, puis seulement les creux très unis entre les plumes et les pattes.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
def traite(src, noms, colonnes):
    I = lire(src)
    p = np.median(I[:10].reshape(-1, 3), 0); e = nd.gaussian_filter(np.abs(I - p).max(2), .7)
    lb, _ = nd.label(e < 11); bord = np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))
    plein = nd.binary_fill_holes(nd.binary_opening(~np.isin(lb, bord[bord > 0])))
    a = np.clip((e - 7) / 30, 0, 1) * nd.binary_dilation(plein)
    a[nd.binary_erosion(plein, iterations=2)] = 1
    creux, _ = nd.label(e < 6)
    for j, boite in enumerate(nd.find_objects(creux)):
        z = creux[boite] == j + 1
        if z.sum() > 25 and e[boite][z].mean() < 3.2: a[boite][nd.binary_dilation(z) & (e[boite] < 12)] = 0
    # halos du paon adulte : fondu progressif au lieu d'un bord découpé
    H, W = a.shape; zone = np.zeros(a.shape, bool)
    if src == 178: zone[:, int(.66 * W):] = True
    if src == 181: zone[:H // 2, :W // 3] = True; zone[:H // 2, 2 * W // 3:] = True
    if zone.any():
        clair, _ = nd.label(e < 55); dehors = np.unique(np.concatenate([clair[0], clair[-1], clair[:, 0], clair[:, -1]]))
        halo = np.isin(clair, dehors[dehors > 0]) & zone
        a = np.where(halo, np.minimum(a, np.clip((e - 8) / 55, 0, 1)), a)
    a = np.minimum(a, nd.gaussian_filter(nd.minimum_filter(a, 3), .6))
    # papier resté entre les tiges des aigrettes : en haut de chaque silhouette seulement (les yeux sont plus bas)
    corps, _ = nd.label(a > .5)
    for j, boite in enumerate(nd.find_objects(corps)):
        z = corps[boite] == j + 1
        if z.sum() < 5000: continue
        haut = z.copy(); haut[int(.2 * z.shape[0]):] = False
        a[boite][nd.binary_dilation(haut, iterations=2) & (e[boite] < 16)] = 0
    par_case('paon', I, a, p, noms, colonnes)
traite(178, ['1', '2', '3'], (.333, .66))
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 179), (2, 180), (3, 181)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
# export : même cadrage que 3-export.py (à lancer après lui). Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1': (153, 140, 85), '2': (222, 85, 52), '3': (145, 130, 48),
    '1-joie': (240, 130, 85), '1-triste': (108, 130, 85), '1-surprise': (120, 137, 85), '1-boude': (92, 132, 85), '1-malin': (105, 137, 85), '1-dodo': (96, 168, 85),
    '2-joie': (222, 90, 52), '2-triste': (320, 98, 52), '2-surprise': (150, 94, 52), '2-boude': (260, 94, 52), '2-malin': (224, 94, 52), '2-dodo': (118, 99, 62),
    '3-joie': (222, 123, 50), '3-triste': (68, 84, 52), '3-surprise': (146, 138, 50), '3-boude': (74, 84, 52), '3-malin': (112, 88, 52), '3-dodo': (156, 102, 55)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 100, '3': 102}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('paon', TETES, cadre)
