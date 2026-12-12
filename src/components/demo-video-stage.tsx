"use client";

import { forwardRef } from "react";

import { EJEMPLOS, etiquetasEjemplo } from "@/lib/ejemplos";
import type { Idioma } from "@/lib/idioma";

type Props = {
  idioma: Idioma;
  hasVideo: boolean;
  onJugar: () => void;
  onCapitulo: (id: string) => void;
};

const DemoVideoStage = forwardRef<HTMLVideoElement, Props>(function DemoVideoStage({ hasVideo, idioma, onJugar, onCapitulo }, ref) {
  const en = idioma === "en";
  const t = (es: string, enTxt: string) => (en ? enTxt : es);
  return (
    <section className="escena-video" id="demo-video" aria-label={t("Vídeo demo", "Demo video")}>
      <div className="ventana">
        <div className="ventana-cabecera">
          <span className="ventana-puntos" aria-hidden="true"><i /><i /><i /></span>
          <span className="ventana-titulo">{t("Demo en directo", "Live demo")} · <span className="num">0:51</span></span>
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
                  <span className="pm-frase">{t("Respóndele a Laura por su reseña de 3 estrellas: tono cercano y un tratamiento gratis.", "Reply to Hannah's 3-star review: warm tone and a free treatment.")}</span>
                </div>
                <div className="pm-tarjeta">
                  <div className="pm-cab"><b>{t("Centro Aura · Estética", "Aura Studio · Aesthetics")}</b><span className="pm-pill">Gemini · {t("1,7 s", "1.7 s")}</span></div>
                  <div className="pm-resena"><span className="pm-av">{t("L", "H")}</span><span><b>{t("Laura M.", "Hannah M.")}</b> <em>★★★☆☆</em><br />{t("«Piel genial, pero esperé 25 minutos el sábado.»", "“Great skin results, but I waited 25 minutes on Saturday.”")}</span></div>
                  <div className="pm-seg"><span>{t("Cercano", "Warm")}</span><span className="on">Formal</span><span>{t("Breve", "Brief")}</span></div>
                  <div className="pm-seg pm-seg2"><span className="on">{t("Tratamiento gratis", "Free treatment")}</span><span>{t("15 % descuento", "15% off")}</span><span>{t("Sin oferta", "No offer")}</span></div>
                  <div className="pm-botones"><span className="pm-sec">{t("Copiar", "Copy")}</span><span className="pm-pri">{t("Aprobar y publicar", "Approve and publish")}</span></div>
                </div>
              </div>
              <button type="button" className="play" onClick={onJugar} aria-label={t("Reproducir demo", "Play demo")}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
              </button>
            </div>
          )}
        </div>
      </div>
      {!hasVideo ? (
        <p className="escena-nota">{t("Vídeo demo listo para incrustar en ", "Demo video ready to embed at ")}<code>/public/demo-video.mp4</code> · {t("Pulsa un capítulo para probarlo en vivo ahora", "Tap a chapter to try it live now")}</p>
      ) : null}
      <div className="capitulos" role="group" aria-label={t("Capítulos de la demo", "Demo chapters")}>
        {EJEMPLOS.map((e) => (
          <button key={e.id} type="button" className="capitulo" onClick={() => onCapitulo(e.id)} data-testid={"capitulo-" + e.id}>
            {etiquetasEjemplo(e, idioma).capitulo}
          </button>
        ))}
      </div>
    </section>
  );
});

export default DemoVideoStage;
