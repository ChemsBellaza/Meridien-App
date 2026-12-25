# Renard V5 (24 déc.) : Pyrénard refait (src/150) et humeurs des stades 2 (src/151) et 3 (src/152). Lancer depuis le dossier de travail.
# Fond uni : on garde ce que rembg voit, plus tout ce qui n'est pas du papier relié à la créature. Aucune retouche du dessin.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v5_commun import *
# portrait du stade 3 : tout sauf l'ombre au sol (l'app dessine la sienne)
I = np.asarray(Image.open('src/150.jpg').convert('RGB')).astype(float); H, W = I.shape[:2]
I[int(.88 * H):] = np.median(I[:10].reshape(-1, 3), 0)
a, p = decoupe(I, np.asarray(remove(Image.fromarray(I.astype('uint8')), session=S, only_mask=True)).astype(float) / 255)
a = net(I, a)
lb, n = nd.label(a > .25); t = nd.sum(a > .25, lb, range(1, n + 1))
sauve('renard-3', I, a, p, nd.binary_dilation(np.isin(lb, [i + 1 for i in range(n) if t[i] > 40]), iterations=2))
# planches de six humeurs, 3 x 2
for stade, src in ((2, 151), (3, 152)):
    I = np.asarray(Image.open(f'src/{src}.jpg').convert('RGB')).astype(float)
    if stade == 3: I[62:142, 896:951] = np.median(I[:10].reshape(-1, 3), 0)  # éclat de surprise, hors du personnage
    a, p = decoupe(I, np.asarray(remove(Image.fromarray(I.astype('uint8')), session=S, only_mask=True)).astype(float) / 255)
    a = net(I, a, [(560, 0, 640, 130)] if stade == 2 else [(700, 20, 800, 200)])  # la fumée reste
    H, W = a.shape
    lb, n = nd.label(nd.binary_dilation(a > .25, iterations=3)); t = nd.sum(a > .25, lb, range(1, n + 1))
    centres = nd.center_of_mass(a > .25, lb, range(1, n + 1))
    grosses = sorted(range(n), key=lambda i: -t[i])[:6]
    grosses.sort(key=lambda i: (centres[i][0] > H / 2, centres[i][1]))
    case = {i: k for k, i in enumerate(grosses)}
    for i in range(n):  # flammèches détachées : rattachées à la créature la plus proche
        if i in case or t[i] < 15: continue
        y, x = centres[i]; j = min(grosses, key=lambda g: ((centres[g][0] - y) * 1.3) ** 2 + (centres[g][1] - x) ** 2)
        case[i] = case[j]
    for k, m in enumerate(('joie', 'triste', 'surprise', 'boude', 'malin', 'dodo')):
        sauve(f'renard-{stade}-{m}', I, a, p, np.isin(lb, [i + 1 for i in case if case[i] == k]))

# export : mêmes règles de cadrage que 3-export.py (à lancer après lui). Têtes : centre et rayon relevés sur la vignette ramenée à 400 px.
TETES = {'3': (98, 85, 48), '2-joie': (165, 165, 95), '2-triste': (130, 175, 95), '2-surprise': (145, 155, 95), '2-boude': (115, 150, 95), '2-malin': (135, 170, 95), '2-dodo': (120, 110, 70),
    '3-joie': (225, 135, 65), '3-triste': (290, 115, 65), '3-surprise': (140, 145, 65), '3-boude': (185, 90, 65), '3-malin': (150, 125, 65), '3-dodo': (135, 190, 70)}
ENTIERS = {'3', '3-triste', '3-boude', '2-dodo', '3-dodo'}  # les autres sont des bustes, posés au bas de la vignette
def cadre(n, w, h):
    if n in ENTIERS: k = min((102 if n[0] == '3' else 100) / h, 112 / w); return k, (104 if n == '3' else 108) - h * k  # Pyrénard bondit : au-dessus du sol
    k = min(104 / w, 104 / h); return k, 120 - h * k
exporte('renard', TETES, cadre, agrandi=True)
