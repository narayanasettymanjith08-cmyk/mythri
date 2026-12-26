import * as THREE from 'three';

/**
 * High-precision procedural lathe builder returning an exact vertex-count geometry
 * so the PET preform and finished bottle share identical topology for GPU morphing.
 */
function sampleProfileLathe(
  points: THREE.Vector2[],
  radialSegments: number
): { positions: Float32Array; normals: Float32Array; uvs: Float32Array; indices: Uint32Array } {
  const geo = new THREE.LatheGeometry(points, radialSegments);
  geo.computeVertexNormals();

  const posAttr = geo.getAttribute('position') as THREE.BufferAttribute;
  const normAttr = geo.getAttribute('normal') as THREE.BufferAttribute;
  const uvAttr = geo.getAttribute('uv') as THREE.BufferAttribute;
  const idxAttr = geo.getIndex();

  const positions = new Float32Array(posAttr.array);
  const normals = new Float32Array(normAttr.array);
  const uvs = new Float32Array(uvAttr.array);
  const indices = idxAttr
    ? new Uint32Array(idxAttr.array)
    : Uint32Array.from({ length: posAttr.count }, (_, i) => i);

  geo.dispose();
  return { positions, normals, uvs, indices };
}

function buildBottle1LPoints(samples = 84): THREE.Vector2[] {
  // Total height ~3.25 units, neck top at y = +1.62, base at y = -1.62
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples; // 0 = base center, 1 = neck lip top
    let y = -1.62;
    let r = 0.002;

    if (t <= 0.08) {
      // Slightly domed petaloid-inspired base center to heel
      const u = t / 0.08;
      r = Math.pow(u, 0.85) * 0.48;
      y = -1.56 - Math.sin(u * Math.PI * 0.88) * 0.065;
    } else if (t <= 0.14) {
      // Rounded lower heel curve
      const u = (t - 0.08) / 0.06;
      const angle = -Math.PI * 0.5 + u * Math.PI * 0.5;
      r = 0.48 + Math.cos(angle) * 0.09;
      y = -1.49 + Math.sin(angle) * 0.14;
    } else if (t <= 0.34) {
      // Lower skirt with 2 crisp structural ribs
      const u = (t - 0.14) / 0.2;
      y = -1.35 + u * 0.72;
      const rib1 = Math.sin(u * Math.PI * 4) * 0.018;
      const baseTaper = THREE.MathUtils.lerp(0.57, 0.555, u);
      r = baseTaper + rib1;
    } else if (t <= 0.52) {
      // Ergonomic sculpted waist grip
      const u = (t - 0.34) / 0.18;
      y = -0.63 + u * 0.62;
      const waist = Math.sin(u * Math.PI) * 0.055;
      const fineGroove = Math.sin(u * Math.PI * 8) * 0.009;
      r = 0.555 - waist + fineGroove;
    } else if (t <= 0.66) {
      // Upper label panel (smooth cylindrical crystal window)
      const u = (t - 0.52) / 0.14;
      y = -0.01 + u * 0.55;
      const upperRib = u > 0.82 ? -Math.sin(((u - 0.82) / 0.18) * Math.PI) * 0.014 : 0;
      r = 0.558 + upperRib;
    } else if (t <= 0.82) {
      // Graceful arched bottle shoulder
      const u = (t - 0.66) / 0.16;
      const ease = 1 - Math.pow(1 - u, 1.85);
      y = 0.54 + u * 0.66;
      r = THREE.MathUtils.lerp(0.558, 0.22, ease);
      // Slight convex shoulder fullness
      r += Math.sin(u * Math.PI) * 0.042;
    } else if (t <= 0.86) {
      // Neck collar transition & prominent support ledge ring
      const u = (t - 0.82) / 0.04;
      y = 1.2 + u * 0.12;
      if (u < 0.45) {
        r = 0.215;
      } else if (u < 0.72) {
        r = 0.275; // molded neck support ring
      } else {
        r = 0.21;
      }
    } else if (t <= 0.965) {
      // Threaded neck finish
      const u = (t - 0.86) / 0.105;
      y = 1.32 + u * 0.27;
      const thread = Math.sin(u * Math.PI * 6) * 0.012;
      r = 0.205 + thread;
    } else {
      // Top rim bevel inward slightly so lip feels solid
      const u = (t - 0.965) / 0.035;
      y = 1.59 + Math.sin(u * Math.PI * 0.5) * 0.025;
      r = THREE.MathUtils.lerp(0.205, 0.165, u);
    }

    pts.push(new THREE.Vector2(Math.max(0.002, r), y));
  }
  return pts;
}

function buildPreformPoints(samples = 84): THREE.Vector2[] {
  // Identical neck top position (y = +1.20 .. +1.615) so the neck stays anchored rigid during blow-mold morph!
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    let y = 0.2;
    let r = 0.002;

    if (t <= 0.14) {
      // Classic hemispherical preform tip
      const u = t / 0.14;
      const angle = u * Math.PI * 0.5;
      r = Math.sin(angle) * 0.185;
      y = 0.36 - Math.cos(angle) * 0.21;
    } else if (t <= 0.66) {
      // Compact thick cylindrical preform shaft tapering slightly upward
      const u = (t - 0.14) / 0.52;
      y = 0.36 + u * 0.64;
      r = THREE.MathUtils.lerp(0.185, 0.208, u);
    } else if (t <= 0.82) {
      // Preform neck transition taper
      const u = (t - 0.66) / 0.16;
      y = 1.0 + u * 0.2;
      r = THREE.MathUtils.lerp(0.208, 0.215, u);
    } else if (t <= 0.86) {
      // EXACT matching support ledge ring
      const u = (t - 0.82) / 0.04;
      y = 1.2 + u * 0.12;
      if (u < 0.45) {
        r = 0.215;
      } else if (u < 0.72) {
        r = 0.275;
      } else {
        r = 0.21;
      }
    } else if (t <= 0.965) {
      // EXACT matching threaded neck finish
      const u = (t - 0.86) / 0.105;
      y = 1.32 + u * 0.27;
      const thread = Math.sin(u * Math.PI * 6) * 0.012;
      r = 0.205 + thread;
    } else {
      const u = (t - 0.965) / 0.035;
      y = 1.59 + Math.sin(u * Math.PI * 0.5) * 0.025;
      r = THREE.MathUtils.lerp(0.205, 0.165, u);
    }

    pts.push(new THREE.Vector2(Math.max(0.002, r), y));
  }
  return pts;
}

/**
 * Returns a BufferGeometry whose base shape is the finished 1L PET bottle,
 * with morphTarget[0] = thick PET preform.
 * Influence 1.0 => Preform, Influence 0.0 => Finished Bottle.
 */
export function createBottleMorphGeometry(radialSegments = 64): THREE.BufferGeometry {
  const samples = 84;
  const bottle = sampleProfileLathe(buildBottle1LPoints(samples), radialSegments);
  const preform = sampleProfileLathe(buildPreformPoints(samples), radialSegments);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(bottle.positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(bottle.normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(bottle.uvs, 2));
  geo.setIndex(new THREE.BufferAttribute(bottle.indices, 1));

  geo.morphAttributes.position = [new THREE.BufferAttribute(preform.positions, 3)];
  geo.morphAttributes.normal = [new THREE.BufferAttribute(preform.normals, 3)];
  geo.morphTargetsRelative = false;
  geo.computeBoundingSphere();
  return geo;
}

/** Compact ergonomic 500 ML PET bottle silhouette */
export function create500mlBottleGeometry(radialSegments = 56): THREE.BufferGeometry {
  const samples = 76;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    let y = -1.18;
    let r = 0.002;

    if (t <= 0.08) {
      const u = t / 0.08;
      r = Math.pow(u, 0.85) * 0.42;
      y = -1.13 - Math.sin(u * Math.PI * 0.88) * 0.05;
    } else if (t <= 0.14) {
      const u = (t - 0.08) / 0.06;
      const angle = -Math.PI * 0.5 + u * Math.PI * 0.5;
      r = 0.42 + Math.cos(angle) * 0.08;
      y = -1.07 + Math.sin(angle) * 0.12;
    } else if (t <= 0.36) {
      const u = (t - 0.14) / 0.22;
      y = -0.95 + u * 0.54;
      r = 0.5 + Math.sin(u * Math.PI * 6) * 0.015;
    } else if (t <= 0.56) {
      // Compact pinched middle grip
      const u = (t - 0.36) / 0.2;
      y = -0.41 + u * 0.48;
      r = 0.495 - Math.sin(u * Math.PI) * 0.062 + Math.sin(u * Math.PI * 6) * 0.008;
    } else if (t <= 0.69) {
      const u = (t - 0.56) / 0.13;
      y = 0.07 + u * 0.32;
      r = 0.5 + Math.sin(u * Math.PI) * 0.006;
    } else if (t <= 0.83) {
      const u = (t - 0.69) / 0.14;
      const ease = 1 - Math.pow(1 - u, 1.9);
      y = 0.39 + u * 0.49;
      r = THREE.MathUtils.lerp(0.5, 0.21, ease) + Math.sin(u * Math.PI) * 0.036;
    } else if (t <= 0.87) {
      const u = (t - 0.83) / 0.04;
      y = 0.88 + u * 0.095;
      r = u < 0.45 ? 0.205 : u < 0.72 ? 0.26 : 0.198;
    } else if (t <= 0.965) {
      const u = (t - 0.87) / 0.095;
      y = 0.975 + u * 0.21;
      r = 0.196 + Math.sin(u * Math.PI * 6) * 0.011;
    } else {
      const u = (t - 0.965) / 0.035;
      y = 1.185 + Math.sin(u * Math.PI * 0.5) * 0.02;
      r = THREE.MathUtils.lerp(0.196, 0.158, u);
    }
    pts.push(new THREE.Vector2(Math.max(0.002, r), y));
  }
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

/** Balanced 1 Litre PET bottle geometry */
export function create1lBottleGeometry(radialSegments = 56): THREE.BufferGeometry {
  const geo = new THREE.LatheGeometry(buildBottle1LPoints(84), radialSegments);
  geo.computeVertexNormals();
  return geo;
}

/** Wide-body 20 Litre PET water dispenser jar with structural strengthening ribs */
export function create20lJarGeometry(radialSegments = 64): THREE.BufferGeometry {
  const samples = 92;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    let y = -1.6;
    let r = 0.002;

    if (t <= 0.08) {
      // Wide stable dispenser base with slight recessed center
      const u = t / 0.08;
      r = u * 0.84;
      y = -1.56 - Math.sin(u * Math.PI * 0.85) * 0.04;
    } else if (t <= 0.13) {
      const u = (t - 0.08) / 0.05;
      const angle = -Math.PI * 0.5 + u * Math.PI * 0.5;
      r = 0.84 + Math.cos(angle) * 0.11;
      y = -1.49 + Math.sin(angle) * 0.14;
    } else if (t <= 0.68) {
      // Iconic wide jar barrel with 4 deep structural hoop ribs
      const u = (t - 0.13) / 0.55;
      y = -1.35 + u * 1.9;
      const ribCenters = [0.16, 0.4, 0.64, 0.88];
      let indent = 0;
      for (const c of ribCenters) {
        const d = (u - c) / 0.052;
        if (Math.abs(d) < 1) {
          indent += Math.pow(Math.cos(d * Math.PI * 0.5), 2) * 0.068;
        }
      }
      r = 0.95 - indent;
    } else if (t <= 0.84) {
      // Classic rounded jar shoulder curving smoothly into collar
      const u = (t - 0.68) / 0.16;
      const ease = Math.sin(u * Math.PI * 0.5);
      y = 0.55 + u * 0.62;
      r = THREE.MathUtils.lerp(0.95, 0.34, Math.pow(ease, 1.35)) + Math.sin(u * Math.PI) * 0.09;
    } else if (t <= 0.90) {
      // Sturdy wide jar collar and molded lip flange
      const u = (t - 0.84) / 0.06;
      y = 1.17 + u * 0.24;
      r = u < 0.3 ? 0.33 : u < 0.5 ? 0.385 : u < 0.8 ? 0.315 : 0.355;
    } else if (t <= 0.97) {
      const u = (t - 0.9) / 0.07;
      y = 1.41 + u * 0.22;
      r = 0.31 + Math.sin(u * Math.PI * 4) * 0.012;
    } else {
      const u = (t - 0.97) / 0.03;
      y = 1.63 + Math.sin(u * Math.PI * 0.5) * 0.02;
      r = THREE.MathUtils.lerp(0.31, 0.24, u);
    }

    pts.push(new THREE.Vector2(Math.max(0.002, r), y));
  }
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

/** Knurled screw cap geometry with real vertical ridges catching specular highlights */
export function createRibbedCapGeometry(
  radius = 0.228,
  height = 0.24,
  ribs = 36
): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(radius * 0.96, radius, height, ribs * 2, 10, false);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const radial = Math.hypot(v.x, v.z);
    if (radial > radius * 0.72) {
      const angle = Math.atan2(v.z, v.x);
      // Slight rounded crown at top, ridges across vertical grip band
      const yNorm = (v.y + height * 0.5) / height;
      const inGrip = yNorm > 0.14 && yNorm < 0.88 ? 1 : 0;
      const knurl = inGrip * Math.pow(Math.abs(Math.sin(angle * ribs * 0.5)), 2) * (radius * 0.048);
      const topBevel = yNorm > 0.9 ? (yNorm - 0.9) * -0.35 * radius : 0;
      const scale = (radial + knurl + topBevel) / radial;
      v.x *= scale;
      v.z *= scale;
      pos.setXYZ(i, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/** Generates a soft radial glass-caustic studio floor projection texture (no external image needed) */
export function createCausticTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const c = size / 2;
  ctx.clearRect(0, 0, size, size);

  // Soft cool ambient shadow
  const shadow = ctx.createRadialGradient(c, c, size * 0.04, c, c, size * 0.44);
  shadow.addColorStop(0, 'rgba(18, 59, 84, 0.22)');
  shadow.addColorStop(0.45, 'rgba(18, 59, 84, 0.09)');
  shadow.addColorStop(0.75, 'rgba(54, 184, 200, 0.05)');
  shadow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = shadow;
  ctx.fillRect(0, 0, size, size);

  // Crisp refractive teal-white inner caustic ring
  const ring = ctx.createRadialGradient(c, c, size * 0.14, c, c, size * 0.26);
  ring.addColorStop(0, 'rgba(255, 255, 255, 0)');
  ring.addColorStop(0.42, 'rgba(255, 255, 255, 0.55)');
  ring.addColorStop(0.62, 'rgba(54, 184, 200, 0.24)');
  ring.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = ring;
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric ripple line
  ctx.strokeStyle = 'rgba(234, 245, 247, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(c, c, size * 0.205, 0, Math.PI * 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/** Creates a shared studio-calibrated physical PET material (high-clarity refractive glass-like plastic) */
export function createPetPhysicalMaterial(options?: {
  attenuationColor?: string;
  attenuationDistance?: number;
  thickness?: number;
  transmission?: number;
}): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#EBF7FB'),
    transmission: options?.transmission ?? 0.94,
    opacity: 1,
    transparent: true,
    roughness: 0.045,
    metalness: 0,
    ior: 1.57, // True optical refractive index of PET resin
    thickness: options?.thickness ?? 0.26,
    attenuationColor: new THREE.Color(options?.attenuationColor ?? '#7AC7DB'),
    attenuationDistance: options?.attenuationDistance ?? 2.1,
    clearcoat: 1,
    clearcoatRoughness: 0.035,
    specularIntensity: 1,
    specularColor: new THREE.Color('#FFFFFF'),
    envMapIntensity: 1.45,
    reflectivity: 0.92,
  });
}

/** Optimized non-transmission glossy clear PET material for instanced production rows (3 draw calls total!) */
export function createInstancedPetMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#BFE4F2'),
    transparent: true,
    opacity: 0.44,
    roughness: 0.055,
    metalness: 0.14,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    reflectivity: 0.95,
    envMapIntensity: 2.3,
    depthWrite: false,
  });
}
