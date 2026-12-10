// Fechas siempre en formato 'aaaa-mm-dd'.

export function hoyISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function fechaCorta(iso: string): string {
  const [y, m, d] = String(iso).split("-");
  return d ? `${d}/${m}/${y}` : String(iso);
}

export function dias(inicio: string, fin: string): number {
  const a = new Date(inicio + "T00:00:00").getTime();
  const b = new Date((fin || inicio) + "T00:00:00").getTime();
  return Math.round((b - a) / 86400000) + 1;
}

export function rango(r: { FechaInicio: string; FechaFin: string }): string {
  return r.FechaFin && r.FechaFin !== r.FechaInicio
    ? `${fechaCorta(r.FechaInicio)} → ${fechaCorta(r.FechaFin)} (${dias(r.FechaInicio, r.FechaFin)} días)`
    : fechaCorta(r.FechaInicio);
}

export function vigente<
  T extends { EmpleadoID: string; Tipo: string; FechaInicio: string; FechaFin: string },
>(lista: T[], empId: string, tipo?: string): T | undefined {
  const hoy = hoyISO();
  return lista.find(
    (r) =>
      r.EmpleadoID === empId &&
      (!tipo || r.Tipo === tipo) &&
      r.FechaInicio <= hoy &&
      hoy <= r.FechaFin,
  );
}

// Años cumplidos entre dos fechas (por defecto, hasta hoy).
export function anios(desde: string, hasta: string = hoyISO()): number {
  const [y1, m1, d1] = desde.split("-").map(Number);
  const [y2, m2, d2] = hasta.split("-").map(Number);
  return y2 - y1 - (m2 < m1 || (m2 === m1 && d2 < d1) ? 1 : 0);
}

// Antigüedad legible: "3 años y 2 meses", "5 meses", "menos de un mes".
export function antiguedad(desde: string, hasta: string = hoyISO()): string {
  const [y1, m1, d1] = desde.split("-").map(Number);
  const [y2, m2, d2] = hasta.split("-").map(Number);
  let meses = (y2 - y1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0);
  if (meses < 1) return "menos de un mes";
  const a = Math.floor(meses / 12);
  meses %= 12;
  const partes = [];
  if (a) partes.push(`${a} ${a === 1 ? "año" : "años"}`);
  if (meses) partes.push(`${meses} ${meses === 1 ? "mes" : "meses"}`);
  return partes.join(" y ");
}
