import { useState } from "react";
import { TIPOS_LICENCIA, type TipoLicencia } from "@/lib/api";
import { dias, hoyISO } from "@/lib/fechas";
import { Mensaje, type Msg } from "./Mensaje";

interface Props {
  registradoPor: string;
  onRegistradoPor: (v: string) => void;
  onGuardar: (datos: Record<string, unknown>, registradoPor: string) => Promise<void>;
}

export default function FormLicencia({ registradoPor, onRegistradoPor, onGuardar }: Props) {
  const [tipo, setTipo] = useState<TipoLicencia>("ANUAL");
  const [inicio, setInicio] = useState(hoyISO);
  const [fin, setFin] = useState("");
  const [detalle, setDetalle] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (fin && fin < inicio) {
      setMsg({ tipo: "error", texto: "La fecha de fin es anterior a la de inicio." });
      return;
    }
    setEnviando(true);
    try {
      await onGuardar(
        { accion: "licencia", tipo, fechaInicio: inicio, fechaFin: fin, detalle: detalle.trim() },
        registradoPor.trim(),
      );
      setDetalle("");
      setFin("");
      setInicio(hoyISO());
      setMsg({ tipo: "ok", texto: "Guardada ✓" });
    } catch (err) {
      setMsg({ tipo: "error", texto: "No se pudo guardar: " + (err as Error).message });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="card" onSubmit={enviar}>
      <h3>Nueva licencia</h3>
      <div className="fila">
        <div>
          <label htmlFor="lTipo">Tipo de licencia</label>
          <select id="lTipo" value={tipo} onChange={(e) => setTipo(e.target.value as TipoLicencia)}>
            {TIPOS_LICENCIA.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="lRegistradoPor">Registrada por</label>
          <input
            id="lRegistradoPor"
            placeholder="Tu nombre"
            value={registradoPor}
            onChange={(e) => onRegistradoPor(e.target.value)}
          />
        </div>
      </div>
      <div className="fila">
        <div>
          <label htmlFor="lInicio">Desde</label>
          <input
            id="lInicio"
            type="date"
            required
            value={inicio}
            onChange={(e) => setInicio(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="lFin">Hasta</label>
          <input
            id="lFin"
            type="date"
            required
            min={inicio}
            value={fin}
            onChange={(e) => setFin(e.target.value)}
          />
        </div>
      </div>
      <div className="nota">
        {inicio && fin && fin >= inicio ? `${dias(inicio, fin)} días corridos` : ""}
      </div>
      <label htmlFor="lDetalle">Detalle (opcional)</label>
      <textarea
        id="lDetalle"
        placeholder="Ej.: certificado médico, examen, motivo…"
        value={detalle}
        onChange={(e) => setDetalle(e.target.value)}
      />
      <button className="btn" disabled={enviando}>
        Guardar licencia
      </button>
      <Mensaje msg={msg} />
    </form>
  );
}
