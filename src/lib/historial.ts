import type { Idioma } from "./idioma";

/** Historiales largos 100% ficticios de Centro Aura para el modo «Contexto largo (Savant)». Deterministas (semilla fija). */

function prng(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const NOMBRES_EN = ["Hannah M.", "Daniel B.", "Claire B.", "Liam F.", "Maya P.", "Noah P.", "Ethan R.", "Chloe H.", "Owen G.", "Rachel K.", "David T.", "Sophie W.", "James W.", "Olivia G.", "Samuel R.", "Grace C.", "Henry W.", "Amelia S.", "Lucas B.", "Emily C."];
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
const PLANTILLAS_EN: { e: number; t: string }[] = [
  { e: 5, t: "The body ritual was relaxing and my skin came out glowing." },
  { e: 5, t: "Ten out of ten body ritual and great advice. I'll be back." },
  { e: 4, t: "Very good facial cleanse, although there was quite a wait on Saturday." },
  { e: 3, t: "On Saturday at 11 I waited over 20 minutes even though I had an appointment." },
  { e: 2, t: "The peel irritated my skin for a few days. Not again." },
  { e: 3, t: "Good result, but the anti-aging results don't last long." },
  { e: 5, t: "The hydrating treatment left my skin super soft. Lovely staff." },
  { e: 4, t: "Prices a bit high, but the quality justifies it." },
  { e: 2, t: "Huge wait on Saturday morning, nobody warned us about the delays." },
  { e: 5, t: "The best facial cleanse in the neighborhood, no doubt." },
  { e: 3, t: "They wouldn't take cards for small amounts, a bit inconvenient." },
  { e: 4, t: "Nice atmosphere and friendly service, the center fills up on weekends." },
];
const MESES_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export function historialResenas(n = 60, idioma: Idioma = "es"): string {
  const en = idioma === "en";
  const r = prng(20261212);
  const lineas: string[] = [];
  for (let i = 0; i < n; i++) {
    const p = (en ? PLANTILLAS_EN : PLANTILLAS)[Math.floor(r() * PLANTILLAS.length)];
    const nombre = (en ? NOMBRES_EN : NOMBRES)[Math.floor(r() * NOMBRES.length)];
    const mes = (en ? MESES_EN : MESES)[Math.min(11, Math.floor((i / n) * 12))];
    const dia = 1 + Math.floor(r() * 28);
    lineas.push((i + 1) + ". " + (en ? mes + " " + dia : dia + " " + mes) + " 2026 · " + nombre + " · " + p.e + "★ · " + p.t);
  }
  return (en ? "HISTORY (fictional reviews of Aura Studio, an aesthetics studio, 2026):\n" : "HISTORIAL (reseñas ficticias de Centro Aura, centro de estética, 2026):\n") + lineas.join("\n");
}

const SERVICIOS_EN: Record<string, string> = {
  "SynthVoice Pro (audios de redes)": "SynthVoice Pro (social audio)",
  "PixelFlow Studio (fotos de catálogo)": "PixelFlow Studio (catalog photos)",
  "AgendaFlow Plus (reservas online)": "AgendaFlow Plus (online booking)",
  "MuseText Plus (textos de redes)": "MuseText Plus (social copy)",
  "Créditos VectorLab (campañas, paquete)": "VectorLab Credits (campaigns, bundle)",
  "ClipForge (prueba convertida en pago)": "ClipForge (trial converted to paid)",
};
const SERVICIOS = [
  { n: "SynthVoice Pro (audios de redes)", c: 22, uso: [40, 30, 22, 15, 9, 7] },
  { n: "PixelFlow Studio (fotos de catálogo)", c: 18, uso: [70, 75, 80, 78, 82, 81] },
  { n: "AgendaFlow Plus (reservas online)", c: 39, uso: [60, 62, 65, 61, 66, 64] },
  { n: "MuseText Plus (textos de redes)", c: 12, uso: [35, 20, 10, 4, 0, 0] },
  { n: "Créditos VectorLab (campañas, paquete)", c: 25, uso: [0, 0, 50, 40, 35, 30] },
  { n: "ClipForge (prueba convertida en pago)", c: 15, uso: [0, 0, 0, 0, 2, 1] },
];

export function historialMovimientos(idioma: Idioma = "es"): string {
  const en = idioma === "en";
  const meses = en ? ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] : ["jul", "ago", "sep", "oct", "nov", "dic"];
  const lineas: string[] = [];
  meses.forEach((m, mi) => {
    SERVICIOS.forEach((s, si) => {
      if (s.n.startsWith("ClipForge") && mi < 4) return;
      if (s.n.startsWith("Créditos") && mi % 2 === 1) return;
      const nombre = en ? (SERVICIOS_EN[s.n] || s.n) : s.n;
      lineas.push(en ? m + " " + (3 + si * 3) + " 2026 · " + nombre + " · -€" + s.c + ".00 · usage this month " + s.uso[mi] + "%" : (3 + si * 3) + " " + m + " 2026 · " + s.n + " · -" + s.c + ",00 € · uso del mes " + s.uso[mi] + "%");
    });
  });
  if (en) return "HISTORY (fictional Aura Studio charges for AI subscriptions and credits, Jul-Dec 2026; the VectorLab credits expire on Sun Dec 13):\n" + lineas.join("\n");
  return "HISTORIAL (cargos ficticios de Centro Aura en suscripciones y créditos de IA, jul-dic 2026; los créditos VectorLab caducan el dom 13 dic):\n" + lineas.join("\n");
}
