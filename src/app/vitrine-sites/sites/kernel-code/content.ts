// Conteudo real do prompt original do template kernel-code (KernelCode).
export const nav = {
  logoKernel: "Kernel",
  logoCode: "Code",
  links: ["/Sobre", "/Programas", "/Fluxos com IA", "/Projetos", "/Planos"],
  cta: "Começar a aprender",
};

export const hero = {
  headline: ["Aprenda a programar", "com a KernelCode"],
  paragraph:
    "Domine programação, fluxos de trabalho com IA e visão de produto em um currículo moderno. Aprenda a construir mais rápido, automatizar tarefas repetitivas e focar em resolver problemas de verdade.",
  cta: "Explorar o currículo",
};

export const screen1 = {
  headline: "A IA não está substituindo desenvolvedores.",
  paragraph:
    "Bons desenvolvedores resolvem problemas, tomam decisões e desenham sistemas. A IA acelera o processo, mas criatividade, pensamento crítico e visão de produto continuam sendo da pessoa por trás do teclado.",
};

export const screen2 = {
  headline: "Está substituindo a repetição.",
  paragraph:
    "Deixe a IA cuidar de pesquisa, código repetitivo, debugging e documentação enquanto você foca em arquitetura, experiência do usuário e construir produtos que geram valor real.",
};

export const screen3 = {
  headlinePrefix: "A gente aprende uma abordagem ",
  headlineAccent: "moderna",
  headlineSuffix: ".",
  cards: [
    {
      number: "01",
      title: "Ideia",
      text: "Todo grande produto começa com uma ideia. Defina o problema, entenda o usuário e desenhe o valor antes de escrever uma linha de código.",
    },
    {
      number: "02",
      title: "Planejamento com IA",
      text: "Use IA para pesquisar, gerar arquitetura, quebrar tarefas complexas, comparar abordagens e criar um roteiro de desenvolvimento claro antes de começar a implementação.",
    },
    {
      number: "03",
      title: "Protótipo",
      text: "Crie um protótipo funcional em horas em vez de semanas. Teste hipóteses, itere rápido e foque em aprender antes de investir em código de produção.",
    },
    {
      number: "04",
      title: "Revisão",
      text: "Revise a arquitetura, otimize performance, melhore a legibilidade, elimine bugs e deixe a IA ajudar com debugging, documentação e qualidade de código.",
    },
    {
      number: "05",
      title: "Lançamento",
      text: "Coloque seu produto no ar, colete feedback, monitore o uso real e continue melhorando com iterações rápidas assistidas por IA.",
    },
  ],
};

const STORAGE_BASE = "https://emokgiirltpbucyrzjxy.supabase.co/storage/v1/object/public/vitrine/sites/kernel-code";

export const assets = {
  dunes: `${STORAGE_BASE}/dunes.webp`,
  kMark: `${STORAGE_BASE}/k-mark.svg`,
  hands: `${STORAGE_BASE}/hands-ascii.webp`,
};
