# Prototype COS · Contrôle des signatures

Prototype cliquable de la refonte COS / eCollecting (Droits politiques, État de Genève), construit avec la
librairie SIDP. **Toutes les données sont fictives.** État au 23.12.2026.

Lien officiel (tenu par Yann) : https://claude.ai/artifact/T25bZijHmcEcEGUNfhdK7Z

## Versions

| Page | Version | État |
|---|---|---|
| `index.html` | 3 (build 3.38) | **Version affichée par défaut, partagée largement : ne pas modifier.** |
| `v4.html` | 4 · tableau de bord commun, nouveau lot, réassignation | Figée (build 4.9) |
| `v5.html` | 5 · types d'opération dans le menu, puces de statut, reprise de saisie | En préparation (build 5.3) |
| `v1.html`, `v2.html` | premières explorations | Archives |

Chaque version a ses propres fichiers (`js/cos-v5.js`, `css/cos-v5.css`, `js/boutons-v5.js`…). La liste des
versions du bandeau est dans `js/versions.js`. `js/index.js` et `css/sidp-*.css` = librairie SIDP : ne pas modifier.

## Travailler dessus avec Claude

Personne n'a besoin d'utiliser Git soi-même : c'est Claude qui récupère, enregistre et propose les changements.

**Une seule fois :** un compte GitHub invité comme collaborateur sur ce dépôt ; GitHub connecté dans Claude ;
le skill **prototype-html-sidp** ajouté à son compte (fichier fourni par Yann).

**Pour proposer un changement**, écrire par exemple :

> Récupère le dépôt ge-yannroy/COS-SIDP-prototype. Dans la v5, ajoute une colonne « Date de l'élection » à la liste
> des candidats, en suivant le skill prototype-html-sidp. Vérifie avec les tests, publie-moi un aperçu, puis propose
> le changement à Yann.

Claude crée alors une branche à votre nom, fait la modification, la vérifie, publie un aperçu sur un lien à vous et
ouvre une demande de fusion (pull request). Yann relit, fusionne dans `main` et republie le lien officiel.

**Règles de travail**
- ne jamais pousser directement sur `main` : toujours une branche et une demande de fusion ;
- travailler **uniquement dans la version en préparation** (v5), ou demander une v6 pour une piste nouvelle ;
- **monter le numéro de build** à chaque publication (`?v=5.4` sur toutes les ressources de `v5.html`) ;
- pour une question de conception, demander « sans coder » : Claude propose des options sans toucher aux fichiers.

## Vérifier

Les tests de navigation sont dans `tests/`. Ils supposent un serveur local lancé dans ce dossier :

```bash
python3 -m http.server 8765        # dans le dossier du prototype
node tests/navigation-v5.mjs       # dans un autre terminal (Playwright requis)
```

Claude sait les lancer : il suffit de lui demander de « vérifier la v5 avec les tests ».
