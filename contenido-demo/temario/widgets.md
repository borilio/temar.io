[TOC]

# ¿Qué son y como se usan los widgets?

> [!note]
>
> Los widgets solo los dibuja la app: fuera de ella (en GitHub o en otro visor de Markdown) este archivo muestra su código `:::` sin el diseño. Para verlos, el [tema "Widgets" de la web del demo](https://temario-demo.netlify.app/tema/widgets).

Los widgets son bloques de contenido con un diseño propio para presentar la información de forma más visual que los párrafos, las listas o los avisos: pasos de un proceso, ideas destacadas, contenido desplegable… Cada widget tiene su propio CSS, pero se escriben **en Markdown normal**, dentro de un bloque que empieza por `:::` y el nombre del widget, y termina con `:::`.

````markdown
::: nombre-del-widget modificadores
Contenido en Markdown normal: listas, **negritas**, imágenes, código…
:::
````

- La primera palabra tras `:::` es el **widget** que se quiere usar (por ejemplo `stepper`).
- Las palabras siguientes son sus **modificadores** (color, borde, posición…), en cualquier orden. Sin modificadores, el widget usa el color principal del curso y va **centrado**.
- Lo de dentro se escribe como cualquier otro contenido del temario. En Typora se ve como Markdown normal, con las líneas `:::` como texto.

> [!tip]
>
> El `:::` de cierre puede quedar con sangría, por ejemplo cuando Typora lo mete dentro de una lista: el widget se cierra igual.

## Modificadores

Todos los widgets aceptan estos modificadores, que se pueden combinar entre sí:

| Modificador | Qué hace |
| --- | --- |
| *(ninguno)* | El widget mide lo que su contenido y va **centrado**. |
| `left` | Lo alinea a la izquierda, como el texto. |
| `center` | Lo centra. Solo hace falta en los que van a la izquierda por defecto (como la lista). |
| `right` | Lo alinea a la derecha. |
| `full` | Ocupa todo el ancho de la página. |
| `inline` | En línea: varios seguidos se ponen uno junto al otro. |
| `bordered` | Añade un borde del color del widget, con esquinas redondeadas y espacio interior. Si ya tienen un borde, se pone un poco más grande. |
| `filled` | Añade un fondo suave del color del widget, con esquinas redondeadas y espacio interior. |
| `glow` | Un brillo del color del widget que sube y baja suavemente (ver **Brillo**, más abajo). |
| `shine` | Un reflejo de luz que recorre el borde de arriba (ver **Reflejo**, más abajo). |

> [!note]
>
> Algunos modificadores no tendrán efecto sobre algunos widgets, como por ejemplo `filled` en un `alert`, que ya tiene fondo de por sí.

### Brillo (`glow`)

Un brillo que sube y baja suavemente alrededor, como una respiración, para llamar la atención sobre algo concreto. En un widget, con el modificador `glow` (toma el color del widget). Aquí, tres con `inline`:

::: alert danger glow inline
**pi-sparkles Nuevo**

Este aviso tiene brillo.
:::

::: button glow inline
[pi-github Ver en GitHub](https://github.com/borilio/temar.io)
:::

::: details success glow bordered inline
**Más información**

Un desplegable con brillo.
:::

```markdown
::: alert danger glow inline
**pi-sparkles Nuevo**

Este aviso tiene brillo.
:::

::: button glow inline
[pi-github Ver en GitHub](https://github.com/borilio/temar.io)
:::

::: details success glow bordered inline
**Más información**

Un desplegable con brillo.
:::
```

Fuera de los widgets, con la clase `glow` en cualquier elemento (imagen, enlace, párrafo…). Toma el color del curso, o el de un color de la tabla de **Colores** si se añade:

![Logo de Temar.io](img/widgets/logo-temario.png){.glow width=120}

Un [enlace con brillo](https://temario-demo.netlify.app){.glow .warning}.

```markdown
![Logo de Temar.io](img/widgets/logo-temario.png){.glow width=120}

Un [enlace con brillo](https://temario-demo.netlify.app){.glow .warning}.
```

> [!tip]
>
> Con la clase, el brillo sigue el contorno de lo que se ve: las letras de un texto o un enlace, o el dibujo de una imagen (en un logo con fondo transparente, el contorno del logo). En los widgets brilla su recuadro; en el de botones, cada botón (y con `link`, el texto de cada enlace).

### Reflejo (`shine`)

Un destello de luz en el borde de arriba, como el sol al dar en una superficie brillante: aparece a la izquierda, cruza deprisa casi hasta el final y se apaga. Queda mejor en widgets con forma de caja. Aquí, un aviso y un botón en una fila (ver **Fila**, más abajo):

:::: row middle
::: alert success shine
**Con reflejo**

Mira el borde de arriba.
:::

::: button dark shine
[pi-github Ver en GitHub](https://github.com/borilio/temar.io)
:::
::::

```markdown
:::: row middle
::: alert success shine
**Con reflejo**

Mira el borde de arriba.
:::

::: button dark shine 
[pi-github Ver en GitHub](https://github.com/borilio/temar.io)
:::
::::
```

> [!note]
>
> Queda bien en los widgets con forma de caja. En algunos (como la tabla) sale cortado por arriba. También vale como clase `{.shine}`, salvo en imágenes sueltas.

## Colores

Por defecto, los widgets usan el color principal del curso. Se puede elegir otro con uno de estos modificadores:

| Modificador | Uso |
| --- | --- |
| `primary` | 🎨 El color principal del curso (el de por defecto). |
| `info` | 🔵 Información. |
| `success` | 🟢 Resultado positivo o éxito. |
| `warning` | 🟡 Advertencia o precaución. |
| `danger` | 🔴 Error o situación crítica. |
| `light` | ⚪ Claro. |
| `dark` | ⚫ Oscuro. |


## Iconos

Algunos widgets admiten un [icono de PrimeNG](https://primeng.org/icons): basta con empezar el texto por su nombre (`pi-…`), por ejemplo `**pi-info-circle Más detalles**`. Si el icono no existe, no se ve ninguno.

| Widget | Dónde se pone |
| --- | --- |
| Alert, Desplegable, Lista de tareas, Lista | En el título (la primera línea en negrita). |
| Código | En la línea de apertura del widget (`::: code pi-server`): sustituye al icono del lenguaje. |
| Pestañas | En el título de cada pestaña. |
| Botón | En el texto de cada enlace (sustituye al icono automático). |

Cada uno tiene un ejemplo con icono en su apartado **Con modificadores**.

> [!tip]
>
> En lugar de un icono de PrimeNG, también se puede poner un emoji al principio del texto (`**💡 Consejo**`).

## Widgets interactivos

Algunos widgets muestran contenido interactivo: se pueden pulsar, reiniciar la animación, marcar, arrastrar… Se indican con el siguiente icono.

<div class="text-center"><span class="widget-interactivo" title="Contenido interactivo" style="width: 5rem; height: 3rem; background: var(--p-primary-color); opacity: 1"></span></div>

## Widgets anidados

Un widget puede ir dentro de otro, por ejemplo un botón dentro de una pestaña. Para que no se cierren los dos a la vez, el de fuera se abre y se cierra con **un `:` más** que el de dentro.

En el siguiente ejemplo, usamos `tabs` y dentro `button` , pues `::::` para las pestañas y `:::` para el botón.

:::: tabs full filled

**Windows**
::: button
[Descargar para Windows](https://nodejs.org/dist/v22.12.0/node-v22.12.0-x64.msi)
:::

**macOS**
::: button
[Descargar para macOS](https://nodejs.org/dist/v22.12.0/node-v22.12.0.pkg)
:::

::::

`````markdown
:::: tabs full filled

**Windows**
::: button
[Descargar para Windows](https://nodejs.org/dist/v22.12.0/node-v22.12.0-x64.msi)
:::

**macOS**
::: button
[Descargar para macOS](https://nodejs.org/dist/v22.12.0/node-v22.12.0.pkg)
:::

::::
`````

## Widgets automáticos

Las tablas y las listas pueden verse con el estilo de su widget (`table` y `list`) sin escribir `:::` en el `.md`: la app las envuelve en su widget de forma implícita, sin modificadores. Se decide en dos sitios:

- **El curso**, en su `config.json`: `"widgetsAutomaticos": ["table", "list"]` (las dos, una o ninguna). Si no está, ninguna.
- **Cada usuario**, en la ventana de configuración, panel **Labs** (solo en cursos con `devMode`). El cambio se ve al momento y solo se recuerda si el curso guarda las preferencias.

Lo escrito a mano manda:

- Para dar a una tabla o lista concreta **otro aspecto**, se escribe su widget a mano con sus modificadores (`::: table flat`).
- Para que se vea **normal, sin widget**, se mete dentro de `::: none`. Vale para varias tablas y listas seguidas.

::: none
| Comando | Qué hace |
| --- | --- |
| `git init` | Crea un repositorio |
| `git push` | Sube los cambios |
:::

````markdown
::: none
| Comando | Qué hace |
| --- | --- |
| `git init` | Crea un repositorio |
| `git push` | Sube los cambios |
:::
````

# Crear un widget nuevo

Un widget nuevo solo necesita su CSS en el archivo `widgets.css` de la app (`src/app/components/pages/contenido/widgets.css`). 

La sintaxis `:::` ya funciona para cualquier nombre: `::: mi-widget` se convierte en un `<div data-widget="mi-widget">` con su contenido dentro.

````css
/* El widget "mi-widget": .markdown-body delante para que ganen a los estilos de los temas visuales */
.markdown-body [data-widget="mi-widget"] {
    border-left: 4px solid var(--widget-color); /* el color del widget, según su modificador */
    padding: 1rem;
}
````

- Usando la variable `--widget-color` para el color, el widget nuevo acepta automáticamente todos los modificadores de color y los comunes (`left`, `right`, `full`, `inline`, `bordered`, `filled`).
- Por defecto, un widget mide lo que su contenido y va centrado. Si un widget debe ocupar siempre todo el ancho (por ejemplo, un cuadro de texto), se indica en su CSS con `width: auto;`.

# Biblioteca de widgets

## Alert (`alert`)

El widget **`alert`** es un cuadro para destacar un contenido (un resumen, una idea importante, una conclusión…), con fondo suave, borde y esquinas redondeadas del color elegido. Dentro puede ir cualquier contenido.

### Básico

::: alert
Con todo esto ya somos capaces de montar interfaces funcionales y entender cómo se estructura una aplicación por dentro.
:::

````markdown
::: alert
Con todo esto ya somos capaces de montar interfaces funcionales y entender cómo se estructura una aplicación por dentro.
:::
````

### Con título

Si la primera línea es solo un texto en **negrita**, se muestra como título del cuadro: más grande y del color del widget. (Con un `###` también se vería como título, pero aparecería en el índice del tema.)

::: alert
**🚀 Un paso más**

A partir de ahora vamos a trabajar con datos reales, lógica de aplicación y navegación.
:::

````markdown
::: alert
**🚀 Un paso más**

A partir de ahora vamos a trabajar con datos reales, lógica de aplicación y navegación.
:::
````

### Todo el ancho

::: alert full
Este cuadro ocupa todo el ancho, aunque su texto sea corto.
:::

````markdown
::: alert full
Este cuadro ocupa todo el ancho, aunque su texto sea corto.
:::
````

### Con color y contenido variado

::: alert success
**🟢 Bloque Esencial**

Hasta ahora hemos construido la base de una aplicación Angular moderna:

- 🧩 Hemos aprendido a crear y organizar **componentes**.
- 🖼️ Hemos trabajado con sus **vistas (HTML)**.
- 📦 Hemos visto cómo **agruparlos en módulos** para mantener el orden.

🚀 A partir de ahora damos un paso más: vamos a trabajar con **datos reales, lógica de aplicación y navegación**.
:::

````markdown
::: alert success
**🟢 Bloque Esencial**

Hasta ahora hemos construido la base de una aplicación Angular moderna:

- 🧩 Hemos aprendido a crear y organizar **componentes**.
- 🖼️ Hemos trabajado con sus **vistas (HTML)**.
- 📦 Hemos visto cómo **agruparlos en módulos** para mantener el orden.

🚀 A partir de ahora damos un paso más: vamos a trabajar con **datos reales, lógica de aplicación y navegación**.
:::
````

### Todos los colores

::: alert primary 
**primary**

Texto del cuadro.
:::

::: alert info
**info**

Texto del cuadro.
:::

::: alert success
**success**

Texto del cuadro.
:::

::: alert warning
**warning**

Texto del cuadro.
:::

::: alert danger
**danger**

Texto del cuadro.
:::

::: alert light
**light**

Texto del cuadro.
:::

::: alert dark
**dark**

Texto del cuadro.
:::

````markdown
::: alert warning
**warning**

Texto del cuadro.
:::
````

### Con imagen (`image-left`, `image-right`, `image-banner`)

Una imagen sola en su línea sale centrada donde la escribas: encima del texto, debajo… Con `image-left` o `image-right`, sale aparte, a un lado del texto, ocupando el 20 % del ancho (en el móvil, encima), y con `image-banner`, arriba de borde a borde. Para otro tamaño, ponle a la imagen `{width=30%}` (del ancho del alert) o `{width=200}` (en píxeles).

::: alert warning
![Logo de Temar.io](img/widgets/logo-temario.png){width=100px}

**Encima**

La imagen, escrita antes del texto, sale centrada encima.
:::

````markdown
::: alert warning
![Logo de Temar.io](img/widgets/logo-temario.png){width=100px}

**Encima**

La imagen, escrita antes del texto, sale centrada encima.
:::
````

::: alert info image-left
![Imagen al 20 % (implícito)](img/widgets/logo-temario.png)

**Al 20 % (por defecto)**

Con `image-left`, si no le indicas el ancho, la imagen ocupa el 20 % del ancho del alert.
:::

::: alert info image-left
![Imagen al 10 % (con width)](img/widgets/logo-temario.png){width=10%}

**Al 10 % (con `width`)**

Con `{width=10%}` en la imagen, ocupa el 10 % del ancho del alert (con `{width=200}`, 200 píxeles).
:::

````markdown
::: alert info image-left
![Imagen al 20 % (implícito)](img/widgets/logo-temario.png)

**Al 20 % (por defecto)**

Con `image-left`, si no le indicas el ancho, la imagen ocupa el 20 % del ancho del alert.
:::

::: alert info image-left
![Imagen al 10 % (con width)](img/widgets/logo-temario.png){width=10%}

**Al 10 % (con `width`)**

Con `{width=10%}` en la imagen, ocupa el 10 % del ancho del alert (con `{width=200}`, 200 píxeles).
:::
````

::: alert success image-right
![Logo de Temar.io](img/widgets/logo-temario.png)

**A la derecha**

Con `image-right`, la imagen pasa al otro lado.
:::

::: alert image-banner
![Debian](img/widgets/logo-debian.png)

**Como banner**

Con `image-banner`, la imagen ocupa todo el ancho, arriba.
:::

````markdown
::: alert image-banner
![Debian](img/widgets/logo-debian.png)

**Como banner**

Con `image-banner`, la imagen ocupa todo el ancho, arriba.
:::
````

### Con modificadores

::: alert full bordered warning
**pi-exclamation-triangle Antes de empezar**

Guarda tu trabajo: en esta práctica vamos a borrar la base de datos.
:::

````markdown
::: alert full bordered warning
**pi-exclamation-triangle Antes de empezar**

Guarda tu trabajo: en esta práctica vamos a borrar la base de datos.
:::
````

## Jumbotron (`jumbotron`)

Un titular a lo grande, para dar la bienvenida, abrir un bloque o destacar una idea clave. La primera línea es el titular; las siguientes, el subtítulo.

### Básico

::: jumbotron
¡Bienvenidos al curso!

Todo lo que necesitas para empezar
:::

````markdown
::: jumbotron
¡Bienvenidos al curso!

Todo lo que necesitas para empezar
:::
````

### Animado (`animated`, `reverse`)

Con `animated`, el titular se desplaza sin parar como un rótulo, de derecha a izquierda (con `reverse`, al revés). 

Se puede arrastrar con el ratón o el dedo y mantiene inercia.

::: jumbotron animated
¡Bienvenidos al curso de Angular!
:::

````markdown
::: jumbotron animated
¡Bienvenidos al curso de Angular!
:::
````

### Panel LED (`led`)

Con `led` (solo de este widget), el jumbotron es un panel LED: letras de puntos luminosos del color del widget. Con `animated`, un rótulo LED en movimiento.

::: jumbotron led animated
¡Bienvenidos al curso!
:::

````markdown
::: jumbotron led animated
¡Bienvenidos al curso!
:::
````

### Con modificadores

::: jumbotron filled bordered success
Ya sabes crear componentes 🎉
:::

````markdown
::: jumbotron filled bordered success
Ya sabes crear componentes 🎉
:::
````

## Lista (`list`)

Una lista normal con otro tipo de viñeta o de número, del color del widget. Va a la izquierda por defecto. Las sublistas (las que van dentro de otra lista) llevan la misma viñeta o numeración.

Puede aplicarse sola a todas las listas del curso, sin escribir `::: list` (ver **Widgets automáticos**, al principio de este tema).

Para listas con viñetas (`-`):

| Modificador | Viñeta |
| --- | --- |
| `circle` | ○ |
| `square` | ■ |
| `check` | ✓ |
| `arrow` | → |
| `dash` | – |
| un emoji, p. ej. `🍎` | 🍎 |

Para listas numeradas (`1.`):

| Modificador | Números |
| --- | --- |
| `alpha` | a, b, c |
| `alpha-upper` | A, B, C |
| `roman` | i, ii, iii |
| `roman-upper` | I, II, III |
| `zero` | 01, 02, 03 |

### Listas no numeradas

::: list check
- Instalar Node.js
- Instalar VS Code
- Clonar el repositorio
:::

````markdown
::: list check
- Instalar Node.js
- Instalar VS Code
- Clonar el repositorio
:::
````

### Listas numeradas

::: list alpha-upper
1. Introducción
2. Desarrollo
3. Conclusiones
:::

````markdown
::: list alpha-upper
1. Introducción
2. Desarrollo
3. Conclusiones
:::
````

### Con emojis

En lugar de un modificador de viñeta, se puede poner un emoji. Se pueden poner hasta tres, uno por nivel: el primero para la lista, el segundo para las sublistas y el tercero para las de dentro de estas (con menos, el último vale para los niveles que faltan):

::: list 🟩 🟢
- Frutas de temporada
  - Manzana
  - Pera
- Frutas tropicales
  - Plátano
  :::

````markdown
::: list 🟩 🟢
- Frutas de temporada
  - Manzana
  - Pera
- Frutas tropicales
  - Plátano
:::
````

> [!note]
>
> Los emojis pueden ir en cualquier orden respecto a los demás modificadores; estas tres líneas hacen lo mismo:
>
> ```markdown
> ::: list 🟩 🟢 bordered success
> ::: list bordered 🟩 success 🟢
> ::: list bordered success 🟩 🟢
> ```
>
> Lo único que importa es el orden entre los emojis.

### En árbol (`tree`)

Con `tree`, las sublistas cuelgan de su elemento con ramas, como el comando `tree` de la consola. Los elementos del primer nivel son las raíces. Sirve para esquemas y para estructuras de carpetas:

::: list tree

- Programación
  - Lenguajes
    - Compilados
    - Interpretados
  - Paradigmas
    - Imperativo
  - Funcional

:::

````markdown
::: list tree
- Programación
  - Lenguajes
    - Compilados
    - Interpretados
  - Paradigmas
    - Imperativo
    - Funcional
:::
````

### Carpetas y archivos (`files`)

Junto con `tree`, añade un icono a cada elemento: carpeta si tiene elementos dentro y archivo si no:

::: list tree files
- mi-proyecto
  - src
    - app
      - `app.ts`
    - `index.html`
  - `package.json`
  - `README.md`
  :::

````markdown
::: list tree files
- mi-proyecto
  - src
    - app
      - `app.ts`
    - `index.html`
  - `package.json`
  - `README.md`
:::
````

### Con modificadores

::: list arrow center bordered filled success
**pi-check-circle Antes de empezar**

- Revisa los requisitos
- Descarga los materiales
  - Enunciados
  - Plantillas
  :::

````markdown
::: list arrow center bordered filled success
**pi-check-circle Antes de empezar**

- Revisa los requisitos
- Descarga los materiales
  - Enunciados
  - Plantillas
:::
````

## Lista de tareas (`checklist`)

Casillas del color del widget, marcadas (`[x]`) o sin marcar (`[ ]`). Se marcan y desmarcan pulsando, una a una o todas con los botones de abajo. No se guarda: **Restablecer** o recargar la página, las deja como están en el `.md`.

### Básico

::: checklist
**Antes de entregar**

- [x] El proyecto compila
- [x] Los nombres no tienen tildes ni espacios
- [ ] Has subido el `.zip`
:::

````markdown
::: checklist
**Antes de entregar**

- [x] El proyecto compila
- [x] Los nombres no tienen tildes ni espacios
- [ ] Has subido el `.zip`
:::
````

### Con modificadores

::: checklist bordered filled danger left
**pi-desktop Equipo preparado**

- [x] Node instalado
- [ ] VS Code con sus extensiones
  - [x] Angular Language Service
  - [ ] Prettier
  :::

````markdown
::: checklist bordered filled danger left
**pi-desktop Equipo preparado**

- [x] Node instalado
- [ ] VS Code con sus extensiones
  - [x] Angular Language Service
  - [ ] Prettier
:::
````

## Stepper (`stepper`)

El widget **`stepper`** muestra los pasos de un proceso de forma visual y ordenada: cada paso va numerado en un círculo y unido al siguiente por una línea. Se escribe con una **lista numerada normal**; lo primero de cada paso en negrita es su título.

### Básico

::: stepper
1. **Instalar Debian**
2. **Configurar SSH**
3. **Instalar PocketBase**
:::

````markdown
::: stepper
1. **Instalar Debian**
2. **Configurar SSH**
3. **Instalar PocketBase**
:::
````

### Con descripción

Debajo del título de cada paso se puede escribir su explicación (con la misma sangría que el título).

::: stepper
1. **Instalar Debian**
   Descarga e instala Debian en la máquina virtual.
2. **Configurar SSH**
   Configura el acceso remoto a la máquina.
3. **Instalar PocketBase**
   Descarga PocketBase y prepara su directorio de trabajo.
   :::

````markdown
::: stepper
1. **Instalar Debian**
   Descarga e instala Debian en la máquina virtual.
2. **Configurar SSH**
   Configura el acceso remoto a la máquina.
3. **Instalar PocketBase**
   Descarga PocketBase y prepara su directorio de trabajo.
:::
````

### Con contenido variado

Dentro de un paso puede ir cualquier contenido: imágenes, bloques de código, enlaces…

> [!note]
>
> Las imágenes de un paso se alinean a la izquierda, en lugar de centradas como en el resto del temario.

::: stepper
1. **Instalar Debian**
   Descarga e instala Debian en la máquina virtual.
   ![Logo de Debian](img/widgets/logo-debian.png){.rounded}
2. **Configurar SSH**
   Instala el servidor SSH:
   ```bash
   sudo apt install openssh-server
   ```
3. **Instalar PocketBase**
   Descarga PocketBase y prepara su directorio de trabajo.
   ![Logo de PocketBase](img/widgets/logo-pocketbase.png)
   :::

````markdown
::: stepper
1. **Instalar Debian**
   Descarga e instala Debian en la máquina virtual.
   ![Logo de Debian](img/widgets/logo-debian.png){.rounded}
2. **Configurar SSH**
   Instala el servidor SSH:
   ```bash
   sudo apt install openssh-server
   ```
3. **Instalar PocketBase**
   Descarga PocketBase y prepara su directorio de trabajo.
   ![Logo de PocketBase](img/widgets/logo-pocketbase.png)
:::
````

### Animado (`animated`)

Con el modificador `animated`, los pasos se van encendiendo uno detrás de otro cuando el widget aparece en pantalla y, al pulsarlo, vuelven a empezar.

::: stepper animated
1. **Instalar Debian**
2. **Configurar SSH**
3. **Instalar PocketBase**
4. **Crear la primera colección**
:::

````markdown
::: stepper animated
1. **Instalar Debian**
2. **Configurar SSH**
3. **Instalar PocketBase**
4. **Crear la primera colección**
:::
````

### Marcar pasos (`checkable`)

Con `checkable` (solo de este widget), cada paso se marca y desmarca al pulsarlo; debajo salen los botones para marcar o desmarcar todos. No se guarda nada.

::: stepper checkable
1. **Picar la cebolla**
   Pon 20 g de cebolla en el vaso y trocea 4 seg/vel 5.
1. **Sofreír**
   Añade el aceite y sofríe 5 min a 120 °C.
1. **Añadir el pimentón**
   Mezcla 15 seg/vel 1, sin temperatura.
   :::

````markdown
::: stepper checkable
1. **Picar la cebolla**
   Pon 20 g de cebolla en el vaso y trocea 4 seg/vel 5.
1. **Sofreír**
   Añade el aceite y sofríe 5 min a 120 °C.
1. **Añadir el pimentón**
   Mezcla 15 seg/vel 1, sin temperatura.
:::
````

### Con modificadores

Un `stepper` con borde, relleno, con estilo warning, a la izquierda, animado y marcable.

::: stepper bordered filled warning left checkable animated
1. **Instalar Debian**
   Descarga e instala Debian en la máquina virtual.
2. **Configurar SSH**
   Configura el acceso remoto a la máquina.
3. **Instalar PocketBase**
   Descarga PocketBase y prepara su directorio de trabajo.
   :::

````markdown
::: stepper bordered filled warning left checkable animated
1. **Instalar Debian**
   Descarga e instala Debian en la máquina virtual.
2. **Configurar SSH**
   Configura el acceso remoto a la máquina.
3. **Instalar PocketBase**
   Descarga PocketBase y prepara su directorio de trabajo.
:::
````

## Desplegable (`details`)

Un título que se pulsa para mostrar u ocultar el contenido.

### Básico

::: details
**¿Qué es un componente?**

Una pieza de la interfaz con su propia plantilla, estilos y lógica.
:::

````markdown
::: details
**¿Qué es un componente?**

Una pieza de la interfaz con su propia plantilla, estilos y lógica.
:::
````

Sin título, sale **Más información**.

### Uno junto al otro

::: details inline info
**🐞 Errores típicos**

Olvidar importar el componente.
:::

::: details inline success
**💡 Consejo**

Usa la CLI para crearlos.
:::

````markdown
::: details inline info
**🐞 Errores típicos**

Olvidar importar el componente.
:::

::: details inline success
**💡 Consejo**

Usa la CLI para crearlos.
:::
````

### Con modificadores

::: details full bordered success
**pi-check-circle Solución del ejercicio**

Se crea con la CLI:

```bash
ng generate component saludo
```

- `saludo.ts`: la lógica.
- `saludo.html`: la plantilla.
:::

````markdown
::: details full bordered success
**pi-check-circle Solución del ejercicio**

Se crea con la CLI:

```bash
ng generate component saludo
```

- `saludo.ts`: la lógica.
- `saludo.html`: la plantilla.
:::
````

## Pestañas (`tabs`)

Cada línea solo en negrita abre una pestaña; lo que va debajo, hasta la siguiente, es su contenido. 

> [!tip]
>
> Se aconseja usar `full`: sin él, el widget mide lo que el contenido de la pestaña abierta y cambia de tamaño al pasar de una a otra.

### Básico

::: tabs
**Windows**

Descarga el instalador desde la web oficial.

**macOS**

Usa Homebrew.

**Linux**

Usa el gestor de paquetes de tu distribución.
:::

````markdown
::: tabs
**Windows**

Descarga el instalador desde la web oficial.

**macOS**

Usa Homebrew.

**Linux**

Usa el gestor de paquetes de tu distribución.
:::
````

### Con modificadores

::: tabs full warning filled bordered
**pi-microsoft Windows**

Descarga el instalador desde [nodejs.org](https://nodejs.org) y sigue los pasos.

**pi-apple macOS**

Con Homebrew:

```bash
brew install node
```

**pi-desktop Linux**

- Debian / Ubuntu: `sudo apt install nodejs`
- Fedora: `sudo dnf install nodejs`
:::

`````markdown
::: tabs full warning filled bordered
**pi-microsoft Windows**

Descarga el instalador desde [nodejs.org](https://nodejs.org) y sigue los pasos.

**pi-apple macOS**

Con Homebrew:

```bash
brew install node
```

**pi-desktop Linux**

- Debian / Ubuntu: `sudo apt install nodejs`
- Fedora: `sudo dnf install nodejs`
:::
`````

## Tabla (`table`)

Una tabla normal de Markdown con otro aspecto: cabecera y filas alternas del color del widget, esquinas redondeadas y solo líneas horizontales.

Puede aplicarse sola a todas las tablas del curso, sin escribir `::: table` (ver **Widgets automáticos**, al principio de este tema).

| Modificador | Qué hace |
| --- | --- |
| `flat` | Sin filas alternas: todas las filas con el mismo fondo. |
| `hover` | Resalta la fila al pasar el ratón (útil para señalar al proyectar). |
| `compact` | Menos espacio en las celdas, para tablas con muchas filas. |
| `first-bold` | Primera columna en negrita, para tablas de "concepto → explicación". |

### Básico

::: table
| Comando | Qué hace |
| --- | --- |
| `git init` | Crea un repositorio |
| `git add` | Prepara los cambios |
| `git commit` | Guarda los cambios |
| `git push` | Los sube a GitHub |
:::

````markdown
::: table
| Comando | Qué hace |
| --- | --- |
| `git init` | Crea un repositorio |
| `git add` | Prepara los cambios |
| `git commit` | Guarda los cambios |
| `git push` | Los sube a GitHub |
:::
````

### Sin filas alternas y con la fila resaltada (`flat`, `hover`)

::: table flat hover
| Comando | Qué hace |
| --- | --- |
| `git init` | Crea un repositorio |
| `git add` | Prepara los cambios |
| `git commit` | Guarda los cambios |
| `git push` | Los sube a GitHub |
:::

````markdown
::: table flat hover
| Comando | Qué hace |
| --- | --- |
| `git init` | Crea un repositorio |
| `git add` | Prepara los cambios |
| `git commit` | Guarda los cambios |
| `git push` | Los sube a GitHub |
:::
````

### Compacta y primera columna en negrita (`compact`, `first-bold`)

::: table compact first-bold
| Comando | Qué hace |
| --- | --- |
| `git init` | Crea un repositorio |
| `git add` | Prepara los cambios |
| `git commit` | Guarda los cambios |
| `git push` | Los sube a GitHub |
:::

````markdown
::: table compact first-bold
| Comando | Qué hace |
| --- | --- |
| `git init` | Crea un repositorio |
| `git add` | Prepara los cambios |
| `git commit` | Guarda los cambios |
| `git push` | Los sube a GitHub |
:::
````

### Con modificadores

::: table full hover first-bold success
| Comando | Qué hace |
| --- | --- |
| `git init` | Crea un repositorio |
| `git add` | Prepara los cambios |
| `git commit` | Guarda los cambios |
| `git push` | Los sube a GitHub |
:::

````markdown
::: table full hover first-bold success
| Comando | Qué hace |
| --- | --- |
| `git init` | Crea un repositorio |
| `git add` | Prepara los cambios |
| `git commit` | Guarda los cambios |
| `git push` | Los sube a GitHub |
:::
````

## Fila (`row`)

Pone en fila lo que tiene dentro (widgets, imágenes, párrafos…, separados por una línea en blanco), con separación entre ellos. Lo que no cabe pasa a la línea siguiente; en el móvil se ven uno debajo de otro. Como lleva widgets dentro, se escribe con un `:` más que ellos (ver **Widgets anidados**).

### Básico

Centrada, y cada elemento a su tamaño:

:::: row
::: alert info
**pi-info-circle Uno**

Primer aviso.
:::

::: alert success
**pi-check Dos**

Segundo aviso, algo más largo que el primero.
:::

::: alert warning
**pi-exclamation-triangle Tres**

Tercer aviso.
:::
::::

````markdown
:::: row
::: alert info
**pi-info-circle Uno**

Primer aviso.
:::

::: alert success
**pi-check Dos**

Segundo aviso, algo más largo que el primero.
:::

::: alert warning
**pi-exclamation-triangle Tres**

Tercer aviso.
:::
::::
````

### Mismo ancho (`equal`)

Con `equal` (solo de este widget), todos los widgets de dentro tienen el mismo ancho, se reparten la fila y se centran en vertical. Sirve también para poner imágenes una junto a otra:

::: row equal
![Debian](img/widgets/logo-debian.png)

![PocketBase](img/widgets/logo-pocketbase.png)

![Copilot](img/widgets/logo-copilot.png)
:::

````markdown
::: row equal
![Debian](img/widgets/logo-debian.png)

![PocketBase](img/widgets/logo-pocketbase.png)

![Copilot](img/widgets/logo-copilot.png)
:::
````

> [!tip]
>
> Sin widgets dentro (solo imágenes o párrafos), basta con `:::`. Cada imagen va en su propio párrafo (con una línea en blanco entre ellas): si van seguidas, son un solo elemento.

### Alineación vertical (`top`, `middle`, `bottom`)

Por defecto, los elementos de la fila se alinean arriba (`top`), salvo con `equal`, que los centra. Con `middle` (solo de este widget) se centran en vertical y con `bottom` se alinean abajo. Se ve en el ejemplo siguiente.

### Con modificadores

Admite los modificadores comunes: `left` o `right` alinean la fila a un lado, y `bordered`, `filled` y `glow` se aplican a su recuadro. Este ejemplo usa `left`, `middle`, `bordered`, `filled` y `glow`:

:::: row left middle bordered filled glow
::: alert info
**pi-book ¿Vas a crear un curso?**

Tienes la guía paso a paso.
:::

::: button
[pi-arrow-right Ir a la guía](https://temario-demo.netlify.app/tema/crear-un-curso)
:::
::::

````markdown
:::: row left middle bordered filled glow
::: alert info
**pi-book ¿Vas a crear un curso?**

Tienes la guía paso a paso.
:::

::: button
[pi-arrow-right Ir a la guía](https://temario-demo.netlify.app/tema/crear-un-curso)
:::
::::
````

## Rejilla de imágenes (`grid`)

Pon las imágenes una debajo de otra y el widget las reparte en una fila (tantas columnas como imágenes). El texto justo debajo de una imagen es su pie (opcional). En el móvil se ven una debajo de otra.

### Básico

::: grid
![Debian](img/widgets/logo-debian.png)

![PocketBase](img/widgets/logo-pocketbase.png)
![Copilot](img/widgets/logo-copilot.png)

:::

````markdown
::: grid
![Debian](img/widgets/logo-debian.png)
![PocketBase](img/widgets/logo-pocketbase.png)
![Copilot](img/widgets/logo-copilot.png)
:::
````

### Con pie

> [!note]
>
> Cada imagen se muestra a su tamaño (como mucho, el ancho de su columna): para que la fila quede pareja, usa imágenes de tamaño y proporción parecidos. Los pies salen siempre alineados a la misma altura, aunque las imágenes midan distinto.

::: grid
![Debian](img/widgets/logo-debian.png){.img-preview}
Sistema operativo

![PocketBase](img/widgets/logo-pocketbase.png){.img-preview}
Base de datos
:::

````markdown
::: grid
![Debian](img/widgets/logo-debian.png){.img-preview}
Sistema operativo

![PocketBase](img/widgets/logo-pocketbase.png){.img-preview}
Base de datos
:::
````

> [!tip]
>
> Se pueden seguir usando las clases `{.img-preview}` y `{.rounded}` como en cualquier imagen de markdown.

> [!caution]
>
> El pie va en la línea **justo debajo** de su imagen, sin líneas en blanco entre medias. Si hay una línea en blanco, el texto ya no es el pie de la imagen.

### Esquinas redondeadas (`rounded`)

Con `rounded` (solo para este widget), todas las imágenes llevan las esquinas redondeadas, como con `{.rounded-4}`.

::: grid rounded
![Debian](img/widgets/logo-debian.png)
![PocketBase](img/widgets/logo-pocketbase.png)
:::

````markdown
::: grid rounded
![Debian](img/widgets/logo-debian.png)
![PocketBase](img/widgets/logo-pocketbase.png)
:::
````

### Carrusel (`carousel`)

Con `carousel` (solo para este widget), se ve una imagen cada vez, dentro de un marco con su pie abajo. Se pasa de una a otra deslizando (con el dedo o el panel táctil), con las flechas de los lados o con los puntos de debajo. Con el carrusel seleccionado, también con las flechas del teclado.

::: grid carousel
![Debian](img/widgets/logo-debian.png)
Sistema operativo

![PocketBase](img/widgets/logo-pocketbase.png)
Base de datos

![Copilot](img/widgets/logo-copilot.png)
Asistente de programación
:::

````markdown
::: grid carousel
![Debian](img/widgets/logo-debian.png)
Sistema operativo

![PocketBase](img/widgets/logo-pocketbase.png)
Base de datos

![Copilot](img/widgets/logo-copilot.png)
Asistente de programación
:::
````

> [!note]
>
> Las flechas y los puntos solo se ven, de momento, en Chrome y Edge. En los demás navegadores se pasa de imagen deslizando.

> [!tip]
>
> El fondo del carrusel toma la luz de los colores de cada imagen. Si quieres darle más color, `filled` lo rellena además con el color del widget (por ejemplo, `::: grid carousel filled info`).

### Con modificadores

::: grid full filled bordered light rounded
![Debian](img/widgets/logo-debian.png)
Sistema operativo

![PocketBase](img/widgets/logo-pocketbase.png)
Base de datos
:::

````markdown
::: grid full filled bordered light rounded
![Debian](img/widgets/logo-debian.png)
Sistema operativo

![PocketBase](img/widgets/logo-pocketbase.png)
Base de datos
:::
````

## Vídeo de YouTube (`youtube`)

Basta con pegar el enlace del vídeo (vale cualquier forma: `watch?v=`, `youtu.be/`, `shorts/`…; si lleva tiempo, como `&t=90`, empieza ahí).

> [!tip]
>
> El vídeo de los ejemplos es *Me at the zoo*, el primer vídeo que se subió a YouTube (abril de 2005).

> [!warning]
>
> En el móvil, el tamaño normal, `full` y `mini` se ven casi igual: todos ocupan prácticamente el ancho de la pantalla.

### Básico

::: youtube
https://www.youtube.com/watch?v=jNQXAC9IVRw
:::

````markdown
::: youtube
https://www.youtube.com/watch?v=jNQXAC9IVRw
:::
````

### Todo el ancho

::: youtube full
https://www.youtube.com/watch?v=jNQXAC9IVRw
:::

````markdown
::: youtube full
https://www.youtube.com/watch?v=jNQXAC9IVRw
:::
````

### Con título

Una línea en negrita hace de título: si va **antes** del enlace, sale **arriba**; si va **después**, sale **abajo**.

::: youtube
**Título arriba**

https://www.youtube.com/watch?v=jNQXAC9IVRw
:::

::: youtube
https://www.youtube.com/watch?v=jNQXAC9IVRw

**Título abajo**
:::

````markdown
::: youtube
**Título arriba**

https://www.youtube.com/watch?v=jNQXAC9IVRw
:::

::: youtube
https://www.youtube.com/watch?v=jNQXAC9IVRw

**Título abajo**
:::
````

### Miniaturas (`mini`)

Con `mini`, el vídeo sale en una ventana pequeña; con `inline`, varios en fila.

::: youtube mini inline success
https://www.youtube.com/watch?v=jNQXAC9IVRw

**Parte 1**
:::

::: youtube mini inline warning
https://www.youtube.com/watch?v=jNQXAC9IVRw

**Parte 2**
:::

::: youtube mini inline danger
https://www.youtube.com/watch?v=jNQXAC9IVRw

**Parte 3**
:::

````markdown
::: youtube mini inline success
https://www.youtube.com/watch?v=jNQXAC9IVRw

**Parte 1**
:::

::: youtube mini inline warning
https://www.youtube.com/watch?v=jNQXAC9IVRw

**Parte 2**
:::

::: youtube mini inline danger
https://www.youtube.com/watch?v=jNQXAC9IVRw

**Parte 3**
:::
````


### Con modificadores

::: youtube left success bordered
**Vídeo alineado a la izquierda**

https://www.youtube.com/watch?v=jNQXAC9IVRw
:::

````markdown
::: youtube left success
**Vídeo alineado a la izquierda**

https://www.youtube.com/watch?v=jNQXAC9IVRw
:::
````

## Botón (`button`)

Cada enlace del widget se convierte en un botón.

### Básico

::: button
[Descargar Node.js](https://nodejs.org/es/download)
:::

````markdown
::: button
[Descargar Node.js](https://nodejs.org/es/download)
:::
````

> [!tip]
>
> Se pueden poner varios botones juntos: un enlace por línea dentro del mismo widget y salen en fila.

### Icono

#### Automático

> [!important]
>
> El icono se elige automáticamente, según adónde lleve el enlace:
>
> - **Logo de Android o de Apple**: enlaces a Google Play o a la App Store.
> - **Descarga**: enlaces a un archivo de cualquier tipo (`.zip`, `.pdf`, `.iso`…), salvo páginas web (`.html`, `.php`…), o a la carpeta `descargas/` del curso.
> - **Flecha**: cualquier otra web externa.
> - **Sin icono**: enlaces dentro del curso (por ejemplo, a otro tema).

::: button
[Web de Node.js](https://nodejs.org/es/download)
[Instalador](https://nodejs.org/dist/v22.12.0/node-v22.12.0-x64.msi)
[Google Play](https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2)
[App Store](https://apps.apple.com/es/app/google-authenticator/id388497605)
:::

````markdown
::: button
[Web de Node.js](https://nodejs.org/es/download)
[Instalador](https://nodejs.org/dist/v22.12.0/node-v22.12.0-x64.msi)
[Google Play](https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2)
[App Store](https://apps.apple.com/es/app/google-authenticator/id388497605)
:::
````

#### Personalizado (`pi-…`)

Con un icono de PrimeNG (ver el apartado **Iconos**), se pone ese en lugar del automático.

::: button
[pi-folder Material del curso](descargas/material.zip)
:::

````markdown
::: button
[pi-folder Material del curso](descargas/material.zip)
:::
````

#### Imagen

Si se escribe una imagen justo debajo del enlace, se usará esa imagen como icono del botón.

::: button
[Temar.io en GitHub](https://github.com/borilio/temar.io)
![](img/widgets/logo-temario.png)
:::

````markdown
::: button
[Temar.io en GitHub](https://github.com/borilio/temar.io)
![](img/widgets/logo-temario.png)
:::
````

> [!note]
>
> También se puede poner la imagen dentro del texto del enlace, solo que la sintaxis es un poco más enrevesada:
>
> ```markdown
> [![](img/widgets/logo-temario.png) Temar.io en GitHub](https://github.com/borilio/temar.io)
> ```

#### A la derecha (`icon-right`)

Con `icon-right` (solo de este widget), el icono va en la derecha.

::: button icon-right
[Web de Node.js](https://nodejs.org/es/download)
[pi-folder Material del curso](descargas/material.zip)
[Temar.io en GitHub](https://github.com/borilio/temar.io)
![](img/widgets/logo-temario.png)
:::

````markdown
::: button icon-right
[Web de Node.js](https://nodejs.org/es/download)
[pi-folder Material del curso](descargas/material.zip)
[Temar.io en GitHub](https://github.com/borilio/temar.io)
![](img/widgets/logo-temario.png)
:::
````

### Un color por botón

Cada botón puede llevar su propio color añadiendo `{.color}` detrás del enlace (`{.success}`, `{.danger}`…). El que no lo lleve usa el color del widget.

::: button
[Windows](https://nodejs.org/dist/v22.12.0/node-v22.12.0-x64.msi){.success}
[macOS](https://nodejs.org/dist/v22.12.0/node-v22.12.0.pkg){.danger}
[Web oficial](https://nodejs.org/es)
:::

````markdown
::: button
[Windows](https://nodejs.org/dist/v22.12.0/node-v22.12.0-x64.msi){.success}
[macOS](https://nodejs.org/dist/v22.12.0/node-v22.12.0.pkg){.danger}
[Web oficial](https://nodejs.org/es)
:::
````

### Grande (`large`)

Con `large` (solo de este widget), los botones salen más grandes.

::: button large
[Descargar Node.js](https://nodejs.org/es/download)
:::

````markdown
::: button large
[Descargar Node.js](https://nodejs.org/es/download)
:::
````

### Todo el ancho (`block`)

Con `block` (solo de este widget), los botones se estiran y se reparten todo el ancho (`block` ya incluye `full`, no hace falta ponerlo). Con `full` solo, en cambio, el widget ocupa todo el ancho pero los botones mantienen su tamaño.

::: button block
[pi-microsoft Windows](https://nodejs.org/dist/v22.12.0/node-v22.12.0-x64.msi)
[pi-apple macOS](https://nodejs.org/dist/v22.12.0/node-v22.12.0.pkg)
:::

````markdown
::: button block
[pi-microsoft Windows](https://nodejs.org/dist/v22.12.0/node-v22.12.0-x64.msi)
[pi-apple macOS](https://nodejs.org/dist/v22.12.0/node-v22.12.0.pkg)
:::
````

### Como enlace (`link`)

Con `link` (solo de este widget), los botones se ven como un enlace destacado: sin cápsula, más grande y del color del widget.

::: button link
[Documentación oficial de Node.js](https://nodejs.org/docs/latest/api/)
:::

````markdown
::: button link
[Documentación oficial de Node.js](https://nodejs.org/docs/latest/api/)
:::
````

### Con modificadores

::: button full filled bordered warning
[pi-microsoft Windows](https://nodejs.org/dist/v22.12.0/node-v22.12.0-x64.msi)
[pi-apple macOS](https://nodejs.org/dist/v22.12.0/node-v22.12.0.pkg)
[Web oficial](https://nodejs.org/es){.danger}
:::

````markdown
::: button full filled bordered warning
[pi-microsoft Windows](https://nodejs.org/dist/v22.12.0/node-v22.12.0-x64.msi)
[pi-apple macOS](https://nodejs.org/dist/v22.12.0/node-v22.12.0.pkg)
[Web oficial](https://nodejs.org/es){.danger}
:::
````

## Código (`code`)

Los bloques de código normales de Markdown (```` ``` ```` con su lenguaje) ya salen como una ventana, sin widget: barra con el icono y el nombre del lenguaje y botón de copiar. Se adaptan al ancho del código y van centrados. El widget `code` solo hace falta para cambiar su color, posición o tamaño (con `full`, a todo el ancho), ponerle un marco o un icono propio.

### Básico (sin widget)

```ts
const saludo: string = "Hola";
```

`````markdown
```ts
const saludo: string = "Hola";
```
`````

Los lenguajes más habituales salen con su nombre y su logo: HTML, CSS, SCSS, JavaScript, TypeScript, Java, Python, SQL, Bash, PowerShell, JSON, Markdown, YAML, XML, HTTP (peticiones), URL y Texto (texto normal, sin resaltado) (valen también sus abreviaturas: `ts`, `js`, `sh`, `py`…). Los demás, con el nombre tal cual y un icono genérico.

### Nombre de archivo

Detrás del lenguaje, separado por un espacio, se puede poner el nombre del archivo: sale en la barra en una píldora, junto al lenguaje.

```ts app.component.ts
export class AppComponent { }
```

`````markdown
```ts app.component.ts
export class AppComponent { }
```
`````

### Con color e icono propio

Envolviendo el bloque con `::: code`, el color cambia la barra y el borde (el código sigue con los colores del resaltado), y un icono de PrimeNG (`pi-…`) sustituye al del lenguaje.

::: code success pi-server
```bash
npm start
```
:::

`````markdown
::: code success pi-server
```bash
npm start
```
:::
`````

### Solo el código (`plain`)

Con `plain` (solo de este widget), el bloque se queda sin la ventana: solo el recuadro con el código, sin barra, icono, nombre ni botón de copiar.

::: code plain
```bash
npm start
```
:::

`````markdown
::: code plain
```bash
npm start
```
:::
`````

### Sin resaltado (`mono`)

Con `mono` (solo de este widget), el código sale sin los colores del resaltado, todo del mismo color.

::: code mono
```ts
const saludo: string = "Hola";
```
:::

`````markdown
::: code mono
```ts
const saludo: string = "Hola";
```
:::
`````

### Números de línea (`numbered`)

Con `numbered` (solo de este widget), cada línea lleva su número a la izquierda. Al copiar el código (con el botón o seleccionándolo), los números no se copian.

::: code numbered
```js
const a = 1;
const b = 2;
console.log(a + b);
```
:::

`````markdown
::: code numbered
```js
const a = 1;
const b = 2;
console.log(a + b);
```
:::
`````

### Líneas resaltadas

Poniendo números de línea detrás del widget, esas líneas se resaltan con el color del widget: sueltas (`3`) o en rangos (`11-13`). Funciona con números de línea o sin ellos, y en cualquier orden respecto a los demás modificadores.

::: code numbered 3 11-13
```js
// Calcula la media de las notas de un alumno
function media(notas) {
  if (notas.length === 0) return 0;
  let suma = 0;
  for (const nota of notas) {
    suma += nota;
  }
  return suma / notas.length;
}

const notas = [7, 8.5, 6, 9];
const resultado = media(notas);
console.log(`Media: ${resultado}`);

if (resultado >= 5) {
  console.log("Aprobado");
} else {
  console.log("Suspenso");
}
```
:::

`````markdown
::: code numbered 3 11-13
```js
// Calcula la media de las notas de un alumno
function media(notas) {
  if (notas.length === 0) return 0;
  let suma = 0;
  for (const nota of notas) {
    suma += nota;
  }
  return suma / notas.length;
}

const notas = [7, 8.5, 6, 9];
const resultado = media(notas);
console.log(`Media: ${resultado}`);

if (resultado >= 5) {
  console.log("Aprobado");
} else {
  console.log("Suspenso");
}
```
:::
`````

### Con modificadores

Con `filled` o `bordered`, el color se usa en un marco alrededor de la ventana.

::: code full filled bordered warning pi-table
```sql
SELECT * FROM alumnos WHERE nota >= 5;
```
:::

`````markdown
::: code full filled bordered warning pi-table
```sql
SELECT * FROM alumnos WHERE nota >= 5;
```
:::
`````


## Terminal (`terminal`)

Un monitor retro: carcasa con su LED de encendido y una pantalla de fósforo (siempre oscura, con líneas de barrido) donde sale lo que se escriba dentro, en letra de terminal y del color del widget. Se anima siempre (la pantalla respira y un cursor parpadea al final del último párrafo); con `animated`, además, se escribe solo. Pulsando su luz, el monitor se apaga (como una tele de tubo) y se vuelve a encender.

### Básico

::: terminal
Iniciando servidor de desarrollo...

Todo listo. Ya puedes conectarte.
:::

```markdown
::: terminal
Iniciando servidor de desarrollo...

Todo listo. Ya puedes conectarte.
:::
```

### Con título

El título común no va en la pantalla: sale en la carcasa, como la placa de la marca.

::: terminal
**Servidor de desarrollo**

alumno@debian-server:~$ hostname -I

192.168.1.185
:::

```markdown
::: terminal
**Servidor de desarrollo**

alumno@debian-server:~$ hostname -I

192.168.1.185
:::
```

### Con código y listas

Dentro vale cualquier Markdown. Los bloques de código pierden su barra y salen como texto de la pantalla.

::: terminal
**Debian 13**

```bash
sudo apt update && sudo apt upgrade
```

- Sistema actualizado
- Utilidades instaladas
:::

`````markdown
::: terminal
**Debian 13**

```bash
sudo apt update && sudo apt upgrade
```

- Sistema actualizado
- Utilidades instaladas
:::
`````

### Escribiéndose (`animated`)

Lo de la pantalla se escribe solo, letra a letra (unos 5 segundos, haya lo que haya), con el cursor avanzando detrás. Empieza cuando el widget aparece en pantalla y, al pulsarlo, vuelve a escribirse desde el principio.

Para que tarde más o menos, se añade un número entero del 1 al 15: los segundos que dura (`::: terminal animated 10`). Otros números se ignoran.

::: terminal animated
**Servidor de desarrollo**

alumno@debian-server:~$ sudo apt update

Obteniendo paquetes... hecho.

- 0 actualizados
- 0 nuevos
:::

```markdown
::: terminal animated
**Servidor de desarrollo**

alumno@debian-server:~$ sudo apt update

Obteniendo paquetes... hecho.

- 0 actualizados
- 0 nuevos
:::
```

### Barra de progreso (`[[progress]]`, `[[spinner]]`)

Hay dos estilos, que se escriben en el sitio donde tienen que salir:

- `[[progress]]`: una barra que se llena sola hasta el 100 % en 3 segundos. Para que tarde más o menos, se añade un número entero del 1 al 15 (`[[progress 10]]`); otros números se ignoran.
- `[[spinner]]`: un indicador que gira sin parar.

::: terminal animated
**Servidor de desarrollo**

alumno@debian-server:~$ sudo apt install sqlite3

[[progress]]

Instalación completada.

[[spinner]] Iniciando el servidor...
:::

```markdown
::: terminal animated
**Servidor de desarrollo**

alumno@debian-server:~$ sudo apt install sqlite3

[[progress]]

Instalación completada.

[[spinner]] Iniciando el servidor...
:::
```

> [!note]
>
> La barra no necesita `animated`: por sí sola, se llena en cuanto el terminal aparece en pantalla. Con `animated`, la escritura se detiene al llegar a ella y continúa cuando alcanza el 100 %, como si el terminal esperase a que acabara la tarea.

### Apagado (`off`)

Empieza apagado: hay que pulsar su luz para encenderlo y ver lo que hay dentro (con `animated`, se escribe al encenderlo).

::: terminal off animated 3
**TOC TOC NEO**

Sigue al conejo blanco... 🐇
:::

```markdown
::: terminal off animated 3
**TOC TOC NEO**

Sigue al conejo blanco... 🐇
:::
```

### Con modificadores

El color cambia el del fósforo y el LED: `success` es el verde clásico y `warning`, el ámbar.

:::: row
::: terminal success
**Fósforo verde**

READY.
:::

::: terminal warning
**Fósforo ámbar**

SYSTEM READY
:::
::::

```markdown
:::: row
::: terminal success
**Fósforo verde**

READY.
:::

::: terminal warning
**Fósforo ámbar**

SYSTEM READY
:::
::::
```
