import { FINISHES } from './finishes.js';

const euro = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const SWATCHES = {
  attribute_pa_bois: 'bois',
  attribute_pa_interieur: 'interieur',
  attribute_pa_cable: 'cable',
  attribute_pa_pavillon: 'pavillon',
};
const WITH_DELTA = new Set(['attribute_pa_fonction', 'attribute_pa_pavillon']);
let uid = 0;

/**
 * Configurateur : remplace visuellement les listes déroulantes WooCommerce par des boutons radio
 * (pastilles de couleur, tailles). Chaque choix modifie la liste d'origine et déclenche « change » :
 * le formulaire WooCommerce reste la seule source du prix et de la variation.
 */
export class Configurator {
  constructor(form) {
    this.form = form;
    this.variations = JSON.parse(form.dataset.product_variations || '[]');
    this.selects = [...form.querySelectorAll('select[name^="attribute_"]')];
    // Attributs « libres » (toujours « n'importe lequel ») : bois, intérieur, câble.
    this.free = new Set(this.selects.map((s) => s.name).filter((n) => this.variations.every((v) => v.attributes[n] === '')));
    this.groups = this.selects.map((s) => this.build(s));
    const wrap = document.createElement('div');
    wrap.className = 'cfg-groups';
    this.groups.forEach((g) => wrap.append(g.fieldset));
    const table = form.querySelector('table.variations');
    table.before(wrap);
    table.hidden = true;
    form.classList.add('is-enhanced');
    form.addEventListener('lairial:variation', (e) => this.refresh(e.detail));
  }

  build(select) {
    const name = select.name;
    const label = this.form.querySelector(`label[for="${select.id}"]`)?.textContent.trim() ?? name;
    const type = SWATCHES[name] ? 'swatch' : name === 'attribute_pa_taille' ? 'size' : 'list';
    const fieldset = document.createElement('fieldset');
    fieldset.className = `cfg cfg--${type}`;
    const legend = document.createElement('legend');
    legend.className = 'cfg__legend';
    legend.innerHTML = `<span class="cfg__name"></span><span class="cfg__current" aria-hidden="true"></span>`;
    legend.firstChild.textContent = label;
    const current = legend.lastChild;
    const options = document.createElement('div');
    options.className = 'cfg__options';
    const radioName = `cfg-${select.id}-${++uid}`;
    const inputs = [];

    for (const opt of select.options) {
      if (!opt.value) continue;
      const wrapper = document.createElement('label');
      wrapper.className = 'cfg__option';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = radioName;
      input.value = opt.value;
      const ui = document.createElement('span');
      ui.className = 'cfg__ui';
      if (type === 'swatch') {
        const swatch = FINISHES[SWATCHES[name]]?.[opt.value]?.swatch;
        ui.innerHTML = `<span class="cfg__swatch" aria-hidden="true"></span><span class="cfg__text"></span><span class="cfg__delta"></span>`;
        if (swatch) ui.firstChild.style.setProperty('--swatch', swatch);
        ui.children[1].textContent = opt.textContent.trim();
      } else if (type === 'size') {
        const v = this.variations.find((x) => x.attributes[name] === opt.value);
        ui.innerHTML = `<span class="cfg__size"></span><span class="cfg__dims"></span>`;
        ui.firstChild.textContent = opt.textContent.trim();
        if (v) ui.lastChild.textContent = `h. ${v.dimensions.height} × Ø ${v.dimensions.width} cm`;
      } else {
        ui.innerHTML = `<span class="cfg__text"></span><span class="cfg__delta"></span>`;
        ui.firstChild.textContent = opt.textContent.trim();
      }
      input.addEventListener('change', () => {
        if (!input.checked) return;
        select.value = input.value;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      });
      wrapper.append(input, ui);
      options.append(wrapper);
      inputs.push(input);
    }
    fieldset.append(legend, options);
    return { name, label, select, fieldset, inputs, current };
  }

  refresh({ variation, attributes }) {
    for (const g of this.groups) {
      const value = g.select.value;
      for (const input of g.inputs) {
        const opt = [...g.select.options].find((o) => o.value === input.value);
        input.disabled = !opt || opt.disabled;
        input.checked = input.value === value;
        const delta = input.parentElement.querySelector('.cfg__delta');
        if (delta) delta.textContent = WITH_DELTA.has(g.name) && variation ? this.delta(g.name, input.value, attributes, variation) : '';
      }
      g.current.textContent = g.select.selectedOptions[0]?.value ? g.select.selectedOptions[0].textContent.trim() : '';
      // Le pavillon ne concerne pas la lampe à poser : on masque le choix quand la variation l'ignore.
      g.fieldset.hidden = Boolean(variation) && !this.free.has(g.name) && variation.attributes[g.name] === '';
    }
  }

  delta(name, value, attributes, variation) {
    if (value === attributes[name]) return '';
    const other = this.variations.find((v) =>
      Object.entries(v.attributes).every(([k, val]) => val === '' || (k === name ? val === value : attributes[k] === val)),
    );
    if (!other) return '';
    const d = other.display_price - variation.display_price;
    if (!d) return '';
    return d > 0 ? `+${euro.format(d)}` : `−${euro.format(-d)}`;
  }

  /** Résumé lisible des choix pertinents, pour le panier. */
  summary() {
    return this.groups
      .filter((g) => !g.fieldset.hidden && g.name !== 'attribute_pa_taille')
      .map((g) => {
        const text = g.select.selectedOptions[0]?.textContent.trim() ?? '';
        if (g.name === 'attribute_pa_fonction') return text;
        return `${g.label} ${text.toLowerCase()}`;
      });
  }
}
