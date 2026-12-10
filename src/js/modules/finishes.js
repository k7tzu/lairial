/**
 * Finitions : teintes des pastilles du configurateur et des matériaux 3D.
 * Bois et intérieurs or, orange, noir : relevés sur les packshots.
 * Rose et bleu : aucun visuel disponible, teintes estimées [à confirmer].
 */
export const FINISHES = {
  bois: {
    chene: { swatch: '#C99A5E', base: '#C99A5E', dark: '#9C6E3A', light: '#E2BC86', rays: true },
    frene: { swatch: '#E9C38D', base: '#E9C38D', dark: '#C99D63', light: '#F7DFB6', rays: false },
  },
  interieur: {
    or: { swatch: '#C9A456', color: '#C9A456', roughness: 0.36, metalness: 0.55 },
    orange: { swatch: '#D2582A', color: '#D2582A', roughness: 0.45, metalness: 0.2 },
    noir: { swatch: '#1F1B19', color: '#1F1B19', roughness: 0.42, metalness: 0.35 },
    rose: { swatch: '#D99A9C', color: '#D99A9C', roughness: 0.45, metalness: 0.2 },
    bleu: { swatch: '#89A7C7', color: '#89A7C7', roughness: 0.45, metalness: 0.2 },
  },
  cable: {
    lin: { swatch: '#D2B088' },
    noir: { swatch: '#1E1C1B' },
    'jaune-orange': { swatch: '#EBA925' },
  },
  pavillon: {
    blanc: { swatch: '#F4F1EC' },
    'chene-tourne-main': { swatch: '#C99A5E' },
  },
};
