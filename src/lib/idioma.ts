export type Idioma = "en" | "es";

export const IDIOMAS: Idioma[] = ["en", "es"];

/** Normaliza cualquier valor a un idioma soportado; `defecto` si no es válido. */
export function normalizarIdioma(v: unknown, defecto: Idioma = "es"): Idioma {
  return v === "en" || v === "es" ? v : defecto;
}
