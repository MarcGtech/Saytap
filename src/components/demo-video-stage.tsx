"use client";

import { forwardRef } from "react";

import { EJEMPLOS } from "@/lib/ejemplos";

type Props = {
  hasVideo: boolean;
  onJugar: () => void;
  onCapitulo: (id: string) => void;
};

const DemoVideoStage = forwardRef<HTMLVideoElement, Props>(function DemoVideoStage({ hasVideo, onJugar, onCapitulo }, ref) {
  return (
    <section className="escena-video" id="demo-video" aria-label="Vídeo demo">
      <div className="ventana">
        <div className="ventana-cabecera">
          <span className="ventana-puntos" aria-hidden="true"><i /><i /><i /></span>
          <span className="ventana-titulo">Demo en directo · <span className="num">0:51</span></span>
          <span className="ventana-relleno" aria-hidden="true" />
        </div>
        <div className="ventana-lienzo">
          {hasVideo ? (
            <video ref={ref} src="/demo-video.mp4" poster="/og.png" preload="metadata" playsInline controls data-testid="video-demo" />
          ) : (
            <div className="poster" data-testid="poster-demo">
              <div className="poster-mock" aria-hidden="true">
                <div className="pm-voz">
                  <span className="pm-mic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="2.5" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5" /></svg></span>
                  <span className="pm-frase">Respóndele a Laura por su reseña de 3 estrellas: tono cercano y un tratamiento gratis.</span>
                </div>
                <div className="pm-tarjeta">
                  <div className="pm-cab"><b>Centro Aura · Estética</b><span className="pm-pill">Gemini · 1,7 s</span></div>
                  <div className="pm-resena"><span className="pm-av">L</span><span><b>Laura M.</b> <em>★★★☆☆</em><br />«Piel genial, pero esperé 25 minutos el sábado.»</span></div>
                  <div className="pm-seg"><span>Cercano</span><span className="on">Formal</span><span>Breve</span></div>
                  <div className="pm-seg pm-seg2"><span className="on">Tratamiento gratis</span><span>15 % descuento</span><span>Sin oferta</span></div>
                  <div className="pm-botones"><span className="pm-sec">Copiar</span><span className="pm-pri">Aprobar y publicar</span></div>
                </div>
              </div>
              <button type="button" className="play" onClick={onJugar} aria-label="Reproducir demo">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
              </button>
            </div>
          )}
        </div>
      </div>
      {!hasVideo ? (
        <p className="escena-nota">Vídeo demo listo para incrustar en <code>/public/demo-video.mp4</code> · Pulsa un capítulo para probarlo en vivo ahora</p>
      ) : null}
      <div className="capitulos" role="group" aria-label="Capítulos de la demo">
        {EJEMPLOS.map((e) => (
          <button key={e.id} type="button" className="capitulo" onClick={() => onCapitulo(e.id)} data-testid={"capitulo-" + e.id}>
            {e.capitulo}
          </button>
        ))}
      </div>
    </section>
  );
});

export default DemoVideoStage;
