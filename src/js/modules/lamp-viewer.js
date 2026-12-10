import { LampScene } from './lamp/scene.js';

const NAMES = {
  bois: { chene: 'chêne', frene: 'frêne' },
  fonction: {
    suspension: 'suspension',
    'lampe-a-poser': 'lampe à poser',
    'suspension-de-chevet': 'suspension de chevet',
    'suspension-deportee': 'suspension déportée',
    'suspension-avec-prise': 'suspension avec prise',
  },
  cable: { lin: 'lin', noir: 'noir', 'jaune-orange': 'jaune orangé' },
};

function describe(c, on) {
  return `Vue 3D de ${c.model} ${c.taille.toUpperCase()} en ${NAMES.fonction[c.fonction] ?? c.fonction}, ${NAMES.bois[c.bois] ?? c.bois}, intérieur ${c.interieur}, câble ${NAMES.cable[c.cable] ?? c.cable}, lampe ${on ? 'allumée' : 'éteinte'}.`;
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * Visionneuse du configurateur : la lampe tourne au glisser (souris ou doigt),
 * un bouton l'allume pour montrer ses ombres sur le mur.
 */
export function mountViewer(stage, config, { lightButton, hint } = {}) {
  let cfg = { ...config };
  let on = false;
  const scene = new LampScene(stage, { mode: 'viewer', config: cfg, label: describe(cfg, false) });
  const ready = scene.ready.then(() => stage.classList.add('is-ready'));

  // Rotation au glisser, avec un peu d'inertie
  let drag = null;
  let velocity = 0;
  let inertia = 0;
  const spinBy = (delta) => scene.set({ spin: scene.state.spin + delta });
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    cancelAnimationFrame(inertia);
    drag = { x: e.clientX, t: performance.now() };
    velocity = 0;
    stage.setPointerCapture(e.pointerId);
    stage.classList.add('is-dragging');
    hint?.classList.add('is-done');
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const now = performance.now();
    const dx = e.clientX - drag.x;
    spinBy(dx * 0.009);
    velocity = (dx * 0.009) / Math.max(8, now - drag.t);
    drag = { x: e.clientX, t: now };
  });
  const release = () => {
    if (!drag) return;
    drag = null;
    stage.classList.remove('is-dragging');
    let v = velocity * 16;
    const step = () => {
      if (Math.abs(v) < 0.0004) return;
      spinBy(v);
      v *= 0.93;
      inertia = requestAnimationFrame(step);
    };
    inertia = requestAnimationFrame(step);
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);

  // Allumer / éteindre
  let tween = 0;
  const fade = (to) => {
    cancelAnimationFrame(tween);
    const from = scene.state.light;
    const start = performance.now();
    const duration = 900;
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const k = from + (to - from) * ease(t);
      scene.set({ light: k, dusk: k * 0.82 });
      if (t < 1) tween = requestAnimationFrame(step);
    };
    tween = requestAnimationFrame(step);
  };
  lightButton?.addEventListener('click', () => {
    on = !on;
    lightButton.setAttribute('aria-pressed', String(on));
    lightButton.textContent = on ? 'Éteindre la lampe' : 'Allumer la lampe';
    stage.closest('[data-pane]')?.classList.toggle('is-lit', on);
    scene.setLabel(describe(cfg, on));
    fade(on ? 1 : 0);
  });

  scene.onContextLost = () => stage.dispatchEvent(new CustomEvent('lairial:3d-lost', { bubbles: true }));

  return {
    scene,
    ready,
    setConfig(next) {
      cfg = { ...cfg, ...next };
      scene.setConfig(cfg);
      scene.setLabel(describe(cfg, on));
    },
    dispose() {
      cancelAnimationFrame(inertia);
      cancelAnimationFrame(tween);
      scene.dispose();
    },
  };
}
