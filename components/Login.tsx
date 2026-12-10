import Image from "next/image";
import { useState } from "react";
import logoVertical from "@/assets/logo-vertical.png";

interface Props {
  onEntrar: (pin: string) => void;
  entrando: boolean;
  error: string;
}

export default function Login({ onEntrar, entrando, error }: Props) {
  const [pin, setPin] = useState("");

  return (
    <div className="login">
      <Image src={logoVertical} alt="Tropical Smoothies" className="login-logo" priority />
      <form
        className="card"
        onSubmit={(e) => {
          e.preventDefault();
          onEntrar(pin.trim());
        }}
      >
        <h2>Ingresar</h2>
        <div className="nota">Gestión del equipo</div>
        <label htmlFor="pin">PIN</label>
        <input
          id="pin"
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          autoFocus
        />
        <button className="btn" disabled={entrando}>
          {entrando ? "Entrando…" : "Entrar"}
        </button>
        <div className="error">{error}</div>
      </form>
    </div>
  );
}
