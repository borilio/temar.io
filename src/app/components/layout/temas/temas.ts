import { Component, OnDestroy, OnInit } from '@angular/core';
import { Theme } from '../../../models/config.model';
import { ThemeService } from '../../../services/theme.service';
import { PRIMENG_IMPORTS } from '../../../shared/primeng.imports';
import { Subscription } from 'rxjs';

/** Un grupo del selector: los temas oscuros o los claros */
interface GrupoTemas {
  etiqueta: string;
  icono: string;
  temas: Theme[];
}

@Component({
  selector: 'app-temas',
  imports: [PRIMENG_IMPORTS],
  templateUrl: './temas.html',
  styleUrl: './temas.css'
})
export class Temas implements OnInit, OnDestroy {

  temasDisponibles: Theme[] = [];
  /** Los temas agrupados en oscuros y claros (según su baseMode), en el orden del catálogo */
  grupos: GrupoTemas[] = [];
  /** Solo se agrupa si el curso ofrece temas de los dos tipos */
  agrupar = false;
  temaSeleccionado!: Theme;
  private temaSubscription?: Subscription;

  constructor(private themeService: ThemeService) { }


  ngOnInit(): void {
    this.temasDisponibles = this.themeService.getAvailableThemes();

    // Primero los oscuros (el tema por defecto, Aula Oscuro, lo es); los grupos vacíos no se muestran
    this.grupos = [
      { etiqueta: 'Oscuros', icono: 'pi pi-moon', temas: this.temasDisponibles.filter(t => t.baseMode === 'dark') },
      { etiqueta: 'Claros', icono: 'pi pi-sun', temas: this.temasDisponibles.filter(t => t.baseMode !== 'dark') }
    ].filter(grupo => grupo.temas.length > 0);
    this.agrupar = this.grupos.length > 1;

    // Escucha el tema activo para pre-seleccionar el valor del selector.
    // Se guarda la suscripción para cancelarla al cerrar (antes no se guardaba y ngOnDestroy daba error en la consola)
    this.temaSubscription = this.themeService.currentTheme$.subscribe(theme => {
      this.temaSeleccionado = theme;
    });
  }

  onCambiarTema(): void {
    // Llama al servicio para cambiar el tema de toda la app
    if (this.temaSeleccionado) {
      this.themeService.setTheme(this.temaSeleccionado.id);
    }
  }

  ngOnDestroy(): void {
    // Nos "desuscribimos" para limpiar y evitar fugas de memoria
    this.temaSubscription?.unsubscribe();
  }


}
