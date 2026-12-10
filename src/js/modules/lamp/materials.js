import {
  CanvasTexture, Color, DoubleSide, MeshBasicMaterial, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, Vector3,
} from 'three';
import { FINISHES } from '../finishes.js';

/** Générateur pseudo-aléatoire déterministe : la même texture à chaque chargement. */
function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Texture de placage générée (en attendant des photos de placage) : fil du bois vertical,
 * raccord sans couture en hauteur, maillure pour le chêne.
 */
function woodTexture(key, anisotropy) {
  const spec = FINISHES.bois[key];
  const W = 512, H = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d');
  // Le canvas travaille en sRGB : les teintes hexadécimales s'utilisent telles quelles.
  g.fillStyle = spec.base;
  g.fillRect(0, 0, W, H);
  const rnd = random(key === 'chene' ? 7 : 19);
  const { dark, light } = spec;

  for (let i = 0; i < 40; i++) {
    g.fillStyle = rnd() < 0.5 ? rgbaS(dark, rnd() * 0.12) : rgbaS(light, rnd() * 0.12);
    g.fillRect(rnd() * W, 0, 6 + rnd() * 40, H);
  }
  for (let k = 0; k < 1100; k++) {
    const x0 = rnd() * W;
    const amp = 0.5 + rnd() * 3.5;
    const freq = 1 + Math.floor(rnd() * 3);
    const phase = rnd() * Math.PI * 2;
    g.strokeStyle = rnd() < 0.72 ? rgbaS(dark, 0.05 + rnd() * 0.16) : rgbaS(light, 0.05 + rnd() * 0.14);
    g.lineWidth = 0.35 + rnd() * 1.4;
    g.beginPath();
    for (let y = -16; y <= H + 16; y += 16) {
      const x = x0 + Math.sin((y / H) * Math.PI * 2 * freq + phase) * amp;
      if (y === -16) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }
  if (spec.rays) {
    for (let k = 0; k < 260; k++) {
      g.fillStyle = rgbaS(light, 0.08 + rnd() * 0.16);
      g.beginPath();
      g.ellipse(rnd() * W, rnd() * H, 0.6 + rnd() * 1.6, 3 + rnd() * 16, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

function rgbaS(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
}

/**
 * Matériau des lamelles : une seule surface, deux faces.
 * Face avant (extérieur) : le bois. Face arrière (intérieur) : la peinture nacrée.
 * Quand la lampe s'allume, le bois laisse passer une lueur chaude (le placage est très fin).
 */
function slatMaterial(map, envMap, uniforms) {
  const mat = new MeshStandardMaterial({ map, envMap, side: DoubleSide, roughness: 0.74, metalness: 0 });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uLight;
uniform vec3 uBulbView;
uniform vec3 uPaint;
uniform float uPaintRough;
uniform float uPaintMetal;
uniform float uPaintDirect;
uniform float uPaintAO;
uniform float uPaintGlow;
uniform float uWoodDirect;
uniform float uWoodGlow;
uniform float uGlowFalloff;`)
      .replace('#include <map_fragment>', `#include <map_fragment>
if ( ! gl_FrontFacing ) diffuseColor.rgb = uPaint;`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
if ( ! gl_FrontFacing ) { roughnessFactor = uPaintRough; metalnessFactor = uPaintMetal; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
vec3 toBulb = vViewPosition + uBulbView;
float glowFall = 1.0 / ( 1.0 + uGlowFalloff * dot( toBulb, toBulb ) );
totalEmissiveRadiance += gl_FrontFacing
  ? diffuseColor.rgb * vec3( 1.0, 0.62, 0.34 ) * ( uWoodGlow * uLight * glowFall )
  : diffuseColor.rgb * ( uPaintGlow * uLight * glowFall );`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
if ( gl_FrontFacing ) {
  reflectedLight.directDiffuse *= uWoodDirect;
  reflectedLight.directSpecular *= uWoodDirect;
} else {
  reflectedLight.directDiffuse *= uPaintDirect;
  reflectedLight.directSpecular *= uPaintDirect;
  reflectedLight.indirectDiffuse *= uPaintAO;
  reflectedLight.indirectSpecular *= uPaintAO;
}`);
  };
  mat.customProgramCacheKey = () => 'lairial-slat-v1';
  return mat;
}

export function createMaterials({ envMap, anisotropy = 4 }) {
  const uniforms = {
    uLight: { value: 0 },
    uBulbView: { value: new Vector3() },
    uPaint: { value: new Color() },
    uPaintRough: { value: 0.4 },
    uPaintMetal: { value: 0.3 },
    uPaintDirect: { value: 0.2 },
    uPaintAO: { value: 0.5 },
    uPaintGlow: { value: 0.9 },
    uWoodDirect: { value: 0.25 },
    uWoodGlow: { value: 0.6 },
    uGlowFalloff: { value: 40 },
  };
  const textures = { chene: woodTexture('chene', anisotropy), frene: woodTexture('frene', anisotropy) };
  const slat = slatMaterial(textures.chene, envMap, uniforms);
  const band = new MeshStandardMaterial({ map: textures.chene, envMap, side: DoubleSide, roughness: 0.72 });
  const metal = new MeshStandardMaterial({ color: '#A19C96', envMap, metalness: 0.9, roughness: 0.34 });
  const socket = new MeshStandardMaterial({ color: '#2A2522', envMap, metalness: 0.3, roughness: 0.5 });
  const cable = new MeshStandardMaterial({ color: FINISHES.cable.lin.swatch, envMap, roughness: 0.9 });
  const pavillonBlanc = new MeshStandardMaterial({ color: FINISHES.pavillon.blanc.swatch, envMap, roughness: 0.6 });
  const bulb = new MeshBasicMaterial({ color: '#D8D1C6' });
  const bulbOff = new Color('#D8D1C6');
  const bulbOn = new Color('#FFE2B8').multiplyScalar(6);
  const bandGlow = new Color();
  const lampMaterials = [slat, band, metal, socket, cable, pavillonBlanc];

  return {
    uniforms,
    slat, band, metal, socket, cable, bulb, pavillonBlanc,
    setFinish({ bois = 'chene', interieur = 'or', cable: cableKey = 'lin' }) {
      const map = textures[bois] ?? textures.chene;
      slat.map = map;
      band.map = map;
      const paint = FINISHES.interieur[interieur] ?? FINISHES.interieur.or;
      uniforms.uPaint.value.set(paint.color);
      uniforms.uPaintRough.value = paint.roughness;
      uniforms.uPaintMetal.value = paint.metalness;
      cable.color.set((FINISHES.cable[cableKey] ?? FINISHES.cable.lin).swatch);
      bandGlow.set((FINISHES.bois[bois] ?? FINISHES.bois.chene).base).multiply(new Color(1, 0.62, 0.34));
    },
    /** light : 0 → 1 ; ambient : intensité de l'éclairage de la pièce (baisse quand la pièce s'assombrit). */
    setLighting(light, ambient) {
      uniforms.uLight.value = light;
      for (const m of lampMaterials) m.envMapIntensity = ambient;
      band.emissive.copy(bandGlow).multiplyScalar(0.22 * light);
      bulb.color.copy(bulbOff).lerp(bulbOn, Math.min(1, light * 1.6));
    },
    dispose() {
      Object.values(textures).forEach((t) => t.dispose());
      [...lampMaterials, bulb].forEach((m) => m.dispose());
    },
  };
}
