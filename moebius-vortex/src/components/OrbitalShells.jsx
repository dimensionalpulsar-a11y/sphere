// ============================================================
// ORBITAL SHELLS — Quantum orbital paths for 8 to 12 layers
// Renders circulating electron packets along the orbital shells.
// ============================================================

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useControls } from 'leva';
import { generateLayers } from '../physics/constants.js';

export default function OrbitalShells() {
  const groupRef = useRef();
  const timeRef = useRef(0);

  const config = useControls('Órbitas', {
    layerCount: { value: 12, min: 8, max: 12, step: 1, label: 'Capas Activas' },
    orbitalSpeed: { value: 1.0, min: 0, max: 4, step: 0.1, label: 'Velocidad' },
    shellOpacity: { value: 0.18, min: 0, max: 1, step: 0.01, label: 'Brillo Anillos' },
    particlesPerShell: { value: 48, min: 16, max: 128, step: 8, label: 'Electrones / Capa' },
    showShellRings: { value: true, label: 'Anillos Guía' },
  });

  const activeLayers = useMemo(() => {
    return generateLayers(config.layerCount);
  }, [config.layerCount]);

  const shellData = useMemo(() => {
    return activeLayers.map((layer) => {
      const count = config.particlesPerShell;
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const sizes = new Float32Array(count);
      const phases = new Float32Array(count);
      const inclinations = new Float32Array(count);

      for (let i = 0; i < count; i++) {
        phases[i] = (i / count) * Math.PI * 2 + Math.random() * 0.15;
        // Concentrated near the equator with subtle inclination tilt
        inclinations[i] = (Math.random() - 0.5) * 0.45;

        colors[i * 3] = layer.color[0];
        colors[i * 3 + 1] = layer.color[1];
        colors[i * 3 + 2] = layer.color[2];

        sizes[i] = 0.038 + (activeLayers.length - layer.index) * 0.005;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

      return { geo, positions, phases, inclinations, layer };
    });
  }, [activeLayers, config.particlesPerShell]);

  useFrame((_, delta) => {
    timeRef.current += delta;
    const t = timeRef.current;

    shellData.forEach(({ geo, positions, phases, inclinations, layer }) => {
      const count = config.particlesPerShell;
      const speed = config.orbitalSpeed * layer.orbitalSpeed * layer.direction;
      const r = layer.radius;

      for (let i = 0; i < count; i++) {
        const phase = phases[i] + t * speed;
        const incl = inclinations[i];

        const x = r * Math.cos(phase);
        const y = r * Math.sin(phase) * Math.sin(incl);
        const z = r * Math.sin(phase) * Math.cos(incl);

        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
      }

      geo.attributes.position.needsUpdate = true;
    });
  });

  return (
    <group ref={groupRef}>
      {/* Orbital particles per active layer */}
      {shellData.map(({ geo, layer }) => (
        <points key={`orb-part-${layer.label}-${activeLayers.length}`} geometry={geo}>
          <pointsMaterial
            vertexColors
            size={0.065}
            transparent
            opacity={0.65}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            sizeAttenuation
          />
        </points>
      ))}

      {/* Equatorial guide rings */}
      {config.showShellRings &&
        activeLayers.map((layer) => (
          <mesh
            key={`ring-${layer.label}-${activeLayers.length}`}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[layer.radius - 0.008, layer.radius + 0.008, 128]} />
            <meshBasicMaterial
              color={new THREE.Color(...layer.color)}
              transparent
              opacity={config.shellOpacity}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
    </group>
  );
}
