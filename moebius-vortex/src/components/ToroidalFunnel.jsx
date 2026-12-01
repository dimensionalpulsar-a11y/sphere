// ============================================================
// TOROIDAL FUNNEL — Self-consuming tunnel through the center
// Double-cone/catenoid shape connecting top and bottom poles,
// passing through all concentric spheres.
// Like the glass sculpture's central throat/wormhole.
// ============================================================

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useControls } from 'leva';

const FUNNEL_SEGMENTS_RADIAL = 64;
const FUNNEL_SEGMENTS_HEIGHT = 96;

export default function ToroidalFunnel() {
  const meshRef = useRef();
  const wireRef = useRef();
  const timeRef = useRef(0);

  const config = useControls('Embudo Toroidal', {
    throatRadius: { value: 0.18, min: 0.05, max: 0.5, step: 0.01, label: 'Radio garganta' },
    mouthRadius: { value: 1.2, min: 0.3, max: 2.5, step: 0.05, label: 'Radio boca' },
    height: { value: 4.5, min: 2, max: 8, step: 0.1, label: 'Altura' },
    twist: { value: 2.0, min: 0, max: 10, step: 0.5, label: 'Torsión Möbius' },
    flowSpeed: { value: 1.5, min: 0, max: 5, step: 0.1, label: 'Flujo' },
    catenoidPower: { value: 2.5, min: 1, max: 5, step: 0.1, label: 'Curvatura' },
  });

  // Build funnel geometry (parametric catenoid/hyperboloid)
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const vertexCount = (FUNNEL_SEGMENTS_RADIAL + 1) * (FUNNEL_SEGMENTS_HEIGHT + 1);
    const positions = new Float32Array(vertexCount * 3);
    const uvs = new Float32Array(vertexCount * 2);
    const colors = new Float32Array(vertexCount * 3);

    const indices = [];
    for (let j = 0; j < FUNNEL_SEGMENTS_HEIGHT; j++) {
      for (let i = 0; i < FUNNEL_SEGMENTS_RADIAL; i++) {
        const a = j * (FUNNEL_SEGMENTS_RADIAL + 1) + i;
        const b = a + 1;
        const c = (j + 1) * (FUNNEL_SEGMENTS_RADIAL + 1) + i;
        const d = c + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    geo.setIndex(indices);
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    return geo;
  }, []);

  // Animate funnel
  useFrame((state, delta) => {
    timeRef.current += delta;
    const t = timeRef.current;
    const positions = geometry.attributes.position.array;
    const colors = geometry.attributes.color.array;

    const { throatRadius, mouthRadius, height, twist, flowSpeed, catenoidPower } = config;
    const halfH = height / 2;

    for (let j = 0; j <= FUNNEL_SEGMENTS_HEIGHT; j++) {
      // t_param goes from 0 (bottom) to 1 (top)
      const tParam = j / FUNNEL_SEGMENTS_HEIGHT;
      const y = -halfH + tParam * height;

      // Catenoid-like profile: thin at center, wide at poles
      // r(y) = throatRadius + (mouthRadius - throatRadius) * |y/halfH|^power
      const normalizedY = Math.abs(y) / halfH; // 0 at center, 1 at poles
      const r = throatRadius + (mouthRadius - throatRadius) * Math.pow(normalizedY, catenoidPower);

      // Flow animation: spiral UV offset along the funnel
      const flowOffset = t * flowSpeed;

      for (let i = 0; i <= FUNNEL_SEGMENTS_RADIAL; i++) {
        const idx = (j * (FUNNEL_SEGMENTS_RADIAL + 1) + i) * 3;
        const theta = (i / FUNNEL_SEGMENTS_RADIAL) * Math.PI * 2;

        // Möbius twist: increases toward the throat
        const twistFactor = (1 - normalizedY) * twist;
        const twistedTheta = theta + twistFactor + flowOffset * (1 - normalizedY * 0.5);

        // Slight breathing at the mouth
        const breathe = 1 + 0.03 * Math.sin(t * 2 + tParam * 4);

        // Surface ripples
        const ripple = 0.02 * Math.sin(theta * 6 + t * 3 - tParam * 8) * (1 - normalizedY);

        const finalR = (r + ripple) * breathe;

        positions[idx] = finalR * Math.cos(twistedTheta);
        positions[idx + 1] = y;
        positions[idx + 2] = finalR * Math.sin(twistedTheta);

        // Color: flow gradient — cyan at throat, blue at mouths, with flow animation
        const flowWave = 0.5 + 0.5 * Math.sin(tParam * 12 - t * flowSpeed * 3);
        const throatGlow = (1 - normalizedY);

        colors[idx] = 0.1 + throatGlow * 0.4 * flowWave;           // R
        colors[idx + 1] = 0.4 + throatGlow * 0.5 * flowWave;       // G
        colors[idx + 2] = 0.8 + throatGlow * 0.2;                   // B
      }
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  return (
    <group>
      {/* Solid funnel (very transparent) */}
      <mesh ref={meshRef} geometry={geometry}>
        <meshPhysicalMaterial
          vertexColors
          transparent
          opacity={0.06}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          roughness={0.1}
          clearcoat={0.8}
        />
      </mesh>

      {/* Wireframe funnel */}
      <mesh ref={wireRef} geometry={geometry}>
        <meshBasicMaterial
          vertexColors
          wireframe
          transparent
          opacity={0.1}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Throat glow - inner light at the narrowest point */}
      <pointLight
        position={[0, 0, 0]}
        color="#44ddff"
        intensity={1.5}
        distance={2.5}
        decay={2}
      />
    </group>
  );
}

/**
 * Get the funnel radius at a given height y.
 * Used by particle system to constrain particles inside the funnel.
 */
export function funnelRadiusAt(y, config = {}) {
  const {
    throatRadius = 0.18,
    mouthRadius = 1.2,
    height = 4.5,
    catenoidPower = 2.5,
  } = config;

  const halfH = height / 2;
  const normalizedY = Math.min(1, Math.abs(y) / halfH);
  return throatRadius + (mouthRadius - throatRadius) * Math.pow(normalizedY, catenoidPower);
}
