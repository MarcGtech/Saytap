"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

import { normalizarIdioma, type Idioma } from "./idioma";

const CLAVE = "saytap_lang";
const oyentes = new Set<() => void>();
let actual: Idioma | null = null;

/** ?lang=en|es > localStorage > idioma del navegador (es* → es, resto → en). */
function detectar(): Idioma {
  try {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (q === "en" || q === "es") {
      try { localStorage.setItem(CLAVE, q); } catch { /* sin almacenamiento */ }
      return q;
    }
  } catch { /* sin URL */ }
  try {
    const g = localStorage.getItem(CLAVE);
    if (g === "en" || g === "es") return g;
  } catch { /* sin almacenamiento */ }
  return (navigator.language || "en").toLowerCase().startsWith("es") ? "es" : "en";
}

function suscribir(cb: () => void) {
  oyentes.add(cb);
  return () => { oyentes.delete(cb); };
}
function leer(): Idioma {
  if (actual === null) actual = detectar();
  return actual;
}
/** El servidor (y la primera pasada de hidratación) renderizan en inglés; el cliente se sincroniza sin errores de hidratación. */
const servidor = (): Idioma => "en";

export function useIdioma(): [Idioma, (i: Idioma) => void] {
  const idioma = useSyncExternalStore(suscribir, leer, servidor);
  const fijar = useCallback((i: Idioma) => {
    const n = normalizarIdioma(i, "en");
    actual = n;
    try { localStorage.setItem(CLAVE, n); } catch { /* sin almacenamiento */ }
    try {
      const u = new URL(window.location.href);
      if (u.searchParams.has("lang")) { u.searchParams.set("lang", n); window.history.replaceState(null, "", u.toString()); }
    } catch { /* sin history */ }
    oyentes.forEach((f) => f());
  }, []);
  useEffect(() => { document.documentElement.lang = idioma; }, [idioma]);
  return [idioma, fijar];
}
