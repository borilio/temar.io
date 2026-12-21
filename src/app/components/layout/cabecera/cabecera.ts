import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { PRIMENG_IMPORTS } from '../../../shared/primeng.imports';
import { MenuItem, MessageService, PrimeIcons } from 'primeng/api';
import { TemarioService } from '../../../services/temario.service';
import { RouterModule } from '@angular/router';
import { Config } from '../config/config';
import { Busqueda } from '../busqueda/busqueda';
import { ThemeService } from '../../../services/theme.service';
import { ConfigService } from '../../../services/config.service';
import { PreferenciasService } from '../../../services/preferencias.service';

@Component({
  selector: 'app-cabecera',
  imports: [PRIMENG_IMPORTS, Config, Busqueda, RouterModule],
  providers: [MessageService],
  templateUrl: './cabecera.html',
  styleUrl: './cabecera.css'
})
export class Cabecera implements OnInit {
  public items: MenuItem[] = [];
  public visible: boolean = false;
  /** Ventana de la búsqueda global (botón de la lupa) */
  public visibleBusqueda: boolean = false;
  @ViewChild('busqueda') private busqueda?: Busqueda;

  constructor(
    private messageService: MessageService,
    private temarioService: TemarioService,
    private themeService: ThemeService,
    private configService: ConfigService,
    private preferencias: PreferenciasService
  ) {
  }

  ngOnInit(): void {
    // 1. Pide los subitems ya formateados directamente al servicio
    const subItemsContenidos = this.temarioService.getTemasAsMenuItems();

    // Los eventos que quedan por llegar, para el contador de "Eventos" (config.json > eventos.mostrarContadorEnBarra)
    const eventos = this.configService.getEventos();
    const proximos = eventos.lista.filter(evento => !this.configService.haPasado(evento)).length;

    // 2. Construye el menú final usando los contenidos del json
    this.items = [
      {
        label: 'Inicio',
        icon: PrimeIcons.HOME,
        routerLink: "/",
        routerLinkActiveOptions: { exact: true }
      },
      {
        label: 'Contenidos',
        icon: PrimeIcons.BOOK,
        items: subItemsContenidos, // <----- Aquí cargamos los contenidos del temario.json
      },
      {
        label: 'Enlaces',
        icon: PrimeIcons.EXTERNAL_LINK,
        routerLink: 'enlaces',
        visible: this.configService.getEnlacesExternos().mostrar // config.json > enlacesExternos.mostrar
      },
      {
        label: 'Eventos',
        icon: PrimeIcons.CALENDAR,
        routerLink: 'eventos',
        visible: eventos.mostrar, // config.json > eventos.mostrar
        badge: eventos.mostrarContadorEnBarra && proximos > 0 ? String(proximos) : undefined
      },
      {
        label: 'Acerca de',
        icon: PrimeIcons.INFO_CIRCLE,
        routerLink: 'acercade'
      }

    ];
  }

  /**
   * Ctrl+K (Cmd+K en Mac) abre la búsqueda global desde cualquier página (se le quita al navegador, que lo usa
   * para su propio buscador). Si ya está abierta, vuelve a poner el cursor en el campo
   */
  @HostListener('document:keydown', ['$event'])
  alPulsarTecla(evento: KeyboardEvent): void {
    if (!(evento.ctrlKey || evento.metaKey) || evento.altKey || evento.shiftKey || evento.key?.toLowerCase() !== 'k') return;
    evento.preventDefault();
    if (this.visibleBusqueda) this.busqueda?.enfocar();
    else this.visibleBusqueda = true;
  }

  // Función para que se muestre la ventana de dialogo
  mostrarDialogo() {
    this.visible = true;
  }

  /**
   * Vuelve a las opciones por defecto del curso: el tema, las ligaduras, los widgets automáticos y las secciones
   * plegables del config.json, y el índice fijo activado.
   * Si el curso guarda las preferencias, también se borran del navegador.
   */
  restaurarPredeterminadas() {
    this.themeService.restaurarTema();
    this.configService.mostrarLigaduras = this.configService.getLigadurasPorDefecto();
    this.configService.widgetsAutomaticos = this.configService.getWidgetsAutomaticosPorDefecto();
    this.configService.seccionesPlegables = this.configService.getSeccionesPlegablesPorDefecto();
    if (this.configService.isSelectorPresets()) this.configService.presetActual = this.configService.getPreset();
    this.preferencias.olvidar(); // después de lo anterior, que también anota preferencias
    this.messageService.add({
      severity: 'info',
      summary: 'Opciones restauradas',
      detail: 'Se han vuelto a poner las opciones por defecto del curso.',
      life: 3000
    });
  }



}
