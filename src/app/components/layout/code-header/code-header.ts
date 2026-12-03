import { Component, Input } from '@angular/core';
import { PRIMENG_IMPORTS } from '../../../shared/primeng.imports';
import { MessageService } from 'primeng/api';
import { datosLenguaje, Lenguaje } from '../../../shared/lenguajes';

/**
 * Cabecera de los bloques de código, con aspecto de barra de ventana: tres puntos, el icono y el nombre del
 * lenguaje (shared/lenguajes.ts) y el botón de copiar. La añade contenido.ts > mejorarBloquesDeCodigo
 */
@Component({
  selector: 'app-code-header',
  imports: [PRIMENG_IMPORTS],
  providers: [MessageService],
  templateUrl: './code-header.html',
  styleUrl: './code-header.css'
})
export class CodeHeader {
  @Input() lenguaje: string = '';
  @Input() archivo: string = ''; // nombre de archivo opcional (```ts app.component.ts): se muestra en lugar del lenguaje
  @Input() icono: string = '';   // icono propio de PrimeIcons (::: code pi-server): sustituye al del lenguaje
  @Input() codeToCopy: string = '';

  /** Pantalla táctil (sin ratón): el tooltip del archivo sale al tocar y se queda hasta tocar en otro sitio */
  readonly tactil = window.matchMedia('(hover: none)').matches;

  constructor(private messageService: MessageService) {}

  /** Nombre legible e icono del lenguaje */
  get datos(): Lenguaje {
    return datosLenguaje(this.lenguaje);
  }

  copyCode(): void {
    navigator.clipboard.writeText(this.codeToCopy).then(() => {
      this.messageService.add({
        severity: 'success',
        summary: 'Copiado',
        detail: `¡Código ${this.datos.nombre} copiado al portapapeles!`
      });
    });
  }
}
