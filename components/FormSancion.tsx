import { useState } from "react";
import type { TipoSancion } from "@/lib/api";
import { hoyISO } from "@/lib/fechas";
import { Mensaje, type Msg } from "./Mensaje";

interface Props {
  registradoPor: string;
  onRegistradoPor: (v: string) => void;
  onGuardar: (datos: Record<string, unknown>, registradoPor: string) => Promise<void>;
}

export default function FormSancion({ registradoPor, onRegistradoPor, onGuardar }: Props) {
  const [tipo, setTipo] = useState<TipoSancion>("OBSERVACION");
  const [inicio, setInicio] = useState(hoyISO);
  const [fin, setFin] = useState("");
  const [motivo, setMotivo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  const esSusp = tipo === "SUSPENSION";

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!motivo.trim()) return;
    setMsg(null);
    if (fin && fin < inicio) {
      setMsg({ tipo: "error", texto: "La fecha de fin es anterior a la de inicio." });
      return;
    }
    setEnviando(true);
    try {
      await onGuardar(
        { accion: "sancion", tipo, fechaInicio: inicio, fechaFin: fin, motivo: motivo.trim() },
        registradoPor.trim(),
      );
      setMotivo("");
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
      <h3>Nueva sanción</h3>
      <div className="fila">
        <div>
          <label htmlFor="sTipo">Tipo</label>
          <select id="sTipo" value={tipo} onChange={(e) => setTipo(e.target.value as TipoSancion)}>
            <option value="OBSERVACION">Observación</option>
            <option value="SUSPENSION">Suspensión</option>
          </select>
        </div>
        <div>
          <label htmlFor="sRegistradoPor">Registrada por</label>
          <input
            id="sRegistradoPor"
            placeholder="Tu nombre"
            value={registradoPor}
            onChange={(e) => onRegistradoPor(e.target.value)}
          />
        </div>
      </div>
      <div className="fila">
        <div>
          <label htmlFor="sInicio">Fecha inicio</label>
          <input
            id="sInicio"
            type="date"
            required
            value={inicio}
            onChange={(e) => setInicio(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="sFin">{esSusp ? "Fecha fin" : "Fecha fin (opcional)"}</label>
          <input
            id="sFin"
            type="date"
            required={esSusp}
            min={inicio}
            value={fin}
            onChange={(e) => setFin(e.target.value)}
          />
        </div>
      </div>
      <label htmlFor="sMotivo">Motivo</label>
      <textarea
        id="sMotivo"
        required
        placeholder="Qué pasó, cuándo, en qué turno…"
        value={motivo}
        onChange={(e) => setMotivo(e.target.value)}
      />
      <button className="btn" disabled={enviando}>
        Guardar sanción
      </button>
      <Mensaje msg={msg} />
    </form>
  );
}
