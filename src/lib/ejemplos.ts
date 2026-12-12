export const EJEMPLOS = [
  { id: "resena", etiqueta: "Reseña de cliente", capitulo: "1. Reseña de cliente", emoji: "★", texto: "Respóndele a Laura por su reseña de 3 estrellas en Centro Aura: tono cercano, disculpa por la espera del sábado y ofrécele un tratamiento hidratante gratis." },
  { id: "agenda", etiqueta: "Recolocar agenda", capitulo: "2. Recolocar agenda", emoji: "◷", texto: "Se ha cancelado la cita de Carlos hoy a las 11:00 en Centro Aura; dime a quién adelantar de la lista de espera y reajusta el hueco." },
  { id: "suscripciones", etiqueta: "Gastos del mes", capitulo: "3. Gastos del mes", emoji: "€", texto: "Revisa las suscripciones y créditos de IA que paga Centro Aura y caducan esta semana, y ayúdame a decidir cuáles cancelar o mantener." },
  { id: "turno", etiqueta: "Ponme al día (todo en 1)", capitulo: "4. Ponme al día", emoji: "✦", texto: "Ponme al día de Centro Aura: respóndele a Laura con tono cercano y tratamiento gratis, cubre el hueco de las 11:00 con la lista de espera y dime qué suscripción puedo cortar esta semana." },
] as const;

/** Ajustes por voz sugeridos según la pantalla abierta. */
export const AJUSTES = [
  { id: "resena", marca: "RespuestaResena(", texto: "hazla más breve y ofrece un 15% en vez del tratamiento" },
  { id: "agenda", marca: "AgendaHueco(", texto: "mejor ofrécele el hueco primero a la segunda persona de la lista" },
  { id: "suscripciones", marca: "PlanAhorro(", texto: "cancela todo lo que tenga menos del 15% de uso" },
] as const;
