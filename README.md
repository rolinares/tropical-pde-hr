# Gestión del equipo (Next.js)

App para registrar **sanciones** (observaciones y suspensiones) y **licencias** de los empleados.

- **Datos:** Google Sheet con tres hojas (`Empleados`, `Sanciones`, `Licencias`)
- **API:** Google Apps Script (`Code.gs`). Requiere la versión con la hoja `Empleados` ampliada
  (Cedula, FechaNacimiento, FechaInicio, FechaBaja, Banco, NroCuenta): ejecuta `configurar` y publica una nueva versión
- **Front:** Next.js (App Router, TypeScript)

## Puesta en marcha

```bash
cp .env.example .env.local   # y pega tu URL de Apps Script (termina en /exec)
npm install
npm run dev                  # http://localhost:3000
```

La configuración del Sheet y de la API de Apps Script es la misma que la de la versión original
(ver sección «Preparar el Google Sheet» y «Publicar la API» del README anterior).

## Estructura

| Archivo | Qué hace |
|---|---|
| `app/page.tsx` | Página única; renderiza `<App />` |
| `app/globals.css` | Estilos: blanco y negro, Bebas Neue (como el logo) + Inter |
| `components/App.tsx` | Estado global: PIN, datos, empleado seleccionado, vista |
| `components/Login.tsx` | Pantalla de PIN |
| `components/ListaEmpleados.tsx` | Buscador + lista con badges (Suspendido / De licencia / nº de sanciones) |
| `components/FormEmpleado.tsx` | Alta y edición de empleado (cédula, fechas, banco, cuenta, fecha de baja) |
| `components/Detalle.tsx` | Ficha: datos personales (edad y antigüedad), resumen, avisos, pestañas e historiales |
| `components/FormSancion.tsx` / `FormLicencia.tsx` | Formularios de carga |
| `lib/api.ts` | Tipos, `apiGet` / `apiPost`, nombres de tipos |
| `lib/fechas.ts` | Utilidades de fechas `aaaa-mm-dd` (también edad y antigüedad) |
| `lib/cedula.ts` | Validación del dígito verificador de la cédula uruguaya y formato `1.234.567-2` |
| `assets/` | Logos de Tropical Smoothies (PNG con fondo transparente, negro y blanco) |
| `app/icon.png`, `app/apple-icon.png` | Ícono de la pestaña y de la pantalla de inicio (el vaso del logo) |

**Para cambiar los tipos de licencia:** edita `TIPOS_LICENCIA` en `Code.gs`, `TIPOS_LICENCIA` y
`NOMBRES` en `lib/api.ts`, y la lista desplegable de la columna Tipo en la hoja.

## Despliegue (versión estática)

`npm run build` genera la carpeta **`out/`** con HTML/CSS/JS: no necesita servidor de Node,
se puede subir a cualquier hosting estático. La URL de Apps Script se incrusta al compilar,
así que `NEXT_PUBLIC_SCRIPT_URL` tiene que estar definida **antes** de `npm run build`.

Para probarla localmente: `npm run build && npx serve out`.

### GitHub Pages (automático)

El workflow `.github/workflows/pages.yml` compila y publica en cada push a `main`.

1. Sube el proyecto a un repositorio de GitHub (por ejemplo `equipo`).
2. **Settings → Pages → Source: GitHub Actions**.
3. **Settings → Secrets and variables → Actions → Variables → New repository variable**:
   `NEXT_PUBLIC_SCRIPT_URL` = tu URL de Apps Script.
4. Haz push a `main` (o ejecuta el workflow a mano desde la pestaña **Actions**).
5. Queda en `https://TU-USUARIO.github.io/equipo/`.

El workflow pone solo el `BASE_PATH` (`/equipo`). Si compilas a mano para otra subcarpeta:
`BASE_PATH=/equipo npm run build`.

### Otros hostings

Netlify, Vercel, Cloudflare Pages, etc.: comando `npm run build`, carpeta de salida `out`,
y la variable `NEXT_PUBLIC_SCRIPT_URL`.

## Empleados

- **+ Nuevo empleado**: nombre, puesto, cédula, fecha de nacimiento, fecha de inicio, banco y nº de cuenta.
  El ID lo asigna la API y al guardar se abre la ficha.
- **Editar datos** (en la ficha): los mismos campos más la **fecha de baja**. Con una fecha de hoy o anterior
  el empleado deja de aparecer en la lista; su historial queda en el Sheet.
- La app valida la cédula y avisa si se repite la cédula o el nombre de un empleado activo
  (la API hace el mismo control y su mensaje de error se muestra tal cual).

## Seguridad

El PIN no está en el código: solo en el script de Google. La URL de Apps Script sí queda visible
en el JavaScript del navegador (igual que en la versión HTML), así que la única protección es el PIN.
La API devuelve datos personales (cédula, nacimiento, cuenta bancaria) protegidos solo por ese PIN: usa uno largo.
