import { Component } from '@angular/core';
import { Temas } from "../temas/temas";
import { PRIMENG_IMPORTS } from '../../../shared/primeng.imports';
import { ConfigService } from '../../../services/config.service';
import { PreferenciasService } from '../../../services/preferencias.service';
import { PRESETS } from '../../../shared/presets-aura/preset-colores';

@Component({
  selector: 'app-config',
  imports: [
    PRIMENG_IMPORTS,
    Temas
  ],
  templateUrl: './config.html',
  styleUrl: './config.css'
})
export class Config {
  public devMode: boolean;

  /** Casillas de "Widgets automáticos": el widget y su nombre */
  public readonly widgetsAutomaticos = [
    { widget: 'table', nombre: 'Tablas' },
    { widget: 'list', nombre: 'Listas' },
  ];

  /** Selector de presets (config.json > selectorPresets): todos los de preset-colores.ts, sin "MiPreset" delante,
   *  con su tono 500 para el cuadrito de muestra */
  public readonly presets = Object.entries(PRESETS).map(([id, preset]) => ({
    id,
    nombre: id.replace(/^MiPreset/, ''),
    color: (preset as any).semantic?.primary?.[500] ?? 'transparent'
  })).sort((a, b) => tono(a.color) - tono(b.color)); // Juntos por tonos (rojos, naranjas… rosas; grises al final)

  constructor(public configService: ConfigService, public preferencias: PreferenciasService){
    this.devMode = this.configService.isDevMode();
  }

}

/** Tono (0-360) de un color #rrggbb, para ordenar los presets por color. Los grises (casi sin color) van al final */
function tono(hex: string): number {
  const valor = parseInt(hex.replace('#', ''), 16);
  if (isNaN(valor)) return 1000;
  const r = (valor >> 16 & 255) / 255, g = (valor >> 8 & 255) / 255, b = (valor & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (d < 0.15) return 500 + max; // gris: al final, de oscuro a claro
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}
