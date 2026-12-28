"""Couleurs chromatiques : une seconde identité par Veilleur, inspirée d'un phénomène réel lié à son histoire.
Part des dessins approuvés : mêmes traits, mêmes poses, rien n'est redessiné. Dépendances : numpy, pillow.
Usage, depuis la racine : python3 scripts/veilleurs/28-chroma.py [sortie] [espèce…]    REPOS=1 : sans les humeurs    TAILLE=300 : aperçu rapide
Une règle = une matière du dessin (pelage, foulard, pierre…) et sa rampe peinte, de l'ombre à la lumière. Les règles se superposent dans l'ordre.
  src couleur relevée, hs sa teinte si on la force ; h demi-largeur de teinte, b son fondu ; c saturation admise (bas, haut), cmax plafond ; l clarté maximale ; st stades ; vote : zone d'un seul tenant
  noir / gris / clair : zones sans couleur (noires, pierres, blanches et crème) ; a : à partir de quelle part de couleur la matière est pleine
  r la rampe ; r2 une seconde rampe, répartie selon g (bas, haut, bord, bruit, stries, large) entre ga ; res : part des nuances d'origine gardée
Motifs, posés sur la première règle et jamais sur le visage : veines (or), courbes (de niveau), etoiles, strates."""
import glob, os, re, sys, zlib
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
SRC = "public/veilleurs/"
def m(src, r, **o): return dict(src=src, r=r.split(), **{k: (v.split() if k == "r2" else v) for k, v in o.items()})
clair = lambda teinte, **o: dict(clair=1, r=[teinte], **o)
R = {
 # nom, règles, motifs
 "renard": ("Aurore boréale", [m("#D9762F", "#0E1236 #1E2E6E #2F5FA0 #7CB8CC", h=26, r2="#08262E #0F6A62 #2FB07E #BFF0A8", g="large", ga=(.4, .85), res=.0), clair("#C4DCD6"), m("#3F9A90", "#5A1444 #B8326E #F28A9A", h=40, c=(.018, .032)), m("#F5B54A", "#6A1F78 #C83C86 #FFA8B0", h=30, c=(.07, .1), feu=1)], [], dict(yeux="#E9A23A")),
 "loutre": ("Rivière aux cinq couleurs", [m("#4F8FBE", "#260820 #62123C #A0285A #DC7C8A", h=34, b=8, a=(.02, .2), c=(.014, .028), res=.0, hs=245, st="12"), m("#4F8FBE", "#0C2E3A #17606A #3C9C98 #BFE4D0", hs=215, h=40, b=8, a=(.1, .3), res=.0, st="3"), m("#4F8FBE", "#260820 #62123C #A0285A #DC7C8A", hs=246, h=25, b=5, a=(.05, .2), c=(.024, .038), tete=1, dense=1, res=.0, st="3", vote=2.4, l=(.88, .94)), clair("#EFC79C", c=(.012, .03))], [], dict(yeux=1)),
 "lapin": ("Cuivre et vert-de-gris", [m("#86BBDC", "#081C1E #14443F #326C5E #8AB598", h=48, a=(.05, .25), res=.0), m("#F0CF62", "#6A200A #D05A1E #FFB05E", h=26, c=(.045, .07)), dict(rose=1, r="#5A1C10 #A84A26 #E08A52".split()), clair("#E2AE80")], [], dict(yeux=1)),
 "ours": ("Pierre réparée à l'or", [m("#A9794A", "#1D2130 #3A4156 #5B647C #8F98AC", h=40, res=.05), dict(gris=1, r="#7A4E12 #D29A2C #FFE08A".split(), l=(.78, .88))], [("veines", "#F2BE4A", .9)], dict(yeux=1)),
 "tortue": ("Soleil de minuit", [m("#8DBCDD", "#171338 #332C62 #5C5088 #A692B4", h=60, a=(.0, .1), c=(.006, .016), res=.0, ventre=1), m("#6E9CC6", "#4A1020 #B0401E #EC8A2C #FFD98A", hs=262, h=24, b=12, c=(.05, .066), a=(.05, .2), res=.0, ferme=.075, horsvis=1), m("#B5CFE2", "#5A2340 #B4604E #F0A868 #FFE2AE", hs=235, h=60, c=(.01, .02), l0=.8, st="3", zonehaut=.42), clair("#E8BC86", c=(.006, .012), horsyeux=1)], [], dict(joues="#E07A8A", jh=74, jd=1.2, jc=.014, yeux=1)),
 "panda": ("Jade et thé", [dict(noir=1, noirl=(.56, .72), noirc=(.07, .09), r="#06211F #0E4238 #1F6E58 #6FB491".split()), clair("#EFD5A2"), m("#C8452F", "#5A2E08 #B87A1E #F2C862", h=22, c=(.1, .13)), m("#D9A24E", "#3C0E22 #7A1E36 #BC4C54", h=16, c=(.09, .11), st="3")], [], {}),
 "koala": ("Mimosa d'or", [m("#8D9C8C", "#141C16 #2C4028 #556B3A #A3AE66", hs=150, h=48, b=14, c=(.006, .014), cmax=(.05, .075), a=(.0, .15), res=.0), dict(rose=1, r="#4A1214 #9A3024 #D9704A".split()), m("#7F9A3E", "#4A2C0A #A06E1E #E6BC54", h=26, c=(.075, .095)), clair("#E3BE74"), dict(clair=1, r=["#F0B428"], couronne=1, st="3")], [], dict(joues="#C8703A", yeux=1)),
 "tigre": ("Lune d'éclipse", [m("#8A74B4", "#1C0614 #5C102C #A0283C #E87A62", h=45, r2="#120A26 #2C1748 #543070 #A070A0", g="haut", ga=(.5, .9), a=(.12, .4)), clair("#F0AE84", c=(.02, .035))], [], {}),
 "aigle": ("Atlas des frontières", [m("#3B4260", "#06242A #0C4448 #23706A #74AE92", h=60, c=(.006, .014), a=(.0, .25)), clair("#E9BF7E", l0=.7)], [("courbes", "#E2B04E", .85)], dict(yeux=1)),
 "lion": ("Rubis offert", [m("#E9B35E", "#20100E #5A2E1E #A36638 #DEA868", hs=84, h=26, b=8, res=.0, a=(.1, .35)), m("#DD7A35", "#2A0616 #74102C #B8263C #F07A5E", hs=48, h=17, b=5, vote=1, criniere=1, res=.0), clair("#E8BE8A"), m("#F3CF4E", "#7A4408 #DE9E22 #FFE27A", hs=94, h=9, b=4, c=(.128, .14), l0=.8, prescou=1)], [], dict(yeux=1)),
 "fennec": ("Nuit des caravanes", [m("#DDB27C", "#120B28 #2C1E4C #523C70 #A07E9C", h=26, a=(.1, .35), c=(.04, .058), res=.0, r2="#34121E #843824 #CC7A38 #F4C478", g="bas", ga=(.68, .98)), dict(rose=1, r="#4A1428 #A0432E #E0925A".split()), clair("#EDBB6C", c=(.0, .001), l0=.8), m("#D9634A", "#5A1A08 #C8641A #F6B544", h=20, c=(.07, .09), st="3", l0=.5)], [], dict(yeux=1)),
 "tortueninja": ("Laque d'or et clair de lune", [m("#7FA252", "#0F1426 #24304E #465A80 #9CB0CA", h=30, res=.0), dict(noir=1, r="#1A050A #4E0C16 #8E1C22 #D0584A".split(), hn=(250, 60), plein=1), m("#8A5A36", "#0C0A12 #1E1822 #3E2C34 #8A6448", h=22, l=(.58, .68)), clair("#DDB56C", l0=.72, sansvis=1)], [], dict(joues="#C86A78", jh=100, jst="12")),
 "singe": ("Lapis et or", [m("#A8733F", "#0E1238 #1E2F78 #3A58AE #92A8DA", h=24, l=(.8, .87), res=.0, peauhors=1), m("#C9A24A", "#4A2808 #A8701E #E8BE5C #FFF0B4", hs=88, h=12, b=8, c=(.07, .09), res=.0, st="23"), m("#B0392E", "#4A0A12 #A81E1C #EE6440", h=16, c=(.09, .12), l=(.62, .7), st="23")], [("paillettes", "#F2C45A", .95)], dict(yeux=1)),
 "paon": ("Couronne solaire", [m("#EBBF52", "#141452 #2340B4 #3F7CEC #9CCBFF", h=28, c=(.03, .045), vote=1, res=.0, st="1", r2="#2A1262 #5A2CB4 #9058E0 #D0A8FF", g="bas", ga=(.5, .95)), m("#EBBF52", "#141452 #2340B4 #3F7CEC #9CCBFF", h=28, c=(.066, .078), vote=1, res=.0, st="2", r2="#2A1262 #5A2CB4 #9058E0 #D0A8FF", g="bas", ga=(.45, .85)), m("#EBBF52", "#141452 #2340B4 #3F7CEC #9CCBFF", h=28, c=(.02, .04), res=.0, r2="#8A2A10 #E8781A #FFB92E #FFF0A0", g="roue", ga=(.6, .92), gvis=1, st="3"), clair("#FFC24E", c=(.03, .04))], [], dict(yeux=1)),
 "aigleair": ("Vent de mousson", [m("#6FA8CE", "#6A2C08 #BE6E14 #EDA52E #FFDC82", h=48, c=(.008, .02), a=(.05, .25), r2="#14223E #2C4C78 #5C82A4 #B4CCD2", g="bord", ga=(.7, .98)), dict(gris=1, r="#1C2C48 #44648A #9CBAC8".split(), c=(.02, .03), l=(.84, .92)), clair("#FFDFA0")], [], {}),
 "chouette": ("Dernière étoile de l'aube", [m("#5D5077", "#3A1B4E #A23C6A #EE7F6A #FFCB8C", h=60, a=(.05, .3), r2="#231A4E #4A3A8C #8E68B4 #F0A8B4", g="bord", ga=(.35, .85)), clair("#FFE6C2")], [], dict(yeux=1)),
 "faon": ("Braises et renouveau", [m("#C08048", "#120C16 #2C1E26 #543638 #987058", h=30, a=(.4, .75), res=.0, r2="#3A0C12 #8E2818 #D8601E #FFB454", g="bas", ga=(.62, 1.)), clair("#F09A4A", l0=.8), m("#EFA0AC", "#8A1440 #DC3A68 #FFA49A", h=22, c=(.05, .07))], [], dict(yeux=1)),
 "dragonperle": ("Perle rose des Caraïbes", [m("#6DB795", "#3A0828 #982250 #DC5580 #FFB4AE", h=42, c=(.02, .04), a=(.1, .35), res=.0), m("#E4CB8A", "#4A2208 #A8681E #E2AE48 #FFE6A4", h=20, b=6, c=(.035, .05), res=.0), dict(rose=1, r="#5A0E34 #B02A5A #F07A86".split())], [], dict(joues="#C8204E", jh=100, yeux=1, perle=1)),
 "colibri": ("Nectar d'améthyste", [m("#5CB573", "#1C0C44 #44208A #7A48C0 #B690E0", h=50, c=(.03, .05), a=(.1, .4), r2="#0A2450 #14549A #2C9CB4 #9CE6D0", g="lum", ga=(.74, .96), res=.0), m("#E8708F", "#7A1606 #D8481A #FFA53A", h=30, c=(.06, .09)), clair("#D9C0D8")], [], dict(yeux=1)),
 "luciole": ("Fantôme bleu", [m("#7A4B2A", "#160A24 #341A3E #5C3454 #9A6A78", h=28, l=(.56, .64)), m("#C08A55", "#28305E #52609A #8E9ACA", hs=68, h=20, b=8, l0=.6, c=(.05, .07)), m("#F5DC52", "#0A4A86 #18A0D4 #9CF6F0", hs=103, h=14, b=8, c=(.05, .08), l0=.62), clair("#AEB8E6", c=(.0, .001))], [], {}),
 "elephant": ("Terre rouge de Tsavo", [m("#A5AFC4", "#34101A #7A2C24 #B45638 #E8A070", h=100, c=(.003, .01), a=(.0, .2), r2="#2A0E1C #5A1E26 #8E3C2E #D08058", g="bas", ga=(.4, 1.)), dict(gris=1, r="#34101A #7A2C24 #B45638 #E8A070".split(), c=(.022, .034), l=(.9, .96)), dict(rose=1, r="#3E1024 #862C3A #C8605A".split()), m("#8E5A34", "#0C0E22 #1C2648 #3C4E7C #8C9ABA", h=24, c=(.05, .065), l=(.66, .76))], [], dict(joues="#9A2C3C", yeux=1)),
 "baleine": ("Plancton lumineux", [m("#4D83B4", "#050F26 #0A2E4A #12607A #58B8BC", h=60, c=(.012, .025), a=(.1, .35), res=.0), clair("#86DCCB", c=(.0, .001), l0=.72, zone="bas"), dict(rose=1, r="#5A2A5E #A0588A #E0A0B0".split())], [("etoiles", "#8CFFF0", 1.)], dict(joues="#D070A0", jh=74, yeux=1)),
 "araignee": ("Soie d'or", [m("#8B5A94", "#05171A #0A382F #1A664A #64AE7C", hs=326, h=28, b=7, a=(.04, .2), res=.0), m("#D77F92", "#5E3208 #C08420 #F8D272", hs=9, h=13, b=6, c=(.035, .05), l=(.97, .99), res=.0)], [], dict(joues="#E08A4A", jh=100, yeux=1)),
 "cigale": ("Cigale de dix-sept ans", [m("#8DBB98", "#0A0A16 #181A26 #30343F #7A8286", h=60, c=(.012, .022), a=(.05, .2), res=.0, l=(.9, .95)), clair("#F0A848", l0=.86, sansvis=1, st="23", c=(.0, .001)), m("#B2713D", "#24101A #6A2C1C #B0642A #F0B85E", h=26, strates=1), m("#E89A2E", "#5A0410 #C0161C #F2543A", hs=76, h=14, c=(.105, .125), l0=.62)], [], dict(joues="#C03A3A", jst="23")),
}
A = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
B = np.array([[.2104542553, .793617785, -.0040720468], [1.9779984951, -2.428592205, .4505937099], [.0259040371, .7827717662, -.808675766]])
Ai, Bi = np.linalg.inv(A), np.linalg.inv(B)
def lab(c): return np.cbrt(np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4) @ A.T) @ B.T
def lin(l): return ((l @ Bi.T) ** 3) @ Ai.T
def rgb(l):
    f = l.reshape(-1, 3).copy(); g = lin(f); i = np.flatnonzero(((g < -.001) | (g > 1.001)).any(-1))
    for _ in range(12): # hors gamme : on baisse la saturation, jamais la clarté
        if not len(i): break
        f[i, 1:] *= .88; g[i] = lin(f[i]); i = i[((g[i] < -.001) | (g[i] > 1.001)).any(-1)]
    c = np.clip(g.reshape(l.shape), 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
hx = lambda h: lab(np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]))
def pas(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def flou(w, r): return np.asarray(Image.fromarray((np.clip(w, 0, 1) * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(r))) / 255.
def bruit(H, W, nx, ny, g): return np.asarray(Image.fromarray(g.random((ny + 3, nx + 3)).astype("float32")).resize((W, H), Image.BICUBIC))
def rampe(u, stops):
    T = np.array([hx(s) for s in stops]); x = np.linspace(0, 1, len(T)); return np.stack([np.interp(u, x, T[:, j]) for j in range(3)], -1)
PERLES = {'dragonperle-1': (0.428, 0.656, 0.14), 'dragonperle-1-joie': (0.792, 0.272, 0.112), 'dragonperle-1-triste': (0.388, 0.74, 0.164), 'dragonperle-1-surprise': (0.844, 0.152, 0.132), 'dragonperle-1-malin': (0.552, 0.544, 0.128), 'dragonperle-1-boude': (0.18, 0.636, 0.16), 'dragonperle-1-dodo': (0.344, 0.76, 0.184), 'dragonperle-2': (0.084, 0.508, 0.076), 'dragonperle-2-joie': (0.784, 0.208, 0.088), 'dragonperle-2-triste': (0.256, 0.628, 0.108), 'dragonperle-2-surprise': (0.072, 0.084, 0.072), 'dragonperle-2-malin': (0.388, 0.6, 0.112), 'dragonperle-2-boude': (0.492, 0.6, 0.112), 'dragonperle-2-dodo': (0.288, 0.64, 0.172), 'dragonperle-3': (0.148, 0.476, 0.068), 'dragonperle-3-joie': (0.164, 0.452, 0.072), 'dragonperle-3-triste': (0.392, 0.592, 0.092), 'dragonperle-3-surprise': (0.228, 0.304, 0.064), 'dragonperle-3-malin': (0.6, 0.516, 0.072), 'dragonperle-3-boude': (0.46, 0.556, 0.088), 'dragonperle-3-dodo': (0.58, 0.352, 0.132)} # centre et rayon de la perle, en part du grand côté
def recolore(im, k, st, tete=None, perle=None):
    nom, regles, motifs, plus = R[k]; a = np.asarray(im.convert("RGBA")) / 255.; L0 = lab(a[..., :3]); L, ab = L0[..., 0], L0[..., 1:]; al = a[..., 3]
    C = np.hypot(ab[..., 0], ab[..., 1]); H = np.degrees(np.arctan2(ab[..., 1], ab[..., 0])); hh, ww = L.shape; e = max(hh, ww) / 380; g = np.random.default_rng(zlib.crc32(k.encode())) # même motif pour toutes les poses
    yy, xx = np.mgrid[0:hh, 0:ww]; Y, X = yy / hh, xx / ww; vis = np.zeros_like(L)
    if tete: tx, ty, tr = tete[0], tete[1], tete[2]; d = np.hypot((X * ww - tx * ww), (Y * hh - ty * hh)) / (tr * ww); vis = 1 - pas(d, .85, 1.25)
    out = L0.copy(); corps = None; zone0 = None
    def zone(n):
        if n == "bas": return Y
        if n == "haut": return 1 - Y
        if n == "lum": return L
        if n == "roue": return np.hypot(X - .5, Y - .5) * 2
        if n == "bruit": return bruit(hh, ww, 3, 3, np.random.default_rng(zlib.crc32((k + "b").encode())))
        if n == "stries": return bruit(hh, ww, 9, 2, np.random.default_rng(zlib.crc32((k + "s").encode()))) * .7 + bruit(hh, ww, 22, 3, np.random.default_rng(7)) * .3
        dt = np.hypot(X - (tete[0] if tete else .5), Y - (tete[1] if tete else .5)); return dt / max(.35, dt[al > .5].max()) # bord, large : loin du visage
    for i, o in enumerate(regles):
        if st not in o.get("st", "123"): continue
        res = 0
        if o.get("noir"): # zones noires peu saturées
            w = (1 - pas(L, *o.get("noirl", (.46, .64)))) * (1 - pas(C, *o.get("noirc", (.05, .08)))); p = np.ones_like(L)
            if o.get("plein"): w = np.maximum(w, (1 - pas(L, .76, .86)) * (1 - pas(C, .03, .045)))
        elif o.get("rose"): # intérieur des oreilles, joues, langue
            w = pas(ab[..., 0], .02, .038) * (1 - pas(np.abs(H - 28), 26, 36)) * pas(L, .5, .6); p = np.ones_like(L)
        elif o.get("gris"): # pierres, métal
            w = pas(L, .36, .48) * (1 - pas(C, *o.get("c", (.035, .055)))); p = np.ones_like(L)
        elif o.get("clair"): # blancs et crème : une teinte, les volumes gardés
            t = hx(o["r"][0]); c = o.get("c", (0, .001)); w = pas(L, o.get("l0", .74) - .08, o.get("l0", .74) + .06) * (1 - pas(C, .075, .1)); 
            w = w * (1 - pas(C, .012, .028) * (np.abs((H - 80 + 180) % 360 - 180) > 75)) # l'eau, la glace et le ciel gardent leur bleu
            if o.get("sansvis"): w = w * (1 - vis)
            if o.get("horsyeux") and tete: w = w * np.maximum(pas(d, .52, .6), 1 - pas((Y * hh - ty * hh) / (tr * ww), -.34, -.26))
            if o.get("couronne"): w = (w * pas(d, .5, .62) * (1 - pas(d, 1.9, 2.1)) * (Y * hh < ty * hh - .35 * tr * ww) if tete else w * 0)
            if corps is not None: w = w * (1 - corps * (not o.get("couronne")))
            if o.get("zone") == "bas": w = w * pas(Y, .3, .5)
            if o.get("zone") == "corps": w = w * pas(flou(corps, 9 * e), .45, .7) * (1 - vis) # taches entourées de pelage
            n = L0.copy(); n[..., 0] = L * (t[0] / .97); n[..., 1:] = ab * .25 + t[1:] * np.clip(L / .95, 0, 1)[..., None]; w = flou(w * (al > .02), .8 * e)[..., None]; out = out + (n - out) * w; continue
        else:
            s = hx(o["src"]); hs = o.get("hs", np.degrees(np.arctan2(s[2], s[1]))); dh = np.abs((H - hs + 180) % 360 - 180); c = o.get("c", (.012, .035)); hw = o["h"]
            if o.get("criniere") and tete: d2 = np.hypot(X * ww - tx * ww, Y * hh - ty * hh) / (tr * ww); hw = hw + 24 * pas(d2, .95, 1.08) * (1 - pas(d2, 1.5, 1.7)) * (1 - pas((Y * hh - ty * hh) / (tr * ww), .45, .85)) # autour du visage
            w = (1 - pas(dh, hw, hw + o.get("b", 16))) * pas(C, *c)
            if o.get("criniere") and tete: w = w * np.maximum(1 - pas(d2, 2., 2.4), 1 - pas(Y, .6, .68)) # crinière et bout de la queue, pas les pattes
            if "cmax" in o: w = w * (1 - pas(C, *o["cmax"]))
            if "feu" in o: w = w * pas(flou((np.abs(H - 92) < 16) & (C > .1) & (L > .76) & (al > .5), 7 * e), .05, .22)
            if o.get("peau"): w = w * pas(L, .6, .72) * (vis if tete else 0) * pas(C, .03, .05)
            q = (w > .6) & (L > .32) & (al > .9); Cm = np.median(C[q]) if q.sum() > 60 else np.hypot(*s[1:]); u = np.array([np.cos(np.radians(hs)), np.sin(np.radians(hs))])
            p = pas(np.clip((ab @ u) / Cm, 0, 2), *o.get("a", (.2, .55))); res = (ab - (ab @ u)[..., None] * u) * o.get("res", .15)
        if o.get("tete") and tete: w = np.maximum(w, (1 - pas(d, .85, 1.)) * pas(C, .02, .035) * (1 - pas(dh, 50, 60)) * (Y * hh > ty * hh - .62 * tr * ww) * (1 - pas(L, .84, .9))) # le visage est du pelage, jamais de l'eau
        if o.get("vote"): w = pas(flou(w * (al > .5), 4.5 * o["vote"] * e), .42, .6) # la matière majoritaire autour de chaque point
        if o.get("dense"): w = w * pas(flou(w * (al > .5), 15 * e), .12, .24) # pas de tache isolée dans l'eau
        if o.get("dense") and tete and .25 < ty < .45: w = np.maximum(w, (1 - pas(dh, 45, 52)) * pas(C, .012, .022) * (1 - pas(L, .74, .8)) * (Y * hh > ty * hh + .9 * tr * ww) * (Y < .87) * (X < tx + 1.25 * tr)) # flanc et bras dans l'ombre
        if o.get("dense") and tete: w = w * (1 - (Y * hh < ty * hh - .68 * tr * ww) * (np.abs(X - tx) < 1.3 * tr)); w = w * (1 - (X > .44) * (Y > .6) * (hh > .9 * ww) * (ty < .2)) # ni le diadème, ni le creux de la vague
        if o.get("ventre") and tete and st == "2" and "dodo" not in k: z = pas(L, .87, .91) * (al > .5) * (Y * hh > ty * hh + .8 * tr * ww); w = w * (1 - z * pas(flou(z, 14 * e), .42, .56)) # le plastron, grande plage claire sous la tête ; pas les reflets de la peau
        if "l" in o: w = w * (1 - pas(L, *o["l"]))
        if "l0" in o: w = w * pas(L, o["l0"] - .08, o["l0"] + .04)
        w = w * p; q = (w > .6) & (L > .3) & (al > .9) if not o.get("noir") else (w > .6) & (al > .9)
        lo, hi = np.percentile(L[q], [4, 97]) if q.sum() > 60 else (.35, .85)
        lo, hi = (min(lo, .5), max(hi, lo + .25)); v = np.clip((L - lo) / (hi - lo), 0, 1); T = rampe(v, o["r"])
        if "r2" in o: z = (pas(zone(o["g"]), *o["ga"]) * (1 - vis * bool(o.get("gvis"))))[..., None]; T = T + (rampe(v, o["r2"]) - T) * z
        if o.get("strates"): b = np.sin((Y * 34 + bruit(hh, ww, 4, 3, g) * 6)) ; T = T + (rampe(v, "#1A0C16 #4A2230 #8A5A44 #D8AC78".split()) - T) * pas(b, .1, .5)[..., None] * .7
        if o.get("prescou") and tete: w = w * (np.abs(X - tx) * ww < .5 * tr * ww) * ((Y * hh - ty * hh) > .9 * tr * ww) * ((Y * hh - ty * hh) < 1.9 * tr * ww)
        if o.get("horsvis"): w = w * (1 - vis)
        if o.get("zonehaut"): w = w * (1 - vis) * (1 - pas(Y, o["zonehaut"], o["zonehaut"] + .08))
        if o.get("ferme"): # bouche les facettes claires prises dans la matière, sans déborder
            z = 240 / max(hh, ww); q = Image.fromarray((w * (al > .5) > .5).astype("uint8") * 255).resize((max(1, int(ww * z)), max(1, int(hh * z)))); n = 2 * int(240 * o["ferme"]) + 1; q = q.filter(ImageFilter.MaxFilter(n)).filter(ImageFilter.MinFilter(n)).resize((ww, hh), Image.BICUBIC); w = np.maximum(w, pas(np.asarray(q) / 255., .35, .65)); p = np.ones_like(L) * w
        if o.get("peauhors") and tete: w = w * (1 - pas(L, .79, .84) * vis) * (1 - pas(L, *((.72, .8) if st == "1" else (.6, .7))) * (1 - pas(d, .68, .85)) * pas((Y * hh - ty * hh) / (tr * ww), -.5, -.3))
        n = T + 0; n[..., 1:] += res
        if not o.get("noir"): n = L0 * [1, .5, .5] + (n - L0 * [1, .5, .5]) * pas(L, .2, .36)[..., None] # les traits restent des traits
        w = flou(w * (al > .02), 1.1 * e)
        if corps is None: corps = w; T0 = T
        out = out + (n - out) * w[..., None]
    if motifs and corps is not None:
        M = flou(corps * (L > .3), 2.2 * e); M = pas(M, .75, .95) * (1 - vis) * pas(L, .3, .42)
        for t, c, f in motifs:
            c = hx(c); G = lambda n: np.random.default_rng(zlib.crc32((k + str(n)).encode()))
            if t == "veines": z = bruit(hh, ww, 5, 5, G(1)) + .35 * bruit(hh, ww, 13, 13, G(2)) + .12 * bruit(hh, ww, 34, 34, G(3)); gy, gx = np.gradient(z); w = 1 - pas(np.abs(z - .74) / (np.hypot(gx, gy) + 1e-5), .7 * e, 1.9 * e)
            elif t == "courbes": z = (bruit(hh, ww, 4, 4, G(1)) + .3 * bruit(hh, ww, 10, 10, G(2))) * 7; gy, gx = np.gradient(z); w = 1 - pas(np.abs(z - np.round(z)) / (np.hypot(gx, gy) + 1e-5), .45 * e, 1.3 * e)
            else:
                w = np.zeros_like(L); q = G(4)
                for _ in range(170 if t == "paillettes" else 70): X0, Y0, r = q.random() * ww, q.random() * hh, (.8 + 2.2 * q.random() ** 3) * e; w = np.maximum(w, 1 - pas(np.hypot(xx - X0, yy - Y0), r * .6, r * 1.5))
            out = out + (c * [.82 + 0, 1, 1] + [.18 * 1, 0, 0] * pas(L, .4, .8)[..., None] - out) * (w * M * f)[..., None]
    if plus.get("joues") and st in plus.get("jst", "123") and tete: # joues posées sur le pelage : le pelage continue dessous, le rose vient par-dessus
        z = min(1, 300 / max(hh, ww)); B = (d < plus.get("jd", .92)) * (Y * hh > ty * hh - .12 * tr * ww) * (L > .55) * (al > .9) * (C > plus.get("jc", .03)) * (H > 0) * (H < plus.get("jh", 60)) * ((C < .088) | (H < 60))
        q = Image.fromarray(B.astype("uint8") * 255).resize((round(ww * z), round(hh * z)), Image.BILINEAR).point(lambda v: 255 * (v > 110)); n = max(1, round(tr * ww * z / 26)); q = q.filter(ImageFilter.MaxFilter(2 * n + 1)).filter(ImageFilter.MinFilter(2 * n + 1)).filter(ImageFilter.MinFilter(2 * n + 1)).filter(ImageFilter.MaxFilter(2 * n + 1))
        c0 = flou(np.asarray(q.resize((ww, hh), Image.BICUBIC)) / 255., tr * ww / 18); q = q.filter(ImageFilter.MaxFilter(2 * max(2, round(tr * ww * z / 8)) + 1)); g1 = flou(np.asarray(q.resize((ww, hh), Image.BICUBIC)) / 255., 1.5 * e) * (L > .5) * (1 - pas(L, .93, .96))
        n = T0 * [1, .97, .97]; n[..., 1:] += (hx(plus["joues"])[1:] - n[..., 1:]) * (.6 * c0)[..., None]; out = out + (n - out) * (g1 * (d < plus.get("jd", .92) + .08))[..., None]
    if plus.get("yeux") and st in plus.get("yst", "123") and tete: # l'œil garde sa couleur d'origine : c'est le regard du Veilleur
        z = min(1, 420 / max(hh, ww)); f = lambda im, n: im.filter(ImageFilter.MaxFilter(2 * n + 1) if n > 0 else ImageFilter.MinFilter(1 - 2 * n))
        q = Image.fromarray(((L < .37) & (d < .9) & (al > .9)).astype("uint8") * 255).resize((round(ww * z), round(hh * z)), Image.BILINEAR).point(lambda v: 255 * (v > 110)); n = max(2, round(tr * ww * z / 30))
        for v in (n, -n, -(n + 1), n + 1, 2): q = f(q, v) # pupille, iris et bouche : bouchés, isolés des traits, puis rendus
        t0 = q.copy(); ImageDraw.floodfill(t0, (0, 0), 128); q = t0.point(lambda v: 0 if v == 128 else 255) # les reflets blancs restent blancs
        P = (np.asarray(q.resize((ww, hh), Image.BICUBIC)) > 127) * (1 - (corps > .4) * pas(L, .6, .7))
        iris = flou(P, .8 * e)[..., None]; out = out + (L0 - out) * iris
        if plus["yeux"] != 1: out[..., 1:] += (hx(plus["yeux"])[1:] * np.clip(C / .1, 0, 1)[..., None] - out[..., 1:]) * flou(P * (C > .05) * (L > .3) * (L < .85), .8 * e)[..., None]
    if plus.get("perle") and perle: # nacre sombre : le vert, l'aubergine et l'or tournent avec la courbe de la perle
        px, py, pr = [v * max(hh, ww) for v in perle]; dx, dy = (xx - px) / pr, (yy - py) / pr; rr = np.hypot(dx, dy); w = (1 - pas(rr, .93, 1.0)) * (C < .07) * (L > .5) * (1 - (np.abs(H - 165) < 45) * (C > .034)); w = flou(w, .7 * e)
        t = np.clip(.5 + .42 * dx + .5 * dy + .06 * np.sin(5 * rr + 2 * dx), 0, 1); T = rampe(t, "#E8D8B0 #7FB8A4 #2E6E72 #4A3A6A #7A3E62 #C08A6A".split()); T[..., 0] = T[..., 0] * .72 + .3 * pas(L, .82, .985) + .06
        out = out + (T - out) * w[..., None]; h2 = pas(L, .975, .992) * w; out = out + (np.array([.97, 0, .015]) - out) * h2[..., None]
    return Image.fromarray((np.dstack([rgb(out), al]) * 255).round().astype("uint8"))
def tetes():
    T = {}; s = open("src/pP6_illustres.js").read()
    for n, v in re.findall(r'"([a-z]+-\d(?:-[a-z]+)?)": \[([^\]]+)\]', s): x, y, w, h, X, Y, r = map(float, v.split(",")); T[n] = ((X - x) / w, (Y - y) / h, r / w)
    return T
def un(z):
    f, out, T = z; n = os.path.basename(f)[:-5]; k, st = n.split("-")[:2]; im = Image.open(f).convert("RGBA"); t = int(os.environ.get("TAILLE", 0))
    if t: im.thumbnail((t, t))
    recolore(im, k, st, T, PERLES.get(n)).save(f"{out}/{n}.webp", quality=82, method=2 if t else 6)
if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "public/chroma"; os.makedirs(out, exist_ok=True); q = sys.argv[2:] or list(R); T = tetes()
    F = [(f, out, T.get(os.path.basename(f)[:-5])) for f in sorted(glob.glob(SRC + "*.webp")) if os.path.basename(f).split("-")[0] in q and (not os.environ.get("REPOS") or os.path.basename(f).count("-") == 1)]
    with ProcessPoolExecutor() as p: list(p.map(un, F, chunksize=2))
    print(len(F), "images")
