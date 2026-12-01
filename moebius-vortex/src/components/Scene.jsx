// ============================================================
// SCENE — HODGE-BOHR CONCENTRIC LABYRINTH
// Features:
// - Auto-rotation enabled by default (smooth 3D orbit)
// - 8 Concentric Spheres with inner transparency
// - 8 Simultaneous 3D tubular electron streams
// ============================================================

import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, AdaptiveDpr } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import ConcentricSpheres from './ConcentricSpheres.jsx';
import VortexParticles from './VortexParticles.jsx';
import Nucleus from './Nucleus.jsx';
import CameraController from './CameraController.jsx';
import { useSimulationState } from '../state/simulationStore.js';
import { useControls } from 'leva';

export default function Scene() {
  const controlsRef = useRef();
  const { autoRotate, autoRotateSpeed } = useSimulationState();

  const visual = useControls('Visualización 3D', {
    bloomIntensity: { value: 2.2, min: 0, max: 5, step: 0.1, label: 'Intensidad Brillo' },
    bloomThreshold: { value: 0.16, min: 0, max: 1, step: 0.05, label: 'Umbral Brillo' },
    showSpheres: { value: true, label: 'Esferas Concéntricas' },
    showParticles: { value: true, label: 'Flujo de Electrones' },
    showNucleus: { value: true, label: 'Núcleo Central' },
  });

  return (
    <Canvas
      camera={{ position: [0, 0.4, 9.4], fov: 46, near: 0.1, far: 100 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <AdaptiveDpr pixelated />
      <color attach="background" args={['#02020a']} />

      {/* Lighting for transparent glass spheres and glowing streams */}
      <ambientLight intensity={0.10} />
      <pointLight position={[0, 0, 6]} intensity={1.5} color="#ffffff" distance={16} />
      <pointLight position={[0, 0, -6]} intensity={1.0} color="#3399ff" distance={16} />
      <pointLight position={[0, 6, 0]} intensity={1.2} color="#ff9944" />
      <pointLight position={[0, -6, 0]} intensity={1.2} color="#ff3311" />

      {/* Subtle star field */}
      <Stars radius={50} depth={40} count={2500} factor={2.5} saturation={0.1} fade speed={0.2} />

      {/* === 1. 8 Concentric Glass Spheres (Increasing Inner Transparency) === */}
      {visual.showSpheres && <ConcentricSpheres />}

      {/* === 2. 8 Volumetric Tubular Electron Streams === */}
      {visual.showParticles && <VortexParticles />}

      {/* === 3. Small Atomic Nucleus (Centro Pequeño) === */}
      {visual.showNucleus && <Nucleus />}

      {/* Post-processing: Bloom & Vignette */}
      <EffectComposer multisampling={0}>
        <Bloom
          intensity={visual.bloomIntensity}
          luminanceThreshold={visual.bloomThreshold}
          luminanceSmoothing={0.92}
          mipmapBlur
        />
        <Vignette offset={0.28} darkness={0.7} />
      </EffectComposer>

      {/* Controlador de Cámara (Navegación, Zoom y Rotación 2 Ejes) */}
      <CameraController controlsRef={controlsRef} />

      {/* OrbitControls con Auto-Giro sincronizado */}
      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.5}
        minDistance={2.0}
        maxDistance={25}
        autoRotate={autoRotate}
        autoRotateSpeed={autoRotateSpeed}
      />
    </Canvas>
  );
}
