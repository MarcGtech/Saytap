/** Tres negocios locales 100% ficticios para la demo. Centro Aura es el de serie. */
export type Negocio = {
  id: "centro-aura" | "gestoria-norte" | "inmobiliaria-soler";
  nombre: string;
  sector: string;
  frases: { resena: string; agenda: string; suscripciones: string; turno: string };
};

export const NEGOCIOS: Negocio[] = [
  {
    id: "centro-aura", nombre: "Centro Aura", sector: "Estética",
    frases: {
      resena: "Respóndele a Laura por su reseña de 3 estrellas en Centro Aura: tono cercano, disculpa por la espera del sábado y ofrécele un tratamiento hidratante gratis.",
      agenda: "Se ha cancelado la cita de Carlos hoy a las 11:00 en Centro Aura; dime a quién adelantar de la lista de espera y reajusta el hueco.",
      suscripciones: "Revisa las suscripciones y créditos de IA que paga Centro Aura y caducan esta semana, y ayúdame a decidir cuáles cancelar o mantener.",
      turno: "Ponme al día de Centro Aura: respóndele a Laura con tono cercano y tratamiento gratis, cubre el hueco de las 11:00 con la lista de espera y dime qué suscripción puedo cortar esta semana.",
    },
  },
  {
    id: "gestoria-norte", nombre: "Gestoría Norte", sector: "Gestoría",
    frases: {
      resena: "Respóndele a Andrés por su reseña de 2 estrellas en Gestoría Norte: tono cercano, disculpa porque tardamos en enviarle el borrador de la renta y ofrécele la próxima consulta gratis.",
      agenda: "Se ha cancelado la consulta de Lucía hoy a las 11:00 en Gestoría Norte; dime a qué cliente de la lista de espera adelantar y reajusta el hueco.",
      suscripciones: "Revisa las suscripciones y créditos de IA que paga Gestoría Norte y caducan esta semana, y ayúdame a decidir cuáles cancelar o mantener.",
      turno: "Ponme al día de Gestoría Norte: respóndele a Andrés con tono cercano y consulta gratis, cubre el hueco de las 11:00 con la lista de espera y dime qué suscripción puedo cortar esta semana.",
    },
  },
  {
    id: "inmobiliaria-soler", nombre: "Inmobiliaria Soler", sector: "Inmobiliaria",
    frases: {
      resena: "Respóndele a Elena por su reseña de 3 estrellas en Inmobiliaria Soler: tono cercano, disculpa porque nadie le avisó del cambio de hora de la visita y ofrécele una valoración gratis de su piso.",
      agenda: "Se ha cancelado la visita de las 11:00 al piso de la calle Mayor en Inmobiliaria Soler; dime a qué interesado de la lista de espera adelantar y reajusta el hueco.",
      suscripciones: "Revisa las suscripciones y créditos de IA que paga Inmobiliaria Soler y caducan esta semana, y ayúdame a decidir cuáles cancelar o mantener.",
      turno: "Ponme al día de Inmobiliaria Soler: respóndele a Elena con tono cercano y valoración gratis, cubre la visita de las 11:00 con la lista de espera y dime qué suscripción puedo cortar esta semana.",
    },
  },
];

export const NEGOCIO_DEFECTO = NEGOCIOS[0];
export const negocioPorId = (id: unknown): Negocio => NEGOCIOS.find((n) => n.id === id) || NEGOCIO_DEFECTO;
