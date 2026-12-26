type Props = {
  /** Abaixo de 24 px usa a versão simples, sem o rebordo da moeda. */
  tamanho?: number;
  className?: string;
};

/** Símbolo da Lupa. A cor vem de currentColor. */
export function Simbolo({ tamanho = 32, className }: Props) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path d="M43 43L57 57" stroke="currentColor" strokeWidth={9} strokeLinecap="round" />
      <circle cx="27" cy="27" r="20.5" stroke="currentColor" strokeWidth={7} />
      {tamanho >= 24 && (
        <circle cx="27" cy="27" r="11.5" stroke="currentColor" strokeWidth={3.4} strokeDasharray="3.6 3.62" />
      )}
    </svg>
  );
}
