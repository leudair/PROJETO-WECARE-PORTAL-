// Conteudo real do prompt original do template darkroom-portfolio (Ines Varga, designer de interface).
export const site = {
  name: "Ines Varga",
  role: "Interface Designer",
  hello: "Olá, eu sou a Ines Varga",
  lead: "Cada projeto aqui foi revelado à mão.",
  nav: { work: "Trabalho", about: "Sobre", process: "Processo", journal: "Diário" },
  cta: "Fale comigo",
};

export type Project = {
  id: string;
  title: string;
  tags: string;
  description: [string, string, string];
};

export const projects: Project[] = [
  {
    id: "nightshelf",
    title: "Nightshelf",
    tags: "Site · 3D",
    description: ["Uma biblioteca de clássicos infantis", "acima das nuvens ao entardecer: gire", "a roda e puxe um livro pra fora."],
  },
  {
    id: "cluster",
    title: "Drive Cluster",
    tags: "Automotivo · Painel",
    description: ["O painel de um carro elétrico desenhado", "num anel de 22 mil partículas,", "do despertar ao modo Sport."],
  },
  {
    id: "type",
    title: "Type Animator",
    tags: "Ferramenta · Motion",
    description: ["Escolha uma animação de texto, arraste", "o espaçamento, troque a curva e", "copie o CSS pronto pra qualquer site."],
  },
  {
    id: "lens",
    title: "Lens Edit",
    tags: "IA · Edição de foto",
    description: ["Arraste uma lente sobre a foto, envie", "um comando e veja ela se re-iluminar", "pra hora dourada dentro do vidro."],
  },
  {
    id: "office",
    title: "Office Builder",
    tags: "SaaS · Construtor 3D",
    description: ["Desenhe o piso, levante as paredes", "e arraste móveis pra dentro de um", "escritório 3D de verdade, e gire ao redor."],
  },
  {
    id: "scene",
    title: "Scene Editor",
    tags: "Ferramenta · 3D",
    description: ["Um editor de vidro escuro pra web:", "construa um objeto, extrude ele,", "chanfre e deixe ele cromado."],
  },
  {
    id: "planets",
    title: "Planets",
    tags: "Viagem · Site",
    description: ["Um site de viagens pra outros mundos:", "um portal que se inclina e cresce", "até virar um voo em tela cheia."],
  },
  {
    id: "desk",
    title: "Desk Shelf",
    tags: "Desktop · Widgets",
    description: ["Uma prateleira de vidro sobre seu papel", "de parede, com manchetes, a próxima", "reunião, o tempo e um timer de foco."],
  },
];
