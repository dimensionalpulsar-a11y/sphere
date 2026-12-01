import React, { Suspense } from 'react';
import Scene from './components/Scene.jsx';
import ControlPanel from './components/ControlPanel.jsx';
import HUD from './components/HUD.jsx';

export default function App() {
  return (
    <div className="app-container">
      <Suspense fallback={<LoadingScreen />}>
        <Scene />
      </Suspense>
      <ControlPanel />
      <HUD />
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="loading-screen">
      <div className="loading-spinner" />
      <p>Inicializando Vórtice de Möbius...</p>
    </div>
  );
}
