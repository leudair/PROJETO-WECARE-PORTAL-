// Conteudo real do prompt original (La Gazzetta di Fiorinda / UberDesigner),
// so que aqui a gente monta uma versao mais simples (sem a animacao de jornal
// que vira pagina em 3D, sem o garcom e a comanda interativa): mantem o texto,
// o cardapio e o visual de jornal italiano, sem o filme inteiro.

export const site = {
  name: "Fiorinda",
  paper: "La Gazzetta di Fiorinda",
  founded: "1962",
  tagline: "The daily paper of a very small trattoria in Trastevere, Roma",
  street: "Vicolo della Pentola 31",
  city: "Roma",
  quarter: "Trastevere",
  tram: "Tram 8 · Belli",
  phone: "06 · 1962 0314",
  phoneHref: "tel:+390619620314",
  hours: [
    { days: "Mar – Ven", time: "12:30 - 23:00" },
    { days: "Sab – Dom", time: "12:00 - 00:00" },
    { days: "Lunedì", time: "chiuso, we sleep", closed: true },
  ],
};

export const specials = [
  { name: "Carbonara", price: "€17", note: "guanciale, pecorino, no cream. Ever." },
  { name: "Fiori di zucca", price: "€12", note: "fried, anchovy, mozzarella" },
  { name: "Saltimbocca", price: "€24", note: "veal, sage, white wine" },
  { name: "Maritozzo", price: "€8", note: "a cloud of cream in a bun" },
];

export const strip = [
  { label: "In cucina", text: "Fresh pasta, rolled every morning at seven" },
  { label: "La cantina", text: "140 labels, mostly from Lazio hills" },
  { label: "Il forno", text: "Wood oven at 450°, pizza in ninety seconds" },
  { label: "L'umore", text: "Marco’s joke of the day, again" },
];

export type Dish = { name: string; price: number; note: string; badge?: string };
export type Category = { title: string; subtitle: string; dishes: Dish[] };

export const menu: Category[] = [
  {
    title: "Antipasti",
    subtitle: "To share, or not",
    dishes: [
      { name: "Supplì", badge: "al telefono", price: 4, note: "Rice, ragù, a string of mozzarella" },
      { name: "Carciofi alla giudia", price: 9, note: "Whole artichoke, fried twice, salt and lemon" },
      { name: "Bruschetta", price: 6, note: "Grilled bread, tomato, garlic, the good oil" },
      { name: "Burrata e alici", price: 12, note: "Burrata from Andria, Cantabrian anchovies" },
    ],
  },
  {
    title: "Primi",
    subtitle: "Pasta rolled by hand at 7 a.m.",
    dishes: [
      { name: "Carbonara", badge: "la nostra", price: 17, note: "Rigatoni, guanciale, pecorino romano, egg yolk, black pepper" },
      { name: "Cacio e pepe", price: 16, note: "Tonnarelli, pecorino, pepper, the pasta water does the magic" },
      { name: "Amatriciana", price: 16, note: "Bucatini, guanciale, San Marzano, a little chili" },
      { name: "Ravioli ricotta e limone", price: 19, note: "Sheep’s ricotta, Amalfi lemon zest, sage butter" },
    ],
  },
  {
    title: "Dal forno",
    subtitle: "Wood oven, 450°, ninety seconds",
    dishes: [
      { name: "Margherita", price: 13, note: "San Marzano, fior di latte, basil, olive oil" },
      { name: "Diavola", badge: "piccante", price: 15, note: "Spicy salame, chili oil, a drizzle of honey" },
      { name: "Fiori di zucca", price: 17, note: "Zucchini flowers, anchovy, mozzarella, white base" },
      { name: "Mortadella e pistacchio", price: 18, note: "Bianca, mortadella, stracciatella, Bronte pistachio" },
    ],
  },
  {
    title: "Secondi",
    subtitle: "Slow, the way Nonna makes them",
    dishes: [
      { name: "Saltimbocca", price: 24, note: "Veal, prosciutto, sage, white wine" },
      { name: "Abbacchio", badge: "scottadito", price: 26, note: "Lamb chops, rosemary, eaten with your fingers" },
      { name: "Coda alla vaccinara", price: 22, note: "Oxtail, celery, a little cocoa, three hours" },
      { name: "Pollo e peperoni", price: 19, note: "Chicken, sweet peppers, tomato, Sunday lunch" },
    ],
  },
  {
    title: "Dolci",
    subtitle: "Pina’s, every one",
    dishes: [
      { name: "Maritozzo", price: 8, note: "A cloud of cream in a bun" },
      { name: "Tiramisù", price: 8, note: "Savoiardi, mascarpone, coffee from the bar" },
      { name: "Panna cotta", price: 7, note: "With wild strawberries" },
      { name: "Crostata di visciole", price: 7, note: "Sour cherry and ricotta tart" },
    ],
  },
  {
    title: "Bevande",
    subtitle: "From the bar, with Luca’s compliments",
    dishes: [
      { name: "Negroni", price: 12, note: "Gin, bitter, vermouth rosso, orange peel" },
      { name: "Spritz", price: 11, note: "Bitter, prosecco, soda, an olive on the side" },
      { name: "Vino della casa (¼ L)", price: 9, note: "Cesanese del Piglio, red, by the quarter litre" },
      { name: "Limoncello", price: 6, note: "Made upstairs. Do not ask how strong." },
      { name: "Espresso", price: 3, note: "Short, strong, standing at the bar" },
    ],
  },
];

export const story = {
  label: "La storia",
  title: "Sixty years, one copper pot",
  deck: `How a lane in ${site.quarter} got its trattoria, and never let it go.`,
  paragraphs: [
    `Fiorinda opened in the spring of ${site.founded} with six tables, one oven and a copper pot that Pina’s mother carried on the train from Amatrice, wrapped in a tablecloth. Ottavio cooked; Pina counted the money and the customers, and was usually right about both.`,
    `The first menu was written in chalk on the back of the door: pasta, the dish of the day, wine, and a line that said "no, we don’t have that." It is still there, under four coats of paint.`,
    `Sixty-odd years later the oven has been rebuilt twice, the tables have become fourteen and Ottavio’s moustache hangs, framed, by the bar. Giulio, his grandson, throws the dough; Luca, nobody’s grandson, makes the Negroni.`,
    `The pot is still on the back burner — scrubbed, dented and, Pina insists, "the only employee who has never asked for a holiday."`,
  ],
  quote: "You stay. You stir. You don't answer the phone.",
  recipe: {
    title: "La ricetta · Ragù della domenica",
    items: [
      ["1 kg", "beef shin and pork ribs, in pieces"],
      ["2", "onions, a carrot, a stick of celery"],
      ["1 glass", "red wine, the one you're drinking"],
      ["2 jars", "passata, San Marzano"],
      ["1", "bay leaf, a rind of parmigiano"],
    ],
    note: "Six hours, lid ajar. Stir every twenty minutes.",
  },
  numbers: [
    { n: site.founded, what: "the year Ottavio lit the oven" },
    { n: "14", what: "tables, six of them by a window" },
    { n: "6 h", what: "for the ragù, never less" },
    { n: "0", what: "days off for the copper pot" },
  ],
};
