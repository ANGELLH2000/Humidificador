import { LIMITES, acotar } from './limites'
import sello from '../../assets/marca/moray-sello.svg'
import selloOscuro from '../../assets/marca/moray-sello-oscuro.svg'
import logo from '../../assets/marca/moray-logo.svg'
import logoOscuro from '../../assets/marca/moray-logo-oscuro.svg'

const ARCHIVOS = {
  claro: { sello, logo },
  oscuro: { sello: selloOscuro, logo: logoOscuro },
}

// Átomo LogoMoray: el logo oficial de Moray (sello de cuatro anillos con tres brotes y el nombre),
// tomado de los archivos de la marca. variante "claro" es verde, para fondos claros;
// "oscuro" es color Brote, para fondos verdes. conNombre={false} muestra solo el sello.
export default function LogoMoray({ variante = 'claro', conNombre = true, alto = 40 }) {
  const h = acotar(alto, LIMITES.LogoMoray.alto)
  const archivos = ARCHIVOS[variante] ?? ARCHIVOS.claro
  const src = conNombre ? archivos.logo : archivos.sello
  const ancho = conNombre ? h * 3.759 : h
  return <img src={src} alt="Moray" width={ancho} height={h} style={{ display: 'block', flex: 'none' }} />
}
