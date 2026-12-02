export const SEED_OPTIONS = {
  style: [
    { key: "classic", label: "Classic Crew", value: "The everyday T-shirt. Round neck, regular body.", priceDelta: 0 },
    { key: "vneck", label: "V-Neck", value: "A sharper neckline with a clean drape.", priceDelta: 0 },
    { key: "oversized", label: "Oversized", value: "Drop shoulders and a wide, boxy body.", priceDelta: 150 },
    { key: "longsleeve", label: "Long Sleeve", value: "Full sleeves for cooler days.", priceDelta: 180 },
    { key: "polo", label: "Polo", value: "Collar and three-button placket.", priceDelta: 220 },
  ],
  color: [
    { key: "ink", label: "Black", value: "#17191A", priceDelta: 0 },
    { key: "bone", label: "White", value: "#F1EEE6", priceDelta: 0 },
    { key: "sage", label: "Sage Green", value: "#5F8A7B", priceDelta: 0 },
    { key: "sand", label: "Sand", value: "#BD9A70", priceDelta: 0 },
    { key: "bottle", label: "Bottle Green", value: "#0F4A38", priceDelta: 0 },
    { key: "signal", label: "Signal Red", value: "#C92F1E", priceDelta: 0 },
    { key: "navy", label: "Deep Navy", value: "#1B2A49", priceDelta: 0 },
    { key: "slate", label: "Slate Grey", value: "#59626A", priceDelta: 0 },
    { key: "mustard", label: "Mustard", value: "#D49A2A", priceDelta: 0 },
    { key: "maroon", label: "Maroon", value: "#5E1A26", priceDelta: 0 },
    { key: "sky", label: "Monsoon Sky", value: "#8FB6D1", priceDelta: 0 },
  ],
  size: [
    { key: "S", label: "S", value: 'Chest 36", Length 26"', priceDelta: 0 },
    { key: "M", label: "M", value: 'Chest 38", Length 27"', priceDelta: 0 },
    { key: "L", label: "L", value: 'Chest 40", Length 28"', priceDelta: 0 },
    { key: "XL", label: "XL", value: 'Chest 42", Length 29"', priceDelta: 0 },
    { key: "XXL", label: "XXL", value: 'Chest 44", Length 30"', priceDelta: 50 },
    { key: "3XL", label: "3XL", value: 'Chest 46", Length 31"', priceDelta: 100 },
  ],
  fit: [
    { key: "regular", label: "Regular", value: "True to size.", priceDelta: 0 },
    { key: "slim", label: "Slim", value: "Closer through the chest and waist.", priceDelta: 0 },
    { key: "relaxed", label: "Relaxed", value: "A little extra room everywhere.", priceDelta: 40 },
  ],
  fabric: [
    { key: "combed", label: "Combed Cotton 160 GSM", value: "Soft and breathable. Our everyday choice.", priceDelta: 0 },
    { key: "biowash", label: "Bio-Washed Cotton 180 GSM", value: "Extra smooth, with less shrinkage.", priceDelta: 70 },
    { key: "heavy", label: "Heavyweight Cotton 220 GSM", value: "Thick and structured, with a premium feel.", priceDelta: 120 },
  ],
};

export const SEED_CATEGORIES = [
  { slug: "graphic-tees", name: "Graphic Tees", description: "Original TenGear artwork on our everyday crew." },
  { slug: "oversized", name: "Oversized", description: "Drop shoulders, wide body, heavier feel." },
  { slug: "long-sleeve", name: "Long Sleeve", description: "Full sleeves for cooler days." },
  { slug: "polo", name: "Polo", description: "Collared and clean." },
];

export const SEED_COLLECTIONS = [
  { slug: "bangla-type", name: "Bangla Type", tagline: "Words from home, set large." },
  { slug: "home-ground", name: "Home Ground", tagline: "Rivers, roads and coordinates." },
  { slug: "signal", name: "Signal", tagline: "Simple marks. Loud from far away." },
];

/** Added in December 2026, after the styles trending for T-shirts that year. Live stores get these automatically. */
export const TREND_COLLECTION = { slug: "trending", name: "Trending Now", tagline: "The looks everyone is wearing this season." };
SEED_COLLECTIONS.push(TREND_COLLECTION);

export const ALL_SIZES = ["S", "M", "L", "XL", "XXL", "3XL"];
const art = (graphic: string, w = 196, y = 300, x = 300) => ({ graphic, w, x, y });

type SeedArt = { graphic: string; w: number; x: number; y: number };
export type SeedProduct = {
  name: string;
  category: string;
  collection?: string;
  style: string;
  price: number;
  compareAt?: number;
  colors: string[];
  front?: SeedArt;
  back?: SeedArt;
  photos?: string[];
  flags: string;
  description: string;
};

const PRODUCTS: SeedProduct[] = [
  { name: "Game Over Oversized Tee", category: "oversized", collection: "signal", style: "oversized", price: 950, colors: ["bone"], photos: ["game-over-main.webp", "game-over-sleeve.webp", "game-over-collar.webp"], flags: "fn", description: "No signal, no problem. A pixel-art game over across the chest, with TenGear printed on the sleeve." },
  { name: "Pocket Buddy Oversized Tee", category: "oversized", style: "oversized", price: 950, colors: ["sage"], photos: ["pocket-main.webp", "pocket-detail.webp", "pocket-collar.webp"], flags: "", description: "A tiny music lover in a printed pocket, on a soft sage oversized tee with TenGear printed on the sleeve." },
  { name: "Kushtia Bangla Tee", category: "graphic-tees", collection: "bangla-type", style: "classic", price: 790, compareAt: 890, colors: ["bottle", "ink", "bone", "maroon"], front: art("Kushtia in Bangla"), flags: "bn", description: "The name of our hometown in Bangla lettering, under a low sun and over the river." },
  { name: "Bangladesh Sun Tee", category: "oversized", collection: "bangla-type", style: "oversized", price: 990, colors: ["ink", "bottle", "bone"], front: art("Bangladesh", 216), back: art("TenGear Mark", 70, 170), flags: "b", description: "A big sun and a single word, cut oversized. A small TenGear mark sits at the back of the neck." },
  { name: "Cha Break Tee", category: "graphic-tees", collection: "bangla-type", style: "classic", price: 750, colors: ["bone", "sand", "mustard", "ink"], front: art("Cha Break", 180), flags: "bn", description: "For everyone who has ever paused a very important conversation for a cup of tea." },
  { name: "Monsoon Tee", category: "oversized", collection: "bangla-type", style: "oversized", price: 950, colors: ["navy", "sky", "ink"], front: art("Monsoon", 210), flags: "n", description: "Rain falling across the chest, with the word for the season underneath." },
  { name: "Royal Bengal Tee", category: "graphic-tees", collection: "bangla-type", style: "classic", price: 790, colors: ["mustard", "ink", "bone"], front: art("Royal Bengal", 190), flags: "b", description: "Tiger stripes and one short word. Nothing else needs saying." },
  { name: "Kushtia Coordinates Tee", category: "graphic-tees", collection: "home-ground", style: "classic", price: 720, colors: ["bone", "ink", "slate"], front: art("Kushtia Coordinates", 150, 215, 300), flags: "f", description: "Exact location: home. A small, quiet chest print." },
  { name: "Dhaka Coordinates Long Sleeve", category: "long-sleeve", collection: "home-ground", style: "longsleeve", price: 980, colors: ["navy", "ink", "bottle"], front: art("Dhaka Coordinates", 170, 225), flags: "n", description: "The capital's coordinates in full sleeves." },
  { name: "Gorai River Tee", category: "oversized", collection: "home-ground", style: "oversized", price: 950, colors: ["sky", "bone", "navy"], back: art("Gorai River", 220, 260), front: art("TenGear Mark", 54, 195, 370), flags: "f", description: "The river that runs through Kushtia, printed large across the back." },
  { name: "Rickshaw Club Tee", category: "graphic-tees", collection: "home-ground", style: "classic", price: 790, colors: ["signal", "ink", "bone", "bottle"], front: art("Rickshaw Club", 190), flags: "b", description: "Membership is open to anyone who has ever said \"bhai, ektu taratari.\"" },
  { name: "Sun Over River Long Sleeve", category: "long-sleeve", collection: "home-ground", style: "longsleeve", price: 980, colors: ["sand", "bone", "ink"], front: art("Sun Over River", 200), flags: "f", description: "A simple scene that anyone from a river country will recognise." },
  { name: "TenGear Mark Polo", category: "polo", collection: "signal", style: "polo", price: 1090, colors: ["bone", "ink", "bottle", "navy"], front: art("TenGear Mark", 54, 205, 365), flags: "n", description: "The TenGear mark as a small chest print on a clean polo." },
  { name: "Gear Up Tee", category: "graphic-tees", collection: "signal", style: "classic", price: 720, colors: ["signal", "ink", "bone"], front: art("Gear Up", 180), flags: "b", description: "Gear up your style. The TenGear mark with our motto beneath it." },
  { name: "Offline Mode Tee", category: "graphic-tees", collection: "signal", style: "classic", price: 720, colors: ["slate", "ink", "bone"], front: art("Offline Mode", 200), flags: "", description: "One bar of signal and no intention of fixing it." },
  { name: "No Rush V-Neck", category: "graphic-tees", collection: "signal", style: "vneck", price: 750, colors: ["sand", "bone", "bottle"], front: art("Kushtia Time", 190, 310), flags: "", description: "Hand-lettered patience on a clean V-neck." },
  { name: "Howzat Tee", category: "graphic-tees", collection: "signal", style: "classic", price: 750, colors: ["bottle", "ink", "bone"], front: art("Howzat", 180), flags: "n", description: "Three stumps and the only appeal that matters." },
  { name: "Shapla Tee", category: "oversized", collection: "bangla-type", style: "oversized", price: 950, colors: ["maroon", "bone", "bottle"], front: art("Shapla", 210), flags: "", description: "The national flower, drawn as a bold eight-petal mark." },
];

/** Original designs in the styles trending in 2026: 70s retro, repeated type, Y2K pixel, cosmic, food art, outdoor, 3D type, varsity, eco and minimal. */
export const TREND_PRODUCTS: SeedProduct[] = [
  { name: "Stay Groovy Oversized Tee", category: "oversized", collection: "trending", style: "oversized", price: 990, colors: ["ink", "bone", "sand"], front: art("Stay Groovy", 220), flags: "fn", description: "A 70s rainbow arch, two daisies and bubbly lettering. Printed in full colour on a roomy oversized cut." },
  { name: "One More Cup Tee", category: "graphic-tees", collection: "trending", style: "classic", price: 750, colors: ["bone", "sand", "ink", "bottle"], front: art("One More Cup", 200), flags: "n", description: "The same three words, five times over. For people who are never on their last cup of cha." },
  { name: "Pixel Dreams Tee", category: "graphic-tees", collection: "trending", style: "classic", price: 750, colors: ["ink", "sky", "bone"], front: art("Pixel Dreams", 190), flags: "n", description: "A pixel heart, Y2K sparkles and a loading bar that is almost full." },
  { name: "Night Owl Society Long Sleeve", category: "long-sleeve", collection: "trending", style: "longsleeve", price: 980, colors: ["navy", "ink", "slate"], front: art("Night Owl Society", 200), flags: "n", description: "A crescent moon badge for everyone who does their best thinking after 2 AM." },
  { name: "Fuchka Fan Club Tee", category: "graphic-tees", collection: "trending", style: "classic", price: 790, colors: ["bone", "mustard", "ink"], front: art("Fuchka Fan Club", 196), flags: "fn", description: "A full bowl of crispy fuchka in bright colour. Membership is open to anyone who has ever asked for one more." },
  { name: "Sajek Trail Co. Oversized Tee", category: "oversized", collection: "trending", style: "oversized", price: 950, colors: ["sage", "sand", "bottle"], front: art("Sajek Trail Co.", 200), flags: "n", description: "An outdoor-style trail badge with mountains, contour lines and the coordinates of Sajek Valley." },
  { name: "No Drama Oversized Tee", category: "oversized", collection: "trending", style: "oversized", price: 950, colors: ["ink", "bone", "signal"], front: art("No Drama", 210), flags: "n", description: "Big 3D letters with a clear message. Just good vibes." },
  { name: "Kushtia Athletic Tee", category: "graphic-tees", collection: "trending", style: "classic", price: 790, colors: ["maroon", "bone", "navy"], front: art("Kushtia Athletic", 200), flags: "n", description: "Vintage varsity lettering for our hometown, with a 26 for the year and Kushtia's founding year underneath." },
  { name: "Save the Sundarbans Tee", category: "graphic-tees", collection: "trending", style: "classic", price: 790, colors: ["bottle", "sand", "bone"], front: art("Save the Sundarbans", 200), flags: "n", description: "A round badge for the mangrove forest and the tiger that lives there." },
  { name: "Shanto Thakun Tee", category: "graphic-tees", collection: "trending", style: "classic", price: 720, colors: ["bone", "sage", "ink"], front: art("Shanto Thakun", 118, 205, 352), flags: "n", description: "\"Stay calm\" in Bangla, as a small, quiet chest print." },
];

export const SEED_PRODUCTS = [...PRODUCTS, ...TREND_PRODUCTS].map((p) => ({ ...p, sizes: ALL_SIZES }));

export const SEED_BANNERS = [
  {
    eyebrow: "Made for groups",
    title: "One design. The whole team.",
    subtitle: "Clubs, batches, offices and weddings. Build one shirt in the studio, then choose a size for everyone.",
    ctaLabel: "Start a group design",
    ctaHref: "/studio",
    theme: "signal" as const,
  },
];

/** Example text for previewing the layout. Flagged isSample, so it can't reach the live site unless switched on. */
export const SEED_TESTIMONIALS = [
  { name: "Sample review", location: "Replace in Admin", rating: 5, quote: "The print came out exactly like the preview. I designed it on my phone in about ten minutes." },
  { name: "Sample review", location: "Replace in Admin", rating: 5, quote: "We ordered shirts for our whole batch. Every name was right and the fabric feels thick and soft." },
  { name: "Sample review", location: "Replace in Admin", rating: 4, quote: "Cash on delivery made it easy to try. The Bangla designs are what got me to order a second one." },
];

export const SEED_SOCIAL_PHOTOS = [
  { file: "social-sage-collar.webp", caption: "Sage oversized tee with a clean ribbed collar" },
  { file: "social-game-over.webp", caption: "The Game Over print" },
  { file: "social-hem-stack.webp", caption: "TenGear hems in black, white, sand and green" },
  { file: "social-sleeve.webp", caption: "TenGear printed on the sleeve" },
  { file: "social-white-collar.webp", caption: "White oversized tee, collar detail" },
  { file: "social-hem-white.webp", caption: "White hem with the TenGear wordmark" },
];
