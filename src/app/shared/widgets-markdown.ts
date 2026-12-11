// src/app/shared/widgets-markdown.ts

import { type MarkdownIt as Parser } from 'markdown-it';
import contenedor from 'markdown-it-container';

/**
 * Widgets con la sintaxis ::: (estilos en components/pages/contenido/widgets.css). Lo de dentro es Markdown normal:
 *   ::: stepper bordered success
 *   1. **Paso uno**
 *      Texto del paso.
 *   :::
 * La primera palabra es el widget y el resto, sus modificadores (clases widget-<modificador>). Se convierte en:
 *   <div data-widget="stepper" class="widget-bordered widget-success"> … </div>
 *
 * Casi todos los widgets son solo CSS. Los que necesitan algo más tienen aquí su función:
 * - details: usa <details> y su título es el <summary> que se pulsa.
 * - checklist: convierte los [ ] / [x] de la lista en casillas.
 * - stepper checkable: cada paso se puede marcar, como una tarea.
 * - tabs: cada línea solo en negrita abre una pestaña.
 * - youtube: convierte el enlace en el vídeo incrustado.
 * - code: envuelve un bloque de código (colores, posición, marco…); "pi-algo" es el icono de su barra.
 * - grid: junta cada imagen con el texto de debajo (su pie).
 * - alert: con image-left, image-right o image-banner, la imagen sale aparte del texto (separarImagenAlert).
 * - button: icono propio si el texto del enlace empieza por "pi-algo".
 * - terminal: monitor retro; lo de dentro va en su pantalla y el título, en la carcasa (abrirPantalla). Cada [[progress]]
 *   es una barra de progreso y cada [[spinner]], un indicador que gira (ponerBarras).
 * Además, los widgets automáticos: tablas y listas sueltas envueltas en su widget sin escribir ::: (envolverAutomaticos).
 *
 * Uso: mdParser.use(widgets)
 */
export function widgets(md: Parser): void {
  const abiertos: string[] = []; // Widgets abiertos, para saber cómo cerrar cada uno

  md.use(contenedor, 'widget', {
    // El nombre del widget y sus modificadores (palabras); el widget "list" admite además un emoji como viñeta
    validate: (parametros: string) => /^[a-z][\w-]*(\s+\S+)*\s*$/i.test(parametros.trim()),
    render: (tokens: any[], indice: number, opciones: any, entorno: any) => {
      // Cierre del widget
      if (tokens[indice].nesting !== 1) {
        const nombre = abiertos.pop();
        if (nombre === 'details') return '</details>\n';
        if (nombre === 'checklist') return BOTONES_CHECKLIST + '</div>\n';
        if (nombre === 'stepper-checkable') return BOTONES_PASOS + '</div>\n';
        if (nombre === 'tabs') return '</div>\n</div>\n'; // cierra la última pestaña y el widget
        if (nombre === 'youtube') return '</figure>\n';
        if (nombre === 'alert-imagen') return '</div>\n</div>\n'; // cierra el texto y el widget
        if (nombre === 'terminal') return '</div>\n' + LED_TERMINAL + INTERACTIVO + '</div>\n'; // cierra la pantalla y la carcasa
        if (nombre === 'interactivo') return INTERACTIVO + '</div>\n';
        return '</div>\n';
      }

      // Apertura del widget
      const [nombre, ...partes]: string[] = tokens[indice].info.trim().split(/\s+/);
      abiertos.push(nombre);
      const escapar = md.utils.escapeHtml;
      // Los modificadores son palabras (clases widget-<modificador>). Lo que no es una palabra (un emoji) solo vale
      // en "list": es su viñeta (variables CSS --lista-marca, --lista-marca-2 y --lista-marca-3, que usa
      // widgets.css). Hasta tres emojis, uno por nivel (lista, sublistas y las de dentro de estas)
      // En "code", un modificador "pi-algo" es el icono del bloque de código (data-icono; lo usa code-header)
      const icono = nombre === 'code' ? partes.find(parte => /^pi-[\w-]+$/.test(parte)) : undefined;
      // En "code", los números y rangos ("2", "5-7") son las líneas que se resaltan (data-resaltar; contenido.ts)
      const resaltar = nombre === 'code' ? partes.filter(parte => /^\d+(-\d+)?$/.test(parte)) : [];
      // En "terminal", un número entero del 1 al 15 son los segundos que tarda en escribirse con animated
      // (data-segundos; contenido.ts). Otros números no valen y se ignoran
      const numeros = nombre === 'terminal' ? partes.filter(parte => /^\d+$/.test(parte)) : [];
      const segundos = numeros.find(numero => +numero >= 1 && +numero <= 15);
      const modificadores = partes.filter(parte => /^[\w-]+$/.test(parte) && parte !== icono && !resaltar.includes(parte) &&
        !numeros.includes(parte));
      const marcas = nombre === 'list' ? partes.filter(parte => !/^[\w-]+$/.test(parte)).slice(0, 3) : [];
      if (marcas.length) modificadores.push('marca');
      // Terminal "off": empieza apagado (la misma clase que pone el LED al apagarlo; contenido.ts > alternarMonitor)
      if (nombre === 'terminal' && modificadores.includes('off')) modificadores.push('apagado');
      const clases = modificadores.map(modificador => `widget-${modificador}`).join(' ');
      const variables = marcas.map((marca, n) =>
        `--lista-marca${n ? `-${n + 1}` : ''}: &quot;${escapar(marca.replace(/["\\]/g, ''))} &quot;`);
      const estilo = variables.length ? ` style="${variables.join('; ')}"` : '';
      const atributos = `data-widget="${escapar(nombre)}"${clases ? ` class="${escapar(clases)}"` : ''}${estilo}` +
        (icono ? ` data-icono="${escapar(icono)}"` : '') +
        (resaltar.length ? ` data-resaltar="${escapar(resaltar.join(' '))}"` : '') +
        (segundos ? ` data-segundos="${+segundos}"` : '');
      // Alert con imagen: la imagen sale aparte y el título se busca al principio del texto (tras el cierre de la imagen)
      const conImagen = nombre === 'alert' &&
        modificadores.some(modificador => ['image-left', 'image-right', 'image-banner'].includes(modificador));
      const inicioTexto = conImagen ? separarImagenAlert(tokens, indice) : -1;
      if (inicioTexto >= 0) abiertos[abiertos.length - 1] = 'alert-imagen';
      // Alert con una imagen encima (sin modificador): el título es lo que va justo debajo de la imagen
      const imagenEncima = nombre === 'alert' && inicioTexto < 0 && esImagenSola(tokens, indice + 1);
      const conTitulo = marcarTitulo(tokens, inicioTexto >= 0 ? inicioTexto : imagenEncima ? indice + 3 : indice);

      if (nombre === 'details') return abrirDetails(tokens, indice, atributos, conTitulo);
      if (nombre === 'checklist') marcarTareas(tokens, indice);
      if (nombre === 'stepper' && modificadores.includes('checkable')) {
        marcarPasos(tokens, indice);
        abiertos[abiertos.length - 1] = 'stepper-checkable'; // se cierra con los botones de la lista de tareas
      }
      // Los "animated" que se pueden pulsar llevan el icono que lo avisa (el stepper checkable ya lo trae en sus botones)
      if ((nombre === 'jumbotron' || nombre === 'stepper') && modificadores.includes('animated') &&
        !modificadores.includes('checkable')) abiertos[abiertos.length - 1] = 'interactivo';
      if (nombre === 'grid') prepararRejilla(md, tokens, indice, opciones, entorno);
      if (nombre === 'button') ponerIconosBotones(tokens, indice);
      if (nombre === 'tabs') {
        const barra = prepararPestanas(md, tokens, indice);
        if (barra) return `<div ${atributos}>\n${barra}`;
        abiertos[abiertos.length - 1] = 'tabs-vacio'; // sin pestañas: se cierra como un <div> normal
      }
      if (nombre === 'terminal') {
        ponerBarras(md, tokens, indice);
        return `<div ${atributos}>\n` + abrirPantalla(tokens, indice, conTitulo);
      }
      if (nombre === 'youtube') {
        const video = prepararYoutube(md, tokens, indice);
        if (video) return `<figure ${atributos}>\n${video}`;
        abiertos[abiertos.length - 1] = 'youtube-vacio'; // sin enlace válido: se ve lo que haya dentro
      }
      return `<div ${atributos}>\n`;
    }
  });

  md.core.ruler.push('widgets_automaticos', envolverAutomaticos);
}

/** Icono que avisa de que un widget se puede pulsar (widgets.css > .widget-interactivo) */
const INTERACTIVO = '<span class="widget-interactivo" title="Contenido interactivo"></span>';

/** Widgets automáticos: qué widget recibe cada elemento de Markdown */
const AUTOMATICOS: Record<string, string> = {
  table_open: 'table',
  bullet_list_open: 'list',
  ordered_list_open: 'list',
};

/**
 * Widgets automáticos (config.json > widgetsAutomaticos, o lo que se elija en la ventana de configuración): envuelve
 * cada tabla o lista en su widget, sin modificadores, como si el .md la tuviera dentro de ::: table / ::: list.
 * También las de dentro de una cita o una nota. No las que ya están dentro de un widget, ni las sublistas (van con su lista).
 * La lista de widgets llega en el entorno del render: mdParser.render(texto, { widgetsAutomaticos: ['table'] })
 */
function envolverAutomaticos(estado: any): void {
  const activos: string[] = estado.env?.widgetsAutomaticos ?? [];
  if (!activos.length) return;
  const tokens: any[] = estado.tokens;
  const dentroDe: string[] = []; // Tipos de los elementos abiertos en cada punto (dónde está cada token)
  for (let i = 0; i < tokens.length; i++) {
    const widget = AUTOMATICOS[tokens[i].type];
    const libre = !dentroDe.includes('container_widget_open') &&
      !(widget === 'list' && dentroDe.includes('list_item_open'));
    if (widget && libre && activos.includes(widget)) {
      // Su cierre: el primero del mismo tipo y nivel
      const nivel = tokens[i].level;
      const tipoCierre = tokens[i].type.replace('_open', '_close');
      let fin = i + 1;
      while (fin < tokens.length && !(tokens[fin].type === tipoCierre && tokens[fin].level === nivel)) fin++;
      // Lo de dentro baja un nivel (como dentro de un ::: escrito a mano)
      for (let j = i; j <= fin; j++) tokens[j].level++;
      const abrir = new estado.Token('container_widget_open', 'div', 1);
      abrir.info = widget;
      abrir.block = true;
      abrir.level = nivel;
      const cerrar = new estado.Token('container_widget_close', 'div', -1);
      cerrar.block = true;
      cerrar.level = nivel;
      tokens.splice(fin + 1, 0, cerrar);
      tokens.splice(i, 0, abrir); // el widget pasa a ser el token actual: lo de dentro ya no se envuelve
    }
    if (tokens[i].nesting === 1) dentroDe.push(tokens[i].type);
    else if (tokens[i].nesting === -1) dentroDe.pop();
  }
}

/**
 * Título del widget (común a todos): si lo primero es un párrafo con solo una negrita (**Título**), se marca con la
 * clase "widget-titulo" (cada widget le da su estilo). Así no hace falta un ### que saldría en el índice.
 * Dentro de la negrita puede haber de todo (código, cursiva, enlaces…); dos negritas separadas (**a** y **b**) no son título.
 * Devuelve si el widget tiene título.
 */
function marcarTitulo(tokens: any[], indice: number): boolean {
  const parrafo = tokens[indice + 1], contenido = tokens[indice + 2];
  if (parrafo?.type !== 'paragraph_open' || contenido?.type !== 'inline') return false;

  // Empieza y termina por la misma negrita: la primera que se cierra es la última pieza del párrafo
  const partes = (contenido.children ?? []).filter((t: any) => !(t.type === 'text' && t.content.trim() === ''));
  const primerCierre = partes.findIndex((t: any) => t.type === 'strong_close');
  if (partes[0]?.type !== 'strong_open' || primerCierre < 1 || primerCierre !== partes.length - 1) return false;

  parrafo.attrJoin('class', 'widget-titulo');
  const hijos: any[] = contenido.children;
  ponerIcono(hijos, hijos.indexOf(partes[0]) + 1); // "**pi-info-circle Título**": con icono
  return true;
}

/**
 * Alert con imagen (solo con image-left, image-right o image-banner; sin ellos, la imagen se queda donde esté): el
 * primer párrafo de primer nivel del alert que sea solo una imagen (en cualquier sitio) pasa al principio como
 * <div class="widget-alert-imagen"> y el resto va en <div class="widget-alert-texto"> (se cierra al cerrar el widget).
 * La posición la da el CSS.
 * Devuelve la posición del token que abre el texto (el siguiente es lo primero del texto, donde se busca el título)
 * o -1 si no hay imagen.
 */
function separarImagenAlert(tokens: any[], inicio: number): number {
  const nivel = tokens[inicio].level + 1; // el primer nivel dentro del widget
  for (let i = inicio + 1; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type === 'container_widget_close' && token.level === nivel - 1) return -1; // fin: sin imagen
    if (token.level !== nivel || !esImagenSola(tokens, i)) continue;

    // El párrafo de la imagen, al principio y convertido en <div>; su cierre abre también el texto. Sin añadir
    // tokens: el render ya está recorriéndolos y no vería los de más
    const imagen = tokens.splice(i, 3);
    imagen[0].tag = 'div';
    imagen[0].attrJoin('class', 'widget-alert-imagen');
    imagen[2].type = 'html_block';
    imagen[2].content = '</div>\n<div class="widget-alert-texto">\n';
    tokens.splice(inicio + 1, 0, ...imagen);
    return inicio + 3;
  }
  return -1;
}

/** Si el token i abre un párrafo que es solo una imagen */
function esImagenSola(tokens: any[], i: number): boolean {
  if (tokens[i]?.type !== 'paragraph_open') return false;
  const partes = (tokens[i + 1]?.children ?? [])
    .filter((t: any) => !(/^(softbreak|hardbreak)$/.test(t.type) || (t.type === 'text' && t.content.trim() === '')));
  return partes.length === 1 && partes[0].type === 'image';
}

/**
 * Icono propio (común a los widgets): si el texto en la posición j empieza por el nombre de un icono de PrimeIcons
 * ("pi-folder Texto"), quita ese nombre y pone el icono delante. Si el icono no existe, no se ve ninguno.
 * Devuelve si había icono
 */
function ponerIcono(partes: any[], j: number): boolean {
  const texto = partes[j];
  const icono = texto?.type === 'text' ? /^(pi-[\w-]+)\s+/.exec(texto.content) : null;
  if (!icono) return false;
  texto.content = texto.content.slice(icono[0].length);
  const html = new texto.constructor('html_inline', '', 0);
  html.content = `<i class="pi ${icono[1]} widget-icono"></i>`;
  partes.splice(j, 0, html);
  return true;
}

/**
 * Widget "details" (desplegable): el título pasa a ser el <summary> (lo que se ve cerrado y se pulsa) y el resto,
 * el contenido. Sin título, pone "Más información".
 */
function abrirDetails(tokens: any[], indice: number, atributos: string, conTitulo: boolean): string {
  if (!conTitulo) return `<details ${atributos}>\n<summary>Más información</summary>\n`;

  tokens[indice + 1].tag = 'summary'; // apertura del párrafo del título
  tokens[indice + 3].tag = 'summary'; // cierre del párrafo del título
  return `<details ${atributos}>\n`;
}

/** Botones "Marcar todo", "Desmarcar todo" y "Restablecer" al final de cada checklist (los maneja contenido.ts > alternarTarea) */
const BOTONES_CHECKLIST =
  '<div class="widget-acciones">' +
  '<button type="button" data-accion="marcar-todo"><i class="pi pi-check-square"></i> Marcar todo</button>' +
  '<button type="button" data-accion="desmarcar-todo"><i class="pi pi-stop"></i> Desmarcar todo</button>' +
  '<button type="button" data-accion="restablecer"><i class="pi pi-undo"></i> Restablecer</button>' +
  INTERACTIVO + '</div>\n';

/** Los mismos botones para el stepper con "checkable", sin "Restablecer" (los pasos siempre empiezan sin marcar) */
const BOTONES_PASOS =
  '<div class="widget-acciones">' +
  '<button type="button" data-accion="marcar-todo"><i class="pi pi-check-square"></i> Marcar todo</button>' +
  '<button type="button" data-accion="desmarcar-todo"><i class="pi pi-stop"></i> Desmarcar todo</button>' +
  INTERACTIVO + '</div>\n';

/**
 * Widget "checklist" (lista de tareas): en los elementos de lista que empiezan por [ ] o [x], quita esa marca y le
 * pone al <li> la clase "widget-tarea" (y "widget-tarea-hecha" si está marcada). Las casillas las pinta widgets.css;
 * al pulsarlas se marcan o desmarcan (contenido.ts > alternarTarea).
 */
function marcarTareas(tokens: any[], inicio: number): void {
  let profundidad = 0; // para no salirse del widget (puede haber otros widgets dentro)
  for (let i = inicio + 1; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type === 'container_widget_open') profundidad++;
    if (token.type === 'container_widget_close' && profundidad-- === 0) return;

    // Elemento de lista: list_item_open → paragraph_open → inline (el texto)
    if (token.type !== 'inline' || tokens[i - 1]?.type !== 'paragraph_open' || tokens[i - 2]?.type !== 'list_item_open') continue;
    const texto = token.children?.[0];
    const marca = texto?.type === 'text' ? /^\[([ xX])\]\s+/.exec(texto.content) : null;
    if (!marca) continue;

    texto.content = texto.content.slice(marca[0].length);
    tokens[i - 2].attrJoin('class', marca[1] === ' ' ? 'widget-tarea' : 'widget-tarea widget-tarea-hecha');
    if (marca[1] !== ' ') tokens[i - 2].attrSet('data-hecha', ''); // marcada en el .md (para "Restablecer")

    // El texto de la tarea, en un <span> propio (para tacharlo sin tachar las tareas de dentro)
    for (const parrafo of [tokens[i - 1], tokens[i + 1]]) {
      parrafo.tag = 'span';
      parrafo.hidden = false;
    }
    tokens[i - 1].attrJoin('class', 'widget-tarea-texto');
  }
}

/** LED de encendido de la carcasa del widget "terminal": al pulsarlo, apaga o enciende el monitor (contenido.ts) */
const LED_TERMINAL = '<button type="button" class="widget-terminal-led" title="Apagar / encender"></button>\n';

/**
 * Widget "terminal" (monitor retro): el widget es la carcasa y lo de dentro va en la pantalla
 * (<div class="widget-terminal-pantalla">). El título no va en la pantalla, sino en la carcasa, como placa de marca:
 * se pinta antes de la pantalla (la pantalla se abre al cerrar su párrafo) y widgets.css lo coloca abajo.
 * Devuelve lo que va tras la apertura del widget: la pantalla, o nada si se abre tras el título.
 */
function abrirPantalla(tokens: any[], indice: number, conTitulo: boolean): string {
  const pantalla = '<div class="widget-terminal-pantalla">\n';
  if (!conTitulo) return pantalla;
  const cierreTitulo = tokens[indice + 3]; // párrafo del título: apertura, contenido y cierre
  cierreTitulo.type = 'html_block';
  cierreTitulo.content = '</p>\n' + pantalla;
  return '';
}

/** Barra de progreso del widget "terminal". Sale llena (así se queda con "reducir movimiento"); la mueve contenido.ts */
const barraTerminal = (datos: string) => `<span class="widget-terminal-barra" aria-hidden="true"${datos}>` + '[<span class="widget-barra-llena">' +
  '█'.repeat(20) + '</span><span class="widget-barra-vacia"></span>] <span class="widget-barra-por">100</span> %</span>';

/** Indicador que gira sin parar (lo dibuja widgets.css). El carácter es el que "escribe" el terminal con animated */
const SPINNER_TERMINAL = '<span class="widget-terminal-spinner" aria-hidden="true">⠋</span>';

/**
 * Widget "terminal": en sus textos (no en los bloques de código), cada [[spinner]] pasa a ser un indicador que gira sin
 * parar y cada [[progress]], una barra de progreso que va del 0 al 100 % (contenido.ts > prepararBarra). Con un número
 * entero del 1 al 15, [[progress 10]], son los segundos que
 * tarda (data-segundos); otros números se ignoran.
 */
function ponerBarras(md: Parser, tokens: any[], inicio: number): void {
  const patron = /\[\[(?:progress(?:\s+(\d+))?|(spinner))\s*\]\]/g;
  for (let i = inicio + 1; i < tokens.length; i++) {
    if (tokens[i].type === 'container_widget_close' && tokens[i].level === tokens[inicio].level) break; // fin del widget
    for (const hijo of tokens[i].children ?? []) {
      if (hijo.type !== 'text' || hijo.content.search(patron) < 0) continue;
      hijo.type = 'html_inline';
      hijo.content = md.utils.escapeHtml(hijo.content).replace(patron, (_: string, segundos?: string, spinner?: string) =>
        spinner ? SPINNER_TERMINAL : barraTerminal(segundos && +segundos >= 1 && +segundos <= 15 ? ` data-segundos="${+segundos}"` : ''));
    }
  }
}

/**
 * Widget "tabs" (pestañas): cada párrafo solo en negrita (al primer nivel del widget) abre una pestaña, y lo que
 * va debajo, hasta la siguiente, es su contenido. Si el título empieza por "pi-algo", es su icono de PrimeIcons:
 *   **pi-windows Windows**
 * Cambia esos párrafos por los paneles (<div class="widget-pestana-panel">; solo el primero visible) y devuelve la
 * barra de pestañas (botones). Sin pestañas, devuelve "". Al pulsarlas: contenido.ts > cambiarPestana.
 */
function prepararPestanas(md: Parser, tokens: any[], inicio: number): string {
  const nivel = tokens[inicio].level + 1; // el primer nivel dentro del widget (no dentro de listas, citas…)
  const botones: string[] = [];

  for (let i = inicio + 1; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type === 'container_widget_close' && token.level === nivel - 1) break; // fin del widget

    // Título de pestaña: párrafo de primer nivel con solo una negrita
    const contenido = tokens[i + 1];
    if (token.type !== 'paragraph_open' || token.level !== nivel || contenido?.type !== 'inline') continue;
    const titulo = /^\*\*(.+)\*\*$/.exec(contenido.content.trim());
    if (!titulo || titulo[1].includes('**')) continue;

    // Icono (pi-algo) y texto del título
    const icono = /^(pi-[\w-]+)\s+/.exec(titulo[1]);
    const texto = md.renderInline(icono ? titulo[1].slice(icono[0].length) : titulo[1]);
    const n = botones.length;
    botones.push(`<button type="button" role="tab" class="widget-pestana" aria-selected="${n === 0}">` +
      (icono ? `<i class="pi ${icono[1]}"></i>` : '') + `<span>${texto}</span></button>`);

    // El párrafo del título se cambia por el cierre del panel anterior y la apertura del suyo
    token.type = 'html_block';
    token.content = (n === 0 ? '' : '</div>\n') +
      `<div class="widget-pestana-panel" role="tabpanel"${n === 0 ? '' : ' hidden'}>\n`;
    contenido.type = 'html_block';
    contenido.content = '';
    tokens[i + 2].type = 'html_block'; // cierre del párrafo
    tokens[i + 2].content = '';
    i += 2;
  }

  return botones.length ? `<div class="widget-pestanas" role="tablist">${botones.join('')}</div>\n` : '';
}

/**
 * Widget "youtube": busca dentro el enlace del vídeo (cualquier forma: watch?v=, youtu.be/, shorts/, embed/, live/;
 * con t= o start=, empieza ahí) y una línea solo en negrita (opcional): si va antes del enlace, sale como cabecera
 * del vídeo; si va después, como pie. Oculta lo de dentro y
 * devuelve el vídeo incrustado: sin cookies hasta reproducir (youtube-nocookie), relacionados solo del mismo canal
 * (rel=0; YouTube no permite quitarlos del todo) y carga diferida. Sin enlace válido, devuelve "".
 */
function prepararYoutube(md: Parser, tokens: any[], inicio: number): string {
  const nivel = tokens[inicio].level;
  let fin = inicio + 1;
  while (fin < tokens.length && !(tokens[fin].type === 'container_widget_close' && tokens[fin].level === nivel)) fin++;
  const interior = tokens.slice(inicio + 1, fin);

  // El enlace (el primero que haya) y el texto (la primera línea solo en negrita), y en qué orden van
  const textos = interior.filter(t => t.type === 'inline').map(t => t.content.trim());
  const enlaces = textos.map(t => /https?:\/\/[^\s)>\]]+/.exec(t)?.[0]);
  const negritas = textos.map(t => /^\*\*(.+)\*\*$/.exec(t)?.[1]);
  const posEnlace = enlaces.findIndex(Boolean), posTexto = negritas.findIndex(Boolean);
  const video = posEnlace >= 0 ? datosYoutube(enlaces[posEnlace]!) : null;
  if (!video) return '';
  const pie = negritas[posTexto];
  const arriba = posTexto >= 0 && posTexto < posEnlace;

  // Lo de dentro no se pinta (ya está en el vídeo)
  for (const token of interior) {
    token.type = 'html_block';
    token.content = '';
  }

  const parametros = `rel=0${video.inicio ? `&start=${video.inicio}` : ''}`;
  const titulo = md.utils.escapeHtml(pie ? pie.replace(/[*_`]/g, '') : 'Vídeo de YouTube');
  const iframe = `<div class="widget-video"><iframe src="https://www.youtube-nocookie.com/embed/${video.id}?${parametros}" ` +
    `title="${titulo}" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" ` +
    `allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"></iframe></div>\n`;
  const franja = pie ? `<figcaption><i class="pi pi-youtube"></i><span>${md.renderInline(pie)}</span></figcaption>\n` : '';
  return arriba ? franja + iframe : iframe + franja;
}

/** Saca de un enlace de YouTube el id del vídeo y el segundo de inicio (t=90, t=1m30s, start=90…) */
function datosYoutube(enlace: string): { id: string, inicio: number } | null {
  let url: URL;
  try { url = new URL(enlace); } catch { return null; }
  const host = url.hostname.replace(/^(www|m)\./, '');

  let id: string | null = null;
  if (host === 'youtu.be') id = url.pathname.slice(1);
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = url.searchParams.get('v') ?? /^\/(?:embed|shorts|live)\/([^/]+)/.exec(url.pathname)?.[1] ?? null;
  }
  if (!id || !/^[\w-]{11}$/.test(id)) return null;

  // Inicio: "90", "90s", "1m30s", "1h2m3s"
  const t = url.searchParams.get('t') ?? url.searchParams.get('start') ?? '';
  const partes = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(t);
  const inicio = partes ? (+(partes[1] ?? 0)) * 3600 + (+(partes[2] ?? 0)) * 60 + (+(partes[3] ?? 0)) : 0;
  return { id, inicio };
}


/**
 * Widget "grid" (rejilla de imágenes): en cada párrafo del widget, junta cada imagen con el texto que la sigue
 * (su pie, opcional) en un <figure class="widget-rejilla-elemento"> con <figcaption>. widgets.css las reparte en
 * una fila (tantas columnas como imágenes):
 *   ![](img/a.png)
 *   Pie de la primera
 *
 *   ![](img/b.png)
 */
function prepararRejilla(md: Parser, tokens: any[], inicio: number, opciones: any, entorno: any): void {
  const nivel = tokens[inicio].level + 1; // el primer nivel dentro del widget
  for (let i = inicio + 1; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type === 'container_widget_close' && token.level === nivel - 1) break; // fin del widget
    if (token.type !== 'inline' || tokens[i - 1].type !== 'paragraph_open' || tokens[i - 1].level !== nivel) continue;
    const partes: any[] = token.children ?? [];
    if (!partes.some(parte => parte.type === 'image')) continue;

    // Grupos: cada imagen con lo que venga detrás hasta la siguiente imagen (sin los saltos de línea de los bordes)
    const grupos: { imagen: any, pie: any[] }[] = [];
    for (const parte of partes) {
      if (parte.type === 'image') grupos.push({ imagen: parte, pie: [] });
      else grupos.at(-1)?.pie.push(parte);
    }
    const html = grupos.map(({ imagen, pie }) => {
      while (pie.length && /^(softbreak|hardbreak)$/.test(pie[0].type)) pie.shift();
      while (pie.length && /^(softbreak|hardbreak)$/.test(pie.at(-1).type)) pie.pop();
      const textoPie = pie.length ? md.renderer.renderInline(pie, opciones, entorno).trim() : '';
      // --imagen: la imagen, para el CSS (el carrusel la pone detrás, desenfocada, como luz de fondo)
      const src = md.utils.escapeHtml(String(imagen.attrGet('src') ?? '').replace(/'/g, '%27'));
      return `<figure class="widget-rejilla-elemento" style="--imagen: url('${src}')">` +
        md.renderer.renderInline([imagen], opciones, entorno) +
        (textoPie ? `<figcaption>${textoPie}</figcaption>` : '') + '</figure>\n';
    }).join('');

    // El párrafo desaparece: sus imágenes (con su pie) quedan sueltas dentro de la rejilla
    tokens[i - 1].hidden = true;
    tokens[i + 1].hidden = true;
    token.type = 'html_block';
    token.content = html;
  }
}

/**
 * Widget "button": si el texto de un enlace empieza por el nombre de un icono de PrimeIcons ("pi-folder Texto"),
 * quita ese nombre, pone el icono delante del texto y marca el enlace con "widget-icono-propio" (widgets.css le
 * quita el icono automático). Si el icono no existe, no se ve ninguno.
 */
function ponerIconosBotones(tokens: any[], inicio: number): void {
  const nivel = tokens[inicio].level;
  for (let i = inicio + 1; i < tokens.length; i++) {
    if (tokens[i].type === 'container_widget_close' && tokens[i].level === nivel) return; // fin del widget
    if (tokens[i].type !== 'inline') continue;

    const partes: any[] = tokens[i].children ?? [];

    // Una imagen en la línea de debajo de un enlace es su icono: se mete en el enlace, delante del texto
    // (también vale escribirla ya dentro: [![](img/logo.png) Texto](…))
    for (let k = 0; k < partes.length; k++) {
      const salto = partes[k + 1], imagen = partes[k + 2];
      if (partes[k].type !== 'link_close' || !/^(softbreak|hardbreak)$/.test(salto?.type) || imagen?.type !== 'image') continue;
      const apertura = partes.slice(0, k).map(parte => parte.type).lastIndexOf('link_open');
      partes.splice(k + 1, 2);                 // quita el salto de línea y la imagen…
      partes.splice(apertura + 1, 0, imagen);  // …y la pone dentro del enlace, delante del texto
    }

    partes.forEach((parte, j) => {
      if (parte.type !== 'link_open') return;
      if (esDescarga(parte.attrGet('href') ?? '')) parte.attrJoin('class', 'widget-descarga'); // icono de descarga
      if (ponerIcono(partes, j + 1)) parte.attrJoin('class', 'widget-icono-propio');
    });
  }
}

/** Extensiones de páginas web: un enlace que termina en otra extensión (algo.zip, algo.iso…) es una descarga */
const EXTENSIONES_WEB = ['html', 'htm', 'xhtml', 'shtml', 'php', 'asp', 'aspx', 'jsp', 'cfm', 'cgi', 'do', 'action', 'pl'];

/** El enlace es una descarga: apunta a la carpeta descargas/ del curso o a un archivo (no a una página web) */
function esDescarga(href: string): boolean {
  const ruta = href.split(/[?#]/)[0].replace(/^[a-z]+:\/\/[^/]*/i, ''); // sin dominio, parámetros ni ancla (".org" no cuenta)
  if (ruta.includes('descargas/')) return true;
  const extension = /\.([a-z0-9]{1,6})$/i.exec(ruta.split('/').pop() ?? '')?.[1].toLowerCase();
  return !!extension && !EXTENSIONES_WEB.includes(extension);
}

/**
 * Stepper "checkable": marca cada paso (los elementos de la lista de primer nivel) como "widget-tarea", para que
 * se puedan marcar y desmarcar igual que en la lista de tareas (contenido.ts > alternarTarea). Empiezan sin marcar.
 */
function marcarPasos(tokens: any[], inicio: number): void {
  const nivel = tokens[inicio].level;
  for (let i = inicio + 1; i < tokens.length; i++) {
    if (tokens[i].type === 'container_widget_close' && tokens[i].level === nivel) return; // fin del widget
    // contenedor (nivel) → lista (nivel + 1) → paso (nivel + 2)
    if (tokens[i].type === 'list_item_open' && tokens[i].level === nivel + 2) tokens[i].attrJoin('class', 'widget-tarea');
  }
}
