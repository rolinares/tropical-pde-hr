import { useState } from "react";
import type { DatosEmpleado, Empleado } from "@/lib/api";
import { claveCedula, validarCedula } from "@/lib/cedula";
import { hoyISO } from "@/lib/fechas";
import { Mensaje, type Msg } from "./Mensaje";

interface Props {
  empleados: Empleado[]; // activos: para sugerir puestos/bancos y evitar duplicados
  empleado?: Empleado; // si viene, el formulario edita en vez de dar de alta
  onGuardar: (datos: DatosEmpleado) => Promise<void>;
  onCancelar: () => void;
}

export default function FormEmpleado({ empleados, empleado, onGuardar, onCancelar }: Props) {
  const editando = !!empleado;
  const [nombre, setNombre] = useState(empleado?.Nombre ?? "");
  const [puesto, setPuesto] = useState(empleado?.Puesto ?? "");
  const [cedula, setCedula] = useState(empleado?.Cedula ?? "");
  const [fechaNacimiento, setFechaNacimiento] = useState(empleado?.FechaNacimiento ?? "");
  const [fechaInicio, setFechaInicio] = useState(empleado?.FechaInicio ?? "");
  const [banco, setBanco] = useState(empleado?.Banco ?? "");
  const [nroCuenta, setNroCuenta] = useState(empleado?.NroCuenta ?? "");
  const [fechaBaja, setFechaBaja] = useState(empleado?.FechaBaja ?? "");
  const [enviando, setEnviando] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  const unicos = (k: "Puesto" | "Banco") => [
    ...new Set(empleados.map((e) => e[k]).filter((v): v is string => !!v)),
  ];
  const otros = empleados.filter((e) => e.ID !== empleado?.ID);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const n = nombre.trim();
    if (!n) return;
    setMsg(null);

    const ced = validarCedula(cedula);
    if (!ced.ok) return setMsg({ tipo: "error", texto: ced.error });
    if (ced.valor && otros.some((o) => o.Cedula && claveCedula(o.Cedula) === claveCedula(ced.valor)))
      return setMsg({ tipo: "error", texto: "Ya hay un empleado con esa cédula." });
    if (otros.some((o) => o.Nombre.trim().toLowerCase() === n.toLowerCase()))
      return setMsg({ tipo: "error", texto: "Ya hay un empleado activo con ese nombre." });
    if (fechaNacimiento && fechaNacimiento > hoyISO())
      return setMsg({ tipo: "error", texto: "La fecha de nacimiento es posterior a hoy." });
    if (fechaBaja && fechaInicio && fechaBaja < fechaInicio)
      return setMsg({ tipo: "error", texto: "La fecha de baja es anterior a la de inicio." });

    if (ced.valor !== cedula) setCedula(ced.valor);
    setEnviando(true);
    try {
      await onGuardar({
        nombre: n,
        puesto: puesto.trim(),
        cedula: ced.valor,
        fechaNacimiento,
        fechaInicio,
        banco: banco.trim(),
        nroCuenta: nroCuenta.trim(),
        ...(editando ? { id: empleado.ID, fechaBaja } : {}),
      });
    } catch (err) {
      setMsg({ tipo: "error", texto: "No se pudo guardar: " + (err as Error).message });
      setEnviando(false);
    }
  }

  const bajaEfectiva = !!fechaBaja && fechaBaja <= hoyISO();

  return (
    <form className="card" onSubmit={enviar}>
      <h3>{editando ? "Editar datos" : "Nuevo empleado"}</h3>
      <div className="fila">
        <div>
          <label htmlFor="eNombre">Nombre y apellido</label>
          <input
            id="eNombre"
            required
            autoFocus
            placeholder="Ej.: Ana Pérez"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="ePuesto">Puesto</label>
          <input
            id="ePuesto"
            list="puestos"
            placeholder="Ej.: Cajera"
            value={puesto}
            onChange={(e) => setPuesto(e.target.value)}
          />
          <datalist id="puestos">
            {unicos("Puesto").map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
        </div>
      </div>
      <div className="fila">
        <div>
          <label htmlFor="eCedula">Cédula</label>
          <input
            id="eCedula"
            placeholder="Ej.: 1.234.567-2"
            value={cedula}
            onChange={(e) => setCedula(e.target.value)}
            onBlur={() => {
              const r = validarCedula(cedula);
              if (r.ok) setCedula(r.valor);
            }}
          />
        </div>
        <div>
          <label htmlFor="eNacimiento">Fecha de nacimiento</label>
          <input
            id="eNacimiento"
            type="date"
            max={hoyISO()}
            value={fechaNacimiento}
            onChange={(e) => setFechaNacimiento(e.target.value)}
          />
        </div>
      </div>
      <div className="fila">
        <div>
          <label htmlFor="eInicio">Fecha de inicio</label>
          <input
            id="eInicio"
            type="date"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
          />
        </div>
        {editando && (
          <div>
            <label htmlFor="eBaja">Fecha de baja</label>
            <input
              id="eBaja"
              type="date"
              min={fechaInicio || undefined}
              value={fechaBaja}
              onChange={(e) => setFechaBaja(e.target.value)}
            />
          </div>
        )}
      </div>
      <div className="fila">
        <div>
          <label htmlFor="eBanco">Banco</label>
          <input
            id="eBanco"
            list="bancos"
            placeholder="Ej.: BROU"
            value={banco}
            onChange={(e) => setBanco(e.target.value)}
          />
          <datalist id="bancos">
            {unicos("Banco").map((b) => (
              <option key={b} value={b} />
            ))}
          </datalist>
        </div>
        <div>
          <label htmlFor="eCuenta">Nº de cuenta</label>
          <input
            id="eCuenta"
            inputMode="numeric"
            value={nroCuenta}
            onChange={(e) => setNroCuenta(e.target.value)}
          />
        </div>
      </div>
      <div className="nota">
        {editando
          ? bajaEfectiva
            ? "Con esta fecha de baja el empleado deja de aparecer en la lista (su historial queda en el Sheet)."
            : "Deja la fecha de baja vacía mientras siga trabajando."
          : "El ID se asigna automáticamente."}
      </div>
      <div className="acciones">
        <button className="btn" disabled={enviando}>
          {editando ? "Guardar cambios" : "Guardar empleado"}
        </button>
        <button type="button" className="btn btn-sec" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
      <Mensaje msg={msg} />
    </form>
  );
}
