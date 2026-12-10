/**
 * Point d'entrée commun à toutes les pages.
 * Les modules lourds (Three.js, GSAP) ne se chargent que sur les pages qui en ont besoin.
 */
import '@fontsource-variable/league-spartan';
import '../css/main.css';
import { initHeader } from './modules/header.js';
import { initMenu } from './modules/menu.js';
import { initCart } from './modules/cart.js';
import { initNewsletter } from './modules/newsletter.js';
import { initReveal } from './modules/reveal.js';

initHeader();
initMenu();
initCart();
initNewsletter();
initReveal();

if (document.querySelector('[data-hero]')) import('./pages/home.js');
if (document.querySelector('form.variations_form')) import('./pages/product.js');
if (document.body.dataset.page === 'bientot') import('./pages/bientot.js');
