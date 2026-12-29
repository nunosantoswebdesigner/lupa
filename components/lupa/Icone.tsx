import type { ReactNode, SVGProps } from "react";

const desenhos = {
  home: <><path d="M4 11L12 4L20 11V20H14.5V14H9.5V20H4Z"/></>,
  nova: <><circle cx="12" cy="12" r="9"/><path d="M12 8V16M8 12H16"/></>,
  colecao: <><circle cx="7" cy="7" r="3.5"/><circle cx="17" cy="7" r="3.5"/><circle cx="7" cy="17" r="3.5"/><circle cx="17" cy="17" r="3.5"/></>,
  opcoes: <><path d="M4 7H11M17 7H20M4 17H7M13 17H20"/><circle cx="14" cy="7" r="3"/><circle cx="10" cy="17" r="3"/></>,
  procurar: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L20 20"/></>,
  filtrar: <><path d="M4 6H20M7 12H17M10 18H14"/></>,
  voltar: <><path d="M15 5L8 12L15 19"/></>,
  seguinte: <><path d="M9 5L16 12L9 19"/></>,
  adicionar: <><path d="M12 5V19M5 12H19"/></>,
  fechar: <><path d="M6 6L18 18M18 6L6 18"/></>,
  confirmar: <><path d="M5 13L10 18L19 7"/></>,
  editar: <><path d="M5 19L6 15L16 5L19 8L9 18Z"/></>,
  apagar: <><path d="M5 7H19M9 7V4H15V7M7 7L8 20H16L17 7"/></>,
  foto: <><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18L10 13L13 16L16 13L20 17"/></>,
  flash: <><path d="M13 3L6 13H12L11 21L18 11H12Z"/></>,
  album: <><rect x="5" y="3" width="15" height="18" rx="2"/><path d="M9 3V21"/></>,
  exportar: <><path d="M12 15V4M8 8L12 4L16 8M5 14V20H19V14"/></>,
  sair: <><path d="M14 4H5V20H14M10 12H20M17 9L20 12L17 15"/></>,
  lista: <><path d="M4 6H20M4 12H20M4 18H20"/></>,
} satisfies Record<string, ReactNode>;

export type NomeIcone = keyof typeof desenhos;

type Props = Omit<SVGProps<SVGSVGElement>, "children"> & {
  nome: NomeIcone;
  tamanho?: number;
  /** Só quando o ícone aparece sem texto ao lado. */
  titulo?: string;
};

export function Icone({ nome, tamanho = 24, titulo, ...resto }: Props) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      {...resto}
    >
      {desenhos[nome]}
    </svg>
  );
}
