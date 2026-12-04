import { Component, OnInit, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter } from 'rxjs';
import { ConfigService } from './services/config.service';
import { Cabecera } from "./components/layout/cabecera/cabecera";
import { Pie } from './components/layout/pie/pie';
import { PRIMENG_IMPORTS } from './shared/primeng.imports';

@Component({
  selector: 'app-root',
  imports: [
    PRIMENG_IMPORTS,
    Cabecera,
    Pie,
    RouterModule
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('temar.io');


  private titleService = inject(Title);
  private configService = inject(ConfigService);
  private router = inject(Router);

  /** En un tema, el botón de volver arriba va en su barra flotante (contenido.html): el general se oculta */
  protected readonly enTema = signal(false);

  ngOnInit(): void {
    this.router.events.pipe(filter(evento => evento instanceof NavigationEnd))
      .subscribe(evento => this.enTema.set(evento.urlAfterRedirects.startsWith('/tema/')));
    this.actualizarMetaThemeColor();
    this.actualizarTituloPestana();
  }

  /**
   * Pone el título de la pestaña: "Temar.io - {nombreCurso}", o "Temar.io" si el curso no tiene nombre
   */
  private actualizarTituloPestana(): void {
    const nombre = this.configService.getNombreCurso();
    this.titleService.setTitle(nombre ? `Temar.io - ${nombre}` : 'Temar.io');
  }

  /**
   * Método que añade la etiqueta meta theme-color con el color primary establecido en los presets
   */
  private actualizarMetaThemeColor(): void {
    // Saca el valor del primary desde las variables CSS
    const primary = getComputedStyle(document.documentElement)
      .getPropertyValue('--p-primary-500')
      .trim();

    // Busca o crea la etiqueta meta del theme-color
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      document.head.appendChild(meta);
    }
    if (primary) {
      meta.setAttribute('content', primary);
    }
  }



}
