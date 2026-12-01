import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

// Serve built static files
app.use(express.static(join(__dirname, 'dist')));

// API: Simulation parameters endpoint
app.get('/api/config', (req, res) => {
  res.json({
    version: '1.0.0-beta.1',
    name: 'Möbius Vortex Simulator',
    defaults: {
      particleCount: 8192,
      vortexStrength: 0.8,
      spinSpeed: 1.0,
      quantumShells: 6,
      nucleusSize: 0.25,
      bloomIntensity: 1.5,
    },
    quantumConstants: {
      bohrRadius: 0.529e-10,    // meters
      electronMass: 9.109e-31,  // kg
      planckConstant: 6.626e-34, // J·s
      fineStructure: 1 / 137.036,
    },
  });
});

// API: Save/load simulation state
let savedStates = {};

app.post('/api/state/:name', (req, res) => {
  savedStates[req.params.name] = {
    ...req.body,
    savedAt: new Date().toISOString(),
  };
  res.json({ success: true, name: req.params.name });
});

app.get('/api/state/:name', (req, res) => {
  const state = savedStates[req.params.name];
  if (!state) return res.status(404).json({ error: 'State not found' });
  res.json(state);
});

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🌀 Möbius Vortex Server v1β`);
  console.log(`   → http://localhost:${PORT}`);
  console.log(`   → API: http://localhost:${PORT}/api/config\n`);
});
