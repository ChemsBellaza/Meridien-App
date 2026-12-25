# Tigre V5 (24 déc.) : trois stades (src/157) et six humeurs par stade (src/158, 159, 160). Lancer depuis le dossier de travail.
# Chaque dessin garde son ombre : les formes sont rangées par case de la planche, et non par taille.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
def traite(src, noms, colonnes, sol=None):
    I = lire(src); a, p = decoupe(I, masque(I)); a = net(I, a); H, W = a.shape
    e = nd.gaussian_filter(np.abs(I - p).max(2), .7); creux, _ = nd.label(e < 12)  # fond enfermé entre le tigre et son ombre
    for j, boite in enumerate(nd.find_objects(creux)):
        z = creux[boite] == j + 1
        if z.sum() > 60 and e[boite][z].mean() < 7.5: a[boite][nd.binary_dilation(z) & (e[boite] < 14)] = 0
    if sol:  # ombre beige au sol, sous les pattes : l'app dessine la sienne
        chaud = (I[..., 0] - I[..., 2] > 8) & (I.min(2) > 110); chaud[:int(sol * H)] = False
        a = np.where(nd.binary_dilation(a < .05, iterations=60, mask=(a < .05) | chaud), 0, a)
    lb, n = nd.label(a > .25); t = nd.sum(a > .25, lb, range(1, n + 1)); centres = nd.center_of_mass(a > .25, lb, range(1, n + 1))
    lignes = 1 if len(noms) == 3 else 2
    case = [sum(x > c * W for c in colonnes) + 3 * int(lignes == 2 and y > H / 2) for y, x in centres]
    for k, nom in enumerate(noms):
        z = np.isin(lb, [i + 1 for i in range(n) if case[i] == k and t[i] >= 40])
        sauve(f'tigre-{nom}', I, a, p, nd.binary_dilation(z, iterations=2))
traite(157, ['1', '2', '3'], (.305, .655), sol=.72)
M = ('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')
for stade, src in ((1, 158), (2, 159), (3, 160)): traite(src, [f'{stade}-{m}' for m in M], (1 / 3, 2 / 3))
# export : même cadrage que 3-export.py (à lancer après lui). Têtes du tigre (pas de l'ombre), sur la vignette ramenée à 400 px.
TETES = {'1': (234, 196, 75), '2': (202, 153, 75), '3': (256, 120, 58),
    '1-joie': (131, 184, 75), '1-triste': (209, 179, 80), '1-surprise': (99, 168, 75), '1-boude': (184, 174, 78), '1-malin': (155, 174, 80), '1-dodo': (110, 282, 75),
    '2-joie': (131, 91, 65), '2-triste': (156, 151, 75), '2-surprise': (116, 113, 70), '2-boude': (146, 135, 78), '2-malin': (182, 156, 70), '2-dodo': (110, 265, 70),
    '3-joie': (242, 104, 55), '3-triste': (248, 131, 58), '3-surprise': (252, 110, 55), '3-boude': (201, 115, 55), '3-malin': (258, 110, 55), '3-dodo': (131, 153, 60)}
def cadre(n, w, h):
    k = min({'1': 93, '2': 100, '3': 102}[n[0]] / h, 112 / w); return k, 108 - h * k
exporte('tigre', TETES, cadre, agrandi=True)
