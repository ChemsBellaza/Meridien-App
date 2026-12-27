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
from PIL import Image, ImageFilter
SRC = "public/veilleurs/"
def m(src, r, **o): return dict(src=src, r=r.split(), **{k: (v.split() if k == "r2" else v) for k, v in o.items()})
clair = lambda teinte, **o: dict(clair=1, r=[teinte], **o)
R = {
 # nom, règles, motifs
 "renard": ("Aurore boréale", [m("#D9762F", "#120F38 #232C72 #3560A6 #74BCCB", h=26, r2="#0E3040 #168A78 #56D292 #D4FFB0", g="large", ga=(.35, .8), res=.05), clair("#CFEAE0"), m("#3F9A90", "#8A2A5A #E0508A #FFB4C0", h=40, c=(.018, .032)), m("#F5B54A", "#7A2FA0 #E0509A #FFB0C8", h=30, c=(.07, .1), feu=1)], []),
 "loutre": ("Caño Cristales", [m("#4F8FBE", "#4A1242 #A81F5E #E2476A #FFA873", h=34, r2="#6B1A2E #D0533A #F2A03D #FFDF8A", g="bruit", ga=(.5, .72), a=(.12, .42), st="12"), m("#4F8FBE", "#4A1242 #A81F5E #E2476A #FFA873", h=15, r2="#6B1A2E #D0533A #F2A03D #FFDF8A", g="bruit", ga=(.5, .72), a=(.12, .42), st="3"), clair("#FFE6B8", c=(.012, .03))], []),
 "lapin": ("Cuivre et vert-de-gris", [m("#86BBDC", "#2C0C18 #7E2A20 #BE5026 #EE9450", h=48, r2="#0D3440 #1A746E #3FA890 #9CE0BE", g="bas", ga=(.62, .9), a=(.08, .3)), m("#F0CF62", "#0A5A60 #18A090 #66EBC4", h=26, c=(.045, .07)), clair("#B4E2C6")], []),
 "ours": ("Pierre réparée à l'or", [m("#A9794A", "#1D2130 #3A4156 #5B647C #8F98AC", h=40, res=.05), dict(gris=1, r="#7A4E12 #D29A2C #FFE08A".split(), l=(.78, .88))], [("veines", "#F2BE4A", .9)]),
 "tortue": ("Soleil de minuit", [m("#8DBCDD", "#1C1440 #45347E #7A5EB0 #C8A4D8", h=42, a=(.05, .25)), m("#6E9CC6", "#5A1048 #CC2F5E #FF7A3E #FFD27E", hs=264, h=16, b=14, c=(.025, .04), a=(.05, .25)), clair("#FFE0B4")], []),
 "panda": ("Jade et thé", [dict(noir=1, r="#0A2B28 #12564A #2C8C70 #7CC7A0".split()), clair("#F9E6C2"), m("#C8452F", "#6B3A08 #D08A1E #FFD468", h=22, c=(.1, .13)), m("#D9A24E", "#5A1530 #A02C48 #DE6A6A", h=16, c=(.09, .11), st="3")], []),
 "koala": ("Eucalyptus arc-en-ciel", [m("#8D9C8C", "#2D1B45 #6A3A78 #A9628F #EBA8A0", h=70, c=(.012, .024), cmax=(.05, .075), a=(.0, .2), r2="#0F3F44 #1F7F78 #58B58C #CBE59A", g="stries", ga=(.5, .66)), m("#7F9A3E", "#8A2A18 #E0692A #FFC25A", h=26, c=(.075, .095)), clair("#FFDDB0")], []),
 "tigre": ("Lune d'éclipse", [m("#8A74B4", "#26081C #701436 #B62C4C #F2857A", h=45, r2="#1A0C30 #41205E #7C3A86 #D084B4", g="haut", ga=(.5, .9), a=(.12, .4)), clair("#FFC9A8", c=(.02, .035))], []),
 "aigle": ("Atlas des frontières", [m("#3B4260", "#08282C #0F4F50 #2C8076 #86BFA0", h=60, c=(.006, .014), a=(.0, .25)), clair("#F6DCA6", l0=.7)], [("courbes", "#E9BE5C", .8)]),
 "lion": ("Rubis offert", [m("#E9B35E", "#38081F #7E1838 #B83048 #EE8574", hs=84, h=26, b=8, res=.0, a=(.1, .35)), m("#DD7A35", "#8A4A08 #DE921A #FFCE48 #FFF0A6", hs=48, h=17, b=5, vote=1, criniere=1), m("#C8283C", "#0E5A5A #22A89A #8CF0DC", hs=22, h=9, b=6, c=(.15, .17), l=(.62, .68), st="23")], []),
 "fennec": ("Oasis sous le sable", [m("#DDB27C", "#0E3F50 #1E7C86 #3FB0A2 #B2E6C0", h=30, a=(.22, .55), res=.05, r2="#0C2F4A #1B5F8C #3E98B8 #A4DCD8", g="bas", ga=(.5, .95)), clair("#FFE7BE", c=(.0, .001), l0=.86), m("#D9634A", "#8A2A18 #E8603C #FFB27A", h=14, c=(.1, .12), st="3")], []),
 "tortueninja": ("Laque et clair de lune", [m("#7FA252", "#232A52 #4A5C98 #7F98C8 #C9DAEE", h=30), dict(noir=1, r="#1E0710 #6A1220 #A8242C #DE6A52".split(), hn=(250, 60)), m("#8A5A36", "#140E18 #33222E #6A3F3E #B47A56", h=22, l=(.58, .68)), clair("#F2D79A", l0=.72, sansvis=1)], []),
 "singe": ("Singe doré au visage bleu", [m("#A8733F", "#7A2408 #D2641A #F6A02E #FFDB7E", h=24, l=(.78, .86)), m("#E9B68E", "#2A5A9A #5C9AD0 #A6D4EE", h=24, c=(.03, .05), peau=1), m("#B0392E", "#2B1550 #5A2F9A #A078D8", h=16, c=(.09, .12), l=(.62, .7), st="23")], []),
 "paon": ("Couronne solaire", [m("#EBBF52", "#17164E #2A3FA6 #4F7FDC #FFD27A", h=28, res=.05, r2="#2A1250 #5A2C9C #A05CC8 #FFC078", g="bord", ga=(.3, .8)), clair("#FFE0A0", c=(.03, .04))], []),
 "aigleair": ("Vent de mousson", [m("#6FA8CE", "#6A2C08 #BE6E14 #EDA52E #FFDC82", h=48, c=(.008, .02), a=(.05, .25), r2="#14223E #2C4C78 #5C82A4 #B4CCD2", g="bord", ga=(.7, .98)), dict(gris=1, r="#1C2C48 #44648A #9CBAC8".split(), c=(.02, .03), l=(.84, .92)), clair("#FFDFA0")], []),
 "chouette": ("Dernière étoile de l'aube", [m("#5D5077", "#3A1B4E #A23C6A #EE7F6A #FFCB8C", h=60, a=(.05, .3), r2="#231A4E #4A3A8C #8E68B4 #F0A8B4", g="bord", ga=(.35, .85)), clair("#FFE6C2")], []),
 "faon": ("Braises et renouveau", [m("#C08048", "#170F1C #3A2630 #64403F #A87256", h=30, a=(.4, .75), res=.0, r2="#4A0F14 #B03A1C #F27A2C #FFC766", g="bas", ga=(.55, .95)), clair("#FFBE6A", l0=.8), m("#EFA0AC", "#A01C4A #F0487A #FFB0A8", h=22, c=(.05, .07))], []),
 "dragonperle": ("Perle noire de Tahiti", [m("#6DB795", "#0E1424 #20384A #3C6A70 #9CCFB4", h=42, c=(.02, .04), a=(.1, .35), r2="#1E0F2C #4E2A58 #8C4C80 #E0A0B0", g="bruit", ga=(.42, .66)), m("#E4CB8A", "#7A3A30 #D88A6A #FFD9B8", h=20, c=(.035, .05))], []),
 "colibri": ("Nectar d'améthyste", [m("#5CB573", "#2A1060 #5E2CB0 #9A5CE0 #F0B0F0", h=50, c=(.03, .05), a=(.1, .4), r2="#0C3A6A #1880B0 #40C8CC #C0FFE0", g="bruit", ga=(.5, .7)), m("#E8708F", "#A02408 #F2641E #FFB83A", h=30, c=(.06, .09)), clair("#FFE8CC")], []),
 "luciole": ("Fantôme bleu", [m("#7A4B2A", "#1E0F2E #47244E #7E4468 #C88A88", h=28), m("#F5DC52", "#0E6A9A #28BCE0 #A8FFF0", h=26, c=(.05, .08), l0=.55)], []),
 "elephant": ("Terre rouge de Tsavo", [m("#A5AFC4", "#441418 #94392A #CC6A44 #F6B482", h=100, c=(.003, .01), a=(.0, .2)), dict(gris=1, r="#441418 #94392A #CC6A44 #F6B482".split(), c=(.022, .034), l=(.9, .96)), m("#F0B4A4", "#5E1638 #B83A58 #F0887A", h=22, c=(.045, .06)), m("#8E5A34", "#0E3E4A #1C7F86 #5CC4B4", h=24, c=(.05, .065), l=(.66, .76))], []),
 "baleine": ("Plancton lumineux", [m("#4D83B4", "#061C2C #0C4454 #1B7A7E #6CD0B8", h=60, c=(.03, .05), a=(.1, .35)), clair("#A8F0D4", c=(.0, .001), l0=.72, zone="bas")], [("etoiles", "#9CFFE0", 1.)]),
 "araignee": ("Soie d'or", [m("#8B5A94", "#071F1E #0F4A3C #23805A #7CC68C", hs=326, h=28, b=7, a=(.08, .3), res=.0), m("#D77F92", "#8A4E0A #E2A028 #FFE48A", hs=11, h=14, b=6, c=(.05, .065), l=(.88, .94))], []),
 "cigale": ("Cigale de dix-sept ans", [m("#8DBB98", "#141A38 #2E3C6C #5670A0 #A8C4D4", h=48, c=(.02, .035), a=(.08, .3)), m("#B2713D", "#3E1430 #A04438 #E08C42 #FFD88C", h=26, strates=1), m("#E89A2E", "#8A0E14 #E8321E #FF8A4A", hs=70, h=16, c=(.14, .16), l0=.68)], []),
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
def recolore(im, k, st, tete=None):
    nom, regles, motifs = R[k]; a = np.asarray(im.convert("RGBA")) / 255.; L0 = lab(a[..., :3]); L, ab = L0[..., 0], L0[..., 1:]; al = a[..., 3]
    C = np.hypot(ab[..., 0], ab[..., 1]); H = np.degrees(np.arctan2(ab[..., 1], ab[..., 0])); hh, ww = L.shape; e = max(hh, ww) / 380; g = np.random.default_rng(zlib.crc32(k.encode())) # même motif pour toutes les poses
    yy, xx = np.mgrid[0:hh, 0:ww]; Y, X = yy / hh, xx / ww; vis = np.zeros_like(L)
    if tete: tx, ty, tr = tete[0], tete[1], tete[2]; d = np.hypot((X * ww - tx * ww), (Y * hh - ty * hh)) / (tr * ww); vis = 1 - pas(d, .85, 1.25)
    out = L0.copy(); corps = None; zone0 = None
    def zone(n):
        if n == "bas": return Y
        if n == "haut": return 1 - Y
        if n == "bruit": return bruit(hh, ww, 3, 3, np.random.default_rng(zlib.crc32((k + "b").encode())))
        if n == "stries": return bruit(hh, ww, 9, 2, np.random.default_rng(zlib.crc32((k + "s").encode()))) * .7 + bruit(hh, ww, 22, 3, np.random.default_rng(7)) * .3
        dt = np.hypot(X - (tete[0] if tete else .5), Y - (tete[1] if tete else .5)); return dt / max(.35, dt[al > .5].max()) # bord, large : loin du visage
    for i, o in enumerate(regles):
        if st not in o.get("st", "123"): continue
        res = 0
        if o.get("noir"): # zones noires peu saturées
            w = (1 - pas(L, .46, .64)) * (1 - pas(C, .05, .08)); p = np.ones_like(L)
        elif o.get("gris"): # pierres, métal
            w = pas(L, .36, .48) * (1 - pas(C, *o.get("c", (.035, .055)))); p = np.ones_like(L)
        elif o.get("clair"): # blancs et crème : une teinte, les volumes gardés
            t = hx(o["r"][0]); c = o.get("c", (0, .001)); w = pas(L, o.get("l0", .74) - .08, o.get("l0", .74) + .06) * (1 - pas(C, .075, .1)); 
            w = w * (1 - pas(C, .012, .028) * (np.abs((H - 80 + 180) % 360 - 180) > 75)) # l'eau, la glace et le ciel gardent leur bleu
            if o.get("sansvis"): w = w * (1 - vis)
            if corps is not None: w = w * (1 - corps)
            if o.get("zone") == "bas": w = w * pas(Y, .3, .5)
            if o.get("zone") == "corps": w = w * pas(flou(corps, 9 * e), .45, .7) * (1 - vis) # taches entourées de pelage
            n = L0.copy(); n[..., 0] = L * (t[0] / .97); n[..., 1:] = ab * .25 + t[1:] * np.clip(L / .95, 0, 1)[..., None]; w = flou(w * (al > .02), .8 * e)[..., None]; out = out + (n - out) * w; continue
        else:
            s = hx(o["src"]); hs = o.get("hs", np.degrees(np.arctan2(s[2], s[1]))); d = np.abs((H - hs + 180) % 360 - 180); c = o.get("c", (.012, .035)); hw = o["h"]
            if o.get("criniere") and tete: d2 = np.hypot(X * ww - tx * ww, Y * hh - ty * hh) / (tr * ww); hw = hw + 24 * pas(d2, .95, 1.08) * (1 - pas(d2, 1.5, 1.7)) * (1 - pas((Y * hh - ty * hh) / (tr * ww), .45, .85)) # autour du visage
            w = (1 - pas(d, hw, hw + o.get("b", 16))) * pas(C, *c)
            if o.get("criniere") and tete: w = w * np.maximum(1 - pas(d2, 2., 2.4), 1 - pas(Y, .6, .68)) # crinière et bout de la queue, pas les pattes
            if "cmax" in o: w = w * (1 - pas(C, *o["cmax"]))
            if "feu" in o: w = w * pas(flou((np.abs(H - 92) < 16) & (C > .1) & (L > .76) & (al > .5), 7 * e), .05, .22)
            if o.get("peau"): w = w * pas(L, .6, .72) * (vis if tete else 0) * pas(C, .03, .05)
            q = (w > .6) & (L > .32) & (al > .9); Cm = np.median(C[q]) if q.sum() > 60 else np.hypot(*s[1:]); u = np.array([np.cos(np.radians(hs)), np.sin(np.radians(hs))])
            p = pas(np.clip((ab @ u) / Cm, 0, 2), *o.get("a", (.2, .55))); res = (ab - (ab @ u)[..., None] * u) * o.get("res", .15)
        if o.get("vote"): w = pas(flou(w * (al > .5), 4.5 * e), .42, .6) # la matière majoritaire autour de chaque point
        if "l" in o: w = w * (1 - pas(L, *o["l"]))
        if "l0" in o: w = w * pas(L, o["l0"] - .08, o["l0"] + .04)
        w = w * p; q = (w > .6) & (L > .3) & (al > .9) if not o.get("noir") else (w > .6) & (al > .9)
        lo, hi = np.percentile(L[q], [4, 97]) if q.sum() > 60 else (.35, .85)
        lo, hi = (min(lo, .5), max(hi, lo + .25)); v = np.clip((L - lo) / (hi - lo), 0, 1); T = rampe(v, o["r"])
        if "r2" in o: z = pas(zone(o["g"]), *o["ga"])[..., None]; T = T + (rampe(v, o["r2"]) - T) * z
        if o.get("strates"): b = np.sin((Y * 34 + bruit(hh, ww, 4, 3, g) * 6)) ; T = T + (rampe(v, "#16203E #2E5670 #6FA39A #DCE0B0".split()) - T) * pas(b, .1, .5)[..., None] * .85
        n = T + 0; n[..., 1:] += res
        if not o.get("noir"): n = L0 * [1, .5, .5] + (n - L0 * [1, .5, .5]) * pas(L, .2, .36)[..., None] # les traits restent des traits
        w = flou(w * (al > .02), 1.1 * e)
        if corps is None: corps = w
        out = out + (n - out) * w[..., None]
    if motifs and corps is not None:
        M = flou(corps * (L > .3), 2.2 * e); M = pas(M, .75, .95) * (1 - vis) * pas(L, .3, .42)
        for t, c, f in motifs:
            c = hx(c); G = lambda n: np.random.default_rng(zlib.crc32((k + str(n)).encode()))
            if t == "veines": z = bruit(hh, ww, 5, 5, G(1)) + .35 * bruit(hh, ww, 13, 13, G(2)) + .12 * bruit(hh, ww, 34, 34, G(3)); gy, gx = np.gradient(z); w = 1 - pas(np.abs(z - .74) / (np.hypot(gx, gy) + 1e-5), .7 * e, 1.9 * e)
            elif t == "courbes": z = (bruit(hh, ww, 4, 4, G(1)) + .3 * bruit(hh, ww, 10, 10, G(2))) * 7; gy, gx = np.gradient(z); w = 1 - pas(np.abs(z - np.round(z)) / (np.hypot(gx, gy) + 1e-5), .45 * e, 1.3 * e)
            else:
                w = np.zeros_like(L); q = G(4)
                for _ in range(70): X0, Y0, r = q.random() * ww, q.random() * hh, (.8 + 2.2 * q.random() ** 3) * e; w = np.maximum(w, 1 - pas(np.hypot(xx - X0, yy - Y0), r * .6, r * 1.5))
            out = out + (c * [.82 + 0, 1, 1] + [.18 * 1, 0, 0] * pas(L, .4, .8)[..., None] - out) * (w * M * f)[..., None]
    return Image.fromarray((np.dstack([rgb(out), al]) * 255).round().astype("uint8"))
def tetes():
    T = {}; s = open("src/pP6_illustres.js").read()
    for n, v in re.findall(r'"([a-z]+-\d(?:-[a-z]+)?)": \[([^\]]+)\]', s): x, y, w, h, X, Y, r = map(float, v.split(",")); T[n] = ((X - x) / w, (Y - y) / h, r / w)
    return T
def un(z):
    f, out, T = z; n = os.path.basename(f)[:-5]; k, st = n.split("-")[:2]; im = Image.open(f).convert("RGBA"); t = int(os.environ.get("TAILLE", 0))
    if t: im.thumbnail((t, t))
    recolore(im, k, st, T).save(f"{out}/{n}.webp", quality=82, method=2 if t else 6)
if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "public/chroma"; os.makedirs(out, exist_ok=True); q = sys.argv[2:] or list(R); T = tetes()
    F = [(f, out, T.get(os.path.basename(f)[:-5])) for f in sorted(glob.glob(SRC + "*.webp")) if os.path.basename(f).split("-")[0] in q and (not os.environ.get("REPOS") or os.path.basename(f).count("-") == 1)]
    with ProcessPoolExecutor() as p: list(p.map(un, F, chunksize=2))
    print(len(F), "images")
