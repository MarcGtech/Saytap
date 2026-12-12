import { setDefaultResultOrder } from "node:dns";

import librarySpec from "@/generated/spec.json";
import { generateSystemPrompt, type LibrarySpec } from "@openuidev/lang-core";

import { historialMovimientos, historialResenas } from "@/lib/historial";
import { casoDePrograma, detectarCaso, editarRespaldo, programaRespaldo } from "@/lib/programas";
import { negocioPorId } from "@/lib/negocios";
import { promptOptions } from "@/lib/prompt-options";

export const runtime = "nodejs";

// Algunos entornos resuelven IPv6 sin salida y fetch se queda colgado: preferimos IPv4.
try {
  setDefaultResultOrder("ipv4first");
} catch {
  /* sin efecto fuera de Node */
}

/** Savant razona antes de escribir: si no llega texto visible en este tiempo, entra Gemini. */
const TIMEOUT_SAVANT_MS = Number(process.env.SAVANT_TIMEOUT_MS || 45000);
export const dynamic = "force-dynamic";

// El spec generado puede traer sus propias promptOptions: usamos las del proyecto.
const { promptOptions: _ignorado, ...spec } = librarySpec as LibrarySpec & { promptOptions?: unknown };
void _ignorado;
const SYSTEM = generateSystemPrompt({ library: spec as LibrarySpec, promptOptions });

const MODELOS_GEMINI = (process.env.GEMINI_MODEL || "gemini-3-flash-preview,gemini-3.8-flash").split(",").map((s) => s.trim()).filter(Boolean);
const MODELO_SAVANT = process.env.SAVANT_MODEL || "subq-savant-latest";

type Motor = { nombre: "gemini" | "savant" | "respaldo"; modelo: string; motivo?: string };
type Extractor = (json: unknown) => string;

class ErrorRecuperable extends Error {}

function hoy(): string {
  return new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" });
}

/** Prompt del sistema con las reglas vivas de Centro Aura inyectadas. */
function sistemaCon(reglas: string[], negocio: { nombre: string; sector: string }): string {
  let s = SYSTEM;
  if (negocio.nombre !== "Centro Aura") {
    s += "\n\nNEGOCIO DE ESTA PETICIÓN: " + negocio.nombre + " (" + negocio.sector.toLowerCase() + ", ficticio). Úsalo en lugar de Centro Aura: adapta servicios, citas o visitas, clientes, herramientas de IA, importes y textos a ese sector, y empieza el contexto de Pantalla por \"" + negocio.nombre + "\".";
  }
  if (!reglas.length) return s;
  return s + "\n\nREGLAS ACTIVAS DE " + negocio.nombre.toUpperCase() + " (guardadas por el dueño con un toque; aplícalas SIEMPRE en la pantalla que dibujes, salvo que la frase del usuario pida explícitamente otra cosa):\n" +
    reglas.map((r, i) => (i + 1) + ". " + r).join("\n") +
    "\nEjemplos: si una regla fija tono o gesto de las reseñas, usa esos valores en las props tono y gesto de RespuestaResena; si fija criterios de agenda o gastos, refléjalos en el orden de candidatos y en las recomendaciones.";
}

async function abrirGemini(modelo: string, mensaje: string, signal: AbortSignal, sistema = SYSTEM): Promise<Response> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new ErrorRecuperable("sin GEMINI_API_KEY");
  const url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(modelo) + ":streamGenerateContent?alt=sse";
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
function streamRespaldo(programa: string): ReadableStream<Uint8Array> {
  const enc = new TextEncoder();
  let i = 0;
  return new ReadableStream({
    async pull(ctrl) {
      if (i >= programa.length) {
        ctrl.close();
        return;
      }
      const trozo = programa.slice(i, i + 18);
      i += 18;
      await new Promise((r) => setTimeout(r, 14));
      ctrl.enqueue(enc.encode(trozo));
    },
  });
}

export async function POST(req: Request) {
  let cuerpo: { texto?: unknown; negocio?: unknown; contextoLargo?: unknown; programaActual?: unknown; modoEdicion?: unknown; reglasActivas?: unknown };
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
  const negocio = negocioPorId(cuerpo.negocio);
  const sistema = sistemaCon(reglas, negocio);
  const aNegocio = (s: string) => (negocio.nombre === "Centro Aura" ? s : s.split("Centro Aura").join(negocio.nombre).replace("centro de estética", negocio.sector.toLowerCase()));

  let mensaje = "Hoy es " + hoy() + ".\nFrase del usuario (dictada por voz): «" + texto + "»";
  if (edicion) {
    mensaje = "Hoy es " + hoy() + ".\nMODO EDICIÓN: el usuario ya tiene esta pantalla abierta (programa OpenUI Lang actual):\n<<<\n" + programaActual + "\n>>>\n\n" +
      "Ajuste pedido por voz sobre esa pantalla: «" + texto + "»\n\n" +
      "Devuelve el programa OpenUI Lang COMPLETO actualizado, empezando por root. Modifica ÚNICAMENTE lo que pide el ajuste y conserva idéntico todo lo demás: mismos componentes, nombres de variables, clientes, horas, importes y textos. " +
      "Si el ajuste cambia el tono o la oferta de una reseña, cambia las props tono y gesto de RespuestaResena (15% → gesto descuento; más breve → tono breve). Si el ajuste es claramente una petición nueva y distinta, dibuja la pantalla nueva.";
  } else if (contextoLargo && caso !== "turno") {
    mensaje += "\n\n" + aNegocio(caso === "suscripciones" ? historialMovimientos() : historialResenas()) +
      "\n\nAnaliza TODO el historial: empieza la pantalla con un Hallazgos de 3-4 patrones con cifras exactas sacadas del historial y después el componente principal del caso.";
  }

  const t0 = Date.now();
  const fallos: string[] = [];
  let motor: Motor | null = null;
  let stream: ReadableStream<Uint8Array> | null = null;

  if (process.env.FORZAR_RESPALDO !== "1") {
    if (contextoLargo) {
      try {
        const ctrlSavant = new AbortController();
        const res = await abrirSavant(mensaje, AbortSignal.any([req.signal, ctrlSavant.signal]), sistema);
        stream = await conPrimerTexto(sseATexto(res, textoOpenAI), TIMEOUT_SAVANT_MS, () => ctrlSavant.abort());
        console.info("[voz-a-interfaz] savant: primer texto en " + (Date.now() - t0) + " ms");
        motor = { nombre: "savant", modelo: MODELO_SAVANT };
      } catch (e) {
        fallos.push("savant: " + (e as Error).message);
      }
    }
    for (const modelo of MODELOS_GEMINI) {
      if (stream) break;
      try {
        const res = await abrirGemini(modelo, mensaje, req.signal, sistema);
        stream = sseATexto(res, textoGemini);
        motor = { nombre: "gemini", modelo };
      } catch (e) {
        fallos.push(modelo + ": " + (e as Error).message);
      }
    }
  } else {
    fallos.push("FORZAR_RESPALDO=1");
  }

  if (!stream || !motor) {
    console.warn("[voz-a-interfaz] usando respaldo:", fallos.join(" | "));
    stream = streamRespaldo(edicion ? editarRespaldo(programaActual, texto) : programaRespaldo(caso, contextoLargo, reglas, negocio.nombre));
    motor = { nombre: "respaldo", modelo: "programa-local", motivo: fallos.join(" | ").slice(0, 180) };
  } else if (fallos.length) {
    console.warn("[voz-a-interfaz] avisos:", fallos.join(" | "));
  }

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Motor": motor.nombre,
      "X-Modelo": motor.modelo,
      "X-Caso": caso,
      "X-Negocio": encodeURIComponent(negocio.nombre),
      "X-Edicion": edicion ? "1" : "0",
      "X-Reglas": String(reglas.length),
      ...(motor.motivo ? { "X-Motivo-Respaldo": encodeURIComponent(motor.motivo) } : {}),
    },
  });
}
