/**
 * Pont avec le formulaire de variation WooCommerce (form.variations_form).
 * - En phase 2, quand le script de WooCommerce est présent (jQuery.fn.wc_variation_form),
 *   ce module écoute simplement ses événements found_variation et reset_data.
 * - Dans le prototype statique, il reproduit ce que fait ce script : trouver la variation
 *   qui correspond aux attributs choisis (valeur vide = « n'importe lequel »), griser les options
 *   impossibles, mettre à jour le prix, variation_id et le bouton d'ajout au panier.
 * Dans les deux cas, il émet 'lairial:variation' { variation, attributes } sur le formulaire.
 * Les données de variation restent la seule source de vérité.
 */
export class VariationForm {
  constructor(form) {
    this.form = form;
    this.variations = JSON.parse(form.dataset.product_variations || '[]');
    this.selects = [...form.querySelectorAll('select[name^="attribute_"]')];
    this.idInput = form.querySelector('input.variation_id');
    this.button = form.querySelector('.single_add_to_cart_button');
    this.output = form.querySelector('.single_variation');
    this.current = null;
    const $ = window.jQuery;
    if ($?.fn?.wc_variation_form) this.bridge($);
    else this.emulate();
  }

  attributes() {
    return Object.fromEntries(this.selects.map((s) => [s.name, s.value]));
  }

  emit() {
    this.form.dispatchEvent(
      new CustomEvent('lairial:variation', { bubbles: true, detail: { variation: this.current, attributes: this.attributes() } }),
    );
  }

  bridge($) {
    $(this.form)
      .on('found_variation', (_e, variation) => {
        this.current = variation;
        this.emit();
      })
      .on('reset_data', () => {
        this.current = null;
        this.emit();
      });
  }

  emulate() {
    this.form.addEventListener('change', (e) => {
      if (e.target.matches('select[name^="attribute_"]')) this.update(e.target);
    });
    this.form.querySelector('.reset_variations')?.addEventListener('click', (e) => {
      e.preventDefault();
      this.selects.forEach((s) => (s.value = ''));
      this.update();
    });
    this.update();
  }

  /** La valeur `value` de l'attribut `name` est-elle possible avec les autres choix actuels ? */
  isAvailable(name, value, attrs) {
    return this.variations.some((v) => {
      const own = v.attributes[name];
      if (own !== '' && own !== value) return false;
      return Object.entries(attrs).every(([k, chosen]) => k === name || !chosen || v.attributes[k] === '' || v.attributes[k] === chosen);
    });
  }

  find(attrs) {
    return this.variations.find((v) => Object.entries(v.attributes).every(([k, val]) => val === '' || attrs[k] === val)) ?? null;
  }

  update(changed) {
    const attrs = this.attributes();
    // Un choix rend un autre impossible (ex. XL n'existe qu'en suspension) : on bascule sur la première option possible.
    for (const s of this.selects) {
      if (s === changed || !s.value || this.isAvailable(s.name, s.value, attrs)) continue;
      const first = [...s.options].find((o) => o.value && this.isAvailable(s.name, o.value, attrs));
      s.value = first ? first.value : '';
      attrs[s.name] = s.value;
    }
    for (const s of this.selects) {
      for (const o of s.options) {
        if (!o.value) continue;
        const ok = this.isAvailable(s.name, o.value, attrs);
        o.disabled = !ok;
        o.classList.toggle('enabled', ok);
      }
    }
    const complete = this.selects.every((s) => s.value);
    this.current = complete ? this.find(attrs) : null;
    const v = this.current;
    if (this.idInput) this.idInput.value = v ? v.variation_id : '';
    if (this.button) this.button.disabled = !v;
    if (this.output) {
      this.output.innerHTML = v
        ? `<div class="woocommerce-variation-price">${v.price_html}</div>`
        : '<p class="wc-no-matching-variations">Choisissez les options de votre luminaire.</p>';
    }
    this.emit();
  }
}
