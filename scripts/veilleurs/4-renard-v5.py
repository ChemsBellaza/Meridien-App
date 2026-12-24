# Renard V5 (24 déc.) : Pyrénard refait (src/150) et humeurs des stades 2 (src/151) et 3 (src/152). Lancer depuis le dossier de travail.
# Fond uni : on garde ce que rembg voit, plus tout ce qui n'est pas du papier relié à la créature. Aucune retouche du dessin.
import os; os.environ.setdefault('U2NET_HOME', os.path.abspath('modeles'))
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from rembg import remove, new_session
S = new_session('isnet-general-use')
def decoupe(I, a):
    papier = np.median(I[:10].reshape(-1, 3), 0); e = nd.gaussian_filter(np.abs(I - papier).max(2), .7)
    lb, _ = nd.label(e < 9); bord = np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))
    plein = nd.binary_fill_holes(nd.binary_opening(~np.isin(lb, bord[bord > 0])))
    creux, _ = nd.label(e < 6)  # papier enfermé entre les queues et les pattes
    for j, boite in enumerate(nd.find_objects(creux)):
        z = creux[boite] == j + 1
        if z.sum() > 350 and e[boite][z].mean() < 3.5: plein[boite][z] = False
    a = np.where(a < .06, 0, a)
    a[nd.binary_erosion(plein, iterations=2)] = 1
    a = np.maximum(a, np.clip((e - 6) / 30, 0, 1) * nd.binary_dilation(plein))
    a[(e < 12) & nd.binary_dilation(a < .05, iterations=4)] = 0  # liseré couleur papier
    return a, papier
def net(I, a, garder=()):
    # ombres grises de la planche (hors fumée) et liseré clair d'un pixel autour des formes
    gris = (I.max(2) - I.min(2) < 22) & (I.min(2) > 140) & (I.min(2) < 232)
    for x0, y0, x1, y1 in garder: gris[y0:y1, x0:x1] = False
    a = np.where(nd.binary_dilation(a < .05, iterations=50, mask=(a < .05) | gris), 0, a)
    return np.minimum(a, nd.gaussian_filter(nd.minimum_filter(a, 3), .6))
def sauve(nom, I, a, papier, z):
    aa = np.clip(a, .12, 1)[..., None]; F = np.clip((I - (1 - aa) * papier) / aa, 0, 255)
    F[a > .95] = I[a > .95]
    r = Image.fromarray(np.dstack([F, np.where(z, a, 0) * 255]).astype('uint8'), 'RGBA')
    r = r.crop(r.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()); r.save(f'coupe/{nom}.png'); print(nom, r.size)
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
import json, re
APP = os.environ.get('APP', '/home/user/meridien-app'); O = APP + '/public/veilleurs/'
TETES = {'3': (98, 85, 48), '2-joie': (165, 165, 95), '2-triste': (130, 175, 95), '2-surprise': (145, 155, 95), '2-boude': (115, 150, 95), '2-malin': (135, 170, 95), '2-dodo': (120, 110, 70),
    '3-joie': (225, 135, 65), '3-triste': (290, 115, 65), '3-surprise': (140, 145, 65), '3-boude': (185, 90, 65), '3-malin': (150, 125, 65), '3-dodo': (135, 190, 70)}
ENTIERS = {'3', '3-triste', '3-boude', '2-dodo', '3-dodo'}  # les autres sont des bustes, posés au bas de la vignette
js = open(APP + '/src/pP6_illustres.js').read(); noms = set(json.load(open(O + 'list.json')))
for n, (cx, cy, r) in TETES.items():
    im = Image.open(f'coupe/renard-{n}.png'); w, h = im.size; z = max(w, h) / 400; cx, cy, r = cx * z, cy * z, r * z
    if n in ENTIERS: k = min((102 if n[0] == '3' else 100) / h, 112 / w); y = (104 if n == '3' else 108) - h * k  # Pyrénard bondit : au-dessus du sol
    else: k = min(104 / w, 104 / h); y = 120 - h * k
    x = 60 - w * k / 2; x += max(min((60 - (x + cx * k)) * .5, x - 3), -(x - 3)) if x > 3 else 0
    q = min(1, 640 / max(w, h)); im.resize((round(w * q), round(h * q)), Image.LANCZOS).save(O + f'renard-{n}.webp', quality=86, method=6)
    ligne = f'  "renard-{n}": [' + ', '.join('%g' % round(v, 1) for v in (x, y, w * k, h * k, x + cx * k, y + cy * k, r * k)) + ']'
    motif = re.compile(rf'^  "renard-{n}": \[[^\]]*\]', re.M)
    js = motif.sub(ligne, js) if motif.search(js) else js.replace('const ILLUS = {\n', 'const ILLUS = {\n' + ligne + ',\n')
    noms.add(f'renard-{n}.webp')
open(APP + '/src/pP6_illustres.js', 'w').write(js); json.dump(sorted(noms), open(O + 'list.json', 'w'))
