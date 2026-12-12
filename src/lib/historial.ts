/** Historiales largos 100% ficticios de Centro Aura para el modo «Contexto largo (Savant)». Deterministas (semilla fija). */

function prng(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const NOMBRES = ["Laura M.", "Carlos R.", "Marta V.", "Diego S.", "Lucía P.", "Andrés G.", "Elena T.", "Raúl B.", "Nuria C.", "Sergio L.", "Paula H.", "Javier O.", "Irene F.", "Óscar D.", "Clara N.", "Tomás E.", "Alba R.", "Víctor A.", "Sara Q.", "Mario J."];
const PLANTILLAS: { e: number; t: string }[] = [
  { e: 5, t: "El ritual corporal fue relajante y la piel quedó luminosa." },
  { e: 5, t: "Ritual corporal de diez y muy buen asesoramiento. Repetiré." },
  { e: 4, t: "Muy buena limpieza facial, aunque el sábado hubo bastante espera." },
  { e: 3, t: "El sábado a las 11 esperé más de 20 minutos aunque tenía cita." },
  { e: 2, t: "El peeling me irritó la piel unos días. Otra vez." },
  { e: 3, t: "Buen resultado, pero los resultados del antiedad duran poco." },
  { e: 5, t: "El tratamiento hidratante dejó la piel suavísima. Personal encantador." },
  { e: 4, t: "Precios algo altos, pero la calidad lo justifica." },
  { e: 2, t: "Espera enorme el sábado por la mañana, nadie avisaba de los retrasos." },
  { e: 5, t: "La mejor limpieza facial del barrio, sin duda." },
  { e: 3, t: "No aceptaban tarjeta para importes pequeños, un poco incómodo." },
  { e: 4, t: "Buen ambiente y trato cercano, el centro se llena los fines de semana." },
];
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export function historialResenas(n = 60): string {
  const r = prng(20261212);
  const lineas: string[] = [];
  for (let i = 0; i < n; i++) {
    const p = PLANTILLAS[Math.floor(r() * PLANTILLAS.length)];
    const nombre = NOMBRES[Math.floor(r() * NOMBRES.length)];
    const mes = MESES[Math.min(11, Math.floor((i / n) * 12))];
    const dia = 1 + Math.floor(r() * 28);
    lineas.push((i + 1) + ". " + dia + " " + mes + " 2026 · " + nombre + " · " + p.e + "★ · " + p.t);
  }
  return "HISTORIAL (reseñas ficticias de Centro Aura, centro de estética, 2026):\n" + lineas.join("\n");
}

const SERVICIOS = [
  { n: "SynthVoice Pro (audios de redes)", c: 22, uso: [40, 30, 22, 15, 9, 7] },
  { n: "PixelFlow Studio (fotos de catálogo)", c: 18, uso: [70, 75, 80, 78, 82, 81] },
  { n: "AgendaFlow Plus (reservas online)", c: 39, uso: [60, 62, 65, 61, 66, 64] },
  { n: "MuseText Plus (textos de redes)", c: 12, uso: [35, 20, 10, 4, 0, 0] },
  { n: "Créditos VectorLab (campañas, paquete)", c: 25, uso: [0, 0, 50, 40, 35, 30] },
  { n: "ClipForge (prueba convertida en pago)", c: 15, uso: [0, 0, 0, 0, 2, 1] },
];

export function historialMovimientos(): string {
  const meses = ["jul", "ago", "sep", "oct", "nov", "dic"];
  const lineas: string[] = [];
  meses.forEach((m, mi) => {
    SERVICIOS.forEach((s, si) => {
      if (s.n.startsWith("ClipForge") && mi < 4) return;
      if (s.n.startsWith("Créditos") && mi % 2 === 1) return;
      lineas.push((3 + si * 3) + " " + m + " 2026 · " + s.n + " · -" + s.c + ",00 € · uso del mes " + s.uso[mi] + "%");
    });
  });
  return "HISTORIAL (cargos ficticios de Centro Aura en suscripciones y créditos de IA, jul-dic 2026; los créditos VectorLab caducan el dom 13 dic):\n" + lineas.join("\n");
}
