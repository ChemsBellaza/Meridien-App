# Ours V5 (24 déc.) : trois stades (src/169) et six humeurs par stade (src/170, 171, 172). Lancer depuis le dossier de travail.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
def traite(src, noms, colonnes):
    I = lire(src); a, p = decoupe(I, masque(I)); a = net(I, a)
    if src == 172:  # halo des cristaux sur la joie : détouré, il faisait une tache crème
        clair = I.min(2) > 185; H, W = a.shape; clair[int(.2 * H):] = False; clair[:, W // 3:] = False
        a = np.where(nd.binary_dilation(a < .05, iterations=80, mask=(a < .05) | clair), 0, a)
    if src in (169, 173):  # fond enfermé sous le ventre de Montourse (la moitié basse seulement : la neige reste)
        e = nd.gaussian_filter(np.abs(I - p).max(2), .7); creux, _ = nd.label(e < 16)
        for j, boite in enumerate(nd.find_objects(creux)):
            z = creux[boite] == j + 1
            if boite[0].start > .55 * a.shape[0] and boite[1].start > .6 * a.shape[1] and z.sum() > 250 and e[boite][z].mean() < 9:
                a[boite][nd.binary_dilation(z, iterations=2) & (e[boite] < 22)] = 0
    par_case('ours', I, a, p, noms, colonnes)
traite(169, ['1', '2', None], (.263, .60))
traite(173, [None, None, '3'], (.263, .60))  # Montourse aux yeux agrandis
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 170), (2, 171), (3, 172)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
# export : même cadrage que 3-export.py (à lancer après lui). Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1': (124, 124, 90), '2': (159, 103, 70), '3': (127, 83, 52),
    '1-joie': (142, 138, 88), '1-triste': (166, 159, 90), '1-surprise': (138, 138, 88), '1-boude': (228, 131, 90), '1-malin': (145, 117, 90), '1-dodo': (117, 159, 80),
    '2-joie': (170, 124, 65), '2-triste': (183, 117, 75), '2-surprise': (168, 152, 70), '2-boude': (232, 138, 75), '2-malin': (138, 138, 75), '2-dodo': (117, 131, 75),
    '3-joie': (193, 117, 70), '3-triste': (110, 145, 62), '3-surprise': (200, 131, 65), '3-boude': (276, 172, 65), '3-malin': (255, 131, 65), '3-dodo': (117, 214, 65)}
BUSTES = {'2-surprise', '2-malin', '3-joie', '3-surprise', '3-malin'}  # coupés en bas sur la planche : posés au ras de la vignette
def cadre(n, w, h):
    if n in BUSTES: k = min(104 / w, 104 / h); return k, 120 - h * k
    k = min({'1': 93, '2': 100, '3': 102}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('ours', TETES, cadre, agrandi=True)
