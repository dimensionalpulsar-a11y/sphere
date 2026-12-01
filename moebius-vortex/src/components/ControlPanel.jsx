// ============================================================
// CONTROL PANEL — Leva-based simulation controls
// ============================================================

import React from 'react';
import { Leva } from 'leva';

export default function ControlPanel() {
  return (
    <Leva
      collapsed={false}
      fill={false}
      flat={false}
      oneLineLabels={false}
      hideTitleBar={false}
      theme={{
        colors: {
          elevation1: 'rgba(8, 12, 25, 0.92)',
          elevation2: 'rgba(12, 18, 35, 0.92)',
          elevation3: 'rgba(18, 25, 45, 0.9)',
          accent1: '#4488ff',
          accent2: '#3366cc',
          accent3: '#2255aa',
          highlight1: '#ffffff',
          highlight2: '#aaccff',
          highlight3: '#6699dd',
          vivid1: '#ff4488',
        },
        radii: {
          xs: '3px',
          sm: '4px',
          lg: '6px',
        },
        fontSizes: {
          root: '11px',
        },
        sizes: {
          rootWidth: '280px',
          controlWidth: '120px',
        },
      }}
    />
  );
}
