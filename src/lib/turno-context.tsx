"use client";

import { createContext, useContext, useEffect } from "react";

import type { Idioma } from "./idioma";

/** Coordinación viva entre los bloques de una pantalla OpenUI: progreso del turno, reglas del negocio e idioma activo. */
export type ClaveTurno = "resena" | "agenda" | "gastos";
export const ORDEN_TURNO: ClaveTurno[] = ["resena", "agenda", "gastos"];

export type TurnoCtx = {
  presentes: Partial<Record<ClaveTurno, string>>;
  resueltas: Partial<Record<ClaveTurno, boolean>>;
  registrar: (clave: ClaveTurno, etiqueta: string) => void;
  marcar: (clave: ClaveTurno, resuelto: boolean) => void;
  reglas: string[];
  guardarRegla: (texto: string) => void;
  negocio: string;
  idioma: Idioma;
};

const noop = () => {};
export const TurnoContext = createContext<TurnoCtx>({ presentes: {}, resueltas: {}, registrar: noop, marcar: noop, reglas: [], guardarRegla: noop, negocio: "Centro Aura", idioma: "es" });

export const useTurno = () => useContext(TurnoContext);

/** Textos bilingües para los componentes de la librería: t("español", "english"). */
export function useT() {
  const { idioma } = useTurno();
  const en = idioma === "en";
  return { idioma, en, t: (es: string, enTxt: string) => (en ? enTxt : es) };
}

/** Cada bloque accionable se registra en el turno y avisa cuando queda resuelto. */
export function useBloqueTurno(clave: ClaveTurno, etiqueta: string, resuelto: boolean) {
  const { registrar, marcar } = useTurno();
  useEffect(() => { registrar(clave, etiqueta); }, [clave, etiqueta, registrar]);
  useEffect(() => { marcar(clave, resuelto); }, [clave, resuelto, marcar]);
}
