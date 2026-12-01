// ============================================================
// SIMULATION STORE — SHARED STATE
// - Transparencia (20% def)
// - Visibilidad de Esferas (Ciclo automático cada 30 segundos)
// - Navegación 3D, Zoom & Rotación en ambos ejes
// - Detección de paso de ratón & PIN 3D
// ============================================================

import { useState, useEffect } from 'react';

const state = {
  // Transparencia & Capas
  transparency: 0.20, // 20% por default
  spheresVisible: true, // Mostrar / Ocultar Esferas
  layerCount: 8, // 8 esferas por defecto

  // Ciclo automático de ocultación/aparición cada 30 segundos por defecto
  autoCycleEnabled: true,
  cycleCountdown: 30,

  // Detección de paso de ratón & PIN 3D
  hoveredSphereIndex: null,
  pinPoint: null, // [x, y, z]
  isPinLocked: false,

  // Cámara 3D: Rotación en ambos ejes, Zoom y Navegación
  autoRotate: true,
  autoRotateSpeed: 0.35,
  currentAzimuthDeg: 0,
  currentPolarDeg: 87,
  currentDistance: 9.4,
  cameraCommand: null,
};

const listeners = new Set();

function notify() {
  for (const fn of listeners) {
    try {
      fn();
    } catch (err) {
      console.error('Error in simulationStore listener:', err);
    }
  }
}

// Timer del ciclo de 30 segundos
let cycleTimer = 30;
if (typeof window !== 'undefined') {
  setInterval(() => {
    if (!state.autoCycleEnabled) return;
    cycleTimer -= 1;
    if (cycleTimer <= 0) {
      cycleTimer = 30;
      state.spheresVisible = !state.spheresVisible;
      state.cycleCountdown = 30;
      notify();
    } else {
      state.cycleCountdown = cycleTimer;
      notify();
    }
  }, 1000);
}

export const simulationStore = {
  getState() {
    return state;
  },

  // --- Transparencia ---
  setTransparency(val) {
    const clamped = Math.max(0.05, Math.min(0.95, Number(val)));
    state.transparency = clamped;
    notify();
  },

  // --- Visibilidad de Esferas & Ciclo de 30 Segundos ---
  toggleSpheresVisible() {
    state.spheresVisible = !state.spheresVisible;
    cycleTimer = 30;
    state.cycleCountdown = 30;
    notify();
  },

  setSpheresVisible(val) {
    state.spheresVisible = Boolean(val);
    cycleTimer = 30;
    state.cycleCountdown = 30;
    notify();
  },

  toggleAutoCycle() {
    state.autoCycleEnabled = !state.autoCycleEnabled;
    cycleTimer = 30;
    state.cycleCountdown = 30;
    notify();
  },

  // --- Hover y PIN 3D ---
  setHoveredSphere(index, point = null) {
    if (state.isPinLocked && index !== null && state.hoveredSphereIndex !== null) {
      return;
    }
    state.hoveredSphereIndex = index;
    if (point) {
      state.pinPoint = Array.isArray(point) ? point : [point.x, point.y, point.z];
    }
    notify();
  },

  setPinPoint(point) {
    if (point) {
      state.pinPoint = Array.isArray(point) ? point : [point.x, point.y, point.z];
      notify();
    }
  },

  togglePinLock() {
    state.isPinLocked = !state.isPinLocked;
    notify();
  },

  clearHover(force = false) {
    if (state.isPinLocked && !force) return;
    state.hoveredSphereIndex = null;
    state.pinPoint = null;
    notify();
  },

  // --- Cámara 3D: Rotación en ambos ejes ---
  rotateHorizontal(deltaDeg) {
    state.cameraCommand = {
      type: 'ROTATE_DELTA',
      deltaAzimuth: (deltaDeg * Math.PI) / 180,
      deltaPolar: 0,
      timestamp: Date.now(),
    };
    notify();
  },

  rotateVertical(deltaDeg) {
    state.cameraCommand = {
      type: 'ROTATE_DELTA',
      deltaAzimuth: 0,
      deltaPolar: (deltaDeg * Math.PI) / 180,
      timestamp: Date.now(),
    };
    notify();
  },

  setRotation(azimuthDeg, polarDeg) {
    state.cameraCommand = {
      type: 'SET_ANGLES',
      azimuth: (azimuthDeg * Math.PI) / 180,
      polar: (polarDeg * Math.PI) / 180,
      timestamp: Date.now(),
    };
    notify();
  },

  // --- Cámara 3D: Zoom ---
  zoomIn() {
    state.cameraCommand = {
      type: 'ZOOM_DELTA',
      deltaDistance: -1.2,
      timestamp: Date.now(),
    };
    notify();
  },

  zoomOut() {
    state.cameraCommand = {
      type: 'ZOOM_DELTA',
      deltaDistance: 1.2,
      timestamp: Date.now(),
    };
    notify();
  },

  setZoomDistance(dist) {
    const clamped = Math.max(2.5, Math.min(22.0, Number(dist)));
    state.cameraCommand = {
      type: 'SET_DISTANCE',
      distance: clamped,
      timestamp: Date.now(),
    };
    notify();
  },

  // --- Cámara 3D: Vistas Preestablecidas ---
  setPresetView(preset) {
    let az = 0;
    let pol = Math.PI / 2;
    let dist = 9.4;

    if (preset === 'front') {
      az = 0;
      pol = Math.PI / 2;
      dist = 9.4;
    } else if (preset === 'isometric') {
      az = Math.PI / 4;
      pol = Math.PI / 3;
      dist = 9.8;
    } else if (preset === 'top') {
      az = 0;
      pol = 0.08;
      dist = 9.0;
    } else if (preset === 'bottom') {
      az = 0;
      pol = Math.PI - 0.08;
      dist = 9.0;
    }

    state.cameraCommand = {
      type: 'SET_PRESET',
      azimuth: az,
      polar: pol,
      distance: dist,
      timestamp: Date.now(),
      preset,
    };
    notify();
  },

  // --- Auto-Giro ---
  toggleAutoRotate() {
    state.autoRotate = !state.autoRotate;
    notify();
  },

  setAutoRotateSpeed(speed) {
    state.autoRotateSpeed = Number(speed);
    notify();
  },

  // --- Actualización desde el controlador de cámara Three.js ---
  updateCameraState(azRad, polRad, dist) {
    let azDeg = Math.round((azRad * 180) / Math.PI) % 360;
    if (azDeg < 0) azDeg += 360;
    const polDeg = Math.round((polRad * 180) / Math.PI);
    const roundDist = Math.round(dist * 10) / 10;

    let changed = false;
    if (state.currentAzimuthDeg !== azDeg) {
      state.currentAzimuthDeg = azDeg;
      changed = true;
    }
    if (state.currentPolarDeg !== polDeg) {
      state.currentPolarDeg = polDeg;
      changed = true;
    }
    if (Math.abs(state.currentDistance - roundDist) >= 0.15) {
      state.currentDistance = roundDist;
      changed = true;
    }

    if (changed) {
      notify();
    }
  },

  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

export function useSimulationState() {
  const [snapshot, setSnapshot] = useState(() => ({ ...simulationStore.getState() }));

  useEffect(() => {
    return simulationStore.subscribe(() => {
      setSnapshot({ ...simulationStore.getState() });
    });
  }, []);

  return snapshot;
}
