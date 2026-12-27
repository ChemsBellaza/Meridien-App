"""Couleurs chromatiques : recolore les dessins approuvés (mêmes traits, mêmes poses), sans rien redessiner.
Usage : python3 scripts/veilleurs/28-chroma.py [dossier de sortie] [espèce…]   (dépendances : numpy, pillow)
Chaque pixel est décomposé en « couleur du corps » + « le reste » : on remplace la première, le reste (joues, objets, ombres) est gardé.
Règle : (couleur relevée sur le dessin, couleur chromatique, options). Les couleurs d'arrivée viennent de SHINY (choix d'origine du jeu).
  res = part du reste gardée ; l = clarté au-delà de laquelle on ne touche plus ; h = demi-largeur de teinte, b = son fondu ; c = (bas, haut) de saturation admise ; sombre = couleur d'arrivée des zones foncées ; st = stades concernés."""
import glob, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageFilter
SRC = "public/veilleurs/"
R = {
 "renard":      [("#D9762F", "#F6F3EC", dict(h=24, res=.1)), ("#F5B54A", "#6CC0FF", dict(h=30, c=(.07, .1), feu=1))],
 "loutre":      [("#4F8FBE", "#F6A8CB", dict(h=34, sombre="#C9608F", st="12")), ("#4F8FBE", "#F6A8CB", dict(h=15, sombre="#C9608F", st="3"))],
 "lapin":       [("#86BBDC", "#C9A9FF", dict(h=48, sombre="#8F6BDC")), ("#F0CF62", "#7DF0C8", dict(h=22, c=(.07, .1)))],
 "ours":        [("#A9794A", "#8C93A3", dict(h=40)), ("#8C867C", "#E2BE52", dict(gris=1, l=(.74, .84)))],
 "tortue":      [("#8DBCDD", "#FFC4DF", dict(h=40, sombre="#7E4CC9"))],
 "panda":       [("#3A3430", "#8A5230", dict(noir=1)), ("#C8452F", "#2E7DE0", dict(h=22, c=(.1, .13)))],
 "koala":       [("#8D9C8C", "#E9C47C", dict(h=70, c=(.004, .012), cmax=(.05, .075)))],
 "tigre":       [("#8A74B4", "#F1EEF9", dict(h=45, res=.2))],
 "aigle":       [("#3B4260", "#D98A32", dict(h=60, c=(.006, .014)))],
 "lion":        [("#E9B35E", "#F1F3FA", dict(h=14)), ("#DD7A35", "#7FB4E6", dict(h=14, sombre="#3E6FC0"))],
 "fennec":      [("#DDB27C", "#F6B2A0", dict(h=30))],
 "tortueninja": [("#7FA252", "#F1EDE2", dict(h=26, res=.3)), ("#8A5A36", "#D3A945", dict(h=22, l=(.58, .68)))],
 "singe":       [("#A8733F", "#F4F1EA", dict(h=22, res=.1, l=(.76, .84))), ("#B0392E", "#2BB6D9", dict(h=20, c=(.08, .11), l=(.68, .78), st="23"))],
 "paon":        [("#EBBF52", "#C9D6F2", dict(h=26, sombre="#7C8FD6"))],
 "aigleair":    [("#6FA8CE", "#F79A62", dict(h=45, sombre="#D9663A"))],
 "chouette":    [("#5D5077", "#D5CFE8", dict(h=60))],
 "faon":        [("#C08048", "#FBF8FC", dict(h=30, res=.1)), ("#EFA0AC", "#FFD36B", dict(h=22, c=(.06, .08), st="3"))],
 "dragonperle": [("#6DB795", "#E5483E", dict(h=40, c=(.025, .05), sombre="#A82A26", res=.3))],
 "colibri":     [("#5CB573", "#7C8CFF", dict(h=45, c=(.03, .05))), ("#E8708F", "#FFD04A", dict(h=30, c=(.07, .1)))],
 "luciole":     [("#7A4B2A", "#4A5894", dict(h=26)), ("#F5DC52", "#8FEFFF", dict(h=26, c=(.05, .08)))],
 "elephant":    [("#A5AFC4", "#F2BFD2", dict(h=100, c=(.003, .01), st="12")), ("#A5AFC4", "#F2BFD2", dict(gris=1, c=(.022, .034)))],
 "baleine":     [("#4D83B4", "#DCC2F4", dict(h=60, c=(.03, .05), sombre="#A27CD0"))],
 "araignee":    [("#8B5A94", "#F2D067", dict(h=28, sombre="#C98A24", st="12")), ("#6E4470", "#EDC052", dict(h=34, sombre="#C98A24", st="3"))],
 "cigale":      [("#B2713D", "#C9D2DE", dict(h=25, sombre="#7F8CA0")), ("#8DBB98", "#5AA7D6", dict(h=45, c=(.02, .035)))],
}
A = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
B = np.array([[.2104542553, .793617785, -.0040720468], [1.9779984951, -2.428592205, .4505937099], [.0259040371, .7827717662, -.808675766]])
Ai, Bi = np.linalg.inv(A), np.linalg.inv(B)
def lab(c): return np.cbrt(np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4) @ A.T) @ B.T
def lin(l): return ((l @ Bi.T) ** 3) @ Ai.T
def rgb(l):
    c = lin(l); f = l.reshape(-1, 3).copy(); g = c.reshape(-1, 3); i = np.flatnonzero(((g < -.001) | (g > 1.001)).any(-1))
    for _ in range(12): # hors gamme : on baisse la saturation, jamais la clarté
        if not len(i): break
        f[i, 1:] *= .88; g[i] = lin(f[i]); i = i[((g[i] < -.001) | (g[i] > 1.001)).any(-1)]
    c = np.clip(g.reshape(l.shape), 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
hx = lambda h: lab(np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]))
def pas(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def doux(w, r=1.2): return np.asarray(Image.fromarray((np.clip(w, 0, 1) * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(r))) / 255.
def recolore(im, regles, stade):
    a = np.asarray(im.convert("RGBA")) / 255.; L0 = lab(a[..., :3]); L, ab = L0[..., 0], L0[..., 1:]; C = np.hypot(ab[..., 0], ab[..., 1]); H = np.degrees(np.arctan2(ab[..., 1], ab[..., 0]))
    W = []; N = []
    for src, dst, o in regles:
        if stade not in o.get("st", "123"): continue
        m, t = hx(src), hx(dst); s = hx(o["sombre"]) if "sombre" in o else None; Cm = np.hypot(*m[1:])
        if o.get("noir"): # zones noires ou gris foncé peu saturées
            w = (1 - pas(L, .42, .62)) * (1 - pas(C, .05, .08)); al = np.ones_like(L); res = ab * 0
        elif o.get("gris"): # pierres : gris moyen
            w = pas(L, .38, .5) * (1 - pas(L, *o.get("l", (.86, .94)))) * (1 - pas(C, *o.get("c", (.035, .055)))); al = np.ones_like(L); res = ab * 0
        else:
            d = np.abs((H - np.degrees(np.arctan2(m[2], m[1])) + 180) % 360 - 180); c = o.get("c", (.012, .035))
            w = (1 - pas(d, o["h"], o["h"] + o.get("b", 16))) * pas(C, *c)
            if "cmax" in o: w = w * (1 - pas(C, *o["cmax"]))
            if "feu" in o: # flammes : seulement autour des cœurs jaunes, pas les reflets du pelage
                coeur = (np.abs(H - 92) < 16) & (C > .1) & (L > .76) & (a[..., 3] > .5); w = w * pas(doux(coeur, 7), .05, .22)
            al = np.clip((ab @ m[1:]) / Cm ** 2, 0, 1.7); res = (ab - al[..., None] * m[1:]) * o.get("res", .8)
            if "l" in o: w = w * (1 - pas(L, *o["l"]))
        k = np.clip(L / m[0], 0, 1.5); T = np.broadcast_to(t, L0.shape)
        if s is not None: f = pas(k, .55, 1.0)[..., None]; T = s + (t - s) * f; k = np.where(k < 1, k ** .75, k); T0 = t[0]
        else: T0 = t[0]
        p = np.minimum(al, 1.25)
        cible = T0 * np.where(k < 1, k ** (.8 if T0 > m[0] else 1), 1 + (k - 1) * .5)
        cible = np.where(cible > .93, .93 + .06 * np.tanh((cible - .93) / .06), cible)
        if o.get("noir"): cible = np.where(L < .2, L + .03, L + (T0 - m[0]) * pas(L, .15, .3) * .75)
        n = np.empty_like(L0); trait = pas(L, .2, .4) if not o.get("noir") else 1. # les traits foncés restent des traits
        n[..., 0] = L + (cible - L) * np.minimum(al, 1) * trait
        n[..., 1:] = res + T[..., 1:] * (np.minimum(p, 1.15) * np.clip(L / max(m[0], .01), .35, 1))[..., None]
        w = doux(w * (a[..., 3] > 0))
        if "feu" in o: W = [v * (1 - w) for v in W]
        W.append(w); N.append(n)
    S = np.maximum(1, sum(W)); out = L0 + sum((w / S)[..., None] * (n - L0) for w, n in zip(W, N))
    return Image.fromarray((np.dstack([rgb(out), a[..., 3]]) * 255).round().astype("uint8"))
def un(x):
    f, out = x; n = os.path.basename(f)[:-5]; k, st = n.split("-")[:2]
    recolore(Image.open(f), R[k], st).save(f"{out}/{n}.webp", quality=82, method=6)
if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "public/chroma"; os.makedirs(out, exist_ok=True); q = sys.argv[2:] or list(R)
    F = [(f, out) for f in sorted(glob.glob(SRC + "*.webp")) if os.path.basename(f).split("-")[0] in q and (not os.environ.get("REPOS") or os.path.basename(f).count("-") == 1)]
    with ProcessPoolExecutor() as p: list(p.map(un, F, chunksize=4))
    print(len(F), "images")
