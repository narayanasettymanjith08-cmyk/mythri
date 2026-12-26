import { Environment, Lightformer } from '@react-three/drei';

/**
 * High-key glacial sky studio lighting rig engineered specifically for transparent PET.
 * Combines bright alabaster softboxes with deliberate dark-navy negative-fill cards
 * (#071521 / #123B54) so clear bottle silhouettes read with razor-sharp glass edges on light backgrounds.
 */
export function StudioEnvironment({ isMobile }: { isMobile: boolean }) {
  return (
    <>
      <ambientLight intensity={0.42} color="#EAF4FA" />
      <directionalLight position={[5, 8, 6]} intensity={1.35} color="#FFFFFF" />
      <directionalLight position={[-6, 3, -4]} intensity={0.7} color="#9CD8E8" />
      <hemisphereLight args={['#F8FCFE', '#9DC3D9', 0.65]} />

      <Environment resolution={isMobile ? 128 : 256} frames={1} environmentIntensity={1.1}>
        {/* Primary overhead daylight softbox */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#FFFFFF"
          position={[0, 8, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[14, 10, 1]}
        />
        {/* Tall left & right vertical studio strip lights (classic bottle photography highlights) */}
        <Lightformer
          form="rect"
          intensity={4.2}
          color="#FFFFFF"
          position={[-5.2, 1.2, 3.2]}
          rotation={[0, Math.PI / 3.4, 0]}
          scale={[0.85, 11, 1]}
        />
        <Lightformer
          form="rect"
          intensity={3.4}
          color="#D6F1F8"
          position={[5.4, 0.8, 2.5]}
          rotation={[0, -Math.PI / 3.2, 0]}
          scale={[0.75, 10, 1]}
        />
        {/* Deliberate dark-navy negative fill flags to carve crisp dark refraction edges along PET walls */}
        <Lightformer
          form="rect"
          intensity={0.04}
          color="#071521"
          position={[-4.2, 0, -1.6]}
          rotation={[0, Math.PI / 2.2, 0]}
          scale={[2.6, 12, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.05}
          color="#0A2233"
          position={[4.2, 0, -1.8]}
          rotation={[0, -Math.PI / 2.2, 0]}
          scale={[2.6, 12, 1]}
        />
        {/* Crisp rear teal rim bounce */}
        <Lightformer
          form="ring"
          intensity={2.2}
          color="#36B8C8"
          position={[0, 1.5, -6]}
          scale={8}
        />
        {/* Floor sky bounce */}
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#C9E3F1"
          position={[0, -6, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[18, 18, 1]}
        />
      </Environment>
    </>
  );
}
