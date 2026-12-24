import { LIMITES, UMBRALES_TEMPERATURA as U } from '../components/atomos/limites'
import { NOMBRES_PLANTAS, PLANTAS } from '../components/atomos/plantas'

const L = LIMITES
const IMPORTAR = (n) => `import { ${n} } from '../components/atomos'`

// Ficha de cada átomo: qué es, cómo se importa, cómo se usa, sus props, características y límites.
export const FICHAS = [
  {
    nivel: 'ÁTOMO',
    nombre: 'LogoMoray',
    descripcion: 'El logo oficial de Moray: el sello de cuatro anillos con tres brotes y el nombre, tomado de los archivos de la marca.',
    donde: 'Menú lateral, pantalla de ingreso y portada de la web.',
    importar: IMPORTAR('LogoMoray'),
    usar: `<LogoMoray />
<LogoMoray variante="oscuro" alto={48} />
<LogoMoray conNombre={false} />`,
    props: [
      ['variante', '"claro" (verde, para fondos claros) · "oscuro" (Brote, para fondos verdes)', '"claro"'],
      ['conNombre', 'true · false: solo el sello', 'true'],
      ['alto', 'número en píxeles', '40'],
    ],
    caracteristicas: [
      'Usa los archivos SVG de la marca (assets/marca), sin redibujarlos.',
      'El ancho se calcula solo para no deformar el logo.',
    ],
    limites: [`Alto entre ${L.LogoMoray.alto[0]} y ${L.LogoMoray.alto[1]} px.`, 'Solo las dos variantes de la marca; no se cambian sus colores.'],
  },
  {
    nivel: 'ÁTOMO',
    nombre: 'Boton',
    descripcion: 'Botón para cualquier acción: entrar, agregar un ambiente, agregar una central.',
    donde: 'Ingreso, inicio (Agregar ambiente, Agregar maceta) y lugares para agregar algo nuevo.',
    importar: IMPORTAR('Boton'),
    usar: `<Boton onClick={entrar}>Entrar</Boton>
<Boton variante="secundario">Cancelar</Boton>
<Boton variante="punteado">+ Agregar central</Boton>`,
    props: [
      ['variante', '"principal" · "secundario" · "punteado"', '"principal"'],
      ['anchoCompleto', 'true · false', 'false'],
      ['children', 'el texto del botón', '—'],
      ['onClick, disabled, type…', 'todo lo que acepta un <button>', 'type="button"'],
    ],
    caracteristicas: [
      'Alto mínimo de 48 px, cómodo para el dedo en el celular.',
      'Al pasar el mouse sube 2 px y gana sombra; al apretarlo se hunde un poco.',
      'Se ve deshabilitado (más claro) con disabled.',
    ],
    limites: [
      `Texto de ${L.Boton.texto} letras como máximo; si pasa, se corta con «…» y el texto completo queda al pasar el mouse.`,
      'Una sola línea: el texto no se parte en dos renglones.',
    ],
  },
  {
    nivel: 'ÁTOMO',
    nombre: 'Campo',
    descripcion: 'Caja para escribir un texto.',
    donde: 'Ingreso: correo y contraseña.',
    importar: IMPORTAR('Campo'),
    usar: `<Campo type="email" placeholder="tucorreo@ejemplo.com"
  value={correo} onChange={(e) => setCorreo(e.target.value)} />`,
    props: [
      ['type', '"text" · "email" · "password"', '"text"'],
      ['value, onChange', 'el texto y la función que lo guarda', '—'],
      ['placeholder', 'texto de ayuda dentro de la caja', '—'],
      ['invalido', 'true · false', 'false'],
    ],
    caracteristicas: [
      'Ocupa todo el ancho de su contenedor y mide 48 px de alto.',
      'Al escribir se marca con un borde verde; con invalido el borde es rojo.',
    ],
    limites: [`Texto de ayuda (placeholder) de ${L.Campo.placeholder} letras como máximo.`],
  },
  {
    nivel: 'ÁTOMO',
    nombre: 'Casilla',
    descripcion: 'Cuadro para marcar sí o no, con su texto al lado.',
    donde: 'Ingreso: Recordarme.',
    importar: IMPORTAR('Casilla'),
    usar: `<Casilla etiqueta="Recordarme" checked={recordar}
  onChange={(e) => setRecordar(e.target.checked)} />`,
    props: [
      ['etiqueta', 'el texto al lado del cuadro', '—'],
      ['checked, onChange', 'true · false y la función que lo cambia', '—'],
    ],
    caracteristicas: ['Todo el renglón se puede tocar, no solo el cuadro (44 px de alto).'],
    limites: [`Etiqueta de ${L.Casilla.etiqueta} letras como máximo.`],
  },
  {
    nivel: 'ÁTOMO',
    nombre: 'PuntoEstado',
    descripcion: 'Punto de color que dice cómo está algo.',
    donde: 'Junto a cada central y en cada maceta.',
    importar: IMPORTAR('PuntoEstado'),
    usar: `<PuntoEstado estado="atencion" />
<PuntoEstado estado="problema" tamano={14} />`,
    props: [
      ['estado', '"bien" · "atencion" · "problema" · "apagado"', '"bien"'],
      ['tamano', 'número en píxeles', '8'],
    ],
    caracteristicas: [
      'Verde, ámbar, rojo o gris (sin datos).',
      'Lleva un nombre oculto («Bien», «Atención»…) para lectores de pantalla.',
    ],
    limites: [`Tamaño entre ${L.PuntoEstado.tamano[0]} y ${L.PuntoEstado.tamano[1]} px; fuera de ese rango se ajusta solo.`],
  },
  {
    nivel: 'ÁTOMO',
    nombre: 'IconoCentral',
    descripcion: 'El robotcito que representa a una central.',
    donde: 'Tarjeta de cada central y su detalle.',
    importar: IMPORTAR('IconoCentral'),
    usar: `<IconoCentral />
<IconoCentral tamano={60} />`,
    props: [['tamano', 'número en píxeles', '40']],
    caracteristicas: ['Cuadro Verde Moray con el robot en color Brote; las esquinas crecen con el tamaño.'],
    limites: [`Tamaño entre ${L.IconoCentral.tamano[0]} y ${L.IconoCentral.tamano[1]} px.`],
  },
  {
    nivel: 'ÁTOMO',
    nombre: 'IconoMaceta',
    descripcion: 'Una planta en su maceta. Hay un dibujo por tipo de planta y se elige por su nombre.',
    donde: 'Dentro de la pastilla Maceta y en el detalle de cada planta.',
    importar: IMPORTAR('IconoMaceta'),
    usar: `<IconoMaceta />
<IconoMaceta planta="helecho" />
<IconoMaceta planta="orquídea" tamano={44} conFondo />
<IconoMaceta planta="tomate" animado={false} />`,
    props: [
      ['planta', NOMBRES_PLANTAS.map((n) => `"${PLANTAS[n].etiqueta.toLowerCase()}"`).join(' · ') + ' (con o sin tilde)', '"genérica"'],
      ['animado', 'true · false', 'true'],
      ['tamano', 'número en píxeles', '40'],
      ['conFondo', 'true · false', 'false'],
    ],
    caracteristicas: [
      'Todas las plantas comparten la misma maceta; solo cambia lo que crece encima.',
      'La genérica es la de ejemplo y la que se usa si no se dice qué planta es.',
      'Con conFondo se dibuja sobre un cuadro color Andén.',
      'Al pasar el mouse la planta se mece desde la base y la maceta da un saltito; con animado={false} se queda quieta.',
      'Los nombres aceptan tilde o no: "genérica" y "generica" dibujan lo mismo.',
    ],
    limites: [
      `Tamaño entre ${L.IconoMaceta.tamano[0]} y ${L.IconoMaceta.tamano[1]} px.`,
      `Solo los nombres de la lista (${NOMBRES_PLANTAS.length}); un nombre desconocido dibuja la genérica y avisa en la consola.`,
      'Para sumar una planta se crea un archivo en atomos/plantas/ (por ejemplo lavanda.jsx) con su nombre, etiqueta y dibujo; aparece sola en esta ficha y en la muestra. Pensado para crecer a 50 o más.',
    ],
  },
  {
    nivel: 'ÁTOMO',
    nombre: 'Chip',
    descripcion: 'Un dato corto dentro de una cápsula.',
    donde: 'Tarjeta de la central («1 de 6») y lecturas de cada maceta.',
    importar: IMPORTAR('Chip'),
    usar: `<Chip>1 de 6</Chip>
<Chip tono="dato" animar={false}>55 %</Chip>
<Chip temperatura={temperatura} />   // elige frío, templado o calor solo
<Chip tono="frío">Muy frío</Chip>`,
    props: [
      ['tono', '"claro" · "brote" · "dato" · "frío" · "templado" · "calor" (con o sin tilde)', '"claro"'],
      ['temperatura', 'número en °C; elige el tono y muestra «número °C»', '—'],
      ['animar', 'true · false', 'true'],
      ['children', 'el dato que muestra', '—'],
    ],
    caracteristicas: [
      'Cada vez que el dato cambia, el fondo se llena de izquierda a derecha, de 0 a 100 % de ancho, con el color pasando de 30 a 100 % de opacidad.',
      'La animación dura 0,9 s y no se repite si el dato no cambia.',
      `Colores de temperatura: azul para frío (menos de ${U.baja} °C), amarillo para templado (de ${U.baja} a ${U.alta} °C) y rojo para calor (más de ${U.alta} °C).`,
    ],
    limites: [
      `Texto de ${L.Chip.texto} letras como máximo, en una sola línea.`,
      'Los umbrales de temperatura se cambian en limites.js y los colores en tokens.css.',
    ],
  },
  {
    nivel: 'ÁTOMO',
    nombre: 'EspacioLibre',
    descripcion: 'Lugar punteado donde todavía no hay maceta.',
    donde: 'Lugares vacíos de cada central, hasta completar seis.',
    importar: IMPORTAR('EspacioLibre'),
    usar: `<EspacioLibre />
<EspacioLibre texto="Vacío" alto={64} />`,
    props: [
      ['texto', 'lo que dice dentro', '"Libre"'],
      ['alto', 'número en píxeles', '80'],
    ],
    caracteristicas: ['Ocupa todo el ancho de su lugar; el alto debe ser el mismo que el de una Maceta.'],
    limites: [
      `Texto de ${L.EspacioLibre.texto} letras como máximo.`,
      `Alto entre ${L.EspacioLibre.alto[0]} y ${L.EspacioLibre.alto[1]} px.`,
    ],
  },
  {
    nivel: 'ÁTOMO',
    nombre: 'IconoOjo',
    descripcion: 'Un ojo dibujado con líneas; con una raya encima cuando la contraseña está a la vista.',
    donde: 'Al costado de cada contraseña (dentro de CampoConEtiqueta): ingreso y crear cuenta.',
    importar: IMPORTAR('IconoOjo'),
    usar: `<IconoOjo />
<IconoOjo tachado />
<IconoOjo tamano={24} />`,
    props: [
      ['tachado', 'true · false: le pone la raya encima', 'false'],
      ['tamano', 'número en píxeles', '20'],
    ],
    caracteristicas: [
      'Toma el color del texto que lo rodea, así sirve sobre fondo claro u oscuro.',
      'Es solo el dibujo: el botón que lo usa lleva el nombre para lectores de pantalla.',
    ],
    limites: [`Tamaño entre ${L.IconoOjo.tamano[0]} y ${L.IconoOjo.tamano[1]} px.`],
  },
]
