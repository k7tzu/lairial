/** Menu mobile plein écran dans un <dialog> natif (focus piégé et touche Échap fournis par le navigateur). */
export function initMenu() {
  const dialog = document.querySelector('[data-menu]');
  const button = document.querySelector('[data-menu-open]');
  if (!dialog || !button) return;

  button.addEventListener('click', () => {
    dialog.showModal();
    button.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('has-dialog');
  });
  dialog.addEventListener('close', () => {
    button.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('has-dialog');
  });
  dialog.querySelector('[data-menu-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target.closest('a')) dialog.close();
  });
  matchMedia('(min-width: 64em)').addEventListener('change', (e) => {
    if (e.matches && dialog.open) dialog.close();
  });
}
