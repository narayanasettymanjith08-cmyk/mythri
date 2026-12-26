import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { StudioEnvironment } from './components/StudioEnvironment';
import { HeroParticles } from './components/HeroParticles';
import { BottleMorphActor } from './components/BottleMorphActor';
import { ProductionMatrix } from './components/ProductionMatrix';
import { ProductShowcaseRig } from './components/ProductShowcaseRig';
import { SceneErrorBoundary } from './SceneErrorBoundary';
import { lerp, scrollState, smoothstep } from '../utils/scrollState';

interface ExperienceCanvasProps {
  isMobile: boolean;
  isLowPower: boolean;
  reducedMotion: boolean;
  onWebGLFail: () => void;
}

/** Gentle camera rig tracking continuous scroll state + subtle cursor parallax */
function CameraRig({ isMobile, reducedMotion }: { isMobile: boolean; reducedMotion: boolean }) {
  const { camera } = useThree();
  const targetLook = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const heroP = scrollState.hero;
    const formP = scrollState.formation;
    const prodP = scrollState.production;
    const catP = scrollState.products;

    const baseZ = isMobile ? 6.6 : 5.4;
    let camZ = baseZ;
    let camY = 0.08;
    let camX = 0;

    // Gentle zoom into bottle formation preform detail
    camZ = lerp(camZ, isMobile ? 5.9 : 4.7, smoothstep(0.08, 0.45, formP) * (1 - smoothstep(0.75, 1, formP)));
    // Slight heroic pull-up during production matrix sweep
    camY += smoothstep(0.08, 0.65, prodP) * (1 - smoothstep(0.78, 1, prodP)) * 0.78;
    camZ += smoothstep(0.08, 0.55, prodP) * (1 - smoothstep(0.78, 1, prodP)) * 1.15;
    // Slight calm pullback for Product Collection
    camZ += smoothstep(0.0, 0.2, catP) * 0.35;

    // Subtle pointer parallax
    if (!reducedMotion && !isMobile) {
      camX += scrollState.pointerX * 0.28;
      camY += scrollState.pointerY * 0.16;
    }

    camera.position.x = lerp(camera.position.x, camX, dt * 4.5 + (reducedMotion ? 1 : 0));
    camera.position.y = lerp(camera.position.y, camY, dt * 4.5 + (reducedMotion ? 1 : 0));
    camera.position.z = lerp(camera.position.z, camZ, dt * 4.5 + (reducedMotion ? 1 : 0));

    // Focus slightly higher during Hero for clean typography harmony
    targetLook.current.set(0, lerp(0.05, 0.0, heroP), 0);
    camera.lookAt(targetLook.current);
  });

  return null;
}

export default function ExperienceCanvas({
  isMobile,
  isLowPower,
  reducedMotion,
  onWebGLFail,
}: ExperienceCanvasProps) {
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      scrollState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.pointerY = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  const dpr: [number, number] = isLowPower ? [1, 1] : isMobile ? [1, 1.5] : [1, 2];
  const particleCount = isLowPower ? 18 : isMobile ? 28 : 56;

  return (
    <SceneErrorBoundary onError={onWebGLFail}>
      <div
        className="fixed inset-0 z-0 pointer-events-none studio-backdrop"
        aria-hidden="true"
      >
        <Canvas
          dpr={dpr}
          camera={{ position: [0, 0.08, isMobile ? 6.6 : 5.4], fov: 36, near: 0.1, far: 60 }}
          gl={{
            antialias: !isLowPower,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              onWebGLFail();
            });
          }}
        >
          <StudioEnvironment isMobile={isMobile} />
          <CameraRig isMobile={isMobile} reducedMotion={reducedMotion} />
          <HeroParticles count={particleCount} reducedMotion={reducedMotion} />
          <BottleMorphActor isMobile={isMobile} reducedMotion={reducedMotion} />
          <ProductionMatrix isMobile={isMobile} reducedMotion={reducedMotion} />
          <ProductShowcaseRig isMobile={isMobile} reducedMotion={reducedMotion} />
        </Canvas>
        <div className="fixed inset-0 studio-grain pointer-events-none" />
      </div>
    </SceneErrorBoundary>
  );
}
