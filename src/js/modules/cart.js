/**
 * Panier de démonstration (prototype) : gardé dans le navigateur, sans paiement.
 * En phase 2, c'est le panier WooCommerce qui prend le relais.
 */
const KEY = 'lairial-panier-v1';
const euro = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
export const formatPrice = (n) => euro.format(n);

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function read() {
  try {
    const items = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(items) ? items.filter((i) => i && i.key && Number.isFinite(i.price) && i.qty > 0) : [];
  } catch {
    return [];
  }
}

function write(items) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* navigation privée : le panier reste en mémoire */
  }
}

let items = read();
let dialog = null;
const opener = { el: null };

function render() {
  const count = items.reduce((n, i) => n + i.qty, 0);
  for (const el of document.querySelectorAll('[data-cart-count]')) {
    el.hidden = count === 0;
    el.innerHTML = count ? `<span aria-hidden="true">${count}</span><span class="sr-only">, ${count} article${count > 1 ? 's' : ''}</span>` : '';
  }
  if (!dialog) return;
  const list = dialog.querySelector('[data-cart-lines]');
  dialog.querySelector('[data-cart-empty]').hidden = count > 0;
  dialog.querySelector('[data-cart-foot]').hidden = count === 0;
  dialog.querySelector('[data-cart-total]').textContent = formatPrice(items.reduce((s, i) => s + i.price * i.qty, 0));
  list.innerHTML = items
    .map(
      (i) => `
    <li class="cart-line" data-key="${esc(i.key)}">
      ${i.image ? `<img class="cart-line__img" src="${esc(i.image)}" alt="" width="80" height="100">` : '<span class="cart-line__img"></span>'}
      <div>
        <p class="cart-line__name"><a href="${esc(i.url)}">${esc(i.name)}</a></p>
        <p class="cart-line__opts">${i.options.map(esc).join(' · ')}</p>
        <div class="cart-line__actions">
          <div class="qty" role="group" aria-label="Quantité de ${esc(i.name)}">
            <button type="button" data-qty="-1" aria-label="Retirer un exemplaire">−</button>
            <output aria-live="polite">${i.qty}</output>
            <button type="button" data-qty="1" aria-label="Ajouter un exemplaire">+</button>
          </div>
          <button class="cart-line__remove" type="button" data-remove>Retirer<span class="sr-only"> ${esc(i.name)} du panier</span></button>
        </div>
      </div>
      <p class="cart-line__price">${formatPrice(i.price * i.qty)}</p>
    </li>`,
    )
    .join('');
}

export const cart = {
  add(item) {
    const same = items.find((i) => i.key === item.key);
    if (same) same.qty = Math.min(20, same.qty + item.qty);
    else items.push(item);
    write(items);
    render();
  },
  update(key, delta) {
    const item = items.find((i) => i.key === key);
    if (!item) return;
    item.qty = Math.min(20, item.qty + delta);
    if (item.qty <= 0) items = items.filter((i) => i !== item);
    write(items);
    render();
  },
  remove(key) {
    items = items.filter((i) => i.key !== key);
    write(items);
    render();
    dialog?.querySelector('[data-cart-close]')?.focus();
  },
  open() {
    if (!dialog || dialog.open) return;
    opener.el = document.activeElement;
    dialog.showModal();
    document.documentElement.classList.add('has-dialog');
  },
};

export function initCart() {
  dialog = document.querySelector('[data-cart]');
  document.querySelectorAll('[data-cart-open]').forEach((b) => b.addEventListener('click', () => cart.open()));
  if (dialog) {
    dialog.querySelector('[data-cart-close]')?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
      const line = e.target.closest('[data-key]');
      if (!line) return;
      const qty = e.target.closest('[data-qty]');
      if (qty) cart.update(line.dataset.key, Number(qty.dataset.qty));
      else if (e.target.closest('[data-remove]')) cart.remove(line.dataset.key);
    });
    dialog.addEventListener('close', () => {
      document.documentElement.classList.remove('has-dialog');
      opener.el?.focus?.();
    });
  }
  addEventListener('storage', (e) => {
    if (e.key === KEY) {
      items = read();
      render();
    }
  });
  render();
}
