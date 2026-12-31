/* Service worker de Méridien : fonctionnement hors ligne.
   Stratégie « réseau d'abord, cache en secours » : en ligne, le joueur a toujours la dernière version ;
   sans réseau, la dernière version vue s'ouvre quand même. Aucune donnée du joueur n'y transite
   (la sauvegarde reste dans localStorage). Pour forcer un vidage du cache, changer CACHE.
   Les dessins des Veilleurs (18 Mo) ont leur propre cache, gardé d'une version à l'autre : seuls les manquants sont téléchargés. Le changer seulement si des dessins changent.
   La banque de questions (banque-<empreinte>.js, v182) a aussi le sien : son nom change avec son contenu, donc une fois gardée elle n'est plus
   redemandée. Une page n'est jamais gardée ni servie sans sa banque : si celle-ci n'arrive pas, la dernière version complète s'ouvre. */
const CACHE = "meridien-v68", IMAGES = "meridien-veilleurs-v1", BANQUES = "meridien-banque-v1";
const cacheDe = url => /\/(veilleurs|chroma)\/[^/]+\.webp/.test(url) ? IMAGES : CACHE;
const banqueDe = html => (html.match(/<script src="(banque-[0-9a-f]+\.js)"/) || [])[1];
// vrai si la banque de cette page est gardée (téléchargée au besoin), ou si la page n'en a pas
async function avecBanque(res) {
  const nom = banqueDe(await res.clone().text()); if (!nom) return true;
  const c = await caches.open(BANQUES), url = new URL(nom, BASE).href; if (await c.match(url)) return true;
  try { const b = await fetch(url); if (!b.ok) return false; await c.put(url, b); return true; } catch (e) { return false; }
}
const ACCUEIL = ["./", "index.html"];
const BASE = self.registration.scope;
const PRECACHE = ["manifest.webmanifest", "logo.svg", "icons/favicon-64.png", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "fonts/nunito-latin.woff2", "fonts/nunito-latin-ext.woff2", "fonts/unbounded-latin.woff2"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(PRECACHE.map(u => new URL(u, BASE).href));
    const page = await fetch(BASE); if (!page.ok || !await avecBanque(page)) throw new Error("version incomplète"); // l'installation sera retentée, l'ancienne version reste
    for (const u of ACCUEIL) await c.put(new URL(u, BASE).href, page.clone());
    // drapeaux et Veilleurs illustrés : mis en cache au mieux (un échec ne bloque pas l'installation)
    for (const [dir, k] of [["flags/", c], ["veilleurs/", await caches.open(IMAGES)]]) try {
      const list = await (await fetch(new URL(dir + "list.json", BASE).href)).json(), la = k === c ? new Set() : new Set((await k.keys()).map(r => r.url));
      await Promise.allSettled(list.map(f => new URL(dir + f, BASE).href).filter(u => !la.has(u)).map(u => k.add(u)));
    } catch (err) {}
  }).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => ![CACHE, IMAGES, BANQUES].includes(k)).map(k => caches.delete(k)))).then(async () => {
    // seule la banque de la page gardée reste
    const page = await (await caches.open(CACHE)).match(BASE), nom = page && banqueDe(await page.text()), c = await caches.open(BANQUES);
    for (const r of await c.keys()) if (!nom || !r.url.endsWith("/" + nom)) await c.delete(r);
  }).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith(BASE)) return; // uniquement les fichiers de l'application
  const chemin = req.url.slice(BASE.length).split(/[?#]/)[0];
  if (req.mode === "navigate" && (chemin === "" || chemin === "index.html")) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE), gardee = () => c.match(BASE);
      let res; try { res = await fetch(req); } catch (err) { return await gardee() || Response.error(); }
      if (!res.ok) return res;
      if (!await avecBanque(res)) return await gardee() || res;
      const copies = ACCUEIL.map(() => res.clone()); e.waitUntil(Promise.all(ACCUEIL.map((u, i) => c.put(new URL(u, BASE).href, copies[i]))));
      return res;
    })()); return;
  }
  if (/^banque-[0-9a-f]+\.js$/.test(chemin)) {
    e.respondWith(caches.open(BANQUES).then(async c => await c.match(req) || fetch(req).then(res => { if (res.ok) { const copy = res.clone(); e.waitUntil(c.put(req, copy)); } return res; }))); return;
  }
  e.respondWith(
    fetch(req).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(cacheDe(req.url)).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || (req.mode === "navigate" ? caches.match(new URL("index.html", BASE).href) : Response.error())))
  );
});

/* Notifications push (v36) : « Nouveau jeu du jour » à 14 h 30 et messages du groupe. Chaque envoi affiche une notification
   (obligatoire sur iPhone) ; un toucher ouvre ou ramène l'application au premier plan. */
// un GIF ou un autocollant s'affiche en clair (même si le serveur envoie encore le code brut « ::g:… » / « ::s:… »)
function cleanBody(b) {
  return String(b).replace(/^(.*?) : ::g:[A-Za-z0-9]+\s*$/, "$1 a envoyé un GIF").replace(/^(.*?) : ::s:[a-z0-9]+\s*$/, "$1 a envoyé un autocollant").replace(/::g:[A-Za-z0-9]+/g, "un GIF").replace(/::s:[a-z0-9]+/g, "un autocollant");
}
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (err) {}
  e.waitUntil(self.registration.showNotification(d.title || "Méridien", {
    body: cleanBody(d.body || ""), tag: d.tag || undefined, renotify: false,
    icon: new URL("icons/icon-192.png", BASE).href, badge: new URL("icons/favicon-64.png", BASE).href,
    data: { url: d.url || "./" }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const d = e.notification.data || {}, tag = e.notification.tag || "";
  let gid = "", msg = "";
  try { const u = new URL(d.url || "./", BASE); gid = u.searchParams.get("chat") || ""; msg = u.searchParams.get("msg") || ""; } catch (err) {}
  if (!gid && tag.indexOf("msg-") === 0) gid = tag.slice(4); // message d'un groupe : on retrouve le groupe grâce à la pastille de la notification
  const url = new URL("./", BASE); if (gid) url.searchParams.set("chat", gid); if (msg) url.searchParams.set("msg", msg);
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(wins => {
    const w = wins.find(x => x.url.indexOf(BASE) === 0) || wins[0];
    if (w) { if (gid) w.postMessage({ type: "openchat", gid, msg }); return w.focus(); }
    return self.clients.openWindow(url.href);
  }));
});