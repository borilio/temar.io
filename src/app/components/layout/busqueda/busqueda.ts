import { Component, ElementRef, EventEmitter, Output, ViewChild, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { PRIMENG_IMPORTS } from '../../../shared/primeng.imports';
import { TemarioService } from '../../../services/temario.service';
import { MarkdownService } from '../../../services/markdown.service';
import { Tema } from '../../../models/temario.model';

/** Una línea de texto de un tema, ya preparada para buscar en ella */
interface Linea {
  apartado: string;   // el título (# a ######) bajo el que está; vacío si va antes del primero
  ancla: string;      // la dirección (id) de ese título en la página del tema; vacía si va antes del primero
  texto: string;      // la línea en texto limpio (lo que se enseña)
  normal: string;     // la misma línea sin tildes y en minúsculas (donde se busca), letra a letra igual de larga
}

/** Un tema en el que se puede buscar: sus datos y sus líneas */
interface TemaBuscable {
  tema: Tema;
  bloque: string;     // título del bloque, para mostrarlo en los resultados
  lineas: Linea[];
}

/** Un trozo del texto de una coincidencia: lo encontrado va marcado (se pinta resaltado) */
interface Trozo {
  texto: string;
  marca: boolean;
}

/** Una línea en la que está lo buscado */
interface Coincidencia {
  apartado: string;
  ancla: string;
  ordinal: number;    // cuántas veces aparece lo buscado en el apartado antes de esta línea (para resaltarlo al llegar)
  trozos: Trozo[];
}

/** Los resultados de un tema */
interface ResultadoTema {
  tema: Tema;
  bloque: string;
  coincidencias: Coincidencia[];
  total: number;      // veces que aparece en el tema (una línea puede tenerlo varias veces)
  abierto: boolean;   // true: se ven todas sus coincidencias ("Ver más"); false: solo las primeras
}

/** Letras mínimas para buscar */
const MINIMO_LETRAS = 2;
/** Coincidencias que se ven de cada tema antes del botón "Ver más" */
const COINCIDENCIAS_VISIBLES = 3;
/** Letras de contexto que se enseñan antes y después de lo encontrado */
const CONTEXTO_ANTES = 60;
const CONTEXTO_DESPUES = 100;

/**
 * Búsqueda global: busca un texto en todos los temas del curso.
 * Va dentro de una ventana (p-dialog) que se abre con el botón de la lupa de la cabecera, como la configuración.
 * La primera vez que se abre la ventana, descarga los .md de los temas que se pueden leer (habilitados, no en
 * construcción y visibles), los prepara (por líneas, en texto limpio y sabiendo en qué apartado está cada una) y
 * los guarda mientras la pestaña esté abierta.
 * Busca la frase tal cual (como Ctrl+F), sin distinguir tildes ni mayúsculas, también en los bloques de código.
 */
@Component({
  selector: 'app-busqueda',
  imports: [PRIMENG_IMPORTS],
  templateUrl: './busqueda.html',
  styleUrl: './busqueda.css'
})
export class Busqueda {

  /** El campo de búsqueda (para darle el foco al abrir la ventana) */
  @ViewChild('campo') private campo?: ElementRef<HTMLInputElement>;

  /** Avisa de que se ha elegido un resultado (la cabecera cierra la ventana) */
  @Output() elegido = new EventEmitter<void>();

  /** Lo que se escribe en el campo de búsqueda */
  public texto = '';

  /** Los temas ya descargados y preparados. Es "static" (de la clase, no de cada componente): así se conservan
   *  mientras la pestaña esté abierta y no se vuelven a descargar */
  private static temas: TemaBuscable[] | null = null;
  /** Temas que no se pudieron descargar (para avisar) */
  private static fallidos = 0;

  /** true mientras se descargan y preparan los temas (se muestra la barra de carga) */
  public cargando = false;

  /** Resultados de la última búsqueda (null: no se ha buscado, menos de MINIMO_LETRAS) */
  public resultados: ResultadoTema[] | null = null;
  /** Total de coincidencias en todos los temas */
  public totalCoincidencias = 0;
  /** Para usarla en la plantilla */
  public readonly visibles = COINCIDENCIAS_VISIBLES;
  /** La coincidencia elegida con ↑ ↓ (la que abre Intro); al buscar, la primera */
  public seleccionada: Coincidencia | null = null;

  constructor(private http: HttpClient, private temarioService: TemarioService,
    private markdownService: MarkdownService, private router: Router, private elementRef: ElementRef, private zone: NgZone) { }

  /** Temas listos para buscar (null si aún no se han cargado) */
  get temas(): TemaBuscable[] | null {
    return Busqueda.temas;
  }

  get fallidos(): number {
    return Busqueda.fallidos;
  }

  /**
   * Al abrir la ventana (lo llama la cabecera): el cursor al campo y, la primera vez, descarga los temas. Con
   * zone.run, porque la ventana avisa al acabar su animación y ese aviso puede llegar fuera de Angular: entonces no
   * se enteraría de que la carga ha terminado y seguiría "cargando" hasta pulsar una tecla
   */
  alAbrir(): void {
    this.enfocar();
    this.zone.run(() => this.cargarTemas());
  }

  /**
   * Pone el cursor en el campo con el texto que hubiera seleccionado (escribir lo sustituye). Tras un instante,
   * para que no se lo quite la ventana al terminar de abrirse
   */
  enfocar(): void {
    setTimeout(() => {
      this.campo?.nativeElement.focus();
      this.campo?.nativeElement.select();
    });
  }

  /**
   * Descarga los .md de los temas que se pueden leer, todos a la vez, y los prepara. Lo llama la cabecera al abrir
   * la ventana; si ya están descargados (o descargándose), no hace nada.
   */
  async cargarTemas(): Promise<void> {
    if (Busqueda.temas || this.cargando) return;
    this.cargando = true;

    // Los temas en el orden del índice, sin los ocultos (getBloquesVisibles ya los quita), sin los
    // deshabilitados y sin los que están en construcción
    const candidatos = this.temarioService.getBloquesVisibles().flatMap(bloque => bloque.temas
      .filter(tema => this.temarioService.estaHabilitado(bloque, tema)
        && !this.temarioService.estaEnConstruccion(bloque, tema))
      .map(tema => ({ tema, bloque: bloque.titulo })));

    // Se descargan todos a la vez; si alguno falla, los demás siguen (allSettled)
    const descargas = await Promise.allSettled(candidatos.map(c =>
      firstValueFrom(this.http.get(`assets/temario/${c.tema.archivoMd}`, { responseType: 'text' }))));

    const temas: TemaBuscable[] = [];
    Busqueda.fallidos = 0;
    for (const [i, descarga] of descargas.entries()) {
      // Una pausa mínima entre tema y tema: prepararlos todos seguidos congelaría la barra de carga
      await new Promise(seguir => setTimeout(seguir));
      if (descarga.status === 'fulfilled') {
        temas.push({ ...candidatos[i], lineas: this.prepararLineas(descarga.value) });
      } else {
        Busqueda.fallidos++;
        console.warn('Búsqueda: no se pudo descargar', candidatos[i].tema.archivoMd);
      }
    }

    Busqueda.temas = temas;
    this.cargando = false;
    this.buscar(); // por si se escribió algo mientras se cargaba
  }

  /**
   * Parte el .md en líneas de texto limpio, apuntando en qué apartado está cada una. Se quedan fuera las líneas
   * vacías, el [TOC], las de los widgets (:::), las rayas, las de apertura y cierre de los bloques de código y las
   * de separación de las tablas. El contenido de los bloques de código entra tal cual.
   */
  private prepararLineas(markdown: string): Linea[] {
    const lineas: Linea[] = [];
    let apartado = '';
    let ancla = '';
    let enCodigo = false;
    // Direcciones ya usadas en el tema: si un título se repite, lleva -1, -2… (como hace markdown-it-anchor)
    const usadas = new Set<string>();

    for (const original of markdown.split(/\r?\n/)) {
      const linea = original.trim();

      // Apertura y cierre de los bloques de código (``` o ~~~): lo de dentro, tal cual
      if (/^(```|~~~)/.test(linea)) {
        enCodigo = !enCodigo;
        continue;
      }
      if (enCodigo) {
        if (linea) lineas.push(this.crearLinea(apartado, ancla, linea));
        continue;
      }

      // Fuera: vacías, [TOC], widgets (:::), rayas (---) y separación de las tablas (|---|---|)
      if (!linea || /^\[toc\]$/i.test(linea) || linea.startsWith(':::') || /^(-{3,}|\*{3,}|_{3,})$/.test(linea)
        || /^\|?[\s:|-]+\|[\s:|-]*$/.test(linea)) {
        continue;
      }

      // Títulos (# a ######): abren un apartado nuevo (y también se puede buscar en ellos)
      const titulo = linea.match(/^#{1,6}\s+(.*)$/);
      if (titulo) {
        apartado = this.limpiar(titulo[1]);
        ancla = this.markdownService.anclaTitulo(titulo[1]);
        let unica = ancla;
        for (let n = 1; usadas.has(unica); n++) unica = `${ancla}-${n}`;
        usadas.add(unica);
        ancla = unica;
        if (apartado) lineas.push(this.crearLinea(apartado, ancla, apartado));
        continue;
      }

      const texto = this.limpiar(linea);
      if (texto) lineas.push(this.crearLinea(apartado, ancla, texto));
    }
    return lineas;
  }

  /** Quita de una línea la sintaxis de Markdown y el HTML, para buscar y enseñar solo el texto */
  private limpiar(linea: string): string {
    return linea
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')            // imágenes
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')         // enlaces: solo su texto
      .replace(/<[^>]+>/g, '')                         // etiquetas HTML
      .replace(/\{[.#][^}]*\}|\{\w+=[^}]*\}/g, '')     // atributos ({.glow}, {width=300}…)
      .replace(/^>\s*(\[![a-z]+\]\s*)?/i, '')          // citas y notas (> y > [!note])
      .replace(/^([-*+]|\d+\.)\s+(\[[ xX]\]\s+)?/, '') // viñetas, números y casillas de las listas
      .replace(/\*\*|__|~~|`/g, '')                    // negrita, tachado y código en línea
      .replace(/\s*\|\s*/g, ' · ')                     // celdas de las tablas
      .replace(/^ · | · $/g, '')
      .trim();
  }

  private crearLinea(apartado: string, ancla: string, texto: string): Linea {
    return { apartado, ancla, texto, normal: this.normalizar(texto) };
  }

  /**
   * Sin tildes y en minúsculas, letra a letra: el resultado mide lo mismo que el original, así una posición
   * encontrada en el texto normalizado sirve también en el original (para recortar el trocito y resaltar)
   */
  private normalizar(texto: string): string {
    let normal = '';
    for (let i = 0; i < texto.length; i++) {
      const letra = texto.charAt(i).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
      normal += letra.charAt(0) || texto.charAt(i);
    }
    return normal;
  }

  /** Busca lo escrito en todos los temas (se llama al escribir) */
  buscar(): void {
    const buscado = this.normalizar(this.texto.trim());
    this.seleccionada = null;
    if (buscado.length < MINIMO_LETRAS || !Busqueda.temas) {
      this.resultados = null;
      this.totalCoincidencias = 0;
      return;
    }

    this.resultados = [];
    this.totalCoincidencias = 0;
    for (const tema of Busqueda.temas) {
      const coincidencias: Coincidencia[] = [];
      let total = 0;
      const porApartado = new Map<string, number>(); // apariciones contadas en cada apartado (por su ancla)
      for (const linea of tema.lineas) {
        const posiciones = this.posiciones(linea.normal, buscado);
        if (posiciones.length) {
          const ordinal = porApartado.get(linea.ancla) ?? 0;
          porApartado.set(linea.ancla, ordinal + posiciones.length);
          coincidencias.push({ apartado: linea.apartado, ancla: linea.ancla, ordinal, trozos: this.recortar(linea.texto, posiciones, buscado.length) });
          total += posiciones.length;
        }
      }
      if (coincidencias.length) {
        this.resultados.push({ tema: tema.tema, bloque: tema.bloque, coincidencias, total, abierto: false });
        this.totalCoincidencias += total;
      }
    }
    this.seleccionada = this.resultados[0]?.coincidencias[0] ?? null;
  }

  /** Las coincidencias que se ven ahora (las que esconde "Ver N más", no), en orden, con su tema */
  private coincidenciasVisibles(): { resultado: ResultadoTema; coincidencia: Coincidencia }[] {
    return (this.resultados ?? []).flatMap(resultado =>
      (resultado.abierto ? resultado.coincidencias : resultado.coincidencias.slice(0, COINCIDENCIAS_VISIBLES))
        .map(coincidencia => ({ resultado, coincidencia })));
  }

  /** Teclas en el campo: ↑ ↓ eligen una coincidencia (pasando de un tema a otro) e Intro la abre */
  alPulsarTecla(evento: KeyboardEvent): void {
    const visibles = this.coincidenciasVisibles();
    if (!visibles.length) return;
    const actual = visibles.findIndex(v => v.coincidencia === this.seleccionada);

    if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
      evento.preventDefault(); // que el cursor no salte al principio o al final del texto
      const paso = evento.key === 'ArrowDown' ? 1 : -1;
      const nueva = actual === -1 ? 0 : Math.min(visibles.length - 1, Math.max(0, actual + paso));
      this.seleccionada = visibles[nueva].coincidencia;
      // Si queda fuera de la vista, la lista baja (o sube) lo justo para verla
      setTimeout(() => this.elementRef.nativeElement.querySelector('.busqueda-coincidencia.seleccionada')
        ?.scrollIntoView({ block: 'nearest' }));
    } else if (evento.key === 'Enter') {
      // La elegida o, si no hay (o la ha escondido "Ver menos"), la primera
      const elegida = visibles[actual] ?? visibles[0];
      this.ir(elegida.resultado, elegida.coincidencia);
    }
  }

  /**
   * Va a una coincidencia: cierra la ventana (aviso a la cabecera) y abre el tema en su apartado
   * (/tema/id#apartado). Si el tema ya está abierto, no se recarga: la página del tema solo baja al apartado
   * ("reload" hace que el router avise aunque la dirección sea la misma). Antes del primer título, arriba del todo.
   * Lo buscado y cuál de sus apariciones en el apartado es van en el estado de la navegación (history.state, sin
   * cambiar la dirección): la página del tema baja hasta ella y la resalta un momento.
   */
  ir(resultado: ResultadoTema, coincidencia: Coincidencia): void {
    this.elegido.emit();
    this.router.navigate(['/tema', resultado.tema.id], {
      fragment: coincidencia.ancla ? decodeURIComponent(coincidencia.ancla) : undefined,
      onSameUrlNavigation: 'reload',
      state: { busqueda: { texto: this.texto.trim(), ordinal: coincidencia.ordinal } }
    });
  }

  /** Dónde empieza cada aparición de lo buscado en la línea */
  private posiciones(normal: string, buscado: string): number[] {
    const posiciones: number[] = [];
    let i = normal.indexOf(buscado);
    while (i !== -1) {
      posiciones.push(i);
      i = normal.indexOf(buscado, i + buscado.length);
    }
    return posiciones;
  }

  /**
   * El trocito que se enseña: alrededor de la primera aparición (con "…" si se corta) y partido en trozos,
   * marcando las apariciones que caen dentro
   */
  private recortar(texto: string, posiciones: number[], largo: number): Trozo[] {
    const inicio = Math.max(0, posiciones[0] - CONTEXTO_ANTES);
    const fin = Math.min(texto.length, posiciones[0] + largo + CONTEXTO_DESPUES);

    const trozos: Trozo[] = [];
    if (inicio > 0) trozos.push({ texto: '…', marca: false });
    let cursor = inicio;
    for (const p of posiciones) {
      if (p < inicio || p + largo > fin) continue;
      if (p > cursor) trozos.push({ texto: texto.slice(cursor, p), marca: false });
      trozos.push({ texto: texto.slice(p, p + largo), marca: true });
      cursor = p + largo;
    }
    if (cursor < fin) trozos.push({ texto: texto.slice(cursor, fin), marca: false });
    if (fin < texto.length) trozos.push({ texto: '…', marca: false });
    return trozos;
  }

}
