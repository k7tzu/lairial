/**
 * Faut-il afficher la 3D ? Une image fixe la remplace dans trois cas (brief §9) :
 * WebGL indisponible, appareil trop lent, ou préférence « réduire les animations ».
 * Pour la démonstration : ?3d=0 force l'image fixe, ?3d=1 force la 3D.
 */
const forced = new URLSearchParams(location.search).get('3d');

function hasWebGL2() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function can3D() {
  if (forced === '0') return { ok: false, reason: 'forced' };
  if (!hasWebGL2()) return { ok: false, reason: 'webgl' };
  if (forced === '1') return { ok: true, reason: 'forced' };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return { ok: false, reason: 'reduced-motion' };
  const memory = navigator.deviceMemory;
  const cores = navigator.hardwareConcurrency;
  const connection = navigator.connection;
  if ((memory && memory < 4) || (cores && cores < 4) || connection?.saveData) return { ok: false, reason: 'slow' };
  return { ok: true, reason: '' };
}

/** Résout la promesse quand l'élément approche de l'écran (chargement différé de la 3D). */
export function whenNear(el, rootMargin = '300px') {
  return new Promise((resolve) => {
    if (!('IntersectionObserver' in window)) return resolve();
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          resolve();
        }
      },
      { rootMargin },
    );
    io.observe(el);
  });
}
