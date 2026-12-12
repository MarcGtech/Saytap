/** Programas OpenUI Lang de ejemplo (datos 100% ficticios de Centro Aura, centro de estética). Sirven de ejemplos para el modelo y de respaldo en streaming. */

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

export type Caso = "resena" | "agenda" | "suscripciones" | "turno";

export function detectarCaso(texto: string): Caso {
  const t = texto.toLowerCase();
  if (/ponme al d[ií]a|todo en 1|todo en uno|resumen del d[ií]a|mi turno/.test(t)) return "turno";
  const sus = /suscrip|cr[eé]dito|renova|caduc|gasto|cancelar o mantener/.test(t);
  const age = /cita|agenda|hueco|lista de espera|adelantar|cancelad/.test(t);
  const res = /rese[ñn]a|resp[oó]nde|estrellas/.test(t);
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

/** Ajusta tono y gesto de la línea RespuestaResena según una frase o regla («más breve», «15%», «sin oferta»…). */
function ajustarResena(programa: string, texto: string): string {
  const t = texto.toLowerCase();
  const tono = /breve|corta|corto/.test(t) ? "breve" : /formal|de usted/.test(t) ? "formal" : /cercan/.test(t) ? "cercano" : null;
  const gesto = /15\s*%|descuento/.test(t) ? "descuento" : /sin oferta|nada de oferta|sin regalo/.test(t) ? "ninguno" : /tratamiento|gratis|regal/.test(t) ? "cafe" : null;
  if (!tono && !gesto) return programa;
  return programa.split("\n").map((l) => {
    if (!/= *RespuestaResena\(/.test(l)) return l;
    const m = l.match(/,\s*"(cercano|formal|breve)"\s*,\s*"(cafe|descuento|ninguno)"\s*(,\s*"[^"]*"\s*)?\)\s*$/);
    if (m) return l.slice(0, m.index) + ', "' + (tono || m[1]) + '", "' + (gesto || m[2]) + '"' + (m[3] || "") + ")";
    return l.replace(/\)\s*$/, ', "' + (tono || "cercano") + '", "' + (gesto || "ninguno") + '")');
  }).join("\n");
}

/** Respaldo local del modo edición: aplica los ajustes típicos sobre el programa existente. */
export function editarRespaldo(programa: string, texto: string): string {
  let p = ajustarResena(programa, texto);
  const t = texto.toLowerCase();
  // Agenda: «ofrécele el hueco primero a X» → X pasa a la cabeza de la lista de espera.
  const lineas = p.split("\n");
  const cands = lineas.map((l) => l.match(/^(\w+)\s*=\s*Candidato\("([^"]+)"/)).filter(Boolean) as RegExpMatchArray[];
  const elegido = cands.find((m) => t.includes(m[2].toLowerCase()) || t.includes(m[2].split(" ")[0].toLowerCase())) || (/segund/.test(t) ? cands[1] : /tercer/.test(t) ? cands[2] : undefined);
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
  // Gastos: «cancela todo lo que tenga menos del N% de uso».
  const umbral = t.match(/menos del?\s*(\d+)\s*%/);
  if (umbral && /cancel|corta|quita/.test(t)) {
    const n = Number(umbral[1]);
    p = p.split("\n").map((l) => {
      const m = l.match(/=\s*Suscripcion\("[^"]+",\s*"suscripcion",\s*[\d.]+,\s*"[^"]*",\s*([\d.]+)/);
      return m && Number(m[1]) < n ? l.replace(/"(mantener|cancelar|usar)"\)\s*$/, '"cancelar")') : l;
    }).join("\n");
  }
  // Gastos: «mantén X», «cancela X», «usa los créditos de X».
  const clausulas = t.split(/,| y | pero /);
  p = p.split("\n").map((l) => {
    const m = l.match(/=\s*Suscripcion\("([^"]+)"/);
    if (!m) return l;
    const nombre = m[1].toLowerCase();
    const c = clausulas.find((x) => x.includes(nombre) || x.includes(nombre.split(" ")[0]));
    if (!c) return l;
    const rec = /mant[eé]n|qu[eé]date|conserva/.test(c) ? "mantener" : /cancel|corta|quita/.test(c) ? "cancelar" : /usa|gasta/.test(c) ? "usar" : null;
    return rec ? l.replace(/"(mantener|cancelar|usar)"\)\s*$/, '"' + rec + '")') : l;
  }).join("\n");
  return p;
}

export function programaRespaldo(caso: Caso, contextoLargo = false, reglas: string[] = [], negocio = "Centro Aura"): string {
  let p: string;
  if (caso === "agenda") p = PROGRAMA_AGENDA;
  else if (caso === "suscripciones") p = PROGRAMA_SUSCRIPCIONES;
  else if (caso === "turno") p = PROGRAMA_TURNO;
  else p = contextoLargo ? PROGRAMA_HALLAZGOS_RESENAS : PROGRAMA_RESENA;
  // Las reglas de Centro Aura también se aplican en el respaldo (tono y gesto de las reseñas).
  for (const r of reglas) p = ajustarResena(p, r);
  return negocio === "Centro Aura" ? p : p.split("Centro Aura").join(negocio);
}
