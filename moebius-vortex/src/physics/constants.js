// ============================================================
// HODGE-BOHR CONCENTRIC LABYRINTH CONSTANTS
// Bridge between Hodge Conjecture (Clay Millennium) & Bohr Atomic Model
// ============================================================

export const OUTER_RADIUS = 3.8;
export const NUCLEUS_RADIUS = 0.20; // Centro nuclear diminuto (límite atómico)
export const DEFAULT_RING_COUNT = 8; // Mínimo 8 esferas + centro

export const RYDBERG_ENERGY = 13.6; // eV

// Notación espectroscópica atómica clásica (de exterior a interior)
export const ATOMIC_SHELL_NAMES = ['Shell Q (n=8)', 'Shell P (n=7)', 'Shell O (n=6)', 'Shell N (n=5)', 'Shell M (n=4)', 'Shell L (n=3)', 'Shell K (n=2)', 'Orbital Fundamental (n=1)'];

export const ATOMIC_SHELL_LETTERS = ['Q', 'P', 'O', 'N', 'M', 'L', 'K', '1s'];

/**
 * Calcula la cuantización atómica completa de Bohr y equivalencia con ciclos de Hodge
 */
export function getAtomicQuantization(bohrN, radius, layerIndex, totalLayers) {
  const n = Math.max(1, bohrN);
  const energy = -RYDBERG_ENERGY / (n * n); // eV
  const groundEnergy = -RYDBERG_ENERGY; // -13.6 eV
  const deltaE = Math.abs(energy - groundEnergy); // Transición de Lyman hacia n=1
  const angularMomentum = `${n}ℏ`; // L = n * hbar
  const deBroglie = ((2 * Math.PI * radius) / n).toFixed(3);
  const shellLetter = ATOMIC_SHELL_LETTERS[totalLayers - n] || `n=${n}`;
  const relativeVelocity = (1.0 / n).toFixed(3); // v_n proporcional a 1/n

  // Mapeo a la Conjetura de Hodge (Descomposición de Hodge H^{p,q})
  const p = Math.max(1, Math.min(4, 5 - Math.ceil(n / 2)));
  const hodgeClass = `H^(${p},${p})(X) ∩ H^(${2 * p})(X, ℚ)`;
  const rationalCycle = `γ_${n} = [Z_${shellLetter}]`;
  const monodromy = (layerIndex % 2 === 0)
    ? 'T(δ) = δ + ⟨δ, Δ_N⟩ Δ_N (Polo Norte)'
    : 'T(δ) = δ - ⟨δ, Δ_S⟩ Δ_S (Polo Sur)';

  return {
    n,
    energy,
    energyFormatted: `${energy.toFixed(3)} eV`,
    deltaE,
    deltaEFormatted: `${deltaE.toFixed(3)} eV`,
    angularMomentum,
    deBroglie,
    shellLetter,
    relativeVelocity,
    p,
    hodgeClass,
    rationalCycle,
    monodromy,
  };
}

/**
 * Escala cromática de energía cuántica de electrones:
 * n=8 (exterior poco ligado) = Azul eléctrico frío (~0.2 eV)
 * n=4..5 (capas medias)      = Cian -> Verde esmeralda -> Amarillo
 * n=1..2 (capas profundas)   = Naranja -> Rojo incandescente -> Blanco nuclear (13.6 eV)
 */
export function getLabyrinthColor(layerT) {
  const t = Math.max(0, Math.min(1, layerT));
  if (t < 0.25) {
    const k = t / 0.25;
    return [0.05 + 0.1 * k, 0.55 + 0.35 * k, 1.0]; // Azul cian electrónico
  } else if (t < 0.5) {
    const k = (t - 0.25) / 0.25;
    return [0.15 + 0.45 * k, 0.95, 0.85 - 0.65 * k]; // Verde esmeralda a Lima
  } else if (t < 0.75) {
    const k = (t - 0.5) / 0.25;
    return [0.6 + 0.4 * k, 0.9 - 0.45 * k, 0.15 * (1 - k)]; // Amarillo solar a Naranja ígneo
  } else {
    const k = (t - 0.75) / 0.25;
    return [1.0, 0.45 * (1 - k) + 0.95 * k, 0.1 * (1 - k) + 0.9 * k]; // Rojo plasma a Blanco nuclear
  }
}

/**
 * Genera N esferas concéntricas (mínimo 8) con espacio reducido entre capas
 * y alternancia estricta de 1 agujero polar:
 * - Esfera 1 (n=N): Agujero ARRIBA (Norte)
 * - Esfera 2 (n=N-1): Agujero ABAJO (Sur)
 * - ...
 * - Esfera N (n=1): Conduce al Núcleo Central
 */
export function generateLabyrinthLayers(count = 8, outerR = OUTER_RADIUS, coreR = NUCLEUS_RADIUS) {
  const n = Math.max(8, Math.min(14, Math.round(count)));
  const layers = [];

  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    // Espacio reducido compacto: compresión suave con ley de potencias
    const radius = coreR + (outerR - coreR) * Math.pow(1 - t, 0.92);

    // Número cuántico principal del modelo atómico de Bohr
    const bohrN = n - i;
    const energy = -RYDBERG_ENERGY / (bohrN * bohrN);

    // 1 agujero alterno: pares (0,2,4..) arriba, impares (1,3,5..) abajo
    const holePosition = (i % 2 === 0) ? 'top' : 'bottom';
    const gateAngle = 0.20 + i * (0.06 / (n - 1));

    const shellLabel = i < ATOMIC_SHELL_NAMES.length
      ? ATOMIC_SHELL_NAMES[i]
      : `Orbital n=${bohrN}`;

    const quantization = getAtomicQuantization(bohrN, radius, i, n);

    layers.push({
      index: i,
      label: `Esfera ${i + 1} · ${shellLabel}`,
      bohrN,
      radius: Math.max(coreR * 1.04, radius),
      holePosition,
      hasTopHole: holePosition === 'top',
      hasBottomHole: holePosition === 'bottom',
      gateAngle,
      color: getLabyrinthColor(t),
      energy,
      quantization,
      speed: 1.1 + (i / n) * 0.9, // aceleración relativista hacia el centro
    });
  }

  return layers;
}

export const DEFAULT_LAYERS = generateLabyrinthLayers(DEFAULT_RING_COUNT);
