"use client";

import { createLibrary, defineComponent } from "@openuidev/react-lang";
import { useState, type ReactNode } from "react";
import { z } from "zod";
import { promptOptions } from "./prompt-options";
import { ORDEN_TURNO, useBloqueTurno, useTurno, type ClaveTurno } from "./turno-context";

/* ---------- utilidades ---------- */

type Dict = Record<string, unknown>;

/** Los hijos llegan como nodos del parser ({ props }) o ya evaluados: devolvemos siempre sus props. */
function datos<T>(lista: unknown): T[] {
  if (!Array.isArray(lista)) return [];
  return lista
    .map((n) => (n && typeof n === "object" && "props" in (n as Dict) ? (n as Dict).props : n))
    .filter((p): p is T => !!p && typeof p === "object");
}

export async function copiarTexto(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = texto;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

function euros(n: number): string {
  return (Math.round(n * 100) / 100).toLocaleString("es-ES", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " €";
}

function primerNombre(nombre?: string): string {
  return (nombre || "").trim().split(/\s+/)[0] || "";
}

function Icono({ d, size = 16 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
const IC = {
  copiar: "M8 8h11v11H8zM5 16H4V4h12v1",
  ok: "M20 6 9 17l-5-5",
  estrella: "M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z",
  reloj: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
  candado: "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z",
  deshacer: "M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3",
  rayo: "M13 2 4 14h7l-1 8 9-12h-7z",
  x: "M18 6 6 18M6 6l12 12",
  marcador: "M6 3h12v18l-6-4-6 4z",
};

function BotonCopiar({ texto, etiqueta = "Copiar", variante = "suave" }: { texto: string; etiqueta?: string; variante?: "suave" | "primario" }) {
  const [hecho, setHecho] = useState(false);
  return (
    <button
      type="button"
      className={"btn " + (variante === "primario" ? "btn-primario" : "btn-suave") + (hecho ? " btn-hecho" : "")}
      onClick={async () => {
        const ok = await copiarTexto(texto);
        if (ok) {
          setHecho(true);
          setTimeout(() => setHecho(false), 1800);
        }
      }}
    >
      <Icono d={hecho ? IC.ok : IC.copiar} />
      {hecho ? "¡Copiada!" : etiqueta}
    </button>
  );
}

function Segmentado<T extends string>({ opciones, valor, onCambio, etiqueta }: { opciones: { v: T; t: string }[]; valor: T; onCambio: (v: T) => void; etiqueta: string }) {
  return (
    <div className="seg-grupo">
      <span className="seg-etiqueta">{etiqueta}</span>
      <div className="seg" role="radiogroup" aria-label={etiqueta}>
        {opciones.map((o) => (
          <button key={o.v} type="button" role="radio" aria-checked={valor === o.v} className={"seg-op" + (valor === o.v ? " activo" : "")} onClick={() => onCambio(o.v)}>
            {o.t}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Un toque guarda la decisión actual como regla viva de Centro Aura (localStorage, vía contexto). */
function BotonRegla({ texto }: { texto: string }) {
  const { reglas, guardarRegla, negocio } = useTurno();
  const guardada = reglas.includes(texto);
  return (
    <div className="regla-fila">
      <button type="button" className={"btn-regla" + (guardada ? " guardada" : "")} onClick={() => guardarRegla(texto)} disabled={guardada} data-testid="guardar-regla" title={texto}>
        <Icono d={guardada ? IC.ok : IC.marcador} size={14} />
        {guardada ? "✓ Regla guardada" : "Guardar como regla de " + negocio}
      </button>
      <span className="regla-sugerida">«{texto}»</span>
    </div>
  );
}

/* ---------- Caso 1: reseña ---------- */

type Tono = "cercano" | "formal" | "breve";
type Gesto = "cafe" | "descuento" | "ninguno";

function componerRespuesta(p: { negocio?: string; autor?: string; motivo?: string; nucleoCercano?: string; nucleoFormal?: string; regalo?: string }, tono: Tono, gesto: Gesto): string {
  const n = primerNombre(p.autor);
  const regalo = (p.regalo || "").trim() || "un tratamiento hidratante";
  const negocio = p.negocio || "nuestro negocio";
  const motivo = p.motivo || "lo ocurrido";
  if (tono === "breve") {
    const oferta = gesto === "cafe" ? " Te regalamos " + regalo + " en tu próxima visita." : gesto === "descuento" ? " Tienes un 15% de descuento en tu próxima visita." : "";
    return "Gracias, " + n + ". Sentimos " + motivo + "; ya lo estamos corrigiendo." + oferta + " ¡Te esperamos!";
  }
  if (tono === "formal") {
    const oferta =
      gesto === "cafe"
        ? " Como muestra de disculpa, nos gustaría regalarle " + regalo + " en su próxima visita; basta con mencionar esta reseña."
        : gesto === "descuento"
          ? " Como muestra de disculpa, le ofrecemos un 15% de descuento en su próxima visita mencionando esta reseña."
          : "";
    return "Estimado/a " + n + ":\n\nLe agradecemos sinceramente que haya compartido su experiencia en " + negocio + ". " + (p.nucleoFormal || "") + oferta + "\n\nReciba un cordial saludo,\nEl equipo de " + negocio;
  }
  const oferta =
    gesto === "cafe"
      ? " Para compensarte, te regalamos " + regalo + " en tu próxima visita: solo dinos tu nombre al reservar."
      : gesto === "descuento"
        ? " Para compensarte, tienes un 15% de descuento en tu próxima visita: solo dinos tu nombre al reservar."
        : "";
  return "¡Hola, " + n + "! Gracias de corazón por contarnos tu experiencia. " + (p.nucleoCercano || "") + oferta + "\n\n¡Esperamos verte pronto por " + negocio + "!";
}

type PropsResena = {
  negocio: string; autor: string; estrellas: number; fecha: string; texto: string; motivo: string;
  nucleoCercano: string; nucleoFormal: string; tono?: Tono; gesto?: Gesto; regalo?: string;
};

function VistaResena({ p }: { p: PropsResena }) {
  const [tonoSel, setTono] = useState<Tono | null>(null);
  const [gestoSel, setGesto] = useState<Gesto | null>(null);
  const [editado, setEditado] = useState<string | null>(null);
  const [aprobada, setAprobada] = useState(false);
  const tono: Tono = tonoSel ?? p.tono ?? "cercano";
  const gesto: Gesto = gestoSel ?? p.gesto ?? "ninguno";
  const propuesta = componerRespuesta(p, tono, gesto);
  const texto = editado ?? propuesta;
  const estrellas = Math.max(0, Math.min(5, Math.round(Number(p.estrellas) || 0)));
  useBloqueTurno("resena", "Responder a " + (primerNombre(p.autor) || "la reseña"), aprobada);
  const regla = "En reseñas por " + (p.motivo || "una queja") + ": tono " + tono + (gesto === "descuento" ? " y 15% de descuento" : gesto === "cafe" ? " y regalar " + ((p.regalo || "").trim() || "un tratamiento hidratante") : " y sin oferta");

  return (
    <div className="tarjeta tarjeta-resena" data-testid="caso-resena" id="bloque-resena">
      <div className="tarjeta-cab">
        <span className="tarjeta-cab-titulo">Respuesta pública</span>
        {aprobada ? <span className="pastilla pastilla-publicada" role="status" data-testid="publicada">✓ Publicada</span> : <span className="pastilla pastilla-gris">Borrador</span>}
      </div>
      <div className="resena-recibida">
        <div className="avatar" aria-hidden="true">{primerNombre(p.autor).slice(0, 1) || "?"}</div>
        <div className="resena-cuerpo">
          <div className="resena-cabecera">
            <strong>{p.autor}</strong>
            <span className="estrellas" aria-label={estrellas + " de 5 estrellas"}>
              {[1, 2, 3, 4, 5].map((i) => (
                <span key={i} className={i <= estrellas ? "e-on" : "e-off"}><Icono d={IC.estrella} size={15} /></span>
              ))}
            </span>
            <span className="tenue">{p.fecha}</span>
          </div>
          <p className="resena-texto">{p.texto}</p>
          {p.motivo ? <span className="pastilla pastilla-ambar">Motivo: {p.motivo}</span> : null}
        </div>
      </div>

      <div className="controles">
        <Segmentado<Tono> etiqueta="Tono" valor={tono} onCambio={(v) => { setTono(v); setEditado(null); setAprobada(false); }}
          opciones={[{ v: "cercano", t: "Cercano" }, { v: "formal", t: "Formal" }, { v: "breve", t: "Breve" }]} />
        <Segmentado<Gesto> etiqueta="Gesto" valor={gesto} onCambio={(v) => { setGesto(v); setEditado(null); setAprobada(false); }}
          opciones={[{ v: "cafe", t: !p.regalo || /tratamiento/i.test(p.regalo) ? "Tratamiento gratis" : "Regalo" }, { v: "descuento", t: "15% descuento" }, { v: "ninguno", t: "Sin oferta" }]} />
      </div>

      <label className="campo-respuesta">
        <span className="seg-etiqueta">Respuesta propuesta {editado !== null ? <em className="tenue">· editada</em> : null}</span>
        <textarea value={texto} onChange={(e) => { setEditado(e.target.value); setAprobada(false); }} rows={tono === "breve" ? 3 : 7} className="resize-none" data-testid="respuesta-texto" />
      </label>

      <div className="acciones">
        <BotonCopiar texto={texto} etiqueta="Copiar respuesta" />
        <button type="button" className={"btn " + (aprobada ? "btn-hecho" : "btn-primario")} aria-pressed={aprobada} onClick={() => setAprobada((a) => !a)} data-testid="aprobar">
          <Icono d={IC.ok} />
          {aprobada ? "Aprobada y publicada" : "Aprobar y publicar"}
        </button>
      </div>
      {aprobada ? <div className="sello" role="status">Publicada en el perfil de {p.negocio} · demo con datos ficticios</div> : null}
      <BotonRegla texto={regla} />
    </div>
  );
}

const RespuestaResena = defineComponent({
  name: "RespuestaResena",
  description:
    "Pantalla accionable para responder UNA reseña de un negocio local. estrellas 1-5. motivo: frase corta en minúsculas con el problema (p. ej. 'la espera del sábado'). nucleoCercano: 1-2 frases de disculpa concreta tuteando, sin saludo ni despedida ni oferta. nucleoFormal: lo mismo de usted. tono y gesto: los que pida el usuario (gesto 'cafe' = tratamiento gratis, 'descuento' = 15%, 'ninguno' = sin oferta). regalo (opcional): qué se regala con gesto 'cafe', con artículo (por defecto 'un tratamiento hidratante'). El cliente compone saludo, oferta y despedida.",
  props: z.object({
    negocio: z.string(),
    autor: z.string(),
    estrellas: z.number(),
    fecha: z.string(),
    texto: z.string(),
    motivo: z.string(),
    nucleoCercano: z.string(),
    nucleoFormal: z.string(),
    tono: z.enum(["cercano", "formal", "breve"]).optional(),
    gesto: z.enum(["cafe", "descuento", "ninguno"]).optional(),
    regalo: z.string().optional(),
  }),
  component: ({ props }) => <VistaResena p={props as PropsResena} />,
});

/* ---------- Caso 2: agenda ---------- */

const Cita = defineComponent({
  name: "Cita",
  description: "Una cita ya ocupada del día. Solo dentro de AgendaHueco.citas. hora y fin en formato HH:MM.",
  props: z.object({ hora: z.string(), fin: z.string(), cliente: z.string(), servicio: z.string() }),
  component: () => null,
});

const Candidato = defineComponent({
  name: "Candidato",
  description:
    "Cliente en lista de espera que podría ocupar el hueco. Solo dentro de AgendaHueco.candidatos. duracionMin en minutos. citaActual: cuándo tiene ahora la cita. encaje: 'alto' si cabe justo, 'medio' si cabe sobrando tiempo, 'bajo' si no cabe. motivo: por qué encaja o no, una frase.",
  props: z.object({
    nombre: z.string(), servicio: z.string(), duracionMin: z.number(), citaActual: z.string(),
    encaje: z.enum(["alto", "medio", "bajo"]), motivo: z.string(),
  }),
  component: () => null,
});

type PCita = { hora: string; fin: string; cliente: string; servicio: string };
type PCand = { nombre: string; servicio: string; duracionMin: number; citaActual: string; encaje: "alto" | "medio" | "bajo"; motivo: string };

function fmtDur(min: number): string {
  const m = Math.round(Number(min) || 0);
  if (m >= 60 && m % 60 === 0) return m / 60 + " h";
  if (m >= 60) return Math.floor(m / 60) + " h " + (m % 60) + " min";
  return m + " min";
}

function sumarMin(hhmm: string, min: number): string {
  const [h, m] = (hhmm || "0:0").split(":").map((x) => parseInt(x, 10) || 0);
  const t = h * 60 + m + (min || 0);
  return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
}

function VistaAgenda({ p }: { p: { negocio: string; fecha: string; horaLibre: string; duracionMin: number; clienteCancelado: string; servicioCancelado: string; citas: unknown; candidatos: unknown } }) {
  const [asignado, setAsignado] = useState<string | null>(null);
  const [estadoHueco, setEstadoHueco] = useState<"libre" | "abierto" | "bloqueado">("libre");
  const citas = datos<PCita>(p.citas);
  const cands = datos<PCand>(p.candidatos);
  const finLibre = sumarMin(p.horaLibre, Number(p.duracionMin) || 60);
  const elegido = cands.find((c) => c.nombre === asignado) || null;

  const filas: { hora: string; fin: string; nodo: ReactNode; clave: string; hueco?: boolean }[] = citas.map((c, i) => ({
    hora: c.hora, fin: c.fin, clave: "c" + i,
    nodo: (<><strong>{c.cliente}</strong><span className="tenue">{c.servicio}</span></>),
  }));
  filas.push({
    hora: p.horaLibre || "", fin: finLibre, clave: "hueco", hueco: true,
    nodo: elegido ? (
      <><strong>{elegido.nombre}</strong><span className="tenue">{elegido.servicio} · adelantada desde {elegido.citaActual}</span></>
    ) : estadoHueco === "bloqueado" ? (
      <><strong>Hueco bloqueado</strong><span className="tenue">No se ofrecerá a clientes</span></>
    ) : estadoHueco === "abierto" ? (
      <><strong>Hueco libre publicado</strong><span className="tenue">Visible para reservas online</span></>
    ) : (
      <><strong>Hueco libre</strong><span className="tenue">Cancelada: {p.clienteCancelado} · {p.servicioCancelado}</span></>
    ),
  });
  filas.sort((a, b) => a.hora.localeCompare(b.hora));

  const aviso = (c: PCand) =>
    "Hola, " + primerNombre(c.nombre) + ". Te escribimos de " + p.negocio + ": se nos ha liberado un hueco hoy a las " + p.horaLibre +
    " para " + c.servicio.toLowerCase() + ". ¿Te viene bien adelantar tu cita (" + c.citaActual + ")? Responde SÍ y te la confirmamos.";

  useBloqueTurno("agenda", "Cubrir hueco de las " + (p.horaLibre || "—"), !!elegido);
  const claseHueco = elegido ? "slot-asignado" : estadoHueco === "bloqueado" ? "slot-bloqueado" : "slot-libre";

  return (
    <div className="tarjeta" data-testid="caso-agenda" id="bloque-agenda">
      <div className="agenda-grid">
        <section>
          <h3 className="subtitulo"><Icono d={IC.reloj} /> {p.fecha}</h3>
          <ol className="linea-tiempo" data-testid="linea-tiempo">
            {filas.map((f) => (
              <li key={f.clave} className={"slot " + (f.hueco ? claseHueco + " slot-animado" : "")} data-testid={f.hueco ? "slot-hueco" : undefined}>
                <span className="slot-hora">{f.hora}<small>{f.fin}</small></span>
                <span className="slot-punto" aria-hidden="true" />
                <span className="slot-info">{f.nodo}</span>
              </li>
            ))}
          </ol>
          <div className="acciones">
            {elegido ? (
              <button type="button" className="btn btn-suave" onClick={() => setAsignado(null)} data-testid="deshacer"><Icono d={IC.deshacer} /> Deshacer</button>
            ) : (
              <>
                <button type="button" className={"btn btn-suave" + (estadoHueco === "abierto" ? " btn-activo" : "")} onClick={() => setEstadoHueco(estadoHueco === "abierto" ? "libre" : "abierto")}>Dejar hueco libre</button>
                <button type="button" className={"btn btn-suave" + (estadoHueco === "bloqueado" ? " btn-activo" : "")} onClick={() => setEstadoHueco(estadoHueco === "bloqueado" ? "libre" : "bloqueado")}><Icono d={IC.candado} /> Bloquear</button>
              </>
            )}
          </div>
        </section>
        <section>
          <h3 className="subtitulo">Lista de espera · {p.horaLibre}–{finLibre}</h3>
          <div className="lista-cand">
            {cands.map((c) => {
              const esEste = asignado === c.nombre;
              return (
                <article key={c.nombre} className={"cand encaje-" + c.encaje + (esEste ? " cand-elegido" : "") + (asignado && !esEste ? " cand-apagado" : "")} data-testid="candidato">
                  <div className="cand-cabecera">
                    <strong>{c.nombre}</strong>
                    <span className={"pastilla encaje-pastilla-" + c.encaje}>{c.encaje === "alto" ? "Encaja" : c.encaje === "medio" ? "Encaja con margen" : "No cabe"}</span>
                  </div>
                  <div className="tenue">{c.servicio} · {c.duracionMin} min · ahora: {c.citaActual}</div>
                  <p className="cand-motivo">{c.motivo}</p>
                  {c.encaje === "bajo" ? (
                    <div className="acciones">
                      <span className="no-encaja" data-testid="no-encaja">Requiere {fmtDur(c.duracionMin)} · no encaja en este hueco</span>
                    </div>
                  ) : (
                    <div className="acciones">
                      <button type="button" className={"btn " + (esEste ? "btn-hecho" : "btn-primario")} disabled={!!asignado && !esEste}
                        onClick={() => { setAsignado(esEste ? null : c.nombre); setEstadoHueco("libre"); }} data-testid="asignar">
                        <Icono d={IC.ok} /> {esEste ? "Asignado" : "Asignar este hueco"}
                      </button>
                      <BotonCopiar texto={aviso(c)} etiqueta="Copiar aviso" />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </div>
      {elegido ? <BotonRegla texto={"Ofrecer los huecos cancelados primero a quien espera " + elegido.servicio.toLowerCase() + " (" + fmtDur(elegido.duracionMin) + ")"} /> : null}
    </div>
  );
}

const AgendaHueco = defineComponent({
  name: "AgendaHueco",
  description:
    "Pantalla accionable para recolocar un hueco liberado por una cancelación. horaLibre HH:MM, duracionMin en minutos. citas: el resto de citas del día (3-5 Cita). candidatos: 2-4 Candidato de la lista de espera ordenados de mejor a peor encaje.",
  props: z.object({
    negocio: z.string(), fecha: z.string(), horaLibre: z.string(), duracionMin: z.number(),
    clienteCancelado: z.string(), servicioCancelado: z.string(),
    citas: z.array(Cita.ref), candidatos: z.array(Candidato.ref),
  }),
  component: ({ props }) => <VistaAgenda p={props} />,
});

/* ---------- Caso 3: suscripciones ---------- */

const Suscripcion = defineComponent({
  name: "Suscripcion",
  description:
    "Una suscripción o paquete de créditos de IA. Solo dentro de PlanAhorro.items. tipo 'suscripcion' (costeMensual = cuota en euros) o 'creditos' (costeMensual = valor en euros de los créditos que caducan). fecha: día exacto de renovación o caducidad, p. ej. 'Lun 14 dic'. usoPct 0-100. detalle: uso real en una frase. recomendacion: 'mantener', 'cancelar' o 'usar'.",
  props: z.object({
    nombre: z.string(), tipo: z.enum(["suscripcion", "creditos"]), costeMensual: z.number(), fecha: z.string(),
    usoPct: z.number(), detalle: z.string(), recomendacion: z.enum(["mantener", "cancelar", "usar"]),
  }),
  component: () => null,
});

type PSub = { nombre: string; tipo: "suscripcion" | "creditos"; costeMensual: number; fecha: string; usoPct: number; detalle: string; recomendacion: "mantener" | "cancelar" | "usar" };
type Decision = "mantener" | "cancelar" | "usar";

function VistaPlan({ p }: { p: { titulo: string; items: unknown } }) {
  const items = datos<PSub>(p.items);
  const [dec, setDec] = useState<Record<string, Decision>>({});
  const [confirmado, setConfirmado] = useState(false);
  const subs = items.filter((i) => i.tipo === "suscripcion");
  const creds = items.filter((i) => i.tipo === "creditos");
  const gasto = subs.reduce((a, i) => a + (Number(i.costeMensual) || 0), 0);
  const ahorro = subs.filter((i) => dec[i.nombre] === "cancelar").reduce((a, i) => a + (Number(i.costeMensual) || 0), 0);
  const enRiesgo = creds.filter((i) => dec[i.nombre] !== "usar").reduce((a, i) => a + (Number(i.costeMensual) || 0), 0);
  const rescatado = creds.filter((i) => dec[i.nombre] === "usar").reduce((a, i) => a + (Number(i.costeMensual) || 0), 0);
  const decididos = items.filter((i) => dec[i.nombre]).length;
  useBloqueTurno("gastos", "Recortar gastos", confirmado);
  const cancelados = subs.filter((i) => dec[i.nombre] === "cancelar");
  const umbral = cancelados.length ? Math.min(50, Math.ceil((Math.max(...cancelados.map((i) => Number(i.usoPct) || 0)) + 1) / 5) * 5) : 15;
  const reglaGastos = "Cancelar antes de renovar las herramientas con menos del " + umbral + "% de uso";

  const marcar = (n: string, d: Decision) => { setConfirmado(false); setDec((x) => ({ ...x, [n]: x[n] === d ? (undefined as unknown as Decision) : d })); };
  const etiqueta = (d?: Decision) => (d === "cancelar" ? "Cancelar renovación" : d === "usar" ? "Usar créditos ya" : d === "mantener" ? "Mantener" : "Sin decidir");
  const resumen = items.map((i) => "• " + i.nombre + ": " + etiqueta(dec[i.nombre]) + " (" + i.fecha + ")").join("\n") +
    "\nAhorro mensual: " + euros(ahorro) + " · Créditos rescatados: " + euros(rescatado);

  return (
    <div className="tarjeta" data-testid="caso-suscripciones" id="bloque-gastos">
      <div className="metricas">
        <div className="metrica"><span>Gasto mensual</span><strong>{euros(gasto - ahorro)}</strong>{ahorro > 0 ? <small className="tachado">{euros(gasto)}</small> : <small>{subs.length} suscripciones</small>}</div>
        <div className="metrica metrica-verde"><span>Ahorro potencial</span><strong data-testid="ahorro">{euros(ahorro)}<em>/mes</em></strong><small>{euros(ahorro * 12)} al año</small></div>
        <div className="metrica metrica-ambar"><span>Créditos que caducan</span><strong>{euros(enRiesgo)}</strong><small>{rescatado > 0 ? euros(rescatado) + " rescatados" : creds.length + " paquete(s) esta semana"}</small></div>
      </div>
      <ul className="lista-subs">
        {items.map((i) => {
          const d = dec[i.nombre];
          const uso = Math.max(0, Math.min(100, Number(i.usoPct) || 0));
          const ops: { v: Decision; t: string }[] = i.tipo === "creditos"
            ? [{ v: "mantener", t: "Mantener" }, { v: "usar", t: "Usar créditos ya" }]
            : [{ v: "mantener", t: "Mantener" }, { v: "cancelar", t: "Cancelar renovación" }];
          return (
            <li key={i.nombre} className={"sub" + (d ? " sub-" + d : "")} data-testid="suscripcion">
              <div className="sub-info">
                <div className="sub-cabecera">
                  <strong>{i.nombre}</strong>
                  <span className={"pastilla " + (i.tipo === "creditos" ? "pastilla-ambar" : "pastilla-gris")}>{i.tipo === "creditos" ? "Créditos" : "Suscripción"}</span>
                  {!d ? <span className="pastilla pastilla-sugerida">Sugerido: {etiqueta(i.recomendacion)}</span> : null}
                </div>
                <div className="tenue">{i.tipo === "creditos" ? "Caducan" : "Renueva"} {i.fecha} · {euros(Number(i.costeMensual) || 0)}{i.tipo === "creditos" ? " en créditos" : "/mes"}</div>
                <div className="uso"><div className="uso-barra"><span style={{ width: uso + "%" }} className={uso < 25 ? "uso-bajo" : uso < 60 ? "uso-medio" : "uso-alto"} /></div><small>{uso}% de uso · {i.detalle}</small></div>
              </div>
              <div className="sub-botones">
                {ops.map((o) => (
                  <button key={o.v} type="button" className={"btn btn-mini" + (d === o.v ? " btn-sel-" + o.v : o.v === "mantener" ? " btn-suave" : " btn-principal-sub")} onClick={() => marcar(i.nombre, o.v)} data-testid={"dec-" + o.v}>
                    {d === o.v ? <Icono d={IC.ok} size={14} /> : null}{o.t}
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="acciones acciones-final">
        <span className="tenue">{decididos} de {items.length} decididos</span>
        <button type="button" className={"btn " + (confirmado ? "btn-hecho" : "btn-primario")} disabled={decididos === 0} onClick={() => setConfirmado(true)} data-testid="confirmar-plan">
          <Icono d={IC.ok} /> {confirmado ? "Plan confirmado" : "Confirmar plan de ahorro"}
        </button>
      </div>
      {confirmado ? (
        <div className="resumen" role="status" data-testid="resumen-plan">
          <strong>Plan accionado · ahorras {euros(ahorro)}/mes ({euros(ahorro * 12)}/año)</strong>
          <ul>{items.filter((i) => dec[i.nombre]).map((i) => <li key={i.nombre}><span className={"punto punto-" + dec[i.nombre]} />{i.nombre}: {etiqueta(dec[i.nombre])}</li>)}</ul>
          <BotonCopiar texto={resumen} etiqueta="Copiar resumen" />
        </div>
      ) : null}
      {confirmado && cancelados.length ? <BotonRegla texto={reglaGastos} /> : null}
    </div>
  );
}

const PlanAhorro = defineComponent({
  name: "PlanAhorro",
  description: "Pantalla accionable para decidir qué suscripciones y créditos de IA mantener, cancelar o gastar esta semana. items: 3-6 Suscripcion ordenadas por fecha.",
  props: z.object({ titulo: z.string(), items: z.array(Suscripcion.ref) }),
  component: ({ props }) => <VistaPlan p={props} />,
});

/* ---------- Contexto largo (Savant) ---------- */

const Hallazgo = defineComponent({
  name: "Hallazgo",
  description: "Patrón detectado en un historial largo. Solo dentro de Hallazgos.items. cifra: dato corto (p. ej. '14 de 60' o '-38 €/mes'). accion: acción concreta de un toque, en infinitivo.",
  props: z.object({ tema: z.string(), cifra: z.string(), detalle: z.string(), accion: z.string() }),
  component: () => null,
});

type PHall = { tema: string; cifra: string; detalle: string; accion: string };

function VistaHallazgos({ p }: { p: { titulo: string; fuente: string; items: unknown } }) {
  const items = datos<PHall>(p.items);
  const [est, setEst] = useState<Record<string, "si" | "no">>({});
  const aplicadas = items.filter((i) => est[i.tema] === "si").length;
  return (
    <div className="tarjeta tarjeta-hallazgos" data-testid="hallazgos">
      <div className="hall-cabecera">
        <span className="pastilla pastilla-violeta"><Icono d={IC.rayo} size={13} /> Contexto largo</span>
        <strong>{p.titulo}</strong>
        <span className="tenue">{p.fuente}</span>
      </div>
      <div className="hall-grid">
        {items.map((i) => {
          const e = est[i.tema];
          return (
            <article key={i.tema} className={"hall" + (e === "si" ? " hall-si" : e === "no" ? " hall-no" : "")}>
              <span className="hall-cifra">{i.cifra}</span>
              <strong>{i.tema}</strong>
              <p className="tenue">{i.detalle}</p>
              <div className="acciones">
                <button type="button" className={"btn btn-mini " + (e === "si" ? "btn-hecho" : "btn-primario")} onClick={() => setEst((x) => ({ ...x, [i.tema]: "si" }))}><Icono d={IC.ok} size={14} /> {i.accion}</button>
                <button type="button" className="btn btn-mini btn-suave" aria-label="Descartar" onClick={() => setEst((x) => ({ ...x, [i.tema]: "no" }))}><Icono d={IC.x} size={14} /></button>
              </div>
            </article>
          );
        })}
      </div>
      {aplicadas > 0 ? <div className="sello" role="status">{aplicadas} acción(es) añadidas al plan de la semana</div> : null}
    </div>
  );
}

const Hallazgos = defineComponent({
  name: "Hallazgos",
  description: "Resumen accionable de un historial largo (decenas de reseñas o meses de movimientos). Úsalo solo cuando se te entregue un HISTORIAL. items: 3-4 Hallazgo.",
  props: z.object({ titulo: z.string(), fuente: z.string(), items: z.array(Hallazgo.ref) }),
  component: ({ props }) => <VistaHallazgos p={props} />,
});

/* ---------- Ponme al día: progreso vivo del turno ---------- */

function VistaTurno({ p }: { p: { titulo: string; resumen: string } }) {
  const { presentes, resueltas } = useTurno();
  const claves = ORDEN_TURNO.filter((c) => presentes[c]);
  const total = claves.length || 3;
  const hechas = claves.filter((c) => resueltas[c]).length;
  const completo = claves.length > 0 && hechas === total;
  const ir = (c: ClaveTurno) => document.getElementById("bloque-" + c)?.scrollIntoView({ behavior: "smooth", block: "start" });
  return (
    <div className={"turno" + (completo ? " turno-completo" : "")} data-testid="resumen-turno">
      <div className="turno-cab">
        <div>
          <strong>{p.titulo}</strong>
          <span className="tenue">{p.resumen}</span>
        </div>
        <span className="turno-contador num" data-testid="contador-turno" aria-live="polite">
          {completo ? <><Icono d={IC.ok} size={14} /> {hechas} de {total} · Turno al día</> : <>{hechas} de {total} resueltas</>}
        </span>
      </div>
      <div className="turno-barra" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={hechas}>
        <span style={{ width: (hechas / total) * 100 + "%" }} />
      </div>
      {claves.length ? (
        <div className="turno-pasos">
          {claves.map((c) => (
            <button key={c} type="button" className={"turno-paso" + (resueltas[c] ? " hecho" : "")} onClick={() => ir(c)}>
              <span className="turno-check" aria-hidden="true">{resueltas[c] ? <Icono d={IC.ok} size={12} /> : null}</span>
              {presentes[c]}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

const ResumenTurno = defineComponent({
  name: "ResumenTurno",
  description:
    "Cabecera con progreso vivo para una puesta al día combinada («Ponme al día»). Úsalo SOLO cuando la frase pide varias tareas a la vez: primer bloque de Pantalla, seguido de un bloque accionable por tarea (RespuestaResena, AgendaHueco, PlanAhorro). El contador se actualiza solo. titulo: 2-5 palabras. resumen: una línea con las tareas.",
  props: z.object({ titulo: z.string(), resumen: z.string() }),
  component: ({ props }) => <VistaTurno p={props} />,
});

/* ---------- genéricos ---------- */

const Aviso = defineComponent({
  name: "Aviso",
  description: "Nota breve (máx. 25 palabras) para peticiones fuera de los tres casos o para indicar qué se ha supuesto. Nunca la uses para repetir lo que ya muestra la pantalla.",
  props: z.object({ texto: z.string() }),
  component: ({ props }) => <div className="aviso">{props.texto}</div>,
});

const Pantalla = defineComponent({
  name: "Pantalla",
  description: "Raíz obligatoria. titulo: 2-4 palabras. contexto: negocio o periodo en una línea. bloques: componentes de la pantalla.",
  props: z.object({
    titulo: z.string(),
    contexto: z.string(),
    bloques: z.array(z.union([ResumenTurno.ref, RespuestaResena.ref, AgendaHueco.ref, PlanAhorro.ref, Hallazgos.ref, Aviso.ref])),
  }),
  component: ({ props, renderNode }) => (
    <section className="pantalla">
      <header className="pantalla-cabecera">
        <h2>{props.titulo}</h2>
        {props.contexto ? <span className="tenue">{props.contexto}</span> : null}
      </header>
      <div className="pantalla-bloques">{renderNode(props.bloques)}</div>
    </section>
  ),
});

export const library = createLibrary({
  id: "voz-a-interfaz",
  root: "Pantalla",
  components: [Pantalla, ResumenTurno, RespuestaResena, AgendaHueco, Cita, Candidato, PlanAhorro, Suscripcion, Hallazgos, Hallazgo, Aviso],
});

export { promptOptions };
