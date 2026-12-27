# Outils des Veilleurs illustrés
Ils travaillent dans un dossier à part (jamais dans le dépôt) qui contient `src/<numéro>.jpg`, les planches approuvées fournies par Chems (non versionnées).
1. `1-decoupe.py [images]` : une créature par fichier dans `coupe/`, fond transparent. Dépendances : `scipy`, `rembg[cpu]`.
2. `2-sol-tortue.py` : retire l'ombre au sol de la tortue. Ne pas l'appliquer à `tortue-1-joie` (elle rogne le ventre) : relancer `1-decoupe.py tortue-1-joie` après.
3. `3-export.py` : WebP dans `public/veilleurs/`, `list.json`, et la table à copier dans `ILLUS` (`src/pP6_illustres.js`). Les centres et rayons de tête sont relevés à l'œil : sur les planches de `tetes.py`, reportés dans `tetes_px.py` pour les douze espèces du second lot.
4. `node qa.js <espèce>` : captures de tous les contextes et compte des expressions manquantes.
5. `python3 28-chroma.py [sortie] [espèces]`, depuis la racine du dépôt : couleurs chromatiques des 504 dessins (`numpy`, `pillow`), 4 min. Palettes validées le 27 déc. 2026 ; résultat dans `public/chroma/` (donner ce dossier comme sortie).
