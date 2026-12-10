import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, LatheGeometry, Vector2, Vector3 } from 'three';

/** Lissage léger des relevés puis interpolation Catmull-Rom : u (0 → 1) → rayon relatif. */
export function makeSampler(samples) {
  let s = samples.slice();
  for (let pass = 0; pass < 2; pass++) {
    const src = s.slice();
    for (let i = 1; i < src.length - 1; i++) s[i] = 0.25 * src[i - 1] + 0.5 * src[i] + 0.25 * src[i + 1];
  }
  const n = s.length - 1;
  return (u) => {
    const x = Math.min(Math.max(u, 0), 1) * n;
    const i = Math.min(Math.floor(x), n - 1);
    const t = x - i;
    const p0 = s[Math.max(i - 1, 0)], p1 = s[i], p2 = s[i + 1], p3 = s[Math.min(i + 2, n)];
    const t2 = t * t, t3 = t2 * t;
    return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
  };
}

/**
 * Lamelles de placage : des rubans de largeur constante posés sur la surface de révolution.
 * - Au ventre, elles sont à plat et laissent des jours (fill < 1).
 * - Vers les cols, la place manque : elles pivotent autour de leur axe et deviennent des ailettes,
 *   de sorte que leur projection tienne dans le pas disponible.
 * - L'angle d'hélice beta(u) donne la torsion.
 * Repère : y vers le haut, l'angle θ = 0 face à la caméra (+z), θ croît vers la droite (+x).
 */
export function buildSlatGeometry({ sil, H, rMax, N, fill, beta, sense, twistSign = 1, segments = 140, vRepeat = 2 }) {
  const w = (fill * 2 * Math.PI * rMax) / N;
  const M = segments;
  const du = 1 / M;
  const us = new Float64Array(M + 1);
  const ys = new Float64Array(M + 1);
  const Rc = new Float64Array(M + 1);
  const S = new Float64Array(M + 1);
  const alpha = new Float64Array(M + 1);
  const theta = new Float64Array(M + 1);

  for (let j = 0; j <= M; j++) {
    const u = j * du;
    const s = sil(u) * rMax;
    const b = beta(u);
    let R = s;
    let a = 0;
    for (let k = 0; k < 8; k++) {
      const pitch = (2 * Math.PI * R) / N;
      a = Math.acos(Math.min(1, (0.98 * pitch * Math.cos(b)) / w));
      R = s - 0.5 * w * Math.sin(a);
    }
    us[j] = u;
    ys[j] = (1 - u) * H;
    Rc[j] = R;
    S[j] = s;
    alpha[j] = sense(u) * a;
  }

  // Torsion : dθ/du = tan β · |dP/du| / R, intégrée par trapèzes.
  const rate = (j) => {
    const jm = Math.max(j - 1, 0), jp = Math.min(j + 1, M);
    const dR = (Rc[jp] - Rc[jm]) / ((jp - jm) * du);
    return (twistSign * Math.tan(beta(us[j])) * Math.hypot(dR, H)) / Rc[j];
  };
  let prev = rate(0);
  for (let j = 1; j <= M; j++) {
    const cur = rate(j);
    theta[j] = theta[j - 1] + 0.5 * (prev + cur) * du;
    prev = cur;
  }

  const count = N * (M + 1) * 2;
  const pos = new Float32Array(count * 3);
  const nor = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const idx = new Uint32Array(N * M * 6);
  const P = new Vector3(), Pa = new Vector3(), Pb = new Vector3();
  const t = new Vector3(), n = new Vector3(), b = new Vector3(), W = new Vector3(), O = new Vector3();
  const center = (out, j, phi) => {
    const th = phi + theta[j];
    return out.set(Rc[j] * Math.sin(th), ys[j], Rc[j] * Math.cos(th));
  };

  let v = 0, k = 0;
  for (let i = 0; i < N; i++) {
    const phi = (i / N) * Math.PI * 2;
    const first = v;
    for (let j = 0; j <= M; j++) {
      const jm = Math.max(j - 1, 0), jp = Math.min(j + 1, M);
      center(P, j, phi);
      t.subVectors(center(Pb, jp, phi), center(Pa, jm, phi)).normalize();
      const th = phi + theta[j];
      const dS = (S[jp] - S[jm]) / ((jp - jm) * du);
      n.set(H * Math.sin(th), dS, H * Math.cos(th)).normalize();
      b.crossVectors(n, t).normalize();
      const ca = Math.cos(alpha[j]), sa = Math.sin(alpha[j]);
      W.copy(b).multiplyScalar(ca).addScaledVector(n, sa);
      O.copy(b).multiplyScalar(-sa).addScaledVector(n, ca);
      for (let side = -1; side <= 1; side += 2) {
        pos[v * 3] = P.x + side * 0.5 * w * W.x;
        pos[v * 3 + 1] = P.y + side * 0.5 * w * W.y;
        pos[v * 3 + 2] = P.z + side * 0.5 * w * W.z;
        nor[v * 3] = O.x;
        nor[v * 3 + 1] = O.y;
        nor[v * 3 + 2] = O.z;
        uv[v * 2] = (i + (side > 0 ? 0.92 : 0.08)) / N;
        uv[v * 2 + 1] = us[j] * vRepeat + i * 0.37;
        v++;
      }
    }
    for (let j = 0; j < M; j++) {
      const A = first + j * 2, B = A + 1, C = A + 2, D = A + 3;
      idx.set([A, C, B, B, C, D], k);
      k += 6;
    }
  }

  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geo.setIndex(new Uint32BufferAttribute(idx, 1));
  geo.computeBoundingSphere();
  return { geometry: geo, width: w };
}

/** Anneau ou bandeau de placage qui épouse le profil entre ua et ub. Le fil du bois suit la circonférence. */
export function buildBandGeometry({ sil, H, rMax, ua, ub, offset = 0.0016, steps = 12, radial = 128 }) {
  const pts = [];
  for (let k = 0; k <= steps; k++) {
    const u = ub - ((ub - ua) * k) / steps; // du bas vers le haut : normales vers l'extérieur
    pts.push(new Vector2(sil(u) * rMax + offset, (1 - u) * H));
  }
  const geo = new LatheGeometry(pts, radial);
  const uvs = geo.attributes.uv;
  const around = Math.max(2, Math.round(rMax * 14));
  for (let i = 0; i < uvs.count; i++) {
    const a = uvs.getX(i), h = uvs.getY(i);
    uvs.setXY(i, 0.31 + h * 0.06, a * around);
  }
  return geo;
}
