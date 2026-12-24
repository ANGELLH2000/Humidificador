import { LogoMoray } from './components/atomos'

// Web principal de Moray. Por ahora solo enlaza a la vitrina de piezas;
// las pantallas reales (ingreso, inicio) llegan con los organismos.
function App() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center' }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'center' }}><LogoMoray alto={64} /></div>
        <h1 style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Moray</h1>
        <p style={{ color: 'var(--moray-gris)', margin: '16px 0 20px' }}>Cada planta, su clima. La web está en construcción.</p>
        <a href="vitrina/" style={{ color: 'var(--moray-dato)', fontWeight: 600 }}>Ver la vitrina de piezas →</a>
      </div>
    </main>
  )
}

export default App
