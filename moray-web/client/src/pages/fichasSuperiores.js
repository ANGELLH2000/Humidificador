import { LIMITES, MAX_MACETAS } from '../components/atomos/limites'

const L = LIMITES

export const FICHAS_ORGANISMOS = [
  {
    nombre: 'FormularioIngreso',
    nivel: 'ORGANISMO',
    usa: ['CampoConEtiqueta ×2', 'Casilla', 'Boton ×2'],
    descripcion: 'El formulario para entrar: correo, contraseña, recordarme, entrar con correo o con Google.',
    donde: 'Página de ingreso.',
    importar: "import { FormularioIngreso } from '../components/organismos'",
    usar: `<FormularioIngreso
  onEntrar={({ correo, contrasena, recordar }) => entrar(correo, contrasena)}
  onGoogle={entrarConGoogle}
  error={mensajeDeError} />`,
    props: [
      ['onEntrar', 'función; recibe { correo, contrasena, recordar }', '—'],
      ['onGoogle, onOlvido, onCrearCuenta', 'funciones de los otros botones', '—'],
      ['error', 'texto de error bajo la contraseña', '—'],
      ['cargando', 'true · false: el botón dice «Entrando…»', 'false'],
    ],
    caracteristicas: [
      'Guarda por dentro lo que se escribe y lo entrega todo junto al tocar Entrar.',
      'El navegador puede autocompletar el correo y la contraseña.',
    ],
    limites: ['Los campos siguen los límites de CampoConEtiqueta y los botones los de Boton.'],
  },
  {
    nombre: 'FormularioRegistro',
    nivel: 'ORGANISMO',
    usa: ['CampoConEtiqueta ×3', 'Boton'],
    descripcion: 'El formulario para crear una cuenta: nombre, correo y contraseña.',
    donde: 'Página de registro.',
    importar: "import { FormularioRegistro } from '../components/organismos'",
    usar: `<FormularioRegistro
  onRegistrar={({ nombre, correo, contrasena }) => crearCuenta(nombre, correo, contrasena)}
  onIrIngreso={volverAEntrar}
  error={mensajeDeError} />`,
    props: [
      ['onRegistrar', 'función; recibe { nombre, correo, contrasena }', '—'],
      ['onIrIngreso', 'función del enlace «Entrar»', '—'],
      ['error', 'texto de error bajo la contraseña', '—'],
      ['cargando', 'true · false: el botón dice «Creando…»', 'false'],
    ],
    caracteristicas: [
      'Usa los mismos estilos que FormularioIngreso: las dos pantallas se ven iguales.',
      'El navegador no deja enviarlo con un campo vacío o un correo mal escrito.',
    ],
    limites: [
      `Nombre de ${L.FormularioRegistro.nombre} letras como máximo.`,
      `Contraseña de al menos ${L.FormularioRegistro.contrasenaMinima} letras, lo mismo que pide el servidor.`,
    ],
  },
  {
    nombre: 'MenuLateral',
    nivel: 'ORGANISMO',
    usa: ['marca Moray', 'lista de opciones'],
    descripcion: 'El menú con la marca y las secciones de la web.',
    donde: 'Todas las pantallas después de entrar.',
    importar: "import { MenuLateral } from '../components/organismos'",
    usar: `<MenuLateral activo="ambientes" onElegir={(id) => irA(id)} />`,
    props: [
      ['activo', 'id de la opción de la pantalla actual', '"ambientes"'],
      ['opciones', 'lista de { id, texto }', 'Ambientes, Avisos'],
      ['onElegir', 'función; recibe el id tocado', '—'],
    ],
    caracteristicas: ['La opción activa se pinta color Brote.', 'En el celular se vuelve una barra arriba.'],
    limites: [`Hasta ${L.MenuLateral.opciones} opciones de ${L.MenuLateral.texto} letras cada una.`],
  },
  {
    nombre: 'TarjetaCentral',
    nivel: 'ORGANISMO',
    usa: ['EncabezadoCentral', `Maceta / EspacioLibre ×${MAX_MACETAS}`, 'resumen'],
    descripcion: 'Una central con sus seis lugares para macetas y su estado general.',
    donde: 'Dentro de cada Ambiente.',
    importar: "import { TarjetaCentral } from '../components/organismos'",
    usar: `<TarjetaCentral nombre="Central 1" minutos={1}
  macetas={[{ nombre: 'Helecho', planta: 'helecho', estado: 'bien' }]}
  onEntrar={verCentral} />`,
    props: [
      ['nombre, minutos', 'pasan al EncabezadoCentral', '—'],
      ['macetas', 'lista de { nombre, planta, estado }', '[]'],
      ['onEntrar', 'función del enlace «Entrar →»', '—'],
      ['onElegirMaceta', 'función; vuelve botones a las macetas', '—'],
    ],
    caracteristicas: [
      'Siempre dibuja seis lugares: macetas en los ocupados y EspacioLibre en el resto.',
      'El pie dice «Todo bien» o cuántas macetas piden atención o necesitan ayuda.',
    ],
    limites: [`Hasta ${MAX_MACETAS} macetas; las demás no se muestran y se avisa en la consola.`],
  },
  {
    nombre: 'Ambiente',
    nivel: 'ORGANISMO',
    usa: ['nombre', 'TarjetaCentral ×n', 'Boton punteado'],
    descripcion: 'Un lugar de la casa con todas sus centrales. Es un organismo que lleva otros organismos.',
    donde: 'Inicio, una fila por cada ambiente.',
    importar: "import { Ambiente } from '../components/organismos'",
    usar: `<Ambiente nombre="Mi cuarto" onAgregarCentral={agregarCentral}>
  <TarjetaCentral nombre="Central 1" macetas={macetas} />
</Ambiente>`,
    props: [
      ['nombre', 'el nombre del lugar', '—'],
      ['children', 'las TarjetaCentral de ese lugar', '—'],
      ['resumen', 'texto de la derecha', '«n centrales»'],
      ['onAgregarCentral', 'función; muestra el botón punteado', '—'],
    ],
    caracteristicas: [
      'Ocupa siempre una fila completa de la grilla: dos ambientes nunca comparten fila.',
      'Acomoda hasta 3 centrales por fila en computadora, 2 en tableta y 1 en celular.',
    ],
    limites: [`Nombre de ${L.Ambiente.nombre} letras como máximo.`],
  },
]

export const FICHAS_PLANTILLAS = [
  {
    nombre: 'PlantillaPanel',
    nivel: 'PLANTILLA',
    usa: ['MenuLateral', 'encabezado', 'grilla 12 · 8 · 4'],
    descripcion: 'El plano de todas las pantallas después de entrar. Dice dónde va cada cosa, sin datos.',
    donde: 'Inicio y, más adelante, el detalle de una central y los avisos.',
    importar: "import { PlantillaPanel } from '../components/plantillas'",
    usar: `<PlantillaPanel subtitulo="Tu primera central ya está conectada"
  titulo="Tus ambientes" accion={<Boton>+ Agregar ambiente</Boton>}>
  {/* aquí van los organismos: AvisoPaso, Ambiente… */}
</PlantillaPanel>`,
    props: [
      ['titulo, subtitulo', 'textos del encabezado', '—'],
      ['accion', 'un botón para la derecha del encabezado', '—'],
      ['menuActivo, onMenu', 'pasan al MenuLateral', '"ambientes"'],
      ['children', 'el contenido de la pantalla', '—'],
    ],
    caracteristicas: [
      'La zona de contenido es una grilla de 12 columnas en computadora, 8 en tableta y 4 en celular.',
      'En el celular el menú sube y el contenido va debajo.',
    ],
    limites: ['Cada pieza del contenido ocupa la fila completa; el reparto de columnas lo hace cada organismo.'],
  },
  {
    nombre: 'PlantillaIngreso',
    nivel: 'PLANTILLA',
    usa: ['mitad de la marca', 'lugar del formulario'],
    descripcion: 'La pantalla partida en dos: la marca a un lado y el formulario al otro.',
    donde: 'Ingreso y registro (crear cuenta).',
    importar: "import { PlantillaIngreso } from '../components/plantillas'",
    usar: `<PlantillaIngreso>
  <FormularioIngreso onEntrar={entrar} />
</PlantillaIngreso>`,
    props: [['children', 'lo que va en la mitad derecha', '—']],
    caracteristicas: ['En el celular las dos mitades se apilan.'],
    limites: ['Pensada para un solo formulario en la mitad derecha.'],
  },
]

export const FICHAS_PAGINAS = [
  {
    nombre: 'Inicio',
    nivel: 'PÁGINA',
    usa: ['PlantillaPanel', 'AvisoPaso', 'Ambiente', 'TarjetaCentral'],
    descripcion: 'La plantilla PlantillaPanel llena con los datos de una casa: aquí, una central con un helecho.',
    donde: 'Lo primero que se ve después de entrar.',
    importar: "import Inicio from './pages/Inicio'",
    usar: `<Inicio ambientes={ambientes} />`,
    props: [['ambientes', 'lista de { nombre, centrales: [{ nombre, minutos, macetas }] }', 'datos de ejemplo']],
    caracteristicas: [
      'Muestra el aviso del siguiente paso mientras queden lugares libres en la primera central.',
      'Por ahora usa datos de ejemplo; más adelante los pedirá al servidor de Moray.',
    ],
    limites: ['Los mismos de sus piezas: 6 macetas por central, una fila por ambiente.'],
  },
  {
    nombre: 'Ingreso',
    nivel: 'PÁGINA',
    usa: ['PlantillaIngreso', 'AvisoPaso', 'FormularioIngreso'],
    descripcion: 'La pantalla para entrar a Moray. Es la primera página de la web.',
    donde: 'La raíz de la web: angellh2000.github.io/Moray/',
    importar: "import Ingreso from './pages/Ingreso'",
    usar: `<Ingreso onEntrar={entrar} onCrearCuenta={irARegistro}
  error={mensajeDeError}
  aviso={{ titulo: 'Pronto:', texto: 'entrar con Google llega después.' }} />`,
    props: [
      ['onEntrar, onGoogle, onOlvido, onCrearCuenta', 'pasan al FormularioIngreso', '—'],
      ['error, cargando', 'pasan al FormularioIngreso', '—'],
      ['aviso', '{ titulo, texto, accion, onClick }: un AvisoPaso encima del formulario', '—'],
    ],
    caracteristicas: [
      'En la web principal se conecta con el servidor de Moray (/api/auth/ingreso) y guarda la sesión.',
      'Sin servidor muestra un aviso de vista de muestra en vez de fallar.',
    ],
    limites: ['Los mismos del FormularioIngreso; el texto del aviso sigue el límite de AvisoPaso.'],
  },
  {
    nombre: 'Registro',
    nivel: 'PÁGINA',
    usa: ['PlantillaIngreso', 'AvisoPaso', 'FormularioRegistro'],
    descripcion: 'La pantalla para crear una cuenta en Moray.',
    donde: 'Desde «Crear cuenta» en el ingreso, o con la dirección …/Moray/#registro.',
    importar: "import Registro from './pages/Registro'",
    usar: `<Registro onRegistrar={crearCuenta} onIrIngreso={irAIngreso} error={mensajeDeError} />`,
    props: [
      ['onRegistrar, onIrIngreso, error, cargando', 'pasan al FormularioRegistro', '—'],
      ['aviso', 'igual que en Ingreso', '—'],
    ],
    caracteristicas: ['En la web principal llama a /api/auth/registro y entra solo al inicio con la cuenta nueva.'],
    limites: ['Los mismos del FormularioRegistro.'],
  },
]
