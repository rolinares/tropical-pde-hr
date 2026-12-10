import { useState } from "react";
import type { Empleado, Licencia, Sancion } from "@/lib/api";
import { vigente } from "@/lib/fechas";
import { iniciales } from "@/lib/iniciales";

interface Props {
  empleados: Empleado[];
  sanciones: Sancion[];
  licencias: Licencia[];
  seleccionId: string | null;
  onElegir: (id: string) => void;
  onNuevo: () => void;
}

export default function ListaEmpleados({
  empleados,
  sanciones,
  licencias,
  seleccionId,
  onElegir,
  onNuevo,
}: Props) {
  const [q, setQ] = useState("");
  const busqueda = q.trim().toLowerCase();
  const lista = empleados.filter(
    (e) =>
      !busqueda ||
      String(e.Nombre).toLowerCase().includes(busqueda) ||
      String(e.Puesto).toLowerCase().includes(busqueda),
  );

  function badge(e: Empleado) {
    if (vigente(sanciones, e.ID, "SUSPENSION"))
      return <span className="chip c-SUSPENSION">Suspendido</span>;
    if (vigente(licencias, e.ID)) return <span className="chip c-LICENCIA">De licencia</span>;
    return (
      <span className="contador" title="Sanciones">
        {sanciones.filter((s) => s.EmpleadoID === e.ID).length}
      </span>
    );
  }

  return (
    <aside className="card">
      <button type="button" className="btn" onClick={onNuevo}>
        + Nuevo empleado
      </button>
      <input placeholder="Buscar empleado…" value={q} onChange={(e) => setQ(e.target.value)} />
      <ul className="lista-emp">
        {lista.length ? (
          lista.map((e) => (
            <li
              key={e.ID}
              className={seleccionId === e.ID ? "activo" : ""}
              onClick={() => onElegir(e.ID)}
            >
              <span className="avatar">{iniciales(e.Nombre)}</span>
              <span className="nombre">
                {e.Nombre}
                <small>{e.Puesto}</small>
              </span>
              {badge(e)}
            </li>
          ))
        ) : (
          <li className="vacio">Sin resultados</li>
        )}
      </ul>
    </aside>
  );
}
