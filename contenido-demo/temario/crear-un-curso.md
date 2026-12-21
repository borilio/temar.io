[TOC]

# Crear un curso para Temar.io

Un curso es **solo contenido** (JSON, Markdown e imágenes) en su propio repo. La app `temar.io` es común a todos: se le "enchufa" un curso y lo muestra.

Se parte siempre de la **plantilla**, el repo [`curso-plantilla`](https://github.com/borilio/curso-plantilla) (marcado en GitHub como plantilla): un curso de ejemplo con todos los archivos que hacen falta, los JSON con **todos los atributos posibles** e imágenes de muestra.

## 1. Crear el curso

Primero se monta el curso (repo y carpeta), después se prepara su estructura y se publica, y a partir de ahí solo queda escribir los temas.

> [!important]
>
> Antes de crear un curso hay que tener la app `temar.io` en el equipo. Si aún no la tienes, clónala y ponla en marcha como se explica en el [README de la app](https://github.com/borilio/temar.io#1-ponerla-en-marcha). Los cursos van en una carpeta `cursos/` **al lado** de la app. Se crea sola al descargar algún curso con `npm run curso`; si solo has clonado la app para crear un curso nuevo (sin descargar ninguno), no existirá todavía y tendrás que crearla a mano:
>
> ```text
> mi-carpeta/
> ├── temar.io/       ← la app
> └── cursos/         ← un repo por curso
>     └── mi-curso/
> ```

### Montar el curso

1. En GitHub, abre [`curso-plantilla`](https://github.com/borilio/curso-plantilla) y pulsa **Use this template → Create a new repository**. Llámalo `curso-<carpeta>` (apartado "Repositorio git del curso") y elige público o privado. El repo nuevo no tiene ninguna relación con la plantilla: no se puede modificar por error.
2. Clónalo dentro de `cursos/`, con el nombre de la carpeta del curso (en minúsculas y sin espacios ni tildes):

   ```bash
   cd cursos
   git clone https://github.com/borilio/curso-mi-curso.git mi-curso
   ```

3. Añade el curso a `temar.io/scripts/listado-cursos.mjs`, para que `npm run curso` lo ofrezca para descargar en otros equipos:

   ```js listado-cursos.mjs
   {
     carpeta: 'mi-curso',
     repo: 'https://github.com/borilio/curso-mi-curso.git',
   },
   ```

   Este archivo es del repo de la app: haz commit y push en `temar.io`.

### Preparar el curso

1. Edita `json/config.json`. Como mínimo, cambia `nombreCurso`, `preset` y `caducidad` (apartado "Referencia de `config.json`").
2. Edita `json/temario.json` con el título del curso, los bloques y los temas (apartado "Referencia de `temario.json`"). Los temas que aún no tengan contenido pueden ir en construcción.
3. Sustituye las imágenes de muestra de `img/` (`banner.png`, `logo1.png`…) por las del curso **con el mismo nombre**: así no hay que tocar los JSON. Si no las quieres, bórralas y quita sus referencias (`img` del `temario.json`, `logos` del `config.json`).
4. Completa el `README.md`: nombre del curso, dirección de su web y notas.
5. Con la estructura lista, haz commit y push, y crea su web en Netlify (apartado "Despliegue en Netlify"). Desde ese momento, **cada push al curso lo publica**.

### Escribir los temas

Ya solo queda escribir los `.md` de los temas en `temario/` (apartado "Escribir los temas"): editar, probar en local (apartado "Probarlo en local") y hacer commit y push (apartado "Repositorio git del curso").

## 2. Probarlo en local

Desde la carpeta de la app (`temar.io/`):

```bash
npm run curso mi-curso    # enchufa el curso (se queda guardado)
npm start                 # arranca la app con el curso enchufado
```

- `npm run curso` sin nada abre el menú con todos los cursos (↑ ↓ e Intro).
- Se puede cambiar de curso con la app arrancada, sin reiniciar `npm start`.
- **Al guardar un `.md`** (por ejemplo, desde Typora), la página se recarga sola y vuelve al mismo sitio del tema. Pulsar F5 también vuelve al mismo sitio.
- **Mientras editas:** pon `"retardoCarga": false` en el `config.json` para quitar los 2 s de la pantalla de carga. Vuelve a poner `retardoCarga` a `true` antes del push.

## 3. Estructura de carpetas

```text
mi-curso/
├── json/
│   ├── config.json            ← configuración del curso
│   └── temario.json           ← bloques y temas
├── temario/
│   ├── 01-primer-tema.md      ← contenidos (un archivo por tema)
│   ├── 02-segundo-tema.md
│   └── img/                   ← imágenes de los .md
│       ├── 01-primer-tema/
│       └── 02-segundo-tema/
├── img/                       ← logos e imágenes generales (banner, logos del pie, QR...)
├── descargas/                 ← (opcional) archivos para descargar: apartado "Descargas"
├── netlify.toml               ← cómo construir la web en Netlify: apartado "Despliegue en Netlify"
└── README.md
```

**Rutas de las imágenes:** `temario/img/` e `img/` se publican las dos en la misma ruta, `img/`:

- En un `.md`, `![texto](img/02-segundo-tema/imagen.png)` apunta a `temario/img/02-segundo-tema/imagen.png`.
- En los JSON, `"img": "img/logo1.png"` apunta a `img/logo1.png`.

Guarda las imágenes de cada tema en una subcarpeta con el nombre del tema. 

> [!CAUTION]
>
> **No repitas nombres** entre `img/` y `temario/img/`: acaban en la misma ruta y uno pisa al otro.

> [!TIP]
>
> **Nombres de archivos y carpetas:** sin espacios ni tildes, con el formato `NN-nombre` (`01-introduccion.md`).

**Typora:** configúralo para que, al pegar una imagen, la copie a `./img/${filename}`. Así queda en `temario/img/` con la ruta correcta.

## 4. Escribir los temas

Cada tema es un `.md` normal (Markdown con fórmulas, tablas, código...). Además:

- **Índice del tema:** pon `[TOC]` al principio del `.md`. La app no lo pinta en el texto: con él construye el índice lateral (botón flotante, o `Ctrl+I`) y el índice fijo a la izquierda en pantallas anchas. Sin `[TOC]`, el tema no tiene índice.
- **Widgets:** la app añade al Markdown sus propios widgets. La guía completa, con ejemplos y su código, es el tema "Widgets" del curso demo (`contenido-demo/temario/widgets.md`). Todo lo demás de Markdown está en el tema principal del demo (`demo.md`).
- **Widgets automáticos:** con `widgetsAutomaticos` (apartado "Referencia de `config.json`"), las tablas y listas sueltas se ven con el estilo de su widget sin escribir `:::`. Para una que deba verse normal, `::: none`. Detalles en el apartado "Widgets automáticos" de `widgets.md`.
- **Ver el `.md` en bruto ("Ver código fuente"):** con `"permitirCodigoFuente": true`, al pulsar 7 veces seguidas en el título de un tema aparece un botón `</>` abajo a la derecha. Ese botón alterna entre la vista normal y el Markdown en bruto. Sirve para enseñar en clase cómo está escrito algo.

## 5. Referencia de `config.json`

El `config.json` configura **cómo se comporta y cómo se ve la app** con este curso: nombre, color, temas visuales, opciones de la ventana de configuración, logos, enlaces externos, eventos y caducidad. No dice nada del contenido.

**Todos los campos son opcionales:** si falta alguno, se usa el valor por defecto. La plantilla los trae todos.

```json config.json
{
    "nombreCurso": "Mi curso",
    "preset": "MiPresetTeal",
    "defaultThemeId": "aula-dark",
    "temasDisponibles": ["aula-dark", "aula-light", "hud"],
    "guardarPreferencias": false,
    "widgetsAutomaticos": ["table", "list"],
    "seccionesPlegables": false,
    "data": {
        "copyright": "",
        "logos": [
            { "img": "img/logo1.png", "link": "https://www.ejemplo.com", "alt": "Logo del centro" }
        ]
    },
    "enlacesExternos": {
        "mostrar": true,
        "texto": "Enlaces que usaremos durante el curso.",
        "enlaces": [
            { "icon": "pi pi-folder-open", "desc": "Carpeta de materiales", "href": "https://www.ejemplo.com" }
        ]
    },
    "eventos": {
        "mostrar": true,
        "mostrarContadorEnBarra": true,
        "texto": "Fechas importantes del curso.",
        "lista": [
            {
                "titulo": "Examen final",
                "fecha": "2027-06-15",
                "hora": "10:00",
                "horaFin": "12:00",
                "descripcion": "Trae el portátil cargado.",
                "icon": "pi pi-pencil",
                "enlaces": [
                    { "desc": "Temario del examen", "href": "https://www.ejemplo.com", "icon": "pi pi-file" }
                ]
            },
            { "titulo": "Fin de curso", "fecha": "2027-06-30" }
        ]
    },
    "caducidad": {
        "fecha": "2027-06-30",
        "aviso": 30,
        "mensajeAviso": "Los contenidos de este curso se cerrarán próximamente.",
        "mensajeCerrado": "Lo sentimos, este curso ya no está disponible."
    }
}
```

### Opciones generales

| Campo | Por defecto | Qué hace |
|---|---|---|
| `nombreCurso` | sin nombre | Nombre en la pestaña del navegador (`Temar.io - {nombreCurso}`) y en la página del QR. |
| `preset` | `MiPresetIndigo` | Color principal de la app. Ver [presets](#presets-de-color). |
| `selectorPresets` | `false` | Si vale `true`, la ventana de configuración muestra un selector para probar en vivo los presets de color. Pensado para probar colores (lo usa el demo); se guarda como las demás preferencias y "Restaurar" vuelve al `preset` del curso. |
| `defaultThemeId` | el primero de `temasDisponibles` | Tema visual con el que se abre el curso. |
| `temasDisponibles` | todos | Sin poner o vacía (`[]`): todos los temas. Para limitarlos, sus ids en el orden del selector. Ver [temas visuales](#temas-visuales). |
| `mostrarLigadurasFuentes` | `true` | Ligaduras en la fuente del código (`=>` o `!=` dibujados como un solo símbolo). |
| `devMode` | `false` | `true` muestra el panel "Labs" en la ventana de configuración, con opciones avanzadas. Con `false`, la ventana queda más sencilla (para cursos en los que esas opciones no aportan nada). |
| `permitirCodigoFuente` | `false` | `true` permite activar "Ver código fuente" con los 7 toques (apartado "Escribir los temas"). |
| `guardarPreferencias` | `false` | `true` guarda en el navegador las preferencias que el usuario cambie en la ventana de configuración. Con `false`, la app arranca siempre igual (mejor en aulas con ordenadores compartidos). |
| `retardoCarga` | `true` | Pantalla de carga de 2 s al abrir cada tema. `false` mientras se edita (apartado "Probarlo en local"). |
| `widgetsAutomaticos` | ninguno | Widgets que se aplican solos, sin escribir `:::`: `"table"` (todas las tablas sueltas) y `"list"` (todas las listas sueltas). Por ejemplo `["table", "list"]`. El usuario puede cambiarlo en la ventana de configuración (panel "Labs", solo con `devMode`). |
| `seccionesPlegables` | `false` | `true`: cada `#` del tema se muestra plegado y se abre al pulsar su título (solo en los temas con dos `#` o más). Útil sobre todo en cursos que no guardan las preferencias. El usuario puede cambiarlo en la ventana de configuración (panel "Accesibilidad"). |
| `data.copyright` | sin texto | Texto adicional en "Acerca de". |
| `data.logos[]` | sin logos | Logos del pie de página. Cada uno con `img` (ruta `img/...`, 50 px de alto como máximo), `link` (se abre en otra pestaña) y `alt`. |

### Enlaces externos

Los enlaces de la página "Enlaces". Van dentro de `enlacesExternos`:

| Campo | Por defecto | Qué hace |
|---|---|---|
| `mostrar` | `false` | `true` muestra "Enlaces" en la barra. Con `false` no aparece, aunque haya enlaces en la lista. |
| `texto` | sin texto | Introducción de la página "Enlaces". |
| `enlaces[]` | sin enlaces | Lista de enlaces (campos en la tabla siguiente). |

Cada enlace de `enlaces[]`:

| Campo | ¿Obligatorio? | Qué hace |
|---|---|---|
| `icon` | Sí | Icono de PrimeIcons, por ejemplo `"pi pi-envelope"`. |
| `desc` | Sí | Texto del enlace. |
| `href` | Sí | Dirección (`https://...`, `mailto:...` o `descargas/...`). Vacía: el enlace sale deshabilitado. |
| `descLarga` | No | Tooltip al dejar el ratón encima. |
| `botonText` | No | Texto del botón (por defecto, `Abrir`). |
| `botonIcon` | No | Icono del botón (por defecto, `pi pi-external-link`). |
| `disabled` | No | `true` muestra el enlace deshabilitado. |
| `desde` | No | Fecha `AAAA-MM-DD`. Antes de ese día, el enlace sale deshabilitado con el aviso "Disponible a partir del…". |
| `hasta` | No | Fecha `AAAA-MM-DD`, último día en que se puede usar. Después, sale deshabilitado con el aviso "Ya no está disponible". |

> [!CAUTION]
>
> `disabled`, `desde` y `hasta` solo ocultan el botón: **no protegen nada**. La dirección del enlace va dentro del código de la web (cualquiera la encuentra con F12, aunque el botón esté deshabilitado) y las fechas son las del equipo del alumno (basta con cambiarla). Sirven para ordenar el curso sin tener que hacer push en cada fecha.
>
> Nada que un alumno no deba ver puede ir en `config.json` (ni en un `.md`). Para un examen o una entrega, las fechas de apertura y cierre se ponen en el destino (Moodle, Google Forms, Microsoft Forms…): ahí las controla el servidor.

### Eventos

Las fechas importantes del curso, en la página "Eventos". Van dentro de `eventos`:

| Campo | Por defecto | Qué hace |
|---|---|---|
| `mostrar` | `false` | `true` muestra "Eventos" en la barra. Con `false` no aparece, aunque haya eventos en la lista. |
| `mostrarContadorEnBarra` | `false` | `true` muestra en la barra, junto a "Eventos", cuántos quedan por llegar. |
| `texto` | sin texto | Introducción de la página "Eventos". |
| `lista[]` | sin eventos | Lista de eventos (campos en la tabla siguiente). |

Cada evento de `lista[]`:

| Campo | ¿Obligatorio? | Qué hace |
|---|---|---|
| `titulo` | Sí | Nombre del evento. |
| `fecha` | Sí | Día del evento (`AAAA-MM-DD`). Con otro formato, el evento no se muestra. |
| `hora` | No | Hora de inicio (`HH:MM`). Sin ella, el evento es de todo el día. |
| `horaFin` | No | Hora de fin (`HH:MM`). Sin ella, en el calendario dura 1 hora. |
| `descripcion` | No | Texto del evento. |
| `icon` | No | Icono de PrimeIcons (por defecto, `pi pi-calendar`). |
| `enlaces[]` | No | Enlaces del evento. Cada uno con `desc`, `href` y, si se quiere, `icon`. |

Se ordenan solos por fecha, y los que ya han pasado se muestran aparte. El alumno puede añadir los próximos a su calendario personal.

### Caducidad

El cierre del curso. Va dentro de `caducidad`:

| Campo | Por defecto | Qué hace |
|---|---|---|
| `fecha` | no caduca | Fecha de cierre (`AAAA-MM-DD`). Desde ese día se muestra la página de "curso cerrado". |
| `aviso` | `30` | Cuántos días antes del cierre empieza a salir el aviso. |
| `mensajeAviso` | uno genérico | Texto del aviso de cierre próximo. |
| `mensajeCerrado` | uno genérico | Texto de la página de curso cerrado. |

> [!WARNING]
>
> La caducidad del curso solo se comprueba en el navegador con un guard (se limita el acceso a una URL concreta). 
> Pero los `.md` siguen accesibles para quien conozca la URL directa ( por ejemplo a este archivo `/assets/temario/crear-un-curso.md`).

## 6. Referencia de `temario.json`

El `temario.json` describe **el contenido del curso**: el título y la portada del índice, los bloques y, dentro de cada bloque, sus temas con el `.md` de cada uno. De él salen el índice, el menú "Contenidos" y la navegación anterior/siguiente.

```json temario.json
{
    "tituloGeneral": "Mi curso",
    "descripcion": "Texto bajo el título del índice.",
    "bloques": [
        {
            "id": "basico",
            "orden": 1,
            "titulo": "Nivel básico",
            "mostrarTitulo": true,
            "descripcion": "",
            "icon": "pi pi-book",
            "habilitado": true,
            "temas": [
                {
                    "id": "introduccion",
                    "orden": 1,
                    "titulo": "Introducción",
                    "archivoMd": "01-introduccion.md",
                    "emoji": "🚀",
                    "habilitado": true
                },
                {
                    "id": "instalacion",
                    "orden": 2,
                    "titulo": "Instalación",
                    "archivoMd": "02-instalacion.md",
                    "icon": "pi pi-download",
                    "habilitado": true,
                    "enConstruccion": true
                }
            ]
        }
    ]
}
```

### Datos generales

| Campo | ¿Obligatorio? | Qué hace |
|---|---|---|
| `tituloGeneral` | Sí | Título grande del índice. |
| `descripcion` | No | Texto bajo el título del índice. |
| `img` | No | Imagen (banner) del índice, por ejemplo `img/banner.png`. |
| `colorearImg` | No | Si vale `true`, la imagen se colorea con los colores del tema, como el logo de la app: el principal a la izquierda y el secundario a la derecha. Solo cuenta su forma, así que conviene un PNG de un color con fondo transparente. Por defecto, `false`. |
| `mostrarBloquesEnMenu` | No | Menú "Contenidos": `true` (por defecto) agrupa los temas por bloques; `false`, todos seguidos. |
| `bloques[]` | Sí | Lista de bloques. |

### Bloques

| Campo | ¿Obligatorio? | Qué hace |
|---|---|---|
| `id` | Sí | Identificador único del bloque. |
| `orden` | Sí | Posición del bloque (1, 2, 3...). |
| `titulo` | Sí | Título del bloque. |
| `mostrarTitulo` | Sí | `false` oculta la cabecera del bloque en el índice. |
| `descripcion` | Sí | Texto del bloque. Puede ser `""`. |
| `emoji` | No | Emoji delante del título (si hay emoji, no se muestra el `icon`). |
| `icon` | No | Icono de PrimeIcons delante del título y en el menú. |
| `color` | No | Color de fondo del bloque (cualquier color CSS). |
| `img` | No | Imagen dentro del bloque. |
| `expandible` | No | `true` permite plegar y desplegar el bloque. |
| `contraido` | No | `true` hace que el bloque empiece plegado. |
| `habilitado` | **Ponlo siempre** | Ver [estados](#estados-de-temas-y-bloques). |
| `enConstruccion` | No | Ver [estados](#estados-de-temas-y-bloques). |
| `visible` | No | Ver [estados](#estados-de-temas-y-bloques). |
| `temas[]` | Sí | Lista de temas del bloque. |

### Temas

| Campo | ¿Obligatorio? | Qué hace |
|---|---|---|
| `id` | Sí | Identificador único. Es la URL del tema (`/tema/{id}`): no lo cambies una vez publicado. |
| `orden` | Sí | Posición dentro del bloque (también marca anterior/siguiente). |
| `titulo` | Sí | Título del tema. |
| `descripcion` | No | Descripción corta (tooltip del botón en el índice). |
| `archivoMd` | Sí | Archivo en `temario/`, por ejemplo `01-primer-tema.md`. |
| `img` / `emoji` / `icon` | No | Lo que se dibuja en el botón del índice. Prioridad: `img`, luego `emoji`, luego `icon`. En el menú de la cabecera se usa siempre `icon`. |
| `severity` | No | Color del botón (por defecto, `primary`). Ver [valores](#valores-de-severity). |
| `outlined` | No | `true` (por defecto): botón solo con borde; `false`: relleno. |
| `habilitado` | **Ponlo siempre** | Ver [estados](#estados-de-temas-y-bloques). |
| `enConstruccion` | No | Ver [estados](#estados-de-temas-y-bloques). |
| `visible` | No | Ver [estados](#estados-de-temas-y-bloques). |

### Estados de temas y bloques

| Atributo | En el índice y el menú | Al abrirlo | Anterior/siguiente |
|---|---|---|---|
| `"habilitado": true` | normal | el tema | pasa por él |
| `habilitado` ausente o `false` | desactivado (no se puede pulsar) | pantalla "🔒 no disponible" (también por URL) | lo salta |
| `"enConstruccion": true` | se puede pulsar; etiqueta `🚧 En construcción` en el índice y `🚧` en el menú | pantalla "en construcción" | pasa por él |
| `"visible": false` | no aparece | el tema, si se entra por URL | lo salta |

- **Un tema hereda el estado de su bloque:** un bloque deshabilitado, en construcción u oculto lo es con todos sus temas.
- **Deshabilitado gana a en construcción:** si un tema es las dos cosas, sale "no disponible".
- **En construcción o deshabilitado, el `.md` no se descarga,** así que el archivo puede no existir todavía. Útil para enseñar el temario completo antes de escribirlo.
- **Uso típico de `visible: false`:** un tema que solo se comparte por enlace (la solución de un ejercicio, por ejemplo).

## 7. Valores posibles

### Presets de color

El preset es el color principal del curso: barra de navegación, botones, cabecera de los temas, widgets… Se elige en `config.json > preset`, por su nombre.

Los que hay en cada momento están en `src/app/shared/presets-aura/preset-colores.ts`. Cada uno es una escala de tonos del mismo color (el 500 es el principal), y su nombre es el que se escribe en el `config.json`:

```typescript preset-colores.ts
export const MiPresetSky = definePreset(Aura, {
  semantic: {
    primary: {
      50:  '#f0f9ff',   // muy claro
      // …
      500: '#0ea5e9',   // color principal
      // …
      950: '#082f49'    // muy oscuro
    }
  }
});
```

```json config.json
"preset": "MiPresetSky"
```

Cómo crear uno nuevo: README de la app, apartado "Añadir un preset de color".

### Temas visuales

Los temas cambian con frecuencia: los que hay en cada momento, con su id y su nombre en el selector, están en `src/app/shared/temas.ts`.

### Valores de `severity`

`severity` es el color de un botón, con la paleta de PrimeNG. En el temario se usa en el botón de cada tema del índice (`temario.json`), para dar a cada tema, o a un grupo de temas, un color distinto y que se distingan de un vistazo. Si no se pone, el botón sale con el color del curso.

| Valor | Color |
|---|---|
| `primary` | El del curso (el preset). Es el de por defecto. |
| `secondary` | Gris. |
| `success` | Verde. |
| `info` | Azul claro. |
| `warn` | Naranja. |
| `help` | Morado. |
| `danger` | Rojo. |
| `contrast` | Negro en los temas claros y blanco en los oscuros (el de más contraste con el fondo). |

### Iconos

PrimeIcons: <https://primeng.org/icons>. En los JSON van con el prefijo `pi`, por ejemplo `"pi pi-book"`.

## 8. Descargas

Los archivos para descargar (PDF, Word, ZIP...) van en la carpeta `descargas/` del curso, y la app los publica en la ruta `descargas/`. Se enlazan siempre con una **ruta relativa** (sin dominio), para que funcione igual en local y en Netlify:

- Desde el `config.json` (página "Enlaces"): `"href": "descargas/certificado.pdf"`, con `"icon": "pi pi-download"` y `"botonText": "Descargar"`.
- Desde un `.md`: `[Descargar el certificado](descargas/certificado.pdf)`, o con el widget de botón.

Si el curso no tiene descargas, borra la carpeta: la app funciona igual sin ella. Los PDF suelen abrirse en el navegador en vez de descargarse.

## 9. Compartir el curso (QR)

En "Acerca de", el botón **"Compartir curso"** abre una página con un QR de la dirección de la web, generado automáticamente con el color del curso y con efectos en CSS.

Para usar **tu propio QR**, guárdalo como `img/qrcode.png` (por ejemplo, algún diseño especial o URL distinta a la ubicación real de la app). Si existe esa imagen, se muestra en lugar del QR generado.



## 10. Repositorio git del curso

Cada curso es **su propio repo**, separado del de la app.

- **Nombre:** `curso-<carpeta>`, por ejemplo `curso-sqlite`. Opcional: en GitHub, añade al repo la etiqueta (*topic*) `temario-curso` (en el engranaje de *About*). Así, buscando `topic:temario-curso` en tus repositorios, salen todos los cursos juntos.
- **Público o privado:** el del curso puede ser privado (Netlify lo despliega igual). Pero la web publicada sigue siendo pública: privado solo impide clonar o navegar el repo. El que tiene que ser público es `temar.io`.
- **Comprime las imágenes antes de hacer commit de ellas:** `npm run comprimir mi-curso` (desde `temar.io/`). Si se hace después, los originales se quedan para siempre en el historial.

### Subir los cambios desde VS Code

El repo ya existe desde que se creó con la plantilla (apartado "Crear el curso"). Cada cambio es: en el panel de git (`Ctrl+Shift+G`) → **Repositories**, seleccionar el curso, escribir el mensaje, **Commit** y **Sync Changes**.

> [!warning]
>
> - Un push al curso **lo publica**.
> - **No inicialices nunca un repo en la carpeta que contiene la app y los cursos**, aunque VS Code lo ofrezca: lo mezclaría todo.
> - Antes de cada commit, mira en el panel de qué repo es, para no hacerlo en el que no es.

> [!tip]
>
> Si el curso no aparece en *Repositories*, `.vscode/settings.json` de la carpeta padre necesita `{ "git.repositoryScanMaxDepth": 2 }`.

## 11. Despliegue en Netlify

### El archivo `netlify.toml`

Ya viene en la plantilla y no hay que rellenar nada en el panel de Netlify. Le dice a Netlify que:

1. descargue la app (`TEMARIO_REPO`) en la versión `TEMARIO_VERSION`;
2. le enchufe este curso;
3. la construya y publique el resultado.

Normalmente solo se toca **`TEMARIO_VERSION`**, en la parte final del archivo:

```toml netlify.toml
[build.environment]
  TEMARIO_REPO = "https://github.com/borilio/temar.io.git"
  TEMARIO_VERSION = "master"     # o un tag para anclar el curso, p. ej. "v0.4.0b"
  NODE_VERSION = "22"
```

| Valor | Para qué | Comportamiento |
|---|---|---|
| `"master"` | Cursos **en desarrollo** | La última versión de la app, en cada construcción. |
| Un tag, por ejemplo `"v0.4.0b"` | Cursos **terminados** | Anclado a esa versión: los cambios de la app no le llegan hasta que cambies el tag. |

El tag tiene que existir en `temar.io` (pestaña *Tags* en GitHub).

### Crear el sitio

1. En [app.netlify.com](https://app.netlify.com): **Add new project → Import an existing project → GitHub**.
2. Si Netlify solo tiene permiso para algunos repos, añade el del curso (GitHub → *Settings → Applications → Netlify → Repository access*).
3. Elige el repo `curso-<carpeta>`. Comprueba que el *publish directory* es `.temario/dist/temar.io/browser`.
4. **Project name:** `temario-<carpeta>`; la dirección será `temario-<carpeta>.netlify.app`.
5. Pulsa **Deploy** y espera a que el log termine en verde.

Después:

- Quita el botón "Powered by Netlify" en *Project configuration → General → Powered by Netlify badge*. Hay que hacerlo a mano en cada sitio.
- Abre la web y comprueba la versión de la app en **"Acerca de"**.

## 12. Preguntas frecuentes

::: details full
**pi-question-circle Cambio un `.md` y hago push. ¿Qué pasa?**

Netlify reconstruye ese curso y lo publica en un par de minutos, con la misma versión de la app.
:::

::: details full
**pi-question-circle Actualizo la app (push a `temar.io`). ¿Se actualizan los cursos?**

No: solo el demo. Los anclados a un tag no cambian nunca solos. Los de `master` cogen la app nueva en **su** siguiente construcción, que llega con el próximo push al curso o con *Trigger deploy* en Netlify.
:::

::: details full
**pi-question-circle ¿Cómo paso un curso a otra versión de la app, o vuelvo atrás si algo se rompe?**

En el archivo `netlify.toml`, pon el tag que quieras en `TEMARIO_VERSION` y haz push. El curso se volverá a construir en Netlify con esa versión. Si pones `master` se usará la última versión de Temar.io, si pones un tag concreto, se usará esa versión.

```toml netlify.toml
[build.environment]
  TEMARIO_REPO = "https://github.com/borilio/temar.io.git"
  TEMARIO_VERSION = "master"     # o un tag para anclar el curso, p. ej. "v0.3.0b"
  NODE_VERSION = "22"
```

> [!tip] Alternativa rápida para volver a una versión anterior
> En Netlify, *Deploys*, elige un despliegue anterior (existe un historial) y pulsa *Publish deploy*.

:::

::: details full
**pi-question-circle ¿Cómo pruebo la app nueva con mi curso sin publicar nada?**

En local: `npm run curso <carpeta>` y `npm start` usan siempre la app de tu equipo.
:::

::: details full
**pi-question-circle Edito un `.md` y no veo el cambio.**

Comprueba que `npm start` está en marcha y que el curso enchufado es el correcto (`npm run curso` lo marca con `●`).
:::

::: details full
**pi-question-circle He movido la carpeta o cambiado de ordenador y no funciona.**

Vuelve a enchufar el curso: el enlace guarda la ruta completa.
:::

::: details full
**pi-question-circle Mi curso no sale en `npm run curso`.**

Le falta `json/config.json` o `json/temario.json`.
:::

::: details full
**pi-question-circle El build falla en Netlify.**

Mira el log. Causas típicas: un `TEMARIO_VERSION` que no existe en `temar.io` o un JSON mal escrito (una coma de más o de menos).
:::

::: details full
**pi-question-circle La web dice "curso cerrado".**

Ha pasado la `caducidad.fecha`.
:::

::: details full
**pi-question-circle He renombrado un `.md` o una imagen y ya no sale.**

Revisa también los `img` y `archivoMd` de `temario.json` y los logos de `config.json`, no solo los enlaces de los `.md`.
:::
