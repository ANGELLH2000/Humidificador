import { IconoMaceta } from './components/atomos'

// Web principal de Moray. Por ahora solo enlaza a la vitrina de piezas;
// las pantallas reales (ingreso, inicio) llegan con los organismos.
function App() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center' }}>
      <div>
        <IconoMaceta planta="helecho" tamano={72} conFondo />
        <h1 style={{ font: '600 36px var(--moray-letra-titulo)', color: 'var(--moray-verde)', margin: '16px 0 4px' }}>Moray</h1>
        <p style={{ color: 'var(--moray-gris)', margin: '0 0 20px' }}>Cada planta, su clima. La web está en construcción.</p>
        <a href="vitrina/" style={{ color: 'var(--moray-dato)', fontWeight: 600 }}>Ver la vitrina de piezas →</a>
      </div>
    </main>
  )
}

export default App
