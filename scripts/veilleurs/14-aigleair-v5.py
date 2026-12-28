# Aigle des vents V5 (25 déc.) : trois stades (src/190) et six humeurs par stade (src/191, 192, 193). Lancer depuis le dossier de travail.
# Plumage blanc proche du papier : fond relié au bord seulement, perçage réservé aux creux parfaitement unis.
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
    # traits de vent : ils se fondent ; les lettres et le corps (bien cernés) restent pleins
    lies, _ = nd.label(a > .05); t = np.bincount(lies.ravel()); petit = (lies > 0) & (t[lies] < 6000)
    coeur = nd.binary_dilation(nd.binary_fill_holes(e > 30), iterations=2)
    a = np.where(petit & ~coeur, np.minimum(a, np.clip((e - 10) / 45, 0, 1)), a)
    # papier resté entre les pattes : bas de chaque silhouette seulement
    corps, _ = nd.label(a > .5); poche, _ = nd.label(e < 9)
    for j, boite in enumerate(nd.find_objects(corps)):
        if (corps[boite] == j + 1).sum() < 5000: continue
        bas = slice(boite[0].start + int(.78 * (boite[0].stop - boite[0].start)), boite[0].stop), boite[1]
        for k in np.unique(poche[bas]):
            if not k: continue
            z = poche[bas] == k
            if z.sum() > 40 and e[bas][z].mean() < 5: a[bas][nd.binary_dilation(z, iterations=2) & (e[bas] < 14)] = 0
    a = np.minimum(a, nd.gaussian_filter(nd.minimum_filter(a, 3), .6))
    par_case('aigleair', I, a, p, noms, colonnes)
traite(190, ['1', '2', '3'], (.34, .66))
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 191), (2, 192), (3, 193)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
# export : même cadrage que 3-export.py (à lancer après lui). Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1': (198, 134, 90), '2': (158, 93, 70), '3': (160, 98, 48),
    '1-joie': (181, 117, 80), '1-triste': (148, 130, 80), '1-surprise': (176, 117, 80), '1-boude': (106, 125, 80), '1-malin': (104, 125, 80), '1-dodo': (143, 150, 80),
    '2-joie': (212, 99, 62), '2-triste': (148, 94, 65), '2-surprise': (170, 94, 62), '2-boude': (66, 89, 65), '2-malin': (94, 94, 65), '2-dodo': (153, 125, 75),
    '3-joie': (176, 97, 48), '3-triste': (112, 87, 55), '3-surprise': (170, 92, 48), '3-boude': (65, 82, 55), '3-malin': (96, 82, 55), '3-dodo': (112, 180, 60)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 100, '3': 102}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('aigleair', TETES, cadre)
