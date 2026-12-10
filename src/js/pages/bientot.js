/** Page d'attente des rubriques prévues en phase 2 : affiche le nom de la rubrique demandée. */
const PAGES = {
  'sur-mesure': 'Sur-mesure',
  projet: 'Votre projet',
  projets: 'Projets',
  contact: 'Contact',
  pros: 'Espace pros',
  commande: 'Commande',
  livraison: 'Livraison',
  retours: 'Retours',
  retractation: 'Droit de rétractation',
  faq: 'Questions fréquentes',
  cgv: 'Conditions générales de vente',
  cgu: 'Conditions générales d’utilisation',
  'mentions-legales': 'Mentions légales',
  confidentialite: 'Confidentialité',
};

const key = new URLSearchParams(location.search).get('page');
const name = PAGES[key];
if (name) {
  document.querySelector('[data-soon-title]').textContent = name;
  document.querySelector('[data-soon-text]').textContent =
    key === 'commande'
      ? 'Le paiement arrive avec le site complet, en phase 2. Ce prototype présente l’accueil, la fiche volupte et la page L’atelier.'
      : `La rubrique « ${name} » arrive avec le site complet, en phase 2. Ce prototype présente l’accueil, la fiche volupte et la page L’atelier.`;
  document.title = `${name} · lairial`;
  document.querySelectorAll(`[data-nav="${key}"]`).forEach((a) => a.setAttribute('aria-current', 'page'));
}
