# Outils communs des Veilleurs V5 (découpe sur fond uni, export). Aucune retouche du dessin.
import os, json, re; os.environ.setdefault('U2NET_HOME', os.path.abspath('modeles'))
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from rembg import remove, new_session
S = new_session('isnet-general-use')
APP = os.environ.get('APP', '/home/user/meridien-app'); O = APP + '/public/veilleurs/'
def lire(n): return np.asarray(Image.open(f'src/{n}.jpg').convert('RGB')).astype(float)
def masque(I): return np.asarray(remove(Image.fromarray(I.astype('uint8')), session=S, only_mask=True)).astype(float) / 255
def decoupe(I, a, blanc=False):
    # blanc : pelage de la couleur du fond ; là où rembg voit la créature, on la garde
    vu = a
    papier = np.median(I[:10].reshape(-1, 3), 0); e = nd.gaussian_filter(np.abs(I - papier).max(2), .7)
    lb, _ = nd.label(e < 9); bord = np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))
    plein = nd.binary_fill_holes(nd.binary_opening(~np.isin(lb, bord[bord > 0])))
    if blanc: plein = nd.binary_fill_holes(plein | (vu > .5))
    creux, _ = nd.label(e < 6)  # papier enfermé entre les queues et les pattes
    for j, boite in enumerate(nd.find_objects(creux)):
        z = creux[boite] == j + 1
        if z.sum() > 350 and e[boite][z].mean() < 3.5 and not (blanc and vu[boite][z].mean() > .3): plein[boite][z] = False
    a = np.where(a < .06, 0, a)
    a[nd.binary_erosion(plein, iterations=2)] = 1
    a = np.maximum(a, np.clip((e - 6) / 30, 0, 1) * nd.binary_dilation(plein))
    a[(e < 12) & nd.binary_dilation(a < .05, iterations=4) & ~(blanc & (vu > .5))] = 0  # liseré couleur papier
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
def planche(I, a, noms, miette=15):
    # planche en grille de trois colonnes : les len(noms) plus grosses formes, chaque miette rattachée à la plus proche
    H = a.shape[0]
    lb, n = nd.label(nd.binary_dilation(a > .25, iterations=3)); t = nd.sum(a > .25, lb, range(1, n + 1))
    centres = nd.center_of_mass(a > .25, lb, range(1, n + 1))
    grosses = sorted(range(n), key=lambda i: -t[i])[:len(noms)]
    grosses.sort(key=lambda i: (len(noms) > 3 and centres[i][0] > H / 2, centres[i][1]))
    case = {i: k for k, i in enumerate(grosses)}
    for i in range(n):
        if i in case or t[i] < miette: continue
        y, x = centres[i]; j = min(grosses, key=lambda g: ((centres[g][0] - y) * 1.3) ** 2 + (centres[g][1] - x) ** 2)
        case[i] = case[j]
    return {m: np.isin(lb, [i + 1 for i in case if case[i] == k]) for k, m in enumerate(noms)}
def exporte(espece, tetes, cadre, agrandi=False):
    # agrandi : relevé fait sur une vignette agrandie à 400 px ; sinon une petite découpe est relevée à sa taille
    # tête (centre, rayon) relevée sur la vignette ramenée à 400 px ; cadre(nom, w, h) -> (échelle, ordonnée)
    js = open(APP + '/src/pP6_illustres.js').read(); noms = set(json.load(open(O + 'list.json')))
    for n, (cx, cy, r) in tetes.items():
        im = Image.open(f'coupe/{espece}-{n}.png'); w, h = im.size; z = max(w, h) / 400; z = z if agrandi else max(1, z); cx, cy, r = cx * z, cy * z, r * z
        k, y = cadre(n, w, h)
        x = 60 - w * k / 2; x += max(min((60 - (x + cx * k)) * .5, x - 3), -(x - 3)) if x > 3 else 0
        q = min(1, 640 / max(w, h)); im.resize((round(w * q), round(h * q)), Image.LANCZOS).save(O + f'{espece}-{n}.webp', quality=86, method=6)
        ligne = f'  "{espece}-{n}": [' + ', '.join('%g' % round(v, 1) for v in (x, y, w * k, h * k, x + cx * k, y + cy * k, r * k)) + ']'
        motif = re.compile(rf'^  "{espece}-{n}": \[[^\]]*\]', re.M)
        js = motif.sub(ligne, js) if motif.search(js) else js.replace('const ILLUS = {\n', 'const ILLUS = {\n' + ligne + ',\n')
        noms.add(f'{espece}-{n}.webp')
    open(APP + '/src/pP6_illustres.js', 'w').write(js); json.dump(sorted(noms), open(O + 'list.json', 'w'))
def par_case(espece, I, a, papier, noms, colonnes):
    # éclairs ou gouttes détachés : on range par case de la planche, et non par taille
    H, W = a.shape
    lb, n = nd.label(a > .25); t = nd.sum(a > .25, lb, range(1, n + 1)); centres = nd.center_of_mass(a > .25, lb, range(1, n + 1))
    case = [sum(x > c * W for c in colonnes) + 3 * int(len(noms) == 6 and y > H / 2) for y, x in centres]
    for k, nom in enumerate(noms):
        if nom is None: continue
        z = np.isin(lb, [i + 1 for i in range(n) if case[i] == k and t[i] >= 40])
        sauve(f'{espece}-{nom}', I, a, papier, nd.binary_dilation(z, iterations=2))
