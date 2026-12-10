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
| **Terracotta foncé `#8A3F20` sur les blocs « surface »** | Sur le fond `#E3DBCF` (bloc atelier, notes [à fournir]), `#A24D29` tombe à 4,2:1. Ces blocs redéfinissent la variable des petits textes. |

### Gabarit et navigation

| Choix | Raison |
|---|---|
| **Menu mobile et panier en `<dialog>` natif** | Le navigateur gère le focus, la touche Échap et rend le reste de la page inerte, sans bibliothèque. |
| **Une page « bientôt » paramétrée** (`bientot/?page=…`) | Tous les liens hors du prototype (Sur-mesure, Projets, Contact, Pros, pages légales) y mènent. Aucun lien mort pendant la démonstration. |
| **Panier de démonstration en `localStorage`** | Il montre le parcours d'achat sans paiement ni serveur. En phase 2, le mini-panier de WooCommerce prend le relais. |
| **Lettre d'information sans envoi** | Le prototype ne collecte aucune adresse et le dit à l'envoi. L'outil d'envoi se choisira en phase 2. |
| **Insécables dans les durées et les unités** (« 2 à 8 semaines ») | Une durée ne se coupe pas en fin de ligne, surtout sur mobile. |

### 3D

| Choix | Raison |
|---|---|
| **Lampes procédurales plutôt que des fichiers GLB** | Les fichiers 3D de l'espace pro ne sont pas encore déposés (`assets-source/3d/` est vide). Le brief prévoit ce repli. Les silhouettes sont relevées sur les packshots, et le nombre de lamelles est estimé sur les rendus. |
| **Lamelles de largeur constante, vrillées le long de la surface** | C'est ainsi qu'une bande de placage se pose sur une forme de révolution : elle s'incline là où la forme se resserre, ce qui crée les jours entre les lamelles. |
| **Bois à l'extérieur, peinture à l'intérieur** (shader, `gl_FrontFacing`) | Une seule géométrie par lamelle, deux faces différentes : c'est la signature des lampes (intérieur or, orange, noir…). |
| **Texture bois générée** | En attendant les photos de placage **[à fournir]**. Elle se remplacera par une photo sans changer le code. |
| **Une lumière ponctuelle qui porte les ombres** (PCF, carte 512 px, rayon 9) | Des ombres douces et lisibles sur le mur, pour un coût modeste. Elles ne se recalculent que si la lampe tourne. |
| **Mur émissif, hors tone mapping** | Lampe éteinte, le mur a exactement la couleur de la page : le canvas n'a pas de bord visible. |
| **Rendu à la demande** | Aucune image n'est calculée quand rien ne bouge : pas de consommation à l'arrêt. |
| **Construction par étapes, shaders compilés en parallèle** (`compileAsync`), démarrage après le chargement | Le texte s'affiche d'abord, la 3D ensuite, sans bloquer la page. Sur l'accueil, le blocage du fil principal est passé de 3 080 ms à 0 ms et le score Lighthouse mobile de 61 à 99-100. |
| **three.js chargé à la demande** | Seuls l'accueil et les fiches le chargent (140 ko compressés). Sur une fiche, la 3D attend que la galerie approche de l'écran. |
| **Image fixe à la place de la 3D** | Si WebGL 2 manque, si « réduire les animations » est activé, sur un appareil modeste (moins de 4 Go de mémoire ou de 4 cœurs, économiseur de données) ou si le contexte 3D est perdu. `?3d=0` et `?3d=1` forcent l'un ou l'autre en démonstration. |
| **Canvas `role="img"` avec une description** | Le lecteur d'écran annonce la configuration affichée et si la lampe est allumée. |
| **Pavillon absent de la 3D** | Le haut du câble sort du cadre. Le choix du pavillon reste visible dans le prix et dans le récapitulatif du panier. |

### Accueil

| Choix | Raison |
|---|---|
| **GSAP ScrollTrigger en scrub, scène collante** (`position: sticky`) | Le défilement reste natif (barre, clavier, trackpad) : rien n'est détourné, rien n'est épinglé en JavaScript. |
| **Séquence** : la lampe s'allume, le mur s'assombrit, la caméra tourne un peu, puis la lampe se décale pour laisser place à la signature | La lumière d'abord, le message ensuite. L'en-tête passe en clair quand le mur devient sombre. |
| **Sans 3D, la photo de la volupte allumée** | La même promesse en une image, avec les mêmes textes. |

### Fiche produit et configurateur

| Choix | Raison |
|---|---|
| **Le formulaire WooCommerce reste la source de vérité** | Le configurateur coche des boutons radio qui pilotent les `select` du formulaire. En phase 2, il écoute `found_variation` (jQuery) ; dans le prototype, une émulation produit les mêmes événements. |
| **Boutons radio natifs dans des `fieldset`** | Flèches du clavier, lecteurs d'écran et focus visibles sans code. Les options indisponibles sont désactivées et barrées. |
| **Prix dans une zone `aria-live="polite"`** | Le nouveau prix est annoncé à chaque changement. |
| **Galerie : vue 3D, rendu de la configuration, photo allumée** | La vue 3D suit chaque choix ; le rendu et la photo restent disponibles sans 3D. |

### Vérifications (10 décembre 2026)

- Ordinateur et mobile à 375 px : aucun débordement horizontal ; menu, panier, configurateur et vue 3D testés.
- Clavier : flèches dans le configurateur, focus visible, focus placé sur « Fermer » à l'ouverture du menu.
- Contrastes : tous les textes visibles contrôlés par script sur chaque page, seuil AA atteint partout.
- Lighthouse 12, mobile, build local :

| Page | Performance | Accessibilité | Bonnes pratiques | SEO |
|---|---|---|---|---|
| Accueil, avec 3D | 99-100 | 100 | 100 | 66 |
| Accueil, sans 3D (`?3d=0`) | 100 | 100 | 100 | 66 |
| Fiche volupte | 99 | 100 | 100 | 66 |
| Fiche bulm | 100 | 100 | 100 | 66 |
| L'atelier | 99 | 100 | 100 | 66 |
| Bientôt | 100 | 100 | 100 | 63 |

Le score SEO ne perd des points que sur le `noindex`, voulu pour le prototype.

## Registre des faits à confirmer

Ces points restent marqués **[à confirmer]** dans le prototype.

| Sujet | Ce que disent les sources |
|---|---|
| **Épaisseur du placage** | 0,5 mm (brief, page néomarqueterie : « un demi-millimètre »), 5/10 mm (page finitions), 7/10 mm (pages infos techniques et bois-composants). Le prototype affiche 0,5 mm, avec le marqueur. |
| **Pavillon en chêne tourné main** | +180 € dans l'option Shopify, +195 € dans le texte. Le prototype applique 180 €. |
| **volupte S « de chevet » déportée (350 €) et avec prise (385 €)** | Variantes présentes dans products.json, non reprises pour garder une liste de fonctions lisible. |
| **Nombre de lamelles** | Estimé sur les rendus : 16 (S), 24 (M), 36 (XL). Il ne sert qu'à la 3D. |
| **Couleurs intérieures rose et bleu** | Confirmées par la page finitions, mais aucun visuel. Leurs teintes 3D sont des estimations. |
| **Noms de couleurs** | « or zénith », « orange crépuscule », « noir lunaire », « bleu la tête dans les nuages » : à valider. Le prototype affiche or, orange, noir, rose, bleu. |
| **Dimensions** | Valeurs « env. » des pages collections. Les rendus de volupte M et XL paraissent plus hauts que les cotes officielles : le prototype suit les cotes officielles. |
| **Adresse de l'atelier** | Mentions légales : FVAC SARL, Port-Sainte-Foy-et-Ponchapt. Page retours : 9 rue de Condé, Bordeaux. |
| **Rendus 3D comme visuels de variations** | 16 visuels sur 20 sont des rendus, pas des photos. Le brief demande des photos réelles uniquement : à valider. |
| **Pinterest** | Aucune URL trouvée sur le site actuel. |
| **Journées européennes des métiers d'art 2027** | Dates du brief (30 mars au 4 avril 2027), participation de l'atelier à confirmer. |
| **Textes de Corinne** (page L'atelier) | À fournir. Le prototype reprend et raccourcit les textes du site actuel. |
