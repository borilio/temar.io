import { Component, OnInit } from '@angular/core';
import { PRIMENG_IMPORTS } from '../../../shared/primeng.imports';
import { ConfigService } from '../../../services/config.service';
import { Enlace, EnlacesExternos } from '../../../models/config.model';
import { RouterModule } from '@angular/router';

/** Una fecha AAAA-MM-DD válida (las demás se ignoran) */
const FECHA = /^\d{4}-\d{2}-\d{2}$/;

@Component({
  selector: 'app-enlaces',
  imports: [PRIMENG_IMPORTS, RouterModule],
  templateUrl: './enlaces.html',
  styleUrl: './enlaces.css'
})
export class Enlaces implements OnInit {
  public enlacesExternos: EnlacesExternos;

  /** Hoy como AAAA-MM-DD, con la fecha del equipo: así se compara como texto con "desde" y "hasta" */
  private readonly hoy: string = (() => {
    const fecha = new Date();
    const dos = (n: number) => String(n).padStart(2, '0');
    return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
  })();

  constructor(private configService: ConfigService) {
    this.enlacesExternos = configService.getEnlacesExternos();
  }

  ngOnInit(): void {}

  /** Aún no ha llegado su "desde" */
  private antesDeTiempo(enlace: Enlace): boolean {
    return !!enlace.desde && FECHA.test(enlace.desde) && this.hoy < enlace.desde;
  }

  /** Ya ha pasado su "hasta" (ese día aún vale) */
  private fueraDePlazo(enlace: Enlace): boolean {
    return !!enlace.hasta && FECHA.test(enlace.hasta) && this.hoy > enlace.hasta;
  }

  /** El botón se puede pulsar: tiene dirección, no está deshabilitado a mano y está dentro de sus fechas */
  disponible(enlace: Enlace): boolean {
    return !!enlace.href && !enlace.disabled && !this.antesDeTiempo(enlace) && !this.fueraDePlazo(enlace);
  }

  /** El aviso del botón deshabilitado: por fechas, o el genérico */
  aviso(enlace: Enlace): string {
    if (enlace.href && !enlace.disabled) {
      if (this.antesDeTiempo(enlace)) return `Disponible a partir del ${this.formatear(enlace.desde!)}`;
      if (this.fueraDePlazo(enlace)) return `Ya no está disponible (cerrado el ${this.formatear(enlace.hasta!)})`;
    }
    return 'El acceso está deshabilitado temporalmente';
  }

  /** AAAA-MM-DD → DD/MM/AAAA */
  private formatear(fecha: string): string {
    return fecha.split('-').reverse().join('/');
  }

}
