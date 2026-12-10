/**
 * Galerie de la fiche produit : vue 3D, rendu de la finition choisie, photo de la lampe allumée.
 * Les visuels disponibles sont listés dans le HTML ([data-gallery-sources]) : Vite y résout les chemins.
 */
export class Gallery {
  constructor(root) {
    this.root = root;
    this.sources = [...root.querySelectorAll('[data-gallery-sources] img')].map((img) => ({
      kind: img.dataset.kind,
      taille: img.dataset.taille,
      bois: img.dataset.bois,
      interieur: img.dataset.interieur,
      src: img.getAttribute('src'),
      srcset: img.getAttribute('srcset'),
      alt: img.getAttribute('alt'),
    }));
    this.panes = Object.fromEntries([...root.querySelectorAll('[data-pane]')].map((p) => [p.dataset.pane, p]));
    this.thumbs = [...root.querySelectorAll('[data-show]')];
    this.thumbs.forEach((t) => t.addEventListener('click', () => this.show(t.dataset.show)));
    this.current = 'packshot';
    this.show(this.panes['3d'] ? '3d' : 'packshot');
  }

  thumb(kind) {
    return this.thumbs.find((t) => t.dataset.show === kind);
  }

  show(kind) {
    if (!this.panes[kind]) return;
    this.current = kind;
    for (const [k, pane] of Object.entries(this.panes)) pane.hidden = k !== kind;
    this.thumbs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.show === kind)));
    this.root.dispatchEvent(new CustomEvent('lairial:gallery', { detail: { kind } }));
  }

  disable3D() {
    this.panes['3d']?.remove();
    delete this.panes['3d'];
    this.thumb('3d')?.remove();
    this.thumbs = this.thumbs.filter((t) => t.dataset.show !== '3d');
    if (this.current === '3d' || !this.panes[this.current]) this.show(this.thumb('packshot')?.hidden ? 'photo' : 'packshot');
  }

  pick(kind, a) {
    const list = this.sources.filter((s) => s.kind === kind);
    if (kind === 'packshot') {
      return (
        list.find((s) => s.taille === a.taille && s.bois === a.bois && s.interieur === a.interieur) ??
        list.find((s) => s.bois === a.bois && s.interieur === a.interieur) ??
        null
      );
    }
    return list.find((s) => s.taille === a.taille) ?? list[0] ?? null;
  }

  update(a) {
    for (const kind of ['packshot', 'photo']) {
      const pane = this.panes[kind];
      const thumb = this.thumb(kind);
      if (!pane || !thumb) continue;
      const source = this.pick(kind, a);
      thumb.hidden = !source;
      if (!source) {
        if (this.current === kind) this.show(this.panes['3d'] ? '3d' : 'photo');
        continue;
      }
      swap(pane.querySelector('[data-pane-img]'), source, true);
      swap(thumb.querySelector('img'), source, false);
    }
  }

  /** Image représentative de la configuration (panier). */
  imageFor(a) {
    return (this.pick('packshot', a) ?? this.pick('photo', a))?.src ?? '';
  }
}

function swap(img, source, withAlt) {
  if (!img || img.getAttribute('src') === source.src) return;
  img.srcset = source.srcset;
  img.src = source.src;
  if (withAlt) img.alt = source.alt;
}
