import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createBottleMorphGeometry,
  createCausticTexture,
  createPetPhysicalMaterial,
  createRibbedCapGeometry,
} from '../geometry/bottleProfiles';
import { lerp, remap, scrollState, smoothstep } from '../../utils/scrollState';

interface BottleMorphActorProps {
  isMobile: boolean;
  reducedMotion: boolean;
}

/**
 * The signature continuous star actor across Scene 1 (Hero) -> Scene 2 (Preform -> Morph -> Cap) -> Scene 3 transition.
 * Uses matched-topology GPU morph targets so the PET preform smoothly inflates into the finished bottle.
 */
export function BottleMorphActor({ isMobile, reducedMotion }: BottleMorphActorProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bottleRef = useRef<THREE.Mesh>(null);
  const capGroupRef = useRef<THREE.Group>(null);
  const thermalRingRef = useRef<THREE.Mesh>(null);
  const causticRef = useRef<THREE.Mesh>(null);
  const baseScale = isMobile ? 0.68 : 0.92;

  const { morphGeo, capGeo, tamperGeo, rimGeo, petMat, capMat, tamperMat, thermalMat, causticTex } =
    useMemo(() => {
      const mGeo = createBottleMorphGeometry(isMobile ? 40 : 64);
      const cGeo = createRibbedCapGeometry(0.228, 0.24, isMobile ? 24 : 36);
      const tGeo = new THREE.TorusGeometry(0.228, 0.024, 12, isMobile ? 28 : 48);
      const rGeo = new THREE.TorusGeometry(0.295, 0.014, 12, isMobile ? 32 : 56);

      const pMat = createPetPhysicalMaterial({
        attenuationColor: '#76C7DC',
        attenuationDistance: 2.0,
        thickness: 0.28,
        transmission: isMobile ? 0.88 : 0.95,
      });

      const cMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#134E6B'),
        roughness: 0.28,
        metalness: 0.06,
        clearcoat: 0.65,
        clearcoatRoughness: 0.2,
        envMapIntensity: 1.35,
        transparent: true,
        opacity: 1,
      });

      const tpMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#36B8C8'),
        roughness: 0.3,
        metalness: 0.05,
        clearcoat: 0.5,
        transparent: true,
        opacity: 1,
      });

      const thMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#36B8C8'),
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });

      const cTex = createCausticTexture();

      return {
        morphGeo: mGeo,
        capGeo: cGeo,
        tamperGeo: tGeo,
        rimGeo: rGeo,
        petMat: pMat,
        capMat: cMat,
        tamperMat: tpMat,
        thermalMat: thMat,
        causticTex: cTex,
      };
    }, [isMobile]);

  useEffect(() => {
    return () => {
      morphGeo.dispose();
      capGeo.dispose();
      tamperGeo.dispose();
      rimGeo.dispose();
      petMat.dispose();
      capMat.dispose();
      tamperMat.dispose();
      thermalMat.dispose();
      causticTex.dispose();
    };
  }, [morphGeo, capGeo, tamperGeo, rimGeo, petMat, capMat, tamperMat, thermalMat, causticTex]);

  useFrame((state, delta) => {
    const root = rootRef.current;
    const bottle = bottleRef.current;
    const cap = capGroupRef.current;
    const thermal = thermalRingRef.current;
    const caustic = causticRef.current;
    if (!root || !bottle || !cap || !thermal || !caustic) return;

    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const heroP = scrollState.hero;
    const formP = scrollState.formation;
    const prodP = scrollState.production;

    // Fade out cleanly once Production Matrix takes center stage
    const visibility = 1 - smoothstep(0.08, 0.34, prodP);
    root.visible = visibility > 0.01;
    if (!root.visible) return;

    // 1. Preform vs Finished bottle morph influence (0 = finished bottle, 1 = PET preform)
    let morphTarget = 0;
    if (heroP > 0.1 && formP < 0.56) {
      // Transition from Hero finished bottle smoothly down to Preform showcase as Scene 2 opens
      const enterPreform = smoothstep(0.15, 0.92, heroP) * (1 - smoothstep(0.0, 0.12, formP));
      const holdAndInflate =
        formP < 0.16
          ? 1
          : 1 - smoothstep(0.18, 0.56, formP);
      morphTarget = formP > 0.01 ? holdAndInflate : enterPreform;
    }

    if (bottle.morphTargetInfluences) {
      bottle.morphTargetInfluences[0] = lerp(bottle.morphTargetInfluences[0], morphTarget, dt * 8 + (reducedMotion ? 1 : 0));
    }

    // Slightly frostier thick PET look when in preform state
    const currentMorph = bottle.morphTargetInfluences ? bottle.morphTargetInfluences[0] : morphTarget;
    petMat.thickness = lerp(0.24, 0.62, currentMorph);
    petMat.roughness = lerp(0.042, 0.14, currentMorph);
    petMat.attenuationColor.set(currentMorph > 0.45 ? '#5BAEC8' : '#7AC7DB');

    // 2. Cap attachment choreography (visible on Hero, lifts away for Preform, spirals down in Stage 2C)
    let capOffsetY = 0;
    let capSpin = 0;
    let capAlpha = 1;

    if (heroP > 0.1 && formP < 0.85) {
      if (formP < 0.02) {
        // Lifting away as user scrolls out of Hero into Formation
        capOffsetY = lerp(0, 1.55, smoothstep(0.08, 0.72, heroP));
        capSpin = lerp(0, Math.PI * 1.4, heroP);
        capAlpha = 1 - smoothstep(0.28, 0.76, heroP);
      } else if (formP < 0.55) {
        // Off-stage while preform inflates
        capOffsetY = 1.65;
        capAlpha = 0;
      } else {
        // Cap descends, rotates onto threads, settles with subtle detent bounce
        const attach = smoothstep(0.55, 0.78, formP);
        const overshoot = attach > 0.96 ? Math.sin((attach - 0.96) / 0.04 * Math.PI) * -0.02 : 0;
        capOffsetY = lerp(1.5, 0, attach) + overshoot;
        capSpin = (1 - attach) * Math.PI * 3.2;
        capAlpha = smoothstep(0.52, 0.62, formP);
      }
    }

    cap.position.y = 1.5 + capOffsetY;
    cap.rotation.y = capSpin;
    cap.visible = capAlpha > 0.02;
    capMat.opacity = capAlpha * visibility;
    tamperMat.opacity = capAlpha * visibility;

    // 3. Subtle thermal / shaping light ring sweeping down the preform during inflation (0.18..0.56)
    const ringActive = formP > 0.14 && formP < 0.6 ? Math.sin(remap(formP, 0.14, 0.6, 0, Math.PI)) : 0;
    thermalMat.opacity = ringActive * 0.55 * visibility;
    thermal.visible = thermalMat.opacity > 0.02;
    const ringY = lerp(1.1, -1.45, smoothstep(0.18, 0.56, formP));
    const ringScale = lerp(0.95, 2.25, smoothstep(0.2, 0.55, formP));
    thermal.position.y = ringY;
    thermal.scale.set(ringScale, ringScale, 1);

    // 4. Root framing position across Hero -> Formation -> Production handoff
    // On desktop, slide bottle softly to the right during Scene 2 so editorial beats sit effortlessly on the left
    const shiftRight = isMobile ? 0 : smoothstep(0.2, 0.95, heroP) * (1 - smoothstep(0.88, 1.0, formP)) * 1.15;
    const floatY = Math.sin(t * 0.9) * 0.075;
    const targetX = shiftRight + scrollState.pointerX * 0.14;
    const targetY =
      lerp(0.02, -0.08, currentMorph) +
      floatY +
      scrollState.pointerY * 0.08 +
      smoothstep(0.0, 0.35, prodP) * 0.25;
    const targetZ = lerp(0, 0.32, smoothstep(0.1, 0.55, formP) * (1 - smoothstep(0.75, 1.0, formP)));

    root.position.x = lerp(root.position.x, targetX, dt * 6 + (reducedMotion ? 1 : 0));
    root.position.y = lerp(root.position.y, targetY, dt * 6 + (reducedMotion ? 1 : 0));
    root.position.z = lerp(root.position.z, targetZ, dt * 6 + (reducedMotion ? 1 : 0));

    // Scale gently for presence and preform macro feel
    const desiredScale =
      baseScale *
      lerp(1.0, 0.94, heroP * 0.5) *
      lerp(1.0, 1.08, smoothstep(0.15, 0.4, formP) * (1 - smoothstep(0.6, 0.9, formP))) *
      lerp(1.0, 0.58, smoothstep(0.0, 0.34, prodP));
    root.scale.setScalar(lerp(root.scale.x, desiredScale, dt * 6 + (reducedMotion ? 1 : 0)));

    // Rotation: slow hero poise + subtle editorial presentation tilt
    const baseTiltZ = lerp(0.08, -0.09, smoothstep(0.15, 0.6, formP)) * (1 - smoothstep(0.8, 1, formP));
    const baseRotX = lerp(0.06, 0.12, smoothstep(0.1, 0.55, formP)) * (1 - smoothstep(0.75, 1, formP));
    const spinY =
      t * 0.28 +
      heroP * Math.PI * 0.6 +
      formP * Math.PI * 2.1 +
      scrollState.pointerX * 0.28;

    root.rotation.x = lerp(root.rotation.x, baseRotX, dt * 5 + (reducedMotion ? 1 : 0));
    root.rotation.y = lerp(root.rotation.y, spinY, dt * 6 + (reducedMotion ? 1 : 0));
    root.rotation.z = lerp(root.rotation.z, baseTiltZ, dt * 5 + (reducedMotion ? 1 : 0));

    // Grounded studio caustic disc scales with preform vs finished bottle
    const causticMat = caustic.material as THREE.MeshBasicMaterial;
    causticMat.opacity = (0.72 - currentMorph * 0.28) * visibility;
    const cScale = lerp(2.6, 1.35, currentMorph) * (isMobile ? 0.72 : 0.92);
    caustic.position.set(root.position.x, -1.78 * baseScale, root.position.z - 0.1);
    caustic.scale.set(cScale, cScale * 0.7, 1);
  });

  return (
    <>
      <group ref={rootRef} scale={baseScale}>
        {/* Primary morphing crystal PET body */}
        <mesh
          ref={bottleRef}
          geometry={morphGeo}
          material={petMat}
          morphTargetInfluences={[0]}
        />

        {/* Subtle shaping scan ring during Scene 2 blow-molding expansion */}
        <mesh ref={thermalRingRef} geometry={rimGeo} material={thermalMat} rotation={[Math.PI / 2, 0, 0]} />

        {/* Ribbed HDPE screw cap + teal tamper-evident ring */}
        <group ref={capGroupRef} position={[0, 1.5, 0]}>
          <mesh geometry={capGeo} material={capMat} position={[0, 0.08, 0]} />
          <mesh geometry={tamperGeo} material={tamperMat} position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]} />
        </group>
      </group>

      {/* Studio floor caustic halo grounding the floating bottle */}
      <mesh ref={causticRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.65, 0]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={causticTex} transparent opacity={0.7} depthWrite={false} />
      </mesh>
    </>
  );
}
