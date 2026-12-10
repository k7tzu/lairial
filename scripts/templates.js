/**
 * Gabarit de fiche produit (exécuté par Vite au build, côté Node).
 * Le formulaire reprend à l'identique le balisage de WooCommerce
 * (woocommerce/single-product/add-to-cart/variable.php) : en phase 2,
 * le thème WordPress produit le même HTML et les mêmes modules JS s'y branchent.
 */
import { ATTRIBUTES, MODELS, wcVariations, formatPrice, minPrice } from './catalog.js';

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const IMG = '{{base}}src/assets/img/packshots/';
const TBC = '<span class="tbc">[à confirmer]</span>';

function picture(name, alt, { sizes = '(min-width: 64em) 50vw, 100vw', lazy = true, attrs = '' } = {}) {
  return `<img src="${IMG}${name}-1080.webp" srcset="${IMG}${name}-540.webp 540w, ${IMG}${name}-1080.webp 1080w" sizes="${sizes}" width="1080" height="1350" alt="${esc(alt)}"${lazy ? ' loading="lazy" decoding="async"' : ''} ${attrs}>`;
}

const BOIS = { chene: 'chêne', frene: 'frêne' };
const INT = { or: 'or', orange: 'orange', noir: 'noir' };

/** Visuels disponibles : rendus 3D (fond homogène) et vraies photos allumées. */
function sources(key) {
  const out = [];
  for (const bois of ['chene', 'frene']) {
    for (const int of ['or', 'orange', 'noir']) {
      out.push({ kind: 'packshot', taille: 'm', bois, interieur: int,
        name: `rendu-${key}-M-${bois}-${int}`,
        alt: `Rendu de ${key} M en ${BOIS[bois]}, intérieur ${INT[int]}` });
    }
  }
  for (const t of ['S', 'XL']) {
    out.push({ kind: 'packshot', taille: t.toLowerCase(), bois: 'chene', interieur: 'or',
      name: `rendu-${key}-${t}-chene-or`, alt: `Rendu de ${key} ${t} en chêne, intérieur or` });
  }
  const photos = key === 'bulm' ? ['S', 'M', 'XL'] : ['M'];
  for (const t of photos) {
    out.push({ kind: 'photo', taille: t.toLowerCase(), bois: '', interieur: '',
      name: `photo-${key}-${t}-allumee`, alt: `Photo de ${key} ${t} allumée : la lumière passe entre les lamelles` });
  }
  return out;
}

const PAGES = {
  volupte: {
    eyebrow: 'Suspension ou lampe à poser',
    made: 'Fabriquée',
    lead: 'Actuelle et intemporelle, volupte crée un halo de lumière. Des ombres douces s’échappent de ses interstices et se projettent sur les murs.',
    pose: 'À poser, elle se tourne dans les deux sens&#8239;: à l’endroit pour une présence lumineuse, à l’envers pour un éclairage marqué.',
    power: '100&nbsp;W maximum (taille S&#8239;: 40&nbsp;W et ampoule de Ø&nbsp;55&nbsp;mm maximum)',
  },
  bulm: {
    eyebrow: 'Suspension ou lampe à poser',
    made: 'Fabriqué',
    lead: 'Actuel et hors du temps, bulm est un luminaire-sculpture. Il enferme la lumière pour la restituer, diffuse, avec des jeux d’ombres.',
    pose: 'À poser, il se couche à l’horizontale comme une sculpture lumineuse, ou se dresse à la verticale.',
    power: '100&nbsp;W maximum (taille S&#8239;: 40&nbsp;W et ampoule de Ø&nbsp;55&nbsp;mm maximum)',
  },
};

function renderForm(key) {
  const m = MODELS[key];
  const variations = wcVariations(key);
  const rows = Object.entries(ATTRIBUTES).map(([tax, a]) => {
    const used = new Set(variations.map((v) => v.attributes[`attribute_${tax}`]));
    const terms = Object.entries(a.terms).filter(([slug]) => used.has('') || used.has(slug));
    const def = m.defaults[tax];
    const options = terms.map(([slug, label]) =>
      `<option value="${slug}" class="attached enabled"${slug === def ? ' selected="selected"' : ''}>${label}</option>`).join('');
    return `
          <tr>
            <th class="label"><label for="${tax}">${a.label}</label></th>
            <td class="value">
              <select id="${tax}" name="attribute_${tax}" data-attribute_name="attribute_${tax}" data-show_option_none="yes">
                <option value="">Choisir une option</option>${options}
              </select>
            </td>
          </tr>`;
  }).join('');

  return `
      <form class="variations_form cart" action="#" method="post" enctype="multipart/form-data" data-product_id="${m.id}" data-product_variations="${esc(JSON.stringify(variations))}">
        <table class="variations" role="presentation">
          <tbody>${rows}
          </tbody>
        </table>
        <a class="reset_variations" href="#">Effacer</a>
        <div class="single_variation_wrap">
          <div class="woocommerce-variation single_variation" aria-live="polite"></div>
          <div class="woocommerce-variation-add-to-cart variations_button">
            <div class="quantity">
              <label class="quantity__label" for="quantity_${m.id}">Quantité</label>
              <input type="number" id="quantity_${m.id}" class="input-text qty text" name="quantity" value="1" min="1" max="20" step="1" inputmode="numeric" autocomplete="off">
            </div>
            <button type="submit" class="single_add_to_cart_button button alt">Ajouter au panier</button>
            <input type="hidden" name="add-to-cart" value="${m.id}">
            <input type="hidden" name="product_id" value="${m.id}">
            <input type="hidden" name="variation_id" class="variation_id" value="0">
          </div>
        </div>
      </form>`;
}

function renderJsonLd(key) {
  const m = MODELS[key];
  const prices = wcVariations(key).map((v) => v.display_price);
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${m.name}, luminaire en néomarqueterie`,
    brand: { '@type': 'Brand', name: 'lairial' },
    material: 'Placage de chêne ou de frêne',
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'EUR',
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: prices.length,
      availability: 'https://schema.org/MadeToOrder',
    },
  });
}

export function renderProduct(key) {
  const m = MODELS[key];
  const page = PAGES[key];
  if (!m || !page) throw new Error(`Produit inconnu : ${key}`);
  const src = sources(key);
  const first = (kind) => src.find((s) => s.kind === kind);
  const dims = m.sizes[m.defaults.pa_taille];

  return `
  <main id="contenu" class="pdp" data-product="${key}">
    <nav class="breadcrumb" aria-label="Fil d’Ariane">
      <ol>
        <li><a href="{{base}}">Accueil</a></li>
        <li><a href="{{base}}#creations">Créations</a></li>
        <li><span aria-current="page">${m.name}</span></li>
      </ol>
    </nav>

    <div class="pdp__grid">
      <section class="pdp__media" aria-label="Visuels de ${m.name}" data-gallery>
        <div class="viewer">
          <div class="viewer__pane viewer__pane--3d" data-pane="3d">
            <div class="viewer__stage" data-lamp-stage data-model="${key}">
              ${picture(first('packshot').name, '', { lazy: false, attrs: 'class="viewer__poster" data-poster fetchpriority="high"' })}
            </div>
            <div class="viewer__bar">
              <button type="button" class="viewer__light" data-light-toggle aria-pressed="false">Allumer la lampe</button>
              <p class="viewer__hint" data-viewer-hint>Faites glisser pour la tourner</p>
            </div>
          </div>
          <div class="viewer__pane" data-pane="packshot" hidden>
            ${picture(first('packshot').name, first('packshot').alt, { attrs: 'data-pane-img' })}
          </div>
          <div class="viewer__pane" data-pane="photo" hidden>
            ${picture(first('photo').name, first('photo').alt, { attrs: 'data-pane-img' })}
          </div>
        </div>
        <div class="viewer__thumbs" role="group" aria-label="Choisir un visuel">
          <button type="button" class="thumb thumb--3d" data-show="3d" aria-pressed="true"><span aria-hidden="true">3D</span><span class="sr-only">Vue 3D de la configuration</span></button>
          <button type="button" class="thumb" data-show="packshot" aria-pressed="false">${picture(first('packshot').name, '', { sizes: '96px', attrs: 'data-thumb-img' })}<span class="sr-only">Rendu de la configuration</span></button>
          <button type="button" class="thumb" data-show="photo" aria-pressed="false">${picture(first('photo').name, '', { sizes: '96px', attrs: 'data-thumb-img' })}<span class="sr-only">Photo de la lampe allumée</span></button>
        </div>
        <div hidden data-gallery-sources>
          ${src.map((s) => picture(s.name, s.alt, { attrs: `data-kind="${s.kind}" data-taille="${s.taille}" data-bois="${s.bois}" data-interieur="${s.interieur}"` })).join('\n          ')}
        </div>
      </section>

      <div class="pdp__summary">
        <div class="pdp__head">
          <p class="eyebrow">${page.eyebrow}</p>
          <h1 class="pdp__title">${m.name}</h1>
          <p class="pdp__price">à partir de ${formatPrice(minPrice(key))}</p>
        </div>
        <p class="pdp__lead">${page.lead}</p>

        <dl class="keyfacts">
          <div><dt>Dimensions</dt><dd data-dimensions>h.&nbsp;${dims.h} × Ø&nbsp;${dims.d}&nbsp;cm env.</dd></div>
          <div><dt>Bois</dt><dd>Placage de chêne ou de frêne de 0,5&nbsp;mm ${TBC}, issu de forêts européennes gérées durablement</dd></div>
          <div><dt>Délai</dt><dd>${page.made} à la commande, expédié${page.made.endsWith('e') ? 'e' : ''} sous 2&nbsp;à&nbsp;8&nbsp;semaines</dd></div>
        </dl>

        <div class="configurator" data-configurator data-model="${key}">
          <h2 class="sr-only">Configurer votre ${m.name}</h2>${renderForm(key)}
        </div>

        <details class="faq">
          <summary>Questions fréquentes</summary>
          <div class="faq__body">
            <h3>Technique</h3>
            <p>Douille E27, 230&nbsp;V, classe II, IP20. Ampoule de ${page.power}. Une ampoule à verre clair renforce les ombres. Le système breveté plug&amp;light relie la lampe à son module de câblage par une connexion clipsable&#8239;: changez de module, et votre luminaire change d’usage.</p>
            <h3>Entretien</h3>
            <p>Un plumeau ou un chiffon doux, à peine humide. Le bois reste naturel à l’extérieur&#8239;: sa couleur évolue avec le temps. N’appliquez ni peinture ni vernis, qui le rigidifieraient.</p>
            <h3>Livraison</h3>
            <p>Offerte en France métropolitaine, à Monaco et en Andorre, en Colissimo avec signature, suivi et assurance. Vers 18&nbsp;pays européens, de 7 à 56&nbsp;€ selon le pays et le modèle. Livraison express et autres destinations sur devis.</p>
            <h3>Retours</h3>
            <p>Chaque luminaire est fabriqué pour vous, avec les finitions que vous avez choisies&#8239;: il ne peut pas être repris. Avant de commander, Corinne répond volontiers à vos questions, par e-mail ou par téléphone.</p>
            <p class="faq__pose">${page.pose}</p>
          </div>
        </details>
      </div>
    </div>
    <script type="application/ld+json">${renderJsonLd(key)}</script>
  </main>`;
}
