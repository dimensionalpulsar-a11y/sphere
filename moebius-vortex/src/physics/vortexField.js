// ============================================================
// VORTEX VECTOR FIELD
// Computes forces for particle motion in the Möbius vortex
// ============================================================

import * as THREE from 'three';
import { VORTEX_DEFAULTS, OUTER_RADIUS, NUCLEUS_RADIUS } from './constants.js';

const _v = new THREE.Vector3();
const _radial = new THREE.Vector3();
const _tangent = new THREE.Vector3();
const _axis = new THREE.Vector3(0, 1, 0);
const _up = new THREE.Vector3(0, 1, 0);

/**
 * Compute the vortex force at a given position.
 * Combines: radial inflow + tangential spin + Möbius twist + turbulence
 *
 * @param {THREE.Vector3} position - particle world position
 * @param {THREE.Vector3} outForce - output force vector (mutated)
 * @param {number} time - elapsed simulation time
 * @param {object} params - vortex parameters override
 */
export function computeVortexForce(position, outForce, time, params = {}) {
  const {
    strength = VORTEX_DEFAULTS.strength,
    spin = VORTEX_DEFAULTS.spin,
    turbulence = VORTEX_DEFAULTS.turbulence,
    moebiusTwist = VORTEX_DEFAULTS.moebiusTwist,
  } = params;

  const r = position.length();
  if (r < 0.001) {
    outForce.set(0, 0, 0);
    return;
  }

  // Normalized radial direction (outward from center)
  _radial.copy(position).normalize();

  // === 1. Radial inward force (grows as particle approaches center) ===
  // F_radial = -strength / (r² + ε)  — capped to prevent explosion
  const radialMag = -strength / (r * r + 0.05);

  // === 2. Tangential spin force (creates spiral) ===
  // Cross product with vertical axis gives tangent direction
  _tangent.crossVectors(_up, _radial).normalize();
  if (_tangent.lengthSq() < 0.001) {
    // Particle is on the axis — use arbitrary perpendicular
    _tangent.set(1, 0, 0);
  }
  const tangentMag = spin / (r + 0.2);

  // === 3. Möbius twist component ===
  // Adds a twist that increases near the vortex funnel (south pole)
  // The twist rotates the tangential direction around the radial axis
  const southPoleFactor = Math.max(0, -position.y / (r + 0.01)); // 0 at equator/north, 1 at south
  const twistAngle = moebiusTwist * southPoleFactor * southPoleFactor;
  _tangent.applyAxisAngle(_radial, twistAngle);

  // === 4. Vortex funnel pull (stronger near south pole) ===
  const funnelPull = southPoleFactor * southPoleFactor * strength * 0.5;

  // === 5. Turbulence (noise-based perturbation) ===
  const turbX = turbulence * Math.sin(time * 3.7 + position.x * 5.0) * Math.cos(time * 2.3 + position.z * 4.0);
  const turbY = turbulence * Math.cos(time * 4.1 + position.y * 6.0) * Math.sin(time * 1.9 + position.x * 3.0);
  const turbZ = turbulence * Math.sin(time * 2.9 + position.z * 4.5) * Math.cos(time * 3.3 + position.y * 5.0);

  // === Combine forces ===
  outForce.set(0, 0, 0);

  // Radial
  outForce.addScaledVector(_radial, radialMag);

  // Tangential spin
  outForce.addScaledVector(_tangent, tangentMag);

  // Funnel pull (always downward toward south pole / vortex)
  outForce.y -= funnelPull;

  // Turbulence
  outForce.x += turbX;
  outForce.y += turbY;
  outForce.z += turbZ;

  // === Boundary: soft repulsion from nucleus ===
  if (r < NUCLEUS_RADIUS * 2) {
    const repulsion = Math.pow((NUCLEUS_RADIUS * 2 - r) / NUCLEUS_RADIUS, 2) * 3.0;
    outForce.addScaledVector(_radial, repulsion);
  }
}

/**
 * Compute the Möbius-sphere surface position for given parameters.
 * Creates a non-orientable surface with vortex opening at south pole.
 *
 * @param {number} u - azimuthal angle [0, 2π]
 * @param {number} v - polar angle [0, π]
 * @param {number} time - animation time
 * @param {THREE.Vector3} out - output position
 */
export function moebiusSurfacePoint(u, v, time, out) {
  const R = OUTER_RADIUS;

  // Base sphere
  const sinV = Math.sin(v);
  const cosV = Math.cos(v);

  // Vortex deformation near south pole (v → π)
  const vortexZone = Math.max(0, (v - Math.PI * 0.55) / (Math.PI * 0.45));
  const vortexFactor = vortexZone * vortexZone * vortexZone; // cubic ease-in

  // Radius contracts in the vortex
  const r = R * sinV * (1 - vortexFactor * 0.6);

  // Möbius twist: half-turn in the vortex zone
  const twist = vortexFactor * Math.PI + time * 0.3;

  // Vortex spiral
  const spiralU = u + twist + vortexFactor * u * 0.3;

  // Height deformation: vortex pulls surface inward
  const z = R * cosV - vortexFactor * R * 0.8;

  // Self-intersection: inner surface curves back up
  const selfIntersect = vortexFactor * Math.sin(u * 2 + time) * 0.3;

  out.set(
    r * Math.cos(spiralU) + selfIntersect * Math.cos(u * 3),
    z,
    r * Math.sin(spiralU) + selfIntersect * Math.sin(u * 3)
  );
}

/**
 * Spawn a particle on the outer Möbius sphere surface.
 * Returns position + initial velocity tangent to surface.
 */
export function spawnOnSurface(outPos, outVel, time) {
  const u = Math.random() * Math.PI * 2;
  const v = Math.random() * Math.PI * 0.6; // bias toward north (away from vortex)

  moebiusSurfacePoint(u, v, time, outPos);

  // Initial velocity: tangential to surface with slight inward drift
  const speed = 0.1 + Math.random() * 0.2;
  outVel.set(
    -Math.sin(u) * speed,
    -0.05,
    Math.cos(u) * speed
  );
}
