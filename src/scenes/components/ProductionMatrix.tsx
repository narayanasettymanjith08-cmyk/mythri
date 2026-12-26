import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  create1lBottleGeometry,
  createInstancedPetMaterial,
  createRibbedCapGeometry,
} from '../geometry/bottleProfiles';
import { lerp, scrollState, smoothstep } from '../../utils/scrollState';

interface ProductionMatrixProps {
  isMobile: boolean;
  reducedMotion: boolean;
}

/**
 * Scene 3: "Consistency in Every Bottle."
 * GPU-instanced bottle rows (ONE draw call for all bodies, ONE for all caps, ONE for all rings).
 * Desktop: 5 columns x 12 rows = 60 bottles. Mobile: 4 columns x 6 rows = 24 bottles.
 */
export function ProductionMatrix({ isMobile, reducedMotion }: ProductionMatrixProps) {
  const cols = isMobile ? 4 : 5;
  const rows = isMobile ? 6 : 12;
  const count = cols * rows;

  const groupRef = useRef<THREE.Group>(null);
  const bodiesRef = useRef<THREE.InstancedMesh>(null);
  const capsRef = useRef<THREE.InstancedMesh>(null);
  const ringsRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const { bodyGeo, capGeo, ringGeo, bodyMat, capMat, ringMat, layout } = useMemo(() => {
    const bGeo = create1lBottleGeometry(isMobile ? 22 : 30);
    const cGeo = createRibbedCapGeometry(0.228, 0.24, isMobile ? 16 : 22);
    const rGeo = new THREE.TorusGeometry(0.228, 0.022, 8, isMobile ? 18 : 26);

    const bMat = createInstancedPetMaterial();
    const cMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#134E6B'),
      roughness: 0.3,
      metalness: 0.08,
      clearcoat: 0.55,
      transparent: true,
      opacity: 0,
    });
    const rkMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#36B8C8'),
      roughness: 0.28,
      metalness: 0.08,
      transparent: true,
      opacity: 0,
    });

    const spacingX = isMobile ? 1.48 : 1.72;
    const spacingZ = isMobile ? 1.95 : 2.15;
    const items: Array<{ x: number; z: number; row: number; col: number; dist: number; phase: number }> = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c - (cols - 1) / 2) * spacingX;
        const z = -r * spacingZ;
        const dist = Math.hypot(c - (cols - 1) / 2, r * 0.55);
        items.push({ x, z, row: r, col: c, dist, phase: (c * 0.7 + r * 0.45) });
      }
    }

    return {
      bodyGeo: bGeo,
      capGeo: cGeo,
      ringGeo: rGeo,
      bodyMat: bMat,
      capMat: cMat,
      ringMat: rkMat,
      layout: items,
    };
  }, [cols, rows, isMobile]);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      capGeo.dispose();
      ringGeo.dispose();
      bodyMat.dispose();
      capMat.dispose();
      ringMat.dispose();
    };
  }, [bodyGeo, capGeo, ringGeo, bodyMat, capMat, ringMat]);

  useFrame((state) => {
    const grp = groupRef.current;
    const bodies = bodiesRef.current;
    const caps = capsRef.current;
    const rings = ringsRef.current;
    if (!grp || !bodies || !caps || !rings) return;

    const p = scrollState.production;
    const fadeIn = smoothstep(0.02, 0.24, p);
    const fadeOut = 1 - smoothstep(0.76, 1.0, p);
    const alpha = fadeIn * fadeOut;

    grp.visible = alpha > 0.015;
    if (!grp.visible) return;

    bodyMat.opacity = alpha * 0.48;
    capMat.opacity = alpha * 0.96;
    ringMat.opacity = alpha * 0.92;

    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    // Camera glide sensation: rows sweep smoothly forward around viewer
    const glideZ = lerp(-2.2, isMobile ? 5.6 : 11.2, smoothstep(0.18, 0.98, p));
    grp.position.set(scrollState.pointerX * 0.18, -0.35 + scrollState.pointerY * 0.08, glideZ);
    grp.rotation.x = lerp(0.18, 0.06, smoothstep(0.15, 0.7, p));
    grp.rotation.y = Math.sin(p * Math.PI) * 0.16;

    const bottleScale = isMobile ? 0.56 : 0.62;
    const spreadProgress = smoothstep(0.05, 0.58, p);

    for (let i = 0; i < count; i++) {
      const item = layout[i];
      // Choreographed wave arrival: center bottle first, outward into crisp rows
      const threshold = (item.dist / (rows * 0.65)) * 0.55;
      const reveal = smoothstep(threshold, threshold + 0.28, spreadProgress);
      const bob = reducedMotion ? 0 : Math.sin(t * 1.1 + item.phase) * 0.035;

      // Subtle rise from plane as each bottle joins the row
      const x = item.x * lerp(0.05, 1, spreadProgress);
      const y = (1 - reveal) * -0.9 + bob;
      const s = bottleScale * Math.max(0.001, reveal);

      dummy.position.set(x, y, item.z);
      dummy.rotation.set(0, item.phase * 0.2 + t * 0.14, 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      bodies.setMatrixAt(i, dummy.matrix);

      // Cap sits directly above neck at local y = 1.58 * s
      dummy.position.set(x, y + 1.58 * s, item.z);
      dummy.rotation.set(0, t * 0.14, 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      caps.setMatrixAt(i, dummy.matrix);

      // Teal tamper ring right below cap
      dummy.position.set(x, y + 1.42 * s, item.z);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      rings.setMatrixAt(i, dummy.matrix);
    }

    bodies.instanceMatrix.needsUpdate = true;
    caps.instanceMatrix.needsUpdate = true;
    rings.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={groupRef} visible={false}>
      <instancedMesh ref={bodiesRef} args={[bodyGeo, bodyMat, count]} />
      <instancedMesh ref={capsRef} args={[capGeo, capMat, count]} />
      <instancedMesh ref={ringsRef} args={[ringGeo, ringMat, count]} />
    </group>
  );
}
