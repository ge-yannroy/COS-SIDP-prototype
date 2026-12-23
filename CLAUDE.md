# Consignes pour Claude — prototype COS (SIDP)

- Lire `README.md` (versions, règles de travail). Si le skill `prototype-html-sidp` est disponible, le charger : il
  porte les conventions de conception et les pièges de la librairie SIDP.
- `index.html` = version 3 (build 3.38), partagée largement : **ne jamais la modifier**, ni ses fichiers
  (`js/cos.js`, `css/cos.css`, `js/boutons.js`, `js/disposition.js`, `js/totaux.js`). `v4.html` et ses fichiers `-v4` sont figés.
- Travailler dans la version en préparation (`v5.html` et ses fichiers `-v5`), sauf demande explicite d'une nouvelle
  version (nouveaux fichiers `-v6`, ajoutée à `js/versions.js`, l'ancienne restant par défaut).
- Ne pas modifier la librairie SIDP : `js/index.js`, `css/sidp-base.css`, `css/sidp-theme.css`, `css/shoelace-light.css`.
- À chaque changement publié : monter le numéro de build (`?v=` de toutes les ressources de la page concernée).
- Vérifier avec les tests de `tests/` (serveur local `python3 -m http.server 8765` à la racine) avant de proposer.
- Git : jamais de commit direct sur `main` ; une branche par personne et par sujet, puis une pull request vers `main`.
- Données fictives uniquement. Quand on demande un avis « sans coder », ne modifier aucun fichier.
