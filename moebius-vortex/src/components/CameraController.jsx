// ============================================================
// CAMERA CONTROLLER — NAVEGACIÓN, ROTACIÓN 2 EJES Y ZOOM
// ============================================================

import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulationState, simulationStore } from '../state/simulationStore.js';

export default function CameraController({ controlsRef }) {
  const { cameraCommand } = useSimulationState();
  const lastProcessed = useRef(null);

  // Objetivos para interpolación cinemática suave
  const targetAzimuth = useRef(null);
  const targetPolar = useRef(null);
  const targetDistance = useRef(null);
  const isInterpolating = useRef(false);
  const frameCounter = useRef(0);

  useEffect(() => {
    if (!cameraCommand || cameraCommand === lastProcessed.current) return;
    lastProcessed.current = cameraCommand;

    const controls = controlsRef.current;
    if (!controls) return;

    const currentAz = controls.getAzimuthalAngle();
    const currentPol = controls.getPolarAngle();
    const currentDist = controls.object.position.distanceTo(controls.target);

    if (cameraCommand.type === 'ROTATE_DELTA') {
      targetAzimuth.current = currentAz + cameraCommand.deltaAzimuth;
      targetPolar.current = Math.max(0.08, Math.min(Math.PI - 0.08, currentPol + cameraCommand.deltaPolar));
      isInterpolating.current = true;
    } else if (cameraCommand.type === 'SET_ANGLES') {
      targetAzimuth.current = cameraCommand.azimuth;
      targetPolar.current = Math.max(0.08, Math.min(Math.PI - 0.08, cameraCommand.polar));
      isInterpolating.current = true;
    } else if (cameraCommand.type === 'ZOOM_DELTA') {
      targetDistance.current = Math.max(2.5, Math.min(22.0, currentDist + cameraCommand.deltaDistance));
      isInterpolating.current = true;
    } else if (cameraCommand.type === 'SET_DISTANCE') {
      targetDistance.current = cameraCommand.distance;
      isInterpolating.current = true;
    } else if (cameraCommand.type === 'SET_PRESET') {
      targetAzimuth.current = cameraCommand.azimuth;
      targetPolar.current = cameraCommand.polar;
      targetDistance.current = cameraCommand.distance;
      isInterpolating.current = true;
    }
  }, [cameraCommand, controlsRef]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    // 1. Interpolación suave de ángulos y zoom hacia los valores objetivo
    if (isInterpolating.current) {
      const currentAz = controls.getAzimuthalAngle();
      const currentPol = controls.getPolarAngle();
      const cam = controls.object;
      const target = controls.target;
      const currentDist = cam.position.distanceTo(target);

      const step = Math.min(1.0, delta * 8.0);
      let stillMoving = false;

      // Suavizado angular
      if (targetAzimuth.current !== null && targetPolar.current !== null) {
        const azDiff = targetAzimuth.current - currentAz;
        const polDiff = targetPolar.current - currentPol;

        if (Math.abs(azDiff) > 0.002 || Math.abs(polDiff) > 0.002) {
          controls.setAzimuthalAngle(currentAz + azDiff * step);
          controls.setPolarAngle(currentPol + polDiff * step);
          stillMoving = true;
        } else {
          controls.setAzimuthalAngle(targetAzimuth.current);
          controls.setPolarAngle(targetPolar.current);
          targetAzimuth.current = null;
          targetPolar.current = null;
        }
      }

      // Suavizado de distancia (zoom)
      if (targetDistance.current !== null) {
        const distDiff = targetDistance.current - currentDist;
        if (Math.abs(distDiff) > 0.04) {
          const newDist = currentDist + distDiff * step;
          const offset = cam.position.clone().sub(target).setLength(newDist);
          cam.position.copy(target).add(offset);
          stillMoving = true;
        } else {
          const offset = cam.position.clone().sub(target).setLength(targetDistance.current);
          cam.position.copy(target).add(offset);
          targetDistance.current = null;
        }
      }

      controls.update();
      if (!stillMoving) {
        isInterpolating.current = false;
      }
    }

    // 2. Reportar el estado actual de la cámara al store para sincronizar los controles del panel
    frameCounter.current += 1;
    if (frameCounter.current % 8 === 0) {
      const az = controls.getAzimuthalAngle();
      const pol = controls.getPolarAngle();
      const dist = controls.object.position.distanceTo(controls.target);
      simulationStore.updateCameraState(az, pol, dist);
    }
  });

  return null;
}
