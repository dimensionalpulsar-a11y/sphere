// ============================================================
// CONCENTRIC SPHERES — HODGE-BOHR LABYRINTH (8 Esferas por Defecto)
//
// - Slider de Transparencia al 50% por defecto (0.50)
// - Detección de paso de ratón (Hover) sobre cada esfera
// - Pin holográfico 3D y Cuantización Atómica interactiva
// - 1 agujero alterno por esfera (Norte / Sur)
// ============================================================

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useControls } from 'leva';
import {
  generateLabyrinthLayers,
  OUTER_RADIUS,
  NUCLEUS_RADIUS,
} from '../physics/constants.js';
import { useSimulationState, simulationStore } from '../state/simulationStore.js';
import SpherePin from './SpherePin.jsx';

export default function ConcentricSpheres() {
  const groupRef = useRef();
  const timeRef = useRef(0);
  const { transparency, hoveredSphereIndex, spheresVisible } = useSimulationState();

  const config = useControls('Esferas Concéntricas (Órbitas Atómicas)', {
    layerCount: { value: 8, min: 8, max: 12, step: 1, label: 'N° Esferas (Def: 8)' },
    sphereTransparency: {
      value: 0.20,
      min: 0.05,
      max: 0.95,
      step: 0.01,
      label: 'Transparencia (Def: 20%)',
      onChange: (val) => simulationStore.setTransparency(val),
    },
    innerTransparencyBoost: { value: 0.45, min: 0.0, max: 0.8, step: 0.05, label: 'Gradiente Interior' },
    coreRadius: { value: 0.20, min: 0.08, max: 0.35, step: 0.01, label: 'Radio Núcleo Atómico' },
    wireframe: { value: true, label: 'Líneas Orbitales' },
    showInwardLips: { value: true, label: 'Collares de Apertura' },
    showGlassTubes: { value: false, label: 'Conductos Tubulares 3D' },
    showDiagramArrows: { value: false, label: 'Flechas de Flujo' },
  });

  const layers = useMemo(() => {
    return generateLabyrinthLayers(config.layerCount, OUTER_RADIUS, config.coreRadius);
  }, [config.layerCount, config.coreRadius]);

  // Geometries for spheres with EXACTLY 1 HOLE (alternating Top / Bottom)
  const sphereGeos = useMemo(() => {
    return layers.map((layer) => {
      const angle = layer.gateAngle;
      const r = layer.radius;

      if (layer.hasTopHole) {
        // TOP HOLE ONLY (Polo Sur cerrado)
        return new THREE.SphereGeometry(
          r,
          56,
          56,
          0, Math.PI * 2,
          angle,
          Math.PI - angle
        );
      } else {
        // BOTTOM HOLE ONLY (Polo Norte cerrado)
        return new THREE.SphereGeometry(
          r,
          56,
          56,
          0, Math.PI * 2,
          0,
          Math.PI - angle
        );
      }
    });
  }, [layers]);

  // Collar rings and lips at the single hole
  const lipData = useMemo(() => {
    return layers.map((layer) => {
      const angle = layer.gateAngle;
      const r = layer.radius;
      const polarR = r * Math.sin(angle);
      const polarY = r * Math.cos(angle);
      const lipDepth = r * 0.048;

      if (layer.hasTopHole) {
        const geo = new THREE.CylinderGeometry(polarR, polarR * 0.94, lipDepth, 36, 1, true);
        return {
          geo,
          pos: [0, polarY - lipDepth * 0.5, 0],
          ringPos: [0, polarY, 0],
          ringRadius: polarR,
          color: layer.color,
          isTop: true,
        };
      } else {
        const geo = new THREE.CylinderGeometry(polarR * 0.94, polarR, lipDepth, 36, 1, true);
        return {
          geo,
          pos: [0, -polarY + lipDepth * 0.5, 0],
          ringPos: [0, -polarY, 0],
          ringRadius: polarR,
          color: layer.color,
          isTop: false,
        };
      }
    });
  }, [layers]);

  // 3D Glass Conduit Tubes running through channels (supporting 8 streams)
  const conduitTubes = useMemo(() => {
    const tubes = [];
    const numChannels = layers.length - 1;

    for (let ch = 0; ch < numChannels; ch++) {
      const L0 = layers[ch];
      const L1 = layers[ch + 1];
      const midR = (L0.radius + L1.radius) * 0.5;
      const isDown = ch % 2 === 0;

      const points = [];
      const samples = 36;
      const startAngle = L0.gateAngle;
      const endAngle = L1.gateAngle;

      for (let s = 0; s <= samples; s++) {
        const prog = s / samples;
        let theta;
        if (isDown) {
          theta = startAngle + prog * (Math.PI - startAngle - endAngle);
        } else {
          theta = (Math.PI - startAngle) - prog * (Math.PI - startAngle - endAngle);
        }

        const basePhi = (ch % 2 === 0 ? 0 : Math.PI * 0.12) + Math.sin(prog * Math.PI) * 0.22;
        points.push(new THREE.Vector3(
          midR * Math.sin(theta) * Math.cos(basePhi),
          midR * Math.cos(theta),
          midR * Math.sin(theta) * Math.sin(basePhi)
        ));
      }

      const curve = new THREE.CatmullRomCurve3(points);
      const tubeGeo = new THREE.TubeGeometry(curve, 48, 0.042, 12, false);
      tubes.push({ geo: tubeGeo, color: L0.color });
    }

    return tubes;
  }, [layers]);

  // Diagram orange arrows matching the alternating flow
  const diagramArrows = useMemo(() => {
    const arrows = [];
    if (layers.length < 2) return arrows;

    const L0 = layers[0].radius;
    const L1 = layers[1].radius;
    const midR01 = (L0 + L1) * 0.5;

    arrows.push({
      pos: [L0 * 0.22, L0 * 0.96, 0],
      rot: [0, 0, -Math.PI * 0.65],
      scale: 1.15,
    });

    arrows.push({
      pos: [-midR01 * 0.72, midR01 * 0.70, 0],
      rot: [0, 0, Math.PI * 0.65],
      scale: 0.9,
    });
    arrows.push({
      pos: [-midR01 * 0.98, 0.05, 0],
      rot: [0, 0, Math.PI * 0.5],
      scale: 0.9,
    });
    arrows.push({
      pos: [-midR01 * 0.75, -midR01 * 0.68, 0],
      rot: [0, 0, Math.PI * 0.28],
      scale: 0.9,
    });

    arrows.push({
      pos: [-L1 * 0.12, -L1 * 0.94, 0],
      rot: [0, 0, Math.PI * 0.35],
      scale: 1.15,
    });

    return arrows;
  }, [layers]);

  useFrame((_, delta) => {
    timeRef.current += delta;
    const t = timeRef.current;
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.18) * 0.04;
    }
  });

  // Manejo de paso de ratón (hover) sobre las diferentes esferas
  const handlePointerHover = (e) => {
    e.stopPropagation();
    const hits = (e.intersections || []).filter(
      (h) => h.object && h.object.userData && h.object.userData.sphereIndex !== undefined
    );

    if (hits.length === 0) return;

    // Detectar la esfera más interna que cruza este rayo de visión
    // Esto permite pasar el ratón naturalmente desde el borde exterior hacia el interior
    let bestHit = hits[0];
    for (const h of hits) {
      if (h.object.userData.sphereIndex > bestHit.object.userData.sphereIndex) {
        bestHit = h;
      }
    }

    const hitIndex = bestHit.object.userData.sphereIndex;
    const localHitPoint = groupRef.current
      ? groupRef.current.worldToLocal(bestHit.point.clone())
      : bestHit.point.clone();

    simulationStore.setHoveredSphere(hitIndex, localHitPoint);
  };

  const handlePointerOut = (e) => {
    const hits = (e.intersections || []).filter(
      (h) => h.object && h.object.userData && h.object.userData.sphereIndex !== undefined
    );
    if (hits.length === 0) {
      simulationStore.clearHover();
    }
  };

  // Cálculo de opacidad basado en el slider de transparencia (20% por default)
  // Al 20% (0.20), las esferas presentan un velo vítreo cristalino con máxima visibilidad interior
  const activeTransparency = transparency ?? config.sphereTransparency ?? 0.20;
  const baseOpacity = activeTransparency;

  return (
    <group ref={groupRef}>
      {/* 8 Concentric Glass Spheres with Increasing Inner Transparency */}
      {spheresVisible &&
        layers.map((layer, idx) => {
          const lip = lipData[idx];
          const isHovered = hoveredSphereIndex === idx;

        // Opacidad calculada: gradiente que aumenta la transparencia hacia el núcleo
        const innerProgress = idx / (layers.length - 1);
        const dynamicOpacity = baseOpacity * (1.0 - config.innerTransparencyBoost * innerProgress);
        const dynamicWireOpacity = isHovered ? 0.85 : 0.16 * (1.0 - 0.45 * innerProgress);

        return (
          <group
            key={`sphere-atom-shell-${idx}-${layers.length}`}
            userData={{ sphereIndex: idx, radius: layer.radius }}
          >
            {/* Glass Spherical Surface (Transparent, Crystal-clear inside) */}
            <mesh
              geometry={sphereGeos[idx]}
              userData={{ sphereIndex: idx, radius: layer.radius }}
              onPointerMove={handlePointerHover}
              onPointerOut={handlePointerOut}
            >
              <meshPhysicalMaterial
                color={isHovered ? (layer.hasTopHole ? '#5ce1e6' : '#ffaa33') : '#b0d8ff'}
                emissive={isHovered ? (layer.hasTopHole ? '#007799' : '#883300') : '#000000'}
                emissiveIntensity={isHovered ? 0.5 : 0.0}
                transparent
                opacity={isHovered ? Math.min(0.85, dynamicOpacity + 0.25) : Math.max(0.04, dynamicOpacity)}
                side={THREE.DoubleSide}
                depthWrite={false}
                roughness={0.06}
                metalness={0.05}
                clearcoat={1.0}
                clearcoatRoughness={0.04}
                blending={THREE.AdditiveBlending}
              />
            </mesh>

            {/* Atomic Orbital Line Grid */}
            {config.wireframe && (
              <mesh geometry={sphereGeos[idx]}>
                <meshBasicMaterial
                  color={isHovered ? '#ffffff' : (layer.hasTopHole ? '#33aaff' : '#ff8833')}
                  wireframe
                  transparent
                  opacity={dynamicWireOpacity}
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                />
              </mesh>
            )}

            {/* Collar Ring at the Hole */}
            <mesh rotation={[Math.PI / 2, 0, 0]} position={lip.ringPos}>
              <ringGeometry
                args={[lip.ringRadius - 0.012, lip.ringRadius + 0.012, 48]}
              />
              <meshBasicMaterial
                color={isHovered ? '#ffdd44' : '#ffffff'}
                transparent
                opacity={isHovered ? 0.95 : 0.5}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
              />
            </mesh>

            {/* Inward Lip Collar */}
            {config.showInwardLips && (
              <mesh geometry={lip.geo} position={lip.pos}>
                <meshBasicMaterial
                  color={isHovered ? '#ffd044' : '#66c2ff'}
                  transparent
                  opacity={isHovered ? 0.75 : 0.35}
                  side={THREE.DoubleSide}
                  blending={THREE.AdditiveBlending}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* 3D Glass Tubular Conduits between holes */}
      {config.showGlassTubes &&
        conduitTubes.map((tube, idx) => (
          <mesh key={`conduit-tube-${idx}-${layers.length}`} geometry={tube.geo}>
            <meshPhysicalMaterial
              color={new THREE.Color(...tube.color)}
              transparent
              opacity={0.12}
              roughness={0.06}
              clearcoat={1.0}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}

      {/* Directional Flow Arrows */}
      {config.showDiagramArrows && (
        <group>
          {diagramArrows.map((arrow, idx) => (
            <group
              key={`diag-arrow-atom-${idx}`}
              position={arrow.pos}
              rotation={arrow.rot}
              scale={[arrow.scale, arrow.scale, arrow.scale]}
            >
              <mesh position={[0, 0.07, 0]}>
                <coneGeometry args={[0.055, 0.13, 16]} />
                <meshBasicMaterial color="#ff5500" />
              </mesh>
              <mesh position={[-0.035, 0, 0]} rotation={[0, 0, 0.38]}>
                <cylinderGeometry args={[0.018, 0.018, 0.14, 8]} />
                <meshBasicMaterial color="#ff6600" />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* 3D Holographic Pin con Cuantización Atómica de la Esfera Hovereada */}
      <SpherePin layers={layers} />
    </group>
  );
}
