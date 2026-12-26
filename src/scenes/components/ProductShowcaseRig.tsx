import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  create1lBottleGeometry,
  create20lJarGeometry,
  create500mlBottleGeometry,
  createCausticTexture,
  createPetPhysicalMaterial,
  createRibbedCapGeometry,
} from '../geometry/bottleProfiles';
import { lerp, scrollState, smoothstep } from '../../utils/scrollState';

interface ProductShowcaseRigProps {
  isMobile: boolean;
  reducedMotion: boolean;
}

/**
 * Scene 4 (Individual Product Collection: 500 ML, 1 Litre, 20 Litre)
 * and Scene 5 (Quiet family portrait silhouette).
 */
export function ProductShowcaseRig({ isMobile, reducedMotion }: ProductShowcaseRigProps) {
  const grp500 = useRef<THREE.Group>(null);
  const grp1l = useRef<THREE.Group>(null);
  const grp20l = useRef<THREE.Group>(null);
  const familyRef = useRef<THREE.Group>(null);
  const causticRef = useRef<THREE.Mesh>(null);

  const assets = useMemo(() => {
    const segs = isMobile ? 36 : 56;
    const g500 = create500mlBottleGeometry(segs);
    const g1l = create1lBottleGeometry(segs);
    const g20l = create20lJarGeometry(segs);

    const capSmall = createRibbedCapGeometry(0.218, 0.22, isMobile ? 22 : 32);
    const capMed = createRibbedCapGeometry(0.228, 0.24, isMobile ? 24 : 36);
    const capJar = createRibbedCapGeometry(0.352, 0.27, isMobile ? 22 : 32);

    const ringSmall = new THREE.TorusGeometry(0.218, 0.02, 10, 32);
    const ringMed = new THREE.TorusGeometry(0.228, 0.022, 10, 36);
    const ringJar = new THREE.TorusGeometry(0.358, 0.036, 10, 42);

    const mat500 = createPetPhysicalMaterial({
      attenuationColor: '#75D5E2',
      attenuationDistance: 2.3,
      thickness: 0.2,
      transmission: isMobile ? 0.86 : 0.94,
    });
    const mat1l = createPetPhysicalMaterial({
      attenuationColor: '#6EBBD6',
      attenuationDistance: 2.0,
      thickness: 0.26,
      transmission: isMobile ? 0.86 : 0.94,
    });
    const mat20l = createPetPhysicalMaterial({
      attenuationColor: '#4BA4C8',
      attenuationDistance: 1.85,
      thickness: 0.38,
      transmission: isMobile ? 0.85 : 0.93,
    });

    const capMat500 = new THREE.MeshPhysicalMaterial({
      color: '#2AA3B5',
      roughness: 0.26,
      clearcoat: 0.7,
      envMapIntensity: 1.3,
    });
    const capMat1l = new THREE.MeshPhysicalMaterial({
      color: '#123B54',
      roughness: 0.28,
      clearcoat: 0.65,
      envMapIntensity: 1.35,
    });
    const capMat20l = new THREE.MeshPhysicalMaterial({
      color: '#0D5E78',
      roughness: 0.28,
      clearcoat: 0.68,
      envMapIntensity: 1.4,
    });
    const ringMat = new THREE.MeshPhysicalMaterial({
      color: '#36B8C8',
      roughness: 0.26,
      clearcoat: 0.5,
    });
    const cTex = createCausticTexture();

    return {
      g500,
      g1l,
      g20l,
      capSmall,
      capMed,
      capJar,
      ringSmall,
      ringMed,
      ringJar,
      mat500,
      mat1l,
      mat20l,
      capMat500,
      capMat1l,
      capMat20l,
      ringMat,
      cTex,
    };
  }, [isMobile]);

  useEffect(() => {
    return () => {
      assets.g500.dispose();
      assets.g1l.dispose();
      assets.g20l.dispose();
      assets.capSmall.dispose();
      assets.capMed.dispose();
      assets.capJar.dispose();
      assets.ringSmall.dispose();
      assets.ringMed.dispose();
      assets.ringJar.dispose();
      assets.mat500.dispose();
      assets.mat1l.dispose();
      assets.mat20l.dispose();
      assets.capMat500.dispose();
      assets.capMat1l.dispose();
      assets.capMat20l.dispose();
      assets.ringMat.dispose();
      assets.cTex.dispose();
    };
  }, [assets]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const p = scrollState.products;
    const aboutP = scrollState.about;
    const contactP = scrollState.contact;

    const showcaseActive = p > 0.01 && contactP < 0.35;
    const family = familyRef.current;
    const caustic = causticRef.current;
    if (!grp500.current || !grp1l.current || !grp20l.current || !family || !caustic) return;

    family.visible = showcaseActive;
    if (!showcaseActive) {
      caustic.visible = false;
      return;
    }

    // Three overlapping beat windows across scrollState.products (0..1):
    // 500ml: 0.00 .. 0.36  |  1L: 0.28 .. 0.68  |  20L: 0.60 .. 0.98
    const w500 = smoothstep(0.0, 0.14, p) * (1 - smoothstep(0.28, 0.40, p));
    const w1l = smoothstep(0.27, 0.41, p) * (1 - smoothstep(0.58, 0.71, p));
    const w20l = smoothstep(0.57, 0.72, p) * (1 - smoothstep(0.88, 1.0, p));

    // About Mythri family lineup brings all three softly together in the background
    const inAbout = smoothstep(0.0, 0.26, aboutP) * (1 - smoothstep(0.62, 0.98, aboutP));

    const desktopOffset = isMobile ? 0 : 1.55;
    const baseS = isMobile ? 0.64 : 0.88;

    const updateBottle = (
      grp: THREE.Group,
      soloWeight: number,
      soloSide: number,
      soloScale: number,
      familyX: number,
      familyScale: number,
      spinOffset: number,
      baseYOffset = 0
    ) => {
      const visibility = Math.max(soloWeight, inAbout * 0.92);
      grp.visible = visibility > 0.015;
      if (!grp.visible) return;

      const targetX = lerp(
        soloSide * desktopOffset + scrollState.pointerX * 0.12,
        familyX,
        inAbout
      );
      const targetY =
        lerp(baseYOffset + (isMobile ? 0.65 : 0.0), -0.45, inAbout) +
        (1 - visibility) * -1.4 +
        Math.sin(t * 0.9 + spinOffset) * 0.055;
      const targetZ = lerp(0.15, -2.5, inAbout);
      const targetS = lerp(soloScale * baseS, familyScale * baseS, inAbout) * lerp(0.75, 1, visibility);

      grp.position.x = lerp(grp.position.x, targetX, dt * 6 + (reducedMotion ? 1 : 0));
      grp.position.y = lerp(grp.position.y, targetY, dt * 6 + (reducedMotion ? 1 : 0));
      grp.position.z = lerp(grp.position.z, targetZ, dt * 6 + (reducedMotion ? 1 : 0));
      grp.scale.setScalar(lerp(grp.scale.x, Math.max(0.001, targetS), dt * 6 + (reducedMotion ? 1 : 0)));
      grp.rotation.y = t * 0.34 + spinOffset + p * 4.2 + scrollState.pointerX * 0.25;
      grp.rotation.z = lerp(soloSide * -0.055, 0, inAbout);
    };

    // Product 01: 500 ML on left (copy on right)
    updateBottle(grp500.current, w500, -1, 1.0, isMobile ? -1.45 : -2.15, 0.56, 0.2, 0.04);
    // Product 02: 1 Litre on right (copy on left)
    updateBottle(grp1l.current, w1l, 1, 0.94, 0, 0.62, 1.6, 0.0);
    // Product 03: 20 Litre dispenser jar on left (copy on right)
    updateBottle(grp20l.current, w20l, -1, 0.88, isMobile ? 1.45 : 2.15, 0.55, 2.8, 0.02);

    // Track caustic halo under the dominant active solo product
    const maxW = Math.max(w500, w1l, w20l);
    caustic.visible = maxW > 0.04 && inAbout < 0.45;
    if (caustic.visible) {
      const cx = w20l >= w1l && w20l >= w500 ? grp20l.current.position.x : w1l >= w500 ? grp1l.current.position.x : grp500.current.position.x;
      const cs = w20l >= w1l && w20l >= w500 ? 3.1 : 2.3;
      caustic.position.set(cx, isMobile ? -0.9 : -1.58, 0);
      caustic.scale.set(cs * baseS, cs * baseS * 0.65, 1);
      (caustic.material as THREE.MeshBasicMaterial).opacity = maxW * 0.72 * (1 - inAbout);
    }
  });

  return (
    <>
      <group ref={familyRef} visible={false}>
        {/* PRODUCT 01 — 500 ML PET Bottle */}
        <group ref={grp500}>
          <mesh geometry={assets.g500} material={assets.mat500} />
          <mesh geometry={assets.capSmall} material={assets.capMat500} position={[0, 1.15, 0]} />
          <mesh geometry={assets.ringSmall} material={assets.ringMat} position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]} />
        </group>

        {/* PRODUCT 02 — 1 Litre PET Bottle */}
        <group ref={grp1l}>
          <mesh geometry={assets.g1l} material={assets.mat1l} />
          <mesh geometry={assets.capMed} material={assets.capMat1l} position={[0, 1.56, 0]} />
          <mesh geometry={assets.ringMed} material={assets.ringMat} position={[0, 1.4, 0]} rotation={[Math.PI / 2, 0, 0]} />
        </group>

        {/* PRODUCT 03 — 20 Litre PET Dispenser Jar */}
        <group ref={grp20l}>
          <mesh geometry={assets.g20l} material={assets.mat20l} />
          <mesh geometry={assets.capJar} material={assets.capMat20l} position={[0, 1.58, 0]} />
          <mesh geometry={assets.ringJar} material={assets.ringMat} position={[0, 1.29, 0]} rotation={[Math.PI / 2, 0, 0]} />
        </group>
      </group>

      <mesh ref={causticRef} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={assets.cTex} transparent opacity={0.6} depthWrite={false} />
      </mesh>
    </>
  );
}
