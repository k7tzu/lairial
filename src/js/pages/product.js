import { VariationForm } from '../modules/variation-form.js';
import { Configurator } from '../modules/configurator.js';
import { Gallery } from '../modules/gallery.js';
import { cart } from '../modules/cart.js';
import { can3D, whenNear } from '../modules/capabilities.js';

/**
 * Fiche produit : le configurateur pilote le formulaire de variation ; la galerie, la vue 3D,
 * les dimensions et le prix suivent la variation trouvée.
 */
const root = document.querySelector('[data-product]');
const form = root?.querySelector('form.variations_form');
if (form) init();

function init() {
  const model = root.dataset.product;
  const gallery = new Gallery(root.querySelector('[data-gallery]'));
  const configurator = new Configurator(form);
  const dims = root.querySelector('[data-dimensions]');
  let viewer = null;

  const read = () => {
    const get = (n) => form.querySelector(`select[name="attribute_pa_${n}"]`)?.value ?? '';
    return {
      model,
      taille: get('taille'),
      fonction: get('fonction'),
      bois: get('bois'),
      interieur: get('interieur'),
      cable: get('cable'),
      pavillon: get('pavillon'),
    };
  };

  form.addEventListener('lairial:variation', (e) => {
    const config = read();
    gallery.update(config);
    viewer?.setConfig(config);
    const v = e.detail.variation;
    if (v && dims) dims.innerHTML = v.dimensions_html;
  });

  // Doit venir après les écouteurs : le formulaire émet sa première variation dès sa création.
  const variations = new VariationForm(form);

  // Vue 3D : chargée seulement à l'approche de l'écran, sinon les visuels fixes.
  const stage = root.querySelector('[data-lamp-stage]');
  if (stage && can3D().ok) {
    whenNear(stage)
      .then(() => import('../modules/lamp-viewer.js'))
      .then(({ mountViewer }) => {
        viewer = mountViewer(stage, read(), {
          lightButton: root.querySelector('[data-light-toggle]'),
          hint: root.querySelector('[data-viewer-hint]'),
        });
        root.addEventListener('lairial:3d-lost', () => {
          viewer?.dispose();
          viewer = null;
          gallery.disable3D();
        });
        return viewer.ready;
      })
      .catch((error) => {
        console.warn('3D indisponible, visuels fixes affichés.', error);
        viewer?.dispose();
        viewer = null;
        gallery.disable3D();
      });
  } else {
    gallery.disable3D();
  }

  // Prototype : sans WooCommerce, l'ajout alimente le panier de démonstration.
  if (!window.wc_add_to_cart_variation_params) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = variations.current;
      if (!v) return;
      const config = read();
      const qty = Math.max(1, Math.min(20, Number(form.querySelector('input.qty')?.value) || 1));
      cart.add({
        key: [v.variation_id, config.bois, config.interieur, config.cable].join('|'),
        name: `${model} ${config.taille.toUpperCase()}`,
        url: location.pathname,
        image: gallery.imageFor(config),
        options: configurator.summary(),
        price: v.display_price,
        qty,
      });
      cart.open();
    });
  }
}
