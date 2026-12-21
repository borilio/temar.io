// Estructura de json/config.json de cada curso (guía completa: tema "Crear un curso" del demo, contenido-demo/temario/crear-un-curso.md)
// Casi todo es opcional: si a un curso le falta un campo, la app usa el valor por defecto que se indica
// (los pone el ConfigService), así no se rompe con un config.json antiguo o incompleto.

export interface Config {
    nombreCurso?: string;               // Nombre del curso (pestaña "Temar.io - {nombreCurso}" y página /qr). Si falta: sin nombre
    preset?: string;                    // Color principal de la app (presets-aura/preset-colores.ts). Si falta o no existe: MiPresetIndigo
    selectorPresets?: boolean;          // true: la configuración muestra un selector para probar en vivo los presets (pensado para el demo; se guarda como las demás preferencias). Si falta: false
    defaultThemeId?: string;            // Tema visual con el que se abre el curso. Si falta o el curso no lo ofrece: el primero de temasDisponibles
    temasDisponibles?: string[];        // Ids de los temas del catálogo que ofrece el curso, en ese orden. Si falta: todos
    mostrarLigadurasFuentes?: boolean;  // Ligaduras en la fuente del código (=> o != en un solo símbolo). Si falta: true
    devMode?: boolean;                  // true: muestra el panel "Labs" en la configuración. Si falta: false
    permitirCodigoFuente?: boolean;     // true: se puede activar el botón "Ver código fuente" con el truco (7 toques en el título del tema). Si falta: false
    guardarPreferencias?: boolean;      // true: el tema, las ligaduras y el índice fijo se guardan en el navegador. Si falta: false (aulas con ordenadores compartidos)
    retardoCarga?: boolean;             // Pantalla de carga 2 s al abrir cada tema. false: carga al instante (cómodo al editar). Si falta: true
    widgetsAutomaticos?: string[];      // Widgets que se aplican solos a todas las tablas y listas sueltas ("table", "list"). Si falta: ninguno
    seccionesPlegables?: boolean;       // true: cada # del tema, plegado en una sección que se abre al pulsarla (el usuario lo puede cambiar). Si falta: false
    data?: Partial<Data>;               // Texto de "Acerca de" y logos del pie. Si falta (o alguno de sus campos): sin texto y sin logos
    enlacesExternos?: Partial<EnlacesExternos>; // Página "Enlaces externos". Si falta: no se muestra
    eventos?: Partial<EventosCurso>;    // Página "Eventos": fechas importantes del curso. Si falta: no se muestra
    caducidad?: Partial<Caducidad>;     // Cierre del curso. Si falta la fecha: el curso no caduca nunca
}

export interface Data {
    copyright: string;  // Texto adicional en "Acerca de" (puede ser "")
    logos: Logo[];      // Logos del pie de página (puede ser [])
}

export interface Logo {
    img: string;    // Ruta de la imagen (img/...). Altura máxima en el pie: 50 px
    link: string;   // Enlace al pulsar el logo
    alt: string;    // Texto alternativo
}

export interface Theme {
    id: string;
    name: string;
    baseMode: string;
    markdownThemeFile: string;
    highlightThemeFile: string;
}

export interface EnlacesExternos {
    mostrar: boolean;   // true: "Enlaces" sale en la barra (aunque no haya ninguno). Si falta: false
    texto:   string;    // Texto de introducción de la página "Enlaces externos"
    enlaces: Enlace[];  // Lista de enlaces
}

export interface Enlace {
    icon:        string;    // Icono de PrimeIcons, p. ej. "pi pi-folder-open"
    desc:        string;    // Texto del enlace
    descLarga?:  string;    // Tooltip al dejar el ratón encima
    botonText?:  string;    // Texto del botón (si no, uno genérico)
    botonIcon?:  string;    // Icono del botón (si no, pi pi-external-link)
    href:        string;    // Dirección. Vacía: el enlace sale deshabilitado
    disabled?:   boolean;   // true: el enlace sale deshabilitado
    desde?:      string;    // AAAA-MM-DD: antes de ese día, deshabilitado ("Disponible a partir del…")
    hasta?:      string;    // AAAA-MM-DD: después de ese día (incluido como último), deshabilitado ("Ya no está disponible")
    // Ojo: desde/hasta y disabled solo ocultan el botón. La dirección está en el código de la web y la fecha es la
    // del equipo del alumno: nada que no deba ver puede ir aquí (las restricciones reales, en el destino)
}

export interface EventosCurso {
    mostrar: boolean;   // true: "Eventos" sale en la barra (aunque no haya ninguno). Si falta: false
    mostrarContadorEnBarra: boolean; // true: junto a "Eventos", en la barra, cuántos quedan por llegar. Si falta: false
    texto:   string;    // Texto de introducción de la página "Eventos"
    lista:   Evento[];  // Lista de eventos
}

export interface Evento {
    titulo:       string;   // Nombre del evento
    fecha:        string;   // AAAA-MM-DD. Si no es válida, el evento no se muestra
    hora?:        string;   // HH:MM de inicio. Si falta: todo el día
    horaFin?:     string;   // HH:MM de fin (solo con hora)
    descripcion?: string;   // Texto con los detalles
    icon?:        string;   // Icono de PrimeIcons, p. ej. "pi pi-pencil". Si falta: pi pi-calendar
    enlaces?:     EnlaceEvento[]; // Enlaces del evento (el enunciado, la plataforma donde se entrega…)
}

export interface EnlaceEvento {
    desc:  string;  // Texto del enlace
    href:  string;  // Dirección (se abre en otra pestaña)
    icon?: string;  // Icono de PrimeIcons. Si falta: pi pi-external-link
}

export interface Caducidad {
    fecha:          string; // Fecha de cierre (AAAA-MM-DD). Vacía o no válida: el curso no caduca
    aviso:          number; // Cuántos días antes del cierre se avisa. Si falta: 30
    mensajeAviso:   string; // Mensaje del aviso de cierre próximo. Si falta: uno genérico
    mensajeCerrado: string; // Mensaje de la página de curso cerrado. Si falta: uno genérico
}
