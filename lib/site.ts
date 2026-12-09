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
  /** Background behind the picture when the project is open. */
  ground: string;
  /** Shows a "Concept" label. Set to false once this is real client work. */
  concept: boolean;
};

export const projects: Project[] = [
  { id: "lagoon", name: "Lagoon House", line: "Website and room bookings for a small hotel", image: "/work/lagoon.png", ground: "#0A4C5E", concept: true },
  { id: "haul", name: "Haul", line: "Website and online quotes for a removals company", image: "/work/haul.png", ground: "#E8372C", concept: true },
  { id: "north", name: "Northline", line: "Portfolio site for an architecture studio", image: "/work/north.png", ground: "#E4E6E8", concept: true },
  { id: "crumb", name: "Crumb", line: "Online shop with same-day orders for a bakery", image: "/work/crumb.png", ground: "#FFC53A", concept: true },
  { id: "molar", name: "molar", line: "Website and appointment booking for a dentist", image: "/work/molar.png", ground: "#BFEDE4", concept: true },
  { id: "field", name: "fieldhouse", line: "Website and class sign-up for a local gym", image: "/work/field.png", ground: "#14151A", concept: true },
];

export const services = [
  {
    id: "new-website",
    name: "New website",
    need: "a new website",
    line: "For a business starting out or starting over. Plan, words, design and build.",
    image: "/work/molar.png",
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
    image: "/work/north.png",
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
    image: "/work/crumb.png",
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
