import { can3D } from '../modules/capabilities.js';
import { setHeaderDusk } from '../modules/header.js';

/**
 * Ouverture de l'accueil : une volupte éteinte sur fond crème. Au défilement (ScrollTrigger en scrub,
 * défilement natif), la lumière monte, la pièce s'assombrit, les lamelles projettent leurs ombres sur
 * le mur et la caméra tourne légèrement. Puis la signature et l'appel à l'action apparaissent.
 */
const hero = document.querySelector('[data-hero]');
if (hero) init(hero);

// La 3D démarre une fois la page chargée, affichée (texte, police) et le navigateur au repos :
// three.js (140 ko compressés) ne retarde jamais le premier affichage.
function afterLoad() {
  return new Promise((resolve) => {
    const idle = () => (window.requestIdleCallback ? requestIdleCallback(() => resolve(), { timeout: 1500 }) : resolve());
    const start = () => setTimeout(idle, 300);
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
  });
}

function setStatic() {
  hero.classList.remove('is-3d', 'is-ready');
  hero.classList.add('is-static');
  hero.style.removeProperty('--dusk');
  setHeaderDusk(false);
}

async function init() {
  if (!can3D().ok) return setStatic();
  hero.classList.add('is-3d');
  const stage = hero.querySelector('[data-lamp-stage]');
  let scene = null;
  try {
    await afterLoad();
    const [{ LampScene }, { gsap }, { ScrollTrigger }] = await Promise.all([
      import('../modules/lamp/scene.js'),
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]);
    gsap.registerPlugin(ScrollTrigger);

    scene = new LampScene(stage, {
      mode: 'hero',
      config: { model: 'volupte', taille: 'm', fonction: 'suspension', bois: 'chene', interieur: 'or', cable: 'lin' },
      label: 'Suspension volupte M en chêne. Au défilement, elle s’allume et projette sur le mur les ombres de ses lamelles.',
    });
    await scene.ready;

    const proxy = { light: 0, dusk: 0, orbit: 0, shift: 0 };
    let inHero = true;
    const header = () => setHeaderDusk(inHero && proxy.dusk > 0.42);
    const apply = () => {
      scene.set(proxy);
      hero.style.setProperty('--dusk', proxy.dusk.toFixed(3));
      header();
    };

    const timeline = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 0.8 },
      onUpdate: apply,
    });
    timeline
      .to(proxy, { orbit: 1, duration: 1 }, 0)
      .to(proxy, { light: 1, duration: 0.5, ease: 'power1.in' }, 0.06)
      .to(proxy, { dusk: 1, duration: 0.42, ease: 'power1.inOut' }, 0.1)
      .to(proxy, { shift: 1, duration: 0.3, ease: 'power2.inOut' }, 0.5)
      .to('[data-hero-hint]', { autoAlpha: 0, duration: 0.06 }, 0)
      .to('[data-hero-intro]', { autoAlpha: 0, y: -12, duration: 0.1 }, 0.03)
      .fromTo('[data-hero-signature]', { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.2, ease: 'power2.out' }, 0.6);

    ScrollTrigger.create({
      trigger: hero,
      start: 'top top',
      end: () => `bottom top+=${document.querySelector('[data-header]')?.offsetHeight ?? 72}`,
      onToggle: (self) => {
        inHero = self.isActive;
        header();
      },
    });

    scene.onContextLost = () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
      timeline.kill();
      scene.dispose();
      gsap.set('[data-hero-signature], [data-hero-intro]', { clearProps: 'all' });
      setStatic();
    };

    apply();
    requestAnimationFrame(() => hero.classList.add('is-ready'));
  } catch (error) {
    console.warn('3D indisponible, image fixe affichée.', error);
    scene?.dispose();
    setStatic();
  }
}
