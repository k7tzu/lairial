import { BoxGeometry, CylinderGeometry, Group, Mesh, SphereGeometry, Vector3 } from 'three';
import { DIMENSIONS, FEATURES, PROFILES } from './profiles.js';
import { buildBandGeometry, buildSlatGeometry, makeSampler } from './geometry.js';

/**
 * Assemble une lampe : lamelles, anneaux, bandeaux, plaque, douille, ampoule et câble.
 * L'origine du groupe est au centre du bas de la lampe ; y monte jusqu'à la hauteur H.
 */
export function buildLamp({ model = 'volupte', taille = 'm', fonction = 'suspension' }, mats, { cableLength = 4 } = {}) {
  const dims = DIMENSIONS[model]?.[taille] ?? DIMENSIONS.volupte.m;
  const feat = FEATURES[model] ?? FEATURES.volupte;
  const H = dims.h;
  const rMax = dims.d / 2;
  const sil = makeSampler((PROFILES[model] ?? PROFILES.volupte)[taille] ?? PROFILES.volupte.m);
  const group = new Group();
  const geometries = [];
  const add = (geometry, material, cast = true) => {
    geometries.push(geometry);
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = cast;
    group.add(mesh);
    return mesh;
  };

  const { geometry } = buildSlatGeometry({
    sil, H, rMax,
    N: feat.slats[taille] ?? 24,
    fill: feat.fill,
    beta: feat.beta,
    sense: feat.sense,
    twistSign: feat.twistSign,
    segments: taille === 'xl' ? 180 : 140,
  });
  add(geometry, mats.slat);

  for (const [ua, ub] of [...feat.rings, ...feat.bands]) {
    add(buildBandGeometry({ sil, H, rMax, ua, ub }), mats.band);
  }

  // Plaque métallique gravée, posée sur un bandeau.
  const [ta, tb] = feat.tag.band;
  const tagH = Math.min(feat.tag.h, (tb - ta) * H * 0.86);
  const tagW = tagH * (feat.tag.w / feat.tag.h);
  const tu = (ta + tb) / 2;
  const tr = sil(tu) * rMax + 0.0026;
  const tag = add(new BoxGeometry(tagW, tagH, 0.0012), mats.metal, false);
  tag.position.set(tr * Math.sin(feat.tag.angle), (1 - tu) * H, tr * Math.cos(feat.tag.angle));
  tag.rotation.y = feat.tag.angle;

  // Ampoule (verre clair), douille et câble textile.
  const bulbR = taille === 's' ? 0.026 : 0.03;
  const socketH = 0.055;
  // La douille reste à l'intérieur, sous la couronne, même pour la taille S.
  const bulbY = Math.min((1 - feat.bulb) * H, H - bulbR - socketH - 0.012);
  const bulb = add(new SphereGeometry(bulbR, 32, 16), mats.bulb, false);
  bulb.position.y = bulbY;
  const socket = add(new CylinderGeometry(0.017, 0.019, socketH, 24), mats.socket, false);
  socket.position.y = bulbY + bulbR + socketH / 2 - 0.004;
  const standing = fonction === 'lampe-a-poser';
  if (!standing) {
    const cable = add(new CylinderGeometry(0.0032, 0.0032, cableLength, 12), mats.cable, false);
    cable.position.y = socket.position.y + socketH / 2 + cableLength / 2;
  }

  return {
    group,
    size: { H, D: dims.d, rMax },
    bulb: new Vector3(0, bulbY, 0),
    standing,
    dispose() {
      geometries.forEach((g) => g.dispose());
    },
  };
}
