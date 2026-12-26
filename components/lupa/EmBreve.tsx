/** Ecrã ainda por construir. Sai quando o ecrã real entrar. */
export function EmBreve({ titulo }: { titulo: string }) {
  return (
    <div className="px-5 py-5 desk:px-9 desk:py-7">
      <h1 className="titulo text-[32px] desk:text-[38px]">{titulo}</h1>
      <p className="mt-2 text-texto-2">Este ecrã ainda está por construir.</p>
    </div>
  );
}
