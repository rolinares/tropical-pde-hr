// Cédula uruguaya: 6 o 7 dígitos + dígito verificador. Se guarda como 1.234.567-2.
// Un documento con letras (extranjero) se acepta tal cual.

const PESOS = [2, 9, 8, 7, 6, 3, 4];

export function digitoVerificador(base: string): number {
  const d = base.padStart(7, "0");
  const suma = PESOS.reduce((t, p, i) => t + p * Number(d[i]), 0);
  return (10 - (suma % 10)) % 10;
}

export type ResultadoCedula =
  | { ok: true; valor: string } // valor formateado ('' si se dejó vacía)
  | { ok: false; error: string };

export function validarCedula(texto: string): ResultadoCedula {
  const t = texto.trim();
  if (!t) return { ok: true, valor: "" };
  if (/[a-z]/i.test(t)) return { ok: true, valor: t }; // documento extranjero
  const n = t.replace(/\D/g, "");
  if (n.length < 7 || n.length > 8)
    return { ok: false, error: "La cédula debe tener 7 u 8 dígitos (con el verificador)." };
  const base = n.slice(0, -1);
  const dv = Number(n.slice(-1));
  if (digitoVerificador(base) !== dv)
    return { ok: false, error: "El dígito verificador de la cédula no es correcto." };
  return { ok: true, valor: `${String(Number(base)).replace(/\B(?=(\d{3})+$)/g, ".")}-${dv}` };
}

// Para comparar cédulas sin importar puntos y guiones.
export function claveCedula(texto: string): string {
  const t = String(texto ?? "").trim();
  return /[a-z]/i.test(t) ? t.toUpperCase() : t.replace(/\D/g, "");
}
