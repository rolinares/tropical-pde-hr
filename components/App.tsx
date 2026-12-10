"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import logoBlanco from "@/assets/logo-horizontal-blanco.png";
import logoNegro from "@/assets/logo-horizontal.png";
import {
  apiGet,
  apiPost,
  type DatosEmpleado,
  type Empleado,
  type Licencia,
  type Sancion,
} from "@/lib/api";
import { fechaCorta } from "@/lib/fechas";
import { guardado } from "@/lib/storage";
import Login from "./Login";
import ListaEmpleados from "./ListaEmpleados";
import FormEmpleado from "./FormEmpleado";
import Detalle from "./Detalle";

type Vista = "ninguna" | "alta" | "editar" | "detalle";

export default function App() {
  // null = todavía no se miró si hay un PIN guardado (evita parpadeo del login)
  const [pin, setPin] = useState<string | null>(null);
  const [conectado, setConectado] = useState(false);
  const [entrando, setEntrando] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [sanciones, setSanciones] = useState<Sancion[]>([]);
  const [licencias, setLicencias] = useState<Licencia[]>([]);

  const [vista, setVista] = useState<Vista>("ninguna");
  const [seleccionId, setSeleccionId] = useState<string | null>(null);
  const [registradoPor, setRegistradoPor] = useState("");
  const [aviso, setAviso] = useState("");

  const empleadoSel = empleados.find((e) => e.ID === seleccionId) ?? null;

  const entrar = useCallback(async (p: string) => {
    setPin(p);
    setLoginError("");
    setEntrando(true);
    try {
      const [emp, san, lic] = await Promise.all([
        apiGet(p, "empleados"),
        apiGet(p, "sanciones"),
        apiGet(p, "licencias"),
      ]);
      setEmpleados(emp);
      setSanciones(san);
      setLicencias(lic);
      guardado.set("pin", p);
      setRegistradoPor(guardado.get("registradoPor"));
      setConectado(true);
    } catch (e) {
      guardado.del("pin");
      const m = e instanceof Error ? e.message : String(e);
      setLoginError(m === "PIN incorrecto" ? "PIN incorrecto." : "No se pudo conectar: " + m);
    } finally {
      setEntrando(false);
    }
  }, []);

  // Inicio: si hay PIN recordado, entra directo. localStorage solo existe en el
  // navegador, así que se lee después del primer render.
  useEffect(() => {
    const guardadoPin = guardado.get("pin");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (guardadoPin) void entrar(guardadoPin);
    else setPin("");
  }, [entrar]);

  function salir() {
    guardado.del("pin");
    location.reload();
  }

  // Guarda una sanción o licencia y recarga los datos
  async function guardarRegistro(datos: Record<string, unknown>, quien: string) {
    if (!empleadoSel || !pin) return;
    guardado.set("registradoPor", quien);
    setRegistradoPor(quien);
    await apiPost(pin, { ...datos, empleadoId: empleadoSel.ID, registradoPor: quien });
    const [san, lic] = await Promise.all([apiGet(pin, "sanciones"), apiGet(pin, "licencias")]);
    setSanciones(san);
    setLicencias(lic);
  }

  // Alta (sin id) o edición (con id y fechaBaja) de un empleado
  async function guardarEmpleado(datos: DatosEmpleado) {
    if (!pin) return;
    const r = await apiPost<{ ok: true; id: string | number }>(pin, {
      accion: "empleado",
      ...datos,
    });
    const emp = await apiGet(pin, "empleados");
    setEmpleados(emp);
    const id = String(r.id ?? datos.id);
    const elegido = emp.find((x) => x.ID === id);
    setSeleccionId(elegido ? elegido.ID : null);
    setVista(elegido ? "detalle" : "ninguna");
    // Con fecha de baja de hoy o anterior, la API ya no lo devuelve
    setAviso(
      !elegido && datos.fechaBaja
        ? `${datos.nombre} quedó dado de baja el ${fechaCorta(datos.fechaBaja)}. Su historial sigue en el Sheet.`
        : "",
    );
  }

  function irA(v: Vista, id: string | null = seleccionId) {
    setAviso("");
    setSeleccionId(id);
    setVista(v);
  }

  const mostrarLogin = pin !== null && !conectado && !(entrando && pin);

  return (
    <>
      {conectado && (
        <header className="topbar">
          <div className="topbar-in">
            <div className="marca">
              <Image src={logoBlanco} alt="Tropical Smoothies" priority />
              <span>Gestión del equipo</span>
            </div>
            <button className="btn-salir" onClick={salir}>
              Salir
            </button>
          </div>
        </header>
      )}

      <main>
        {mostrarLogin && <Login onEntrar={entrar} entrando={entrando} error={loginError} />}

        {conectado && (
          <section className="layout">
            <ListaEmpleados
              empleados={empleados}
              sanciones={sanciones}
              licencias={licencias}
              seleccionId={vista === "detalle" || vista === "editar" ? seleccionId : null}
              onElegir={(id) => irA("detalle", id)}
              onNuevo={() => irA("alta", null)}
            />

            <div>
              {vista === "ninguna" && (
                <div className="card bienvenida">
                  <Image src={logoNegro} alt="" />
                  {aviso && <div className="ok">{aviso}</div>}
                  <div>Elige un empleado para ver su ficha.</div>
                </div>
              )}

              {vista === "alta" && (
                <FormEmpleado
                  empleados={empleados}
                  onGuardar={guardarEmpleado}
                  onCancelar={() => irA("ninguna", null)}
                />
              )}

              {vista === "editar" && empleadoSel && (
                <FormEmpleado
                  key={empleadoSel.ID}
                  empleados={empleados}
                  empleado={empleadoSel}
                  onGuardar={guardarEmpleado}
                  onCancelar={() => irA("detalle")}
                />
              )}

              {vista === "detalle" && empleadoSel && (
                <Detalle
                  key={empleadoSel.ID}
                  empleado={empleadoSel}
                  sanciones={sanciones.filter((s) => s.EmpleadoID === empleadoSel.ID)}
                  licencias={licencias.filter((l) => l.EmpleadoID === empleadoSel.ID)}
                  registradoPor={registradoPor}
                  onRegistradoPor={setRegistradoPor}
                  onGuardar={guardarRegistro}
                  onEditar={() => irA("editar")}
                />
              )}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
