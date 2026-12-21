import { Component } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { MenuItem } from 'primeng/api';
import { PRIMENG_IMPORTS } from '../../../shared/primeng.imports';
import { ConfigService } from '../../../services/config.service';
import { Evento } from '../../../models/config.model';
import { descargarIcs, enlaceGoogle } from '../../../shared/calendario';

/** Un evento preparado para su tarjeta */
interface TarjetaEvento extends Evento {
  dia: number;       // 15
  mes: string;       // "ene"
  anio: number;      // 2027
  diaSemana: string; // "viernes"
  horario: string;   // "10:00 – 12:00", "10:00" o "Todo el día"
  pasado: boolean;  // su día ya ha pasado (hoy aún cuenta como próximo)
  calendarios: MenuItem[]; // menú para añadirlo al calendario
}

/**
 * Página de eventos: las fechas importantes del curso (exámenes, entregas, fin de curso…), del config.json.
 * Cada uno en una tarjeta: primero los próximos y los pasados aparte, en un panel plegado debajo. Los dos, por orden de fecha.
 */
@Component({
  selector: 'app-eventos',
  imports: [PRIMENG_IMPORTS, NgTemplateOutlet],
  templateUrl: './eventos.html',
  styleUrl: './eventos.css'
})
export class Eventos {
  public readonly texto: string;
  public readonly proximos: TarjetaEvento[];
  public readonly pasados: TarjetaEvento[];

  constructor(private configService: ConfigService) {
    const { texto, lista } = configService.getEventos();
    this.texto = texto;
    const tarjetas = lista.map(evento => this.preparar(evento)); // ya vienen por fecha
    this.proximos = tarjetas.filter(tarjeta => !tarjeta.pasado);
    this.pasados = tarjetas.filter(tarjeta => tarjeta.pasado);
  }

  private preparar(evento: Evento): TarjetaEvento {
    const [anio, mes, dia] = evento.fecha.split('-').map(Number);
    const fecha = new Date(anio, mes - 1, dia); // en la hora del equipo (con new Date("AAAA-MM-DD") sería UTC)
    return {
      ...evento,
      dia,
      mes: fecha.toLocaleDateString('es-ES', { month: 'short' }),
      anio,
      diaSemana: fecha.toLocaleDateString('es-ES', { weekday: 'long' }),
      horario: !evento.hora ? 'Todo el día' : evento.horaFin ? `${evento.hora} – ${evento.horaFin}` : evento.hora,
      pasado: this.configService.haPasado(evento),
      calendarios: this.menuCalendarios(evento)
    };
  }

  /** Google abre un enlace; Apple y Outlook descargan el mismo archivo .ics, que se abre con su calendario */
  private menuCalendarios(evento: Evento): MenuItem[] {
    return [{
      label: 'Añadir a…',
      items: [
        { label: 'Google Calendar', icon: 'pi pi-google', url: enlaceGoogle(evento), target: '_blank' },
        { label: 'Apple Calendar', icon: 'pi pi-apple', command: () => descargarIcs(evento) },
        { label: 'Outlook', icon: 'pi pi-microsoft', command: () => descargarIcs(evento) }
      ]
    }];
  }
}
