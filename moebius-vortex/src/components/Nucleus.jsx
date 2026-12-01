// ============================================================
// NUCLEUS — Central pulsating nucleus with nucleon particles
// ============================================================

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { NUCLEUS_RADIUS } from '../physics/constants.js';

const NUCLEON_COUNT = 24; // protons + neutrons visualization

export default function Nucleus() {
  const groupRef = useRef();
  const glowRef = useRef();
  const nucleonMeshRef = useRef();
  const timeRef = useRef(0);

  // Nucleon positions (packed cluster)
  const nucleonData = useMemo(() => {
    const dummy = new THREE.Object3D();
    const positions = [];

    for (let i = 0; i < NUCLEON_COUNT; i++) {
      // Pack nucleons in a roughly spherical cluster
      const phi = Math.acos(1 - 2 * (i + 0.5) / NUCLEON_COUNT);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = NUCLEUS_RADIUS * 0.6 * Math.cbrt(Math.random() * 0.5 + 0.5);

      positions.push({
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta),
        z: r * Math.cos(phi),
        isProton: i % 2 === 0,
        phase: Math.random() * Math.PI * 2,
      });
    }

    return positions;
  }, []);

  // Animate nucleus
  useFrame((state, delta) => {
    timeRef.current += delta;
    const time = timeRef.current;

    // Pulsate glow
    if (glowRef.current) {
      const pulse = 1 + 0.15 * Math.sin(time * 3) + 0.08 * Math.sin(time * 7.3);
      glowRef.current.scale.setScalar(pulse);
      glowRef.current.material.opacity = 0.15 + 0.05 * Math.sin(time * 4);
    }

    // Jitter nucleons
    if (nucleonMeshRef.current) {
      const dummy = new THREE.Object3D();
      nucleonData.forEach((n, i) => {
        const jitter = 0.02;
        dummy.position.set(
          n.x + Math.sin(time * 5 + n.phase) * jitter,
          n.y + Math.cos(time * 6 + n.phase * 2) * jitter,
          n.z + Math.sin(time * 4.5 + n.phase * 3) * jitter
        );
        dummy.scale.setScalar(0.04 + 0.005 * Math.sin(time * 8 + i));
        dummy.updateMatrix();
        nucleonMeshRef.current.setMatrixAt(i, dummy.matrix);
      });
      nucleonMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Rotate nucleus slowly
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.5;
      groupRef.current.rotation.x += delta * 0.2;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Central glow sphere */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[NUCLEUS_RADIUS * 1.5, 32, 32]} />
        <meshBasicMaterial
          color="#ff6622"
          transparent
          opacity={0.15}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Inner bright core */}
      <mesh>
        <sphereGeometry args={[NUCLEUS_RADIUS * 0.4, 16, 16]} />
        <meshBasicMaterial
          color="#ffaa44"
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Nucleon instances */}
      <instancedMesh
        ref={nucleonMeshRef}
        args={[undefined, undefined, NUCLEON_COUNT]}
      >
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial
          color="#ff8844"
          emissive="#ff4400"
          emissiveIntensity={2}
          roughness={0.3}
        />
      </instancedMesh>

      {/* Point light at nucleus center */}
      <pointLight
        color="#ff6633"
        intensity={3}
        distance={3}
        decay={2}
      />
    </group>
  );
}
