import { Component, ElementRef, HostListener, NgZone, OnInit, Renderer2, ViewContainerRef, ViewEncapsulation } from '@angular/core';
import { CodeHeader } from '../../layout/code-header/code-header'; // Componente code-header (cabecera para los bloques de código)
import { PRIMENG_IMPORTS } from '../../../shared/primeng.imports';
import { MarkdownService } from '../../../services/markdown.service';
import { MessageService } from 'primeng/api';
import { Image } from 'primeng/image';

// Importamos DomSanitizer para evitar que Angular elimine los estilos
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { EstadoTema, TemarioService } from '../../../services/temario.service';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';

// Patrones decorativos de la cabecera y el pie (definidos en contenido.css: patron-a … patron-n)
const PATRONES = 'abcdefghijklmn';
const ESQUINAS = 4; // esquina-0 … esquina-3

// Índice fijo a la izquierda: solo en pantallas anchas (fijado u oculto es una preferencia: PreferenciasService)
const ANCHO_INDICE_FIJO = '(min-width: 1200px)';

/** Un apartado del índice lateral */
interface EntradaIndice {
  id: string;     // id del título en el contenido (tal cual, puede ir codificado)
  texto: string;  // texto del título
  nivel: number;  // 1 = principal, 2 = subapartado…
}

/** Texto sin tildes y en minúsculas, para buscar sin distinguirlas ("Fórmulas" = "formulas") */
const normalizar = (texto: string) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
/** Como normalizar, pero letra a letra: mide lo mismo que el original (una posición vale en los dos). Igual que la
 *  de la búsqueda global */
const normalizarLetras = (texto: string) => Array.from(texto, letra => normalizar(letra).charAt(0) || letra).join('');

/** Escapa el HTML de un texto (para pintarlo con innerHTML sin riesgos) */
const escaparHtml = (texto: string) =>
  texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
import { Subscription } from 'rxjs';
import { ConfigService } from '../../../services/config.service';
import { PreferenciasService } from '../../../services/preferencias.service';
import { Tema } from '../../../models/temario.model';

// Clave en sessionStorage donde se guarda el tema y la posición del scroll antes de recargar
const CLAVE_SCROLL = 'temario-scroll';

// Clave en sessionStorage que recuerda el truco de "Ver código fuente" (se olvida al cerrar la pestaña)
const CLAVE_CODIGO_FUENTE = 'temario-codigo-fuente';

// Barra de progreso [[progress]] del widget "terminal" (prepararBarra)
const BARRA_DURACION = 3;    // segundos que tarda en llegar al 100 % si no se indican ([[progress 10]])
const BARRA_PASOS = 15;      // saltos al azar hasta el 100 %
const BARRA_BLOQUES = 20;    // caracteres █/░ de la barra

@Component({
  selector: 'app-contenido',
  imports: [PRIMENG_IMPORTS, NgTemplateOutlet],
  providers: [MessageService],
  templateUrl: './contenido.html',
  styleUrls: [
    './contenido.css',     // estilos del componente
    './contenido-md.css'   // estilos sobrescritos para el markdown
    // Los estilos de los widgets (widgets.css) van en los estilos globales (angular.json > styles): son muchos
    // y como estilos del componente pasaban del presupuesto de tamaño del build
  ],
  encapsulation: ViewEncapsulation.None //Es para aplicar los estilos de forma "global", no me gusta, pero parece que no había otra forma
})
export class Contenido implements OnInit {
  public contenidoHTML: SafeHtml;
  public cargandoContenido: boolean;
  public hayError: boolean;
  public fraseCargando: string = "Cargando contenidos..."; // Se cambia por una al azar al cargar cada tema
  private routeSuscripcion!: Subscription; // Para estar al corriente de los cambios que se hacen de url
  private navegacionSuscripcion?: Subscription; // Para ir al apartado de la dirección (#apartado) sin recargar el tema
  private pintadoSuscripcion?: Subscription; // Cambios de widgets automáticos o secciones plegables (ventana de configuración)

  // Para la navegación, tener info del tema actual, siguiente y anterior
  public temaActual: Tema | undefined;
  public estadoTema: EstadoTema = 'normal'; // normal (su .md), construccion o noDisponible (pantallas fijas), noExiste
  public temaSiguiente: Tema | null = null;
  public temaAnterior: Tema | null = null;
  public bloqueCabecera: string | null = null; // Título del bloque en la cabecera (solo si aporta algo)
  // Estilo de los botones anterior/siguiente (cabecera y pie), definidos en contenido.css:
  // a = blanco relleno · b = con borde · c = enlace subrayado · d = enlace con cápsula al pasar el ratón · e = cristal · f = como el widget button
  public estiloNavegacion = 'f';
  // "Ver código fuente": el .md del tema en bruto en lugar del contenido. El botón se activa con un truco
  // (7 toques seguidos en el título del tema), solo en cursos con config.json > permitirCodigoFuente: true
  public verCodigoFuente = false;
  public haySecciones = false;    // El tema tiene secciones plegables (botón flotante "Abrir / Plegar todo")
  public seccionAbierta = false;  // Alguna sección plegable está abierta (el botón pliega todo; si no, abre todo)
  public mostrarSubir = false;    // Botón "Volver arriba" de la barra flotante (tras bajar 500 px)
  public codigoFuenteHTML: SafeHtml = '';
  private urlTema = ''; // .md del tema actual
  private codigoFuenteActivado = this.leerCodigoFuenteActivado(); // el truco se recuerda mientras la pestaña esté abierta
  private toquesTitulo = 0;
  private temporizadorToques = 0;
  public clasePatron = ''; // Patrón decorativo y esquina de la cabecera y el pie (siempre los mismos para cada tema)

  // Índice lateral (solo si el .md tiene [TOC]): se construye a partir de los enlaces del TOC de markdown-it
  public mostrarDrawer: boolean; // Para mostrar el índice lateral
  public entradasIndice: EntradaIndice[] = []; // Apartados del tema (vacío si el .md no tiene [TOC])
  public filtroIndice = ''; // Texto del buscador del índice
  public idActivo: string | null = null; // Apartado que se está leyendo ("Estás aquí")
  private titulosIndice: HTMLElement[] = []; // Los títulos del tema, en el mismo orden que entradasIndice
  private fotogramaScroll = 0;
  private quitarAnimaciones?: () => void; // Quita los escuchadores de los widgets animados (al cambiar de tema o salir)
  private focoEnBuscador = false; // Al abrir el panel, poner el cursor en el buscador (solo si se abrió con Ctrl+I)
  public seleccionIndice = 0; // Resultado elegido con ↑ ↓ en el buscador (Intro salta a él)
  public buscadorConFoco = false; // La marca del resultado elegido solo se ve mientras se usa el buscador
  public pantallaAncha = false; // La pantalla es lo bastante ancha para el índice fijo
  private consultaAncho?: MediaQueryList;
  private alCambiarAncho = (evento: MediaQueryListEvent) => this.pantallaAncha = evento.matches;

  // Al recargar la página (al guardar el .md con "npm start", o con F5) se vuelve a donde se estaba
  private scrollRestaurado = false; // solo se intenta en la primera carga tras recargar

  constructor(
    private markdownService: MarkdownService,
    private messageService: MessageService,
    private sanitizer: DomSanitizer,
    private elementRef: ElementRef,
    private renderer: Renderer2,
    private viewContainerRef: ViewContainerRef,
    // Para la navegación dinámica...
    private temarioService: TemarioService,
    private route: ActivatedRoute,
    private router: Router,
    // Para la configuración...
    public configService: ConfigService, //Tiene que ser público, para poder usarlo desde HTML
    private preferencias: PreferenciasService,
    private zona: NgZone // para mover el rótulo del jumbotron sin que Angular revise la vista en cada fotograma

  ) {
    this.contenidoHTML = "";
    this.cargandoContenido = true;
    this.hayError = false;
    this.mostrarDrawer = false;
  }

  ngOnInit(): void {
    // Vigilamos el ancho de la pantalla para mostrar u ocultar el índice fijo
    this.consultaAncho = window.matchMedia(ANCHO_INDICE_FIJO);
    this.pantallaAncha = this.consultaAncho.matches;
    this.consultaAncho.addEventListener('change', this.alCambiarAncho);


    // Nos suscribimos a los cambios de URL
    this.routeSuscripcion = this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        // Guarda el tema actual, siguiente y anterior (para la navegación y cabecera)
        this.temaActual = this.temarioService.getTemaById(id);
        this.temaAnterior = this.temarioService.getTemaAnterior(id);
        this.temaSiguiente = this.temarioService.getTemaSiguiente(id);
        this.bloqueCabecera = this.temarioService.getBloqueParaCabecera(id);
        this.clasePatron = this.calcularPatron(id);

        // Cargamos el contenido md de la id del tema que tenemos en la url
        this.cargarContenidoDelTema(id);
      }
    });

    // Si se navega al mismo tema (p. ej. desde la búsqueda global, con #apartado), no se recarga: solo se baja
    // al apartado. Un tema nuevo lo atiende cargarContenidoDelTema al terminar de pintarlo
    this.navegacionSuscripcion = this.router.events.subscribe(evento => {
      if (evento instanceof NavigationEnd) this.alNavegar();
    });

    // Al marcar o desmarcar un widget automático en la configuración, el tema abierto se vuelve a pintar
    this.pintadoSuscripcion = this.configService.cambioPintado.subscribe(() => this.repintarTema());

    // Secciones plegables: al abrir o plegar una (el evento "toggle" no sube por el DOM: se escucha en la captura)
    this.elementRef.nativeElement.addEventListener('toggle', (evento: Event) => this.alAlternarSeccion(evento), true);
  }

  /**
   * Una sección se ha abierto o plegado. Si se pliega desde su título fijo (la sección empezaba más arriba de la
   * pantalla), sube a esa sección: si no, al encogerse, la página quedaría en la sección siguiente
   */
  private alAlternarSeccion(evento: Event): void {
    const seccion = evento.target as HTMLElement;
    if (!(seccion instanceof HTMLDetailsElement) || !seccion.matches('.markdown-body details.seccion')) return;
    if (!seccion.open && seccion.getBoundingClientRect().top < 0) seccion.scrollIntoView({ block: 'start' });
    this.actualizarSecciones();
  }

  /** Mira si el tema tiene secciones plegables y si alguna está abierta (para el botón flotante) */
  private actualizarSecciones(): void {
    const secciones = this.secciones;
    this.haySecciones = secciones.length > 0;
    this.seccionAbierta = secciones.some(seccion => seccion.open);
  }

  /**
   * Botones de la barra flotante de la derecha (contenido.html) y cuándo se ve cada uno. Para añadir un botón: su
   * condición aquí y su bloque en el HTML. Si no se ve ninguno, la barra desaparece (barraVacia)
   */
  public get botonesBarra() {
    return {
      secciones: this.haySecciones && !this.cargandoContenido && !this.verCodigoFuente, // el tema tiene secciones plegables
      codigoFuente: this.botonCodigoFuenteVisible, // tras el truco de los 7 toques
      subir: this.mostrarSubir, // al bajar más de 500 px
    };
  }

  public get barraVacia(): boolean {
    return !Object.values(this.botonesBarra).some(visible => visible);
  }

  public subir(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /** Botón flotante: si hay alguna sección abierta, pliega todas; si no, abre todas */
  public alternarSecciones(): void {
    const abrir = !this.seccionAbierta;
    this.secciones.forEach(seccion => seccion.open = abrir);
  }

  /**
   * Método que retorna una frase de inicialización de contenidos al azar
   * @returns string aleatorio que se mostrará al cargar el contenido
   */
  private elegirFrase(): string {
    const frases: string[] = [
      "Cargando contenidos...",
      "Descargando conocimientos...",
      "Compilando apuntes...",
      "Afinando píxeles educativos...",
      "Despertando a los servidores...",
      "Preparando café para el procesador ☕",
      "Buscando el punto y coma perdido...",
      "Ordenando bits y bytes...",
      "Conectando cables imaginarios...",
      "Actualizando neuronas digitales...",
      "Encendiendo el modo estudiante...",
      "Instalando sabiduría...",
      "Cifrando conocimiento...",
      "Desfragmentando ideas...",
      "Puliendo ejercicios prácticos...",
      "Abriendo la caja de herramientas...",
      "Sincronizando competencias digitales...",
      "Convenciendo al WiFi de colaborar...",
      "Preparando comandos secretos...",
      "Reiniciando la creatividad...",
      "Cargando toneladas de informática...",
      "Ejecutando scripts educativos...",
      "Limpiando el polvo del teclado...",
      "Calibrando el ratón...",
      "Invocando a los dioses del CSS...",
      "Convirtiendo café en contenido...",
      "Recopilando conocimientos ancestrales...",
      "Escaneando memes educativos...",
      "Formateando la paciencia...",
      "Subiendo de nivel académico...",
      "Probando a apagar y encender...",
      "Echándole la culpa a la caché...",
      "Esperando a que termine el npm install...",
      "Contando hasta 10 en binario...",
      "Resolviendo conflictos de merge...",
      "Buscando la respuesta en Stack Overflow...",
      "Centrando un div (esto puede tardar)...",
      "Cerrando etiquetas que alguien dejó abiertas...",
      "Quitando los console.log olvidados...",
      "Leyendo la documentación (por fin)...",
      "Renombrando variables llamadas «x»...",
      "Pidiéndole permiso a sudo...",
      "Haciendo un commit «arreglos varios»...",
      "Calentando las neuronas del procesador...",
      "Esquivando los 404...",
      "Negociando con el firewall...",
      "Aguantando la respiración del servidor...",
      "Desenredando cables de red...",
      "Copiando del compañero de al lado...",
      "Funcionaba en mi máquina...",
      "Rellenando huecos con Lorem Ipsum...",
      "Sobornando al profesor con galletas 🍪",
      "Dibujando esquemas en la pizarra...",
      "Pasando lista a los píxeles..."
    ];

    const indice = Math.floor(Math.random() * frases.length);
    return frases[indice];
  }

  /**
   * Método que inicia la acción de abrir el drawer para mostrar el TOC.
   * @param desdeTeclado true si se abre con Ctrl+I: entonces se pone el cursor en el buscador.
   *   Con un clic o tocando la brújula no (en el móvil abriría el teclado y taparía el índice)
   */
  public abrirDrawer(desdeTeclado = false) {
    // Con el índice fijo a la vista, solo ponemos el cursor en su buscador
    if (this.indiceFijoVisible) {
      document.querySelector<HTMLInputElement>('.indice-fijo .indice-buscador input')?.focus();
      return;
    }
    //Si tiene TOC abrimos el drawer, si no mostramos el toast
    if (this.hayIndice) {
      this.focoEnBuscador = desdeTeclado;
      this.mostrarDrawer = true;
    } else {
      this.messageService.add({
        severity: "info",
        summary: "Sin índice",
        detail: "Este contenido no tiene índices",
        life: 4000
      });
    }
  }

  /**
   * Método que inicia la acción de ir al siguiente contenido
   */
  public irSiguiente() {
    if (this.temaSiguiente) {
      this.router.navigate(["/tema/", this.temaSiguiente.id]);
    }
  }

  /**
   * Patrón decorativo y esquina de la cabecera y el pie, a partir del id del tema.
   * El id no cambia nunca (es la URL), así que cada tema tiene siempre el mismo dibujo.
   * Un "hash" sencillo del id: del mismo número sale el patrón (14) y la esquina (4).
   */
  private calcularPatron(id: string): string {
    let hash = 0;
    for (const caracter of id) {
      hash = (hash * 31 + caracter.charCodeAt(0)) >>> 0; // >>> 0: se queda en un entero positivo
    }
    const patron = PATRONES[hash % PATRONES.length];
    const esquina = Math.floor(hash / PATRONES.length) % ESQUINAS;
    return `con-patron patron-${patron} esquina-${esquina}`;
  }

  /** Vuelve al índice (desde las pantallas de "no existe" y "no disponible") */
  public volverAlIndice() {
    this.router.navigate(["/"]);
  }

  /**
   * Método que inicia la acción de ir al anterior contenido
   */
  public irAnterior() {
    if (this.temaAnterior) {
      this.router.navigate(["/tema/", this.temaAnterior.id]);
    }
  }

  // Vuelca el contenido HTML según la id de un tema recibido
  private cargarContenidoDelTema(id: string) {
    // Vamos a cargar contenido, por lo que iniciamos la animación de carga...
    this.cargandoContenido = true;
    this.hayError = false;
    this.verCodigoFuente = false; // cada tema se abre siempre en la vista normal

    // Si el tema no existe, no está disponible o está en construcción, no se descarga su .md:
    // se muestra la pantalla fija que corresponda (ver contenido.html)
    this.estadoTema = this.temarioService.getEstadoTema(id);
    if (this.estadoTema !== 'normal') {
      this.contenidoHTML = "";
      this.vaciarIndice();
      this.hayError = this.estadoTema === 'noExiste';
      this.cargandoContenido = false;
      return;
    }
    // Frase al azar en cada tema (Angular reutiliza el componente al cambiar de tema: el constructor no vuelve a ejecutarse)
    this.fraseCargando = this.elegirFrase();

    // Obtenemos el nombre del archivo md que tenemos que cargar
    const archivoMd = this.temarioService.getTemaById(id)?.archivoMd;

    // Si no se pudo obtener un nombre de archivo.md válido, nos vamos de la función,
    // y no intentamos convertir nada a json. Esto solo pasa si ponen manualmente una url no válida
    if (!archivoMd) {
      this.hayError = true;
      this.cargandoContenido = false;
      //
      return;
    }
    const urlCompleta = `assets/temario/${archivoMd}`;
    this.urlTema = urlCompleta;
    console.log("Mostrando el archivo", urlCompleta);

    // Convertimos el md a HTML
    this.markdownService.convertirMarkdownHTML(urlCompleta)
      .then(html => {
        // Guarda el html convertido en el atributo this.contenidoHTML
        // En el html, usamos la propiedad innerHTML del elemento contenedor para rellenar el contenido.
        // Pero primero sanitizamos el html resultante de forma segura (para que no nos quite etiquetas style)
        this.contenidoHTML = this.sanitizer.bypassSecurityTrustHtml(html);
        this.hayError = false;
        this.cargandoContenido = false;

        // Aunque creas que no hace falta, setTimeout(..., 0) es el paso que garantiza que tu código de manipulación del DOM se ejecute después de que el navegador haya tenido la oportunidad de renderizarlo.
        setTimeout(() => {
          this.mejorarBloquesDeCodigo(); // Mejora los bloques de código del HTML generado original
          this.construirIndice(); // Construye el índice lateral a partir del [TOC] del tema
          this.transformarImagenesPreview();
          this.prepararWidgetsAnimados(); // Widgets con "animated": se animan al aparecer en pantalla y al pulsarlos
          // Si venimos de recargar la página, vuelve a donde se estaba; si no, y la dirección lleva #apartado
          // (p. ej. desde la búsqueda global), baja a ese apartado
          if (!this.restaurarScrollTrasRecarga(id)) this.irAlFragmento();
          this.actualizarSecciones();
        }, 0);

      })
      .catch(error => {
        // Si hay algún error, mostramos info detallada por consola, un toast y el hayError a true, para que no se muestre la barra de progreso
        console.error("Error al parsear el archivo md a html", error);
        this.hayError = true;
        this.cargandoContenido = false;
        this.messageService.add(
          {
            sticky: true,
            severity: "error",
            summary: "Error",
            detail: "No se pudo convertir el contenido a HTML. Probablemente haya un error en el archivo temario.json. \n\nMás info en consola.",
          }
        );
      }
      );
  }

  /**
   * Vuelve a pintar el tema abierto (al cambiar los widgets automáticos o las secciones plegables): sin pantalla de carga y en el mismo sitio,
   * para ver el cambio al momento detrás de la ventana de configuración
   */
  private repintarTema(): void {
    if (this.estadoTema !== 'normal' || this.hayError || this.cargandoContenido || !this.urlTema) return;
    const posicion = window.scrollY;
    const abiertas = this.seccionesAbiertas();
    this.markdownService.convertirMarkdownHTML(this.urlTema, false).then(html => {
      this.contenidoHTML = this.sanitizer.bypassSecurityTrustHtml(html);
      setTimeout(() => {
        this.mejorarBloquesDeCodigo();
        this.construirIndice();
        this.transformarImagenesPreview();
        this.prepararWidgetsAnimados();
        if (abiertas) this.abrirSecciones(abiertas); // las mismas secciones abiertas que antes
        this.actualizarSecciones();
        window.scrollTo(0, posicion);
      }, 0);
    }).catch(error => console.error("Error al volver a pintar el tema", error));
  }

  /** El botón "Ver código fuente" se ve en los temas normales, si el curso lo permite y se ha hecho el truco */
  public get botonCodigoFuenteVisible(): boolean {
    return this.configService.permiteCodigoFuente() && this.codigoFuenteActivado && this.estadoTema === 'normal' && !this.hayError;
  }

  /**
   * El truco (como las opciones de desarrollador de Android): 7 toques seguidos en el título del tema activan o
   * desactivan el botón "Ver código fuente". Desde el 4.º toque, un toast con la cuenta atrás. Solo si el curso lo
   * permite (config.json > permitirCodigoFuente). Se recuerda mientras la pestaña esté abierta (sessionStorage).
   */
  public tocarTitulo(): void {
    if (!this.configService.permiteCodigoFuente()) return;
    const TOQUES = 7;
    clearTimeout(this.temporizadorToques);
    this.temporizadorToques = window.setTimeout(() => this.toquesTitulo = 0, 1500); // si se para, vuelve a empezar
    this.toquesTitulo++;

    const faltan = TOQUES - this.toquesTitulo;
    const accion = this.codigoFuenteActivado ? 'ocultar el botón del código fuente' : 'ver el código fuente';
    this.messageService.clear();
    if (faltan > 0) {
      if (faltan <= 3) {
        this.messageService.add({ severity: 'info', summary: `Estás a ${faltan} ${faltan === 1 ? 'paso' : 'pasos'} de ${accion}`, life: 1500 });
      }
      return;
    }

    this.toquesTitulo = 0;
    this.codigoFuenteActivado = !this.codigoFuenteActivado;
    if (!this.codigoFuenteActivado) this.verCodigoFuente = false;
    try {
      if (this.codigoFuenteActivado) sessionStorage.setItem(CLAVE_CODIGO_FUENTE, '1');
      else sessionStorage.removeItem(CLAVE_CODIGO_FUENTE);
    } catch { /* si el navegador no deja guardar, dura hasta recargar */ }
    this.messageService.add(this.codigoFuenteActivado
      ? { severity: 'success', summary: '¡Ahora puedes ver el código fuente!', detail: 'Usa el botón </> de la cabecera del tema.', life: 3000 }
      : { severity: 'info', summary: 'Botón del código fuente oculto', life: 3000 });
  }

  private leerCodigoFuenteActivado(): boolean {
    try {
      return sessionStorage.getItem(CLAVE_CODIGO_FUENTE) === '1';
    } catch {
      return false;
    }
  }

  /** Cambia entre el contenido del tema y su .md en bruto (con la cabecera de los bloques de código: copiar…) */
  public async alternarCodigoFuente(): Promise<void> {
    // Se mantiene la posición: el punto que estaba justo bajo la barra sigue ahí en la otra vista (ver alinearVistas)
    if (this.verCodigoFuente) {
      const lineas = this.alturasLineasCodigo();
      this.verCodigoFuente = false;
      setTimeout(() => {
        this.alinearVistas(this.anclasContenido().map(ancla => ({ desde: lineas[ancla.linea], hasta: ancla.arriba })));
        this.actualizarApartadoActivo();
      }, 0);
      return;
    }
    try {
      const anclas = this.anclasContenido();
      this.codigoFuenteHTML = this.sanitizer.bypassSecurityTrustHtml(await this.markdownService.codigoFuenteHTML(this.urlTema));
      this.verCodigoFuente = true;
      setTimeout(() => {
        this.mejorarBloquesDeCodigo();
        const lineas = this.alturasLineasCodigo();
        this.alinearVistas(anclas.map(ancla => ({ desde: ancla.arriba, hasta: lineas[ancla.linea] })));
        this.actualizarApartadoActivo();
      }, 0);
    } catch (error) {
      console.error("No se pudo cargar el código fuente del tema", error);
    }
  }

  /**
   * Los bloques visibles del contenido (los que tienen data-linea: párrafos, títulos, listas, código…), en orden:
   * su línea del .md y a qué altura de la pantalla empiezan. Los ocultos (pestañas, desplegables cerrados…) no
   */
  private anclasContenido(): { linea: number, arriba: number }[] {
    const anclas: { linea: number, arriba: number }[] = [];
    this.elementRef.nativeElement.querySelectorAll('.markdown-body:not(.codigo-fuente) [data-linea]').forEach((bloque: HTMLElement) => {
      const caja = bloque.getBoundingClientRect();
      const linea = Number(bloque.dataset['linea']);
      if ((caja.width > 0 || caja.height > 0) && linea > (anclas.at(-1)?.linea ?? -1)) anclas.push({ linea, arriba: caja.top });
    });
    return anclas;
  }

  /** A qué altura de la pantalla está cada línea en "Ver código fuente" (índice = número de línea) */
  private alturasLineasCodigo(): number[] {
    return Array.from(this.elementRef.nativeElement.querySelectorAll('.codigo-fuente .linea') as NodeListOf<HTMLElement>)
      .map(linea => linea.getBoundingClientRect().top);
  }

  /**
   * Desplaza la página para que el punto que estaba justo bajo la barra fija (en la vista de antes) siga ahí en la
   * nueva. Recibe parejas de puntos equivalentes (desde: altura en la vista de antes; hasta: en la nueva), cada una
   * el principio de un bloque; entre dos parejas se interpola, así que cae en el mismo sitio aunque sea a mitad de
   * un párrafo largo, y no se desvía por mucho que se cambie de vista
   */
  private alinearVistas(parejas: { desde: number | undefined, hasta: number | undefined }[]): void {
    const MARGEN = 80; // la barra de navegación fija
    const validas = parejas.filter(p => p.desde !== undefined && p.hasta !== undefined) as { desde: number, hasta: number }[];
    let i = -1; // la última pareja que empieza por encima del punto
    validas.forEach((p, n) => { if (p.desde <= MARGEN) i = n; });
    if (i < 0) return; // estamos al principio: no hace falta moverse
    const actual = validas[i], siguiente = validas[i + 1];
    const destino = siguiente && siguiente.desde > actual.desde
      ? actual.hasta + (MARGEN - actual.desde) / (siguiente.desde - actual.desde) * (siguiente.hasta - actual.hasta)
      : actual.hasta + (MARGEN - actual.desde);
    window.scrollBy(0, destino - MARGEN);
  }

  /** La línea n del .md en la vista "Ver código fuente" */
  private lineaCodigo(n: string | number | undefined): HTMLElement | null {
    return n === undefined ? null : this.elementRef.nativeElement.querySelector(`.codigo-fuente .linea[data-linea="${n}"]`);
  }

  /** Justo antes de recargar la página, guardamos el tema actual y la posición del scroll */
  @HostListener('window:pagehide')
  guardarScroll(): void {
    if (!this.temaActual) return;
    try {
      sessionStorage.setItem(CLAVE_SCROLL, JSON.stringify({ id: this.temaActual.id, y: window.scrollY, abiertas: this.seccionesAbiertas() }));
    } catch { /* si el navegador no deja usar sessionStorage, no pasa nada */ }
  }

  /**
   * Si la página viene de una recarga y es el mismo tema, vuelve a la posición guardada.
   * Devuelve true si la restaura (entonces no se va al #apartado de la dirección: manda donde se estaba)
   */
  private restaurarScrollTrasRecarga(id: string): boolean {
    if (this.scrollRestaurado) return false;
    this.scrollRestaurado = true;

    let guardado: { id: string; y: number; abiertas?: number[] | null } | null = null;
    try {
      guardado = JSON.parse(sessionStorage.getItem(CLAVE_SCROLL) ?? 'null');
      sessionStorage.removeItem(CLAVE_SCROLL);
    } catch { return false; }

    const navegacion = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (!guardado || guardado.id !== id || navegacion?.type !== 'reload') return false;

    const y = guardado.y;
    if (guardado.abiertas) this.abrirSecciones(guardado.abiertas); // las secciones plegables que estaban abiertas
    this.esperarImagenes().then(() => window.scrollTo({ top: y, behavior: 'instant' }));
    return true;
  }

  /**
   * Espera a que carguen las imágenes del tema (si no, la página aún es más corta y el scroll cae en otro sitio),
   * como mucho 3 segundos, y a que se pinte el siguiente fotograma (las cabeceras de los bloques de código se
   * pintan después)
   */
  private esperarImagenes(): Promise<void> {
    const imagenes: HTMLImageElement[] = Array.from(this.elementRef.nativeElement.querySelectorAll('.markdown-body img'));
    const cargadas = imagenes.map(img => img.complete ? Promise.resolve() : new Promise(fin => {
      img.addEventListener('load', fin, { once: true });
      img.addEventListener('error', fin, { once: true });
    }));
    const limite = new Promise(fin => setTimeout(fin, 3000));
    return Promise.race([Promise.all(cargadas), limite])
      .then(() => new Promise<void>(fin => requestAnimationFrame(() => fin())));
  }

  /**
   * Si la dirección lleva #apartado, baja a ese apartado cuando el tema esté listo (abriendo su sección); si se
   * viene de la búsqueda global, a lo buscado, resaltado
   */
  private irAlFragmento(): void {
    const fragmento = this.router.parseUrl(this.router.url).fragment;
    const buscado = this.buscadoAlLlegar();
    if (fragmento || buscado) this.esperarImagenes().then(() => this.irAlDestino(fragmento, buscado));
  }

  /** Lo que manda la búsqueda global al navegar (lo buscado y cuál de sus apariciones en el apartado), si viene de ella */
  private buscadoAlLlegar(): { texto: string; ordinal: number } | null {
    const buscado = history.state?.busqueda;
    return typeof buscado?.texto === 'string' && typeof buscado?.ordinal === 'number' ? buscado : null;
  }

  /**
   * Va a lo buscado (resaltado) o, si no se encuentra o no se viene de la búsqueda, al apartado; sin apartado,
   * arriba del todo. En la vista de código no se resalta: va a la línea del título
   */
  private irAlDestino(fragmento: string | null, buscado: { texto: string; ordinal: number } | null): void {
    if (buscado && !this.verCodigoFuente && this.resaltarBuscado(fragmento, buscado.texto, buscado.ordinal)) return;
    if (fragmento) this.irAApartado(fragmento);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /**
   * Busca en el apartado (desde su título hasta el siguiente; sin apartado, lo que hay antes del primer título)
   * la aparición número "ordinal" de lo buscado (sin tildes ni mayúsculas; si no está, la primera), la marca con
   * fosforito (mark.busqueda-llegada, se apaga solo; ver contenido-md.css) y baja hasta ella, dejándola en el
   * centro de la pantalla. Abre los desplegables y secciones plegadas que la tapen.
   * Devuelve false si no la encuentra o no se puede ver (p. ej. en una pestaña oculta): entonces se va al apartado
   */
  private resaltarBuscado(fragmento: string | null, texto: string, ordinal: number): boolean {
    const cuerpo: HTMLElement | null = this.elementRef.nativeElement.querySelector('.markdown-body');
    const buscado = normalizarLetras(texto.trim());
    if (!cuerpo || !buscado) return false;

    let inicio: HTMLElement | null = null;
    if (fragmento) {
      let codificado = fragmento;
      try { codificado = encodeURIComponent(decodeURIComponent(fragmento)); } catch { /* se busca tal cual */ }
      inicio = document.getElementById(fragmento) ?? document.getElementById(codificado);
      if (!inicio) return false;
    }

    // Los trozos de texto del apartado, en orden (sin el índice oculto, la cabecera de los bloques de código ni
    // la copia invisible de las fórmulas)
    const nodos: Text[] = [];
    const recorrido = document.createTreeWalker(cuerpo, NodeFilter.SHOW_TEXT);
    let dentro = !inicio;
    for (let nodo = recorrido.nextNode() as Text | null; nodo; nodo = recorrido.nextNode() as Text | null) {
      const padre = nodo.parentElement;
      if (!padre || padre.closest('.table-of-contents, .code-block-header, .katex-mathml')) continue;
      const titulo = padre.closest('h1, h2, h3, h4, h5, h6');
      if (!dentro) {
        if (titulo !== inicio) continue;
        dentro = true;
      } else if (titulo && titulo !== inicio) {
        break; // el siguiente título: se acaba el apartado
      }
      nodos.push(nodo);
    }

    // Todo el texto seguido (lo buscado puede caer entre dos trozos, p. ej. con negrita en medio)
    const comienzos: number[] = [];
    let seguido = '';
    for (const nodo of nodos) {
      comienzos.push(seguido.length);
      seguido += nodo.data;
    }
    const normal = normalizarLetras(seguido);
    let posicion = -1;
    for (let n = 0, desde = 0; n <= ordinal; n++) {
      posicion = normal.indexOf(buscado, desde);
      if (posicion === -1) break;
      desde = posicion + buscado.length;
    }
    if (posicion === -1) posicion = normal.indexOf(buscado); // si el recuento no cuadra, la primera
    if (posicion === -1) return false;
    const fin = posicion + buscado.length;

    // Se envuelve en <mark> cada trozo de texto que toca
    const marcas: HTMLElement[] = [];
    nodos.forEach((nodo, i) => {
      const desde = Math.max(posicion, comienzos[i]) - comienzos[i];
      const hasta = Math.min(fin, comienzos[i] + nodo.length) - comienzos[i];
      if (desde >= hasta) return;
      let pieza = nodo;
      if (hasta < pieza.length) pieza.splitText(hasta);
      if (desde > 0) pieza = pieza.splitText(desde);
      const marca = document.createElement('mark');
      marca.className = 'busqueda-llegada';
      pieza.parentNode!.insertBefore(marca, pieza);
      marca.appendChild(pieza);
      marcas.push(marca);
    });

    // Se abren las secciones y desplegables plegados que la contienen
    let abiertas = 0;
    for (let plegado = marcas[0].closest('details'); plegado; plegado = plegado.parentElement?.closest('details') ?? null) {
      if (!plegado.open) { plegado.open = true; abiertas++; }
    }
    if (!marcas[0].checkVisibility()) { // p. ej. en una pestaña que no está a la vista
      this.quitarMarcas(marcas);
      return false;
    }

    // Se baja hasta ella (si se ha abierto algo, al terminar la animación) y se quita la marca al apagarse
    const bajar = () => marcas[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (abiertas) setTimeout(bajar, 350);
    else bajar();
    setTimeout(() => this.quitarMarcas(marcas), 4000);
    return true;
  }

  /** Quita las marcas del fosforito dejando el texto como estaba */
  private quitarMarcas(marcas: HTMLElement[]): void {
    for (const marca of marcas) {
      const padre = marca.parentNode;
      if (!padre) continue; // el tema se ha vuelto a pintar: ya no está
      while (marca.firstChild) padre.insertBefore(marca.firstChild, marca);
      padre.removeChild(marca);
      padre.normalize(); // vuelve a juntar los trozos de texto
    }
  }

  /**
   * Al terminar una navegación con el tema ya pintado (mismo tema: el router no lo recarga), baja a lo buscado
   * (desde la búsqueda global), al #apartado de la dirección o, si no lleva, sube arriba del todo. Mientras carga un tema nuevo no hace nada: lo hace
   * cargarContenidoDelTema al terminar de pintarlo
   */
  private alNavegar(): void {
    if (this.cargandoContenido || this.estadoTema !== 'normal' || this.hayError) return;
    const fragmento = this.router.parseUrl(this.router.url).fragment;
    setTimeout(() => this.irAlDestino(fragmento, this.buscadoAlLlegar()));
  }

  /** Secciones plegables del tema (si las hay) */
  private get secciones(): HTMLDetailsElement[] {
    return Array.from(this.elementRef.nativeElement.querySelectorAll('.markdown-body details.seccion'));
  }

  /** Posiciones de las secciones plegables abiertas (null si el tema no tiene) */
  private seccionesAbiertas(): number[] | null {
    const secciones = this.secciones;
    return secciones.length ? secciones.flatMap((seccion, n) => seccion.open ? [n] : []) : null;
  }

  /** Deja abiertas solo esas secciones, al momento (sin la animación: si no, el scroll caería en otro sitio) */
  private abrirSecciones(abiertas: number[]): void {
    const secciones = this.secciones;
    if (!secciones.length) return;
    const cuerpo = secciones[0].closest('.markdown-body')!;
    cuerpo.classList.add('sin-animacion');
    secciones.forEach((seccion, n) => seccion.open = abiertas.includes(n));
    setTimeout(() => cuerpo.classList.remove('sin-animacion'), 100);
  }

  /**
   * Función que crea un div que envuelve a los bloques de código y le añade el componente code-header 
   * (una cabecera con una etiqueta con el nombre del lenguaje y un botón para copiar al portapapeles.
   */
  private mejorarBloquesDeCodigo(): void {
    const preElements: NodeListOf<HTMLElement> = this.elementRef.nativeElement.querySelectorAll('.markdown-body pre');

    preElements.forEach(pre => {
      const code = pre.querySelector('code');
      if (!code || pre.parentElement?.classList.contains('code-block-wrapper')) {
        return;
      }

      const componentRef = this.viewContainerRef.createComponent(CodeHeader);
      const languageClass = Array.from(code.classList).find(c => c.startsWith('language-'));
      componentRef.instance.lenguaje = languageClass ? languageClass.replace('language-', '') : ''; // sin lenguaje: "Código"
      componentRef.instance.archivo = code.dataset['archivo'] ?? ''; // ```ts app.component.ts
      componentRef.instance.icono = pre.closest<HTMLElement>('[data-widget="code"]')?.dataset['icono'] ?? ''; // ::: code pi-server
      componentRef.instance.codeToCopy = code.innerText;
      // Fondo y color base del tema de resaltado (el plugin no siempre pone la clase si el bloque lleva atributos)
      code.classList.add('hljs');
      // ::: code numbered y ::: code 2 5-7 (líneas resaltadas): cada línea en su span.linea (sin la línea vacía
      // del final), que widgets.css numera o resalta
      const widgetCodigo = pre.closest<HTMLElement>('[data-widget="code"]');
      const resaltar = widgetCodigo?.dataset['resaltar'];
      if ((widgetCodigo?.classList.contains('widget-numbered') || resaltar) && !code.querySelector('.linea')) {
        const html = code.innerHTML.replace(/\n$/, '');
        code.innerHTML = this.markdownService.partirEnLineas(html);
        // Cifras del número más alto: los números ocupan solo lo que necesitan
        code.style.setProperty('--digitos', String(html.split('\n').length).length.toString());
        // Las líneas que se resaltan ("2" o "5-7"; data-linea empieza en 0)
        for (const parte of resaltar?.split(' ') ?? []) {
          const [desde, hasta = desde] = parte.split('-').map(Number);
          code.querySelectorAll<HTMLElement>('.linea').forEach(linea => {
            const numero = Number(linea.dataset['linea']) + 1;
            if (numero >= desde && numero <= hasta) linea.classList.add('linea-resaltada');
          });
        }
      }

      const wrapper = this.renderer.createElement('div');
      this.renderer.addClass(wrapper, 'code-block-wrapper');

      const headerHost = this.renderer.createElement('div');
      this.renderer.addClass(headerHost, 'code-block-header'); // Añadimos la clase aquí
      this.renderer.appendChild(headerHost, componentRef.location.nativeElement);

      this.renderer.insertBefore(pre.parentNode, wrapper, pre);
      this.renderer.appendChild(wrapper, headerHost);
      this.renderer.appendChild(wrapper, pre);
    });
  }


  // ─── Índice lateral ────────────────────────────────────────────────────────

  /**
   * Construye el índice lateral a partir del TOC que markdown-it pone en el tema (solo si el .md tiene [TOC]).
   * Cada enlace del TOC es una entrada: su texto, el id del título al que apunta y su nivel (por anidación).
   * El TOC original sigue en el contenido, pero oculto (ver contenido-md.css).
   */
  private construirIndice(): void {
    this.vaciarIndice();
    const toc: HTMLElement | null = this.elementRef.nativeElement.querySelector('.markdown-body .table-of-contents');
    if (!toc) return; // El .md no tiene [TOC]: al pulsar la brújula saldrá el aviso "Sin índice"

    toc.querySelectorAll('a').forEach(enlace => {
      const href = enlace.getAttribute('href') ?? '';
      const id = href.substring(href.lastIndexOf('#') + 1); // Puede estar codificado (%C3%A9…): así está también en el título
      const titulo = id ? document.getElementById(id) : null;
      if (!titulo) return;

      // Nivel = cuántas listas (<ul>) hay entre el enlace y el TOC (1 = principal)
      let nivel = 0;
      for (let el: HTMLElement | null = enlace; el && el !== toc; el = el.parentElement) {
        if (el.tagName === 'UL') nivel++;
      }
      this.entradasIndice.push({ id, texto: enlace.textContent?.trim() ?? '', nivel: Math.max(nivel, 1) });
      this.titulosIndice.push(titulo);
    });
    this.actualizarApartadoActivo();
  }

  /** Deja el índice vacío (al cambiar de tema o si el tema no tiene contenido) */
  private vaciarIndice(): void {
    this.entradasIndice = [];
    this.titulosIndice = [];
    this.idActivo = null;
    this.filtroIndice = '';
    this.seleccionIndice = 0;
  }

  /** Entradas que coinciden con el buscador (sin distinguir tildes ni mayúsculas) */
  public get entradasFiltradas(): EntradaIndice[] {
    const filtro = normalizar(this.filtroIndice.trim());
    if (!filtro) return this.entradasIndice;
    return this.entradasIndice.filter(entrada => normalizar(entrada.texto).includes(filtro));
  }

  /** Texto de una entrada con la parte buscada resaltada (<mark>), ya escapado para usarlo en innerHTML */
  public resaltar(texto: string): string {
    const filtro = normalizar(this.filtroIndice.trim());
    const posicion = filtro ? normalizar(texto).indexOf(filtro) : -1;
    if (posicion === -1) return escaparHtml(texto);
    return escaparHtml(texto.slice(0, posicion))
      + '<mark>' + escaparHtml(texto.slice(posicion, posicion + filtro.length)) + '</mark>'
      + escaparHtml(texto.slice(posicion + filtro.length));
  }

  /**
   * Al abrir el panel del índice: buscador vacío, la lista situada en el apartado que se está leyendo
   * y el cursor en el buscador solo si se abrió con Ctrl+I
   */
  public alAbrirIndice(): void {
    this.filtroIndice = '';
    this.seleccionIndice = 0;
    setTimeout(() => {
      if (this.focoEnBuscador) {
        document.querySelector<HTMLInputElement>('.drawer-indice .indice-buscador input')?.focus();
      }
      document.querySelector('.drawer-indice .indice-enlace.activo')?.scrollIntoView({ block: 'center' });
    });
  }

  /** El índice fijo a la izquierda se ve: está activado, la pantalla es ancha y el tema tiene [TOC] */
  public get indiceFijoVisible(): boolean {
    return this.preferencias.indiceFijado && this.pantallaAncha && this.hayIndice;
  }

  /** El tema tiene índice ([TOC]) */
  private get hayIndice(): boolean {
    return this.entradasIndice.length > 0;
  }

  /** Los títulos del índice en la vista actual: en "Ver código fuente", sus líneas del .md */
  private get titulosVisibles(): (HTMLElement | null)[] {
    return this.verCodigoFuente ? this.titulosIndice.map(titulo => this.lineaCodigo(titulo.dataset['linea'])) : this.titulosIndice;
  }

  /** Fija el índice a la izquierda (true) o lo oculta (false). Es una preferencia (ver PreferenciasService) */
  public fijarIndice(fijar: boolean): void {
    this.preferencias.indiceFijado = fijar;
    if (fijar) this.mostrarDrawer = false;
  }

  /** En el índice fijo, mueve su lista (no la página) para que el apartado activo quede a la vista */
  private situarIndiceFijo(): void {
    const lista = document.querySelector<HTMLElement>('.indice-fijo .indice-lista');
    const activo = lista?.querySelector<HTMLElement>('.indice-enlace.activo');
    if (lista && activo) this.mostrarEnLista(lista, activo);
  }

  /** Salta al apartado elegido y cierra el índice */
  public irAEntrada(evento: Event, entrada: EntradaIndice): void {
    evento.preventDefault(); // El enlace tiene href solo para que se vea la URL al pasar el ratón
    this.irAApartado(entrada.id);
    this.mostrarDrawer = false;
  }

  /**
   * Baja al apartado (título) con ese id. La usan el índice y los enlaces internos del tema ([texto](#id)).
   * En "Ver código fuente", a la línea del .md donde está ese título
   */
  private irAApartado(id: string): void {
    // Los ids de los títulos van codificados (ñ, tildes… como %C3%B1): vale escribir el enlace con o sin codificar
    let codificado = id;
    try { codificado = encodeURIComponent(decodeURIComponent(id)); } catch { /* un % suelto: se busca tal cual */ }
    const titulo = document.getElementById(id) ?? document.getElementById(codificado);
    const destino = this.verCodigoFuente ? this.lineaCodigo(titulo?.dataset['linea']) : titulo;

    // Secciones plegables: si el apartado está en una sección plegada, se abre y se baja al terminar la animación
    // (si no, el destino se movería mientras se despliega)
    let abiertas = 0;
    for (let seccion = titulo?.closest('details'); seccion; seccion = seccion.parentElement?.closest('details')) {
      if (!seccion.open) { seccion.open = true; abiertas++; }
    }
    if (abiertas && !this.verCodigoFuente) {
      setTimeout(() => destino?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350);
      return;
    }
    destino?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Intro en el buscador: salta al resultado elegido con ↑ ↓ (si no se ha movido, al primero) */
  public irAlSeleccionado(evento: Event): void {
    const entrada = this.entradasFiltradas[this.seleccionIndice] ?? this.entradasFiltradas[0];
    if (entrada) this.irAEntrada(evento, entrada);
  }

  /** ↑ ↓ en el buscador: mueve la selección por los resultados (da la vuelta al llegar al final) */
  public moverSeleccion(evento: Event, paso: number): void {
    evento.preventDefault(); // que el cursor no se mueva dentro del texto
    const total = this.entradasFiltradas.length;
    if (total === 0) return;
    this.seleccionIndice = (this.seleccionIndice + paso + total) % total;
    setTimeout(() => {
      document.querySelectorAll<HTMLElement>('.indice-lista').forEach(lista => {
        const elegido = lista.querySelector<HTMLElement>('.indice-enlace.seleccionado');
        if (elegido) this.mostrarEnLista(lista, elegido);
      });
    });
  }

  /** Desplaza una lista del índice (no la página) para que se vea ese apartado */
  private mostrarEnLista(lista: HTMLElement, elemento: HTMLElement): void {
    const arriba = elemento.offsetTop - lista.offsetTop, abajo = arriba + elemento.offsetHeight;
    if (arriba < lista.scrollTop || abajo > lista.scrollTop + lista.clientHeight) {
      lista.scrollTop = arriba - lista.clientHeight / 2;
    }
  }

  /** URL de un apartado (para el href de los enlaces del índice) */
  public urlApartado(id: string): string {
    return window.location.pathname + '#' + id;
  }

  /** "Estás aquí": al hacer scroll, marca el último título que ya ha pasado por la parte de arriba */
  @HostListener('window:scroll')
  alHacerScroll(): void {
    this.mostrarSubir = window.scrollY > 500; // Barra flotante: "Volver arriba" al bajar más de 500 px (como el general)
    if (this.titulosIndice.length === 0) return;
    cancelAnimationFrame(this.fotogramaScroll);
    this.fotogramaScroll = requestAnimationFrame(() => this.actualizarApartadoActivo());
  }

  private actualizarApartadoActivo(): void {
    const margen = 120; // la barra de navegación fija tapa la parte de arriba
    let activo: string | null = this.entradasIndice[0]?.id ?? null;
    this.titulosVisibles.forEach((titulo, i) => {
      // checkVisibility: los títulos de una sección plegada no cuentan (están ocultos)
      if (titulo && titulo.checkVisibility() && titulo.getBoundingClientRect().top <= margen) activo = this.entradasIndice[i].id;
    });
    if (activo !== this.idActivo) {
      this.idActivo = activo;
      if (this.indiceFijoVisible) setTimeout(() => this.situarIndiceFijo()); // tras pintar la nueva marca
    }
  }

  /**
   * Busca imágenes marcadas y las reemplaza por p-image con preview
   */
  private transformarImagenesPreview(): void {
    // Buscamos todas las imágenes que tengan la clase img-preview
    const imagesToTransform: NodeListOf<HTMLImageElement> =
      this.elementRef.nativeElement.querySelectorAll('img.img-preview');

    // Sustituimos todos los img.img-preview por p-image.
    imagesToTransform.forEach(imgElement => {
      // Crea una instancia del componente p-image
      const componentRef = this.viewContainerRef.createComponent(Image);

      // Pasa las propiedades del <img> original al nuevo componente
      componentRef.instance.src = imgElement.src;
      componentRef.instance.alt = imgElement.alt;
      componentRef.instance.preview = true;

      // Reemplaza el <img> del DOM por el nuevo componente <p-image>
      imgElement.parentNode?.replaceChild(componentRef.location.nativeElement, imgElement);
    });
  }

  /**
   * Método que captura los eventos de teclado al pulsar teclas. Si coincide las teclas pulsadas con nuestra combinación, lanzamos la función que queramos
   * @param evento Evento de teclado que recibe la función
   */
  /** El foco está en un campo de texto (input, textarea, select o contenido editable) */
  /** El foco está en un carrusel de imágenes (grid carousel): ahí las flechas pasan de imagen, no de tema */
  private enCarrusel(evento: KeyboardEvent): boolean {
    return !!(evento.target as HTMLElement | null)?.closest?.('[data-widget="grid"].widget-carousel');
  }

  private escribiendoEnCampo(evento: KeyboardEvent): boolean {
    const elemento = evento.target as HTMLElement | null;
    return !!elemento && (['INPUT', 'TEXTAREA', 'SELECT'].includes(elemento.tagName) || elemento.isContentEditable);
  }

  /** Hay abierto el índice lateral, un diálogo (p. ej. la configuración o una imagen ampliada) o un desplegable */
  private hayVentanaAbierta(): boolean {
    return this.mostrarDrawer || !!document.querySelector('[role="dialog"], .p-select-overlay, .p-overlay');
  }

  @HostListener("window:keydown", ["$event"])
  capturarEventoTeclado(evento: KeyboardEvent) {
    // Control + i
    if (evento.ctrlKey && evento.key.toLocaleLowerCase() === 'i') {
      evento.preventDefault();
      this.abrirDrawer(true); // desde el teclado: con el cursor en el buscador
    }

    // Flechas ← y → (sin teclas modificadoras): tema anterior y siguiente.
    // No actúan si se está escribiendo en un campo (p. ej. un buscador) ni con Alt (atrás/adelante del navegador)
    if (!evento.ctrlKey && !evento.altKey && !evento.metaKey && !evento.shiftKey
        && !this.escribiendoEnCampo(evento) && !this.hayVentanaAbierta() && !this.enCarrusel(evento)) {
      if (evento.key === 'ArrowLeft' && this.temaAnterior) {
        evento.preventDefault();
        this.irAnterior();
      } else if (evento.key === 'ArrowRight' && this.temaSiguiente) {
        evento.preventDefault();
        this.irSiguiente();
      }
    }

    // Puedes crear más eventos de teclado

  }


  /** Clics en los widgets que responden al pulsar (su HTML lo genera widgets-markdown.ts) */
  @HostListener('click', ['$event'])
  alPulsarWidget(evento: MouseEvent): void {
    const objetivo = evento.target as HTMLElement;

    // Enlace interno del tema ([texto](#apartado)): baja al apartado. Si no, el navegador iría a la portada
    const interno = objetivo.closest<HTMLAnchorElement>('.markdown-body a[href^="#"]');
    if (interno) {
      evento.preventDefault();
      this.irAApartado(interno.getAttribute('href')!.slice(1));
      return;
    }
    if (objetivo.closest('a')) return; // los demás enlaces, a lo suyo
    this.cambiarPestana(objetivo);
    this.alternarTarea(objetivo);
    this.alternarMonitor(objetivo);
  }

  /**
   * Widget "terminal": al pulsar su LED, el monitor se apaga (animación de tele de tubo, LED gris) o se vuelve a
   * encender. Las animaciones van en widgets.css (clases widget-apagado y widget-encendiendo).
   */
  private alternarMonitor(objetivo: HTMLElement): void {
    const led = objetivo.closest('.markdown-body [data-widget="terminal"] > .widget-terminal-led');
    if (!led) return;
    const monitor = led.parentElement!;
    monitor.classList.remove('widget-off'); // "off" (empezar apagado sin animación) solo vale al principio
    const apagar = !monitor.classList.contains('widget-apagado');
    monitor.classList.toggle('widget-apagado', apagar);
    monitor.classList.toggle('widget-encendiendo', !apagar);
  }

  /**
   * Widget "tabs": al pulsar una pestaña, se muestra su panel y se ocultan los demás (solo los de ese widget,
   * no los de otras pestañas que haya dentro).
   */
  private cambiarPestana(objetivo: HTMLElement): void {
    const pestana = objetivo.closest<HTMLElement>('.markdown-body [data-widget="tabs"] > .widget-pestanas > .widget-pestana');
    if (!pestana) return;
    const widget = pestana.closest('[data-widget="tabs"]')!;
    const pestanas = Array.from(widget.querySelectorAll(':scope > .widget-pestanas > .widget-pestana'));
    const paneles = Array.from(widget.querySelectorAll<HTMLElement>(':scope > .widget-pestana-panel'));
    const elegida = pestanas.indexOf(pestana);
    pestanas.forEach((p, i) => p.setAttribute('aria-selected', String(i === elegida)));
    paneles.forEach((panel, i) => panel.hidden = i !== elegida);
  }

  /**
   * Widget "checklist": al pulsar una tarea (casilla o texto) se marca o se desmarca. No se guarda nada: al
   * recargar o cambiar de tema vuelven a como están en el .md. Pulsar un enlace de la tarea no la marca.
   * Sus botones "Marcar todo" / "Desmarcar todo" / "Restablecer" (los añade widgets-markdown.ts) cambian todas a la vez.
   */
  private alternarTarea(objetivo: HTMLElement): void {

    // Widgets con tareas: la lista de tareas y el stepper con "checkable" (cada paso es una tarea)
    const widgets = '.markdown-body :is([data-widget="checklist"], [data-widget="stepper"].widget-checkable)';

    // Botones "Marcar todo" / "Desmarcar todo" / "Restablecer" (como en el .md): todas las tareas de ese widget
    const boton = objetivo.closest<HTMLElement>(`${widgets} [data-accion]`);
    if (boton) {
      const accion = boton.dataset['accion'];
      boton.closest('[data-widget]')?.querySelectorAll('li.widget-tarea').forEach(tarea => {
        const marcar = accion === 'restablecer' ? tarea.hasAttribute('data-hecha') : accion === 'marcar-todo';
        tarea.classList.toggle('widget-tarea-hecha', marcar);
      });
      return;
    }

    // Pulsar en código o en una imagen no marca (para poder copiar el código o ampliar la imagen)
    if (objetivo.closest('pre, img, p-image')) return;
    const tarea = objetivo.closest(`${widgets} li.widget-tarea`);
    tarea?.classList.toggle('widget-tarea-hecha');
  }


  /**
   * Widgets con el modificador "animated": se animan una vez al aparecer en pantalla y otra cada vez que se pulsan;
   * al terminar, vuelven a su aspecto normal. Es la forma de animar cualquier widget: en widgets.css, la animación
   * va en la clase "widget-animando", que se pone y se quita aquí.
   * - Numera sus pasos (--paso: los <li> de su lista) para escalonar la animación.
   * - Dura: pasos × --widget-intervalo (variable CSS de cada widget).
   * Con "reducir movimiento" no se animan.
   */
  private prepararWidgetsAnimados(): void {
    this.quitarAnimaciones?.();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animados: NodeListOf<HTMLElement> = this.elementRef.nativeElement.querySelectorAll('.markdown-body [data-widget].widget-animated');

    const limpiezas: (() => void)[] = [];
    // Las [[progress]] de los terminales sin "animated" (las de los animados las lleva la máquina de escribir)
    const terminales: NodeListOf<HTMLElement> = this.elementRef.nativeElement.querySelectorAll(
      '.markdown-body [data-widget="terminal"]:not(.widget-animated)');
    terminales.forEach(widget => {
      const quitar = this.prepararBarrasTerminal(widget);
      if (quitar) limpiezas.push(quitar);
    });
    animados.forEach(widget => {
      // El jumbotron es la excepción: su rótulo se mueve siempre (y se puede arrastrar)
      if (widget.dataset['widget'] === 'jumbotron') {
        const quitar = this.prepararRotulo(widget);
        if (quitar) limpiezas.push(quitar);
        return;
      }
      // El terminal también: se escribe solo al aparecer en pantalla (y otra vez al pulsarlo)
      if (widget.dataset['widget'] === 'terminal') {
        const quitar = this.prepararMaquinaDeEscribir(widget);
        if (quitar) limpiezas.push(quitar);
        return;
      }

      const pasos = widget.querySelectorAll<HTMLElement>(':scope > ol > li');
      pasos.forEach((paso, i) => paso.style.setProperty('--paso', String(i)));

      let temporizador = 0;
      const parar = () => {
        clearTimeout(temporizador);
        widget.classList.remove('widget-animando');
      };
      const animar = () => {
        observador.disconnect();
        parar();
        void widget.offsetWidth; // que el navegador note que se ha quitado la clase: así empieza desde el principio
        widget.classList.add('widget-animando');
        const intervalo = parseFloat(getComputedStyle(widget).getPropertyValue('--widget-intervalo')) || 1;
        temporizador = window.setTimeout(parar, (pasos.length + 1) * intervalo * 1000);
      };
      // Al aparecer en pantalla (cuando el principio del widget ya ha subido un poco)
      const observador = new IntersectionObserver(entradas => {
        if (entradas.some(entrada => entrada.isIntersecting)) animar();
      }, { rootMargin: '0px 0px -35% 0px' });
      // Y al pulsarlo. No cuentan los clics que ya hacen otra cosa (enlaces, botones, copiar código, ampliar una
      // imagen o, con "checkable", marcar un paso)
      const pulsar = (evento: MouseEvent) => {
        if (!(evento.target as HTMLElement).closest('a, button, pre, img, p-image, li.widget-tarea')) animar();
      };
      observador.observe(widget);
      widget.addEventListener('click', pulsar);
      limpiezas.push(() => {
        parar();
        observador.disconnect();
        widget.removeEventListener('click', pulsar);
      });
    });
    this.quitarAnimaciones = () => limpiezas.forEach(limpiar => limpiar());
  }

  /**
   * Jumbotron "animated": el titular pasa a ser un rótulo que se desplaza siempre (hacia la izquierda; con "reverse",
   * hacia la derecha), repetido para que
   * no queden huecos. Se puede arrastrar con el ratón o el dedo; al soltarlo sigue con su impulso y vuelve poco a
   * poco a su velocidad normal. Se mueve fuera de Angular (requestAnimationFrame). Devuelve la función que lo para.
   */
  private prepararRotulo(widget: HTMLElement): (() => void) | undefined {
    const titular = widget.firstElementChild as HTMLElement | null;
    if (!titular) return;
    // px por segundo: de derecha a izquierda (como un rótulo luminoso); con "reverse", de izquierda a derecha
    const VELOCIDAD = widget.classList.contains('widget-reverse') ? 60 : -60;
    const RECUPERACION = 1.5; // lo rápido que vuelve a su velocidad tras soltarlo (más = antes)

    // Una "unidad" es el texto + el separador; se repite las veces necesarias para cubrir cualquier ancho
    const unidad = `<span class="widget-rotulo-unidad">${titular.innerHTML}<span class="widget-rotulo-separador">•</span></span>`;
    titular.innerHTML = `<span class="widget-rotulo-pista">${unidad}</span>`;
    titular.classList.add('widget-rotulo');
    const pista = titular.firstElementChild as HTMLElement;
    const primera = pista.firstElementChild as HTMLElement;
    pista.innerHTML = unidad.repeat(Math.ceil(screen.width / Math.max(primera.offsetWidth, 1)) + 2);

    let posicion = 0, velocidad = VELOCIDAD, anterior = performance.now(), fotograma = 0;
    let arrastrando = false, ultimoX = 0, ultimoT = 0;

    const mover = (ahora: number) => {
      const dt = Math.min((ahora - anterior) / 1000, 0.1);
      anterior = ahora;
      if (!arrastrando) {
        velocidad += (VELOCIDAD - velocidad) * Math.min(1, dt * RECUPERACION); // inercia: vuelve a su velocidad
        posicion += velocidad * dt;
      }
      const ancho = (pista.firstElementChild as HTMLElement).offsetWidth || 1;
      posicion = ((posicion % ancho) + ancho) % ancho; // siempre entre 0 y una unidad: sin saltos
      pista.style.transform = `translateX(${posicion - ancho}px)`;
      fotograma = requestAnimationFrame(mover);
    };

    const coger = (e: PointerEvent) => {
      arrastrando = true;
      ultimoX = e.clientX;
      ultimoT = e.timeStamp;
      titular.setPointerCapture(e.pointerId);
      titular.classList.add('widget-arrastrando');
    };
    const arrastrar = (e: PointerEvent) => {
      if (!arrastrando) return;
      const dx = e.clientX - ultimoX, dt = Math.max((e.timeStamp - ultimoT) / 1000, 0.001);
      posicion += dx;
      velocidad = velocidad * 0.5 + (dx / dt) * 0.5; // impulso del arrastre (suavizado)
      ultimoX = e.clientX;
      ultimoT = e.timeStamp;
    };
    const soltar = () => {
      arrastrando = false;
      titular.classList.remove('widget-arrastrando');
    };

    this.zona.runOutsideAngular(() => {
      titular.addEventListener('pointerdown', coger);
      titular.addEventListener('pointermove', arrastrar);
      titular.addEventListener('pointerup', soltar);
      titular.addEventListener('pointercancel', soltar);
      fotograma = requestAnimationFrame(mover);
    });

    return () => {
      cancelAnimationFrame(fotograma);
      titular.removeEventListener('pointerdown', coger);
      titular.removeEventListener('pointermove', arrastrar);
      titular.removeEventListener('pointerup', soltar);
      titular.removeEventListener('pointercancel', soltar);
    };
  }

  /**
   * Barra de progreso [[progress]] del widget "terminal" ([███░░] 40 %): se rellena a saltos al azar (algunos de 0, para
   * que se pare un momento), distintos cada vez, hasta el 100 %, y se queda llena. arrancar() admite una
   * función que se llama al llegar al 100 %.
   */
  private prepararBarra(barra: HTMLElement): { vaciar: () => void, arrancar: (alTerminar?: () => void) => void } {
    const llena = barra.querySelector('.widget-barra-llena')!;
    const vacia = barra.querySelector('.widget-barra-vacia')!;
    const numero = barra.querySelector('.widget-barra-por')!;
    const duracion = Number(barra.dataset['segundos']) || BARRA_DURACION; // widgets-markdown.ts solo deja del 1 al 15
    let temporizador = 0;

    const pintar = (porcentaje: number) => {
      const bloques = Math.round(porcentaje / 100 * BARRA_BLOQUES);
      llena.textContent = '█'.repeat(bloques);
      vacia.textContent = '░'.repeat(BARRA_BLOQUES - bloques);
      numero.textContent = String(porcentaje);
    };
    const vaciar = () => {
      clearInterval(temporizador);
      pintar(0);
    };
    const arrancar = (alTerminar?: () => void) => {
      vaciar();
      const saltos = Array.from({ length: BARRA_PASOS }, () => Math.random() < 0.25 ? 0 : Math.random());
      const total = saltos.reduce((suma, salto) => suma + salto, 0) || 1;
      let acumulado = 0;
      let paso = 0;
      temporizador = window.setInterval(() => {
        acumulado += saltos[paso++];
        pintar(paso >= BARRA_PASOS ? 100 : Math.round(acumulado / total * 100));
        if (paso >= BARRA_PASOS) {
          clearInterval(temporizador);
          alTerminar?.();
        }
      }, duracion * 1000 / BARRA_PASOS);
    };
    return { vaciar, arrancar };
  }

  /**
   * Las [[progress]] de un terminal sin "animated": empiezan cuando el widget aparece en pantalla (una vez) y vuelven a
   * empezar al pulsarlo o al encender el monitor con su LED. Devuelve la función que las para.
   */
  private prepararBarrasTerminal(widget: HTMLElement): (() => void) | undefined {
    const barras = Array.from(widget.querySelectorAll<HTMLElement>('.widget-terminal-barra'), barra => this.prepararBarra(barra));
    if (!barras.length) return;

    const observador = new IntersectionObserver(entradas => {
      if (!entradas.some(entrada => entrada.isIntersecting)) return;
      observador.disconnect();
      if (!widget.classList.contains('widget-apagado')) barras.forEach(barra => barra.arrancar());
    }, { threshold: 0.4 });
    // El LED lo gestiona alternarMonitor, que va después: si aquí aún está apagado, es que se va a encender.
    // Pulsando en otro sitio (no en un enlace), empiezan otra vez si el monitor está encendido
    const pulsar = (evento: MouseEvent) => {
      const objetivo = evento.target as HTMLElement;
      const apagado = widget.classList.contains('widget-apagado');
      if (objetivo.closest('a') || apagado !== !!objetivo.closest('.widget-terminal-led')) return;
      observador.disconnect();
      barras.forEach(barra => barra.arrancar());
    };

    this.zona.runOutsideAngular(() => {
      barras.forEach(barra => barra.vaciar());
      observador.observe(widget);
      widget.addEventListener('click', pulsar);
    });

    return () => {
      barras.forEach(barra => barra.vaciar());
      observador.disconnect();
      widget.removeEventListener('click', pulsar);
    };
  }

  /**
   * Terminal "animated": lo de la pantalla se escribe letra a letra (en DURACION ms en total, haya lo que haya: 5 s, o
   * los segundos del modificador numérico, data-segundos), con el cursor detrás de la última letra. Empieza cuando el widget aparece en pantalla (una vez) y vuelve a empezar al
   * pulsarlo. Mientras, las viñetas y bloques que aún no han empezado no se ven (clase widget-por-escribir).
   * Cada [[progress]] aparece cuando la escritura llega a ella, que se para hasta que la barra llega al 100 %.
   * Se mueve fuera de Angular (requestAnimationFrame). Devuelve la función que lo para.
   */
  private prepararMaquinaDeEscribir(widget: HTMLElement): (() => void) | undefined {
    const DURACION = (Number(widget.dataset['segundos']) || 5) * 1000; // widgets-markdown.ts solo deja del 1 al 15
    const pantalla = widget.querySelector<HTMLElement>('.widget-terminal-pantalla');
    if (!pantalla) return;

    // Los textos que se escriben (sin los de las [[progress]], los de la barra oculta de los bloques de código ni los huecos entre etiquetas)
    const nodos: Text[] = [];
    const recorrido = document.createTreeWalker(pantalla, NodeFilter.SHOW_TEXT, {
      acceptNode: nodo => nodo.textContent!.trim() && !nodo.parentElement!.closest('.code-block-header, .widget-terminal-barra')
        ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    while (recorrido.nextNode()) nodos.push(recorrido.currentNode as Text);
    if (!nodos.length) return;
    const textos = nodos.map(nodo => nodo.data);
    const total = textos.reduce((suma, texto) => suma + texto.length, 0);
    // El bloque de cada texto (lo que se oculta hasta que le toca: así no se ven viñetas ni huecos vacíos)
    const bloques = nodos.map(nodo => nodo.parentElement!.closest<HTMLElement>('li, pre, p, h1, h2, h3, h4, h5, h6, tr, blockquote'));

    // Las [[progress]]: posicion = letras que hay escritas antes de ella (cuando se llega, empieza)
    const barras = Array.from(pantalla.querySelectorAll<HTMLElement>('.widget-terminal-barra'), elemento => ({
      elemento,
      ...this.prepararBarra(elemento),
      posicion: nodos.reduce((suma, nodo, i) =>
        nodo.compareDocumentPosition(elemento) & Node.DOCUMENT_POSITION_FOLLOWING ? suma + textos[i].length : suma, 0)
    }));

    const cursor = document.createElement('span');
    cursor.className = 'widget-terminal-cursor';
    cursor.textContent = '▌';
    cursor.setAttribute('aria-hidden', 'true');

    let fotograma = 0;
    // El monitor mide desde el principio lo que medirá escrito: se mide con todo el texto y se fija como mínimo.
    // El ancho, en la carcasa (el widget): en la pantalla no vale, porque el widget se ajusta a su contenido
    const soltarTamano = () => widget.style.minWidth = pantalla.style.minHeight = '';
    const fijarTamano = () => {
      cursor.remove();
      nodos.forEach((nodo, i) => nodo.data = textos[i]);
      soltarTamano();
      widget.style.minWidth = `min(${widget.offsetWidth}px, 100%)`;
      pantalla.style.minHeight = `${pantalla.offsetHeight}px`;
    };
    // Todo vacío y oculto, con el cursor al principio, esperando a escribirse
    const vaciar = () => {
      cancelAnimationFrame(fotograma);
      fijarTamano();
      nodos.forEach(nodo => nodo.data = '');
      bloques.forEach(bloque => bloque?.classList.add('widget-por-escribir'));
      barras.forEach(barra => {
        barra.vaciar();
        barra.elemento.classList.add('widget-por-escribir');
      });
      nodos[0].before(cursor);
      widget.classList.add('widget-escribiendo');
    };
    const escribir = () => {
      vaciar();
      let inicio = performance.now(); // se adelanta al terminar cada barra: el tiempo que tarda no cuenta
      let turno = 0; // la siguiente [[progress]]
      const paso = (ahora: number) => {
        const barra = barras[turno];
        const tope = barra ? barra.posicion : total; // sin pasar de la siguiente barra
        const escritas = Math.min(tope, Math.floor((ahora - inicio) / DURACION * total)); // letras hasta ahora
        let quedan = escritas;
        for (let i = 0; i < nodos.length; i++) {
          const letras = Math.min(quedan, textos[i].length);
          if (nodos[i].data.length !== letras) nodos[i].data = textos[i].slice(0, letras);
          quedan -= letras;
          if (letras > 0) bloques[i]?.classList.remove('widget-por-escribir');
          // El cursor va tras el texto que se está escribiendo (el último que tiene letras)
          if (letras > 0 && (letras < textos[i].length || quedan === 0)) nodos[i].after(cursor);
          if (quedan === 0) break;
        }
        if (barra && escritas === tope) {
          // Le toca a la barra: aparece, se llena y, al terminar, se sigue escribiendo por donde iba
          barra.elemento.classList.remove('widget-por-escribir');
          barra.elemento.after(cursor);
          barra.arrancar(() => {
            turno++;
            inicio = performance.now() - (tope + 1) / total * DURACION; // por la letra siguiente
            fotograma = requestAnimationFrame(paso);
          });
          return;
        }
        // Justo detrás de una barra (aún sin texto), el cursor va tras ella
        if (turno > 0 && escritas === barras[turno - 1].posicion) barras[turno - 1].elemento.after(cursor);
        if (escritas < total) {
          fotograma = requestAnimationFrame(paso);
        } else {
          // Escrito: el cursor se queda donde ha terminado, parpadeando
          widget.classList.remove('widget-escribiendo');
          soltarTamano();
        }
      };
      fotograma = requestAnimationFrame(paso);
    };

    // Empieza al aparecer en pantalla (una vez); al pulsarlo, otra vez desde el principio (no al pulsar un enlace)
    const observador = new IntersectionObserver(entradas => {
      if (!entradas.some(entrada => entrada.isIntersecting)) return;
      observador.disconnect();
      if (!widget.classList.contains('widget-apagado')) escribir(); // apagado ("off"): se escribe al encenderlo
    }, { threshold: 0.4 });
    // El LED lo gestiona alternarMonitor (que va después: este escuchador está más cerca del clic). Aquí solo:
    // si el monitor estaba apagado y se enciende, vuelve a escribirse; apagado, pulsar la pantalla no hace nada
    const pulsar = (evento: MouseEvent) => {
      const objetivo = evento.target as HTMLElement;
      const apagado = widget.classList.contains('widget-apagado');
      if (objetivo.closest('.widget-terminal-led')) {
        if (apagado) { observador.disconnect(); escribir(); }
        return;
      }
      if (objetivo.closest('a') || apagado) return;
      observador.disconnect();
      escribir();
    };

    this.zona.runOutsideAngular(() => {
      vaciar();
      observador.observe(widget);
      widget.addEventListener('click', pulsar);
    });

    return () => {
      cancelAnimationFrame(fotograma);
      barras.forEach(barra => barra.vaciar());
      observador.disconnect();
      widget.removeEventListener('click', pulsar);
    };
  }

  ngOnDestroy(): void {
    // Limpiamos la suscripción para evitar fugas de memoria
    if (this.routeSuscripcion) {
      this.routeSuscripcion.unsubscribe();
    }
    this.pintadoSuscripcion?.unsubscribe();
    this.navegacionSuscripcion?.unsubscribe();
    this.consultaAncho?.removeEventListener('change', this.alCambiarAncho);
    this.quitarAnimaciones?.();
  }

}
