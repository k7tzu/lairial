/** Inscription à la lettre, intégrée au pied de page. Dans le prototype, rien n'est envoyé. */
export function initNewsletter() {
  for (const form of document.querySelectorAll('[data-newsletter]')) {
    const input = form.querySelector('input[type="email"]');
    const message = form.querySelector('[role="status"]');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input.value.trim() || !input.checkValidity()) {
        input.setAttribute('aria-invalid', 'true');
        message.textContent = 'Saisissez une adresse e-mail valide, par exemple nom@domaine.fr.';
        input.focus();
        return;
      }
      input.removeAttribute('aria-invalid');
      message.textContent = 'Merci. Dans ce prototype, aucune adresse n’est envoyée ni enregistrée.';
      form.reset();
    });
    input.addEventListener('input', () => input.removeAttribute('aria-invalid'));
  }
}
