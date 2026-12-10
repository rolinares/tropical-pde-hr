// Cliente de la API de Google Apps Script.
// La URL se configura en .env.local → NEXT_PUBLIC_SCRIPT_URL (termina en /exec).
const SCRIPT_URL =
  process.env.NEXT_PUBLIC_SCRIPT_URL ?? "https://script.google.com/macros/s/TU_ID_AQUI/exec";

export type TipoSancion = "OBSERVACION" | "SUSPENSION";
export type TipoLicencia = "ANUAL" | "ENFERMEDAD" | "ESTUDIO" | "OTRA";

export interface Empleado {
  ID: string;
  Nombre: string;
  Puesto: string;
  Cedula?: string;
  FechaNacimiento?: string; // aaaa-mm-dd
  FechaInicio?: string;
  FechaBaja?: string; // vacía mientras trabaja
  Banco?: string;
  NroCuenta?: string;
  Activo?: boolean;
}

// Cuerpo del POST accion:"empleado" (alta; con id y fechaBaja es edición)
export interface DatosEmpleado {
  nombre: string;
  puesto: string;
  cedula: string;
  fechaNacimiento: string;
  fechaInicio: string;
  banco: string;
  nroCuenta: string;
  id?: string;
  fechaBaja?: string;
}

interface Registro {
  EmpleadoID: string;
  Empleado: string;
  FechaInicio: string; // aaaa-mm-dd
  FechaFin: string; // aaaa-mm-dd
  RegistradoPor?: string;
  FechaRegistro?: string;
}

export interface Sancion extends Registro {
  Tipo: TipoSancion;
  Motivo: string;
}

export interface Licencia extends Registro {
  Tipo: TipoLicencia;
  Detalle?: string;
}

export const NOMBRES: Record<string, string> = {
  OBSERVACION: "Observación",
  SUSPENSION: "Suspensión",
  ANUAL: "Anual",
  ENFERMEDAD: "Enfermedad",
  ESTUDIO: "Estudio",
  OTRA: "Otra",
};

export const TIPOS_LICENCIA: { value: TipoLicencia; label: string }[] = [
  { value: "ANUAL", label: "Anual (vacaciones)" },
  { value: "ENFERMEDAD", label: "Enfermedad" },
  { value: "ESTUDIO", label: "Estudio" },
  { value: "OTRA", label: "Otra" },
];

type Accion = "empleados" | "sanciones" | "licencias";
type DatosDe<A extends Accion> = A extends "empleados"
  ? Empleado[]
  : A extends "sanciones"
    ? Sancion[]
    : Licencia[];

// El Sheet puede devolver IDs y cuentas numéricos: se normalizan a string.
const TEXTOS = ["ID", "EmpleadoID", "Cedula", "NroCuenta"];
const FECHAS = ["FechaNacimiento", "FechaInicio", "FechaFin", "FechaBaja"];

function normalizar<T extends object>(filas: T[]): T[] {
  return filas.map((f) => {
    const r = { ...f } as Record<string, unknown>;
    for (const k of TEXTOS) if (k in r && r[k] != null) r[k] = String(r[k]);
    // Por si alguna fecha llega como fecha completa (2026-12-10T03:00:00.000Z)
    for (const k of FECHAS)
      if (typeof r[k] === "string" && /^\d{4}-\d{2}-\d{2}T/.test(r[k] as string))
        r[k] = (r[k] as string).slice(0, 10);
    return r as T;
  });
}

export async function apiGet<A extends Accion>(
  pin: string,
  accion: A,
  extra: Record<string, string> = {},
): Promise<DatosDe<A>> {
  const url = SCRIPT_URL + "?" + new URLSearchParams({ ...extra, accion, pin });
  const r = await fetch(url);
  const d = await r.json();
  if (!d.ok) throw new Error(d.error || "Error");
  return normalizar(d.datos ?? []) as DatosDe<A>;
}

export async function apiPost<T = { ok: true }>(
  pin: string,
  body: Record<string, unknown>,
): Promise<T> {
  // text/plain evita el preflight CORS que Apps Script no responde
  const r = await fetch(SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ ...body, pin }),
  });
  const d = await r.json();
  if (!d.ok) throw new Error(d.error || "Error");
  return d as T;
}
