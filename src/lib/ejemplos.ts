import type { Idioma } from "./idioma";

export const EJEMPLOS = [
  { id: "resena", emoji: "★", es: { etiqueta: "Reseña de cliente", capitulo: "1. Reseña de cliente" }, en: { etiqueta: "Customer review", capitulo: "1. Customer review" } },
  { id: "agenda", emoji: "◷", es: { etiqueta: "Recolocar agenda", capitulo: "2. Recolocar agenda" }, en: { etiqueta: "Reshuffle schedule", capitulo: "2. Reshuffle schedule" } },
  { id: "suscripciones", emoji: "€", es: { etiqueta: "Gastos del mes", capitulo: "3. Gastos del mes" }, en: { etiqueta: "Monthly spend", capitulo: "3. Monthly spend" } },
  { id: "turno", emoji: "✦", es: { etiqueta: "Ponme al día (todo en 1)", capitulo: "4. Ponme al día" }, en: { etiqueta: "Catch me up (all in 1)", capitulo: "4. Catch me up" } },
] as const;

export const etiquetasEjemplo = (e: (typeof EJEMPLOS)[number], idioma: Idioma) => (idioma === "en" ? e.en : e.es);

/** Ajustes por voz sugeridos según la pantalla abierta. */
export const AJUSTES = [
  { id: "resena", marca: "RespuestaResena(", es: "hazla más breve y ofrece un 15% en vez del tratamiento", en: "make it shorter and offer 15% off instead of the treatment" },
  { id: "agenda", marca: "AgendaHueco(", es: "mejor ofrécele el hueco primero a la segunda persona de la lista", en: "offer the slot first to the second person on the list instead" },
  { id: "suscripciones", marca: "PlanAhorro(", es: "cancela todo lo que tenga menos del 15% de uso", en: "cancel everything with less than 15% usage" },
] as const;
