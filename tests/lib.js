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
exports.OUT = OUT;

// À la première ouverture de la journée, la fenêtre « Nouveau jeu du jour » recouvre l'écran : un toucher passe l'animation, puis « C'est parti ! » la ferme.
exports.fermerRevelation = async page => {
  await page.click(".rvroot", { position: { x: 20, y: 20 } }); await page.click("[data-act=revgo]"); await page.waitForSelector(".rvroot", { state: "detached" });
};
// Depuis le lot 3, le profil est créé par le serveur, que les tests n'appellent jamais (réseau coupé) : on injecte un profil local déjà prêt.
exports.profilLocal = async page => {
  await page.evaluate(() => {
    store.profile = { name: "Chems", group: "Les Cartographes", code: "TEST", created: today(), pet: defaultPet("renard"), tuto: { done: true, seen: {} } };
    store.profile.seen = unlockedIds(progress());
    save(); go("group");
  });
  await exports.fermerRevelation(page);
};
// Le menu (réglages et compte) s'ouvre depuis l'onglet « Moi ».
exports.allerMoi = page => page.click("[data-act=nav][data-v=me]");
exports.ouvrirMenu = async page => { await exports.allerMoi(page); await page.click("[data-act=menu]"); await page.waitForSelector(".sheet[role=dialog]"); };
// Plus d'entraînement libre dans l'interface : `startGame(true, jeu)` est l'outil interne prévu pour lancer un jeu précis.
exports.lancerJeu = async (page, fmt) => { await page.evaluate(f => startGame(true, f), fmt); await page.click("[data-g=start]"); };
