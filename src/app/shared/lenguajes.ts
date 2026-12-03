// src/app/shared/lenguajes.ts

/**
 * Nombre legible e icono de los lenguajes de los bloques de código (```ts → "TypeScript" con su logo).
 * Los logos son de Devicon (https://devicon.dev, licencia MIT), con sus colores de marca, y están en
 * src/assets/img/lenguajes/ (se sirven en img/lenguajes/).
 * Excepción: bash.svg no es de Devicon, es un icono propio de terminal (">_" verde), más reconocible.
 *
 * Para añadir un lenguaje: su fila aquí y, si tiene logo, el SVG en esa carpeta. Lo que no esté en la tabla sale
 * tal cual se escribió en el bloque, en mayúsculas, con un icono genérico.
 */
export interface Lenguaje {
  nombre: string;             // Nombre en la barra del bloque
  icono?: string;             // Logo en img/lenguajes/ (con sus colores)
  pi?: string;                // Si no hay logo: icono de PrimeIcons (por defecto, pi-code)
  invertirEnOscuro?: boolean; // Logo de un solo color oscuro: en el tema oscuro se pone en blanco para que se vea
}

const LENGUAJES: { alias: string[], lenguaje: Lenguaje }[] = [
  { alias: ['html', 'htm'], lenguaje: { nombre: 'HTML', icono: 'html.svg' } },
  { alias: ['css'], lenguaje: { nombre: 'CSS', icono: 'css.svg' } },
  { alias: ['scss', 'sass'], lenguaje: { nombre: 'SCSS', icono: 'scss.svg' } },
  { alias: ['js', 'javascript'], lenguaje: { nombre: 'JavaScript', icono: 'javascript.svg' } },
  { alias: ['ts', 'typescript'], lenguaje: { nombre: 'TypeScript', icono: 'typescript.svg' } },
  { alias: ['java'], lenguaje: { nombre: 'Java', icono: 'java.svg' } },
  { alias: ['py', 'python'], lenguaje: { nombre: 'Python', icono: 'python.svg' } },
  { alias: ['sql'], lenguaje: { nombre: 'SQL', pi: 'pi-database' } },
  { alias: ['sh', 'bash', 'shell', 'zsh'], lenguaje: { nombre: 'Bash', icono: 'bash.svg' } },
  { alias: ['ps1', 'powershell', 'pwsh'], lenguaje: { nombre: 'PowerShell', icono: 'powershell.svg' } },
  { alias: ['json'], lenguaje: { nombre: 'JSON', icono: 'json.svg', invertirEnOscuro: true } },
  { alias: ['md', 'markdown'], lenguaje: { nombre: 'Markdown', icono: 'markdown.svg', invertirEnOscuro: true } },
  { alias: ['yml', 'yaml'], lenguaje: { nombre: 'YAML', icono: 'yaml.svg' } },
  { alias: ['xml'], lenguaje: { nombre: 'XML', icono: 'xml.svg' } },
  { alias: ['http', 'https'], lenguaje: { nombre: 'HTTP', pi: 'pi-globe' } },
  { alias: ['url'], lenguaje: { nombre: 'URL', pi: 'pi-link' } },
  { alias: ['texto', 'text', 'plaintext', 'txt'], lenguaje: { nombre: 'Texto', pi: 'pi-align-left' } },
];

/** Nombre e icono del lenguaje de un bloque (el que se escribe tras ```). Sin lenguaje: "Código" */
export function datosLenguaje(clave: string): Lenguaje {
  const buscado = (clave ?? '').trim().toLowerCase();
  if (!buscado) return { nombre: 'Código' };
  return LENGUAJES.find(fila => fila.alias.includes(buscado))?.lenguaje ?? { nombre: buscado.toUpperCase() };
}
