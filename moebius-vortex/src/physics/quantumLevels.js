// ============================================================
// QUANTUM LEVELS & ELECTRON MASS JUMP LOGIC
// Dynamic multi-layer support (8 to 12 layers)
// ============================================================

import { DEFAULT_LAYERS, generateMassJumps, RYDBERG_ENERGY, ELECTRON_MASS, FINE_STRUCTURE } from './constants.js';

/**
 * Determine which layer/shell a particle belongs to based on radius.
 * Returns index (0 = outermost L1, layers.length - 1 = innermost L_N)
 */
export function getShellIndex(r, layers = DEFAULT_LAYERS) {
  let bestIndex = 0;
  let bestDist = Infinity;

  for (let i = 0; i < layers.length; i++) {
    const dist = Math.abs(r - layers[i].radius);
    if (dist < bestDist) {
      bestDist = dist;
      bestIndex = i;
    }
  }

  return bestIndex;
}

/**
 * Detect transition between layers (quantum jump).
 */
export function detectShellTransition(prevR, currR, layers = DEFAULT_LAYERS) {
  const prevShell = getShellIndex(prevR, layers);
  const currShell = getShellIndex(currR, layers);

  if (prevShell === currShell) return null;

  const fromEnergy = layers[prevShell].energy;
  const toEnergy = layers[currShell].energy;

  return {
    fromShell: prevShell,
    toShell: currShell,
    fromLabel: layers[prevShell].label,
    toLabel: layers[currShell].label,
    jumpEnergy: Math.abs(toEnergy - fromEnergy),
    direction: currShell > prevShell ? 'inward' : 'outward', // higher index = inner
    targetLayer: layers[currShell],
  };
}

/**
 * Apply discrete mass jump impulse & emission flash.
 */
export function applyMassJump(particle, transition, layers = DEFAULT_LAYERS) {
  if (!transition) return null;

  const toLayer = layers[transition.toShell];
  const massMultiplier = 1 + (layers.length - transition.toShell) * 0.15;
  const impulseMag = 0.3 / (transition.toShell + 1);

  const impulseScale = transition.direction === 'inward'
    ? 1.0 + impulseMag
    : 1.0 - impulseMag * 0.4;

  const newSize = 0.03 + (layers.length - transition.toShell) * 0.012;
  const emitPhoton = transition.direction === 'inward' && transition.jumpEnergy > 0.5;

  return {
    color: toLayer.color,
    size: newSize,
    velocityScale: impulseScale,
    emitPhoton,
    photonEnergy: transition.jumpEnergy,
    shellIndex: transition.toShell,
    orbitalSpeed: toLayer.orbitalSpeed,
    label: toLayer.label,
  };
}

/**
 * Get visuals for a specific layer.
 */
export function getQuantumVisuals(shellIndex, layers = DEFAULT_LAYERS) {
  const idx = Math.min(Math.max(0, shellIndex), layers.length - 1);
  const layer = layers[idx];

  return {
    color: layer.color,
    size: 0.03 + (layers.length - idx) * 0.01,
    glowIntensity: 1.0 + (layers.length - idx) * 0.25,
    orbitalSpeed: layer.orbitalSpeed,
    energy: layer.energy,
    label: layer.label,
  };
}
