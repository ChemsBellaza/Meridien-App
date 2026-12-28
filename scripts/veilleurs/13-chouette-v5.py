# Chouette V5 (25 déc.) : trois stades (src/186) et six humeurs par stade (src/187, 188, 189). Lancer depuis le dossier de travail.
# Face crème proche du papier : fond relié au bord seulement, et perçage réservé aux creux parfaitement unis.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
def traite(src, noms, colonnes):
    I = lire(src)
    p = np.median(I[:10].reshape(-1, 3), 0); e = nd.gaussian_filter(np.abs(I - p).max(2), .7)
    lb, _ = nd.label(e < 9); bord = np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))
    plein = nd.binary_fill_holes(nd.binary_opening(~np.isin(lb, bord[bord > 0])))
    a = np.clip((e - 6) / 30, 0, 1) * nd.binary_dilation(plein)
    a[nd.binary_erosion(plein, iterations=2)] = 1
    creux, _ = nd.label(e < 6)
    for j, boite in enumerate(nd.find_objects(creux)):
        z = creux[boite] == j + 1
        if z.sum() > 150 and e[boite][z].mean() < 2.6: a[boite][nd.binary_dilation(z) & (e[boite] < 11)] = 0
    # étoiles, lune et gouttes détachées : leur lueur fond au lieu de faire une tache
    lies, n = nd.label(a > .05); t = np.bincount(lies.ravel()); petit = (lies > 0) & (t[lies] < 6000)
    coeur = nd.binary_dilation(nd.binary_fill_holes(e > 17), iterations=2)  # les formes elles-mêmes restent pleines
    a = np.where(petit & ~coeur, np.minimum(a, np.clip((e - 10) / 40, 0, 1)), a)
    # papier resté entre les pattes : bas de chaque silhouette seulement (la face est plus haut)
    corps, _ = nd.label(a > .5); poche, _ = nd.label(e < 9)
    for j, boite in enumerate(nd.find_objects(corps)):
        if (corps[boite] == j + 1).sum() < 5000: continue
        bas = slice(boite[0].start + int(.78 * (boite[0].stop - boite[0].start)), boite[0].stop), boite[1]
        for k in np.unique(poche[bas]):
            if not k: continue
            z = poche[bas] == k
            if z.sum() > 25 and e[bas][z].mean() < 7: a[bas][nd.binary_dilation(z, iterations=2) & (e[bas] < 16)] = 0
    a = np.minimum(a, nd.gaussian_filter(nd.minimum_filter(a, 3), .6))
    par_case('chouette', I, a, p, noms, colonnes)
traite(186, ['1', '2', '3'], (.32, .565))
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 187), (2, 188), (3, 189)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
# export : même cadrage que 3-export.py (à lancer après lui). Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1': (155, 119, 90), '2': (153, 72, 65), '3': (227, 57, 45),
    '1-joie': (196, 112, 75), '1-triste': (163, 112, 80), '1-surprise': (170, 117, 75), '1-boude': (91, 112, 80), '1-malin': (120, 112, 80), '1-dodo': (112, 122, 80),
    '2-joie': (212, 99, 75), '2-triste': (122, 110, 90), '2-surprise': (186, 120, 75), '2-boude': (91, 99, 80), '2-malin': (166, 99, 80), '2-dodo': (220, 99, 85),
    '3-joie': (222, 92, 62), '3-triste': (117, 108, 75), '3-surprise': (181, 108, 65), '3-boude': (194, 102, 75), '3-malin': (182, 108, 75), '3-dodo': (215, 102, 75)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 100, '3': 102}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('chouette', TETES, cadre)
