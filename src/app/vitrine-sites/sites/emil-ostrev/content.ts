// Conteudo real do prompt original do template emil-ostrev (fotografo de rua).
export const site = {
  name: "Emil Ostrev",
  tagline: "Fotografias de rua e viagem",
  contactLabel: "Fale comigo",
  contactNote: "Encomendas, impressões e trabalho editorial.",
  email: "hello@emilostrev.com",
  years: "2021-2025",
};

export type Photo = { n: string; title: string; place: string; date: string; cam: string; fl: string };

const RAW: Omit<Photo, "n">[] = [
  { title: "Blades", place: "Tbilisi, Geórgia", date: "12 abr 2023", cam: "Telêmetro 35mm", fl: "50mm" },
  { title: "Breaking Swell", place: "Batumi, Geórgia", date: "3 set 2022", cam: "Compacta monocromática", fl: "28mm" },
  { title: "Open Window", place: "Lisboa, Portugal", date: "19 jun 2021", cam: "Compacta de lente fixa", fl: "23mm" },
  { title: "Leaf Shadows", place: "Quioto, Japão", date: "8 nov 2023", cam: "Telêmetro 35mm", fl: "35mm" },
  { title: "The Hat", place: "Paris, França", date: "22 nov 2022", cam: "Médio formato 6×6", fl: "80mm" },
  { title: "Plain Sight", place: "Berlim, Alemanha", date: "2 fev 2024", cam: "Telêmetro 35mm", fl: "50mm" },
  { title: "Empty Avenue", place: "Tbilisi, Geórgia", date: "7 jan 2024", cam: "Compacta de bolso", fl: "28mm" },
  { title: "Upside Down", place: "Istambul, Turquia", date: "26 ago 2022", cam: "SLR de filme 35mm", fl: "50mm" },
  { title: "Curls", place: "Nápoles, Itália", date: "4 mar 2022", cam: "Point-and-shoot de filme", fl: "38mm" },
  { title: "Bowler and Rose", place: "Marselha, França", date: "2 ago 2023", cam: "Telêmetro 6×7", fl: "80mm" },
  { title: "High-Rise Wind", place: "Seul, Coreia do Sul", date: "12 nov 2023", cam: "Mirrorless full-frame", fl: "35mm" },
  { title: "Laugh", place: "Lagos, Nigéria", date: "11 mar 2024", cam: "Mirrorless APS-C", fl: "56mm" },
  { title: "Backlit", place: "Reykjavík, Islândia", date: "12 abr 2022", cam: "SLR de filme 35mm", fl: "24mm" },
  { title: "Hand in the Mirror", place: "Porto, Portugal", date: "10 out 2022", cam: "Médio formato 6×7", fl: "105mm" },
  { title: "Morning Paper", place: "Londres, Reino Unido", date: "13 jan 2023", cam: "Compacta monocromática", fl: "28mm" },
  { title: "Low Key", place: "Acra, Gana", date: "20 jan 2024", cam: "Mirrorless full-frame", fl: "85mm" },
  { title: "Concrete Block", place: "Kiev, Ucrânia", date: "25 set 2023", cam: "Compacta de lente fixa", fl: "23mm" },
  { title: "Turning Away", place: "Atenas, Grécia", date: "29 jun 2024", cam: "Telêmetro 35mm", fl: "50mm" },
  { title: "Split Mirror", place: "Nova York, EUA", date: "8 nov 2021", cam: "Médio formato 6×6", fl: "80mm" },
  { title: "Window Ledge", place: "Odessa, Ucrânia", date: "17 mai 2022", cam: "Mirrorless full-frame", fl: "50mm" },
  { title: "Head Down", place: "Paris, França", date: "14 abr 2023", cam: "Mirrorless full-frame", fl: "35mm" },
  { title: "Courtyard Cat", place: "Valletta, Malta", date: "6 jul 2022", cam: "Compacta de bolso", fl: "28mm" },
  { title: "Steel Lines", place: "Cidade do México, México", date: "17 mai 2022", cam: "Compacta de lente fixa", fl: "23mm" },
  { title: "Half Turn", place: "Manila, Filipinas", date: "5 fev 2023", cam: "Mirrorless full-frame", fl: "85mm" },
  { title: "Roses", place: "Cidade do Cabo, África do Sul", date: "3 out 2023", cam: "Compacta monocromática", fl: "28mm" },
  { title: "Stairwell", place: "Barcelona, Espanha", date: "9 dez 2021", cam: "Médio formato 6×7", fl: "105mm" },
  { title: "Hair", place: "Roma, Itália", date: "28 mai 2023", cam: "SLR de filme 35mm", fl: "50mm" },
  { title: "Courtyard Statue", place: "Florença, Itália", date: "14 fev 2025", cam: "Telêmetro 35mm", fl: "35mm" },
  { title: "Développé", place: "Viena, Áustria", date: "31 out 2024", cam: "Mirrorless full-frame", fl: "50mm" },
  { title: "Through the Lilac", place: "Tbilisi, Geórgia", date: "28 mai 2024", cam: "Mirrorless APS-C", fl: "56mm" },
];

const ASSETS = "https://emokgiirltpbucyrzjxy.supabase.co/storage/v1/object/public/vitrine/sites/emil-ostrev";

export const photos: Photo[] = RAW.map((p, i) => ({ n: String(i + 1).padStart(2, "0"), ...p }));
export const photoUrl = (n: string) => `${ASSETS}/photos/${n}.jpg`;
