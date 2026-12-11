// Todo o texto e os dados de cena. Cores e tipografia moram em styles/tokens.css.
// Traduzido pra portugues (o original do UberDesigner era em ingles, mas essa
// e' uma ferramenta de verdade do portal, nao uma demonstracao) — os numeros
// de layout abaixo nao mudam, a largura do texto e' medida em tempo real.

export const CONTENT = {
  /** Texto na pilula; vira o placeholder quando o campo abre. */
  label: "Pergunte algo",
  /** Chip de status mostrado apos enviar. */
  chip: "Pensando...",
  /** Nomes acessiveis dos controles. */
  field: "Pergunta",
  attach: "Anexar arquivo",
  voice: "Ditar",
  send: "Enviar",
  remove: "Remover",
  /** Avisos curtos mostrados no chip de status. */
  micBlocked: "Microfone bloqueado",
  micMissing: "Nenhum microfone encontrado",
  noDictation: "Ditado não disponível aqui",
  /** Mostrado quando o WebGL não está disponível. */
  noWebgl: "Esse navegador não suporta o efeito 3D",
  /** Usado so pelo motor de demonstracao (lib/demo.ts), que o motor interno (lib/engine.ts)
   * sempre referencia mas que nunca roda de verdade aqui (usamos so stage: false, o
   * componente de producao, sem a cena de demonstracao gravada). */
  demoPrompt: "Quanto faturamos no mês passado?",
} as const;

/** Geometria do componente, nos pixels dele mesmo. O centro fica em (mid, mid). */
export const LAYOUT = {
  mid: 540,
  /** Metade da altura da pilula e do campo. */
  halfHeight: 62,
  /** Campo aberto. A pilula fechada e' centralizada e dimensionada pelo texto. */
  field: { left: 48, width: 640 },
  /** Anexar, voz, enviar. */
  buttons: { x: [754, 868, 982], r: 50 },
  orbR: 30,
  /** Onde o texto comeca, medido da borda esquerda do vidro, e a folga mantida na direita. */
  textDx: 110,
  textPadRight: 34,
  /** Centro vertical dos chips acima do campo. */
  chipY: 431,
  /** Regiao que carrega texto e icones (mantida pequena: sobe pra GPU a cada quadro). */
  mask: { x: 0, y: 396, w: 1080, h: 212 },
} as const;

export const LIMITS = {
  /** Arquivos anexados de uma vez. */
  maxFiles: 8,
  /** Chips de arquivo na fileira; o resto vira "+N". */
  shownFiles: 3,
  /** Caracteres na pergunta. */
  maxLength: 400,
} as const;

/** Uma view e' a caixa onde o componente e' desenhado, mais a camera pros seus dois estados. */
export interface View {
  width: number;
  height: number;
  /** Zoom da camera com a pilula fechada e com o campo aberto. */
  zoomClosed: number;
  zoomOpen: number;
  /** Num container estreito os lados podem ser cortados ate sobrar essa largura. */
  minWidth?: number;
  /** Fundo liso ao redor do vidro em vez da superficie de estudio: funde com uma pagina da mesma cor. */
  flat?: boolean;
}

/** O componente sozinho: sem movimento de camera, so espaco pros chips e a sombra. */
export const VIEW: View = { width: 1100, height: 340, zoomClosed: 1, zoomOpen: 1, flat: true };

/** Pixels de view mantidos livres entre o vidro e a borda do quadro visivel: espaco pro halo e o overshoot das molas. */
export const EDGE = 56;

/** So usado pelo motor de demonstracao (nunca ativo aqui, ver nota em "demoPrompt" acima). */
export const DEMO = {
  length: 14,
  idle: 10,
} as const;

/** O quanto o vidro segue o ponteiro, 0..1. */
export const FOLLOW = 0.85;
