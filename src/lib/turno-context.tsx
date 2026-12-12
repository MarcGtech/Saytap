"use client";

import { createContext, useContext, useEffect } from "react";

/** Coordinación viva entre los bloques de una pantalla OpenUI: progreso del turno y reglas de Centro Aura. */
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
};

const noop = () => {};
export const TurnoContext = createContext<TurnoCtx>({ presentes: {}, resueltas: {}, registrar: noop, marcar: noop, reglas: [], guardarRegla: noop, negocio: "Centro Aura" });

export const useTurno = () => useContext(TurnoContext);

/** Cada bloque accionable se registra en el turno y avisa cuando queda resuelto. */
export function useBloqueTurno(clave: ClaveTurno, etiqueta: string, resuelto: boolean) {
  const { registrar, marcar } = useTurno();
  useEffect(() => { registrar(clave, etiqueta); }, [clave, etiqueta, registrar]);
  useEffect(() => { marcar(clave, resuelto); }, [clave, resuelto, marcar]);
}
