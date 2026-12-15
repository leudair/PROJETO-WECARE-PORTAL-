// Conteudo real do prompt original do template chest-pro (Chest.Pro).
export const hero = {
  label: "/ academia de xadrez",
  headline: ["The move", "you didn't", "see coming"],
  note: ["POSIÇÃO / 01", "Nf6 → e4"],
  lead: "Coaching particular para quem já cansou de jogar no improviso. Estrutura, um repertório e técnica de final de jogo, construídos do jeito que você já pensa.",
  cta: "Agendar uma aula",
  facts: ["desde 1994", "19 treinadores titulados", "2.400+ alunos"],
};

export const manifesto = {
  label: "/ academia de xadrez",
  lines: [
    "Ninguém chega aqui já",
    "brilhante. Chegam curiosos —",
    "e saem capazes de ter",
    "o tabuleiro inteiro na cabeça.",
  ],
  stats: [
    { value: "32", label: "Anos preparando jogadores competitivos" },
    { value: "19+", label: "Treinadores titulados, de FIDE Master a Grande Mestre" },
    { value: "2.400+", label: "Alunos levados da primeira abertura ao torneio valendo rating" },
    { value: "87%", label: "Alunos que ganham 200+ pontos de rating no primeiro ano" },
  ],
};

export const coaches = {
  label: "/ academia de xadrez",
  heading: [
    "Você quer parar de chutar jogadas —",
    "temos um time de treinadores titulados",
    "que já passaram por isso",
  ],
  list: [
    {
      name: "Viktor Halberg",
      title: "Grande Mestre · chefe de método",
      bullets: ["FIDE de pico 2612, bicampeão nacional", "24 anos formando juniores em jogadores titulados"],
      photo: "coach1" as const,
    },
    {
      name: "Elena Marsh",
      title: "Mestra Internacional · aberturas",
      bullets: ["Montou repertórios para 40+ jogadores com rating", "Ex-segunda no circuito europeu"],
      photo: "coach2" as const,
    },
    {
      name: "Adam Reyes",
      title: "FIDE Master · cálculo",
      bullets: ["Autor da escada de 900 problemas da academia", "Treina a seleção nacional sub-18"],
      photo: "coach3" as const,
    },
    {
      name: "Nora Vance",
      title: "Woman Grandmaster · finais",
      bullets: ["18 anos de prática em torneios clássicos", "Lidera o programa adulto da academia"],
      photo: "coach4" as const,
    },
  ],
};

const STORAGE_BASE = "https://emokgiirltpbucyrzjxy.supabase.co/storage/v1/object/public/vitrine/sites/chest-pro";

export const assets = {
  logo: `${STORAGE_BASE}/logo.svg`,
  knight: `${STORAGE_BASE}/knight-hd.webp`,
  coach1: `${STORAGE_BASE}/coach-1.webp`,
  coach2: `${STORAGE_BASE}/coach-2.webp`,
  coach3: `${STORAGE_BASE}/coach-3.webp`,
  coach4: `${STORAGE_BASE}/coach-4.webp`,
};
