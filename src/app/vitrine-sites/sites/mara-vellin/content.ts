// Conteudo real do prompt original do template mara-vellin (fotografa preto-e-branco).
export const site = {
  name: "Mara Vellin",
  role: "Fotografia em preto e branco",
  email: "studio@maravellin.com",
  about: "Retratos, lugares e naturezas-mortas silenciosas, feitos em locação e num pequeno estúdio com luz do norte.",
  social: [
    { label: "Instagram", href: "#" },
    { label: "Behance", href: "#" },
  ],
};

export type Photo = { n: string; title: string; series: string; year: string; place: string; text: string };

const CAPTIONS: Omit<Photo, "n">[] = [
  { title: "Folhas de lírio", series: "Natureza-morta", year: "2024", place: "Batumi", text: "Fotografada de cima ao meio-dia, quando as sombras ficam bem sob cada folha. A planta fez a composição." },
  { title: "Maré baixa", series: "Lugares", year: "2023", place: "Costa do Mar Negro", text: "Outubro, bem depois dos últimos banhistas. Uma onda, presa por um sexagésimo de segundo." },
  { title: "Escadaria, 18h", series: "Lugares", year: "2025", place: "Tbilisi", text: "Uma única fatia de luz atravessando a janela da escada. Dez minutos depois, tinha sumido." },
  { title: "Figueira", series: "Natureza-morta", year: "2024", place: "Estúdio", text: "A planta que vive perto da janela do estúdio, contraluz contra uma parede branca nua." },
  { title: "Chapéu", series: "Retratos", year: "2025", place: "Estúdio", text: "Um retrato onde o rosto fica escondido e a mão conta toda a história." },
  { title: "Anna", series: "Retratos", year: "2026", place: "Estúdio", text: "Janela norte, parede branca, sem retoque. Ela olhou direto pra lente." },
  { title: "Avenida", series: "Lugares", year: "2023", place: "Tbilisi", text: "Plátanos fechando sobre a rua como um túnel, um prédio esperando no fim." },
  { title: "Cachos", series: "Retratos", year: "2024", place: "Estúdio", text: "Tirada entre dois cenários, quando ninguém mais estava posando." },
  { title: "Chapéu-coco e rosa", series: "Retratos", year: "2025", place: "Estúdio", text: "Um chapéu emprestado, uma rosa da feira e uma luz suave só da esquerda." },
  { title: "Gola levantada", series: "Retratos", year: "2024", place: "Pátio", text: "Fim de tarde entre prédios de apartamento. O vento escolheu a pose." },
  { title: "Risada", series: "Retratos", year: "2025", place: "Estúdio", text: "Luz baixa e uma piada contada bem antes do disparo." },
  { title: "Figura em branco", series: "Retratos", year: "2026", place: "Estúdio", text: "Uma silhueta contra um fundo estourado, o corpo reduzido a uma forma." },
  { title: "Espelho no chão", series: "Natureza-morta", year: "2025", place: "Estúdio", text: "Um espelho redondo deitado no chão e uma mão alcançando o reflexo." },
  { title: "Jornal de domingo", series: "Retratos", year: "2024", place: "Casa", text: "De cabeça pra baixo no sofá, jornais por toda parte. O ensaio mais preguiçoso do ano." },
  { title: "Brilho", series: "Retratos", year: "2026", place: "Estúdio", text: "Uma luz dura só, a pele como o único ponto de brilho no quadro." },
  { title: "Nono andar", series: "Retratos", year: "2025", place: "Pátio", text: "Fotografada de baixo pra cima, o prédio preenchendo o céu atrás dela." },
  { title: "Bailarina e busto", series: "Retratos", year: "2024", place: "Salão de museu", text: "Uma exposição longa num salão vazio. Ela se moveu, o busto de gesso ficou parado." },
  { title: "Espelho partido", series: "Retratos", year: "2025", place: "Estúdio", text: "Duas placas de vidro, um rosto, duas expressões." },
  { title: "Junto à janela", series: "Retratos", year: "2026", place: "Centro antigo", text: "Luz de janela numa casa de madeira antiga, o vão fazendo o trabalho de um softbox." },
  { title: "Dobrada", series: "Retratos", year: "2025", place: "Estúdio", text: "Um estudo em tensão: um corpo, um fundo branco e nenhum lugar pra se esconder." },
  { title: "Gato da tarde", series: "Lugares", year: "2023", place: "Tbilisi", text: "A rua estava vazia, menos por ele. Não se mexeu durante o rolo inteiro." },
  { title: "Andaime", series: "Lugares", year: "2024", place: "Tbilisi", text: "Um prédio envolto em aço pra reforma, lido como uma grade de linhas." },
  { title: "Suéter cinza", series: "Retratos", year: "2026", place: "Estúdio", text: "De costas pra luz de propósito, só as bordas iluminadas." },
  { title: "Rosas, junho", series: "Natureza-morta", year: "2024", place: "Jardim botânico", text: "Um arbusto em flor plena, fotografado em preto e branco pra ver só as formas." },
  { title: "Linha do telhado", series: "Lugares", year: "2025", place: "Tbilisi", text: "Um canto de concreto contra um céu branco. Arquitetura como uma única diagonal." },
  { title: "Estátua do pátio", series: "Lugares", year: "2023", place: "Centro antigo", text: "Uma estátua quebrada encostada numa porta, guardando um pátio que ninguém usa." },
  { title: "Arabesque", series: "Retratos", year: "2026", place: "Ensaio", text: "Uma bailarina se alongando numa porta entre ensaios, uma perna contra o batente." },
  { title: "Lilás", series: "Retratos", year: "2025", place: "Jardim", text: "Fotografada entre galhos em maio, a flor encostando bem na lente." },
];

const ASSETS = "https://emokgiirltpbucyrzjxy.supabase.co/storage/v1/object/public/vitrine/sites/mara-vellin";

export const photos: Photo[] = CAPTIONS.map((c, i) => ({ n: String(i + 1).padStart(2, "0"), ...c }));
export const thumb = (n: string) => `${ASSETS}/thumb/${n}.webp`;
