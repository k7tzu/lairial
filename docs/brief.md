# lairial : refonte du site lairial.eu

> Contexte pour Claude Code, rédigé le 10 décembre 2026 à partir du brief client, de l'audit du site actuel (8 décembre 2026) et des recommandations de l'équipe (design, marketing, dev web, communication).
> Tout ce qui est marqué **[à confirmer]** doit être validé avec Corinne Puyo ou l'équipe avant la mise en ligne. N'invente jamais de prix, de chiffre, de citation ou de témoignage.

## 1. Ta mission

Construire le nouveau site de lairial : vitrine et boutique **très premium, très épurées, sans trop-plein d'information, avec une direction artistique cohérente**. L'esprit est celui des sites primés sur Awwwards, avec **un peu de 3D** au service de la lumière des lampes.

Contraintes de la cliente : un CMS **gratuit** et **facile à gérer** par elle-même, et un **petit budget** photo.

Tu travailles en deux phases (§13). Avant chaque phase, propose-moi un plan et attends mon accord avant de coder.

## 2. La marque (brief client)

- **lairial** : atelier d'art français fondé en 2013 par **Corinne Puyo**.
- Savoir-faire exclusif : la **néomarqueterie**, une approche singulière de l'ornement décoratif. Des lamelles de bois de placage cintrées laissent passer la lumière et projettent des ombres.
- Signature : **« l'art de sublimer la lumière et les matières »**.
- Positionnement : création artisanale, décoration haut de gamme, luminaires singuliers.
- Cibles : architectes et décorateurs (historiquement), particuliers (e-shop depuis 2024).
- Valeurs : qualité, créativité, durabilité, attention aux détails.
- Promesse : illuminer les espaces avec des créations uniques et chaleureuses.
- Label **Artisan d'art**. Placage de 0,5 mm issu de forêts européennes gérées durablement, peintures et vernis sans solvant, composants biosourcés.
- Références clients, déjà affichées sur le site actuel : Valrhona, Camus, Galeries Lafayette, Holiday Inn Express, Domaine Mas Caron, Center Parcs, SNCF Gares & Connexions, Vorwerk.
- Réseaux : Instagram @lairial.neomarqueterie. Le site actuel renvoie aussi vers Facebook, Pinterest et LinkedIn **[URL à récupérer]**.
- Constats du brief :
  - le site Shopify actuel ne génère **aucune commande** ;
  - il ressemble plus à un site de revendeur qu'à un site d'artisan, sans la proximité ni le côté créateur ;
  - le sur-mesure ressort peu ;
  - les photos sont de mauvaise qualité, faute de budget.
  À garder : l'image chaleureuse et haut de gamme.
- Questions du brief sur la marque : faut-il garder « lairial » ou passer à un nom de créatrice ? L'équipe recommande **« lairial par Corinne Puyo »** et un seul site.

## 3. Le site actuel (audit du 8 décembre 2026)

Site actuel : https://lairial.eu (Shopify, thème Broadcast, police Poppins partout, newsletter Omnisend).

À corriger :
- Menu de 7 rubriques et 18 sous-rubriques, avec des doublons. L'accueil enchaîne une douzaine de blocs, environ 6 700 px de haut sur ordinateur.
- Les sollicitations s'empilent : pop-up newsletter dès l'arrivée, bandeau défilant « livraison offerte », bulle de chat.
- Le catalogue compte une trentaine de fiches pour **2 modèles** (volupte et bulm), car chaque combinaison taille/bois/couleur est un produit à part. On y trouve aussi :
  - des noms à rallonge (« lampe à poser volupte© S, pour les kids, ou pas ! chêne intérieur rose ») ;
  - une « lampe sur mesure » affichée « Gratuit » ;
  - des prix au format « €1.730,00 » ;
  - un pavillon en chêne à « +195 € » dans le texte mais à « +€180,00 » dans l'option.
- Le sur-mesure demande 2 achats séparés : un « module d'éclairage » puis un « module de câblage » (système plug&light). Il n'y a aucun formulaire de projet, et le rendez-vous passe par un lien bit.ly.
- La fiche produit est surchargée : 8 accordéons, un encart sur-mesure, des logos, des infographies et 12 rubriques en bas de page.
- La DA mélange tout :
  - trois jaunes et ocres différents (#EBCD78, #C89137, #AB8C52) ;
  - des titres encadrés de filets et des boutons en capitales ;
  - des infographies chargées et des logos clients en couleurs ;
  - des mises en scène numériques (montages, 3D) aux couleurs criardes, au milieu de photos réelles.
- Côté technique :
  - le seul H1 de l'accueil est le titre de la pop-up ;
  - 29 images sur 171 n'ont pas de texte alternatif sur l'accueil ;
  - il reste des coquilles (« métroplolitaine », « adresse mel ») ;
  - sur mobile, des boutons sont coupés en plein mot ;
  - 19 langues sont déclarées, mais la version anglaise reste en majorité en français.

À garder :
- la néomarqueterie annoncée d'emblée ;
- la vraie photo de Corinne au travail ;
- les photos réelles de lampes allumées et leurs jeux d'ombres ;
- le label et les engagements ;
- une vingtaine de réalisations clients (/blogs/projets) ;
- l'espace pro, avec catalogue, cahier technique et fichiers 3D à télécharger.

## 4. Direction retenue par l'équipe

### Dev web
1. **Un seul site, plus épuré.** Tout sur lairial.eu, avec un espace pro à part. Menu en 5 entrées. Accueil en 5 blocs, sans pop-up ni bandeau défilant. Français et anglais seulement, bien traduits.
2. **Une 3D au service de la lumière.** En ouverture, une lampe en 3D s'allume au scroll et projette ses ombres, la signature de la néomarqueterie. Un configurateur 3D montre le bois, la couleur et la taille en direct. Une seule scène 3D par page et des animations dosées.
3. **Un catalogue et un sur-mesure clairs.** Une fiche par modèle, et des rubriques mobilier et objets. Des prix au format français, « à partir de » pour le sur-mesure. Un formulaire de projet et une prise de rendez-vous intégrés. Un espace pro avec remise, devis type, échantillons et fichiers 3D.
4. **Un CMS gratuit et un thème sur mesure.** WordPress + WooCommerce, avec un thème codé (Three.js, GSAP) dont Corinne gère les contenus. Des modèles 3D compressés et une image fixe en repli. Des redirections 301, des H1 et des textes alternatifs.

### Design (la gamme)
- Compléter les luminaires avec une applique et un lampadaire. Le même abat-jour passe de la suspension à l'applique. Lumière chaude et variateur de série.
- Petit mobilier : bout de canapé, tabouret, console, avec une structure simple et un plateau ou une façade en néomarqueterie.
- Objets simples à moins de 200 € : miroir cerclé, vide-poches, patère, petite étagère.
- Ajouter le noyer, des motifs graphiques, et garder l'intérieur coloré comme signature. Rester réparable (modules et câbles remplaçables).

### Marketing (l'offre)
- Offre pro pour les architectes, décorateurs, hôtels et restaurants : remise de 5 à 20 %, délais garantis, prêt de lampes et d'échantillons, sur-mesure vendu au projet avec un devis type.
- Petit mobilier en série limitée. Des objets pour un premier achat, à moins de 200 € (la lampe la moins chère coûte 330 €).
- Lancer sans risque : séries limitées numérotées, fabriquées à la commande, et dépôt-vente chez des antiquaires, concept stores et galeries.

### Communication
- Une seule voix : une seule signature, le nom « lairial par Corinne Puyo », un ton sobre sans emojis, et Corinne comme visage de la marque.
- Des photos vraies à petit budget :
  - Corinne à l'atelier ;
  - des packshots homogènes (même fond, même lumière, sur trépied) ;
  - la lampe allumée et ses ombres comme image signature ;
  - de vraies photos chez les clients, sans aucun montage.
- Les réseaux :
  - Instagram : reels du geste et de la lumière ;
  - Pinterest : chaque photo renvoie à la fiche produit ;
  - LinkedIn : les réalisations, pour les architectes et les hôtels ;
  - une newsletter tous les 2 mois, avec les nouveautés et les séries limitées.
- Se faire connaître :
  - une page presse avec les articles déjà parus ;
  - un dossier de presse ;
  - l'atelier ouvert aux Journées européennes des métiers d'art (du 30 mars au 4 avril 2027) ;
  - des témoignages de clients pros, avec leur accord.

## 5. Stack technique

- **WordPress + WooCommerce** : gratuits, seul l'hébergement est payant.
- **Thème classique sur mesure** : PHP et templates WooCommerce surchargés, assets compilés avec **Vite**. Pas de constructeur de pages.
- **Three.js** pour la 3D, **GSAP + ScrollTrigger** pour les animations. Le défilement reste natif : pas de scroll détourné qui gêne l'accessibilité.
- Ce que Corinne modifie dans l'administration :
  - les textes et les images des pages, dans l'éditeur de blocs (blocs et patterns du thème) ;
  - les produits, dans WooCommerce ;
  - les réalisations, avec un type de contenu « Projet ».
  Si des champs structurés sont nécessaires, utilise Secure Custom Fields ou ACF, en version gratuite.
- Extensions gratuites à prévoir :
  - Contact Form 7, pour le formulaire de projet avec envoi de photos ;
  - Redirection, pour les 301 ;
  - une extension SEO (Yoast ou Rank Math) ;
  - une extension de traduction compatible WooCommerce pour le FR et l'EN (vérifie que la version gratuite suffit) ;
  - une bannière cookies avec un bouton « Refuser ».
- Environnement local : `wp-env` (Docker) ou LocalWP. Vérifie d'abord ce qui est installé sur ma machine.
- Paiement : carte (Stripe ou WooPayments) et virement, comme aujourd'hui.
- Tout le code va dans un dépôt git, avec un commit par étape terminée.

## 6. Arborescence

Menu principal en 5 entrées : **Créations · Sur-mesure · L'atelier · Projets · Contact**. À droite : un lien discret **Pros**, le sélecteur FR/EN et le panier. Le logo « lairial » est accompagné de « par Corinne Puyo ».

- **Créations** : les luminaires (volupte, bulm ; suspensions, lampes à poser, chevet). Les rubriques Mobilier et Objets sont prévues, mais restent masquées tant qu'elles n'ont pas de produits.
- **Sur-mesure** : ce qui est possible (finitions, compositions de 2 à 15 modules), le configurateur, le formulaire de projet (pièce, dimensions, budget, photos) et la prise de rendez-vous intégrée **[agenda à confirmer]**.
- **L'atelier** : Corinne Puyo (portrait, parcours), la néomarqueterie en images, les engagements (bois, peintures sans solvant, réparabilité), la page presse et le dossier de presse en PDF.
- **Projets** : les réalisations clients actuelles, à reprendre et à filtrer par type (hôtel, boutique, résidence…).
- **Contact** : un formulaire simple, l'adresse de l'atelier **[à confirmer]**, les réseaux, la newsletter et, plus tard, « Où voir les pièces » (les dépositaires).
- **Pros** : les conditions (remise **[à confirmer]**), le devis type, la demande de prêt d'échantillons, les téléchargements (catalogue PDF, cahier technique, fichiers 3D) et les références.
- Pied de page : CGV, CGU, mentions légales, confidentialité, retours, droit de rétractation, livraison, FAQ.

## 7. Accueil en 5 blocs

1. **Ouverture 3D** : une lampe volupte éteinte, sur fond crème. Au scroll, elle s'allume et projette ses ombres au mur. La signature apparaît, avec un seul appel à l'action (« Découvrir les créations »).
2. **Les créations** : volupte et bulm, une image chacune, avec leur prix « à partir de ».
3. **L'atelier** : la vraie photo de Corinne au travail, deux phrases sur la néomarqueterie et un lien vers L'atelier.
4. **Sur-mesure et projets** : une réalisation phare, en photo réelle, et un lien vers le formulaire de projet.
5. **Pied de page** :
   - la réassurance en une ligne : fabrication à la commande en 2 à 8 semaines, livraison offerte en France métropolitaine, paiement sécurisé ;
   - la newsletter intégrée, sans pop-up ;
   - les réseaux et les liens légaux.

## 8. Catalogue WooCommerce

Une fiche **par modèle** (produit variable), jamais une fiche par combinaison.

Attributs globaux :
- **Taille** : S, M, XL.
- **Fonction** : suspension, suspension de chevet avec prise, suspension déportée, lampe à poser (selon le modèle).
- **Bois** : chêne, frêne. Prévoir le noyer.
- **Couleur intérieure** : or (« or zénith », peinture nacrée), orange, noir, rose, bleu. Les visuels actuels parlent aussi d'« orange crépuscule », de « noir lunaire » et de « bleu la tête dans les nuages » **[noms à confirmer]**.
- **Câble** (gaine textile, 1,50 m) : lin, noir, jaune orangé.
- **Pavillon** : blanc (standard) ou chêne tourné main **[180 € ou 195 €, à trancher]**.

Le prix dépend du modèle, de la taille et de la fonction, plus le pavillon. Crée les variations sur ces attributs. Mets Bois, Couleur et Câble sur « N'importe quel… » pour limiter le nombre de variations : le choix du client reste enregistré dans la commande.

Prix TTC relevés sur lairial.eu le 8 décembre 2026 **[à faire valider]** :

| Modèle | Taille | Suspension | Lampe à poser | Autres fonctions |
|---|---|---|---|---|
| volupte | S | 330 € | 335 € | chevet 340 €, déportée 345 à 350 €, avec prise 380 à 385 € |
| volupte | M | 740 € | 745 € | chevet 750 € |
| volupte | XL | 1 730 € | — | — |
| bulm | S | 710 € | 715 € | — |
| bulm | M | 1 760 € | 1 765 € | — |
| bulm | XL | 4 000 € | — | — |

Modules plug&light actuels, sur mesure :
- éclairage volupte : S 295 €, M 750 €, XL 1 845 € ;
- éclairage bulm : S 715 €, M 1 875 €, XL 4 340 € ;
- câblage : de 60 à 125 €.

Ils servent de base aux prix « à partir de » du configurateur.

Dimensions connues : volupte S mesure environ 22 cm de haut et 16 cm de diamètre. Les autres figurent sur les fiches actuelles, sous forme d'images « dimensions_lampe_bois_… » **[à récupérer]**.

Réglages :
- prix au format français : « 330 € », « 1 730 € », sans décimales ;
- « à partir de » sur les produits variables ;
- délai de fabrication de 2 à 8 semaines, affiché ;
- livraison offerte en France métropolitaine (Colissimo avec signature et assurance), express sur devis, autres destinations **[tarifs à reprendre]**.

Fiche produit courte, dans cet ordre :
1. la galerie ;
2. un paragraphe ;
3. 3 infos clés : dimensions, bois, délai ;
4. le configurateur et le bouton d'ajout au panier ;
5. une seule FAQ repliable (technique, entretien, livraison, retours).

Pas de logos clients ni d'infographie sur la fiche. Prévois un champ « Série limitée n° X / Y » pour les futures pièces numérotées.

## 9. La 3D

Règles :
- une seule scène 3D par page ;
- la 3D sert à montrer la lumière, jamais de 3D décorative ;
- un fond crème et beaucoup de vide.

**Scène d'accueil** : une lampe volupte, avec une lumière ponctuelle à l'intérieur. Au scroll (GSAP ScrollTrigger en mode scrub), l'intensité monte de 0 à 1, l'intérieur s'éclaire et les lamelles projettent leurs ombres sur un mur. La caméra tourne légèrement. Les ombres doivent être douces et lisibles : c'est l'image signature de la marque.

**Configurateur** (fiche produit et page Sur-mesure) : choisir la taille, le bois, la couleur, le câble ou la fonction met à jour le modèle (matériaux, échelle, câble) et le prix en direct. Le configurateur pilote le formulaire de variation WooCommerce. Les données de variation restent la seule source de vérité.

**Modèles** : l'espace pro du site actuel propose des fichiers 3D des lampes en téléchargement. Je les déposerai dans `assets-source/3d/`. Vérifie leur format et leur propreté, puis convertis-les en glTF/GLB avec Blender si besoin.
À défaut, génère les lampes en procédural : un profil de révolution (une cloche pour volupte, un bulbe allongé pour bulm), découpé en N lamelles séparées par des jours, avec une torsion pour bulm. Les textures bois viennent de vraies photos de placage **[à fournir]**.

**Performance** :
- un GLB compressé (Draco ou Meshopt, via gltf-transform) et des textures en KTX2 ou WebP ;
- la 3D se charge seulement quand elle entre à l'écran ;
- une image fixe (poster) prend sa place dans trois cas : WebGL indisponible, appareil trop lent, ou `prefers-reduced-motion` ;
- un canvas avec `role="img"` et un `aria-label`.

Objectif Lighthouse mobile : au moins 90 en performance et en accessibilité sur les pages sans 3D, et le plus près possible sur l'accueil.

## 10. Charte provisoire

La charte graphique définitive viendra du designer de l'équipe **[à intégrer dès réception]**. En attendant, utilise des variables CSS faciles à remplacer :

```css
:root {
  --color-bg: #F5ECE3;      /* crème */
  --color-text: #2A1A12;    /* brun très foncé */
  --color-accent: #C4653A;  /* terre cuite, avec parcimonie */
  --font-display: 'League Spartan', Arial, sans-serif; /* provisoire */
  --font-text: 'League Spartan', Arial, sans-serif;    /* provisoire, graisse légère */
}
```

Principes :
- beaucoup de blanc et une seule couleur d'accent ;
- pas de filets autour des titres, pas de capitales espacées sur les boutons ;
- le nom de marque en minuscules (« lairial ») ;
- des photos réelles uniquement.

Références visuelles du brief, pour la simplicité et la fluidité (à ne pas copier) :
- vinceskelly.com, ateliermonochrome.com, ateliermorelli.com, ateliervetra.com, shop.petit-usagi.com, juliebergeron.fr, sylvainjarry.fr, vital-laine.com ;
- e-shop épuré : ateliermonochrome.com/boutique ;
- fiches produits simples : ateliermonochrome.com/boutique/p/bol-droit, benjaminfely.fr/product/lampe-a-poser-en-chene-lisse, juliebergeron.fr/copie-de-grande-coquille-3.

## 11. Contenus et ton

- Un ton sobre et premium : vouvoiement, pas d'emojis, pas de « pour les kids, ou pas ! ». Une seule signature, sans autres slogans ni citation d'Oscar Wilde.
- Des noms de produits courts (« volupte S », « bulm M ») : les options vont dans les attributs.
- La typographie française : espace insécable avant « : ; ! ? », guillemets « », apostrophe ’.
- Les textes du site actuel sont à récupérer (WebFetch), puis à raccourcir dans ce ton :
  - /pages/manifesto, /pages/histoire, /pages/neomarqueterie, /pages/plug-light, /pages/bois-composants-biosources ;
  - /pages/finitions, /pages/services, /pages/fabrication-surmesure ;
  - /pages/faq, /pages/transport, /pages/retour, /pages/conseils-installation-lampes-bois, /pages/infos-techniques, /pages/exercer-mon-droit-de-retractation ;
  - /pages/references-clients-lairial, /blogs/projets ;
  - les pages légales.
  La page L'atelier attend aussi des textes de Corinne **[à fournir]**.
- Tout fait inconnu reçoit un marqueur **[à confirmer]** au lieu d'être inventé.

## 12. SEO, accessibilité, migration

- Un seul H1 par page, une hiérarchie de titres logique et un texte alternatif sur chaque image informative.
- Données structurées Product et Organization, Open Graph (utile aux épingles Pinterest) et sitemap.
- Des redirections 301 de toutes les anciennes URL Shopify vers les nouvelles, avec l'extension Redirection :
  - collections : /collections/all, /collections/lampe-a-poser, /collections/suspension-bois, /collections/suspensions-speciales-sur-mesure, /collections/lampe-de-chevet, /collections/lampe-enfant, /collections/master-pieces ;
  - pages : /pages/manifesto, /pages/histoire, /pages/neomarqueterie, /pages/plug-light, /pages/plug-light-eshop, /pages/bois-composants-biosources, /pages/la-collection-volupte, /pages/la-collection-bulm, /pages/finitions, /pages/services, /pages/fabrication-surmesure, /pages/suspensions-multiples-sur-mesure, /pages/professionnels, /pages/contact, /pages/faq, /pages/transport, /pages/retour, /pages/conseils-installation-lampes-bois, /pages/infos-techniques, /pages/exercer-mon-droit-de-retractation, /pages/references-clients-lairial ;
  - blog : /blogs/projets et ses articles ;
  - produits : toutes les URL /products/… (liste complète dans https://lairial.eu/products.json) vers la fiche du modèle, avec la variation présélectionnée si possible ;
  - les versions /en/… de toutes ces URL.
- Il n'y a aucune commande à migrer. Les abonnés à la newsletter sont à exporter depuis Omnisend, si Corinne le souhaite.
- Accessibilité :
  - un contraste au niveau AA ;
  - la navigation au clavier et un focus visible ;
  - `prefers-reduced-motion` respecté ;
  - des formulaires étiquetés.

## 13. Méthode de travail

- **Phase 1, prototype démontrable** (prioritaire : la soutenance a lieu le vendredi 11 décembre à 13 h 30). Développe les modules JS (scène 3D, configurateur, animations) avec Vite. Teste-les dans un prototype statique de 3 écrans :
  - l'accueil (le bloc 3D et les 4 autres blocs) ;
  - la fiche produit volupte, avec le configurateur ;
  - la page L'atelier.
  Le prototype doit pouvoir se déployer sur un hébergement statique gratuit (GitHub Pages, Netlify…), pour avoir un lien dans le dossier.
- **Phase 2, site WordPress complet** : thème, WooCommerce, contenus, formulaires, espace pro, FR/EN, SEO, redirections et mise en ligne. Les modules JS de la phase 1 sont réutilisés tels quels.
- Après chaque étape :
  - vérifie le rendu dans un navigateur, sur ordinateur et sur mobile (375 px) ;
  - corrige ce qui ne va pas ;
  - résume ce qui est fait.
- Tiens à jour `docs/choix-techniques.md`, avec chaque choix et sa raison. Ce fichier servira pour la partie « approche technique » du dossier.
- Demande-moi avant toute action irréversible ou payante : hébergement, nom de domaine, DNS, extension payante.

## 14. À ne pas faire

- Pas de pop-up, de bandeau défilant ni de bulle de chat.
- Pas de 3D sur toutes les pages.
- Pas de photos de stock ni d'intérieurs générés.
- Pas de faux avis ni de faux témoignages.
- Pas d'extension payante sans mon accord.
- Pas d'infographies chargées.
- Pas plus de deux langues.

## 15. Ressources à fournir (je m'en occupe)

- [ ] Logo lairial en SVG
- [ ] Charte graphique du designer (couleurs, typographies)
- [ ] Photos réelles : Corinne, l'atelier, les lampes allumées, les réalisations clients
- [ ] Fichiers 3D de l'espace pro → `assets-source/3d/`
- [ ] Photos de placage (chêne, frêne, noyer) pour les textures
- [ ] Validation des prix, des dimensions, des noms de couleurs et de la remise pro
- [ ] Adresse de l'atelier, SIRET, URL des réseaux sociaux
- [ ] Textes de Corinne pour la page L'atelier
