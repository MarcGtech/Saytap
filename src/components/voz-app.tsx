"use client";

import { Renderer } from "@openuidev/react-lang";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import DemoVideoStage from "@/components/demo-video-stage";
import { AJUSTES, EJEMPLOS } from "@/lib/ejemplos";
import { library } from "@/lib/library";
import { NEGOCIOS, negocioPorId, type Negocio } from "@/lib/negocios";
import { TurnoContext, type ClaveTurno, type TurnoCtx } from "@/lib/turno-context";

/** Reglas vivas por negocio en localStorage, p. ej. «centro-aura-reglas-v1». */
const claveReglas = (id: string) => id + "-reglas-v1";

type Estado = "reposo" | "escuchando" | "generando" | "listo" | "error";
type Vista = "portada" | "demo";
type InfoMotor = { motor: string; modelo: string; ms?: number; edicion?: boolean; reglas?: number };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Reconocedor = any;

const Trazo = ({ d }: { d: string }) => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

export default function VozApp({ hasVideo = false }: { hasVideo?: boolean }) {
  const [vista, setVista] = useState<Vista>("portada");
  const [frase, setFrase] = useState("");
  const [estado, setEstado] = useState<Estado>("reposo");
  const [respuesta, setRespuesta] = useState<string | null>(null);
  const [motor, setMotor] = useState<InfoMotor | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [vozDisponible, setVozDisponible] = useState(true);
  const [contextoLargo, setContextoLargo] = useState(false);
  const [version, setVersion] = useState(0);
  const recRef = useRef<Reconocedor>(null);
  const abortRef = useRef<AbortController | null>(null);
  const finalRef = useRef("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const enfocarRef = useRef(false);
  const [programaActual, setProgramaActual] = useState<string | null>(null);
  const [presentes, setPresentes] = useState<TurnoCtx["presentes"]>({});
  const [resueltas, setResueltas] = useState<TurnoCtx["resueltas"]>({});
  const [negocioId, setNegocioId] = useState<Negocio["id"]>("centro-aura");
  const negocio = negocioPorId(negocioId);
  const [reglas, setReglas] = useState<string[]>([]);
  const reglasRef = useRef<string[]>([]);

  useEffect(() => {
    try {
      const g = JSON.parse(localStorage.getItem(claveReglas(negocioId)) || "[]");
      reglasRef.current = [];
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setReglas([]);
      if (Array.isArray(g)) {
        const limpias = g.filter((x): x is string => typeof x === "string").slice(0, 8);
        reglasRef.current = limpias;
         
        setReglas(limpias);
      }
    } catch {
      /* almacenamiento no disponible */
    }
  }, [negocioId]);

  const fijarReglas = useCallback((nuevas: string[]) => {
    reglasRef.current = nuevas;
    setReglas(nuevas);
    try {
      localStorage.setItem(claveReglas(negocioId), JSON.stringify(nuevas));
    } catch {
      /* almacenamiento no disponible */
    }
  }, [negocioId]);
  const guardarRegla = useCallback((t: string) => {
    const r = t.trim();
    if (!r || reglasRef.current.includes(r)) return;
    fijarReglas([...reglasRef.current, r].slice(-8));
  }, [fijarReglas]);
  const borrarRegla = (r: string) => fijarReglas(reglasRef.current.filter((x) => x !== r));

  const registrar = useCallback((c: ClaveTurno, etq: string) => setPresentes((x) => (x[c] === etq ? x : { ...x, [c]: etq })), []);
  const marcar = useCallback((c: ClaveTurno, v: boolean) => setResueltas((x) => (!!x[c] === v ? x : { ...x, [c]: v })), []);
  const turno = useMemo<TurnoCtx>(() => ({ presentes, resueltas, registrar, marcar, reglas, guardarRegla, negocio: negocio.nombre }), [presentes, resueltas, registrar, marcar, reglas, guardarRegla, negocio.nombre]);

  useEffect(() => {
    const w = window as unknown as Record<string, unknown>;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!w.SpeechRecognition && !w.webkitSpeechRecognition) setVozDisponible(false);
  }, []);

  useEffect(() => {
    if (vista === "demo" && enfocarRef.current) {
      enfocarRef.current = false;
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [vista]);

  const irA = (v: Vista, enfocar = false) => {
    enfocarRef.current = enfocar;
    setVista(v);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const generar = useCallback(async (texto: string, opciones: { edicion?: boolean } = {}) => {
    const t = texto.trim();
    if (!t) return;
    const largo = contextoLargo;
    const edicion = !!opciones.edicion && !!programaActual;
    const base = edicion ? programaActual : null;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setVista("demo");
    setFrase(t);
    setError(null);
    setRespuesta("");
    setMotor(null);
    setPresentes({});
    setResueltas({});
    setVersion((v) => v + 1);
    setEstado("generando");
    const inicio = performance.now();
    try {
      const res = await fetch("/api/generar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto: t, negocio: negocio.id, contextoLargo: largo, reglasActivas: reglasRef.current, ...(base ? { programaActual: base, modoEdicion: true } : {}) }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) throw new Error("El servidor respondió " + res.status);
      const info: InfoMotor = {
        motor: res.headers.get("X-Motor") || "?", modelo: res.headers.get("X-Modelo") || "",
        edicion: res.headers.get("X-Edicion") === "1", reglas: Number(res.headers.get("X-Reglas") || 0),
      };
      setMotor(info);
      const lector = res.body.getReader();
      const dec = new TextDecoder();
      let acumulado = "";
      for (;;) {
        const { done, value } = await lector.read();
        if (done) break;
        acumulado += dec.decode(value, { stream: true });
        setRespuesta(acumulado);
      }
      setMotor({ ...info, ms: Math.round(performance.now() - inicio) });
      if (acumulado.trim().startsWith("root")) setProgramaActual(acumulado.trim());
      setEstado("listo");
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setError("No se pudo dibujar la pantalla. Prueba otra vez.");
      setEstado("error");
    }
  }, [contextoLargo, programaActual, negocio.id]);

  const nuevaOrden = () => {
    abortRef.current?.abort();
    setProgramaActual(null);
    setRespuesta(null);
    setMotor(null);
    setFrase("");
    setEstado("reposo");
    setPresentes({});
    setResueltas({});
    inputRef.current?.focus({ preventScroll: true });
  };

  const lanzarCapitulo = (id: string) => {
    const e = EJEMPLOS.find((x) => x.id === id);
    if (!e) return;
    window.scrollTo({ top: 0 });
    setFrase(negocio.frases[e.id]);
    void generar(negocio.frases[e.id]);
  };

  const verDemo = () => {
    if (vista !== "portada") setVista("portada");
    setTimeout(() => {
      document.getElementById("demo-video")?.scrollIntoView({ behavior: "smooth", block: "center" });
      void videoRef.current?.play().catch(() => undefined);
    }, 60);
  };

  const escuchar = () => {
    if (estado === "escuchando") {
      recRef.current?.stop();
      return;
    }
    const w = window as unknown as Record<string, new () => Reconocedor>;
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      setVozDisponible(false);
      return;
    }
    const rec = new Ctor();
    rec.lang = "es-ES";
    rec.interimResults = true;
    rec.continuous = false;
    finalRef.current = "";
    rec.onresult = (ev: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => {
      let interino = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const r = ev.results[i];
        if (r.isFinal) finalRef.current += r[0].transcript;
        else interino += r[0].transcript;
      }
      setFrase((finalRef.current + interino).trim());
    };
    rec.onerror = () => setEstado("reposo");
    rec.onend = () => {
      recRef.current = null;
      const t = finalRef.current.trim();
      if (t) void generar(t, { edicion: true });
      else setEstado((s) => (s === "escuchando" ? "reposo" : s));
    };
    recRef.current = rec;
    setFrase("");
    setEstado("escuchando");
    try {
      rec.start();
    } catch {
      setEstado("reposo");
    }
  };

  const streaming = estado === "generando";
  const editando = !!programaActual && vista === "demo";
  // En «Ponme al día» (varias pantallas a la vez) basta un único ajuste contextual: la barra queda en una sola línea.
  const ajustes = programaActual ? AJUSTES.filter((a) => programaActual.includes(a.marca)).slice(0, 1) : [];
  const chips = EJEMPLOS.map((e) => ({ ...e, texto: negocio.frases[e.id] })).sort((a, b) => Number(b.id === "turno") - Number(a.id === "turno"));
  const hayPantalla = respuesta !== null;
  const etiquetaEstado = estado === "escuchando" ? "Escuchando…" : streaming ? "Dibujando pantalla con OpenUI…" : null;

  return (
    <div className="app">
      <header className="barra">
        <div className="barra-dentro">
          <div className="marca">
            <span className="marca-logo" aria-hidden="true"><span /><span /><span /></span>
            <span className="marca-texto">Voz a Interfaz</span>
          </div>
          <div className="vista-seg" role="tablist" aria-label="Vista" data-vista={vista}>
            <span className="vista-pastilla" aria-hidden="true" />
            <button type="button" role="tab" aria-selected={vista === "portada"} className={vista === "portada" ? "activo" : ""} onClick={() => irA("portada")} data-testid="tab-portada">Portada</button>
            <button type="button" role="tab" aria-selected={vista === "demo"} className={vista === "demo" ? "activo" : ""} onClick={() => irA("demo")} data-testid="tab-demo">Demo en vivo</button>
          </div>
          <span className="barra-insignia">OpenUI · Apache-2.0</span>
        </div>
      </header>

      {vista === "portada" ? (
        <div className="vista" key="portada" data-testid="vista-portada">
          <section className="hero">
            <span className="hero-pastilla"><i className="punto-indigo" />Sin chat · OpenUI en vivo</span>
            <h1>Hablas 3 segundos. Aparece la pantalla.</h1>
            <p className="hero-sub">El asistente por voz sin chat para llevar un negocio local: reseñas, agenda y gastos en un toque.</p>
            <div className="hero-ctas">
              <button type="button" className="cta cta-primario" onClick={() => irA("demo", true)} data-testid="cta-probar"><span>Probar ahora en vivo</span><span aria-hidden="true">→</span></button>
              <button type="button" className="cta cta-cristal" onClick={verDemo} data-testid="cta-ver-demo"><span className="num">Ver demo (51 s)</span><span aria-hidden="true">▶</span></button>
            </div>
          </section>

          <DemoVideoStage ref={videoRef} hasVideo={hasVideo} onJugar={() => (hasVideo ? void videoRef.current?.play() : lanzarCapitulo("resena"))} onCapitulo={lanzarCapitulo} />

          <ol className="tira-pasos" aria-label="Cómo funciona">
            <li><Trazo d="M12 2.5a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0v-6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3.5" /><strong>Habla</strong><small>Una frase, como se la dirías a tu equipo.</small></li>
            <li><Trazo d="M4 5h16v14H4zM4 9.5h16M9 9.5V19" /><strong>OpenUI dibuja</strong><small>La pantalla exacta aparece en directo.</small></li>
            <li><Trazo d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10l5.2 1.2a2 2 0 0 1 1.5 2.4l-.9 4.4a2.5 2.5 0 0 1-2.4 2H11a3 3 0 0 1-2.4-1.2L5 14.5a1.4 1.4 0 0 1 2.1-1.8L9 14.5" /><strong>Toca y actúa</strong><small>Aprueba, asigna o cancela con un toque.</small></li>
          </ol>
        </div>
      ) : (
        <div className="vista" key="demo" data-testid="vista-demo">
          <div className="negocios" role="radiogroup" aria-label="Negocio de la demo">
            {NEGOCIOS.map((n) => (
              <button key={n.id} type="button" role="radio" aria-checked={n.id === negocio.id} className={"negocio" + (n.id === negocio.id ? " activo" : "")}
                disabled={streaming} onClick={() => { if (n.id !== negocio.id) { nuevaOrden(); setNegocioId(n.id); } }} data-testid={"negocio-" + n.id}>
                <b>{n.nombre}</b><span>{n.sector}</span>
              </button>
            ))}
          </div>
          <section className={"voz voz-" + estado} aria-label="Zona de voz">
            <div className="voz-fila">
              <button type="button" className="mic" onClick={escuchar} aria-label={estado === "escuchando" ? "Parar de escuchar" : "Hablar"} aria-pressed={estado === "escuchando"} data-testid="mic">
                <span className="mic-ondas" aria-hidden="true" />
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="9" y="2.5" width="6" height="12" rx="3" />
                  <path d="M5 11a7 7 0 0 0 14 0M12 18v3.5" />
                </svg>
              </button>
              <form className="frase" onSubmit={(e) => { e.preventDefault(); void generar(frase, { edicion: true }); }}>
                <input
                  ref={inputRef}
                  value={frase}
                  onChange={(e) => setFrase(e.target.value)}
                  placeholder={estado === "escuchando" ? "Te escucho…" : editando ? "Di o escribe un ajuste para esta pantalla" : vozDisponible ? "Pulsa el micro y habla 3 segundos, o escribe aquí" : "Tu navegador no admite voz: escribe la frase aquí"}
                  aria-label="Frase"
                  data-testid="frase"
                />
                <button type="submit" className="frase-enviar" disabled={!frase.trim() || streaming} aria-label="Dibujar pantalla">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </button>
              </form>
            </div>
            {editando ? (
              <div className="edicion" data-testid="modo-edicion">
                <span className="edicion-pildora"><span className="punto-vivo" />Editando pantalla actual</span>
                {ajustes.map((a) => (
                  <button key={a.id} type="button" className="chip chip-ajuste" disabled={streaming} onClick={() => { setFrase(a.texto); void generar(a.texto, { edicion: true }); }} data-testid={"ajuste-" + a.id}>
                    <span aria-hidden="true">↻</span> Ajustar hablando: {a.texto}
                  </button>
                ))}
                <button type="button" className="edicion-nueva" onClick={nuevaOrden} data-testid="nueva-orden">Nueva orden</button>
              </div>
            ) : null}
            <div className="voz-estado" aria-live="polite">
              {etiquetaEstado ? <span className="estado-pildora" data-testid="estado-pildora"><span className="punto-vivo" />{etiquetaEstado}</span> : null}
            </div>
            <div className="chips">
              {chips.map((e) => (
                <button key={e.id} type="button" className={"chip" + (e.id === "turno" ? " chip-destacado" : "")} onClick={() => { setFrase(e.texto); void generar(e.texto); }} disabled={streaming} title={e.texto} data-testid={"chip-" + e.id}>
                  <span className="chip-icono" aria-hidden="true">{e.emoji}</span>{e.etiqueta}
                </button>
              ))}
              <button type="button" className={"chip chip-savant" + (contextoLargo ? " activo" : "")} aria-pressed={contextoLargo} onClick={() => setContextoLargo((v) => !v)} title="Analiza un historial largo ficticio (60 reseñas o 6 meses de cargos) con SubQ Savant" data-testid="chip-savant">
                <span className="interruptor" aria-hidden="true" />Contexto largo (Savant)
              </button>
            </div>
          </section>

          <main className="escenario" aria-live="polite">
            {reglas.length ? (
              <div className="reglas" data-testid="reglas-activas">
                {reglas.map((r) => (
                  <span key={r} className="regla-pildora" data-testid="regla-activa">
                    <b>Regla activa:</b> {r}
                    <button type="button" aria-label={"Borrar regla: " + r} onClick={() => borrarRegla(r)}>×</button>
                  </span>
                ))}
              </div>
            ) : null}
            {!hayPantalla ? (
              <div className="vacio">
                <p>Elige un ejemplo, pulsa el micro o escribe una frase.<br />La pantalla aparecerá aquí, lista para tocar.</p>
              </div>
            ) : (
              <div className="lienzo">
                <div className="estado-linea">
                  {streaming ? (
                    <span className="dibujando"><span className="punto-vivo" />Dibujando pantalla…</span>
                  ) : estado === "error" ? (
                    <span className="error-texto">{error}</span>
                  ) : (
                    <span className="tenue">«{frase.length > 90 ? frase.slice(0, 90) + "…" : frase}»</span>
                  )}
                  <span className="estado-insignias">
                  {motor?.edicion ? <span className="insignia insignia-edicion" data-testid="badge-edicion">Ajustada por voz</span> : null}
                  {motor?.reglas ? <span className="insignia insignia-regla" data-testid="badge-regla">Aplicada regla de {negocio.nombre}</span> : null}
                  {motor ? (
                    <span className={"motor motor-" + motor.motor} data-testid="motor">
                      {motor.motor === "respaldo" ? "Respaldo local" : motor.motor === "savant" ? "SubQ Savant" : "Gemini"} · {motor.modelo}{motor.ms ? " · " + (motor.ms / 1000).toFixed(1) + " s" : ""}
                    </span>
                  ) : null}
                  </span>
                </div>
                {streaming && !respuesta ? <div className="esqueleto"><span /><span /><span /></div> : null}
                <div className="render" data-streaming={streaming ? "1" : "0"} data-testid="render">
                  <TurnoContext.Provider value={turno}>
                    <Renderer key={version} response={respuesta} library={library} isStreaming={streaming} />
                  </TurnoContext.Provider>
                </div>
              </div>
            )}
          </main>
        </div>
      )}

      <footer className="pie">
        <span>Datos 100% ficticios · Hecho con OpenUI</span>
        <span>Apache-2.0 · Marco Guilla (AnaGuiDev)</span>
      </footer>
    </div>
  );
}
