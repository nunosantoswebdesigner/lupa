/** Recorte da moeda numa foto. Serve no servidor (foto guardada) e no browser (pré-visualização). */

/** Caixa à volta da moeda: [cima, esquerda, baixo, direita], de 0 a 1000. */
export type Caixa = [number, number, number, number];

export function caixaValida(v: unknown): v is Caixa {
  if (!Array.isArray(v) || v.length !== 4 || !v.every((n) => Number.isFinite(n) && n >= 0 && n <= 1000)) return false;
  const [cima, esquerda, baixo, direita] = v as number[];
  // Uma caixa minúscula é quase sempre engano.
  return baixo - cima >= 80 && direita - esquerda >= 80;
}

/** O quadrado a recortar, em píxeis, com uma pequena margem e sempre dentro da foto. */
export function quadradoDa([cima, esquerda, baixo, direita]: Caixa, largura: number, altura: number) {
  const moeda = Math.max(((direita - esquerda) / 1000) * largura, ((baixo - cima) / 1000) * altura);
  const lado = Math.floor(Math.min(moeda * 1.06, largura, altura));
  const dentro = (centro: number, maximo: number) => Math.round(Math.max(0, Math.min(maximo - lado, centro - lado / 2)));
  return {
    left: dentro(((esquerda + direita) / 2000) * largura, largura),
    top: dentro(((cima + baixo) / 2000) * altura, altura),
    width: lado,
    height: lado,
  };
}
