# Aigle V5 (25 déc.) : stade 3 refait avec les lunettes (src/220), six humeurs par stade (src/221, 222, 223).
# Les stades 1 et 2 ne changent pas. Fond relié au bord ; seules les poches de papier relevées sont percées.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
POCHES = {222: [(646, 366)], 223: [(637, 370), (986, 334), (877, 754)]}
SOL = {223: [(815, 730, 945, 785)]}  # trait de sol sous l'aigle endormi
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
    # blanc peint par Gemini entre les plumes : on prolonge le fond dedans, le trait gris du contour l'arrête à la tête
    dehors = np.isin(lb, bord[bord > 0]); clair = I.min(2) > 226
    a[nd.binary_dilation(nd.binary_dilation(dehors, iterations=14, mask=dehors | clair)) & (I.min(2) > 200)] = 0
    for x0, y0, x1, y1 in SOL.get(src, []): a[y0:y1, x0:x1][I[y0:y1, x0:x1].max(2) > 125] = 0
    a = np.minimum(a, nd.gaussian_filter(nd.minimum_filter(a, 3), .6))
    par_case('aigle', I, a, p, noms, colonnes)
traite(220, [None, None, '3'], (.25, .62))
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 221), (2, 222), (3, 223)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
# export : même cadrage que les portraits. Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1-joie': (188, 120, 85), '1-triste': (112, 105, 88), '1-surprise': (166, 122, 85), '1-boude': (122, 122, 88), '1-malin': (166, 122, 88), '1-dodo': (106, 94, 85),
    '2-joie': (208, 78, 75), '2-triste': (85, 95, 80), '2-surprise': (162, 88, 75), '2-boude': (146, 88, 78), '2-malin': (146, 88, 78), '2-dodo': (100, 90, 78),
    '3': (202, 82, 62), '3-joie': (216, 75, 62), '3-triste': (72, 78, 70), '3-surprise': (170, 80, 62), '3-boude': (146, 72, 70), '3-malin': (160, 72, 70), '3-dodo': (85, 82, 70)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 100, '3': 97.3}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('aigle', TETES, cadre)
# Altaïgle : la planche coupe le bout de son aile droite ; le dessin est décalé pour que la coupe tombe hors du cadre
p = APP + '/src/pP6_illustres.js'; s = open(p).read(); a = '"aigle-3": [3.7, 10.8, 112, 97.2, 60.3,'; assert a in s
open(p, 'w').write(s.replace(a, '"aigle-3": [6.2, 10.8, 112, 97.2, 62.8,'))
