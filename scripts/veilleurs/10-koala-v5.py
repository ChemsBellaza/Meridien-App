# Koala V5 (24 déc.) : trois stades (src/174) et six humeurs par stade (src/175, 176, 177). Lancer depuis le dossier de travail.
# Pelage gris et bulles presque couleur papier : ni nettoyage des gris ni perçage, seulement le fond relié au bord.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
def traite(src, noms, colonnes):
    I = lire(src); H, W = I.shape[:2]
    p = np.median(I[:10].reshape(-1, 3), 0); e = nd.gaussian_filter(np.abs(I - p).max(2), .7)
    lb, _ = nd.label(e < 9); bord = np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))
    plein = nd.binary_fill_holes(nd.binary_opening(~np.isin(lb, bord[bord > 0])))
    a = np.clip((e - 6) / 30, 0, 1) * nd.binary_dilation(plein)
    a[nd.binary_erosion(plein, iterations=2)] = 1
    # fond enfermé entre les branches, les bras et le rocher : très uni, contrairement à l'intérieur des bulles
    creux, _ = nd.label(e < 5)
    for j, boite in enumerate(nd.find_objects(creux)):
        z = creux[boite] == j + 1
        y, x = boite[0].start, boite[1].start  # pas dans les bulles, en haut des cases
        if (y % (H // 2) < .42 * (H // 2)) if len(noms) == 6 else (y < .5 * H and x < .77 * W): continue
        if z.sum() > 120 and e[boite][z].mean() < 2.6: a[boite][nd.binary_dilation(z) & (e[boite] < 10)] = 0
    a = np.minimum(a, nd.gaussian_filter(nd.minimum_filter(a, 3), .6))
    par_case('koala', I, a, p, noms, colonnes)
traite(174, ['1', '2', '3'], (.333, .595))
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 175), (2, 176), (3, 177)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
# export : même cadrage que 3-export.py (à lancer après lui). Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1': (221, 131, 80), '2': (159, 124, 70), '3': (262, 124, 50),
    '1-joie': (186, 159, 70), '1-triste': (200, 172, 70), '1-surprise': (200, 159, 70), '1-boude': (207, 159, 70), '1-malin': (214, 159, 70), '1-dodo': (200, 186, 70),
    '2-joie': (152, 152, 70), '2-triste': (131, 166, 70), '2-surprise': (138, 159, 70), '2-boude': (131, 166, 70), '2-malin': (145, 159, 70), '2-dodo': (145, 145, 70),
    '3-joie': (166, 131, 70), '3-triste': (131, 131, 70), '3-surprise': (221, 131, 70), '3-boude': (166, 131, 70), '3-malin': (145, 131, 70), '3-dodo': (145, 145, 70)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 100, '3': 102}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('koala', TETES, cadre, agrandi=True)
