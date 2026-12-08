// Every word on the page. The Arden, Linden Row and the Riverside Quarter are invented.
const ASSETS = "https://emokgiirltpbucyrzjxy.supabase.co/storage/v1/object/public/vitrine/sites/arden";

export const SITE = {
  logoSrc: `${ASSETS}/logo-arden.svg`,
  logoAlt: "Arden",
  homeLabel: "The Arden — home",
  topLabel: "The Arden — back to top",
  navLabel: "Main",
  nav: [
    { href: "#residences", label: "Projects" },
    { href: "#building", label: "How We Build" },
    { href: "#faq", label: "FAQ" },
  ],
} as const;

export const HERO = {
  label: "The Arden",
  imgSrc: `${ASSETS}/building-exterior.jpg`,
  imgAlt: "The Arden building exterior at sunset",
  title: ["Light. Space.", "Silence."],
  cta: "Book a private viewing",
  ctaHref: "#faq",
} as const;

export const DETAILS = {
  label: "Property details",
  address: ["Suite 4.03,", "The Arden,", "24 Linden Row,", "Riverside Quarter"],
  lede: "Twelve floors of quiet above the Riverside Quarter, with a concierge at the door and a garden on the roof.",
  counts: [
    { label: "suites", value: "23" },
    { label: "residences", value: "12" },
    { label: "penthouses", value: "4" },
  ],
  area: { label: "residential area", value: "9,800 m²" },
  pair: [
    { label: "total floors", value: "12" },
    { label: "completion", value: "2028" },
  ],
} as const;

export const RESIDENCES = {
  label: "modern connectivity",
  lead: "The Arden gives you square metres, 3.2-metre ceilings, a private terrace and a concierge who knows your name — all included, ",
  leadMuted: "all finished to the last detail. No upgrades to buy, no finishes to pick from a catalogue, no compromises to make.",
  cards: [
    {
      key: "suite",
      label: "the suite",
      area: "58 m²",
      plan: { src: `${ASSETS}/floor-plan-suite.svg`, width: "278.896", height: "203.256", alt: "Floor plan of the Suite" },
      desc: "One bedroom, made for city life. ",
      descMuted: "58 m² with an open kitchen, a walk-in wardrobe and a balcony over the courtyard.",
      link: "View the Suite floor plan",
    },
    {
      key: "residence",
      label: "the residence",
      area: "92 m²",
      plan: { src: `${ASSETS}/floor-plan-residence.svg`, width: "284.086", height: "250.056", alt: "Floor plan of the Residence" },
      desc: "Two bedrooms, room for everyone. ",
      descMuted: "92 m² with two en-suite bathrooms, a separate kitchen and a corner terrace.",
      link: "View the Residence floor plan",
    },
    {
      key: "penthouse",
      label: "the penthouse",
      area: "146 m²",
      plan: { src: `${ASSETS}/floor-plan-penthouse.svg`, width: "340.899", height: "320.689", alt: "Floor plan of the Penthouse" },
      desc: "Three bedrooms, with the city at your feet. ",
      descMuted: "146 m² on the top floors, with a wraparound terrace, a private lift and floor-to-ceiling windows.",
      link: "View the Penthouse floor plan",
    },
  ],
} as const;

export const BUILDING = {
  label: "the building",
  title: "Built to a standard. Not to a budget.",
  features: [
    { key: "materials", label: "materials", img: `${ASSETS}/materials.jpg`, title: ["Natural stone, oak and brass. Nothing imitated"], dark: false },
    { key: "silence", label: "silence", img: `${ASSETS}/acoustic-comfort.jpg`, title: ["Triple glazing and acoustic floors.", "No noise"], dark: false },
    { key: "amenities", label: "amenities", img: `${ASSETS}/amenities.jpg`, title: ["Spa, gym and", "a rooftop garden,", "all yours"], dark: true },
    { key: "concierge", label: "concierge", img: `${ASSETS}/concierge.jpg`, title: ["Someone at the door, day and night"], dark: false },
  ],
} as const;

export const FAQ = {
  label: "frequently asked",
  title: "Everything you need to know about The Arden",
  ctaText: "For a fully finished one-bedroom Suite, with parking, private storage and the price fixed at reservation.",
  cta: "Book a private viewing",
  groups: [
    {
      label: "THE RESIDENCES",
      items: [
        {
          q: "What's the difference between the three residence types?",
          a: "Size and outlook. The Suite is a 58 m² one-bedroom over the courtyard, the Residence a 92 m² two-bedroom with a corner terrace, and the Penthouse a 146 m² three-bedroom on the top floors with a wraparound terrace and a private lift. All three are finished to the same standard.",
        },
        {
          q: "Are the residences sold fully finished?",
          a: "Yes. Every residence is handed over complete — kitchen, bathrooms, flooring, lighting and joinery included. There is nothing to choose from a catalogue and nothing extra to pay for.",
        },
        {
          q: "Can I combine two residences into one?",
          a: "On selected floors, neighbouring residences can be joined before construction reaches that level. Our team will tell you which combinations are still available.",
        },
      ],
    },
    {
      label: "THE BUILDING",
      items: [
        {
          q: "When will the building be completed?",
          a: "The Arden is scheduled for completion in 2028. Buyers receive regular progress updates and an invitation to visit the site once the structure is complete.",
        },
        {
          q: "Which amenities are included?",
          a: "A spa, a residents' gym and a rooftop garden — reserved for residents and their guests, and covered by the service charge.",
        },
        {
          q: "Does every residence come with parking?",
          a: "Yes. Each residence comes with its own parking space and private storage in the building.",
        },
        {
          q: "How is the building kept secure?",
          a: "A concierge is at the door day and night, and access to the lobby, lifts and parking is limited to residents and their guests.",
        },
        {
          q: "What are the monthly service charges?",
          a: "They depend on the size of the residence and cover the concierge, the amenities and the upkeep of shared spaces. We share the exact figure for each residence at your viewing.",
        },
      ],
    },
  ],
  icon: `${ASSETS}/icon-expand.svg`,
} as const;
