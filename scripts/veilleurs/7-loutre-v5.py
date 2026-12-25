# Loutre V5 (24 déc.) : trois stades (src/161) et six humeurs par stade (src/162, 163, 164). Lancer depuis le dossier de travail.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
def traite(src, noms, colonnes):
    I = lire(src); a, p = decoupe(I, masque(I)); a = net(I, a); H, W = a.shape
    e = nd.gaussian_filter(np.abs(I - p).max(2), .7); creux, _ = nd.label(e < 9)  # fond enfermé entre un bras et la tête
    for j, boite in enumerate(nd.find_objects(creux)):
        z = creux[boite] == j + 1
        y = boite[0].start  # seulement à hauteur des bras : plus bas, l'écume de la vague a la couleur du fond
        if y % (H // (2 if len(noms) == 6 else 1)) > (.6 if len(noms) == 6 else .5) * (H // (2 if len(noms) == 6 else 1)): continue
        if z.sum() > 40 and e[boite][z].mean() < 5: a[boite][nd.binary_dilation(z, iterations=2) & (e[boite] < 16)] = 0
    # les formes d'eau flottent au-dessus des têtes : on range par case de la planche, et non par taille
    lb, n = nd.label(a > .25); t = nd.sum(a > .25, lb, range(1, n + 1)); centres = nd.center_of_mass(a > .25, lb, range(1, n + 1))
    case = [sum(x > c * W for c in colonnes) + 3 * int(len(noms) == 6 and y > H / 2) for y, x in centres]
    for k, nom in enumerate(noms):
        z = np.isin(lb, [i + 1 for i in range(n) if case[i] == k and t[i] >= 40])
        sauve(f'loutre-{nom}', I, a, p, nd.binary_dilation(z, iterations=2))
traite(161, ['1', '2', '3'], (.30, .62))
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 162), (2, 163), (3, 164)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
# export : même cadrage que 3-export.py (à lancer après lui). Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1': (152, 155, 90), '2': (168, 122, 68), '3': (248, 70, 42),
    '1-joie': (163, 180, 85), '1-triste': (195, 148, 90), '1-surprise': (108, 182, 85), '1-boude': (162, 165, 90), '1-malin': (158, 172, 88), '1-dodo': (150, 195, 85),
    '2-joie': (142, 134, 68), '2-triste': (195, 125, 80), '2-surprise': (110, 158, 68), '2-boude': (165, 132, 68), '2-malin': (158, 130, 72), '2-dodo': (125, 140, 75),
    '3-joie': (182, 148, 62), '3-triste': (192, 158, 62), '3-surprise': (182, 160, 62), '3-boude': (185, 155, 62), '3-malin': (180, 158, 62), '3-dodo': (135, 155, 68)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 100, '3': 102}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('loutre', TETES, cadre, agrandi=True)
