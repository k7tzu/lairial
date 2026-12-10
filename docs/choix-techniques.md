# Choix techniques

Ce fichier sert à la partie « approche technique » du dossier. Chaque choix est suivi de sa raison. Il est tenu à jour à chaque étape.

## Phase 1 : prototype statique

### Socle

| Choix | Raison |
|---|---|
| **Vite 8 en multipage, JavaScript natif, sans framework** | Le thème WordPress de la phase 2 chargera les mêmes modules ES tels quels. Pas de framework à embarquer, donc des pages légères. Le build produit des fichiers statiques, déployables sur un hébergement gratuit. |
| **Un plugin Vite de gabarits maison** (`vite.config.js`) | Inclusions `<!-- @include … -->`, chemin relatif `{{base}}`, `aria-current` automatique et prix `{{from:…}}`. Aucune dépendance de templating. Les inclusions correspondent aux futurs `template-parts` PHP (`header.php`, `footer.php`). |
| **Chemins relatifs** (`base: './'`) | Le prototype fonctionne à la racine d'un domaine comme dans un sous-dossier (adresse de projet GitHub Pages), sans reconfiguration. |
| **Données catalogue au build** (`scripts/catalog.js`) | Les prix et dimensions relevés sur lairial.eu génèrent le formulaire de variation de la fiche produit. En phase 2, WooCommerce devient la seule source et ce fichier sert à créer les produits. |
| **Formulaire de variation au balisage WooCommerce** (`scripts/templates.js`) | Le prototype produit le même HTML que `woocommerce/single-product/add-to-cart/variable.php` : `form.variations_form`, `data-product_variations`, `select[name="attribute_pa_…"]`, `input.variation_id`. Le configurateur s'y branche. En phase 2, il se branchera sur le formulaire réel sans réécriture. |
| **League Spartan auto-hébergée** (`@fontsource-variable/league-spartan`) | Aucun appel à Google Fonts (RGPD). La police variable tient en un seul fichier pour toutes les graisses. |
| **Images en WebP, deux largeurs** (`scripts/images.sh`, cwebp) | Poids réduit, `srcset` pour servir la bonne taille, chargement différé hors du premier écran. Les titres incrustés dans les photos de projets du site actuel sont recadrés. |
| **`noindex`, `robots.txt` et mention « prototype »** | Le prototype ne doit pas concurrencer lairial.eu dans les moteurs de recherche. |

### Charte (provisoire, en attente du designer)

| Choix | Raison |
|---|---|
| **Fond `#ECE6DC`** au lieu de `#F5ECE3` | C'est exactement le fond des 20 packshots : les lampes flottent sur la page, sans cadre visible. |
| **Accent en deux tons** : `#C4653A` pour les grands éléments, `#A24D29` pour les liens et petits textes | `#C4653A` n'atteint que 3,2:1 sur le fond, sous le seuil AA de 4,5:1 pour le texte courant. `#A24D29` atteint 4,7:1. |
| **Variables CSS** (`src/css/tokens.css`) | La charte définitive remplacera quelques valeurs, sans toucher aux composants. |

## Registre des faits à confirmer

Ces points restent marqués **[à confirmer]** dans le prototype.

| Sujet | Ce que disent les sources |
|---|---|
| **Épaisseur du placage** | 0,5 mm (brief, page néomarqueterie : « un demi-millimètre »), 5/10 mm (page finitions), 7/10 mm (pages infos techniques et bois-composants). Le prototype affiche 0,5 mm, avec le marqueur. |
| **Pavillon en chêne tourné main** | +180 € dans l'option Shopify, +195 € dans le texte. Le prototype applique 180 €. |
| **volupte S « de chevet » déportée (350 €) et avec prise (385 €)** | Variantes présentes dans products.json, non reprises pour garder une liste de fonctions lisible. |
| **Couleurs intérieures rose et bleu** | Confirmées par la page finitions, mais aucun visuel. Leurs teintes 3D sont des estimations. |
| **Noms de couleurs** | « or zénith », « orange crépuscule », « noir lunaire », « bleu la tête dans les nuages » : à valider. Le prototype affiche or, orange, noir, rose, bleu. |
| **Dimensions** | Valeurs « env. » des pages collections. Les rendus de volupte M et XL paraissent plus hauts que les cotes officielles : le prototype suit les cotes officielles. |
| **Adresse de l'atelier** | Mentions légales : FVAC SARL, Port-Sainte-Foy-et-Ponchapt. Page retours : 9 rue de Condé, Bordeaux. |
| **Rendus 3D comme visuels de variations** | 16 visuels sur 20 sont des rendus, pas des photos. Le brief demande des photos réelles uniquement : à valider. |
| **Pinterest** | Aucune URL trouvée sur le site actuel. |
| **Journées européennes des métiers d'art 2027** | Dates du brief (30 mars au 4 avril 2027), participation de l'atelier à confirmer. |
| **Textes de Corinne** (page L'atelier) | À fournir. Le prototype reprend et raccourcit les textes du site actuel. |
