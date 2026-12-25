# Tortue des glaces V5 (24 déc.) : trois stades (src/153) et six humeurs par stade (src/154, 155, 156). Lancer depuis le dossier de travail.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
def pompon(I, a, x0, y0, x1, y1):
    # pompon blanc sur fond crème : tout ce que ses traits entourent, jusqu'au bonnet, est plein
    x0, y0, x1, y1 = x0 - 8, y0 - 8, x1 + 8, y1 + 22
    c = I[y0:y1, x0:x1]; e = nd.gaussian_filter(np.abs(c - np.median(I[:10].reshape(-1, 3), 0)).max(2), .5)
    m = np.pad((e > 7) | (a[y0:y1, x0:x1] > .9), 10)
    m = nd.binary_fill_holes(nd.binary_closing(m, iterations=5))[10:-10, 10:-10]
    a[y0:y1, x0:x1] = np.maximum(a[y0:y1, x0:x1], nd.gaussian_filter(nd.binary_opening(m, iterations=2).astype(float), .6))
def traite(src, noms, pompons=()):
    I = lire(src); a, p = decoupe(I, masque(I)); a = net(I, a)
    for b in pompons: pompon(I, a, *b)
    lb, n = nd.label(a > .25); t = nd.sum(a > .25, lb, range(1, n + 1))  # miettes d'ombre au sol
    a[nd.binary_dilation(np.isin(lb, [i + 1 for i in range(n) if t[i] < 600]), iterations=3) & ~np.isin(lb, [i + 1 for i in range(n) if t[i] >= 600])] = 0
    for n, z in planche(I, a, noms, miette=400).items(): sauve(f'tortue-{n}', I, a, p, z)
traite(153, ['1', '2', '3'], [(481, 239, 539, 285)])
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
traite(154, [f'1-{m}' for m in M])
traite(155, [f'2-{m}' for m in M], [(208, 36, 270, 69), (591, 51, 654, 98), (1055, 45, 1113, 96), (226, 435, 288, 483), (589, 433, 654, 472), (908, 542, 966, 576)])
traite(156, [f'3-{m}' for m in M])
# export : même cadrage que 3-export.py (à lancer après lui). Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1': (274, 112, 80), '2': (58, 90, 63), '3': (53, 160, 48),
    '1-joie': (158, 113, 87), '1-triste': (209, 118, 88), '1-surprise': (153, 118, 86), '1-boude': (183, 124, 88), '1-malin': (154, 129, 85), '1-dodo': (105, 145, 85),
    '2-joie': (155, 101, 72), '2-triste': (63, 117, 70), '2-surprise': (153, 106, 72), '2-boude': (86, 112, 68), '2-malin': (76, 112, 68), '2-dodo': (98, 144, 72),
    '3-joie': (82, 148, 50), '3-triste': (43, 240, 50), '3-surprise': (61, 153, 48), '3-boude': (99, 153, 50), '3-malin': (83, 158, 50), '3-dodo': (60, 261, 52)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 100, '3': 102}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('tortue', TETES, cadre, agrandi=True)
