import { Theme } from "../models/config.model";

/**
 * Catálogo con TODOS los temas visuales de la app.
 * Los archivos CSS están en src/assets/themes/markdown y src/assets/themes/highlight.
 *
 * Cada curso elige cuáles ofrece (y en qué orden) con "temasDisponibles" en su config.json.
 * Si el curso no indica nada, se ofrecen todos en el orden de esta lista.
 * Para añadir un tema nuevo a todos los cursos, basta con añadirlo aquí (y sus CSS).
 * Convención: si un tema tiene variante clara y oscura, sus ids (y sus CSS) acaban en -light y -dark,
 * y su nombre en el selector, en "Claro" y "Oscuro".
 */
export const CATALOGO_TEMAS: Theme[] = [
    {
        id: "aula-dark",
        name: "Aula Oscuro",
        baseMode: "dark",
        markdownThemeFile: "aula-dark.css",   // aula-light.css con los colores de noche
        highlightThemeFile: "atom-one-dark.css"
    },
    {
        id: "aula-light",
        name: "Aula Claro",
        baseMode: "light",
        markdownThemeFile: "aula-light.css",
        highlightThemeFile: "atom-one-light.css"
    },
    {
        id: "typora-dark",
        name: "Typora Oscuro",
        baseMode: "dark",
        markdownThemeFile: "typora-dark.css",
        highlightThemeFile: "base16/dracula.css"
    },
    {
        id: "typora-light",
        name: "Typora Claro",
        baseMode: "light",
        markdownThemeFile: "typora-light.css",
        highlightThemeFile: "github.css"
    },
    {
        id: "hud",
        name: "HUD Clásico",
        baseMode: "dark",
        markdownThemeFile: "hud.css",
        highlightThemeFile: "monokai.css"
    },
    {
        id: "hud-camaleon",
        name: "HUD Camaleón",
        baseMode: "dark",
        markdownThemeFile: "hud-camaleon.css",   // hud.css con el color del curso
        highlightThemeFile: "monokai.css"
    },
    {
        id: "retro",
        name: "Retro Gaming",
        baseMode: "light",   // la pantalla de la Game Boy es clara (con "dark", widgets y notas salían con texto claro)
        markdownThemeFile: "retro-gaming.css",
        highlightThemeFile: "monokai.css"
    },
    {
        id: "typora-sepia",
        name: "Typora Sepia",
        baseMode: "light",
        markdownThemeFile: "typora-sepia.css",   // typora-light.css con otros colores
        highlightThemeFile: "github.css"
    },
    {
        id: "cuaderno-light",
        name: "Cuaderno Claro",
        baseMode: "light",
        markdownThemeFile: "cuaderno-light.css",
        highlightThemeFile: "atom-one-light.css"
    },
    {
        id: "cuaderno-dark",
        name: "Cuaderno Oscuro",
        baseMode: "dark",
        markdownThemeFile: "cuaderno-dark.css",   // cuaderno-light.css con los colores de noche
        highlightThemeFile: "atom-one-dark.css"
    },
    {
        id: "editorial-light",
        name: "Editorial Claro",
        baseMode: "light",
        markdownThemeFile: "editorial-light.css",
        highlightThemeFile: "atom-one-light.css"
    },
    {
        id: "editorial-dark",
        name: "Editorial Oscuro",
        baseMode: "dark",
        markdownThemeFile: "editorial-dark.css",   // editorial-light.css con los colores de noche
        highlightThemeFile: "atom-one-dark.css"
    },
    {
        id: "pizarra-light",
        name: "Pizarra Claro",
        baseMode: "light",
        markdownThemeFile: "pizarra-light.css",   // pizarra blanca de rotulador
        highlightThemeFile: "atom-one-light.css"
    },
    {
        id: "pizarra-dark",
        name: "Pizarra Oscuro",
        baseMode: "dark",
        markdownThemeFile: "pizarra-dark.css",   // pizarra verde de tiza (pizarra-light.css con otras variables)
        highlightThemeFile: "atom-one-dark.css"
    }
];
