# Lapin V5 (24 déc.) : trois stades (src/165) et six humeurs par stade (src/166, 167, 168). Lancer depuis le dossier de travail.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
def traite(src, noms, colonnes):
    I = lire(src); H, W = I.shape[:2]
    # rembg case par case : bien plus sûr sur un pelage de la couleur du fond
    xs = [0] + [int(c * W) for c in colonnes] + [W]; ys = [0, H // 2, H] if len(noms) == 6 else [0, H]
    vu = np.zeros((H, W))
    for y0, y1 in zip(ys, ys[1:]):
        for x0, x1 in zip(xs, xs[1:]): vu[y0:y1, x0:x1] = masque(I[y0:y1, x0:x1])
    a, p = decoupe(I, vu, blanc=True); a = net(I, a)
    a[nd.binary_erosion(vu > .6, iterations=2)] = 1
    if len(noms) == 3:  # petite ombre au sol sous Zapin
        chaud = (I[..., 0] - I[..., 2] > 8) & (I.min(2) > 110); chaud[:int(.86 * H)] = False; chaud[:, int(.3 * W):] = False
        a = np.where(nd.binary_dilation(a < .05, iterations=30, mask=(a < .05) | chaud), 0, a)
    par_case('lapin', I, a, p, noms, colonnes)
traite(165, ['1', '2', '3'], (.33, .65))
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 166), (2, 167), (3, 168)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
# export : même cadrage que 3-export.py (à lancer après lui). Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1': (120, 179, 75), '2': (103, 179, 65), '3': (83, 131, 50),
    '1-joie': (156, 186, 75), '1-triste': (152, 138, 80), '1-surprise': (148, 186, 75), '1-boude': (135, 172, 75), '1-malin': (142, 172, 75), '1-dodo': (69, 200, 70),
    '2-joie': (179, 179, 68), '2-triste': (152, 152, 80), '2-surprise': (138, 172, 70), '2-boude': (165, 186, 72), '2-malin': (138, 193, 72), '2-dodo': (73, 193, 75),
    '3-joie': (172, 193, 65), '3-triste': (138, 117, 70), '3-surprise': (156, 186, 65), '3-boude': (101, 200, 65), '3-malin': (138, 193, 65), '3-dodo': (103, 117, 60)}
BUSTES = {'3-joie', '3-triste', '3-surprise', '3-boude', '3-malin'}  # coupés en bas sur la planche : posés au ras de la vignette
def cadre(n, w, h):
    if n in BUSTES: k = min(104 / w, 104 / h); return k, 120 - h * k
    k = min({'1': 93, '2': 100, '3': 102}[n[0]] / h, 112 / w); return k, (104 if n == '3' else 108) - h * k  # Fulgurine bondit
exporte('lapin', TETES, cadre, agrandi=True)
