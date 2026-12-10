import { useState } from "react";
import { NOMBRES, type Empleado, type Licencia, type Sancion } from "@/lib/api";
import { anios, antiguedad, dias, fechaCorta, hoyISO, rango, vigente } from "@/lib/fechas";
import { iniciales } from "@/lib/iniciales";
import FormSancion from "./FormSancion";
import FormLicencia from "./FormLicencia";

interface Props {
  empleado: Empleado;
  sanciones: Sancion[]; // ya filtradas para este empleado
  licencias: Licencia[];
  registradoPor: string;
  onRegistradoPor: (v: string) => void;
  onGuardar: (datos: Record<string, unknown>, registradoPor: string) => Promise<void>;
  onEditar: () => void;
}

type Pestana = "sanciones" | "licencias";
type FiltroSancion = "" | "OBSERVACION" | "SUSPENSION";

export default function Detalle({
  empleado,
  sanciones,
  licencias,
  registradoPor,
  onRegistradoPor,
  onGuardar,
  onEditar,
}: Props) {
  const [pestana, setPestana] = useState<Pestana>("sanciones");
  const [filtro, setFiltro] = useState<FiltroSancion>("");

  const anio = hoyISO().slice(0, 4);
  const obs = sanciones.filter((s) => s.Tipo === "OBSERVACION").length;
  const susp = sanciones.filter((s) => s.Tipo === "SUSPENSION");
  const diasSusp = susp.reduce((t, s) => t + dias(s.FechaInicio, s.FechaFin), 0);
  const licAnio = licencias.filter((l) => l.FechaInicio.startsWith(anio));
  const diasLicAnio = licAnio.reduce((t, l) => t + dias(l.FechaInicio, l.FechaFin), 0);

  const suspVigente = vigente(sanciones, empleado.ID, "SUSPENSION");
  const licVigente = vigente(licencias, empleado.ID);

  const porTipo: Record<string, number> = {};
  licAnio.forEach(
    (l) => (porTipo[l.Tipo] = (porTipo[l.Tipo] || 0) + dias(l.FechaInicio, l.FechaFin)),
  );

  const visibles = filtro ? sanciones.filter((s) => s.Tipo === filtro) : sanciones;

  return (
    <div>
      {/* Encabezado del empleado */}
      <div className="card">
        <div className="ficha-cab">
          <div className="avatar grande">{iniciales(empleado.Nombre)}</div>
          <div>
            <h2>{empleado.Nombre}</h2>
            {empleado.Puesto && <div className="puesto">{empleado.Puesto}</div>}
          </div>
          <button type="button" className="btn btn-sec btn-chico" onClick={onEditar}>
            Editar datos
          </button>
        </div>
        <DatosPersonales empleado={empleado} />
        <div className="stats">
          <div className="stat obs">
            <b>{obs}</b>
            <span>Observaciones</span>
          </div>
          <div className="stat susp">
            <b>{susp.length}</b>
            <span>
              Suspensiones · {diasSusp} {diasSusp === 1 ? "día" : "días"}
            </span>
          </div>
          <div className="stat lic">
            <b>{diasLicAnio}</b>
            <span>Días de licencia {anio}</span>
          </div>
        </div>
        {suspVigente && (
          <div className="aviso susp">Suspendido hasta el {fechaCorta(suspVigente.FechaFin)}</div>
        )}
        {licVigente && (
          <div className="aviso lic">
            De licencia ({NOMBRES[licVigente.Tipo] || licVigente.Tipo}) hasta el{" "}
            {fechaCorta(licVigente.FechaFin)}
          </div>
        )}
      </div>

      <div className="pestanas">
        <button
          type="button"
          className={pestana === "sanciones" ? "sel" : ""}
          onClick={() => setPestana("sanciones")}
        >
          Sanciones
        </button>
        <button
          type="button"
          className={pestana === "licencias" ? "sel" : ""}
          onClick={() => setPestana("licencias")}
        >
          Licencias
        </button>
      </div>

      {pestana === "sanciones" && (
        <div className="panel">
          <FormSancion
            registradoPor={registradoPor}
            onRegistradoPor={onRegistradoPor}
            onGuardar={onGuardar}
          />

          <div className="card mt">
            <h3>Historial de sanciones</h3>
            <div className="filtros">
              {(
                [
                  ["", "Todas"],
                  ["OBSERVACION", "Observaciones"],
                  ["SUSPENSION", "Suspensiones"],
                ] as const
              ).map(([t, label]) => (
                <button
                  key={t}
                  type="button"
                  className={filtro === t ? "sel" : ""}
                  onClick={() => setFiltro(t)}
                >
                  {label}
                </button>
              ))}
            </div>
            {visibles.length ? (
              visibles.map((s, i) => (
                <Item
                  key={i}
                  chipClase={`c-${s.Tipo}`}
                  tipo={s.Tipo}
                  registro={s}
                  texto={s.Motivo}
                />
              ))
            ) : (
              <div className="vacio">No hay sanciones.</div>
            )}
          </div>
        </div>
      )}

      {pestana === "licencias" && (
        <div className="panel">
          <FormLicencia
            registradoPor={registradoPor}
            onRegistradoPor={onRegistradoPor}
            onGuardar={onGuardar}
          />

          <div className="card mt">
            <h3>Historial de licencias</h3>
            <div className="resumen">
              {Object.entries(porTipo).map(([t, n]) => (
                <span key={t} className="chip c-LICENCIA">
                  {NOMBRES[t] || t} {anio}: {n} días
                </span>
              ))}
            </div>
            <div style={{ marginTop: 8 }}>
              {licencias.length ? (
                licencias.map((l, i) => (
                  <Item
                    key={i}
                    chipClase="c-LICENCIA"
                    tipo={l.Tipo}
                    registro={l}
                    texto={l.Detalle}
                  />
                ))
              ) : (
                <div className="vacio">No hay licencias.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DatosPersonales({ empleado: e }: { empleado: Empleado }) {
  const hoy = hoyISO();
  const datos: [string, string | undefined][] = [
    ["Cédula", e.Cedula],
    [
      "Nacimiento",
      e.FechaNacimiento && `${fechaCorta(e.FechaNacimiento)} (${anios(e.FechaNacimiento)} años)`,
    ],
    [
      "Inicio",
      e.FechaInicio &&
        (e.FechaInicio > hoy
          ? `${fechaCorta(e.FechaInicio)} (todavía no empezó)`
          : `${fechaCorta(e.FechaInicio)} (${antiguedad(e.FechaInicio)})`),
    ],
    ["Baja", e.FechaBaja && `${fechaCorta(e.FechaBaja)} (programada)`],
    ["Banco", e.Banco],
    ["Nº de cuenta", e.NroCuenta],
  ];
  const visibles = datos.filter(([, v]) => v);
  if (!visibles.length)
    return <div className="nota">Sin datos personales cargados. Usa «Editar datos» para completarlos.</div>;
  return (
    <dl className="datos">
      {visibles.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Item({
  chipClase,
  tipo,
  registro,
  texto,
}: {
  chipClase: string;
  tipo: string;
  registro: { FechaInicio: string; FechaFin: string; RegistradoPor?: string };
  texto?: string;
}) {
  return (
    <div className="item">
      <div className="meta">
        <span className={`chip ${chipClase}`}>{NOMBRES[tipo] || tipo}</span>
        <span>{rango(registro)}</span>
        {registro.RegistradoPor && <span>· por {registro.RegistradoPor}</span>}
      </div>
      {texto && <p>{texto}</p>}
    </div>
  );
}
