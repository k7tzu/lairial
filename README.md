# lairial par Corinne Puyo : prototype de la refonte

Prototype statique de la phase 1 : l'accueil (scène 3D au scroll), la fiche produit volupte (configurateur 3D) et la page L'atelier. Le brief complet est dans [docs/brief.md](docs/brief.md), les choix techniques dans [docs/choix-techniques.md](docs/choix-techniques.md).

## Lancer le projet

Node 22 ou plus récent.

```bash
npm install
npm run dev       # serveur de développement
npm run build     # site statique dans dist/
npm run preview   # sert dist/ en local
npm run images    # régénère les WebP depuis assets-source/ (nécessite cwebp)
```

Le site construit utilise des chemins relatifs : `dist/` se dépose tel quel sur GitHub Pages, Netlify ou tout hébergement statique.

## Organisation

```
index.html, creations/, atelier/, bientot/   pages du prototype
src/partials/          en-tête, pied de page, panier (inclus au build)
src/css/               variables de la charte, base, composants, pages
src/js/main.js         point d'entrée commun
src/js/modules/        modules réutilisables en phase 2 (3D, configurateur, panier…)
scripts/catalog.js     prix, tailles et variations (format WooCommerce)
scripts/templates.js   gabarit de fiche produit
assets-source/         images d'origine (packshots, photos du site actuel)
docs/                  brief et choix techniques
```

## Options de démonstration

- `?3d=0` force l'image fixe à la place de la 3D, `?3d=1` force la 3D.
- Le panier est une démonstration : il est gardé dans le navigateur et ne déclenche aucun paiement.
