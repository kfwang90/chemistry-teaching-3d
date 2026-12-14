import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import NaClVisualization from './components/NaClVisualization';
import CsClVisualization from './components/CsClVisualization';
import ZnsVisualization from './components/ZnsVisualization';
import DiamondVisualization from './components/DiamondVisualization';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/nacl" element={<NaClVisualization />} />
          <Route path="/cscl" element={<CsClVisualization />} />
          <Route path="/zns" element={<ZnsVisualization />} />
          <Route path="/diamond" element={<DiamondVisualization />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;