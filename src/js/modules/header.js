/** En-tête fixe : fond discret dès que la page défile. */
export function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();
}

/** Texte clair quand la pièce de l'ouverture est dans la pénombre. */
export function setHeaderDusk(on) {
  document.querySelector('[data-header]')?.classList.toggle('is-dusk', on);
}
