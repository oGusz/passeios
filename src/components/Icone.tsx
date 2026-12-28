import type { Estacao } from '../domain/estacao'

const PATHS = {
  canhoto: <><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z" /></>,
  marcador: <path d="M6 3h12v18l-6-4-6 4z" />,
  ajustes: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></>,
  lista: <path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01" />,
  calendario: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  agenda: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5" /></>,
  mais: <path d="M12 5v14M5 12h14" />,
  fechar: <path d="M6 6l12 12M18 6L6 18" />,
  voltar: <path d="M15 6l-6 6 6 6" />,
  seguir: <path d="M9 6l6 6-6 6" />,
  aviso: <><path d="M12 3l9.5 17h-19z" /><path d="M12 10v4M12 17h.01" /></>,
  ok: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  local: <><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  video: <><rect x="3" y="3" width="18" height="18" rx="5" /><path d="M10 8.5v7l6-3.5z" /></>,
  site: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  externo: <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
  verao: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  outono: <><path d="M5 20c0-9 6-15 15-15 0 9-6 15-15 15z" /><path d="M5 20l8-8" /></>,
  inverno: <path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5" />,
  primavera: <><circle cx="12" cy="12" r="2.5" /><path d="M12 9.5C9 9.5 9 3 12 3s3 6.5 0 6.5zM12 14.5c3 0 3 6.5 0 6.5s-3-6.5 0-6.5zM9.5 12c0 3-6.5 3-6.5 0s6.5-3 6.5 0zM14.5 12c0-3 6.5-3 6.5 0s-6.5 3-6.5 0z" /></>,
} satisfies Record<string, React.ReactNode>

export type NomeIcone = keyof typeof PATHS | Estacao

export default function Icone({ nome, tamanho = 20, espessura = 2 }: { nome: NomeIcone; tamanho?: number; espessura?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={espessura} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}>
      {PATHS[nome]}
    </svg>
  )
}
