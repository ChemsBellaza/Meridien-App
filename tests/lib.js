// Aides communes aux tests : navigateur, URL de la page construite, dossier de captures.
const path = require("path"), fs = require("fs"), { pathToFileURL } = require("url");
const { chromium: pw } = require("playwright");
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "tests", "out");           // captures d'écran (ignoré par git)
fs.mkdirSync(OUT, { recursive: true });
process.chdir(OUT);                                      // les scripts écrivent leurs captures dans le dossier courant
const exe = process.env.CHROME_PATH || undefined;        // chemin d'un Chrome/Chromium déjà installé
const channel = process.env.BROWSER_CHANNEL || undefined; // ou "msedge" / "chrome" : utilise Edge ou Chrome déjà présents (aucun téléchargement)
exports.chromium = { launch: (o = {}) => pw.launch({ ...o, ...(exe ? { executablePath: exe } : {}), ...(channel ? { channel } : {}) }) };
exports.URL = pathToFileURL(path.join(ROOT, "dist", "meridien.html")).href;
// première ouverture : bienvenue (et installation), l'éveil (passé), choix du familier, sa scène (passée), puis le pseudo
exports.inscrire = async (page, nom = "Chems") => {
  for (const a of ["onbstart", "instnext"]) if (await page.$(`[data-act="${a}"]`)) await page.click(`[data-act="${a}"]`);
  await page.click('[data-act="cineskip"]'); await page.click('.evcinq [data-v="loutre"]'); await page.click('[data-act="eveilgo"]'); await page.click('[data-act="cineskip"]'); await page.click('.cend:not([hidden]) [data-act="rencpart"]'); await page.fill("#pseudo", nom);
  // l'inscription se fait sur le serveur, injoignable ici : le profil est créé sur l'appareil, sans compte
  await page.evaluate(nom => { store.profile = { name: nom, group: "Les Cartographes", code: "ABCD12", created: today(), pet: defaultPet(ui.draftPet), rencV: 1, tuto: { done: true, seen: { carnet: 1, caresse: 1 } }, newsSeen: NEWS[0].id, revealSeen: { local: today() } }; store.profile.seen = unlockedIds(progress()); save(); go("group"); }, nom);
};
// une partie libre d'un jeu donné (l'entraînement n'est plus dans le menu), et les réglages (Moi, Mon profil)
exports.partie = (page, f) => page.evaluate(f => { ui.sheet = false; startGame(true, f); }, f);
exports.reglages = async page => { await page.evaluate(() => { game = null; ui.sheet = false; go("me"); render(); }); await page.waitForSelector('[data-act="menu"]'); };
exports.OUT = OUT;
