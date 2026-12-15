// Conteudo real do prompt original do template kitefold (Kitefold — We design. Really fast.).
export const studio = "Kitefold";

export const nav = {
  talk: "Vamos conversar",
};

export const hero = {
  line1: "A gente projeta",
  line2: "Muito rápido",
  sub: "Time com experiência profunda em design para Web3, SaaS, Fintech, DeFi e Cripto",
};

export const works = [
  { slug: "easylog", title: "easylog", summary: "Um hero onde musgo cresce num tronco flutuante por onde o cursor passa." },
  { slug: "dj-zak", title: "dj zak", summary: "Um site escuro de artista musical onde a foto do hero ondula e brilha laranja sob o cursor." },
  { slug: "lacrima-foresta", title: "lacrima foresta", summary: "Um site de óleo para pele onde uma gota de vidro escorre e vira uma esfera de flores flutuante." },
  { slug: "metal-piece", title: "metal piece", summary: "Um site de joalheria onde um anel dourado flutua sobre um título que se dobra como líquido sob o cursor." },
  { slug: "wild-gallery", title: "wild gallery", summary: "Um portfólio de fotógrafo de vida selvagem onde as fotos flutuam numa esfera 3D em que você mergulha." },
  { slug: "portale", title: "portale", summary: "Um site fintech onde rolar a tela voa através de um cartão de vidro brilhante no deserto." },
  { slug: "planets", title: "planets", summary: "Um site de viagens interplanetárias onde um portal se inclina e cresce até virar um voo em tela cheia." },
  { slug: "lucent", title: "lucent", summary: "Um site de lentes de contato que dá zoom num olho ao rolar, depois divide uma lente em suas quatro camadas." },
  { slug: "lucid", title: "lucid", summary: "Um dedo limpa o vidro embaçado e revela um campo de flores que vira de noite para dia." },
  { slug: "nightdesk", title: "nightdesk", summary: "Um portfólio de estúdio como uma mesa 3D à noite: escolha um DVD e um computador antigo reproduz o case." },
  { slug: "kaminari", title: "kaminari", summary: "Um filme de rolagem estilo anime onde um tiltrotor em cel-shading voa uma missão inteira, renderizado ao vivo em WebGL." },
  { slug: "alpha-project", title: "alpha project", summary: "Um site de estúdio de sistemas que voa por uma caverna de gelo congelada enquanto você rola, com paralaxe de profundidade sob o ponteiro." },
];

export const footer = {
  note: "Enquanto a maioria dos projetos segue um cronograma sob medida, conseguimos entregar um site totalmente funcional em até 24 horas quando a velocidade é o que mais importa.",
  visit: "Visite nossas redes:",
  socials: ["Dribbble", "Instagram", "LinkedIn"],
};

export const final = {
  crumb: "Sobre nós / Nossa abordagem",
  phrase: "Tempo é dinheiro.",
  lead: "A gente constrói sites de alta qualidade em apenas 24 horas — combinando velocidade, confiabilidade e design moderno. A confiança de centenas de clientes satisfeitos.",
  scroll: "Role para baixo",
};

const STORAGE_BASE = "https://emokgiirltpbucyrzjxy.supabase.co/storage/v1/object/public/vitrine/sites/kitefold";

export const assetUrl = (slug: string) => `${STORAGE_BASE}/work-${slug}-1440.webp`;
