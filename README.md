# Temar.io

![Angular](https://img.shields.io/badge/Angular-21-DD0031?logo=angular&logoColor=white)
![PrimeNG](https://img.shields.io/badge/PrimeNG-21-0F766E)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?logo=bootstrap&logoColor=white)
![markdown-it](https://img.shields.io/badge/markdown--it-15-000000?logo=markdown&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-5FA04E?logo=nodedotjs&logoColor=white)

Visor de temarios en Markdown. Cada curso está en su propio repo, con solo su contenido (JSON, Markdown e imágenes), y se "enchufa" en la app para mostrarlo.

- Demo (este repo, con el curso `contenido-demo`): <https://temario-demo.netlify.app>
- Cómo crear un curso: [contenido-demo/temario/crear-un-curso.md](contenido-demo/temario/crear-un-curso.md) (también en la web del demo, bloque "Documentación")
- Widgets disponibles en los `.md`: [contenido-demo/temario/widgets.md](contenido-demo/temario/widgets.md) (se ven bien en la web del demo, tema "Widgets")

---

## 1. Ponerla en marcha

### Instalar y arrancar

La app necesita siempre un curso enchufado para arrancar. Recién clonada no tiene ninguno, así que la primera vez, debemos enchufar el curso demo (que viene dentro del repo) antes de poder arrancar la app:

```bash
mkdir mi-carpeta && cd mi-carpeta
git clone https://github.com/borilio/temar.io.git
cd temar.io
npm install
npm run curso demo          # enchufa el curso demo
npm start                   # arranca la app (http://localhost:4200)
```

> [!IMPORTANT]
>
> Una vez “enchufado”, ya podemos arrancar la app de Angular con `npm start` y se mostrará la app temar.io con el contenido de demo.

### Ver otros cursos

`npm run curso` abre una herramienta en la terminal (↑ ↓ e Intro) con los cursos que ya tienes en el equipo y los que solo están en GitHub. Desde ahí se descarga el que necesites y se enchufa. Cómo funciona por dentro: apartado [2. Scripts](#2-scripts).

---

## 2. Scripts

### `npm run curso` — enchufar cursos

![Captura de Temar.io CLI](docs/img/selector-cursos.png)

"Enchufar" un curso es decirle a la app qué curso mostrar. El script crea la carpeta `contenido` de la app como un enlace (junction en Windows) a la carpeta del curso; la app solo lee `contenido`. Está en `.gitignore`.

Los cursos que descarga los clona dentro de una carpeta `cursos/` que crea **al lado** de la app (no dentro):

```text
mi-carpeta/
  temar.io/      ← este repo
  cursos/        ← la crea el script: un repo por curso descargado
```

Los cursos que ofrece para descargar salen de una lista: ver [Lista de cursos](#lista-de-cursos-listado-cursosmjs).

El curso enchufado se queda guardado (no hay que volver a enchufarlo cada vez) y se puede cambiar con `npm start` en marcha, sin reiniciar.

| Comando | Qué hace |
|---|---|
| `npm run curso` | Menú para elegir curso (↑ ↓, Intro, Esc). Muestra los cursos del equipo y los que solo están en GitHub, con opción de descargarlos. |
| `npm run curso <carpeta>` | Enchufa `cursos/<carpeta>`. Si está en el listado y no se ha descargado, ofrece clonarlo. |
| `npm run curso <ruta>` | Enchufa el curso de esa ruta (si empieza por `.` o lleva `/` o `\`). |
| `npm run curso demo` | Vuelve al curso demo (también `desenchufar`). |
| `npm run curso descargar` | Clona todos los cursos del listado que falten (no cambia el enchufado). |
| `npm run curso ayuda` | Muestra la ayuda. |

- El enlace guarda la ruta completa: si mueves o renombras carpetas, vuelve a enchufar.
- **No borres `contenido` a mano** (en PowerShell, `Remove-Item -Recurse` podría borrar el curso real). El script se niega a tocarla si es una carpeta de verdad.
- Los comandos van sin guiones a propósito: npm se come los `-x` y `--x`.
- En VS Code, abre `mi-carpeta` con un `.vscode/settings.json` que contenga `{ "git.repositoryScanMaxDepth": 2 }`, para que el panel de git muestre la app y cada curso como repos separados.

### Lista de cursos (`listado-cursos.mjs`)

Los cursos que `npm run curso` ofrece para descargar están apuntados **a mano** en `scripts/listado-cursos.mjs`. Cada uno con la carpeta que tendrá dentro de `cursos/` y la URL de su repo:

```javascript
export default [
  {
    carpeta: 'sqlite',
    repo: 'https://github.com/borilio/curso-sqlite.git',
  },
  // …
];
```

**Al publicar un curso nuevo en GitHub, añádelo aquí**: si no, en otro equipo no saldrá para descargarlo.

- El selector junta esta lista con lo que ya haya en `cursos/`: los de la lista que no tienes salen en "Solo en GitHub", y los de `cursos/` que no están en la lista salen igual, marcados como "no está en GitHub".
- El nombre que se ve en el selector no se apunta aquí: se lee del `config.json` de cada curso (`nombreCurso`).
- Pueden ir repos privados: solo los podrás clonar tú, con tu sesión de GitHub. La URL se ve (la app es pública), pero su contenido no.
- El archivo es de la app: el cambio se sube con un commit de `temar.io`.

### `npm run comprimir` — comprimir imágenes

Comprime todas las imágenes de un curso, para que el repo y la web pesen menos. Antes de cambiar nada, pregunta si aplicar la compresión, y solo sustituye las imágenes que quedan más pequeñas.

![Ejemplo de Script para comprimir imágenes de un curso completo](docs/img/comprimir.png)

```bash
npm run comprimir sqlite        # el nombre de su carpeta en cursos/, una ruta o demo
```

- Mismo nombre y formato. PNG con paleta (~70 % menos), GIF animados conservando duración y bucle, JPG con mozjpeg. WebP y SVG no se tocan.
- Comprime **antes del primer commit** de un curso: si no, los originales se quedan para siempre en el historial de git.
- Recomprimir algo ya comprimido apenas ahorra y puede bajar la calidad (el resumen lo avisa).
- Usa **sharp-cli instalado de forma global** (no es dependencia de la app). Si falta, el script ofrece instalarlo: `npm install -g sharp-cli@6`.

---

## 3. Qué hace la app

Todo esto funciona con cualquier curso enchufado. Lo que se configura por curso está en la [guía de cursos](contenido-demo/temario/crear-un-curso.md).

### Navegación

- **Índice del curso** con bloques y temas (botones con imagen, emoji o icono). Los bloques se pueden plegar.
- **Menú "Contenidos"** en la barra de navegación, agrupado por bloques o seguido.
- **Anterior / siguiente** en la cabecera y el pie de cada tema, y con las flechas ← → del teclado. En pantallas medianas el título se corta con "…"; en el móvil, solo la flecha.
- **Temas en construcción, deshabilitados u ocultos**, según el `temario.json`: con su pantalla propia en lugar del contenido.

### Página del tema

- **Índice lateral** (si el `.md` tiene `[TOC]`): botón flotante de la brújula o `Ctrl+I`. Buscador y marca de "estás aquí". En pantallas anchas (≥ 1200 px) puede quedarse **fijo a la izquierda**.
- **Cabecera y pie** con el color del curso y un patrón decorativo propio de cada tema (siempre el mismo para el mismo tema).
- **Bloques de código** con resaltado (todos los lenguajes de highlight.js), cabecera con el lenguaje y botón de copiar.
- **Markdown ampliado:** notas `> [!note]` (y `tip`, `important`, `warning`, `caution`, con el título en español), fórmulas con KaTeX, atributos `{.clase}`, imágenes ampliables al pulsar (`{.img-preview}`) o en línea con el texto (`{.img-inline}`).
- **Widgets** con la sintaxis `::: nombre modificadores … :::`: alert, stepper, desplegable, lista de tareas, pestañas, vídeo de YouTube, jumbotron, rejilla de imágenes y botón. Documentados con ejemplos en el tema "Widgets" del demo.
- **Al recargar** (F5 o al guardar el `.md`) se vuelve a la misma posición.
- **"Ver código fuente"**: muestra el `.md` en bruto del tema, manteniendo la posición y con el índice funcionando. Solo si el curso lo permite (`permitirCodigoFuente`) y tras un truco: **7 toques seguidos en el título del tema**. Aparece un botón flotante `</>` abajo a la derecha; dura mientras la pestaña esté abierta.

### Configuración y otras páginas

- **Ventana de configuración** (barra de navegación): tema visual, índice fijo, el panel plegado **Accesibilidad** (opciones para leer con más comodidad; las que tienen atributo en el `config.json` parten de él) y "Restaurar". Con `devMode`, además, el panel **Labs**: opciones que un alumno no necesita, como los widgets automáticos (tablas y listas con el estilo de su widget sin escribir `:::`; por defecto, lo del `config.json > widgetsAutomaticos`) o las ligaduras de la fuente.
- **Preferencias:** por defecto **no se guardan** (aulas con ordenadores compartidos: la app arranca siempre igual). Con `guardarPreferencias: true` se guardan en el navegador.
- **Temas visuales:** una selección de temas claros y oscuros, elegibles en la ventana de configuración.
- **Acerca de** (con la versión de la app), **Enlaces externos** y **Eventos** (fechas del curso), que se activan en el `config.json`, y **Compartir curso** (`/qr`): QR animado para abrir el curso en el móvil, o el `img/qrcode.png` del curso si existe.
- **Caducidad:** a partir de una fecha, la página de "curso cerrado" (con aviso unos días antes).

---

## 4. Versiones y despliegue

### Sacar una versión nueva

1. En `package.json`, cambia `version` (por ejemplo `0.4.0b`), `codename` (el nombre de la versión) y `date` (`AAAA-MM-DD`).
2. Haz commit y push de `temar.io` con ese cambio. El demo se publica y en su "Acerca de" ya sale la versión nueva.
3. Crea el tag de la versión (`v` + la versión) y súbelo. El tag no es otro commit: es una etiqueta que se pone al último commit, el del cambio de versión. Se sube aparte porque el push normal no sube los tags:

   ```bash
   git tag -a v0.4.0b -m "Descripción de la versión"
   git push origin v0.4.0b
   ```

4. Cada curso elige la versión de la app en `TEMARIO_VERSION`, dentro de su `netlify.toml`, y la coge al hacer push del curso:

   ```toml
   # netlify.toml de cada curso (una de las dos líneas)
   TEMARIO_VERSION = "v0.4.0b"   # anclado a esa versión: no cambia aunque saques versiones nuevas
   TEMARIO_VERSION = "master"    # siempre la última versión de la app
   ```

### Cómo se publica

Cada curso está en **su propio repo** de GitHub, separado de la app, y tiene **su propio sitio** en Netlify. En su repo hay un archivo `netlify.toml` que le dice a Netlify cómo construir la web del curso cada vez que se hace push:

1. Descarga esta app (`temar.io`) en la versión de `TEMARIO_VERSION` (ver el paso 4 de arriba).
2. Le enchufa el curso, igual que `npm run curso` en local.
3. Construye la app y publica el resultado.

Lo único que se suele tocar de ese archivo es `TEMARIO_VERSION` (más detalles en la [guía de cursos](contenido-demo/temario/crear-un-curso.md)):

```toml
[build.environment]
  TEMARIO_REPO = "https://github.com/borilio/temar.io.git"   # de dónde se descarga la app
  TEMARIO_VERSION = "master"                                  # qué versión de la app (master o un tag)
```

Así, el repo del curso solo guarda contenido, y la app se coge de aquí al construir. El demo funciona igual: este repo también tiene su `netlify.toml`, que enchufa `contenido-demo` y construye.

- **Push a un curso:** se publica ese curso, con la versión de la app que diga su `TEMARIO_VERSION`.
- **Push a la app:** solo se publica el demo. **No reconstruye ningún curso**: los que usan `master` cogen la app nueva en su siguiente push o con *Trigger deploy* en su sitio de Netlify.
- **Este repo tiene que ser público**, porque Netlify lo descarga al construir cada curso. Los repos de los cursos pueden ser privados.

---

## 5. Modificar la app

### Estructura de carpetas

```text
temar.io/
├── contenido/              ← enlace al curso enchufado (no está en git)
├── contenido-demo/         ← curso demo
├── docs/                   ← guía de cursos e imágenes del README
├── scripts/                ← curso, comprimir y listado de cursos
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── layout/     ← barra, pie, configuración…
│   │   │   └── pages/      ← índice, tema, acerca de, QR…
│   │   ├── guards/         ← caducidad
│   │   ├── models/         ← forma de config.json y temario.json
│   │   ├── services/       ← configuración, temario, Markdown…
│   │   ├── shared/         ← temas visuales, presets, widgets…
│   │   ├── app.config.ts   ← arranque (preset de color)
│   │   └── app.routes.ts   ← rutas
│   ├── assets/
│   │   ├── img/            ← imágenes de la app
│   │   └── themes/         ← CSS de los temas visuales
│   └── styles.css          ← estilos globales
├── angular.json            ← build
└── netlify.toml            ← despliegue del demo
```

### Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Lectura del curso enchufado | `src/app/shared/constantes.ts` importa `contenido/json/config.json` y `temario.json` |
| Valores por defecto del `config.json` | `src/app/models/config.model.ts` (comentados) y `src/app/services/config.service.ts` |
| Bloques y temas (estado, anterior/siguiente) | `src/app/services/temario.service.ts` |
| Markdown (plugins de markdown-it) | `src/app/services/markdown.service.ts` |
| Widgets: sintaxis `:::` y HTML que generan | `src/app/shared/widgets-markdown.ts` |
| Widgets: aspecto | `src/app/components/pages/contenido/widgets.css` (estilos **globales**, en `angular.json`) |
| Página del tema (índice, navegación, widgets interactivos, código fuente…) | `src/app/components/pages/contenido/` |
| Preferencias del usuario | `src/app/services/preferencias.service.ts` |
| Catálogo de temas visuales | `src/app/shared/temas.ts` |
| Presets de color | `src/app/shared/presets-aura/preset-colores.ts` |
| Caducidad | `src/app/guards/caducidad.guard.ts` |
| Imágenes propias de la app (en construcción, no existe, no disponible…) | `src/assets/img/` (se sustituyen por otras con el mismo nombre) |

### Componentes de PrimeNG

Todos los módulos de PrimeNG que se usan están en `src/app/shared/primeng.imports.ts`. Para usar uno nuevo:

1. Añade su import y su módulo a `PRIMENG_IMPORTS` en ese archivo.
2. En el componente, importa `PRIMENG_IMPORTS` en su `imports: [...]`.

### Añadir un tema visual

Un tema visual es la combinación de dos CSS que ya están en la app: uno para el contenido (`src/assets/themes/markdown/`) y otro para los bloques de código (`src/assets/themes/highlight/`). Para crear uno, basta con añadirlo a `CATALOGO_TEMAS` en `src/app/shared/temas.ts`:

```typescript
{
    id: "mi-tema",                             // el que se usa en el config.json
    name: "Mi tema",                           // el nombre en el selector
    baseMode: "dark",                          // la interfaz, en "light" o "dark"
    markdownThemeFile: "typora-dark.css",
    highlightThemeFile: "monokai.css"
}
```

Ya sale en el selector de todos los cursos (o solo en los que lo incluyan en `temasDisponibles`).

Si quieres un CSS que no está en esas carpetas:

- **De código:** highlight.js trae más de 160 estilos en `node_modules/highlight.js/styles/`. Copia el que quieras a `src/assets/themes/highlight/`.
- **De contenido:** crea el tuyo en `src/assets/themes/markdown/`, con todas sus reglas dentro de `.markdown-body`.
  - **Sin márgenes entre elementos** (títulos, párrafos, listas, tablas, código…): el espaciado vertical es común a todos los temas y está en `contenido-md.css` (bloque "ESPACIO VERTICAL Y TÍTULOS"). El tema solo pone colores, fuentes y adornos.
  - **El aspecto común de los elementos** también está en `contenido-md.css`. Un tema lo cambia con las variables `--…` que ese archivo define, puestas en `.markdown-body`, o con reglas `div.markdown-body …`, que pesan más (como HUD y Retro Gaming).

### Añadir un preset de color

Un preset es el color principal de la app (barra, botones, cabecera de los temas, widgets…). Cada curso elige uno en su `config.json` (`"preset": "MiPresetTeal"`). Ya hay bastantes a elegien `src/app/shared/presets-aura/preset-colores.ts`; para crear otro:

1. **Crea el preset** en ese archivo, con `definePreset(Aura, …)`. Es una escala de 11 tonos del mismo color, del 50 (muy claro) al 950 (muy oscuro); el **500 es el color principal**:

   ```typescript
   export const MiPresetTurquesa = definePreset(Aura, {
       semantic: {
           primary: {
               50: '#e0fcf9',   // muy claro
               100: '#b3f7ef',
               200: '#80f2e5',
               300: '#4deedb',
               400: '#1ae9d1',
               500: '#00cfb7',  // color principal
               600: '#00a393',
               700: '#00776f',
               800: '#004b4b',
               900: '#002f2f',
               950: '#001a1a'   // muy oscuro
           }
       }
   });
   ```

   Lo más cómodo: elige el color del 500 y pide a una IA que te genere la escala completa con este formato.

2. **Añádelo al objeto `PRESETS`**, al final del mismo archivo. La app solo conoce los presets que están aquí:

   ```typescript
   export const PRESETS = {
     MiPresetLight,
     MiPresetBlue,
     // …
     MiPresetNeon,
     MiPresetTurquesa   // ← el nuevo
   };
   ```

3. **Úsalo en el `config.json`** del curso que quieras:

   ```json
   "preset": "MiPresetTurquesa"
   ```

   No hay que tocar nada más: `src/app/app.config.ts` carga el preset que diga el `config.json` (y si el nombre no existe en `PRESETS`, usa `MiPresetIndigo`).

### Crear un widget nuevo

- Si es solo aspecto: su CSS en `widgets.css` (con `.markdown-body [data-widget="nombre"]` delante). La sintaxis `::: nombre` ya funciona para cualquier nombre.
- Si necesita generar HTML propio: una función en `widgets-markdown.ts`.
- Si necesita responder al ratón: en `contenido.ts` (como pestañas, tareas o el rótulo del jumbotron).
- Para que se aplique solo a un elemento de Markdown (widgets automáticos, como `table` y `list`): una fila en `AUTOMATICOS` de `widgets-markdown.ts` (tipo de token de markdown-it → widget) y su casilla en `components/layout/config/config.ts`.
- Documéntalo con ejemplos en `contenido-demo/temario/widgets.md`.

### Build y dependencias

- **No actualizar a PrimeNG 22 ni a primeicons 8**: dejan la licencia MIT (piden una clave anual; sin ella muestran un aviso). Angular 22 pide TypeScript 6 y Node ≥ 22.22.3.
