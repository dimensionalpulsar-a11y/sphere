// ============================================================
// HUD — ESFERA DE HODGE-BOHR: TOPOLOGÍA CUÁNTICA CONCÉNTRICA
// Features:
// - Callouts apagados por defecto (activeCallout: 'none')
// - Panel de Navegación, Zoom y Rotación en ambos ejes (Lado Izquierdo)
// - Botón prominente de Ver / Ocultar Esferas
// - Slider de Transparencia al 20% por defecto
// - Pin Activo & Cuantización Atómica interactiva al pasar el mouse
// ============================================================

import React, { useEffect, useState } from 'react';
import { generateLabyrinthLayers } from '../physics/constants.js';
import { useSimulationState, simulationStore } from '../state/simulationStore.js';

export default function HUD() {
  const [fps, setFps] = useState(60);
  const [layers, setLayers] = useState(() => generateLabyrinthLayers(8));
  // Callouts APAGADOS por defecto
  const [activeCallout, setActiveCallout] = useState('none');

  const {
    transparency,
    hoveredSphereIndex,
    isPinLocked,
    spheresVisible,
    autoCycleEnabled,
    cycleCountdown,
    autoRotate,
    autoRotateSpeed,
    currentAzimuthDeg,
    currentPolarDeg,
    currentDistance,
  } = useSimulationState();

  useEffect(() => {
    let frames = 0;
    let lastTime = performance.now();
    let rafId;

    const measure = () => {
      frames++;
      const now = performance.now();
      if (now - lastTime >= 1000) {
        setFps(frames);
        frames = 0;
        lastTime = now;
      }
      rafId = requestAnimationFrame(measure);
    };

    rafId = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const activeLayer = hoveredSphereIndex !== null && layers[hoveredSphereIndex]
    ? layers[hoveredSphereIndex]
    : null;

  return (
    <>
      {/* Columna Izquierda: Título, Botón de Esferas, Slider y Panel de Navegación 3D */}
      <div className="hud-overlay" style={{ maxWidth: 440 }}>
        {/* Título Principal */}
        <div className="hud-title" style={{ fontSize: '1.25rem', letterSpacing: '1px', color: '#66ccff' }}>
          ESFERA DE HODGE-BOHR
        </div>
        <div className="hud-subtitle" style={{ fontSize: '0.68rem', color: '#ffb366', fontWeight: 600 }}>
          Miniaturización de Ciclos Algebraicos & Cascada Electrónica Atómica
        </div>

        {/* 1. BOTÓN PROMINENTE DE VER / OCULTAR ESFERAS */}
        <button
          onClick={() => simulationStore.toggleSpheresVisible()}
          style={{
            width: '100%',
            marginTop: 10,
            marginBottom: 2,
            padding: '9px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: spheresVisible
              ? 'linear-gradient(135deg, rgba(0, 160, 255, 0.25) 0%, rgba(0, 90, 220, 0.40) 100%)'
              : 'linear-gradient(135deg, rgba(255, 60, 60, 0.28) 0%, rgba(180, 20, 20, 0.45) 100%)',
            border: spheresVisible
              ? '2px solid #00e5ff'
              : '2px solid #ff4455',
            borderRadius: 7,
            boxShadow: spheresVisible
              ? '0 0 18px rgba(0, 229, 255, 0.45), inset 0 0 10px rgba(0, 229, 255, 0.2)'
              : '0 0 18px rgba(255, 68, 85, 0.45), inset 0 0 10px rgba(255, 68, 85, 0.2)',
            color: '#ffffff',
            fontSize: '0.74rem',
            fontWeight: 800,
            letterSpacing: '0.8px',
            cursor: 'pointer',
            pointerEvents: 'auto',
            transition: 'all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '1.2rem', lineHeight: 1 }}>
              {spheresVisible ? '🔮' : '👁️'}
            </span>
            <span style={{ color: spheresVisible ? '#ffffff' : '#ffd0d0' }}>
              {spheresVisible ? 'OCULTAR ESFERAS DE VIDRIO' : 'MOSTRAR ESFERAS DE VIDRIO'}
            </span>
          </div>

          <span
            style={{
              padding: '3px 8px',
              borderRadius: 4,
              fontSize: '0.58rem',
              fontWeight: 900,
              letterSpacing: '0.5px',
              background: spheresVisible ? '#00e5ff' : '#ff4455',
              color: spheresVisible ? '#001a33' : '#ffffff',
              boxShadow: `0 0 8px ${spheresVisible ? '#00e5ff' : '#ff4455'}`,
            }}
          >
            {spheresVisible ? 'ESFERAS: ON' : 'ESFERAS: OFF'}
          </span>
        </button>

        {/* Indicador del Ciclo Automático de 30 Segundos */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(5, 12, 28, 0.75)',
            border: '1px solid rgba(0, 229, 255, 0.25)',
            borderRadius: 5,
            padding: '4px 8px',
            marginBottom: 4,
            fontSize: '0.55rem',
            color: '#aaccff',
            pointerEvents: 'auto',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ color: autoCycleEnabled ? '#00e5ff' : '#888' }}>⏱️</span>
            <span>
              Ciclo Auto 30s: <strong>{spheresVisible ? 'Ocultará' : 'Aparecerá'} en {cycleCountdown}s</strong>
            </span>
          </div>

          <button
            onClick={() => simulationStore.toggleAutoCycle()}
            style={{
              background: autoCycleEnabled ? 'rgba(0, 255, 136, 0.18)' : 'rgba(255, 255, 255, 0.08)',
              border: `1px solid ${autoCycleEnabled ? '#00ff88' : '#556677'}`,
              color: autoCycleEnabled ? '#00ff88' : '#8899aa',
              borderRadius: 3,
              padding: '1px 5px',
              fontSize: '0.50rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
            title="Activar o pausar el ciclo automático de 30 segundos"
          >
            {autoCycleEnabled ? 'ACTIVO' : 'PAUSADO'}
          </button>
        </div>

        {/* 2. SLIDER DE TRANSPARENCIA DE LAS ESFERAS (20% por defecto) */}
        <div
          style={{
            marginTop: 8,
            background: 'rgba(8, 16, 36, 0.90)',
            padding: '8px 12px',
            borderRadius: 6,
            border: '1px solid #336699',
            boxShadow: '0 4px 15px rgba(0,0,0,0.5)',
            pointerEvents: 'auto',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <span style={{ fontSize: '0.62rem', fontWeight: 700, color: '#99d5ff', letterSpacing: '0.5px' }}>
              🔮 TRANSPARENCIA DE LAS ESFERAS:
            </span>
            <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#33ffcc' }}>
              {Math.round(transparency * 100)}% {Math.round(transparency * 100) === 20 ? '(Defecto)' : ''}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="range"
              min="5"
              max="95"
              step="1"
              value={Math.round(transparency * 100)}
              onChange={(e) => simulationStore.setTransparency(Number(e.target.value) / 100)}
              style={{
                flex: 1,
                accentColor: '#33ffcc',
                cursor: 'pointer',
                height: 4,
              }}
            />
          </div>

          {/* Botones de preajuste rápido */}
          <div style={{ display: 'flex', gap: 4, marginTop: 5 }}>
            {[0.10, 0.20, 0.35, 0.50, 0.80].map((preset) => {
              const isSelected = Math.abs(transparency - preset) < 0.02;
              return (
                <button
                  key={preset}
                  onClick={() => simulationStore.setTransparency(preset)}
                  style={{
                    flex: 1,
                    padding: '2px 4px',
                    background: isSelected ? '#0077cc' : '#112235',
                    border: `1px solid ${isSelected ? '#33eeff' : '#224466'}`,
                    borderRadius: 3,
                    color: isSelected ? '#ffffff' : '#99bbdd',
                    fontSize: '0.54rem',
                    fontWeight: isSelected ? 700 : 400,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {Math.round(preset * 100)}%{preset === 0.20 ? ' (Def)' : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. PANEL DE NAVEGACIÓN, ZOOM Y ROTACIÓN EN AMBOS EJES (LADO IZQUIERDO) */}
        <div
          style={{
            marginTop: 8,
            background: 'rgba(6, 13, 30, 0.94)',
            border: '1.5px solid rgba(0, 229, 255, 0.4)',
            borderRadius: 8,
            padding: '9px 12px',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.75), 0 0 16px rgba(0, 229, 255, 0.2)',
            backdropFilter: 'blur(10px)',
            pointerEvents: 'auto',
          }}
        >
          {/* Cabecera del Panel de Navegación */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: '0.95rem' }}>🧭</span>
              <div>
                <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#00e5ff', letterSpacing: '0.5px' }}>
                  NAVEGACIÓN, ZOOM & ROTACIÓN 3D
                </div>
                <div style={{ fontSize: '0.50rem', color: '#88bbdd' }}>
                  Control en ambos ejes (X / Y) y proximidad focal
                </div>
              </div>
            </div>

            {/* Toggle de Auto-Giro */}
            <button
              onClick={() => simulationStore.toggleAutoRotate()}
              style={{
                background: autoRotate ? 'rgba(0, 255, 136, 0.2)' : 'rgba(255, 255, 255, 0.08)',
                border: `1px solid ${autoRotate ? '#00ff88' : '#556677'}`,
                color: autoRotate ? '#00ff88' : '#8899aa',
                borderRadius: 4,
                padding: '2px 6px',
                fontSize: '0.52rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
              title="Pausar o reanudar el giro automático continuo"
            >
              {autoRotate ? '⏵ Auto-Giro ON' : '⏸ En Pausa'}
            </button>
          </div>

          {/* Módulo A: Rotación en Ambos Ejes (Cruceta 3D + Sliders Azimut / Elevación) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '106px 1fr',
              gap: 10,
              alignItems: 'center',
              background: 'rgba(0, 40, 80, 0.25)',
              padding: '6px 8px',
              borderRadius: 6,
              marginBottom: 8,
              border: '1px solid rgba(0, 180, 255, 0.2)',
            }}
          >
            {/* Cruceta Direccional */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ fontSize: '0.48rem', color: '#ffaa44', fontWeight: 700, marginBottom: 2 }}>
                CRUCETA 3D
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 30px)',
                  gridTemplateRows: 'repeat(3, 23px)',
                  gap: 2,
                  justifyItems: 'center',
                  alignItems: 'center',
                }}
              >
                <div />
                <button
                  onClick={() => simulationStore.rotateVertical(-15)}
                  style={dpadBtnStyle('#00e5ff')}
                  title="Inclinar hacia arriba / Polo Norte (-15°)"
                >
                  ▲
                </button>
                <div />

                <button
                  onClick={() => simulationStore.rotateHorizontal(-20)}
                  style={dpadBtnStyle('#00e5ff')}
                  title="Giro Horizontal Izquierda (-20°)"
                >
                  ⟲
                </button>
                <button
                  onClick={() => simulationStore.setPresetView('front')}
                  style={{
                    ...dpadBtnStyle('#ffd060'),
                    background: 'rgba(255, 200, 0, 0.18)',
                    fontWeight: 800,
                  }}
                  title="Reset Frontal (Ecuador)"
                >
                  🎯
                </button>
                <button
                  onClick={() => simulationStore.rotateHorizontal(20)}
                  style={dpadBtnStyle('#00e5ff')}
                  title="Giro Horizontal Derecha (+20°)"
                >
                  ⟳
                </button>

                <div />
                <button
                  onClick={() => simulationStore.rotateVertical(15)}
                  style={dpadBtnStyle('#00e5ff')}
                  title="Inclinar hacia abajo / Polo Sur (+15°)"
                >
                  ▼
                </button>
                <div />
              </div>
            </div>

            {/* Sliders Continuos de Giro y Elevación */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.56rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#99ccff', marginBottom: 2 }}>
                  <span>↔ Horizontal (Azimut):</span>
                  <strong style={{ color: '#00e5ff' }}>{currentAzimuthDeg}°</strong>
                </div>
                <input
                  type="range"
                  min="0"
                  max="360"
                  step="2"
                  value={currentAzimuthDeg}
                  onChange={(e) => simulationStore.setRotation(Number(e.target.value), currentPolarDeg)}
                  style={{ width: '100%', accentColor: '#00e5ff', cursor: 'pointer', height: 4 }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#ffcc99', marginBottom: 2 }}>
                  <span>↕ Vertical (Elevación):</span>
                  <strong style={{ color: '#ffaa44' }}>{currentPolarDeg}°</strong>
                </div>
                <input
                  type="range"
                  min="8"
                  max="172"
                  step="2"
                  value={currentPolarDeg}
                  onChange={(e) => simulationStore.setRotation(currentAzimuthDeg, Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#ffaa44', cursor: 'pointer', height: 4 }}
                />
              </div>
            </div>
          </div>

          {/* Módulo B: Control de Zoom / Distancia Focal */}
          <div
            style={{
              background: 'rgba(0, 60, 120, 0.20)',
              padding: '6px 8px',
              borderRadius: 6,
              marginBottom: 8,
              border: '1px solid rgba(0, 180, 255, 0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3, fontSize: '0.56rem' }}>
              <span style={{ color: '#aaffaa', fontWeight: 700 }}>🔍 ZOOM & DISTANCIA FOCAL:</span>
              <span style={{ color: '#33ffcc', fontWeight: 800 }}>{currentDistance.toFixed(1)} u</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                onClick={() => simulationStore.zoomIn()}
                style={zoomBtnStyle('#00e5ff')}
                title="Acercar Cámara (Zoom In)"
              >
                ➕ Acercar
              </button>
              <input
                type="range"
                min="3.0"
                max="20.0"
                step="0.2"
                value={currentDistance}
                onChange={(e) => simulationStore.setZoomDistance(Number(e.target.value))}
                style={{ flex: 1, accentColor: '#00ff88', cursor: 'pointer', height: 4 }}
              />
              <button
                onClick={() => simulationStore.zoomOut()}
                style={zoomBtnStyle('#ffaa44')}
                title="Alejar Cámara (Zoom Out)"
              >
                ➖ Alejar
              </button>
              <button
                onClick={() => simulationStore.setZoomDistance(9.4)}
                style={{ ...zoomBtnStyle('#88aacc'), padding: '2px 5px', fontSize: '0.50rem' }}
                title="Restablecer distancia por defecto (9.4 u)"
              >
                1x
              </button>
            </div>
          </div>

          {/* Módulo C: Vistas Rápidas de Navegación (Cámaras) */}
          <div>
            <div style={{ fontSize: '0.50rem', color: '#ffb477', marginBottom: 3, fontWeight: 700 }}>
              VISTAS PREESTABLECIDAS (CÁMARAS):
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
              <button
                onClick={() => simulationStore.setPresetView('front')}
                style={navPresetStyle('#00e5ff')}
                title="Vista Frontal Ecuatorial"
              >
                🎯 Frente
              </button>
              <button
                onClick={() => simulationStore.setPresetView('isometric')}
                style={navPresetStyle('#ffaa33')}
                title="Vista Isométrica 3D"
              >
                🧭 Isométrica
              </button>
              <button
                onClick={() => simulationStore.setPresetView('top')}
                style={navPresetStyle('#00ffbb')}
                title="Polo Norte (Mirando hacia el orificio superior)"
              >
                ⬆ Polo Norte
              </button>
              <button
                onClick={() => simulationStore.setPresetView('bottom')}
                style={navPresetStyle('#ff5588')}
                title="Polo Sur (Mirando hacia el orificio inferior)"
              >
                ⬇ Polo Sur
              </button>
            </div>
          </div>
        </div>

        {/* 4. Estadísticas de Simulación */}
        <div className="hud-stats" style={{ marginTop: 8 }}>
          <div>FPS: <span>{fps}</span></div>
          <div>Estructura: <span style={{ color: spheresVisible ? '#44ffaa' : '#ff6666' }}>{spheresVisible ? `${layers.length} Esferas Compactas (Visibles)` : 'Esferas Ocultas (Solo Electrones)'}</span></div>
          <div>Ciclo 30s: <span style={{ color: '#00e5ff' }}>Alternancia automática cada 30 segundos (Visible ➔ Oculto)</span></div>
          <div>Flujos: <span style={{ color: '#66ccff' }}>8 Flujos Tubulares de Electrones (e⁻) a 360°</span></div>
          <div>Spin: <span style={{ color: '#ffaa44' }}>Giro Cuántico calibrado a 8.0</span></div>
          <div>Cámara 3D: <span style={{ color: '#33ffcc' }}>Auto-Rotación Orbitante Activa</span></div>
        </div>

        {/* 5. Botones de los Callouts Teóricos (Apagados por defecto) */}
        <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 5, pointerEvents: 'auto' }}>
          <button
            onClick={() => setActiveCallout(activeCallout === 'hodge' ? 'none' : 'hodge')}
            style={calloutBtnStyle(activeCallout === 'hodge', '#3388ff')}
          >
            📌 Callout: Hodge
          </button>
          <button
            onClick={() => setActiveCallout(activeCallout === 'bohr' ? 'none' : 'bohr')}
            style={calloutBtnStyle(activeCallout === 'bohr', '#ff9933')}
          >
            📌 Callout: Bohr
          </button>
          <button
            onClick={() => setActiveCallout(activeCallout === 'electrons' ? 'none' : 'electrons')}
            style={calloutBtnStyle(activeCallout === 'electrons', '#00ddaa')}
          >
            📌 Callout: 8 Flujos
          </button>
          <button
            onClick={() => setActiveCallout(activeCallout === 'baffle' ? 'none' : 'baffle')}
            style={calloutBtnStyle(activeCallout === 'baffle', '#ff4488')}
          >
            📌 Callout: 1 Agujero
          </button>
          <button
            onClick={() => setActiveCallout(activeCallout === 'all' ? 'none' : 'all')}
            style={{
              padding: '3px 8px',
              background: activeCallout === 'all' ? '#224488' : '#111827',
              border: '1px solid #555',
              borderRadius: 3,
              color: '#ddd',
              fontSize: '0.58rem',
              cursor: 'pointer',
            }}
          >
            {activeCallout === 'all' ? 'Ocultar Callouts' : 'Ver Todos'}
          </button>
        </div>
      </div>

      {/* Floating Informative Callouts Panels (Top Center/Right) — APAGADOS POR DEFECTO */}
      <div
        style={{
          position: 'absolute',
          top: 16,
          right: 320,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          maxWidth: 380,
          pointerEvents: 'none',
          zIndex: 15,
        }}
      >
        {/* Callout 1: Conjetura de Hodge */}
        {(activeCallout === 'all' || activeCallout === 'hodge') && (
          <div style={calloutCardStyle('#3388ff')}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#66bbff', fontSize: '0.70rem' }}>
              <span>📐</span> CALLOUT 1: CONJETURA DE HODGE (CLAY MILLENNIUM)
            </div>
            <p style={{ margin: '3px 0 0 0', fontSize: '0.62rem', lineHeight: 1.4, color: '#cce0ff' }}>
              <strong>H^(p,p)(X, ℂ) ∩ H^(2p)(X, ℚ) = Ciclos Algebraicos [Z].</strong><br />
              Al miniaturizarse concéntricamente en 8 capas de vidrio translúcido, la esfera modela la <em>filtración de Hodge</em>.
            </p>
          </div>
        )}

        {/* Callout 2: Modelo Atómico de Bohr */}
        {(activeCallout === 'all' || activeCallout === 'bohr') && (
          <div style={calloutCardStyle('#ff9933')}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#ffaa44', fontSize: '0.70rem' }}>
              <span>⚛️</span> CALLOUT 2: ÓRBITAS ATÓMICAS CUANTIZADAS (BOHR)
            </div>
            <p style={{ margin: '3px 0 0 0', fontSize: '0.62rem', lineHeight: 1.4, color: '#ffe6cc' }}>
              Las <strong>8 esferas anidadas</strong> corresponden a las capas electrónicas de Bohr (n=8 a n=1).
              Pasa el ratón para fijar el PIN y observar la energía de ligadura de cada nivel.
            </p>
          </div>
        )}

        {/* Callout 3: 8 Flujos Tubulares */}
        {(activeCallout === 'all' || activeCallout === 'electrons') && (
          <div style={calloutCardStyle('#00ddaa')}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#33ffcc', fontSize: '0.70rem' }}>
              <span>⚡</span> CALLOUT 3: 8 FLUJOS TUBULARES DE ELECTRONES (e⁻)
            </div>
            <p style={{ margin: '3px 0 0 0', fontSize: '0.62rem', lineHeight: 1.4, color: '#ccffee' }}>
              <strong>8 haces tubulares cilíndricos en 3D</strong> circulan simultáneamente en distribución simétrica a 360° con espín helicoidal.
            </p>
          </div>
        )}

        {/* Callout 4: Baffle de 1 Agujero Alterno */}
        {(activeCallout === 'all' || activeCallout === 'baffle') && (
          <div style={calloutCardStyle('#ff4488')}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#ff66aa', fontSize: '0.70rem' }}>
              <span>🔄</span> CALLOUT 4: BAFFLE DE 1 AGUJERO ALTERNO & NÚCLEO
            </div>
            <p style={{ margin: '3px 0 0 0', fontSize: '0.62rem', lineHeight: 1.4, color: '#ffcce0' }}>
              Cada esfera tiene <strong>1 único orificio polar</strong> (Arriba ➔ Abajo ➔ Arriba). Los flujos barren cada órbita antes de colapsar en el núcleo.
            </p>
          </div>
        )}
      </div>

      {/* PANEL FLOTANTE EN HUD: CUANTIZACIÓN ATÓMICA DE LA ESFERA CON PIN ACTIVO */}
      {activeLayer && (
        <div
          style={{
            position: 'absolute',
            bottom: 16,
            right: 16,
            width: 320,
            background: 'rgba(6, 12, 28, 0.95)',
            border: `1.5px solid ${activeLayer.hasTopHole ? '#00e5ff' : '#ff9900'}`,
            borderRadius: 8,
            padding: '10px 14px',
            boxShadow: `0 8px 32px rgba(0,0,0,0.85), 0 0 20px ${activeLayer.hasTopHole ? '#00e5ff33' : '#ff990033'}`,
            backdropFilter: 'blur(10px)',
            pointerEvents: 'auto',
            fontFamily: 'Consolas, monospace',
            zIndex: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: 5, marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: '0.9rem' }}>📍</span>
              <div>
                <strong style={{ color: activeLayer.hasTopHole ? '#00e5ff' : '#ff9900', fontSize: '0.75rem' }}>
                  PIN: {activeLayer.label.toUpperCase()}
                </strong>
                <div style={{ fontSize: '0.54rem', color: '#88bbff' }}>
                  Radio r={activeLayer.radius.toFixed(3)} u · Orificio: {activeLayer.hasTopHole ? 'Polo Norte ⬆' : 'Polo Sur ⬇'}
                </div>
              </div>
            </div>

            <button
              onClick={() => simulationStore.togglePinLock()}
              style={{
                background: isPinLocked ? '#ff4444' : 'rgba(255,255,255,0.12)',
                border: '1px solid rgba(255,255,255,0.25)',
                color: '#fff',
                borderRadius: 4,
                padding: '2px 6px',
                fontSize: '0.55rem',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              {isPinLocked ? '🔒 Anclado' : '🔓 Fijar'}
            </button>
          </div>

          {/* Cuantización Bohr */}
          <div style={{ background: 'rgba(0, 140, 255, 0.08)', borderRadius: 5, padding: '6px 8px', marginBottom: 6, borderLeft: '3px solid #33aaff' }}>
            <div style={{ color: '#66d0ff', fontWeight: 700, fontSize: '0.64rem', marginBottom: 3 }}>
              ⚛️ CUANTIZACIÓN ATÓMICA DE BOHR
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px 8px', fontSize: '0.60rem' }}>
              <div>Nivel: <strong style={{ color: '#fff' }}>n = {activeLayer.quantization.n}</strong></div>
              <div>Capa: <strong style={{ color: '#ffd060' }}>{activeLayer.quantization.shellLetter}</strong></div>
              <div>Energía: <strong style={{ color: '#ff6666' }}>{activeLayer.quantization.energyFormatted}</strong></div>
              <div>Salto ΔE: <strong style={{ color: '#aaff66' }}>{activeLayer.quantization.deltaEFormatted}</strong></div>
              <div>Momento L: <strong style={{ color: '#66e5ff' }}>{activeLayer.quantization.angularMomentum}</strong></div>
              <div>λ de Broglie: <strong style={{ color: '#ffd4aa' }}>{activeLayer.quantization.deBroglie} u</strong></div>
            </div>
          </div>

          {/* Hodge Cycle */}
          <div style={{ background: 'rgba(255, 120, 0, 0.08)', borderRadius: 5, padding: '6px 8px', borderLeft: '3px solid #ffaa44' }}>
            <div style={{ color: '#ffaa44', fontWeight: 700, fontSize: '0.64rem', marginBottom: 3 }}>
              📐 CONJETURA DE HODGE
            </div>
            <div style={{ fontSize: '0.58rem', color: '#dddddd', lineHeight: 1.35 }}>
              <div>Ciclo Racional: <strong style={{ color: '#aaffaa' }}>{activeLayer.quantization.rationalCycle}</strong></div>
              <div>Cohomología: <strong style={{ color: '#66ccff' }}>{activeLayer.quantization.hodgeClass}</strong></div>
              <div>Monodromía: <span style={{ color: '#ffccaa' }}>{activeLayer.quantization.monodromy}</span></div>
            </div>
          </div>
        </div>
      )}

      {/* Layer Hierarchy Legend (Bottom Left) — Interactivo con el Pin */}
      <div className="shell-legend" style={{ maxWidth: 380, pointerEvents: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <div className="shell-legend-title" style={{ margin: 0 }}>
            {layers.length} Órbitas Atómicas (Pasa el ratón para activar PIN)
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.55rem', color: '#ffaa66' }}>
            <span>0.2eV</span>
            <div
              style={{
                width: 48,
                height: 5,
                borderRadius: 3,
                background: 'linear-gradient(to right, #0099ff, #66ffaa, #ffdd33, #ff3300, #ffffff)',
              }}
            />
            <span>13.6eV</span>
          </div>
        </div>

        <div style={{ maxHeight: '22vh', overflowY: 'auto' }}>
          {layers.map((l, idx) => {
            const isActive = hoveredSphereIndex === idx;
            return (
              <div
                key={l.label}
                className="shell-item"
                onMouseEnter={() => {
                  const r = l.radius;
                  const pt = [r * 0.72, r * 0.38, r * 0.58];
                  simulationStore.setHoveredSphere(idx, pt);
                }}
                style={{
                  padding: '2px 5px',
                  borderRadius: 4,
                  cursor: 'pointer',
                  background: isActive ? 'rgba(0, 180, 255, 0.22)' : 'transparent',
                  border: isActive ? '1px solid #00d5ff' : '1px solid transparent',
                  transition: 'all 0.15s ease',
                }}
              >
                <div
                  className="shell-dot"
                  style={{
                    backgroundColor: `rgb(${Math.round(l.color[0] * 255)}, ${Math.round(l.color[1] * 255)}, ${Math.round(l.color[2] * 255)})`,
                    boxShadow: isActive
                      ? `0 0 10px #ffffff`
                      : `0 0 6px rgb(${Math.round(l.color[0] * 255)}, ${Math.round(l.color[1] * 255)}, ${Math.round(l.color[2] * 255)})`,
                  }}
                />
                <span style={{ color: isActive ? '#ffffff' : (idx === layers.length - 1 ? '#ffcc00' : '#d0e0ff'), fontWeight: isActive ? 700 : 600, fontSize: '0.62rem' }}>
                  {l.label}
                </span>
                <span style={{ fontSize: '0.58rem', color: '#88aacc' }}>
                  · r={l.radius.toFixed(2)} ({l.energy.toFixed(1)} eV)
                </span>
                <span
                  style={{
                    marginLeft: 5,
                    padding: '1px 4px',
                    borderRadius: 3,
                    fontSize: '0.50rem',
                    fontWeight: 600,
                    background: l.hasTopHole ? 'rgba(0, 180, 255, 0.22)' : 'rgba(255, 120, 0, 0.22)',
                    color: l.hasTopHole ? '#66ccff' : '#ffaa66',
                  }}
                >
                  {l.hasTopHole ? 'ARRIBA ⬆' : 'ABAJO ⬇'}
                </span>
                {isActive && (
                  <span style={{ marginLeft: 'auto', fontSize: '0.52rem', color: '#33ffcc', fontWeight: 700 }}>
                    📍 PIN ACTIVO
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 5, fontSize: '0.54rem', color: 'rgba(255,180,120,0.75)', lineHeight: 1.35 }}>
          • Transparencia interactiva al <strong>20% por defecto</strong>.<br />
          • Al pasar el ratón por cualquier esfera, se fija el <strong>PIN 3D</strong> y su <strong>Cuantización Atómica</strong>.
        </div>
      </div>
    </>
  );
}

function dpadBtnStyle(color) {
  return {
    width: '100%',
    height: '100%',
    background: 'rgba(10, 25, 45, 0.85)',
    border: `1px solid ${color}66`,
    borderRadius: 3,
    color: '#ffffff',
    fontSize: '0.66rem',
    fontWeight: 700,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.12s ease',
  };
}

function zoomBtnStyle(color) {
  return {
    padding: '3px 8px',
    background: 'rgba(12, 28, 50, 0.85)',
    border: `1px solid ${color}66`,
    borderRadius: 4,
    color: color,
    fontSize: '0.55rem',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  };
}

function navPresetStyle(color) {
  return {
    padding: '3px 5px',
    background: 'rgba(12, 24, 45, 0.80)',
    border: `1px solid ${color}55`,
    borderRadius: 4,
    color: '#dddddd',
    fontSize: '0.52rem',
    fontWeight: 600,
    cursor: 'pointer',
    textAlign: 'center',
    transition: 'all 0.15s ease',
  };
}

function calloutBtnStyle(isActive, color) {
  return {
    padding: '3px 8px',
    background: isActive ? `${color}33` : '#111827',
    border: `1px solid ${isActive ? color : '#374151'}`,
    borderRadius: 3,
    color: isActive ? '#ffffff' : '#9ca3af',
    fontSize: '0.58rem',
    fontWeight: isActive ? 600 : 400,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  };
}

function calloutCardStyle(borderColor) {
  return {
    background: 'rgba(9, 14, 28, 0.92)',
    border: `1px solid ${borderColor}`,
    borderLeft: `4px solid ${borderColor}`,
    borderRadius: 6,
    padding: '8px 12px',
    boxShadow: `0 4px 20px rgba(0, 0, 0, 0.5), 0 0 12px ${borderColor}33`,
    backdropFilter: 'blur(8px)',
  };
}
