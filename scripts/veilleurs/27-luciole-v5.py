# Luciole V5 (25 déc.) : portraits d'origine gardés par Chems, six humeurs par stade (src/245-247).
# Fond relié au bord ; le blanc peint entre les mèches est retiré ; les poches de papier relevées sont percées.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
POCHES = {245: [(675, 623)], 246: [(957, 307), (578, 611), (666, 626)],
    247: [(141, 151), (229, 243), (929, 253), (1038, 246), (617, 286), (567, 548), (561, 584), (636, 605), (228, 685), (270, 737)]}
RESTES = {247: [(980, 680, 1010, 715), (905, 690, 925, 712), (845, 620, 885, 665), (1060, 700, 1100, 735), (170, 755, 240, 790)]}  # ombre enfermée
ORBES = {247: [(148, 112, 17), (594, 326, 17), (903, 232, 17), (266, 645, 17), (538, 559, 16), (940, 686, 19)]}  # lumières sans contour
SOL = {247: [(500, 335, 780, 390), (80, 735, 390, 790), (820, 655, 1200, 790)]}  # ombres peintes au sol
def traite(src, noms, colonnes):
    I = lire(src)
    p = np.median(I[:10].reshape(-1, 3), 0); e = nd.gaussian_filter(np.abs(I - p).max(2), .7)
    lb, _ = nd.label(e < 9); bord = np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))
    dehors = np.isin(lb, bord[bord > 0])
    # la lueur : claire et jaune, sans trait. On la traverse depuis le fond jusqu'au contour, et elle est retirée
    lueur = (I[..., 0] > 243) & (I[..., 1] > 228) & (I[..., 2] > 150)
    ombre = np.zeros(lueur.shape, bool)
    for x0, y0, x1, y1 in SOL.get(src, []): ombre[y0:y1, x0:x1] = (I[y0:y1, x0:x1].min(2) > 140) & (np.ptp(I[y0:y1, x0:x1], axis=2) < 62)
    yy, xx = np.mgrid[:I.shape[0], :I.shape[1]]
    for x, y, r in ORBES.get(src, []): lueur &= (xx - x) ** 2 + (yy - y) ** 2 > r * r; dehors &= (xx - x) ** 2 + (yy - y) ** 2 > r * r
    clair = nd.binary_dilation(dehors, iterations=130, mask=dehors | lueur | ombre)
    for x0, y0, x1, y1 in RESTES.get(src, []): clair[y0:y1, x0:x1] |= (I[y0:y1, x0:x1].min(2) > 140) & (np.ptp(I[y0:y1, x0:x1], axis=2) < 62)
    clair |= nd.binary_dilation(clair, iterations=1)
    plein = nd.binary_fill_holes(nd.binary_opening(~clair))
    a = np.clip((e - 6) / 30, 0, 1) * nd.binary_dilation(plein); a[nd.binary_erosion(plein, iterations=2)] = 1
    creux, _ = nd.label(I.min(2) > 222)
    for x, y in POCHES.get(src, []):
        assert creux[y, x], (src, x, y); a[nd.binary_dilation(creux == creux[y, x], iterations=2) & (I.min(2) > 190)] = 0
    a = np.minimum(a, nd.gaussian_filter(nd.minimum_filter(a, 3), .6))
    par_case('luciole', I, a, p, noms, colonnes)
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 245), (2, 246), (3, 247)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
# portraits : même dessin, sans l'ombre peinte au sol (l'application pose la sienne). Zones en fraction de la hauteur
for n, zones in (('1', [(.545, .915, 2, 2), (.42, .965, .505, 2), (.495, .945, 2, 2), (.42, .985, 2, 2)]), ('2', [(.735, .88, 2, 2), (.55, .985, .635, 2), (.665, .975, 2, 2)])):
    im = np.asarray(Image.open(f'coupe/luciole-{n}.png')).copy(); H = im.shape[0]
    for x0, y0, x1, y1 in zones: im[int(y0 * H):int(y1 * H), int(x0 * H):int(x1 * H)] = 0
    r = Image.fromarray(im); r.crop(r.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()).save(f'coupe/luciole-{n}.png')
im = np.asarray(Image.open('coupe/luciole-3.png')).copy(); H = im.shape[0]
gris = (im[..., :3].min(2) > 222) & (np.ptp(im[..., :3].astype(int), axis=2) < 26) & (im[..., 3] > 200)
creux, _ = nd.label(gris)
for x0, y0, x1, y1 in ((.17, .33, .21, .36), (.24, .44, .29, .52), (.10, .43, .13, .47)):  # papier resté au cou, à la hanche et sous le bras
    z = np.zeros(gris.shape, bool); z[int(y0 * H):int(y1 * H), int(x0 * H):int(x1 * H)] = True
    n, c = np.unique(creux[z & gris], return_counts=True); g = creux == n[c.argmax()]; print('papier', int(g.sum()))
    im[nd.binary_dilation(g, iterations=2) & (im[..., :3].min(2) > 185)] = 0
Image.fromarray(im).save('coupe/luciole-3.png')
# export : même cadrage que les portraits. Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'1': (175, 150, 85), '2': (170, 130, 80), '3': (85, 88, 46),
    '1-joie': (137, 135, 80), '1-triste': (133, 108, 80), '1-surprise': (118, 142, 80), '1-boude': (122, 138, 80), '1-malin': (132, 133, 80), '1-dodo': (135, 110, 80),
    '2-joie': (170, 130, 76), '2-triste': (153, 108, 76), '2-surprise': (137, 138, 76), '2-boude': (138, 128, 76), '2-malin': (145, 128, 76), '2-dodo': (130, 108, 74),
    '3-joie': (173, 108, 50), '3-triste': (103, 80, 56), '3-surprise': (137, 108, 50), '3-boude': (140, 108, 55), '3-malin': (88, 98, 50), '3-dodo': (108, 70, 52)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 97, '3': 98}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('luciole', TETES, cadre)
