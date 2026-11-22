import { useRef } from 'react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { EngineScene } from './components/EngineScene';
import { Toolbar } from './components/Toolbar';
import { InfoPanel } from './components/InfoPanel';
import { n53b30 } from './data/engines/n53b30';
import './App.css';

function App() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const engine = n53b30;

  return (
    <div className="app">
      <header className="app-header">
        <h1>BMW Inline-6 Engine Learning Model</h1>
        <span className="app-header-sub">{engine.name} · educational reconstruction</span>
      </header>

      <div className="app-body">
        <div className="scene-container">
          <EngineScene engine={engine} controlsRef={controlsRef} />
          <Toolbar engine={engine} controlsRef={controlsRef} />
        </div>
        <InfoPanel engine={engine} />
      </div>
    </div>
  );
}

export default App;
