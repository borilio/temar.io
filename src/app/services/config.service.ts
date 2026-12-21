import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { Caducidad, Config, Data, EnlacesExternos, Evento, EventosCurso, Theme } from '../models/config.model';
import { CONFIG } from '../shared/constantes';
import { CATALOGO_TEMAS } from '../shared/temas';
import { PRESETS } from '../shared/presets-aura/preset-colores';
import { usePreset } from '@primeuix/themes';
import { PreferenciasService } from './preferencias.service';

// Valores por defecto de los bloques del config.json, por si a un curso le falta alguno de sus campos
const DATA_POR_DEFECTO: Data = { copyright: '', logos: [] };
const ENLACES_POR_DEFECTO: EnlacesExternos = { mostrar: false, texto: '', enlaces: [] };
const EVENTOS_POR_DEFECTO: EventosCurso = { mostrar: false, mostrarContadorEnBarra: false, texto: '', lista: [] };
const CADUCIDAD_POR_DEFECTO: Caducidad = {
  fecha: '', // Sin fecha, el curso no caduca nunca
  aviso: 30,
  mensajeAviso: 'Los contenidos de este curso se cerrarán próximamente.',
  mensajeCerrado: 'Lo sentimos, este curso ya no está disponible.'
};

@Injectable({
  providedIn: 'root'
})
export class ConfigService {

  // Ligaduras: la preferencia del usuario si la ha cambiado; si no, la del config.json
  private _mostrarLigaduras: boolean;

  // Widgets automáticos: igual que las ligaduras (la preferencia del usuario o, si no, la del config.json)
  private _widgetsAutomaticos: string[];
  /** Avisa cuando cambia algo que afecta a cómo se pinta el tema (widgets automáticos, secciones plegables):
   *  el tema abierto se vuelve a pintar */
  public readonly cambioPintado = new Subject<void>();

  constructor(private preferencias: PreferenciasService) {
    this._mostrarLigaduras = this.preferencias.valor('ligaduras') ?? this.getLigadurasPorDefecto();
    this._widgetsAutomaticos = this.preferencias.valor('widgetsAutomaticos') ?? this.getWidgetsAutomaticosPorDefecto();
  }

  /** Widgets automáticos por defecto del curso (config.json > widgetsAutomaticos). Si falta, ninguno */
  getWidgetsAutomaticosPorDefecto(): string[] {
    return CONFIG.widgetsAutomaticos ?? [];
  }

  /** Ligaduras por defecto del curso (config.json > mostrarLigadurasFuentes). Si falta, true */
  getLigadurasPorDefecto(): boolean {
    return CONFIG.mostrarLigadurasFuentes ?? true;
  }

  /**
   * Devuelve el objeto de configuración completo
   * @returns El objeto de tipo Config completo
   */
  getFullConfig(): Config {
    return CONFIG;
  }

  /**
   * Devuelve el objeto con las cosas para el footer y el copyright
   * @returns El objeto de tipo Data (contiene las imágenes y los enlaces)
   */
  getData(): Data {
    return { ...DATA_POR_DEFECTO, ...CONFIG.data };
  }

  /**
   * Devuelve los temas que ofrece este curso: los del catálogo de la app (temas.ts)
   * filtrados y ordenados según "temasDisponibles" del config.json.
   * Si el curso no indica "temasDisponibles", devuelve el catálogo completo.
   * @returns Un array de Themes
   */
  getThemes(): Theme[] {
    const ids = CONFIG.temasDisponibles;
    if (!ids || ids.length === 0) {
      return CATALOGO_TEMAS;
    }

    const temas: Theme[] = [];
    for (const id of ids) {
      const tema = CATALOGO_TEMAS.find(t => t.id === id);
      if (tema) {
        temas.push(tema);
      } else {
        console.warn(`config.json > temasDisponibles: el tema "${id}" no existe en el catálogo (temas.ts)`);
      }
    }

    // Si ningún id era válido, mejor ofrecer todos que dejar la app sin temas
    return temas.length > 0 ? temas : CATALOGO_TEMAS;
  }

  /**
   * Devuelve el nombre del curso (config.json > nombreCurso), o una cadena vacía si no hay
   */
  getNombreCurso(): string {
    return CONFIG.nombreCurso?.trim() ?? '';
  }

  /**
   * Retardo artificial al cargar cada tema, para lucir la pantalla de carga (config.json > retardoCarga).
   * Si el curso no lo indica, true.
   */
  getRetardoCarga(): boolean {
    return CONFIG.retardoCarga ?? true;
  }

  /**
   * Devuelve el objeto EnlacesExternos. Contiene un array con los enlaces
   * externos que se usarán en el curso. 
   * @returns El objeto EnlacesExternos
   */
  getEnlacesExternos(): EnlacesExternos {
    return { ...ENLACES_POR_DEFECTO, ...CONFIG.enlacesExternos };
  }

  /**
   * Retorna los eventos del curso: si se muestran, el texto y la lista ordenada por fecha y hora (los de todo el día,
   * antes que los que tienen hora). Los que no tienen una fecha AAAA-MM-DD se ignoran
   */
  getEventos(): EventosCurso {
    const eventos = { ...EVENTOS_POR_DEFECTO, ...CONFIG.eventos };
    const cuando = (evento: Evento) => `${evento.fecha} ${evento.hora ?? ''}`;
    const lista = eventos.lista
      .filter(evento => /^\d{4}-\d{2}-\d{2}$/.test(evento.fecha))
      .sort((a, b) => cuando(a).localeCompare(cuando(b)));
    return { ...eventos, lista };
  }

  /** Si el día del evento ya ha pasado, con la fecha del equipo (el de hoy aún cuenta como próximo) */
  haPasado(evento: Evento): boolean {
    const [anio, mes, dia] = evento.fecha.split('-').map(Number);
    return new Date(anio, mes - 1, dia) < new Date(new Date().setHours(0, 0, 0, 0));
  }

  /**
   * Retorna la caducidad del curso, que incluye fecha, días de aviso, y mensajes.
   * Lo que falte en el config.json se completa con CADUCIDAD_POR_DEFECTO (sin fecha: no caduca)
   * @returns El objeto Caducidad
   */
  getCaducidad(): Caducidad {
    return { ...CADUCIDAD_POR_DEFECTO, ...CONFIG.caducidad };
  }

  /** Modo desarrollador (panel "Labs" en la configuración). Si falta, false */
  isDevMode(): boolean {
    return CONFIG.devMode ?? false;
  }

  // Selector de presets en la configuración (para probar colores en vivo; pensado para el demo)
  isSelectorPresets(): boolean {
    return CONFIG.selectorPresets ?? false;
  }

  // Nombre del preset del curso (el mismo que elige app.config.ts al arrancar)
  getPreset(): string {
    return CONFIG.preset && CONFIG.preset in PRESETS ? CONFIG.preset : 'MiPresetIndigo';
  }

  /** Preset en uso: el elegido en el selector (si el curso lo muestra) o el del curso */
  get presetActual(): string {
    const elegido = this.isSelectorPresets() ? this.preferencias.valor('preset') : undefined;
    return elegido && elegido in PRESETS ? elegido : this.getPreset();
  }
  /** Cambia el preset en vivo (se guarda como las demás preferencias si el curso lo permite) */
  set presetActual(id: string) {
    if (!(id in PRESETS)) return;
    this.preferencias.cambiar('preset', id);
    usePreset(PRESETS[id as keyof typeof PRESETS]);
    // El color de la barra del navegador en el móvil (lo pone app.ts al arrancar), con el color nuevo
    requestAnimationFrame(() => {
      const principal = getComputedStyle(document.documentElement).getPropertyValue('--p-primary-500').trim();
      if (principal) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', principal);
    });
  }

  /** Se puede activar "Ver código fuente" con el truco de los 7 toques en el título del tema. Si falta, false */
  permiteCodigoFuente(): boolean {
    return CONFIG.permitirCodigoFuente ?? false;
  }

  // Retorna lo que valga su atributo (es mutable, puede cambiar, pero será temporal)
  get mostrarLigaduras(): boolean {
    return this._mostrarLigaduras;
  }

  // Establece un nuevo valor para mostrarLigaduras
  set mostrarLigaduras(valor: boolean) {
    this._mostrarLigaduras = valor;
    this.preferencias.cambiar('ligaduras', valor);
  }

  /** Widgets que se aplican solos a las tablas y listas sueltas ("table", "list") */
  get widgetsAutomaticos(): string[] {
    return this._widgetsAutomaticos;
  }

  set widgetsAutomaticos(valor: string[]) {
    this._widgetsAutomaticos = valor;
    this.preferencias.cambiar('widgetsAutomaticos', valor);
    this.cambioPintado.next();
  }

  /** Secciones plegables por defecto del curso (config.json > seccionesPlegables). Si falta, no */
  getSeccionesPlegablesPorDefecto(): boolean {
    return CONFIG.seccionesPlegables ?? false;
  }

  /** Secciones plegables: cada # del tema, plegado en una sección que se abre al pulsarla. La preferencia del
   *  usuario si la ha cambiado; si no, la del config.json */
  get seccionesPlegables(): boolean {
    return this.preferencias.valor('seccionesPlegables') ?? this.getSeccionesPlegablesPorDefecto();
  }

  set seccionesPlegables(valor: boolean) {
    this.preferencias.cambiar('seccionesPlegables', valor);
    this.cambioPintado.next();
  }



}
