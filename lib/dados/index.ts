/**
 * Camada de dados. As páginas só falam com estas funções.
 * Na fase de layout devolvem dados de exemplo; depois passam a ler da base de dados,
 * sempre filtradas pelo utilizador da sessão.
 */
import * as exemplo from "./exemplo";

export async function obterUtilizador() {
  return exemplo.utilizador;
}

export async function obterMoedas() {
  return exemplo.moedas;
}

export async function obterAlbuns() {
  return exemplo.albuns;
}
