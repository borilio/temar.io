// src/app/services/markdown.service.ts

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import MarkdownIt, { type MarkdownIt as Parser } from 'markdown-it';

// Plugins correctos
import katex from '@vscode/markdown-it-katex';
import hljs from 'highlight.js';
import githubAlerts from 'markdown-it-github-alerts';
import markdownItHighlightjs from 'markdown-it-highlightjs';
import tocDoneRight from 'markdown-it-toc-done-right';
import anchor from 'markdown-it-anchor';
import attrs from 'markdown-it-attrs';
import { widgets } from '../shared/widgets-markdown';
import { ConfigService } from './config.service';

@Injectable({
  providedIn: 'root'
})
export class MarkdownService {
  private mdParser: Parser;
  private retardoActivo: boolean; // Se configura en config.json > retardoCarga (si no está, true)
  /** Solo para calcular la dirección (id) de un título sin pintar todo el tema (ver anclaTitulo) */
  private parserTitulos: Parser;

  // Creamos una función 'slugify' consistente para crear los enlaces ancla a las secciones del documento
  // Convierte espacios a guiones y luego codifica de forma segura CUALQUIER caracter restante.
  private readonly slugify = (s: string) => encodeURIComponent(String(s).trim().toLowerCase().replace(/\s+/g, '-'));

  constructor(private http: HttpClient, private configService: ConfigService) {
    this.retardoActivo = this.configService.getRetardoCarga();
    const slugify = this.slugify;

    this.parserTitulos = new MarkdownIt({ html: true, linkify: true, typographer: true }).use(katex);

    // Cargamos la configuración básica
    this.mdParser = new MarkdownIt({
      html: true,
      linkify: true,
      typographer: true,
    });

    // Usamos el plugin correcto para las alertas [!TIP]
    this.mdParser.use(githubAlerts);

    // Usamos el plugin de highlight.js
    // "texto" y "url" no existen en highlight.js: se tratan como texto plano (sin colorear y sin aviso en consola)
    hljs.registerAliases(['texto', 'url'], { languageName: 'plaintext' });
    this.mdParser.use(markdownItHighlightjs, { hljs });

    // Usamos el plugin katex para las fórmulas
    this.mdParser.use(katex);

    // Usamos el plugin de anchor (hace que los enlaces internos de las cabeceras funcionen)
    this.mdParser.use(anchor, {
      slugify: slugify
    });

    // Usamos el generador de TOC (tabla de contenidos)
    this.mdParser.use(tocDoneRight, {
      slugify: slugify,
      listType: 'ul'
    });

    // Usamos el plugin que permite añadir atributos al markdown (usado para darle estilos a las imágenes)
    this.mdParser.use(attrs);

    // Widgets con la sintaxis ::: (todo su código está en shared/widgets-markdown.ts)
    this.mdParser.use(widgets);

    // Los enlaces externos (http/https) se abren en otra pestaña, para no perder el temario. Si el enlace ya trae
    // un target escrito a mano ({target="_self"}…), manda ese
    const abrirEnlace = this.mdParser.renderer.rules['link_open']
      ?? ((tokens, i, opciones, _env, yo) => yo.renderToken(tokens, i, opciones));
    this.mdParser.renderer.rules['link_open'] = (tokens, i, opciones, env, yo) => {
      const enlace = tokens[i];
      if (/^https?:\/\//i.test(String(enlace.attrGet('href') ?? '')) && !enlace.attrGet('target')) {
        enlace.attrSet('target', '_blank');
        enlace.attrSet('rel', 'noopener');
      }
      return abrirEnlace(tokens, i, opciones, env, yo);
    };

    // Cada bloque (párrafo, título, lista, código…) apunta en qué línea del .md empieza (data-linea, desde 0).
    // Sirve para "Ver código fuente": al cambiar de vista se va a la misma línea, y el índice salta también ahí
    // Nombre de archivo de un bloque de código (```ts app.component.ts): la segunda palabra tras ```, que sale en la
    // barra del bloque en lugar del nombre del lenguaje (code-header)
    this.mdParser.core.ruler.push('archivo_codigo', (estado: any) => {
      for (const token of estado.tokens) {
        const archivo = token.type === 'fence' ? token.info.trim().split(/\s+/)[1] : undefined;
        if (archivo) token.attrSet('data-archivo', archivo);
      }
    });

    this.mdParser.core.ruler.push('numerar_lineas', (estado: any) => {
      for (const token of estado.tokens) {
        if (token.block && token.map && token.nesting >= 0) token.attrSet('data-linea', String(token.map[0]));
      }
    });

    // Secciones plegables (preferencia del usuario; llega en el entorno del render): cada # de primer nivel abre un
    // <details class="seccion"> con el título en el <summary>, que se cierra antes del siguiente # o al final.
    // Lo de antes del primer # queda fuera (siempre visible). Solo si hay 2 # o más; la primera, abierta
    this.mdParser.core.ruler.push('secciones_plegables', (estado: any) => {
      if (!estado.env?.seccionesPlegables) return;
      const tokens: any[] = estado.tokens;
      const esSeccion = (token: any) => token.type === 'heading_open' && token.tag === 'h1' && token.level === 0;
      if (tokens.filter(esSeccion).length < 2) return;
      const html = (contenido: string) => {
        const token = new estado.Token('html_block', '', 0);
        token.content = contenido;
        return token;
      };
      const resultado: any[] = [];
      let abiertas = 0;
      for (let i = 0; i < tokens.length; i++) {
        if (esSeccion(tokens[i])) {
          if (abiertas) resultado.push(html('</details>\n'));
          resultado.push(html(`<details class="seccion"${abiertas ? '' : ' open'}>\n<summary>`),
            tokens[i], tokens[i + 1], tokens[i + 2], html('</summary>\n'));
          i += 2; // el título (heading_open, inline, heading_close) ya está dentro del <summary>
          abiertas++;
        } else {
          resultado.push(tokens[i]);
        }
      }
      if (abiertas) resultado.push(html('</details>\n'));
      estado.tokens = resultado;
    });
  }


  /**
   * La dirección (id) que tendrá un título al pintar el tema, calculada igual que markdown-it-anchor: el texto del
   * título ya procesado (comillas tipográficas, fórmulas fuera…) pasado por slugify. Sin el -1, -2… de los títulos
   * repetidos: eso lo añade quien la usa (la búsqueda global), contando los del tema.
   * @param titulo El texto del título tal como está en el .md, sin los #
   */
  anclaTitulo(titulo: string): string {
    const piezas = this.parserTitulos.parseInline(titulo, {})[0]?.children ?? [];
    const texto = piezas.filter(p => p.type === 'text' || p.type === 'code_inline').map(p => p.content).join('');
    return this.slugify(texto);
  }

  /**
   * Convierte un archivo Markdown (.md) a HTML usando markdown-it.
   * @param url Ruta relativa dentro de /assets/md/
   * @param conRetardo false: sin la espera de retardoCarga (al volver a pintar el tema abierto)
   * @returns HTML renderizado como string
   */
  async convertirMarkdownHTML(url: string, conRetardo = true): Promise<string> {
    // Obtenemos el contenido markdown
    const markdown = await firstValueFrom(this.http.get(url, { responseType: "text" }));

    // Usamos una función para arreglar posibles errores en las rutas
    const markdownConRutasCorregidas = this.convertirSintaxisImagen(markdown);

    // Traduce los títulos de las notas (github-alerts)
    const markdownTraducidoConRutasCorregidas = this.traduceAlerts(markdownConRutasCorregidas);

    //Añadimos un retardo artificial a la consulta, para probar barras de progreso
    if (this.retardoActivo && conRetardo) {
      await new Promise(resolve => setTimeout(resolve, 2000)); // 2 segundos de espera
    }

    // Los widgets automáticos (tablas y listas envueltas en su widget) y las secciones plegables se eligen en cada
    // render: pueden cambiar
    return this.mdParser.render(markdownTraducidoConRutasCorregidas, {
      widgetsAutomaticos: this.configService.widgetsAutomaticos,
      seccionesPlegables: this.configService.seccionesPlegables,
    });

  }

  /**
   * El .md en bruto, como un bloque de código con el resaltado de Markdown (para "Ver código fuente").
   * Sin retardo: el archivo ya se ha descargado antes para mostrar el tema.
   */
  async codigoFuenteHTML(url: string): Promise<string> {
    const markdown = await firstValueFrom(this.http.get(url, { responseType: "text" }));
    const resaltado = hljs.highlight(markdown, { language: 'markdown' }).value;
    // Cada línea en su span (para ir a una línea concreta)
    return `<pre><code class="hljs language-markdown">${this.partirEnLineas(resaltado)}</code></pre>`;
  }

  /**
   * Mete cada línea de un código ya resaltado en su <span class="linea" data-linea="n"> (n desde 0). Lo usan
   * "Ver código fuente" (para ir a una línea concreta) y el widget code con "numbered" (números de línea).
   * Un color puede abarcar varias líneas (p. ej. un comentario largo): se cierra al final de cada línea y se
   * reabre en la siguiente
   */
  partirEnLineas(resaltado: string): string {
    let abiertos: string[] = [];
    return resaltado.split('\n').map((linea, n) => {
      const inicio = abiertos.join('');
      for (const etiqueta of linea.match(/<span[^>]*>|<\/span>/g) ?? []) {
        if (etiqueta === '</span>') abiertos.pop(); else abiertos.push(etiqueta);
      }
      return `<span class="linea" data-linea="${n}">${inicio}${linea}${'</span>'.repeat(abiertos.length)}</span>`;
    }).join('\n');
  }

  // Función que limpia la url de las imágenes en url válidas
  private convertirSintaxisImagen(markdown: string): string {
    // Expresión regular mejorada para capturar URLs con y sin título.
    const regex = /!\[(.*?)\]\((.*?)(?:\s+"(.*?)"|)\)/g;

    return markdown.replace(
      regex,
      (match, altText, filePath, title) => {
        // 1. Reemplaza las barras invertidas por barras normales (en algunos casos en el temario los he visto)
        const normalizedPath = filePath.replace(/\\/g, '/');

        // 2. Codifica la URL (les añade %20 en los espacios y cosas parecidas)
        const encodedPath = encodeURI(normalizedPath);

        // 3. Vuelve a montar la cadena. Si hay título, lo incluye. por si hay este formato ![desc](url "title")
        const titlePart = title ? ` "${title}"` : '';

        return `![${altText}](${encodedPath}${titlePart})`;
      }
    );
  }

  /**
   * Modifica los títulos en español en las admonitions GitHub-style, añadiendo la traducción
   * Markdown-it permite añadir el texto del título justo después. Así que lo que hacemos es añadirlo siempre.
   * Ej.:  > [!note]        ->  > [!note] Nota
   */
  private traduceAlerts(src: string): string {
    return src
      .replace(/^(\s*>\s*\[!note\])\s*$/gim,      '$1 Nota')
      .replace(/^(\s*>\s*\[!tip\])\s*$/gim,       '$1 Consejo')
      .replace(/^(\s*>\s*\[!warning\])\s*$/gim,   '$1 Aviso')
      .replace(/^(\s*>\s*\[!caution\])\s*$/gim,   '$1 Precaución')
      .replace(/^(\s*>\s*\[!important\])\s*$/gim, '$1 Importante');
  }

}
