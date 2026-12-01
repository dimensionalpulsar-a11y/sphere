// ============================================================
// PARTICLE INJECTION BEAM — Visual plasma lightning injector
// Recreates the "PARTICLE INJECTION" lightning column at the top
// of the funnel from the technical diagram.
// ============================================================

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const BEAM_POINTS = 64;

export default function ParticleInjectionBeam() {
  const lineRef1 = useRef();
  const lineRef2 = useRef();
  const lineRef3 = useRef();
  const emitterGlowRef = useRef();
  const timeRef = useRef(0);

  // Filament buffer geometries
  const { geo1, geo2, geo3, pos1, pos2, pos3 } = useMemo(() => {
    const p1 = new Float32Array(BEAM_POINTS * 3);
    const p2 = new Float32Array(BEAM_POINTS * 3);
    const p3 = new Float32Array(BEAM_POINTS * 3);

    const g1 = new THREE.BufferGeometry();
    const g2 = new THREE.BufferGeometry();
    const g3 = new THREE.BufferGeometry();

    g1.setAttribute('position', new THREE.BufferAttribute(p1, 3));
    g2.setAttribute('position', new THREE.BufferAttribute(p2, 3));
    g3.setAttribute('position', new THREE.BufferAttribute(p3, 3));

    return { geo1: g1, geo2: g2, geo3: g3, pos1: p1, pos2: p2, pos3: p3 };
  }, []);

  useFrame((_, delta) => {
    timeRef.current += delta;
    const t = timeRef.current;

    // Animate emitter glow pulse
    if (emitterGlowRef.current) {
      const pulse = 1.0 + 0.25 * Math.sin(t * 12.0) + 0.15 * Math.sin(t * 27.0);
      emitterGlowRef.current.scale.setScalar(pulse);
    }

    // Animate lightning plasma filaments from top (y=4.4) down into center (y=0.2)
    const yTop = 4.3;
    const yBot = 0.3;

    for (let i = 0; i < BEAM_POINTS; i++) {
      const alpha = i / (BEAM_POINTS - 1);
      const y = yTop - alpha * (yTop - yBot);
      const i3 = i * 3;

      // Funnel constriction radius at height y
      const spread = 0.08 + 0.25 * Math.pow(alpha, 2.5);

      // Filament 1: High frequency electric arc (Violet/Blue)
      const f1Angle = t * 18.0 + alpha * 14.0;
      const jitter1 = (Math.sin(t * 35.0 + i * 5.0) + Math.cos(t * 22.0 + i * 3.0)) * 0.025;
      pos1[i3] = Math.cos(f1Angle) * spread + jitter1;
      pos1[i3 + 1] = y;
      pos1[i3 + 2] = Math.sin(f1Angle) * spread + jitter1;

      // Filament 2: Counter-twisting arc (Cyan/White)
      const f2Angle = -t * 15.0 - alpha * 18.0;
      const jitter2 = (Math.cos(t * 40.0 + i * 7.0)) * 0.03;
      pos2[i3] = Math.cos(f2Angle) * (spread * 0.8) + jitter2;
      pos2[i3 + 1] = y;
      pos2[i3 + 2] = Math.sin(f2Angle) * (spread * 0.8) + jitter2;

      // Filament 3: Core intense laser beam
      pos3[i3] = Math.sin(t * 10.0 + alpha * 6.0) * 0.02;
      pos3[i3 + 1] = y;
      pos3[i3 + 2] = Math.cos(t * 12.0 + alpha * 6.0) * 0.02;
    }

    geo1.attributes.position.needsUpdate = true;
    geo2.attributes.position.needsUpdate = true;
    geo3.attributes.position.needsUpdate = true;
  });

  return (
    <group>
      {/* Top Injection Port Emitter */}
      <mesh ref={emitterGlowRef} position={[0, 4.25, 0]}>
        <sphereGeometry args={[0.16, 24, 24]} />
        <meshBasicMaterial
          color="#aa77ff"
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh position={[0, 4.25, 0]}>
        <ringGeometry args={[0.18, 0.24, 32]} />
        <meshBasicMaterial
          color="#66ccff"
          transparent
          opacity={0.9}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Plasma Light Source */}
      <pointLight
        position={[0, 4.1, 0]}
        color="#8855ff"
        intensity={2.5}
        distance={3.5}
        decay={2}
      />

      {/* Filament 1: Electric Violet */}
      <line ref={lineRef1} geometry={geo1}>
        <lineBasicMaterial
          color="#b066ff"
          transparent
          opacity={0.85}
          linewidth={2}
          blending={THREE.AdditiveBlending}
        />
      </line>

      {/* Filament 2: Cyan Plasma */}
      <line ref={lineRef2} geometry={geo2}>
        <lineBasicMaterial
          color="#33ddff"
          transparent
          opacity={0.9}
          linewidth={2}
          blending={THREE.AdditiveBlending}
        />
      </line>

      {/* Filament 3: White Core Beam */}
      <line ref={lineRef3} geometry={geo3}>
        <lineBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.95}
          linewidth={3}
          blending={THREE.AdditiveBlending}
        />
      </line>
    </group>
  );
}
