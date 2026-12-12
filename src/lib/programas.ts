import type { Idioma } from "./idioma";

/** Programas OpenUI Lang de ejemplo (datos 100% ficticios de Centro Aura, centro de estética) en español e inglés. Sirven de ejemplos para el modelo y de respaldo en streaming. */

export const PROGRAMA_RESENA = [
  'root = Pantalla("Responder reseña", "Centro Aura · reseña en Google", [resena])',
  'resena = RespuestaResena("Centro Aura", "Laura Méndez", 3, "Sábado, 5 dic 2026", "La limpieza facial me dejó la piel genial, pero el sábado tuve que esperar casi 25 minutos aunque tenía cita a mi hora y nadie nos avisó de nada. Una pena, porque el trato y el resultado son de lo mejor del barrio.", "la espera del sábado", "Sentimos mucho que tuvieras que esperar tanto el sábado: se nos juntaron dos citas largas y no supimos avisarte a tiempo. Ya hemos reorganizado la agenda de los sábados para que no vuelva a pasar.", "Lamentamos sinceramente la espera que sufrió el pasado sábado. Se nos solaparon dos servicios largos y no lo comunicamos como debíamos; ya hemos reorganizado la agenda de los sábados.", "cercano", "cafe")',
].join("\n");

export const PROGRAMA_AGENDA = [
  'root = Pantalla("Recolocar hueco", "Centro Aura · hoy", [agenda])',
  'agenda = AgendaHueco("Centro Aura", "Sábado 12 dic", "11:00", 60, "Carlos Ruiz", "Limpieza facial", [c1, c2, c3, c4], [k1, k2, k3])',
  'c1 = Cita("09:00", "10:00", "Marta Vega", "Limpieza facial")',
  'c2 = Cita("10:00", "11:00", "Pablo Iriarte", "Diagnóstico de piel y peeling")',
  'c3 = Cita("12:00", "13:30", "Nerea Castillo", "Tratamiento facial antiedad")',
  'c4 = Cita("13:30", "14:00", "Iván Lozano", "Maquillaje para evento")',
  'k1 = Candidato("Diego Soto", "Limpieza facial", 60, "mar 15 dic, 16:00", "alto", "Mismo servicio y duración; pidió adelantar si se liberaba algo.")',
  'k2 = Candidato("Sofía Arranz", "Tratamiento hidratante", 45, "jue 17 dic, 9:30", "medio", "Cabe en 45 min y quedan 15 min de margen.")',
  'k3 = Candidato("Hugo Prieto", "Ritual corporal completo", 180, "lun 21 dic, 8:00", "bajo", "No cabe: necesita unas 3 horas de trabajo.")',
].join("\n");

export const PROGRAMA_SUSCRIPCIONES = [
  'root = Pantalla("Gastos del mes", "Centro Aura · renuevan o caducan del 13 al 18 de diciembre", [plan])',
  'plan = PlanAhorro("Esta semana", [s1, s2, s3, s4, s5])',
  's1 = Suscripcion("Créditos VectorLab", "creditos", 25, "Dom 13 dic", 30, "1.750 de 2.500 créditos sin usar en campañas", "usar")',
  's2 = Suscripcion("SynthVoice Pro", "suscripcion", 22, "Lun 14 dic", 12, "7 de 60 minutos de voz para audios de redes", "cancelar")',
  's3 = Suscripcion("PixelFlow Studio", "suscripcion", 18, "Mié 16 dic", 81, "Se usa casi a diario para fotos de catálogo", "mantener")',
  's4 = Suscripcion("AgendaFlow Plus", "suscripcion", 39, "Jue 17 dic", 64, "Reservas online del centro; se usa a diario", "mantener")',
  's5 = Suscripcion("MuseText Plus", "suscripcion", 12, "Vie 18 dic", 4, "Textos para redes sin uso en 5 semanas", "cancelar")',
].join("\n");

export const PROGRAMA_HALLAZGOS_RESENAS = [
  'root = Pantalla("Responder reseña", "Centro Aura · 60 reseñas analizadas", [hz, resena])',
  'hz = Hallazgos("Lo que repiten tus clientes", "60 reseñas ficticias de Centro Aura, ene a dic 2026", [h1, h2, h3])',
  'h1 = Hallazgo("Esperas los sábados", "14 de 60", "Las quejas por espera se concentran los sábados de 10 a 12 h.", "Reforzar sábados 10-12 h")',
  'h2 = Hallazgo("Irritación tras peeling", "9 de 60", "Algunas clientas notan irritación los días después del peeling.", "Revisar protocolo de peeling")',
  'h3 = Hallazgo("Ritual corporal, lo más valorado", "31 de 60", "El ritual corporal aparece en la mitad de las reseñas de 5 estrellas.", "Destacarlo en redes")',
].join("\n") + "\n" + PROGRAMA_RESENA.split("\n")[1];

/** «Ponme al día»: una sola Pantalla con el progreso del turno y los tres bloques accionables. */
export const PROGRAMA_TURNO = [
  'root = Pantalla("Ponme al día", "Centro Aura · turno de hoy, sábado 12 dic", [turno, resena, agenda, plan])',
  'turno = ResumenTurno("Tu turno, al día", "Reseña de Laura, hueco de las 11:00 y gastos de esta semana")',
  PROGRAMA_RESENA.split("\n")[1],
  ...PROGRAMA_AGENDA.split("\n").slice(1),
  ...PROGRAMA_SUSCRIPCIONES.split("\n").slice(1),
].join("\n");

/* ---------- English ---------- */

export const PROGRAMA_RESENA_EN = [
  'root = Pantalla("Reply to review", "Aura Studio · Google review", [resena])',
  'resena = RespuestaResena("Aura Studio", "Hannah Miller", 3, "Saturday, Dec 5, 2026", "The facial cleanse left my skin glowing, but on Saturday I had to wait almost 25 minutes even though I arrived on time for my appointment and nobody told us anything. A shame, because the care and the results are among the best in the neighborhood.", "Saturday\'s wait", "We are so sorry you had to wait that long on Saturday: two long appointments overlapped and we did not let you know in time. We have already reorganized our Saturday schedule so it does not happen again.", "We sincerely apologize for the wait you experienced last Saturday. Two long services overlapped and we did not communicate this as we should have; we have already reorganized the Saturday schedule.", "cercano", "cafe")',
].join("\n");

export const PROGRAMA_AGENDA_EN = [
  'root = Pantalla("Reschedule slot", "Aura Studio · today", [agenda])',
  'agenda = AgendaHueco("Aura Studio", "Saturday Dec 12", "11:00", 60, "Daniel Brooks", "Facial cleanse", [c1, c2, c3, c4], [k1, k2, k3])',
  'c1 = Cita("09:00", "10:00", "Claire Bennett", "Facial cleanse")',
  'c2 = Cita("10:00", "11:00", "Liam Foster", "Skin assessment and peel")',
  'c3 = Cita("12:00", "13:30", "Maya Patel", "Anti-aging facial")',
  'c4 = Cita("13:30", "14:00", "Noah Parker", "Event makeup")',
  'k1 = Candidato("Ethan Ross", "Facial cleanse", 60, "Tue Dec 15, 4:00 PM", "alto", "Same service and length; asked to move up if anything opened.")',
  'k2 = Candidato("Chloe Hayes", "Hydrating treatment", 45, "Thu Dec 17, 9:30 AM", "medio", "Fits in 45 min with 15 min to spare.")',
  'k3 = Candidato("Owen Grant", "Full body ritual", 180, "Mon Dec 21, 8:00 AM", "bajo", "Does not fit: needs about 3 hours of work.")',
].join("\n");

export const PROGRAMA_SUSCRIPCIONES_EN = [
  'root = Pantalla("Monthly spend", "Aura Studio · renewing or expiring Dec 13-18", [plan])',
  'plan = PlanAhorro("This week", [s1, s2, s3, s4, s5])',
  's1 = Suscripcion("VectorLab Credits", "creditos", 25, "Sun Dec 13", 30, "1,750 of 2,500 campaign credits unused", "usar")',
  's2 = Suscripcion("SynthVoice Pro", "suscripcion", 22, "Mon Dec 14", 12, "7 of 60 voice minutes used for social audio", "cancelar")',
  's3 = Suscripcion("PixelFlow Studio", "suscripcion", 18, "Wed Dec 16", 81, "Used almost daily for catalog photos", "mantener")',
  's4 = Suscripcion("AgendaFlow Plus", "suscripcion", 39, "Thu Dec 17", 64, "Online bookings for the center; used daily", "mantener")',
  's5 = Suscripcion("MuseText Plus", "suscripcion", 12, "Fri Dec 18", 4, "Social copy untouched for 5 weeks", "cancelar")',
].join("\n");

export const PROGRAMA_HALLAZGOS_RESENAS_EN = [
  'root = Pantalla("Reply to review", "Aura Studio · 60 reviews analyzed", [hz, resena])',
  'hz = Hallazgos("What your customers keep saying", "60 fictional Aura Studio reviews, Jan to Dec 2026", [h1, h2, h3])',
  'h1 = Hallazgo("Saturday waits", "14 of 60", "Wait complaints cluster on Saturdays from 10 am to 12 pm.", "Add staff Sat 10-12")',
  'h2 = Hallazgo("Irritation after peels", "9 of 60", "Some clients notice irritation in the days after a peel.", "Review peel protocol")',
  'h3 = Hallazgo("Body ritual, most loved", "31 of 60", "The body ritual appears in half of the 5-star reviews.", "Feature it on social")',
].join("\n") + "\n" + PROGRAMA_RESENA_EN.split("\n")[1];

export const PROGRAMA_TURNO_EN = [
  'root = Pantalla("Catch me up", "Aura Studio · today\'s shift, Saturday Dec 12", [turno, resena, agenda, plan])',
  'turno = ResumenTurno("Your shift, on track", "Hannah\'s review, the 11:00 slot and this week\'s spending")',
  PROGRAMA_RESENA_EN.split("\n")[1],
  ...PROGRAMA_AGENDA_EN.split("\n").slice(1),
  ...PROGRAMA_SUSCRIPCIONES_EN.split("\n").slice(1),
].join("\n");

export type Caso = "resena" | "agenda" | "suscripciones" | "turno";

export function detectarCaso(texto: string): Caso {
  const t = texto.toLowerCase();
  if (/ponme al d[ií]a|todo en 1|todo en uno|resumen del d[ií]a|mi turno|catch me up|bring me up to speed|all in one|all in 1|daily summary|my shift/.test(t)) return "turno";
  const sus = /suscrip|cr[eé]dito|renova|caduc|gasto|cancelar o mantener|subscri|credit|renew|expir|spend|cancel or keep/.test(t);
  const age = /cita|agenda|hueco|lista de espera|adelantar|cancelad|appointment|schedule|\bslot|waitlist|waiting list|move up|cancell?ed/.test(t);
  const res = /rese[ñn]a|resp[oó]nde|estrellas|\breply|\brespond|\bstars?\b|(customer|client|google|guest)\s+reviews?|review (from|by|of)\b|'s review/.test(t);
  if (Number(sus) + Number(age) + Number(res) >= 2) return "turno";
  if (sus) return "suscripciones";
  if (age) return "agenda";
  return "resena";
}

/** Caso de una pantalla ya dibujada (modo edición). */
export function casoDePrograma(programa: string): Caso {
  const n = Number(programa.includes("RespuestaResena(")) + Number(programa.includes("AgendaHueco(")) + Number(programa.includes("PlanAhorro("));
  if (n >= 2 || programa.includes("ResumenTurno(")) return "turno";
  if (programa.includes("AgendaHueco(")) return "agenda";
  if (programa.includes("PlanAhorro(")) return "suscripciones";
  return "resena";
}

/** Ajusta tono y gesto de la línea RespuestaResena según una frase o regla («más breve», «15%», «sin oferta», «shorter», «15% off»…). */
function ajustarResena(programa: string, texto: string): string {
  const t = texto.toLowerCase();
  const tono = /breve|corta|corto|brief|short/.test(t) ? "breve" : /formal|de usted/.test(t) ? "formal" : /cercan|warm|friendly/.test(t) ? "cercano" : null;
  const gesto = /15\s*%|descuento|discount/.test(t) ? "descuento" : /sin oferta|nada de oferta|sin regalo|no offer|without (an )?offer|no gift/.test(t) ? "ninguno" : /tratamiento|gratis|regal|treatment|free|gift|complimentary|valuation/.test(t) ? "cafe" : null;
  if (!tono && !gesto) return programa;
  return programa.split("\n").map((l) => {
    if (!/= *RespuestaResena\(/.test(l)) return l;
    const m = l.match(/,\s*"(cercano|formal|breve)"\s*,\s*"(cafe|descuento|ninguno)"\s*(,\s*"[^"]*"\s*)?\)\s*$/);
    if (m) return l.slice(0, m.index) + ', "' + (tono || m[1]) + '", "' + (gesto || m[2]) + '"' + (m[3] || "") + ")";
    return l.replace(/\)\s*$/, ', "' + (tono || "cercano") + '", "' + (gesto || "ninguno") + '")');
  }).join("\n");
}

/** Respaldo local del modo edición: aplica los ajustes típicos sobre el programa existente (frases en español o inglés). */
export function editarRespaldo(programa: string, texto: string): string {
  let p = ajustarResena(programa, texto);
  const t = texto.toLowerCase();
  // Agenda: «ofrécele el hueco primero a X» → X pasa a la cabeza de la lista de espera.
  const lineas = p.split("\n");
  const cands = lineas.map((l) => l.match(/^(\w+)\s*=\s*Candidato\("([^"]+)"/)).filter(Boolean) as RegExpMatchArray[];
  const elegido = cands.find((m) => t.includes(m[2].toLowerCase()) || t.includes(m[2].split(" ")[0].toLowerCase())) || (/segund|\bsecond\b/.test(t) ? cands[1] : /tercer|\bthird\b/.test(t) ? cands[2] : undefined);
  if (elegido) {
    p = lineas.map((l) => {
      if (/= *AgendaHueco\(/.test(l)) {
        return l.replace(/\[([^\]]*)\]\s*\)\s*$/, (_x, lista: string) => {
          const ids = lista.split(",").map((s) => s.trim()).filter(Boolean);
          const resto = ids.filter((i) => i !== elegido[1]);
          return "[" + [elegido[1], ...resto].join(", ") + "])";
        });
      }
      if (l.startsWith(elegido[1] + " ")) return l.replace(/"(alto|medio|bajo)"/, '"alto"');
      return l;
    }).join("\n");
  }
  // Gastos: «cancela todo lo que tenga menos del N% de uso» / «cancel everything under N% usage».
  const umbral = t.match(/(?:menos del?|(?:less|lower|fewer) than|under|below)\s*(\d+)\s*%/);
  if (umbral && /cancel|corta|quita|\bcut\b|\bdrop\b/.test(t)) {
    const n = Number(umbral[1]);
    p = p.split("\n").map((l) => {
      const m = l.match(/=\s*Suscripcion\("[^"]+",\s*"suscripcion",\s*[\d.]+,\s*"[^"]*",\s*([\d.]+)/);
      return m && Number(m[1]) < n ? l.replace(/"(mantener|cancelar|usar)"\)\s*$/, '"cancelar")') : l;
    }).join("\n");
  }
  // Gastos: «mantén X», «cancela X», «usa los créditos de X» / «keep X», «cancel X», «use the credits».
  const clausulas = t.split(/,| y | pero | and | but /);
  p = p.split("\n").map((l) => {
    const m = l.match(/=\s*Suscripcion\("([^"]+)"/);
    if (!m) return l;
    const nombre = m[1].toLowerCase();
    const c = clausulas.find((x) => x.includes(nombre) || x.includes(nombre.split(" ")[0]));
    if (!c) return l;
    const rec = /mant[eé]n|qu[eé]date|conserva|\bkeep\b|\bstay\b|\bretain\b/.test(c) ? "mantener" : /cancel|corta|quita|\bcut\b|\bdrop\b/.test(c) ? "cancelar" : /usa|gasta|\buse\b|\bspend\b|\bredeem\b/.test(c) ? "usar" : null;
    return rec ? l.replace(/"(mantener|cancelar|usar)"\)\s*$/, '"' + rec + '")') : l;
  }).join("\n");
  return p;
}

export function programaRespaldo(caso: Caso, contextoLargo = false, reglas: string[] = [], negocio = "Centro Aura", idioma: Idioma = "es"): string {
  const en = idioma === "en";
  let p: string;
  if (caso === "agenda") p = en ? PROGRAMA_AGENDA_EN : PROGRAMA_AGENDA;
  else if (caso === "suscripciones") p = en ? PROGRAMA_SUSCRIPCIONES_EN : PROGRAMA_SUSCRIPCIONES;
  else if (caso === "turno") p = en ? PROGRAMA_TURNO_EN : PROGRAMA_TURNO;
  else p = contextoLargo ? (en ? PROGRAMA_HALLAZGOS_RESENAS_EN : PROGRAMA_HALLAZGOS_RESENAS) : en ? PROGRAMA_RESENA_EN : PROGRAMA_RESENA;
  // Las reglas de Centro Aura también se aplican en el respaldo (tono y gesto de las reseñas).
  for (const r of reglas) p = ajustarResena(p, r);
  const base = en ? "Aura Studio" : "Centro Aura";
  if (negocio === base) return p;
  p = p.split(base).join(negocio);
  // En inglés, los otros negocios tienen sus propios clientes ficticios con nombres naturales.
  const clientes = en ? CLIENTES_EN[negocio] : undefined;
  if (clientes) for (const [de, a] of Object.entries(clientes)) p = p.split(de).join(a);
  return p;
}

const CLIENTES_EN: Record<string, Record<string, string>> = {
  "North Advisory": {
    "Hannah Miller": "David Turner", "Hannah's review": "David's review",
    "Daniel Brooks": "Rachel Kim", "Claire Bennett": "James Walker", "Liam Foster": "Olivia Grant", "Maya Patel": "Samuel Reed", "Noah Parker": "Grace Coleman",
    "Ethan Ross": "Henry Walsh", "Chloe Hayes": "Amelia Scott", "Owen Grant": "Lucas Bennett",
  },
  "Oakwood Realty": {
    "Hannah Miller": "Sophie Ward", "Hannah's review": "Sophie's review",
    "Daniel Brooks": "Jack Turner", "Claire Bennett": "Emily Carter", "Liam Foster": "Nathan Hughes", "Maya Patel": "Ava Mitchell", "Noah Parker": "Benjamin Clark",
    "Ethan Ross": "Harper Lewis", "Chloe Hayes": "Logan Price", "Owen Grant": "Ella Morgan",
  },
};
