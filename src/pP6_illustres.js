/* ============ VEILLEURS ILLUSTRÉS (collection approuvée par Chems, 22 déc. 2026) ============
   Remplace, espèce par espèce, le dessin vectoriel (pP4_mascottes.js) par l'illustration approuvée : public/veilleurs/<espèce>-<stade>[-joie|-triste].webp.
   Rien d'autre ne change : espèces, stades, déblocages, fonds, souvenirs et sauvegarde. Un Veilleur absent de ILLUS garde son dessin vectoriel.
   Restent vectoriels : la variante chromatique (aucune illustration approuvée) et tout dessin dont l'image ne se charge pas (hors ligne, fichier unique).
   Humeurs : joie et tristesse (opt.mood, réactions du jeu), et des humeurs fines réservées aux autocollants (opt.fine : malin, surprise, boude, dodo) ;
   une humeur fine sans image laisse la place à opt.mood.
   Humeurs des stades 2 et 3 : renard, tortue, tigre, loutre et lapin pour l'instant ; sans image, le Veilleur garde son illustration de repos.
   Ajouter une espèce : déposer les images, compléter ILLUS et public/veilleurs/list.json (cache hors ligne, sw.js).
   ILLUS[image] = [x, y, largeur, hauteur, centre x de la tête, centre y, rayon] dans la vignette 120 × 120 (pieds à y = 108, bustes posés à y = 120).
   Placé entre pP4_mascottes.js et pP5_souvenirs.js. */
const ILLUS = {
  "lapin-3-dodo": [5, 45.5, 112, 62.5, 33.8, 78.2, 16.8],
  "lapin-3-malin": [20.7, 16, 85.5, 104, 56.6, 66.2, 16.9],
  "lapin-3-boude": [27.1, 16, 78.9, 104, 53.4, 68, 16.9],
  "lapin-3-surprise": [14.8, 16, 99.8, 104, 55.3, 64.4, 16.9],
  "lapin-3-triste": [13, 35.6, 104, 84.4, 48.9, 66, 18.2],
  "lapin-3-joie": [13.5, 16, 96.6, 104, 58.2, 66.2, 16.9],
  "lapin-2-dodo": [5, 24.3, 112, 83.7, 25.4, 78.3, 21],
  "lapin-2-malin": [24.8, 8, 71.7, 100, 59.3, 56.2, 18],
  "lapin-2-boude": [21.4, 8, 71.8, 100, 62.7, 54.5, 18],
  "lapin-2-surprise": [24.4, 8, 73.6, 100, 58.9, 51, 17.5],
  "lapin-2-triste": [17.4, 8, 94.3, 100, 55.4, 46, 20],
  "lapin-2-joie": [17.1, 8, 82.1, 100, 61.8, 52.8, 17],
  "lapin-1-dodo": [5, 24.1, 112, 83.9, 24.3, 80.1, 19.6],
  "lapin-1-malin": [27.6, 15, 63.4, 93, 60.7, 55, 17.4],
  "lapin-1-boude": [28.2, 15, 64.4, 93, 59.6, 55, 17.4],
  "lapin-1-surprise": [25.1, 15, 70.9, 93, 59.5, 58.2, 17.4],
  "loutre-3-dodo": [5, 15.3, 112, 92.7, 42.8, 58.7, 19],
  "loutre-3-malin": [16.8, 6, 81, 102, 62.7, 46.3, 15.8],
  "loutre-3-boude": [15.6, 6, 83.2, 102, 62.8, 45.5, 15.8],
  "loutre-3-surprise": [16.6, 6, 80.6, 102, 63.1, 46.8, 15.8],
  "loutre-3-triste": [15.5, 6, 80.2, 102, 64.4, 46.3, 15.8],
  "loutre-3-joie": [16.5, 6, 81.1, 102, 62.9, 43.7, 15.8],
  "loutre-2-dodo": [29.2, 8, 60.7, 100, 60.4, 43, 18.8],
  "loutre-2-malin": [23.1, 8, 68.7, 100, 62.6, 40.5, 18],
  "loutre-2-boude": [22.9, 8, 66, 100, 64.1, 41, 17],
  "loutre-2-surprise": [28.7, 8, 70.2, 100, 56.2, 47.5, 17],
  "loutre-2-triste": [15.5, 8, 80.3, 100, 64.3, 39.3, 20],
  "loutre-2-joie": [23.9, 8, 73.3, 100, 59.4, 41.5, 17],
  "loutre-1-dodo": [17.7, 15, 96.7, 93, 54, 62.1, 20.5],
  "loutre-1-malin": [25.6, 15, 64.2, 93, 62.3, 55, 20.5],
  "loutre-1-boude": [23.6, 15, 70.3, 93, 61.3, 53.4, 20.9],
  "loutre-1-surprise": [32.4, 15, 60.3, 93, 57.5, 57.3, 19.8],
  "tigre-3-dodo": [5, 38.4, 112, 69.6, 41.7, 81.2, 16.8],
  "tigre-3-malin": [3, 6, 107.1, 102, 72.1, 35.4, 14.7],
  "tigre-3-boude": [9.2, 6, 100.5, 102, 60.5, 35.3, 14],
  "tigre-3-surprise": [3, 6, 106.6, 102, 70.2, 35.3, 14.7],
  "tigre-3-triste": [7.1, 6, 85.2, 102, 70.3, 39.4, 14.8],
  "tigre-3-joie": [3, 10.2, 112, 97.8, 70.8, 39.3, 15.4],
  "tigre-2-dodo": [5, 11.8, 112, 96.2, 35.8, 86, 19.6],
  "tigre-2-malin": [5, 9.9, 112, 98.1, 56, 53.6, 19.6],
  "tigre-2-boude": [12.8, 8, 104.2, 100, 50.8, 43.2, 20.3],
  "tigre-2-surprise": [8.1, 8, 108.9, 100, 39.7, 38.8, 19.1],
  "tigre-2-triste": [5, 8.6, 112, 99.4, 48.7, 50.9, 21],
  "tigre-2-joie": [5, 19.4, 112, 88.6, 41.7, 44.8, 18.2],
  "tigre-1-dodo": [18.4, 15, 98.6, 93, 45.5, 84.5, 18.5],
  "tigre-1-malin": [18.9, 15, 92.1, 93, 55, 55.5, 18.6],
  "tortue-3-dodo": [5, 9.2, 112, 98.8, 21.8, 82.3, 14.6],
  "tortue-3-malin": [11, 6, 106, 102, 33, 47.9, 13.3],
  "tortue-3-boude": [18.7, 6, 98.3, 102, 44, 45, 12.8],
  "tortue-3-surprise": [18.7, 6, 98.3, 102, 34.3, 45, 12.2],
  "tortue-3-triste": [19.9, 6, 97.1, 102, 30.9, 67.2, 12.8],
  "tortue-3-joie": [12.4, 6, 104.6, 102, 33.9, 44.7, 13.1],
  "tortue-2-dodo": [5, 28.3, 112, 79.7, 32.4, 68.7, 20.2],
  "tortue-2-malin": [35.3, 8, 60.9, 100, 54.3, 36, 17],
  "tortue-2-boude": [34.4, 8, 59.3, 100, 55.9, 36, 17],
  "tortue-2-surprise": [23.3, 8, 70.5, 100, 61.5, 34.5, 18],
  "tortue-2-triste": [36.5, 8, 62.3, 100, 52.3, 37.2, 17.5],
  "tortue-2-joie": [21.4, 8, 76.9, 100, 60.1, 33.2, 18],
  "tortue-1-dodo": [5, 30.9, 112, 77.1, 34.4, 71.5, 23.8],
  "tortue-1-malin": [23.2, 15, 75.6, 93, 59, 45, 19.8],
  "tortue-1-boude": [20.5, 15, 72.9, 93, 63, 43.8, 20.5],
  "tortue-1-surprise": [24.6, 15, 70.6, 93, 60.1, 42.4, 20],
  "renard-3-dodo": [5, 13.7, 112, 94.3, 42.8, 66.9, 19.6],
  "renard-3-malin": [13, 23.3, 104, 96.7, 52, 55.8, 16.9],
  "renard-3-boude": [11.6, 6, 99.4, 102, 58.7, 28.9, 16.6],
  "renard-3-surprise": [13, 20.9, 104, 99.1, 49.4, 58.6, 16.9],
  "renard-3-triste": [3, 6, 99.1, 102, 77, 35.3, 16.6],
  "renard-3-joie": [4.8, 21.4, 104, 98.6, 63.2, 56.5, 16.9],
  "renard-2-dodo": [5, 48.4, 112, 59.6, 38.6, 79.2, 19.6],
  "renard-2-malin": [20.8, 16, 86.5, 104, 55.9, 60.2, 24.7],
  "renard-2-boude": [25.6, 16, 77.9, 104, 55.5, 55, 24.7],
  "renard-2-surprise": [18.4, 16, 91, 104, 56.1, 56.3, 24.7],
  "renard-2-triste": [21.2, 16, 87.6, 104, 55, 61.5, 24.7],
  "renard-2-joie": [15.3, 16, 93, 104, 58.2, 58.9, 24.7],
  "aigle-1": [35.2, 15, 51.2, 93, 59.2, 52.1, 22.6],
  "aigle-1-boude": [23.4, 15, 74.4, 93, 59.4, 49.9, 20.6],
  "aigle-1-joie": [10.5, 15, 98.2, 93, 60.4, 50.8, 21.8],
  "aigle-1-surprise": [15.2, 16, 88.7, 104, 60.5, 58.6, 31.6],
  "aigle-1-triste": [23.4, 15, 72.2, 93, 60.5, 46.6, 19.3],
  "aigle-2": [36.6, 8, 63.3, 100, 51.7, 34.8, 15.1],
  "aigle-3": [5, 10.2, 112, 97.8, 55, 36.3, 11.2],
  "aigleair-1": [15, 15, 88.4, 93, 60.8, 44.9, 22.6],
  "aigleair-1-boude": [18, 15, 83.1, 93, 60.5, 39.9, 20.6],
  "aigleair-1-joie": [19.3, 15, 97.1, 93, 52.2, 65.2, 21.5],
  "aigleair-1-surprise": [13.9, 15, 93.9, 93, 59.1, 45.1, 17.5],
  "aigleair-1-triste": [8.9, 15, 101.5, 93, 60.4, 47.6, 19.9],
  "aigleair-2": [14.6, 8, 87.5, 100, 61.7, 34.8, 17.1],
  "aigleair-3": [8.7, 6, 108.3, 102, 55.1, 31.2, 9.2],
  "araignee-1": [17.2, 15, 84.8, 93, 60.4, 44.8, 24.9],
  "araignee-1-boude": [26.6, 15, 67.1, 93, 59.9, 48.8, 18.2],
  "araignee-1-joie": [22.7, 15, 70.9, 93, 61.8, 44.2, 24],
  "araignee-1-surprise": [16.8, 15, 93, 93, 56.7, 44.8, 23.9],
  "araignee-1-triste": [5.1, 15, 101.9, 93, 64, 42.3, 22.5],
  "araignee-2": [16.5, 8, 95.6, 100, 55.7, 31.3, 18.5],
  "araignee-3": [24.6, 6, 72.3, 102, 59.2, 38, 9.8],
  "baleine-1": [3, 15, 102.9, 93, 69.1, 64.6, 25.7],
  "baleine-1-boude": [3, 37.8, 112, 70.2, 69.1, 65.8, 22],
  "baleine-1-joie": [15.8, 15, 80.5, 93, 63.9, 66.5, 23.2],
  "baleine-1-surprise": [20.3, 15, 82.7, 93, 58.4, 64.9, 29.9],
  "baleine-1-triste": [18.3, 15, 97.4, 93, 53, 89.7, 20.9],
  "baleine-2": [14.9, 8, 102.1, 100, 37.5, 64.5, 25.5],
  "baleine-3": [10.7, 6, 106.3, 102, 49.5, 72.4, 20.9],
  "chouette-1": [22.7, 15, 70.9, 93, 61.9, 44.2, 23.9],
  "chouette-1-boude": [12.2, 16, 96.1, 104, 59.8, 55.1, 33.5],
  "chouette-1-joie": [8, 19.3, 104, 100.7, 60, 54.7, 35.4],
  "chouette-1-surprise": [13.1, 16, 98.7, 104, 57.6, 55, 35.3],
  "chouette-1-triste": [11.7, 16, 96.7, 104, 60, 58.7, 33.4],
  "chouette-2": [28.1, 8, 62.1, 100, 60.9, 29.4, 16.1],
  "chouette-3": [16.4, 6, 92, 102, 57.6, 28.6, 14.6],
  "cigale-1": [38.3, 15, 43.7, 93, 59.9, 54.2, 18.3],
  "cigale-1-boude": [26.4, 15, 68, 93, 59.6, 54.9, 20.6],
  "cigale-1-joie": [23.6, 15, 71.4, 93, 60.7, 54.8, 18.3],
  "cigale-1-surprise": [34.2, 15, 51.3, 93, 60.1, 51.5, 18.3],
  "cigale-1-triste": [30.4, 15, 56.6, 93, 61.3, 56.5, 20],
  "cigale-2": [22.1, 8, 70, 100, 62.9, 33, 11.4],
  "cigale-3": [36.5, 6, 51.6, 102, 57.7, 24.2, 9.1],
  "colibri-1": [13, 15, 97.5, 93, 58.3, 41.1, 16.7],
  "colibri-1-boude": [18.3, 15, 90.5, 93, 56.4, 41.5, 20.7],
  "colibri-1-joie": [9.9, 15, 96.7, 93, 61.7, 37.4, 19],
  "colibri-1-surprise": [5.5, 15, 105.3, 93, 61.9, 39.5, 20.6],
  "colibri-1-triste": [10, 15, 101.8, 93, 59.1, 38.7, 18.9],
  "colibri-2": [6.9, 8, 110.1, 100, 41.5, 37.5, 17.8],
  "colibri-3": [15.9, 6, 101.1, 102, 46.9, 33.3, 12.8],
  "dragonperle-1": [22.2, 15, 74.7, 93, 60.4, 44.9, 19.9],
  "dragonperle-1-boude": [17.2, 15, 88.2, 93, 58.7, 51.5, 22.6],
  "dragonperle-1-joie": [8, 18.6, 104, 101.4, 60, 59.4, 26],
  "dragonperle-1-surprise": [11.7, 16, 96.6, 104, 60, 55, 26],
  "dragonperle-1-triste": [20.7, 16, 86.3, 104, 56.1, 64.2, 27.9],
  "dragonperle-2": [28.7, 8, 78.6, 100, 52, 40.2, 11.5],
  "dragonperle-3": [26.5, 6, 76, 102, 55.6, 38, 11.7],
  "elephant-1": [9, 15, 102.8, 93, 59.6, 49.8, 27.5],
  "elephant-1-boude": [13.7, 15, 94.2, 93, 59.2, 52, 25.3],
  "elephant-1-joie": [8, 29.7, 104, 90.3, 60, 65, 29.8],
  "elephant-1-surprise": [10.4, 35.2, 104, 84.8, 57.6, 74.2, 29.8],
  "elephant-1-triste": [12.6, 29.3, 104, 90.7, 55.4, 70.1, 29.7],
  "elephant-2": [18.8, 8, 80.4, 100, 61, 34.8, 21.5],
  "elephant-3": [23.6, 6, 80.2, 102, 56.4, 37, 14.6],
  "faon-1": [34.1, 15, 61.5, 93, 55.1, 43.2, 17.3],
  "faon-1-boude": [5, 23.4, 112, 84.6, 41, 63.3, 24],
  "faon-1-joie": [16.4, 15, 82.5, 93, 62.3, 51.6, 23.9],
  "faon-1-surprise": [23.1, 15, 67.9, 93, 62.9, 45, 18.3],
  "faon-1-triste": [12, 20.9, 104, 99.1, 56, 72.9, 27.9],
  "faon-2": [23, 8, 75.3, 100, 59.4, 34.8, 11.4],
  "faon-3": [35.1, 6, 61.8, 102, 54, 38.1, 8.8],
  "fennec-1": [24.7, 15, 74.5, 93, 58, 58.2, 19.3],
  "fennec-1-boude": [5, 17.3, 112, 90.7, 48.2, 52.6, 24.1],
  "fennec-1-joie": [13.6, 16, 92.8, 104, 60, 62.4, 24.1],
  "fennec-1-surprise": [13, 16, 97.3, 104, 58.3, 63.5, 23.1],
  "fennec-1-triste": [12.1, 48, 104, 72, 55.9, 80.7, 23],
  "fennec-2": [23.5, 8, 78, 100, 57.5, 36.5, 16.1],
  "fennec-3": [29.4, 6, 80, 102, 50.5, 28.6, 13.9],
  "koala-1": [3, 16.6, 112, 91.4, 63, 54.6, 23.2],
  "koala-1-boude": [7.1, 28.4, 104, 91.6, 60.9, 69.3, 26],
  "koala-1-joie": [10.8, 37.3, 104, 82.7, 57.2, 76.4, 25.9],
  "koala-1-surprise": [13, 23.2, 104, 96.8, 53.8, 69.6, 25.9],
  "koala-1-triste": [3, 34.9, 104, 85.1, 69.2, 83.3, 26.8],
  "koala-2": [25.2, 8, 76.4, 100, 56.6, 38.4, 19.6],
  "koala-3": [9.7, 6, 95.6, 102, 62.5, 60.6, 15.2],
  "lapin-1": [31.1, 15, 59.8, 93, 59, 56.6, 17.4],
  "lapin-1-joie": [25.6, 15, 65.3, 93, 61.8, 58.2, 17.4],
  "lapin-1-triste": [18.9, 15, 93.4, 93, 54.4, 47.2, 18.7],
  "lapin-2": [30.7, 8, 65.8, 100, 56.4, 52.8, 16.2],
  "lapin-3": [25.7, 2, 91.3, 102, 46.9, 35.4, 12.8],
  "lion-1": [17.8, 15, 81, 93, 61.7, 51.5, 24.9],
  "lion-1-boude": [14.9, 16, 95.1, 104, 57.6, 60.5, 32.7],
  "lion-1-joie": [8, 17.5, 104, 102.5, 60, 58.4, 32.6],
  "lion-1-triste": [17.5, 16, 92, 104, 56.5, 66.2, 34.1],
  "lion-2": [23.6, 8, 79.8, 100, 56.5, 36.6, 22.1],
  "lion-3": [29, 6, 75, 102, 53.5, 32.3, 18.2],
  "loutre-1": [25, 15, 69.3, 93, 60.3, 51, 20.9],
  "loutre-1-joie": [24, 15, 68.3, 93, 61.9, 56.9, 19.8],
  "loutre-1-triste": [17.7, 15, 78.4, 93, 63.1, 49.4, 20.9],
  "loutre-2": [19.7, 8, 77.1, 100, 61.7, 38.5, 17],
  "loutre-3": [5, 6, 93.5, 102, 68.3, 23.9, 10.7],
  "luciole-1": [20.6, 15, 78, 93, 60.4, 48.2, 20.6],
  "luciole-1-joie": [29.7, 15, 61.2, 93, 59.7, 46.5, 20.6],
  "luciole-1-surprise": [34.3, 15, 59.9, 93, 55.8, 53.2, 19.3],
  "luciole-1-triste": [25, 15, 70.1, 93, 59.9, 44.9, 21.6],
  "luciole-2": [20.9, 8, 77.8, 100, 60.2, 39.4, 18.5],
  "luciole-3": [35.4, 6, 58.2, 102, 55.5, 29.7, 11.6],
  "ours-1": [27.8, 15, 69.4, 93, 57.5, 43.8, 23.8],
  "ours-1-joie": [22.1, 16, 79.3, 104, 58.2, 56.6, 32],
  "ours-1-triste": [10.8, 16, 91, 104, 63.6, 56.6, 29.2],
  "ours-2": [33.4, 8, 53.4, 100, 59.9, 33.6, 17.4],
  "ours-3": [21.3, 6, 77.6, 102, 59.9, 30.3, 18.9],
  "panda-1": [17.6, 15, 85, 93, 59.9, 46.5, 24.8],
  "panda-1-boude": [18.8, 15, 81.6, 93, 60.4, 39.8, 24],
  "panda-1-joie": [27.2, 15, 68, 93, 58.8, 43.2, 24.9],
  "panda-1-surprise": [8.5, 15, 98.7, 93, 62.1, 55.5, 24],
  "panda-1-triste": [9.5, 15, 93.7, 93, 63.7, 46.8, 22.7],
  "panda-2": [26.8, 8, 67.1, 100, 59.7, 32.3, 19.6],
  "panda-3": [18.8, 6, 83, 102, 59.7, 24.2, 15.3],
  "paon-1": [22.1, 15, 88.7, 93, 53.6, 46.5, 20.6],
  "paon-1-boude": [27.3, 15, 75.5, 93, 54.9, 49.9, 20],
  "paon-1-joie": [21.5, 15, 92, 93, 52.5, 46.6, 20.6],
  "paon-1-surprise": [15.6, 15, 81.4, 93, 63.7, 46.6, 20.6],
  "paon-1-triste": [31.9, 15, 72.3, 93, 51.9, 49.9, 20.5],
  "paon-2": [15.1, 8, 71.1, 100, 69.3, 29.4, 11.4],
  "paon-3": [17.5, 6, 95.8, 102, 54.6, 41.7, 8.8],
  "renard-1": [25.2, 15, 65.4, 93, 62.1, 61.6, 23.9],
  "renard-1-boude": [16.3, 16, 100.7, 104, 52.9, 62.2, 35.3],
  "renard-1-dodo": [16.9, 15, 89.8, 93, 58.2, 56.3, 22.8],
  "renard-1-joie": [16.2, 16, 96.1, 104, 55.7, 68.6, 32.8],
  "renard-1-malin": [13, 17, 104, 103, 54.4, 70, 34.9],
  "renard-1-surprise": [10.4, 16, 99.2, 104, 60, 64.6, 35.5],
  "renard-1-triste": [14.8, 16, 90.4, 104, 60, 68.7, 33.8],
  "renard-2": [28.8, 8, 66.7, 100, 57.8, 42.6, 19.2],
  "renard-3": [5, 5.2, 112, 98.8, 32.4, 29, 13.4],
  "singe-1": [15.7, 15, 84.2, 93, 62.2, 41.6, 21.6],
  "singe-1-boude": [16.9, 16, 94.4, 104, 55.9, 56.9, 27.9],
  "singe-1-joie": [9.9, 25.6, 104, 94.4, 58.1, 55.2, 27.9],
  "singe-1-surprise": [11.3, 16, 98.2, 104, 59.6, 58.6, 27.9],
  "singe-1-triste": [15.4, 16, 100.2, 104, 54.5, 56.8, 27.8],
  "singe-2": [19.9, 8, 83.3, 100, 58.5, 27.7, 11.5],
  "singe-3": [28, 6, 68.4, 102, 57.8, 31.5, 8],
  "tigre-1": [7.1, 15, 97.5, 93, 64.1, 62.8, 18.3],
  "tigre-1-boude": [12.6, 15, 98.7, 93, 58, 57.9, 19.2],
  "tigre-1-joie": [22.2, 15, 90.5, 93, 52.6, 57.8, 17.4],
  "tigre-1-surprise": [19.7, 15, 97.3, 93, 43.8, 55.9, 18.2],
  "tigre-1-triste": [9.8, 15, 98.1, 93, 61.1, 58.9, 19.6],
  "tigre-2": [3.7, 8.4, 112, 99.6, 60.3, 51.2, 21],
  "tigre-3": [3.2, 6, 96.8, 102, 68.5, 36.6, 14.8],
  "tortue-1": [3, 15, 103, 93, 73.5, 43.8, 20.6],
  "tortue-1-joie": [23.7, 15, 71.7, 93, 60.4, 41.3, 20.2],
  "tortue-1-triste": [16.1, 15, 78.3, 93, 64.7, 42.4, 20.5],
  "tortue-2": [37, 8, 63.1, 100, 51.5, 30.5, 15.8],
  "tortue-3": [19, 6, 98, 102, 32.5, 46.8, 12.2],
  "tortueninja-1": [11.6, 15, 90.7, 93, 63.1, 46.5, 24.9],
  "tortueninja-1-boude": [3, 32, 112, 76, 68.9, 76, 18],
  "tortueninja-1-joie": [6, 16, 102.9, 104, 62.5, 51.4, 31.5],
  "tortueninja-1-surprise": [10.2, 25.9, 104, 94.1, 57.8, 61.1, 27.8],
  "tortueninja-1-triste": [5, 17.6, 112, 90.4, 53.1, 75.5, 22.1],
  "tortueninja-2": [19.7, 8, 75.6, 100, 62.5, 29.5, 17.2],
  "tortueninja-3": [19.3, 6, 76.9, 102, 62.3, 22.4, 11.6]
};
const illusKO = new Set(); // images qui n'ont pas pu être chargées pendant la session
let illusId = 0;
const illusVect = creatureSVG;
const illusURL = n => "veilleurs/" + n + ".webp";
function illusName(pet, opt) {
  if (pet.shiny === "shiny" || opt.vect) return null; // opt.vect : force le dessin vectoriel
  const base = pet.species + "-" + stageOf(pet), mood = opt.sil ? null : { joy: "-joie", sad: "-triste" }[opt.mood];
  return [!opt.sil && opt.fine && base + "-" + opt.fine, mood && base + mood, base].find(n => n && n in ILLUS && !illusKO.has(n)) || null;
}
// image introuvable : le dessin vectoriel prend sa place, tête au même endroit (les avatars restent bien cadrés)
function illusFail(img) {
  const g = img.closest("g.illus"), n = g && g.dataset.n; if (!n) return;
  illusKO.add(n);
  const [species, stage, m] = n.split("-"), [, , , , hx, hy, hr] = ILLUS[n];
  const v = illusVect({ species, stage, shiny: "normal" }, { sil: g.dataset.sil === "1", mood: m === "joie" ? "joy" : m === "triste" ? "sad" : g.dataset.mood || null, noFX: true });
  const k = g.dataset.head === "1" ? hr / v.hr : 0;
  const acc = g.nextElementSibling; // souvenir porté : il suit la tête du dessin de secours
  if (!k && acc) acc.setAttribute("transform", `translate(60 ${v.hy}) scale(${(v.hr / hr).toFixed(3)}) translate(-60 ${-hy})`);
  g.innerHTML = k ? `<g transform="translate(${hx} ${hy}) scale(${k.toFixed(3)}) translate(-60 ${-v.hy})">${v.svg}</g>` : v.svg;
}
// dès qu'un Veilleur est montré en entier, ses autres images (humeurs, stades) se chargent d'avance : pas de vignette vide au moment de la réaction
const illusVus = new Map();
function illusAvance(species) {
  if (illusVus.has(species)) return;
  illusVus.set(species, Object.keys(ILLUS).filter(n => n.startsWith(species + "-") && /-(\d|joie|triste)$/.test(n)).map(n => { const i = new Image(); i.src = illusURL(n); return i; }));
}
creatureSVG = function (pet, opt = {}) {
  const n = illusName(pet, opt); if (!n) return illusVect(pet, opt);
  if (!opt.head && !opt.sil) illusAvance(pet.species);
  const [x, y, w, h, hx, hy, hr] = ILLUS[n], st = stageOf(pet) - 1, bust = y + h > 110, id = "il" + (++illusId);
  const aura = st > 0 && !opt.sil && !opt.noFX ? evoFX(pet.species, st, PAL[pet.species], RIG[st]).aura : "";
  const filter = opt.sil ? `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 .12 0 0 0 0 .1 0 0 0 0 .17 0 0 0 1 0"/></filter>` : "";
  const svg = aura + (bust ? "" : `<ellipse cx="60" cy="107.5" rx="${Math.min(46, w * .42).toFixed(1)}" ry="4.2" fill="#000" opacity=".16"/>`)
    + `<g class="illus" data-n="${n}" data-sil="${opt.sil ? 1 : 0}" data-head="${opt.head ? 1 : 0}" data-mood="${opt.mood || ""}">${filter}<image href="${illusURL(n)}" x="${x}" y="${y}" width="${w}" height="${h}"${opt.sil ? ` filter="url(#${id})"` : ""} onerror="illusFail(this)"/></g>`;
  return { svg, hr, hy, hx, st };
};
// image à dessiner dans un canvas (carte à partager) : un SVG converti en image n'a pas le droit de charger des fichiers, l'illustration y est donc recopiée ;
// si elle est introuvable, le dessin vectoriel la remplace
async function petSVGCopie(pet, opt = {}) {
  let svg = petSVG(pet, opt);
  const m = /href="(veilleurs\/[^"]+)"/.exec(svg); if (!m) return svg;
  try {
    const res = await fetch(m[1]); if (!res.ok) throw new Error("absente");
    const blob = await res.blob(), data = await new Promise((ok, ko) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = ko; fr.readAsDataURL(blob); });
    return svg.replace(m[1], data).replace(/ onerror="[^"]*"/, "");
  } catch (e) { return petSVG(pet, { ...opt, vect: true }); }
}
