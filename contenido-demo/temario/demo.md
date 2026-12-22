[TOC]

¡Aquí tienes un pequeño “cóctel” con todo lo básico y avanzado que puedes usar en Markdown! Puedes copiar este trozo y probarlo donde quieras.

# 1. Encabezados

<h1>Título principal</h1>
<h2>Subtítulo</h2>
<h3>Tercer nivel</h3>
<h4>Cuarto nivel</h4>
<h5>Quinto nivel</h5>
<h6>Sexto nivel</h6>



```markdown
# Título principal
## Subtítulo
### Tercer nivel
#### Cuarto nivel
##### Quinto nivel
###### Sexto nivel
```

Los ejemplos de arriba están escritos en HTML para que no salgan en el índice del tema; en un tema normal se escriben con `#`, como en el código.

# 2. Listas

- Fruta
    - Manzana
        - Golden
        - Reineta
    - Naranja
- Verduras
    - Lechuga
    - Tomate
        - Cherry
        - Pera

1. Primer paso
    1. Preparar
        1. Lavar
        2. Cortar
    2. Cocinar
2. Segundo paso

# 3. Texto en negrita y cursiva

**Este texto está en negrita**

*Esto está en cursiva*

***Negrita y cursiva a la vez***

~~Este texto está tachado~~

Para saltar de línea dentro del mismo párrafo, se termina la línea con `\` (o con dos espacios):

Primera línea del párrafo\
segunda línea del mismo párrafo

```markdown
Primera línea del párrafo\
segunda línea del mismo párrafo
```

# 4. Citas

> Esto es una cita bonita estándar.  
> —Markdown Lover

> [!important]
>
> Cita de tipo important, con un trozo de código en línea: `npm install`.

> [!note]
> En esta cita también aprovechamos a meter un kbd. Pulsa <kbd>Intro</kbd> para probarlo.

> [!tip]
> Cita de tipo tip

> [!warning]
> Cita de tipo warning

> [!caution]
> Cita de tipo caution

Cada tipo de cita lleva su título por defecto (Nota, Consejo, Importante, Aviso, Precaución). Para poner otro, se escribe detrás del tipo: cambia el texto, pero se mantienen el color y el icono.

> [!tip] Sugerencia
> Esta cita es de tipo tip, pero con su propio título.

```markdown
> [!tip] Sugerencia
> Esta cita es de tipo tip, pero con su propio título.
```

# 5. Enlaces y referencia rápida

Puedes visitar [Google](https://www.google.com) o enlazar a otro apartado de este mismo tema, como [1. Encabezados](#1.-encabezados).

Una dirección suelta se convierte sola en enlace, y también si va entre `< >`:

Documentación de Angular: https://angular.dev y de PrimeNG: <https://primeng.org>

```markdown
Documentación de Angular: https://angular.dev y de PrimeNG: <https://primeng.org>
```

Con los enlaces de referencia, la dirección se escribe aparte (en cualquier sitio del `.md`) y se usa con un nombre corto. Es cómodo si una URL larga se repite:

Consulta la [guía de Angular][angular] o el [tutorial][angular].

[angular]: https://angular.dev/tutorials

```markdown
Consulta la [guía de Angular][angular] o el [tutorial][angular].

[angular]: https://angular.dev/tutorials
```

# 6. Imágenes

Todas las imágenes se ven por defecto en bloque y centradas horizontalmente como la siguiente:
![Logo Markdown](img/demo/logo-markdown.png "Ejemplo de imagen")

Y así es como se vería una imagen en línea con el texto, por ejemplo para indicar una barra de zoom que se ve así ![Otra imagen](img/01 - word/barra_zoom.gif){.img-inline} entre otro texto que le siga al párrafo.

También se pueden añadir imágenes especiales con preview si le añadimos la clase `img-preview`.

![¿Dónde está Wally?](img/wally.jpg){.img-preview}

> [!tip] 
> Se pueden añadir las clases `img-inline` o `img-preview` usando la sintaxis de html `<img src='...' class='img-inline' />` o con markdown `![Alt](ruta){.img-preview}`.

Las imágenes tienen las esquinas algo redondeadas; con la clase `rounded-0` (de Bootstrap) se quedan rectas (y con `rounded-4`, más redondeadas). También se puede elegir el tamaño con el atributo `width`, en píxeles o en porcentaje del ancho, y combinarlo con clases:

![¿Dónde está Wally?](img/wally.jpg){width=300}

![¿Dónde está Wally?](img/wally.jpg){.rounded-0 width="50%"}

```markdown
![¿Dónde está Wally?](img/wally.jpg){width=300}

![¿Dónde está Wally?](img/wally.jpg){.rounded-0 width="50%"}
```

> [!tip]
>
> No combines `img-preview` con otros atributos o clases (como `width`): al convertirse en una imagen ampliable, se pierden.

# 7. Tablas

| Nombre    | Lenguaje favorito | Github           |
|-----------|------------------|------------------|
| Alice     | TypeScript       | [@alice123](https://github.com/alice123) |
| Bob       | Python           | [@bobdev](https://github.com/bobdev)     |
| Claudia   | Go               | [@godev](https://github.com/godev)       |

Con los widgets automáticos, las tablas salen con el aspecto del widget `table`. Dentro de `::: none` se ve la tabla básica:

::: none
| Nombre    | Lenguaje favorito |
|-----------|-------------------|
| Alice     | TypeScript        |
| Bob       | Python            |
| Claudia   | Go                |
:::

```markdown
::: none
| Nombre    | Lenguaje favorito |
|-----------|-------------------|
| Alice     | TypeScript        |
:::
```

# 8. Código

Los bloques de código se escriben entre ```` ``` ````, con el lenguaje detrás. Salen como una ventana: en la barra, el icono y el nombre del lenguaje, y el botón para copiar el código. Se adaptan al ancho del código y van centrados por defecto (se pueden envolver en un widget y usar modificadores).

````markdown
```java
System.out.println("Hola, mundo");
```
````

Detrás del lenguaje se puede poner el nombre del archivo, que sale en la barra junto al lenguaje:

```ts app.component.ts
export class AppComponent {
    titulo = "Mi primera app";
}
```

````markdown
```ts app.component.ts
export class AppComponent {
    titulo = "Mi primera app";
}
```
````

> [!note] Lenguajes reconocidos automáticamente
>
> Estos salen con su nombre y su icono (en cualquiera de sus formas). Los demás salen con el nombre tal cual se escriba y un icono genérico; sin lenguaje, como "Código".
>
> | Lenguaje | Se escribe |
> | --- | --- |
> | HTML | `html`, `htm` |
> | CSS | `css` |
> | SCSS | `scss`, `sass` |
> | JavaScript | `js`, `javascript` |
> | TypeScript | `ts`, `typescript` |
> | Java | `java` |
> | Python | `py`, `python` |
> | SQL | `sql` |
> | Bash | `sh`, `bash`, `shell`, `zsh` |
> | PowerShell | `ps1`, `powershell`, `pwsh` |
> | JSON | `json` |
> | Markdown | `md`, `markdown` |
> | YAML | `yml`, `yaml` |
> | XML | `xml` |
> | HTTP | `http`, `https` |
> | URL | `url` |
> | Texto | `texto`, `text`, `plaintext`, `txt` |

Los lenguajes más habituales salen con su logo:

```html
<h1 class="titulo">Hola, mundo</h1>
```

```css
.titulo { color: teal; }
```

```javascript
const suma = (a, b) => a + b;
```

```java
System.out.println("Hola, mundo");
```

```python
print("Hola, mundo")
```

```sql
SELECT * FROM clientes WHERE nombre = 'Pepe';
```

```bash
npm install
```

```powershell
Get-ChildItem -Path C:\cursos
```

```json
{ "curso": "Programación web", "horas": 60 }
```

```http
GET /api/alumnos HTTP/1.1
Host: localhost:3000
Accept: application/json
```

```url
https://www.google.es
```

```
# Sin lenguaje indicado
```

```texto
Este es un texto normal, sin resaltado: para escribir texto plano en un bloque.
```

> [!tip]
>
> Para cambiar el color o la posición de un bloque, o ponerle un icono propio, se envuelve con el widget `code` (ver el tema **Widgets**).

Y también veamos como se ve el código en línea, por ejemplo `System.out.println("Hola Mundo!!!");`. Se ve distinto que `int a=5;`.

# 9. Fórmulas

Los trozos de fórmulas usando la sintaxis LaTeX. Tanto en bloques de código como en línea.

Por ejemplo, una función en matemáticas, se puede definir así:
$$
f(x) = x + 1
$$
Estamos indicando que la función recibe un valor $x$, y retorna dicho valor sumándole un $1$.

Así se escribe en el `.md`: entre `$$` (en su propia línea) para una fórmula en bloque, y entre `$` para una en línea:

```markdown
$$
f(x) = x + 1
$$
Estamos indicando que la función recibe un valor $x$, y retorna dicho valor sumándole un $1$.
```

# 10. HTML con estilos propios

En un `.md` también se puede escribir HTML con su propio CSS, por ejemplo un cuadro de aviso:

<div style="padding: 1rem; background-color: #ede3f7; border: 1px solid #d6c3f1; border-radius: 4px; color: #5b2a86; margin: 1rem 0;">
🟣 <b>Nota:</b> Este cuadro está hecho con un <code>div</code> y estilos propios.
</div>

```html
<div style="padding: 1rem; background-color: #ede3f7; border: 1px solid #d6c3f1; border-radius: 4px; color: #5b2a86; margin: 1rem 0;">
🟣 <b>Nota:</b> Este cuadro está hecho con un <code>div</code> y estilos propios.
</div>
```

> [!tip]
>
> Para este tipo de cuadros es mejor usar los widgets (por ejemplo `::: alert`, ver el tema **Widgets**): se escriben en Markdown, se adaptan a los colores del curso y al tema claro u oscuro, y dentro admiten Markdown normal (dentro de un bloque HTML, no).

# 11. Atributos

Con `{…}` al final de un elemento se le añaden atributos HTML. Por ejemplo, una clase de Bootstrap para centrar un párrafo, o que un enlace externo se abra en la misma pestaña (por defecto se abren en otra):

Este párrafo está centrado y en gris.
{.text-center .text-secondary}

Este [enlace se abre en la misma pestaña](https://angular.dev){target="_self"}.

```markdown
Este párrafo está centrado y en gris.
{.text-center .text-secondary}

Este [enlace se abre en la misma pestaña](https://angular.dev){target="_self"}.
```

> [!warning]
>
> No pongas un id propio a un título (`# Apartado {#mi-id}`): el índice del tema sigue usando el id automático y ese apartado desaparecería de él.

Además de las clases de Bootstrap, la app trae las suyas. Se pueden combinar varias en el mismo elemento, separadas por espacios: `{.rounded-circle .shadow-lg}`. Estas son las más útiles:

## Clases de la app

| Clase | Qué hace |
| --- | --- |
| `glow` | Brillo que respira alrededor (texto, enlaces, imágenes). Del color del curso o del que se le añada: `primary`, `info`, `success`, `warning`, `danger`, `light`, `dark` |
| `shine` | Destello de luz que cruza el borde de arriba. En elementos con caja (no en imágenes sueltas); se ve mejor en los widgets (tema **Widgets**) |
| `color-primario` | Texto del color del curso |
| `color-secundario` | Texto del color secundario del tema visual (el contrario del color del curso) |
| `img-inline` | Imagen dentro de la línea de texto (ver **Imágenes**) |
| `img-preview` | Imagen que se amplía al pulsarla (ver **Imágenes**) |

Una palabra con **brillo**{.glow}, otra con **brillo rojo**{.glow .danger}, otra en el **color del curso**{.color-primario} y otra en el **color secundario**{.color-secundario}.

![Logo de Temar.io](img/widgets/logo-temario.png){.glow width=120}

```markdown
Una palabra con **brillo**{.glow}, otra con **brillo rojo**{.glow .danger}, otra en el **color del curso**{.color-primario} y otra en el **color secundario**{.color-secundario}.

![Logo de Temar.io](img/widgets/logo-temario.png){.glow width=120}
```

## Clases para imágenes

| Clase | Qué hace |
| --- | --- |
| `rounded-0` / `rounded-4` | Esquinas rectas / más redondeadas |
| `rounded-circle` | Redonda. Con una imagen que no sea cuadrada, añade `object-fit-cover` y el mismo ancho y alto con `style`: `{.rounded-circle .object-fit-cover style="width: 150px; height: 150px"}` |
| `shadow` / `shadow-lg` | Sombra / sombra más grande |
| `border` | Borde fino |
| `img-thumbnail` | Marco blanco, como una foto |
| `opacity-50` | Semitransparente |

::: grid
![Wally](img/wally.jpg){.rounded-0 width=200}
`rounded-0`

![Wally](img/wally.jpg){.rounded-circle .object-fit-cover style="width: 150px; height: 150px"}
`rounded-circle`

![Wally](img/wally.jpg){.shadow-lg width=200}
`shadow-lg`
:::

::: grid
![Wally](img/wally.jpg){.border width=200}
`border`

![Wally](img/wally.jpg){.img-thumbnail width=200}
`img-thumbnail`

![Wally](img/wally.jpg){.opacity-50 width=200}
`opacity-50`
:::

```markdown
![Wally](img/wally.jpg){.rounded-0 width=200}
![Wally](img/wally.jpg){.rounded-circle .object-fit-cover style="width: 150px; height: 150px"}
![Wally](img/wally.jpg){.shadow-lg width=200}
![Wally](img/wally.jpg){.border width=200}
![Wally](img/wally.jpg){.img-thumbnail width=200}
![Wally](img/wally.jpg){.opacity-50 width=200}
```

## Clases para texto

Se ponen en la línea de debajo del párrafo (o detrás de un trozo de texto, como `**texto**{.clase}`):

| Clase | Qué hace |
| --- | --- |
| `text-center` / `text-end` | Centrado / alineado a la derecha |
| `lead` | Párrafo destacado, algo más grande |
| `small` | Más pequeño |
| `fs-1` … `fs-6` | Tamaños, de más grande (`fs-1`) a más pequeño (`fs-6`) |
| `fw-bold` / `fst-italic` | Negrita / cursiva |
| `text-uppercase` | En mayúsculas |
| `text-secondary` | En gris |

Un párrafo destacado, para empezar un apartado con la idea principal.
{.lead}

Una frase grande y centrada.
{.fs-4 .text-center}

Firmado: el profesor.
{.text-end .fst-italic}

Una nota pequeña y en gris, como las de pie de página.
{.small .text-secondary}

```markdown
Un párrafo destacado, para empezar un apartado con la idea principal.
{.lead}

Una frase grande y centrada.
{.fs-4 .text-center}

Firmado: el profesor.
{.text-end .fst-italic}

Una nota pequeña y en gris, como las de pie de página.
{.small .text-secondary}
```

Los colores de Bootstrap (`text-primary`, `text-success`…) son los suyos, no los del curso, y algunos no se leen en los temas oscuros: para el color del curso, `color-primario`. Los márgenes de Bootstrap (`mt-5`…) tampoco conviene usarlos: el espacio entre elementos lo pone la app.

# 12. Línea horizontal

Tres guiones solos en una línea (`---`) dibujan una línea que separa partes del texto:

---

Texto después de la línea.

```markdown
Texto antes de la línea.

---

Texto después de la línea.
```
