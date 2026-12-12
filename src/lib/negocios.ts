import type { Idioma } from "./idioma";

/** Tres negocios locales 100% ficticios para la demo. Centro Aura es el de serie. */
type Textos = { nombre: string; sector: string; frases: { resena: string; agenda: string; suscripciones: string; turno: string } };
export type Negocio = Textos & {
  id: "centro-aura" | "gestoria-norte" | "inmobiliaria-soler";
  en: Textos;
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
    en: {
      nombre: "Aura Studio", sector: "Aesthetics",
      frases: {
        resena: "Reply to Hannah's 3-star review at Aura Studio: warm tone, apologize for Saturday's wait and offer her a free hydrating treatment.",
        agenda: "Daniel's 11:00 appointment today at Aura Studio was cancelled; tell me who to move up from the waitlist and rework the slot.",
        suscripciones: "Check the AI subscriptions and credits that Aura Studio pays for that expire this week, and help me decide which to cancel or keep.",
        turno: "Catch me up on Aura Studio: reply to Hannah warmly with a free treatment, cover the 11:00 slot from the waitlist and tell me which subscription I can cut this week.",
      },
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
    en: {
      nombre: "North Advisory", sector: "Tax advisory",
      frases: {
        resena: "Reply to David's 2-star review at North Advisory: warm tone, apologize that we were slow to send his tax return draft and offer him his next consultation free.",
        agenda: "Rachel's consultation at 11:00 today at North Advisory was cancelled; tell me which waitlist client to move up and rework the slot.",
        suscripciones: "Check the AI subscriptions and credits that North Advisory pays for that expire this week, and help me decide which to cancel or keep.",
        turno: "Catch me up on North Advisory: reply to David warmly with a free consultation, cover the 11:00 slot from the waitlist and tell me which subscription I can cut this week.",
      },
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
    en: {
      nombre: "Oakwood Realty", sector: "Real estate",
      frases: {
        resena: "Reply to Sophie's 3-star review at Oakwood Realty: warm tone, apologize that nobody told her about the viewing time change and offer her a free valuation of her apartment.",
        agenda: "The 11:00 viewing of the Maple Street apartment at Oakwood Realty was cancelled; tell me which waitlisted prospect to move up and rework the slot.",
        suscripciones: "Check the AI subscriptions and credits that Oakwood Realty pays for that expire this week, and help me decide which to cancel or keep.",
        turno: "Catch me up on Oakwood Realty: reply to Sophie warmly with a free valuation, cover the 11:00 viewing from the waitlist and tell me which subscription I can cut this week.",
      },
    },
  },
];

export const NEGOCIO_DEFECTO = NEGOCIOS[0];
export const negocioPorId = (id: unknown): Negocio => NEGOCIOS.find((n) => n.id === id) || NEGOCIO_DEFECTO;
/** Nombre, sector y frases de ejemplo del negocio en el idioma activo. */
export const textosNegocio = (n: Negocio, idioma: Idioma): Textos => (idioma === "en" ? n.en : n);
