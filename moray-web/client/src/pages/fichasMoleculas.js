import { LIMITES, MAX_MACETAS } from '../components/atomos/limites'

const L = LIMITES
const IMPORTAR = (n) => `import { ${n} } from '../components/moleculas'`

// Ficha de cada molécula: qué átomos junta, cómo se importa, cómo se usa, props, características y límites.
export const FICHAS_MOLECULAS = [
  {
    nombre: 'CampoConEtiqueta',
    nivel: 'MOLÉCULA',
    usa: ['texto de etiqueta', 'Campo', 'IconoOjo (en contraseñas)'],
    descripcion: 'Pide un dato y dice cuál es: la etiqueta encima y la caja para escribir debajo.',
    donde: 'Ingreso: correo y contraseña.',
    importar: IMPORTAR('CampoConEtiqueta'),
    usar: `<CampoConEtiqueta etiqueta="Correo" type="email"
  placeholder="tucorreo@ejemplo.com" value={correo} onChange={cambiarCorreo} />
<CampoConEtiqueta etiqueta="Contraseña" type="password" error="La contraseña es muy corta" />`,
    props: [
      ['etiqueta', 'el texto que va encima', '—'],
      ['error', 'texto del error; pinta el campo de rojo', '—'],
      ['conOjo', 'true · false: en contraseñas, muestra el ojo para verla', 'true'],
      ['type, value, onChange…', 'todo lo que acepta el átomo Campo', '—'],
    ],
    caracteristicas: [
      'Al tocar la etiqueta se activa el campo (la etiqueta y el campo quedan unidos).',
      'El mensaje de error se lee junto con el campo en los lectores de pantalla.',
      'Con type="password" aparece un ojo al costado: al tocarlo la contraseña se ve, y al tocarlo otra vez se oculta.',
    ],
    limites: [
      `Etiqueta de ${L.CampoConEtiqueta.etiqueta} letras como máximo.`,
      `Mensaje de error de ${L.CampoConEtiqueta.error} letras como máximo.`,
    ],
  },
  {
    nombre: 'EstadoConexion',
    nivel: 'MOLÉCULA',
    usa: ['PuntoEstado', 'texto'],
    descripcion: 'Dice si una central está en línea y cuándo mandó su último dato.',
    donde: 'Tarjeta y detalle de cada central.',
    importar: IMPORTAR('EstadoConexion'),
    usar: `<EstadoConexion minutos={1} />
<EstadoConexion minutos={90} corto />`,
    props: [
      ['minutos', 'minutos desde el último dato', '0'],
      ['corto', 'true · false: oculta «último dato hace…»', 'false'],
    ],
    caracteristicas: [
      `Hasta ${L.EstadoConexion.enLinea} min: «En línea» (verde). Hasta ${L.EstadoConexion.sinDatos} min: «Sin datos recientes» (ámbar). Más: «Desconectada» (rojo).`,
      'El tiempo se escribe solo en minutos, horas o días.',
    ],
    limites: ['Los minutos negativos cuentan como 0.', 'Los cortes de 5 y 60 minutos se cambian en limites.js.'],
  },
  {
    nombre: 'Maceta',
    nivel: 'MOLÉCULA',
    usa: ['IconoMaceta', 'nombre', 'PuntoEstado'],
    descripcion: 'La pastilla de cada planta: su dibujo y su nombre. Es la pieza que más se repite.',
    donde: 'Los lugares de cada central y la lista de macetas.',
    importar: IMPORTAR('Maceta'),
    usar: `<Maceta nombre="Helecho" planta="helecho" />
<Maceta nombre="Tomatito" planta="tomate" estado="atencion" onClick={verDetalle} />`,
    props: [
      ['nombre', 'cómo se llama la planta', '—'],
      ['planta', 'nombre de un dibujo de IconoMaceta', '"genérica"'],
      ['estado', '"bien" · "atencion" · "problema"', '—'],
      ['alto', 'número en píxeles', '80'],
      ['onClick', 'función; la vuelve un botón', '—'],
    ],
    caracteristicas: [
      'Con estado "atencion" o "problema" aparece un punto en la esquina.',
      'Con onClick se puede tocar: sube un poco al pasar el mouse, como un botón.',
      'Mide lo mismo que un EspacioLibre, para que la grilla de la central quede pareja.',
    ],
    limites: [`Nombre de ${L.Maceta.nombre} letras como máximo.`],
  },
  {
    nombre: 'EncabezadoCentral',
    nivel: 'MOLÉCULA',
    usa: ['IconoCentral', 'nombre', 'EstadoConexion', 'Chip'],
    descripcion: 'Presenta una central: su ícono, su nombre, si está en línea y cuántas macetas tiene.',
    donde: 'Parte de arriba de la tarjeta de cada central.',
    importar: IMPORTAR('EncabezadoCentral'),
    usar: `<EncabezadoCentral nombre="Central 1" minutos={1} macetas={2} />`,
    props: [
      ['nombre', 'el nombre de la central', '—'],
      ['minutos', 'minutos desde el último dato (pasa a EstadoConexion)', '0'],
      ['macetas', 'de 0 a la capacidad', '0'],
      ['capacidad', 'macetas que acepta la central', `${MAX_MACETAS}`],
    ],
    caracteristicas: [
      'Lleva dentro otra molécula, EstadoConexion: una molécula puede usar otra si su tarea sigue siendo una sola.',
      'El chip muestra «n de capacidad».',
    ],
    limites: [
      `Nombre de ${L.EncabezadoCentral.nombre} letras como máximo.`,
      'Macetas entre 0 y la capacidad que indique la central.',
    ],
  },
  {
    nombre: 'AvisoPaso',
    nivel: 'MOLÉCULA',
    usa: ['texto', 'Boton'],
    descripcion: 'Propone el siguiente paso con un texto corto y un botón para hacerlo.',
    donde: 'Inicio, cuando falta agregar centrales o macetas.',
    importar: IMPORTAR('AvisoPaso'),
    usar: `<AvisoPaso texto="agrega tus macetas a la Central 1. Le quedan 5 espacios."
  accion="Agregar maceta" onClick={agregarMaceta} />`,
    props: [
      ['titulo', 'texto en negrita al inicio', '"Siguiente paso:"'],
      ['texto', 'qué conviene hacer', '—'],
      ['accion', 'texto del botón (sin él no hay botón)', '—'],
      ['onClick', 'función del botón', '—'],
    ],
    caracteristicas: ['En pantallas angostas el botón baja debajo del texto.'],
    limites: [`Texto de ${L.AvisoPaso.texto} letras como máximo.`, `El botón sigue el límite del átomo Boton (${L.Boton.texto} letras).`],
  },
]
