import { Evento } from '../models/config.model';

/**
 * Añadir un evento del curso al calendario del alumno: con un enlace (Google) o con un archivo .ics (Apple, Outlook…).
 * Las horas van sin zona horaria: "10:00" son las 10:00 del calendario de quien lo añade.
 */

/** Duración de un evento con hora de inicio pero sin hora de fin, en minutos */
const DURACION = 60;

/** Dirección que abre Google Calendar con el evento ya relleno */
export function enlaceGoogle(evento: Evento): string {
  const { inicio, fin } = fechas(evento);
  const datos = new URLSearchParams({
    action: 'TEMPLATE',
    text: evento.titulo,
    dates: `${inicio}/${fin}`,
    details: detalles(evento)
  });
  return `https://calendar.google.com/calendar/render?${datos}`;
}

/** Descarga el evento en un archivo .ics, que se abre con el calendario del equipo o del móvil */
export function descargarIcs(evento: Evento): void {
  const direccion = URL.createObjectURL(new Blob([contenidoIcs(evento)], { type: 'text/calendar;charset=utf-8' }));
  const enlace = document.createElement('a');
  enlace.href = direccion;
  enlace.download = `${nombreSimple(evento.titulo)}.ics`;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(direccion), 1000); // con margen para que empiece la descarga
}

/** El texto del archivo .ics (formato iCalendar, RFC 5545) */
export function contenidoIcs(evento: Evento): string {
  const { inicio, fin, todoElDia } = fechas(evento);
  const tipo = todoElDia ? ';VALUE=DATE' : '';
  const ahora = new Date().toISOString().replace(/[-:]|\.\d+/g, ''); // 20270115T093000Z
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Temar.io//Eventos//ES',
    'BEGIN:VEVENT',
    `UID:${evento.fecha}-${nombreSimple(evento.titulo)}@${window.location.hostname}`, // el mismo siempre: al repetirlo, no se duplica
    `DTSTAMP:${ahora}`,
    `DTSTART${tipo}:${inicio}`,
    `DTEND${tipo}:${fin}`,
    `SUMMARY:${escapar(evento.titulo)}`,
    `DESCRIPTION:${escapar(detalles(evento))}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].map(partirLinea).join('\r\n') + '\r\n';
}

/** Inicio y fin en el formato de los calendarios: 20270115 (todo el día) o 20270210T100000 (con hora) */
function fechas(evento: Evento): { inicio: string; fin: string; todoElDia: boolean } {
  const [anio, mes, dia] = evento.fecha.split('-').map(Number);
  const dos = (n: number) => String(n).padStart(2, '0');
  const enTexto = (f: Date) => `${f.getFullYear()}${dos(f.getMonth() + 1)}${dos(f.getDate())}`;
  const conHora = (f: Date) => `${enTexto(f)}T${dos(f.getHours())}${dos(f.getMinutes())}00`;

  if (!evento.hora) {
    // De todo el día: el fin es el día siguiente (en los calendarios, el fin no se incluye)
    return { inicio: enTexto(new Date(anio, mes - 1, dia)), fin: enTexto(new Date(anio, mes - 1, dia + 1)), todoElDia: true };
  }
  const [h, m] = evento.hora.split(':').map(Number);
  const inicio = new Date(anio, mes - 1, dia, h, m);
  let fin = new Date(anio, mes - 1, dia, h, m + DURACION);
  if (evento.horaFin) {
    const [hFin, mFin] = evento.horaFin.split(':').map(Number);
    fin = new Date(anio, mes - 1, dia, hFin, mFin);
    if (fin <= inicio) fin.setDate(fin.getDate() + 1); // acaba pasada la medianoche
  }
  return { inicio: conHora(inicio), fin: conHora(fin), todoElDia: false };
}

/** La descripción del evento y, debajo, sus enlaces (con la dirección completa: "descargas/..." no valdría fuera de la app) */
function detalles(evento: Evento): string {
  const enlaces = (evento.enlaces ?? []).map(enlace => `${enlace.desc}: ${new URL(enlace.href, document.baseURI).href}`).join('\n');
  return [evento.descripcion, enlaces].filter(Boolean).join('\n\n');
}

/** Caracteres especiales del formato .ics */
function escapar(texto: string): string {
  return texto.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
}

/** El formato pide líneas de 75 bytes como mucho: lo que sobra sigue en la siguiente, que empieza por un espacio */
function partirLinea(linea: string): string {
  const bytes = (texto: string) => new TextEncoder().encode(texto).length;
  let resultado = '', ocupado = 0;
  for (const letra of linea) {
    if (ocupado + bytes(letra) > 75) {
      resultado += '\r\n ';
      ocupado = 1;
    }
    resultado += letra;
    ocupado += bytes(letra);
  }
  return resultado;
}

/** "Entrega de la práctica 1" → "entrega-de-la-practica-1" (nombre del archivo e identificador del evento) */
function nombreSimple(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'evento';
}
