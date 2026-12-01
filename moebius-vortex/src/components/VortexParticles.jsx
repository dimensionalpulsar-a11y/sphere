// ============================================================
// VORTEX PARTICLES — 8 FLUJOS TUBULARES DE ELECTRONES (BOHR)
//
// Defaults:
// - 8 Esferas concéntricas (n=8 a n=1)
// - 8 Flujos tubulares simultáneos distribuidos a 360°
// - Menos partículas (5120) para máxima nitidez
// - Menos velocidad (0.75) para trazado suave y relajado
// ============================================================

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useControls } from 'leva';
import {
  generateLabyrinthLayers,
  OUTER_RADIUS,
  NUCLEUS_RADIUS,
  getLabyrinthColor,
} from '../physics/constants.js';
import { useSimulationState } from '../state/simulationStore.js';

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aOpacity;
  attribute float aInCore;
  varying vec3 vColor;
  varying float vOpacity;
  varying float vInCore;

  void main() {
    vColor = color;
    vOpacity = aOpacity;
    vInCore = aInCore;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);

    float sizeScale = aInCore > 0.5 ? 1.8 : 1.2;
    gl_PointSize = (aSize * sizeScale) * (260.0 / -mvPosition.z);
    gl_PointSize = clamp(gl_PointSize, 2.0, 40.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vOpacity;
  varying float vInCore;

  void main() {
    vec2 center = gl_PointCoord - vec2(0.5);
    float dist = length(center);
    if (dist > 0.5) discard;

    float core = smoothstep(0.5, 0.05, dist);
    float glow = exp(-dist * dist * (vInCore > 0.5 ? 3.5 : 6.5));

    vec3 finalColor = vColor;
    if (vInCore > 0.5) {
      finalColor = mix(vColor, vec3(1.0, 0.98, 0.92), 0.75) * 1.6;
    }

    float alpha = (core * 0.9 + glow * 0.45) * vOpacity;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

const _tangent = new THREE.Vector3();
const _normal = new THREE.Vector3();
const _binormal = new THREE.Vector3();
const _centerline = new THREE.Vector3();

export default function VortexParticles() {
  const pointsRef = useRef();
  const timeRef = useRef(0);

  const config = useControls('Flujo de Electrones (8 Flujos)', {
    layerCount: { value: 8, min: 8, max: 12, step: 1, label: 'N° Esferas (Def: 8)' },
    streamCount: { value: 8, min: 1, max: 12, step: 1, label: 'N° Flujos Tubulares' },
    particleCount: { value: 5120, min: 1024, max: 16384, step: 512, label: 'N° Electrones (Menos)' },
    electronSpeed: { value: 0.75, min: 0.2, max: 3.0, step: 0.05, label: 'Velocidad (Suave)' },
    swirlSpeed: { value: 8.0, min: 0.5, max: 16.0, step: 0.2, label: 'Giro Spin Cuántico (8.0)' },
    coreRadius: { value: 0.20, min: 0.08, max: 0.35, step: 0.01, label: 'Radio Núcleo' },
    coreRetention: { value: 3.5, min: 0.5, max: 10.0, step: 0.5, label: 'Confinamiento Nuclear' },
    showCoreGlow: { value: true, label: 'Brillo Nuclear' },
  });

  const TOTAL = config.particleCount;

  const { layerCount } = useSimulationState();
  const activeLayerCount = layerCount ?? config.layerCount ?? 8;

  // Generate dynamic tightly spaced atomic shells
  const layers = useMemo(() => {
    return generateLabyrinthLayers(activeLayerCount, OUTER_RADIUS, config.coreRadius);
  }, [activeLayerCount, config.coreRadius]);

  // Buffer state
  const { pos, col, siz, opa, inCoreArr, pData } = useMemo(() => {
    const p = new Float32Array(TOTAL * 3);
    const c = new Float32Array(TOTAL * 3);
    const s = new Float32Array(TOTAL);
    const o = new Float32Array(TOTAL);
    const ic = new Float32Array(TOTAL);

    const data = new Array(TOTAL);
    const numChannels = layers.length - 1;
    const numStreams = config.streamCount;

    for (let i = 0; i < TOTAL; i++) {
      const roll = Math.random();
      const isCore = roll < 0.22;
      const channelIdx = isCore ? numChannels - 1 : Math.floor(Math.random() * numChannels);
      const isDown = channelIdx % 2 === 0;

      // Assign particle to one of the 8 streams (symmetrically around 360°)
      const streamIdx = i % numStreams;
      const streamBaseAngle = (streamIdx / numStreams) * Math.PI * 2;

      data[i] = {
        channel: channelIdx,
        streamIdx,
        streamBaseAngle,
        progress: Math.random(),
        isDown,
        tubeRho: Math.sqrt(Math.random()),
        tubeAngle: Math.random() * Math.PI * 2,
        inHoleTransit: false,
        holeProgress: 0,
        holeFromR: 0,
        holeToR: 0,
        inCore: isCore,
        coreDwell: Math.random() * config.coreRetention,
        coreTheta: Math.random() * Math.PI * 2,
        corePhi: Math.random() * Math.PI,
        coreSpeed: 2.5 + Math.random() * 3.0,
      };

      const tColor = isCore ? 1.0 : channelIdx / (layers.length - 1);
      const rgb = getLabyrinthColor(tColor);
      c[i * 3] = rgb[0];
      c[i * 3 + 1] = rgb[1];
      c[i * 3 + 2] = rgb[2];

      s[i] = 0.046 + Math.random() * 0.016;
      o[i] = 0.90;
      ic[i] = isCore ? 1.0 : 0.0;
    }

    return { pos: p, col: c, siz: s, opa: o, inCoreArr: ic, pData: data };
  }, [TOTAL, layers, config.streamCount, config.coreRetention]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(siz, 1));
    geo.setAttribute('aOpacity', new THREE.BufferAttribute(opa, 1));
    geo.setAttribute('aInCore', new THREE.BufferAttribute(inCoreArr, 1));
    return geo;
  }, [pos, col, siz, opa, inCoreArr]);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, []);

  // === 8 TUBULAR STREAMS RELAXED VELOCITY LOOP ===
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.033);
    timeRef.current += dt;
    const time = timeRef.current;

    const numLayers = layers.length;
    const numChannels = numLayers - 1;
    const speedBase = config.electronSpeed;
    const tubeR = 0.042; // Calibre fijo del haz tubular 3D
    const swirl = config.swirlSpeed;
    const coreR = config.coreRadius;

    for (let i = 0; i < TOTAL; i++) {
      const i3 = i * 3;
      const p = pData[i];

      // ========================================================
      // 1. ELECTRONS IN THE ATOMIC NUCLEUS (CENTRO PEQUEÑO)
      // ========================================================
      if (p.inCore) {
        p.coreDwell -= dt;
        p.coreTheta += p.coreSpeed * dt;
        p.corePhi += p.coreSpeed * 0.65 * dt;

        const rad = coreR * (0.16 + 0.78 * Math.pow(Math.abs(Math.sin(time * 2.8 + i)), 0.6));
        const cx = rad * Math.sin(p.corePhi) * Math.cos(p.coreTheta);
        const cy = rad * Math.cos(p.corePhi);
        const cz = rad * Math.sin(p.corePhi) * Math.sin(p.coreTheta);

        pos[i3] = cx;
        pos[i3 + 1] = cy;
        pos[i3 + 2] = cz;

        col[i3] = 1.0;
        col[i3 + 1] = 0.96;
        col[i3 + 2] = 0.88;
        opa[i] = 1.0;
        inCoreArr[i] = 1.0;

        if (p.coreDwell <= 0) {
          p.inCore = false;
          p.channel = 0;
          p.isDown = true;
          p.progress = 0;
          p.inHoleTransit = false;
          inCoreArr[i] = 0.0;
        }
        continue;
      }

      // ========================================================
      // 2. TRANSIT THROUGH THE SINGLE HOLE INTO NEXT INNER ORBITAL
      // ========================================================
      if (p.inHoleTransit) {
        p.holeProgress += dt * speedBase * 2.5;

        const hT = Math.min(1.0, p.holeProgress);
        const ease = hT * hT * (3.0 - 2.0 * hT);
        const currentR = p.holeFromR + (p.holeToR - p.holeFromR) * ease;

        const isSouthHole = p.isDown;
        const targetGateAngle = layers[p.channel + 1].gateAngle;

        const theta = isSouthHole
          ? Math.PI - targetGateAngle * (1.0 - ease * 0.5)
          : targetGateAngle * (1.0 - ease * 0.5);

        // Helical offset tied to this specific stream (of the 8 streams)
        const basePhi = p.streamBaseAngle + (p.channel % 2 === 0 ? -1 : 1) * 0.22 * (1.0 - ease);

        _centerline.set(
          currentR * Math.sin(theta) * Math.cos(basePhi),
          currentR * Math.cos(theta),
          currentR * Math.sin(theta) * Math.sin(basePhi)
        );

        _normal.copy(_centerline).normalize();
        _tangent.set(0, isSouthHole ? -1 : 1, 0).cross(_normal).normalize();
        _binormal.crossVectors(_normal, _tangent).normalize();

        const constrictedTubeR = tubeR * (0.65 + 0.35 * Math.sin(ease * Math.PI));
        const rOffset = p.tubeRho * constrictedTubeR;
        const spinAngle = p.tubeAngle + time * swirl;

        const px = _centerline.x + rOffset * (Math.cos(spinAngle) * _normal.x + Math.sin(spinAngle) * _binormal.x);
        const py = _centerline.y + rOffset * (Math.cos(spinAngle) * _normal.y + Math.sin(spinAngle) * _binormal.y);
        const pz = _centerline.z + rOffset * (Math.cos(spinAngle) * _normal.z + Math.sin(spinAngle) * _binormal.z);

        pos[i3] = px;
        pos[i3 + 1] = py;
        pos[i3 + 2] = pz;

        const tColor = (p.channel + ease) / (numLayers - 1);
        const rgb = getLabyrinthColor(tColor);
        col[i3] = rgb[0];
        col[i3 + 1] = rgb[1];
        col[i3 + 2] = rgb[2];

        if (hT >= 1.0) {
          p.inHoleTransit = false;
          p.channel += 1;
          p.isDown = !p.isDown;
          p.progress = 0.0;

          if (p.channel >= numChannels) {
            p.inCore = true;
            p.coreDwell = config.coreRetention * (0.8 + Math.random() * 0.5);
            inCoreArr[i] = 1.0;
          }
        }
        continue;
      }

      // ========================================================
      // 3. 3D TUBULAR ORBITAL FLOW (1 of the 8 Streams)
      // ========================================================
      const outerSphere = layers[p.channel];
      const innerSphere = layers[p.channel + 1];
      const midRadius = (outerSphere.radius + innerSphere.radius) * 0.5;

      const speed = speedBase * (1.0 + (p.channel / numChannels) * 0.45);
      p.progress += dt * speed * 0.40;

      const prog = Math.min(1.0, p.progress);
      const startAngle = outerSphere.gateAngle;
      const endAngle = innerSphere.gateAngle;

      let theta;
      if (p.isDown) {
        theta = startAngle + prog * (Math.PI - startAngle - endAngle);
      } else {
        theta = (Math.PI - startAngle) - prog * (Math.PI - startAngle - endAngle);
      }

      // Base azimuth for this stream + subtle helical wave
      const basePhi = p.streamBaseAngle + Math.sin(prog * Math.PI) * 0.22;

      const cx = midRadius * Math.sin(theta) * Math.cos(basePhi);
      const cy = midRadius * Math.cos(theta);
      const cz = midRadius * Math.sin(theta) * Math.sin(basePhi);
      _centerline.set(cx, cy, cz);

      const dTheta = p.isDown ? 1.0 : -1.0;
      _tangent.set(
        midRadius * Math.cos(theta) * Math.cos(basePhi) * dTheta,
        -midRadius * Math.sin(theta) * dTheta,
        midRadius * Math.cos(theta) * Math.sin(basePhi) * dTheta
      ).normalize();

      _normal.set(cx, cy, cz).normalize();
      _binormal.crossVectors(_tangent, _normal).normalize();
      _normal.crossVectors(_binormal, _tangent).normalize();

      const rOffset = p.tubeRho * tubeR;
      const spinAngle = p.tubeAngle + time * swirl * (p.isDown ? 1 : -1);

      const px = cx + rOffset * (Math.cos(spinAngle) * _normal.x + Math.sin(spinAngle) * _binormal.x);
      const py = cy + rOffset * (Math.cos(spinAngle) * _normal.y + Math.sin(spinAngle) * _binormal.y);
      const pz = cz + rOffset * (Math.cos(spinAngle) * _normal.z + Math.sin(spinAngle) * _binormal.z);

      pos[i3] = px;
      pos[i3 + 1] = py;
      pos[i3 + 2] = pz;

      const tColor = p.channel / (numLayers - 1);
      const rgb = getLabyrinthColor(tColor);
      col[i3] = rgb[0];
      col[i3 + 1] = rgb[1];
      col[i3 + 2] = rgb[2];
      opa[i] = 0.90;
      inCoreArr[i] = 0.0;

      if (prog >= 1.0) {
        if (p.channel < numChannels - 1) {
          p.inHoleTransit = true;
          p.holeProgress = 0.0;
          p.holeFromR = midRadius;
          const nextInnerSphere = layers[p.channel + 2];
          p.holeToR = (innerSphere.radius + nextInnerSphere.radius) * 0.5;
        } else {
          p.inCore = true;
          p.coreDwell = config.coreRetention * (0.8 + Math.random() * 0.5);
          inCoreArr[i] = 1.0;
        }
      }
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
    geometry.attributes.aOpacity.needsUpdate = true;
    geometry.attributes.aInCore.needsUpdate = true;
  });

  return (
    <group>
      {/* 8 Tubular Electron Streams in 3D */}
      <points ref={pointsRef} geometry={geometry} material={material} />

      {/* Atomic Nucleus Core Pulsating Glow */}
      {config.showCoreGlow && (
        <group position={[0, 0, 0]}>
          <mesh>
            <sphereGeometry args={[config.coreRadius * 0.9, 32, 32]} />
            <meshBasicMaterial
              color="#ff1a00"
              transparent
              opacity={0.35}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          <mesh>
            <sphereGeometry args={[config.coreRadius * 0.45, 24, 24]} />
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={0.92}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          <pointLight
            color="#ff3300"
            intensity={4.0}
            distance={config.coreRadius * 9.0}
            decay={2}
          />
        </group>
      )}
    </group>
  );
}
