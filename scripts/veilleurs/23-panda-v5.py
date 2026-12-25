# Panda V5 (25 déc.) : six humeurs par stade (src/224, 225, 226), portrait du stade 3 refait (src/227).
# Fond relié au bord ; les ombres de sol peintes sous les pattes sont retirées (l'app dessine la sienne).
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
POCHES = {226: [(541, 734)]}
SOL = {224: [(800, 715, 1248, 832)], 226: [(0, 365, 1248, 440), (0, 700, 1248, 832)]}  # bandes où chercher l'ombre
def traite(src, noms, colonnes):
    I = lire(src)
    if src == 227:  # papier assombri dans les coins : on l'aplanit avant de découper
        H, W = I.shape[:2]; y, x = np.mgrid[-1:1:H * 1j, -1:1:W * 1j]; B = np.stack([x * 0 + 1, x, y, x * x, y * y, x * y], -1)
        f = np.abs(I - np.median(I[:10].reshape(-1, 3), 0)).max(2) < 22; f[210:1000, 80:750] = False
        fond = B @ np.linalg.lstsq(B[f], I[f], rcond=None)[0]; I = np.clip(I - fond + np.median(fond[:10].reshape(-1, 3), 0), 0, 255)
    p = np.median(I[:10].reshape(-1, 3), 0); e = nd.gaussian_filter(np.abs(I - p).max(2), .7)
    lb, _ = nd.label(e < 9); bord = np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))
    dehors = np.isin(lb, bord[bord > 0])
    ombre = (I.max(2) - I.min(2) < 60) & (I.min(2) > 120); bande = np.zeros_like(ombre)
    for x0, y0, x1, y1 in SOL.get(src, []): bande[y0:y1, x0:x1] = True
    dehors = nd.binary_propagation(dehors, mask=dehors | (ombre & bande))
    plein = nd.binary_fill_holes(nd.binary_opening(~dehors))
    a = np.clip((e - 6) / 30, 0, 1) * nd.binary_dilation(plein); a[nd.binary_erosion(plein, iterations=2)] = 1
    a[bande & dehors] = 0
    creux, _ = nd.label(e < 9)
    for x, y in POCHES.get(src, []):
        assert creux[y, x], (src, x, y); a[nd.binary_dilation(creux == creux[y, x], iterations=2) & (e < 15)] = 0
    # blanc peint entre les feuilles de bambou : on prolonge le fond dedans, le trait du contour l'arrête ailleurs
    clair = I.min(2) > 226
    a[nd.binary_dilation(nd.binary_dilation(dehors, iterations=32, mask=dehors | clair)) & (I.min(2) > 200)] = 0
    if src == 224: a[105:160, 862:894][I[105:160, 862:894].min(2) > 205] = 0  # creux fermé entre deux feuilles
    a = np.minimum(a, nd.gaussian_filter(nd.minimum_filter(a, 3), .6))
    par_case('panda', I, a, p, noms, colonnes)
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 224), (2, 225), (3, 226)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
traite(227, ['3'], ())
# export : même cadrage que les portraits. Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1-joie': (144, 100, 95), '1-triste': (134, 92, 98), '1-surprise': (205, 95, 98), '1-boude': (126, 92, 98), '1-malin': (108, 95, 98), '1-dodo': (136, 98, 95),
    '2-joie': (152, 88, 92), '2-triste': (148, 90, 95), '2-surprise': (158, 88, 92), '2-boude': (140, 88, 92), '2-malin': (130, 90, 92), '2-dodo': (102, 95, 92),
    '3': (181, 90, 90), '3-joie': (170, 108, 85), '3-triste': (138, 82, 95), '3-surprise': (174, 100, 85), '3-boude': (128, 85, 92), '3-malin': (152, 82, 85), '3-dodo': (130, 90, 88)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 100, '3': 96}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('panda', TETES, cadre)
