export type Msg = { tipo: "ok" | "error"; texto: string } | null;

export function Mensaje({ msg }: { msg: Msg }) {
  return <div className={msg ? `msg ${msg.tipo}` : "msg"}>{msg?.texto}</div>;
}
