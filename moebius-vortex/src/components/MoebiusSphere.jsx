// ============================================================
// MÖBIUS SPHERE — Non-orientable parametric surface with vortex
// ============================================================

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { OUTER_RADIUS, VISUAL_DEFAULTS } from '../physics/constants.js';

const SEGMENTS_U = 96;
const SEGMENTS_V = 64;

export default function MoebiusSphere() {
  const meshRef = useRef();
  const wireRef = useRef();
  const timeRef = useRef(0);

  // Build the parametric geometry
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const vertexCount = (SEGMENTS_U + 1) * (SEGMENTS_V + 1);
    const positions = new Float32Array(vertexCount * 3);
    const uvs = new Float32Array(vertexCount * 2);
    const colors = new Float32Array(vertexCount * 3);

    // Build indices for triangle strip
    const indices = [];
    for (let j = 0; j < SEGMENTS_V; j++) {
      for (let i = 0; i < SEGMENTS_U; i++) {
        const a = j * (SEGMENTS_U + 1) + i;
        const b = a + 1;
        const c = (j + 1) * (SEGMENTS_U + 1) + i;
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

  // Animate the surface
  useFrame((state, delta) => {
    timeRef.current += delta * 0.5;
    const t = timeRef.current;
    const positions = geometry.attributes.position.array;
    const colors = geometry.attributes.color.array;

    for (let j = 0; j <= SEGMENTS_V; j++) {
      const v = (j / SEGMENTS_V) * Math.PI;
      for (let i = 0; i <= SEGMENTS_U; i++) {
        const u = (i / SEGMENTS_U) * Math.PI * 2;
        const idx = (j * (SEGMENTS_U + 1) + i) * 3;

        // --- Möbius Sphere Parametrization ---
        const R = OUTER_RADIUS;
        const sinV = Math.sin(v);
        const cosV = Math.cos(v);

        // Vortex zone: cubic ramp near south pole
        const vortexZone = Math.max(0, (v - Math.PI * 0.5) / (Math.PI * 0.5));
        const vf = vortexZone * vortexZone * vortexZone;

        // Radius contraction in vortex
        const r = R * sinV * (1 - vf * 0.65);

        // Möbius half-twist + vortex spiral
        const twist = vf * Math.PI + t * 0.4;
        const spiralU = u + twist;

        // Z deformation: funnel
        const z = R * cosV - vf * R * 0.9;

        // Self-intersection ripple
        const ripple = vf * 0.25 * Math.sin(u * 3 + t * 2);

        // Surface breathing
        const breathe = 1 + 0.02 * Math.sin(t * 1.5 + v * 2);

        positions[idx] = (r * Math.cos(spiralU) + ripple * Math.cos(u * 2)) * breathe;
        positions[idx + 1] = z * breathe;
        positions[idx + 2] = (r * Math.sin(spiralU) + ripple * Math.sin(u * 2)) * breathe;

        // Color: gradient from blue (north) to magenta (vortex)
        const vortexColor = vf;
        colors[idx] = 0.1 + vortexColor * 0.8;     // R
        colors[idx + 1] = 0.3 * (1 - vortexColor);  // G
        colors[idx + 2] = 0.8 - vortexColor * 0.3;  // B
      }
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  return (
    <group>
      {/* Wireframe surface */}
      <mesh ref={wireRef} geometry={geometry}>
        <meshBasicMaterial
          wireframe
          vertexColors
          transparent
          opacity={0.06}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Solid surface (very transparent) */}
      <mesh ref={meshRef} geometry={geometry}>
        <meshPhongMaterial
          vertexColors
          transparent
          opacity={0.03}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          shininess={80}
        />
      </mesh>
    </group>
  );
}
