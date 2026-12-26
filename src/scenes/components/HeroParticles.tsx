import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollState, smoothstep } from '../../utils/scrollState';

interface HeroParticlesProps {
  count: number;
  reducedMotion: boolean;
}

/** Subtle floating water-mist bokeh motes around the hero bottle */
export function HeroParticles({ count, reducedMotion }: HeroParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Arrange in a wide airy halo avoiding the bottle core
      const angle = (i / count) * Math.PI * 2 * 3.1 + (Math.sin(i * 19.7) * 0.5);
      const radius = 1.6 + ((i * 37) % 100) / 100 * 5.2;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = (((i * 53) % 100) / 100 - 0.5) * 6.5;
      positions[i * 3 + 2] = Math.sin(angle) * radius * 0.65 - 1.2;
      scales[i] = 0.5 + ((i * 29) % 100) / 100 * 1.4;
      phases[i] = ((i * 13) % 100) / 100 * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 1 },
        uColorA: { value: new THREE.Color('#36B8C8') },
        uColorB: { value: new THREE.Color('#123B54') },
      },
      vertexShader: `
        attribute float aScale;
        attribute float aPhase;
        uniform float uTime;
        varying float vAlpha;
        varying float vMix;
        void main() {
          vec3 p = position;
          p.y += sin(uTime * 0.35 + aPhase) * 0.16;
          p.x += cos(uTime * 0.25 + aPhase * 1.3) * 0.08;
          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (28.0 * aScale) / -mvPosition.z;
          gl_Position = projectionMatrix * mvPosition;
          vAlpha = 0.22 + 0.28 * sin(uTime * 0.6 + aPhase);
          vMix = aPhase / 6.2831;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        varying float vAlpha;
        varying float vMix;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float soft = smoothstep(0.5, 0.05, d);
          vec3 col = mix(uColorA, uColorB, vMix * 0.55);
          gl_FragColor = vec4(col, soft * vAlpha * uOpacity);
        }
      `,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    if (!reducedMotion) {
      material.uniforms.uTime.value += Math.min(delta, 0.05);
    }
    // Fade gracefully as visitor enters Production and Product Showcase scenes
    const fadeOut = 1 - smoothstep(0.15, 0.85, scrollState.production);
    material.uniforms.uOpacity.value = fadeOut * 0.85;
    if (pointsRef.current) {
      pointsRef.current.visible = fadeOut > 0.02;
    }
  });

  return <points ref={pointsRef} geometry={geometry} material={material} />;
}
