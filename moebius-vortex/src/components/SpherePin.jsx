// ============================================================
// SPHERE PIN 3D — INDICADOR HOLOGRÁFICO & CUANTIZACIÓN ATÓMICA
// ============================================================

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useSimulationState, simulationStore } from '../state/simulationStore.js';

export default function SpherePin({ layers }) {
  const { hoveredSphereIndex, pinPoint, isPinLocked } = useSimulationState();
  const ringRef = useRef();
  const headRef = useRef();

  const layer = hoveredSphereIndex !== null && layers ? layers[hoveredSphereIndex] : null;

  // Calcula la orientación del pin en el espacio 3D
  const { surfacePoint, normal, headPoint, rotationMatrix } = useMemo(() => {
    if (!layer || !pinPoint) {
      return { surfacePoint: null, normal: null, headPoint: null, rotationMatrix: null };
    }

    const p = new THREE.Vector3(...pinPoint);
    const r = layer.radius;
    // Forzar el punto exactamente sobre la superficie de la esfera
    const norm = p.clone().normalize();
    const surf = norm.clone().multiplyScalar(r);
    const stemLength = 0.42;
    const head = surf.clone().add(norm.clone().multiplyScalar(stemLength));

    // Matriz de rotación para orientar el cilindro del vástago a lo largo de la normal
    const up = new THREE.Vector3(0, 1, 0);
    const quat = new THREE.Quaternion().setFromUnitVectors(up, norm);
    const euler = new THREE.Euler().setFromQuaternion(quat);

    return {
      surfacePoint: surf,
      normal: norm,
      headPoint: head,
      rotationEuler: euler,
    };
  }, [layer, pinPoint]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ringRef.current) {
      const s = 1.0 + Math.sin(t * 6) * 0.18;
      ringRef.current.scale.set(s, s, s);
    }
    if (headRef.current) {
      headRef.current.rotation.y = t * 2.5;
      headRef.current.rotation.x = Math.sin(t * 3) * 0.2;
    }
  });

  if (!layer || !surfacePoint) return null;

  const q = layer.quantization;
  const pinColor = layer.hasTopHole ? '#00e5ff' : '#ff9900';
  const rgb = layer.color;
  const sphereColorHex = `rgb(${Math.round(rgb[0] * 255)}, ${Math.round(rgb[1] * 255)}, ${Math.round(rgb[2] * 255)})`;

  return (
    <group>
      {/* 1. Diana pulsante en el punto de contacto con la esfera */}
      <mesh
        ref={ringRef}
        position={surfacePoint}
        rotation={rotationMatrix ? [0, 0, 0] : [0, 0, 0]}
      >
        <sphereGeometry args={[0.038, 16, 16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* Anillo de contacto superficial */}
      <group position={surfacePoint} rotation={rotationMatrix ? [0, 0, 0] : [0, 0, 0]}>
        <mesh>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshBasicMaterial
            color={pinColor}
            wireframe
            transparent
            opacity={0.85}
          />
        </mesh>
      </group>

      {/* 2. Vástago / Aguja 3D del Pin perpendicular a la superficie */}
      {headPoint && (
        <line>
          <bufferGeometry
            attach="geometry"
            onUpdate={(self) => {
              const positions = new Float32Array([
                surfacePoint.x, surfacePoint.y, surfacePoint.z,
                headPoint.x, headPoint.y, headPoint.z,
              ]);
              self.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            }}
          />
          <lineBasicMaterial color={pinColor} linewidth={2} />
        </line>
      )}

      {/* 3. Cabeza de diamante fluorescente del Pin */}
      {headPoint && (
        <mesh ref={headRef} position={headPoint}>
          <octahedronGeometry args={[0.065, 0]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      )}

      {/* 4. Tarjeta Holográfica Flotante (HTML 3D) con Cuantización Atómica */}
      {headPoint && (
        <Html
          position={headPoint}
          distanceFactor={10}
          center
          style={{
            transform: 'translate3d(0, -115%, 0)',
            pointerEvents: 'auto',
          }}
        >
          <div
            style={{
              width: 320,
              background: 'rgba(6, 11, 25, 0.94)',
              border: `1.5px solid ${pinColor}`,
              borderRadius: 8,
              boxShadow: `0 8px 32px rgba(0,0,0,0.85), 0 0 20px ${pinColor}44`,
              backdropFilter: 'blur(12px)',
              color: '#ffffff',
              fontFamily: 'Consolas, monospace',
              padding: '10px 12px',
              fontSize: '0.64rem',
              lineHeight: 1.4,
              userSelect: 'none',
            }}
          >
            {/* Header del Pin */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: 5, marginBottom: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: '0.85rem' }}>📍</span>
                <div>
                  <strong style={{ color: pinColor, fontSize: '0.74rem' }}>
                    PIN: {layer.label.toUpperCase()}
                  </strong>
                  <div style={{ fontSize: '0.54rem', color: '#88bbff' }}>
                    Radio r = {layer.radius.toFixed(3)} u · Polo {layer.hasTopHole ? 'Norte ⬆' : 'Sur ⬇'}
                  </div>
                </div>
              </div>

              {/* Botón de Anclaje / Bloqueo del Pin */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  simulationStore.togglePinLock();
                }}
                style={{
                  background: isPinLocked ? '#ff4444' : 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  color: '#fff',
                  borderRadius: 4,
                  padding: '2px 6px',
                  fontSize: '0.55rem',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
                title={isPinLocked ? 'Desbloquear Pin' : 'Fijar/Anclar Pin'}
              >
                {isPinLocked ? '🔒 Anclado' : '🔓 Libre'}
              </button>
            </div>

            {/* SECCIÓN 1: CUANTIZACIÓN ATÓMICA DE BOHR */}
            <div style={{ background: 'rgba(0, 140, 255, 0.08)', borderRadius: 5, padding: '6px 8px', marginBottom: 6, borderLeft: `3px solid ${sphereColorHex}` }}>
              <div style={{ color: '#66d0ff', fontWeight: 700, fontSize: '0.66rem', marginBottom: 3, display: 'flex', alignItems: 'center', gap: 4 }}>
                <span>⚛️</span> CUANTIZACIÓN ATÓMICA (BOHR)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px 8px', fontSize: '0.60rem' }}>
                <div>Nivel Cuántico: <strong style={{ color: '#ffffff' }}>n = {q.n}</strong></div>
                <div>Capa: <strong style={{ color: '#ffd060' }}>{q.shellLetter}</strong></div>
                <div>Energía Ligada: <strong style={{ color: '#ff6666' }}>{q.energyFormatted}</strong></div>
                <div>Salto Lyman: <strong style={{ color: '#aaff66' }}>ΔE = {q.deltaEFormatted}</strong></div>
                <div>Momento Angular: <strong style={{ color: '#66e5ff' }}>L = {q.angularMomentum}</strong></div>
                <div>λ de Broglie: <strong style={{ color: '#ffd4aa' }}>λ = {q.deBroglie} u</strong></div>
              </div>
            </div>

            {/* SECCIÓN 2: EQUIVALENCIA CONJETURA DE HODGE */}
            <div style={{ background: 'rgba(255, 120, 0, 0.08)', borderRadius: 5, padding: '6px 8px', borderLeft: '3px solid #ffaa44' }}>
              <div style={{ color: '#ffaa44', fontWeight: 700, fontSize: '0.66rem', marginBottom: 3, display: 'flex', alignItems: 'center', gap: 4 }}>
                <span>📐</span> CONJETURA DE HODGE (CICLO)
              </div>
              <div style={{ fontSize: '0.58rem', color: '#dddddd', lineHeight: 1.35 }}>
                <div>Ciclo Racional: <strong style={{ color: '#aaffaa' }}>{q.rationalCycle}</strong></div>
                <div>Cohomología: <strong style={{ color: '#66ccff' }}>{q.hodgeClass}</strong></div>
                <div>Monodromía: <span style={{ color: '#ffccaa' }}>{q.monodromy}</span></div>
              </div>
            </div>

            {/* Tip de uso */}
            <div style={{ marginTop: 5, fontSize: '0.52rem', color: 'rgba(255,255,255,0.45)', textAlign: 'center' }}>
              {isPinLocked ? 'Pin bloqueado. Clic en "Anclado" para seguir explorando.' : 'Mueve el ratón sobre cualquier esfera para mover el pin.'}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
