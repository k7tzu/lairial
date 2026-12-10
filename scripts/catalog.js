/**
 * Catalogue du prototype (phase 1).
 * En phase 2, WooCommerce devient la seule source : ces données servent à créer les produits variables.
 *
 * Sources : lairial.eu, relevé du 8 décembre 2026 (products.json, pages collections, finitions).
 * Tous les prix sont TTC et restent [à faire valider] par Corinne Puyo.
 */

export const ATTRIBUTES = {
  pa_taille: { label: 'Taille', terms: { s: 'S', m: 'M', xl: 'XL' } },
  pa_fonction: {
    label: 'Fonction',
    terms: {
      suspension: 'Suspension',
      'lampe-a-poser': 'Lampe à poser',
      'suspension-de-chevet': 'Suspension de chevet',
      'suspension-deportee': 'Suspension déportée',
      'suspension-avec-prise': 'Suspension avec prise',
    },
  },
  pa_bois: { label: 'Bois', terms: { chene: 'Chêne', frene: 'Frêne' } },
  pa_interieur: {
    label: 'Couleur intérieure',
    terms: { or: 'Or', orange: 'Orange', noir: 'Noir', rose: 'Rose', bleu: 'Bleu' },
  },
  pa_cable: { label: 'Câble', terms: { lin: 'Lin', noir: 'Noir', 'jaune-orange': 'Jaune orangé' } },
  pa_pavillon: { label: 'Pavillon', terms: { blanc: 'Blanc', 'chene-tourne-main': 'Chêne tourné main' } },
};

/** Option pavillon en chêne tourné main : 180 € dans l'option Shopify, 195 € dans un texte [à trancher]. */
export const PAVILLON_CHENE = 180;

/** Le pavillon (rosace) ne concerne que les suspensions reliées au plafond (page « finitions »). */
const WITH_PAVILLON = new Set(['suspension', 'suspension-de-chevet', 'suspension-deportee']);

export const MODELS = {
  volupte: {
    id: 101,
    sku: 'VOL',
    name: 'volupte',
    // cm, « env. » : pages collections du site actuel
    sizes: { s: { h: 22, d: 16 }, m: { h: 41, d: 40 }, xl: { h: 63, d: 75 } },
    // Les variantes « de chevet » déportée (350 €) et avec prise (385 €) existent aussi [à confirmer].
    prices: {
      s: {
        suspension: 330,
        'lampe-a-poser': 335,
        'suspension-de-chevet': 340,
        'suspension-deportee': 345,
        'suspension-avec-prise': 380,
      },
      m: { suspension: 740, 'lampe-a-poser': 745, 'suspension-de-chevet': 750 },
      xl: { suspension: 1730 },
    },
    defaults: {
      pa_taille: 's', pa_fonction: 'suspension', pa_bois: 'chene',
      pa_interieur: 'or', pa_cable: 'lin', pa_pavillon: 'blanc',
    },
  },
  bulm: {
    id: 102,
    sku: 'BUL',
    name: 'bulm',
    sizes: { s: { h: 45, d: 16 }, m: { h: 85, d: 40 }, xl: { h: 135, d: 75 } },
    prices: {
      s: { suspension: 710, 'lampe-a-poser': 715 },
      m: { suspension: 1760, 'lampe-a-poser': 1765 },
      xl: { suspension: 4000 },
    },
    defaults: {
      pa_taille: 's', pa_fonction: 'suspension', pa_bois: 'chene',
      pa_interieur: 'or', pa_cable: 'lin', pa_pavillon: 'blanc',
    },
  },
};

const euro = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
export const formatPrice = (n) => euro.format(n);

export function minPrice(key) {
  return Math.min(...Object.values(MODELS[key].prices).flatMap((f) => Object.values(f)));
}

/**
 * Variations au format exact de WooCommerce (data-product_variations).
 * Bois, couleur intérieure et câble sont « n'importe lequel » ('') : un seul prix,
 * le choix du client reste enregistré dans la commande.
 */
export function wcVariations(key) {
  const m = MODELS[key];
  let id = m.id * 100;
  const out = [];
  for (const [taille, fonctions] of Object.entries(m.prices)) {
    const dims = m.sizes[taille];
    for (const [fonction, price] of Object.entries(fonctions)) {
      const pavillons = WITH_PAVILLON.has(fonction)
        ? [['blanc', 0], ['chene-tourne-main', PAVILLON_CHENE]]
        : [['', 0]];
      for (const [pavillon, extra] of pavillons) {
        const p = price + extra;
        out.push({
          attributes: {
            attribute_pa_taille: taille,
            attribute_pa_fonction: fonction,
            attribute_pa_bois: '',
            attribute_pa_interieur: '',
            attribute_pa_cable: '',
            attribute_pa_pavillon: pavillon,
          },
          availability_html: '',
          backorders_allowed: false,
          dimensions: { length: '', width: String(dims.d), height: String(dims.h) },
          dimensions_html: `h.&nbsp;${dims.h} × Ø&nbsp;${dims.d}&nbsp;cm env.`,
          display_price: p,
          display_regular_price: p,
          is_in_stock: true,
          is_purchasable: true,
          max_qty: '',
          min_qty: 1,
          price_html: `<span class="price"><span class="woocommerce-Price-amount amount"><bdi>${formatPrice(p)}</bdi></span></span>`,
          sku: `${m.sku}-${taille}-${fonction}${pavillon ? `-${pavillon}` : ''}`.toUpperCase(),
          variation_id: ++id,
          variation_is_active: true,
          variation_is_visible: true,
        });
      }
    }
  }
  return out;
}
