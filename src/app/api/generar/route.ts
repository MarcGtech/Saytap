import { setDefaultResultOrder } from "node:dns";

import librarySpec from "@/generated/spec.json";
import { generateSystemPrompt, type LibrarySpec } from "@openuidev/lang-core";

import { historialMovimientos, historialResenas } from "@/lib/historial";
import { casoDePrograma, detectarCaso, editarRespaldo, programaRespaldo } from "@/lib/programas";
import { normalizarIdioma, type Idioma } from "@/lib/idioma";
import { negocioPorId, textosNegocio } from "@/lib/negocios";
import { limpiarNombresEn, streamNombresEn } from "@/lib/nombres-en";
import { promptOptionsPara } from "@/lib/prompt-options";

export const runtime = "nodejs";

// Algunos entornos resuelven IPv6 sin salida y fetch se queda colgado: preferimos IPv4.
try {
  setDefaultResultOrder("ipv4first");
} catch {
  /* sin efecto fuera de Node */
}

/** Savant razona antes de escribir: si no llega texto visible en este tiempo, entra Gemini. */
const TIMEOUT_SAVANT_MS = Number(process.env.SAVANT_TIMEOUT_MS || 18000);
/** Primer texto de cada modelo Gemini y presupuesto total: Netlify corta las funciones a ~30 s. */
const TIMEOUT_GEMINI_MS = Number(process.env.GEMINI_TIMEOUT_MS || 8000);
const PRESUPUESTO_MS = Number(process.env.PRESUPUESTO_MS || 27000);
/** Límite suave por IP (ventana deslizante de 1 minuto) para no quemar la cuota gratuita si alguien spamea. */
const LIMITE_POR_MIN = Number(process.env.LIMITE_POR_MIN || 18);
const CACHE_MAX = 40;
const CACHE_TTL_MS = 10 * 60 * 1000;
const ENFRIAMIENTO_429_MS = 60 * 1000;
export const dynamic = "force-dynamic";

// El spec generado puede traer sus propias promptOptions: usamos las del proyecto.
const { promptOptions: _ignorado, ...spec } = librarySpec as LibrarySpec & { promptOptions?: unknown };
void _ignorado;
const SISTEMAS: Record<Idioma, string> = {
  es: generateSystemPrompt({ library: spec as LibrarySpec, promptOptions: promptOptionsPara("es") }),
  en: generateSystemPrompt({ library: spec as LibrarySpec, promptOptions: promptOptionsPara("en") }),
};
const SYSTEM = SISTEMAS.es;

// Cadena de modelos: los configurados primero y, al final, tres modelos de respaldo verificados con la clave gratuita (la cuota diaria gratuita es por modelo).
const MODELOS_GEMINI = Array.from(new Set([
  ...(process.env.GEMINI_MODEL || "gemini-3-flash-preview,gemini-3.8-flash").split(",").map((s) => s.trim()).filter(Boolean),
  "gemini-3.6-flash",
  "gemini-3.1-flash-lite",
  "gemini-flash-lite-latest",
]));
const MODELO_SAVANT = process.env.SAVANT_MODEL || "subq-savant-latest";
// Vertex AI Express: cuota aparte de Google AI Studio; entra si todos los modelos de AI Studio fallan (429, 5xx, timeout).
const MODELOS_VERTEX = (process.env.VERTEX_MODEL || "gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-3.5-flash").split(",").map((s) => s.trim()).filter(Boolean);

type Motor = { nombre: "gemini" | "savant" | "respaldo"; modelo: string; motivo?: string };
type Extractor = (json: unknown) => string;

class ErrorRecuperable extends Error {}

// ---- Estado en memoria (por instancia; en serverless es "lo mejor posible") ----
type EntradaCache = { texto: string; motor: Motor; caso: string; en: number };
const cache = new Map<string, EntradaCache>();
const visitas = new Map<string, number[]>();
const enfriamiento = new Map<string, number>();

function hash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

function cacheLeer(clave: string): EntradaCache | null {
  const e = cache.get(clave);
  if (!e) return null;
  if (Date.now() - e.en > CACHE_TTL_MS) {
    cache.delete(clave);
    return null;
  }
  cache.delete(clave); // LRU: se reinserta como la más reciente
  cache.set(clave, e);
  return e;
}

function cacheGuardar(clave: string, e: EntradaCache) {
  cache.delete(clave);
  cache.set(clave, e);
  while (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value as string);
}

function ipDe(req: Request): string {
  const h = req.headers;
  return (h.get("x-nf-client-connection-ip") || h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "anon").trim();
}

/** true = permitido (y registra la visita); false = supera el límite por minuto. */
function permitir(ip: string): boolean {
  const ahora = Date.now();
  const recientes = (visitas.get(ip) || []).filter((t) => ahora - t < 60000);
  if (recientes.length >= LIMITE_POR_MIN) {
    visitas.set(ip, recientes);
    return false;
  }
  recientes.push(ahora);
  visitas.set(ip, recientes);
  if (visitas.size > 500) for (const [k, v] of visitas) if (!v.some((t) => ahora - t < 60000)) visitas.delete(k);
  return true;
}

/** Copia el stream al cliente y, si termina bien con un programa OpenUI válido, lo guarda en la caché. */
function conCaptura(stream: ReadableStream<Uint8Array>, alTerminar: (texto: string) => void): ReadableStream<Uint8Array> {
  const lector = stream.getReader();
  const dec = new TextDecoder();
  let acumulado = "";
  return new ReadableStream({
    async pull(ctrl) {
      const { done, value } = await lector.read();
      if (done) {
        acumulado += dec.decode();
        ctrl.close();
        alTerminar(acumulado);
        return;
      }
      acumulado += dec.decode(value, { stream: true });
      ctrl.enqueue(value);
    },
    cancel() {
      void lector.cancel();
    },
  });
}

function hoy(idioma: Idioma): string {
  return new Date().toLocaleDateString(idioma === "en" ? "en-US" : "es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" });
}

/** Prompt del sistema (en el idioma pedido) con las reglas vivas del negocio inyectadas. */
function sistemaCon(reglas: string[], negocio: { nombre: string; sector: string }, idioma: Idioma): string {
  const en = idioma === "en";
  let s = SISTEMAS[idioma];
  if (negocio.nombre !== (en ? "Aura Studio" : "Centro Aura")) {
    s += en
      ? "\n\nBUSINESS FOR THIS REQUEST: " + negocio.nombre + " (" + negocio.sector.toLowerCase() + ", fictional). Use it instead of Aura Studio: adapt services, appointments or viewings, clients, AI tools, amounts and texts to that sector, and start the Pantalla context with \"" + negocio.nombre + "\". Write everything in English."
      : "\n\nNEGOCIO DE ESTA PETICIÓN: " + negocio.nombre + " (" + negocio.sector.toLowerCase() + ", ficticio). Úsalo en lugar de Centro Aura: adapta servicios, citas o visitas, clientes, herramientas de IA, importes y textos a ese sector, y empieza el contexto de Pantalla por \"" + negocio.nombre + "\".";
  }
  if (en) s += "\n\nLANGUAGE: every visible string must be in natural English. Keep the enum identifiers (cercano, formal, breve, cafe, descuento, ninguno, suscripcion, creditos, mantener, cancelar, usar, alto, medio, bajo) exactly as they are.";
  if (!reglas.length) return s;
  if (en) {
    return s + "\n\nACTIVE RULES FOR " + negocio.nombre.toUpperCase() + " (saved by the owner with one tap; ALWAYS apply them to the screen you draw, unless the user's phrase explicitly asks for something else):\n" +
      reglas.map((r, i) => (i + 1) + ". " + r).join("\n") +
      "\nExamples: if a rule sets the tone or gesture of the review replies, use those values in the tono and gesto props of RespuestaResena; if it sets schedule or spending criteria, reflect them in the order of candidates and in the recommendations.";
  }
  return s + "\n\nREGLAS ACTIVAS DE " + negocio.nombre.toUpperCase() + " (guardadas por el dueño con un toque; aplícalas SIEMPRE en la pantalla que dibujes, salvo que la frase del usuario pida explícitamente otra cosa):\n" +
    reglas.map((r, i) => (i + 1) + ". " + r).join("\n") +
    "\nEjemplos: si una regla fija tono o gesto de las reseñas, usa esos valores en las props tono y gesto de RespuestaResena; si fija criterios de agenda o gastos, refléjalos en el orden de candidatos y en las recomendaciones.";
}

async function abrirGemini(modelo: string, mensaje: string, signal: AbortSignal, sistema = SYSTEM, vertex = false): Promise<Response> {
  const key = vertex ? process.env.VERTEX_API_KEY : process.env.GEMINI_API_KEY;
  if (!key) throw new ErrorRecuperable(vertex ? "sin VERTEX_API_KEY" : "sin GEMINI_API_KEY");
  const url = vertex
    ? "https://aiplatform.googleapis.com/v1/publishers/google/models/" + encodeURIComponent(modelo) + ":streamGenerateContent?alt=sse"
    : "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(modelo) + ":streamGenerateContent?alt=sse";
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sistema }] },
        contents: [{ role: "user", parts: [{ text: mensaje }] }],
        generationConfig: { temperature: 0.5, maxOutputTokens: 4096, thinkingConfig: { thinkingBudget: 0 } },
      }),
    });
  } catch (e) {
    throw new ErrorRecuperable("red: " + (e as Error).message);
  }
  if (!res.ok) {
    const cuerpo = (await res.text()).slice(0, 300);
    throw new ErrorRecuperable("HTTP " + res.status + " " + cuerpo.replace(/\s+/g, " "));
  }
  return res;
}

async function abrirSavant(mensaje: string, signal: AbortSignal, sistema = SYSTEM): Promise<Response> {
  const key = process.env.SUBQ_API_KEY;
  if (!key) throw new ErrorRecuperable("sin SUBQ_API_KEY");
  let res: Response;
  try {
    res = await fetch("https://api.subq.ai/v1/chat/completions", {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
      body: JSON.stringify({
        model: MODELO_SAVANT,
        stream: true,
        reasoning_effort: "low",
        max_tokens: 6000,
        messages: [
          { role: "system", content: sistema },
          { role: "user", content: mensaje },
        ],
      }),
    });
  } catch (e) {
    throw new ErrorRecuperable("red: " + (e as Error).message);
  }
  if (!res.ok) {
    const cuerpo = (await res.text()).slice(0, 300);
    throw new ErrorRecuperable("HTTP " + res.status + " " + cuerpo.replace(/\s+/g, " "));
  }
  return res;
}

const textoGemini: Extractor = (j) => {
  const parts = (j as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[] })?.candidates?.[0]?.content?.parts || [];
  return parts.filter((p) => !p.thought).map((p) => p.text || "").join("");
};
const textoOpenAI: Extractor = (j) => (j as { choices?: { delta?: { content?: string } }[] })?.choices?.[0]?.delta?.content || "";

/** Convierte un stream SSE del proveedor en texto OpenUI Lang plano. */
function sseATexto(res: Response, extraer: Extractor): ReadableStream<Uint8Array> {
  const lector = res.body!.getReader();
  const dec = new TextDecoder();
  const enc = new TextEncoder();
  let resto = "";
  return new ReadableStream({
    async pull(ctrl) {
      try {
        // Seguimos leyendo hasta tener texto visible (los trozos de razonamiento no traen contenido).
        for (;;) {
          const { done, value } = await lector.read();
          if (done) {
            ctrl.close();
            return;
          }
          resto += dec.decode(value, { stream: true });
          const lineas = resto.split("\n");
          resto = lineas.pop() || "";
          let salida = "";
          for (const l of lineas) {
            const t = l.trim();
            if (!t.startsWith("data:")) continue;
            const datos = t.slice(5).trim();
            if (!datos || datos === "[DONE]") continue;
            try {
              salida += extraer(JSON.parse(datos));
            } catch {
              /* fragmento no JSON: se ignora */
            }
          }
          if (salida) {
            ctrl.enqueue(enc.encode(salida));
            return;
          }
        }
      } catch {
        ctrl.close();
      }
    },
    cancel() {
      void lector.cancel();
    },
  });
}

/** Espera el primer trozo de texto visible (con límite) y devuelve un stream que lo incluye. */
async function conPrimerTexto(stream: ReadableStream<Uint8Array>, ms: number, alAbortar: () => void): Promise<ReadableStream<Uint8Array>> {
  const lector = stream.getReader();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limite = new Promise<never>((_, rej) => {
    timer = setTimeout(() => rej(new ErrorRecuperable("sin texto en " + ms + " ms")), ms);
  });
  let primero: ReadableStreamReadResult<Uint8Array>;
  try {
    primero = await Promise.race([lector.read(), limite]);
  } catch (e) {
    alAbortar();
    void lector.cancel().catch(() => {});
    throw e;
  } finally {
    clearTimeout(timer);
  }
  if (primero.done || !primero.value?.length) throw new ErrorRecuperable("respuesta vacía");
  let entregado = false;
  return new ReadableStream({
    async pull(ctrl) {
      if (!entregado) {
        entregado = true;
        ctrl.enqueue(primero.value!);
        return;
      }
      const { done, value } = await lector.read();
      if (done) ctrl.close();
      else ctrl.enqueue(value);
    },
    cancel() {
      void lector.cancel();
    },
  });
}

/** Respaldo: emite en streaming un programa OpenUI Lang válido, troceado como lo haría un modelo. */
function streamRespaldo(programa: string, paso = 18, pausa = 14): ReadableStream<Uint8Array> {
  const enc = new TextEncoder();
  let i = 0;
  return new ReadableStream({
    async pull(ctrl) {
      if (i >= programa.length) {
        ctrl.close();
        return;
      }
      const trozo = programa.slice(i, i + paso);
      i += paso;
      await new Promise((r) => setTimeout(r, pausa));
      ctrl.enqueue(enc.encode(trozo));
    },
  });
}

export async function POST(req: Request) {
  let cuerpo: { idioma?: unknown; texto?: unknown; negocio?: unknown; contextoLargo?: unknown; programaActual?: unknown; modoEdicion?: unknown; reglasActivas?: unknown };
  try {
    cuerpo = await req.json();
  } catch {
    return Response.json({ error: "JSON no válido" }, { status: 400 });
  }
  const texto = typeof cuerpo.texto === "string" ? cuerpo.texto.trim().slice(0, 600) : "";
  if (!texto) return Response.json({ error: "Falta la frase" }, { status: 400 });
  const contextoLargo = cuerpo.contextoLargo === true;
  const programaActual = typeof cuerpo.programaActual === "string" ? cuerpo.programaActual.trim().slice(0, 12000) : "";
  const edicion = cuerpo.modoEdicion === true && programaActual.startsWith("root");
  const reglas = Array.isArray(cuerpo.reglasActivas)
    ? cuerpo.reglasActivas.filter((r): r is string => typeof r === "string").map((r) => r.trim().slice(0, 200)).filter(Boolean).slice(0, 8)
    : [];
  const caso = edicion ? casoDePrograma(programaActual) : detectarCaso(texto);
  const idioma = normalizarIdioma(cuerpo.idioma, "es");
  const en = idioma === "en";
  const negocio = { id: negocioPorId(cuerpo.negocio).id, ...textosNegocio(negocioPorId(cuerpo.negocio), idioma) };
  const sistema = sistemaCon(reglas, negocio, idioma);
  const aNegocio = (s: string) => (negocio.nombre === (en ? "Aura Studio" : "Centro Aura") ? s : s.split(en ? "Aura Studio" : "Centro Aura").join(negocio.nombre).replace("centro de estética", negocio.sector.toLowerCase()).replace("an aesthetics center", "a " + negocio.sector.toLowerCase() + " business").replace("an aesthetics studio", "a " + negocio.sector.toLowerCase() + " business"));

  let mensaje = en
    ? "Today is " + hoy(idioma) + ".\nUser phrase (dictated by voice): «" + texto + "»\nWrite every visible string in English."
    : "Hoy es " + hoy(idioma) + ".\nFrase del usuario (dictada por voz): «" + texto + "»";
  if (edicion) {
    mensaje = en
      ? "Today is " + hoy(idioma) + ".\nEDIT MODE: the user already has this screen open (current OpenUI Lang program):\n<<<\n" + programaActual + "\n>>>\n\n" +
        "Adjustment requested by voice for that screen: «" + texto + "»\n\n" +
        "Return the COMPLETE updated OpenUI Lang program, starting with root. Change ONLY what the adjustment asks for and keep everything else identical: same components, variable names, clients, times, amounts and texts, all in English. " +
        "If the adjustment changes the tone or offer of a review, change the tono and gesto props of RespuestaResena (15% → gesto descuento; shorter → tono breve). If the adjustment is clearly a new, different request, draw the new screen."
      : "Hoy es " + hoy(idioma) + ".\nMODO EDICIÓN: el usuario ya tiene esta pantalla abierta (programa OpenUI Lang actual):\n<<<\n" + programaActual + "\n>>>\n\n" +
        "Ajuste pedido por voz sobre esa pantalla: «" + texto + "»\n\n" +
        "Devuelve el programa OpenUI Lang COMPLETO actualizado, empezando por root. Modifica ÚNICAMENTE lo que pide el ajuste y conserva idéntico todo lo demás: mismos componentes, nombres de variables, clientes, horas, importes y textos. " +
        "Si el ajuste cambia el tono o la oferta de una reseña, cambia las props tono y gesto de RespuestaResena (15% → gesto descuento; más breve → tono breve). Si el ajuste es claramente una petición nueva y distinta, dibuja la pantalla nueva.";
  } else if (contextoLargo && caso !== "turno") {
    mensaje += en
      ? "\n\n" + aNegocio(caso === "suscripciones" ? historialMovimientos("en") : historialResenas(60, "en")) +
        "\n\nAnalyze the WHOLE history: start the screen with a Hallazgos of 3-4 patterns with exact figures taken from the history, and then the main component of the case."
      : "\n\n" + aNegocio(caso === "suscripciones" ? historialMovimientos() : historialResenas()) +
        "\n\nAnaliza TODO el historial: empieza la pantalla con un Hallazgos de 3-4 patrones con cifras exactas sacadas del historial y después el componente principal del caso.";
  }

  const t0 = Date.now();
  const fallos: string[] = [];
  let motor: Motor | null = null;
  let stream: ReadableStream<Uint8Array> | null = null;
  let fuente: "live" | "cache" | "fallback" = "live";
  const resta = () => PRESUPUESTO_MS - (Date.now() - t0);
  const enfriado = (k: string) => (enfriamiento.get(k) || 0) > Date.now();

  // 1) Caché: repetir un chip de ejemplo cuesta 0 llamadas a la API (se sirve antes del límite por IP).
  const claveCache = [idioma, negocio.id, texto.toLowerCase().replace(/\s+/g, " ").replace(/[.!?¡¿\s]+$/g, ""), contextoLargo ? "savant" : "gemini", hash(reglas.join("|")), edicion ? "ed:" + hash(programaActual) : "nuevo"].join("¦");
  const acierto = cacheLeer(claveCache);
  let limitado = false;
  if (acierto) {
    stream = streamRespaldo(en ? limpiarNombresEn(acierto.texto) : acierto.texto, 90, 6);
    motor = acierto.motor;
    fuente = "cache";
  } else if (process.env.FORZAR_RESPALDO === "1") {
    fallos.push("FORZAR_RESPALDO=1");
  } else if (!permitir(ipDe(req))) {
    limitado = true;
    fallos.push("límite por IP (" + LIMITE_POR_MIN + "/min)");
  } else {
    if (contextoLargo && !enfriado("savant") && resta() > 4000) {
      try {
        const ctrlSavant = new AbortController();
        const res = await abrirSavant(mensaje, AbortSignal.any([req.signal, ctrlSavant.signal]), sistema);
        stream = await conPrimerTexto(sseATexto(res, textoOpenAI), Math.min(TIMEOUT_SAVANT_MS, resta()), () => ctrlSavant.abort());
        console.info("[saytap] savant: primer texto en " + (Date.now() - t0) + " ms");
        motor = { nombre: "savant", modelo: MODELO_SAVANT };
      } catch (e) {
        const m = (e as Error).message;
        if (m.includes("HTTP 429")) enfriamiento.set("savant", Date.now() + ENFRIAMIENTO_429_MS);
        fallos.push("savant: " + m);
      }
    }
    const cadena: { modelo: string; vertex: boolean }[] = [
      ...MODELOS_GEMINI.map((modelo) => ({ modelo, vertex: false })),
      ...(process.env.VERTEX_API_KEY ? MODELOS_VERTEX.map((modelo) => ({ modelo, vertex: true })) : []),
    ];
    for (const { modelo, vertex } of cadena) {
      const idFrio = (vertex ? "vertex:" : "") + modelo;
      if (stream) break;
      if (enfriado(idFrio)) {
        fallos.push(idFrio + ": en enfriamiento por 429");
        continue;
      }
      if (resta() < 2500) {
        fallos.push(idFrio + ": sin presupuesto de tiempo");
        break;
      }
      const ctrl = new AbortController();
      try {
        const res = await abrirGemini(modelo, mensaje, AbortSignal.any([req.signal, ctrl.signal, AbortSignal.timeout(Math.max(1500, resta()))]), sistema, vertex);
        stream = await conPrimerTexto(sseATexto(res, textoGemini), Math.min(TIMEOUT_GEMINI_MS, Math.max(1500, resta())), () => ctrl.abort());
        motor = { nombre: "gemini", modelo: (vertex ? "vertex/" : "") + modelo };
      } catch (e) {
        const m = (e as Error).message;
        if (m.includes("HTTP 429") || m.includes("HTTP 404")) enfriamiento.set(idFrio, Date.now() + ENFRIAMIENTO_429_MS);
        fallos.push(idFrio + ": " + m);
      }
    }
  }

  if (en && stream) stream = streamNombresEn(stream);

  if (stream && motor && fuente === "live") {
    const infoMotor = motor;
    stream = conCaptura(stream, (t) => {
      const limpio = t.trim();
      if (limpio.startsWith("root") && limpio.length > 40) cacheGuardar(claveCache, { texto: t, motor: infoMotor, caso, en: Date.now() });
    });
  }

  if (!stream || !motor) {
    fuente = "fallback";
    console.warn("[saytap] usando respaldo:", fallos.join(" | "));
    stream = streamRespaldo(edicion ? editarRespaldo(programaActual, texto) : programaRespaldo(caso, contextoLargo, reglas, negocio.nombre, idioma));
    motor = { nombre: "respaldo", modelo: "programa-local", motivo: fallos.join(" | ").slice(0, 180) };
  } else if (fallos.length) {
    console.warn("[saytap] avisos:", fallos.join(" | "));
  }

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Saytap-Source": fuente,
      ...(limitado ? { "X-Saytap-Limit": "1" } : {}),
      "X-Motor": motor.nombre,
      "X-Modelo": motor.modelo,
      "X-Caso": caso,
      "X-Idioma": idioma,
      "X-Negocio": encodeURIComponent(negocio.nombre),
      "X-Edicion": edicion ? "1" : "0",
      "X-Reglas": String(reglas.length),
      ...(motor.motivo ? { "X-Motivo-Respaldo": encodeURIComponent(motor.motivo) } : {}),
    },
  });
}
