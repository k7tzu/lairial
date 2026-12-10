import {
  CanvasTexture, Color, Mesh, MeshBasicMaterial, MeshLambertMaterial, NeutralToneMapping, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Scene, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createMaterials } from './materials.js';
import { buildLamp } from './lamp.js';
import { DIMENSIONS } from './profiles.js';

const LIGHT_COLOR = '#FFB46A'; // ampoule à filament, environ 2 700 K
const WALL_ALBEDO = '#F2DEC6'; // teinte du mur sous la lumière de la lampe
const LIGHT_GAIN = 3.2; // intensité proportionnelle au carré de la distance au mur : même éclat pour S, M et XL
const lerp = (a, b, t) => a + (b - a) * t;
// Rend la main au navigateur (affichage, saisie) entre deux étapes coûteuses.
const yieldToMain = () =>
  globalThis.scheduler?.yield ? globalThis.scheduler.yield() : new Promise((resolve) => setTimeout(resolve, 0));

function contactShadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(42,26,18,0.32)');
  grad.addColorStop(0.5, 'rgba(42,26,18,0.1)');
  grad.addColorStop(1, 'rgba(42,26,18,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/**
 * Scène commune à l'accueil (mode « hero ») et au configurateur (mode « viewer ») :
 * une lampe, une ampoule qui porte l'ombre des lamelles sur un mur, rendu à la demande.
 * Le mur est émissif et non tone-mappé : éteint, il a exactement la couleur de la page.
 * La scène se construit en arrière-plan : `ready` se résout après le premier rendu.
 */
export class LampScene {
  constructor(container, { mode = 'viewer', config = {}, background = '#ECE6DC', dusk = '#2B211B', label = '' } = {}) {
    this.container = container;
    this.mode = mode;
    this.config = { model: 'volupte', taille: 'm', fonction: 'suspension', bois: 'chene', interieur: 'or', cable: 'lin', ...config };
    this.state = { light: 0, dusk: 0, orbit: 0, shift: 0, spin: 0 };
    this.bg = new Color(background);
    this.duskColor = new Color(dusk);
    this.mobile = matchMedia('(max-width: 47.99em)').matches;
    this.distance = null;
    this.targetDistance = 1;
    this.shadowDirty = true;
    this.width = 0;
    this.height = 0;

    const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.mobile ? 1.5 : 2));
    renderer.toneMapping = NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.setClearColor(this.bg);
    this.renderer = renderer;
    const canvas = renderer.domElement;
    canvas.className = 'lamp-canvas';
    canvas.setAttribute('role', 'img');
    if (label) canvas.setAttribute('aria-label', label);
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.onContextLost?.();
    });
    container.append(canvas);

    this.scene = new Scene();
    this.camera = new PerspectiveCamera(mode === 'hero' ? 30 : 24, 1, 0.02, 80);

    this.wallMaterial = new MeshLambertMaterial({ color: WALL_ALBEDO, emissive: this.bg.clone(), toneMapped: false });
    this.wall = new Mesh(new PlaneGeometry(80, 80), this.wallMaterial);
    this.wall.receiveShadow = true;
    this.scene.add(this.wall);

    this.contact = new Mesh(
      new PlaneGeometry(1, 1),
      new MeshBasicMaterial({ map: contactShadowTexture(), transparent: true, depthWrite: false, toneMapped: false }),
    );
    this.contact.rotation.x = -Math.PI / 2;
    this.contact.visible = false;
    this.scene.add(this.contact);

    this.light = new PointLight(LIGHT_COLOR, 0, 0, 2);
    this.light.castShadow = true;
    // Carte d'ombre volontairement modeste + filtrage PCF large : des ombres douces mais nettes.
    this.light.shadow.mapSize.set(512, 512);
    this.light.shadow.radius = 9;
    this.light.shadow.bias = -0.0004;
    this.light.shadow.camera.near = 0.015;
    this.light.shadow.camera.far = 14;
    this.scene.add(this.light);

    this.bulbWorld = new Vector3();
    this.target = new Vector3();
    this.lamp = null;
    this.materials = null;
    this.isReady = false;
    this.ready = this.init();
  }

  /**
   * Construction par étapes, en rendant la main entre chacune : environnement, matières et géométrie,
   * puis compilation des shaders en parallèle (KHR_parallel_shader_compile) plutôt qu'au premier rendu.
   * Le fil principal n'est jamais bloqué longtemps, même sur un téléphone.
   */
  async init() {
    await yieldToMain();
    const pmrem = new PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.envMap = pmrem.fromScene(room, 0.04).texture;
    room.dispose?.();
    pmrem.dispose();
    await yieldToMain();
    if (this.disposed) return this;

    this.materials = createMaterials({ envMap: this.envMap, anisotropy: Math.min(8, this.renderer.capabilities.getMaxAnisotropy()) });
    this.rebuild();
    await yieldToMain();
    if (this.disposed) return this;

    this.resize();
    this.placeCamera();
    await this.renderer.compileAsync(this.scene, this.camera);
    if (this.disposed) return this;

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);
    this.isReady = true;
    this.resize();
    this.render();
    return this;
  }

  rebuild() {
    if (this.lamp) {
      this.scene.remove(this.lamp.group);
      this.lamp.dispose();
    }
    this.lamp = buildLamp(this.config, this.materials);
    this.materials.setFinish(this.config);
    this.scene.add(this.lamp.group);
    const { H, rMax } = this.lamp.size;
    this.lamp.group.position.set(0, -H / 2, 0);
    this.lamp.group.rotation.y = this.state.spin;
    this.lamp.group.updateMatrixWorld(true);
    this.bulbWorld.copy(this.lamp.bulb).applyMatrix4(this.lamp.group.matrixWorld);
    this.light.position.copy(this.bulbWorld);
    this.wallDistance = rMax + Math.max(0.2, rMax * 0.85);
    this.wall.position.set(0, 0, -this.wallDistance);
    this.contact.visible = this.lamp.standing;
    this.contact.position.set(0, -H / 2 + 0.0008, 0);
    this.contact.scale.set(rMax * 3.2, rMax * 3.2, 1);
    this.renderer.shadowMap.needsUpdate = true;
    this.shadowDirty = false;
    this.fit();
  }

  setConfig(config) {
    const prev = this.config;
    this.config = { ...prev, ...config };
    if (!this.materials) return; // pas encore construite : init() utilisera cette configuration
    if (['model', 'taille', 'fonction'].some((k) => prev[k] !== this.config[k])) this.rebuild();
    else this.materials.setFinish(this.config);
    this.invalidate();
  }

  /** light, dusk, orbit (0 → 1) et spin (radians). */
  set(partial) {
    if ('spin' in partial && partial.spin !== this.state.spin) {
      if (this.lamp) this.lamp.group.rotation.y = partial.spin;
      this.shadowDirty = true;
    }
    Object.assign(this.state, partial);
    this.invalidate();
  }

  setLabel(label) {
    this.renderer.domElement.setAttribute('aria-label', label);
  }

  resize() {
    const r = this.container.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    if (w === this.width && h === this.height) return;
    this.width = w;
    this.height = h;
    this.renderer.setSize(w, h, false);
    this.fit();
  }

  fit() {
    if (!this.lamp || !this.width) return;
    const aspect = this.width / this.height;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    const tanV = Math.tan((this.camera.fov * Math.PI) / 360);
    const { H, D } = this.lamp.size;
    const fitFor = (h, d, fillH, fillW) => Math.max(h / 2 / (fillH * tanV), d / 2 / (fillW * tanV * aspect));
    if (this.mode === 'hero') {
      const portrait = aspect < 0.8;
      this.targetDistance = fitFor(H, D, portrait ? 0.28 : 0.4, portrait ? 0.54 : 0.5);
    } else {
      // Le configurateur garde une idée de l'échelle : S paraît plus petite que XL, sans devenir minuscule.
      const big = DIMENSIONS[this.config.model]?.xl ?? { h: H, d: D };
      const ratio = Math.max(H, D) / Math.max(big.h, big.d);
      this.targetDistance = Math.max(fitFor(big.h, big.d, 0.7, 0.76) * ratio ** 0.55, fitFor(H, D, 0.7, 0.76));
    }
    if (this.distance === null || this.mode === 'hero') this.distance = this.targetDistance;
    this.invalidate();
  }

  placeCamera() {
    const { orbit, shift } = this.state;
    const { H } = this.lamp.size;
    const aspect = this.width / this.height;
    let az = 0;
    let el = 0.09;
    this.target.set(0, 0, 0);
    if (this.mode === 'hero') {
      az = lerp(-0.28, 0.16, orbit);
      el = lerp(0.15, 0.04, orbit);
      // shift : la lampe glisse vers la droite (ou vers le haut en portrait) pour laisser place à la signature.
      const tanV = Math.tan((this.camera.fov * Math.PI) / 360);
      if (aspect >= 1.05) {
        this.target.y = -H * 0.16;
        this.target.x = -shift * this.distance * tanV * aspect * 0.44;
      } else {
        this.target.y = -H * 0.5 - shift * this.distance * tanV * 0.12;
      }
    }
    const d = this.distance;
    this.camera.position.set(
      this.target.x + d * Math.sin(az) * Math.cos(el),
      this.target.y + d * Math.sin(el),
      this.target.z + d * Math.cos(az) * Math.cos(el),
    );
    this.camera.lookAt(this.target);
    this.camera.updateMatrixWorld();
  }

  invalidate() {
    if (this.raf || this.disposed || !this.isReady) return;
    this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      this.render();
    });
  }

  render() {
    if (this.disposed || !this.isReady || !this.width) return;
    const { light, dusk } = this.state;
    let animating = false;
    if (Math.abs(this.distance - this.targetDistance) > 1e-4) {
      this.distance += (this.targetDistance - this.distance) * 0.16;
      animating = true;
    }
    this.placeCamera();
    this.light.intensity = light * LIGHT_GAIN * this.wallDistance ** 2;
    this.wallMaterial.emissive.copy(this.bg).lerp(this.duskColor, dusk);
    this.materials.setLighting(light, lerp(1, 0.16, dusk));
    this.materials.uniforms.uBulbView.value.copy(this.bulbWorld).applyMatrix4(this.camera.matrixWorldInverse);
    if (this.shadowDirty && light > 0.001) {
      this.renderer.shadowMap.needsUpdate = true;
      this.shadowDirty = false;
    }
    this.renderer.render(this.scene, this.camera);
    if (animating) this.invalidate();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObserver?.disconnect();
    this.lamp?.dispose();
    this.materials?.dispose();
    this.wall.geometry.dispose();
    this.wallMaterial.dispose();
    this.contact.geometry.dispose();
    this.contact.material.map.dispose();
    this.contact.material.dispose();
    this.envMap?.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
