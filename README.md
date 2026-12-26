# La campagne

Jeu de simulation sur la gestion de classe. Douze équipes mènent chacune leur année scolaire, en CM1 ou en 5e. Le formateur suit les parties en direct et compare les climats de classe à la fin.

- `index.html` : tout le jeu, dans un seul fichier.
- `Code.gs` : le suivi en direct, à installer dans Google Apps Script.

## 1. Mettre le jeu en ligne

Dans ce dépôt : **Settings > Pages > Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**. L'adresse apparaît au bout d'une ou deux minutes.

## 2. Brancher le suivi

1. Ouvrir https://script.google.com, puis **Nouveau projet**.
2. Remplacer le contenu par celui de `Code.gs`, puis enregistrer.
3. **Déployer > Nouveau déploiement > Application web**. Exécuter en tant que : **Moi**. Accès : **Tout le monde**.
4. Copier l'adresse qui finit par `/exec`.
5. Dans `index.html`, tout en haut du premier script, la coller entre les guillemets de `SUIVI_URL = ""`.

Sans cette adresse, le jeu fonctionne, mais le formateur saisit les scores à la main.

## 3. Jouer

- Formateur : ouvrir l'adresse, puis **Je suis le formateur**. Projeter le code à scanner.
- Équipes : scanner, choisir son numéro, puis CM1 ou 5e.

## Données

Code de partie, numéro d'équipe, lettres choisies et score. Aucun nom, aucun compte. Les parties s'effacent après deux jours, au lancement d'une nouvelle.
