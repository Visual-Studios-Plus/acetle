/** Contact details. Leave a value empty and the site hides that link. */
export const contact = {
  email: "",
  phone: "",
};

export type Project = {
  id: string;
  name: string;
  line: string;
  image: string;
  /** The live website. */
  url: string;
  /** Background behind the picture when the project is open. */
  ground: string;
  /** Shows a "Concept" label. Set to false once this is real client work. */
  concept: boolean;
};

export const projects: Project[] = [
  { id: "swarna", name: "Swarna & Sons", line: "Heritage e-commerce website for a Sri Lankan craft house", image: "/work/live/swarna-desk.png", url: "https://swarnaandsons.vercel.app/", ground: "#0B1020", concept: false },
  { id: "tizam", name: "Tizam", line: "Fine jewellery website with a 43-piece lookbook", image: "/work/live/tizam-desk.png", url: "https://tizam.vercel.app/", ground: "#0B1020", concept: false },
  { id: "frontpage", name: "FRONT PAGE", line: "Independent news platform from Malé", image: "/work/live/frontpage-desk.png", url: "https://front-page-male.vercel.app/home", ground: "#0B1020", concept: false },
  { id: "sobako", name: "Sobako", line: "Online pantry for traditional Sri Lankan staples", image: "/work/live/sobako-desk.png", url: "https://sobako-one.vercel.app/", ground: "#0B1020", concept: false },
  { id: "zoomx", name: "ZOOM X", line: "Product storefront for a home-care range", image: "/work/live/zoomx-desk-refresh.png", url: "https://zoom-x-six.vercel.app/", ground: "#0B1020", concept: false },
  { id: "cargoworld", name: "Cargo World Wide", line: "Door-to-door freight between Colombo and the US", image: "/work/live/cargoworld-desk.png", url: "https://cargoworld-nine.vercel.app/", ground: "#0B1020", concept: false },
  { id: "richlife", name: "Rich Life", line: "Festive cheese box with one-tap WhatsApp ordering", image: "/work/live/richlife-desk.png", url: "https://richlife-self.vercel.app/", ground: "#0B1020", concept: false },
  { id: "utc", name: "UTC Advertising & Events", line: "Advertising and events team based in Qatar", image: "/work/live/utc-desk.png", url: "https://utc-qatar.vercel.app/", ground: "#0B1020", concept: false },
  { id: "maldives", name: "Visiting Maldives", line: "Island-by-island guide to the Maldives", image: "/work/live/maldives-desk.webp", url: "https://visiting-maldives-rqaf.vercel.app/", ground: "#0B1020", concept: false },
  { id: "highrise", name: "Highrise International", line: "Corporate home for one of South Asia’s event houses", image: "/work/live/highrise-desk.webp", url: "https://highrise-international.vercel.app/", ground: "#0B1020", concept: false },
  { id: "medium", name: "MEDIUM Events", line: "Industry forums, built to sell sponsorship", image: "/work/live/medium-desk.webp", url: "https://medium-event-web.vercel.app/", ground: "#0B1020", concept: false },
  { id: "chibs", name: "Chibs & Co.", line: "Storefront for hand-painted wooden dolls", image: "/work/live/chibs-desk.png", url: "https://chibsandco.vercel.app/", ground: "#0B1020", concept: false },
  { id: "neomed", name: "Neomed International", line: "Product catalogue for a health and home care company", image: "/work/live/neomed-desk.webp", url: "https://neomed-international.vercel.app/", ground: "#0B1020", concept: false },
  { id: "carbon", name: "Carbon Activated Corp Lanka", line: "Procurement site for Sri Lankan activated carbon", image: "/work/live/carbon-desk.png", url: "https://carbon-activated-lanka.vercel.app/", ground: "#0B1020", concept: false },
  { id: "bigman", name: "Big Man & Co", line: "Grilled-burger house with online ordering", image: "/work/live/bigman-desk.webp", url: "https://bigman-demo.vercel.app/", ground: "#0B1020", concept: false },
];

export const services = [
  {
    id: "new-website",
    name: "New website",
    need: "a new website",
    line: "For a business starting out or starting over. Plan, words, design and build.",
    image: "/work/live/neomed-desk.webp",
    ground: "bg-sky",
    parts: [
      ["The plan", "Which pages you need, and what each one asks a visitor to do."],
      ["The words", "Plain copy about what your customers get."],
      ["The design", "A look that belongs to your business, on phones first."],
      ["The build", "Fast pages, tested on real screens, ready to go live."],
    ],
  },
  {
    id: "redesign",
    name: "Redesign",
    need: "a redesign",
    line: "For a site that looks dated or brings in nobody. Same address, better results.",
    image: "/work/live/bigman-desk.webp",
    ground: "bg-peach",
    parts: [
      ["Find the leaks", "We look at where visitors give up, and why."],
      ["Keep what works", "Pages that already bring people in stay in place."],
      ["Fix the rest", "New words, new design and one clear button per page."],
      ["Move safely", "Old links lead to the right new pages."],
    ],
  },
  {
    id: "online-shop",
    name: "Online shop",
    need: "an online shop",
    line: "For selling direct. Products, payments and delivery set up and tested.",
    image: "/work/live/sobako-desk.png",
    ground: "bg-mist",
    parts: [
      ["Products", "Your range loaded, sorted and easy to search."],
      ["Payments", "Checkout set up with the ways your customers pay."],
      ["Delivery", "Areas, prices and pick-up rules that match how you work."],
      ["Test orders", "We buy from your shop before your customers do."],
    ],
  },
] as const;

export const whenOptions = ["as soon as I can", "next month", "in three months", "with no rush"];
