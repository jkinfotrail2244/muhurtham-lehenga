/* ==========================================================
   COLLECTION TYPES
========================================================== */

export type CollectionType =
  | "lehengas"
  | "sarees"
  | "sherwanis"
  | "anarkalis"
  | "jewellery"
  | "collections";

export type JewelleryCategory =
  | "all"
  | "bridal"
  | "necklaces"
  | "earrings"
  | "bangles"
  | "maang-tikka"
  | "accessories";

export type CollectionProduct = {
  id: string | number;
  slug: string;
  name: string;
  image: string;
  description: string;
  color?: string;
  featured: boolean;
  categories: string[];
  collection: CollectionType;
};

/* ==========================================================
   COLLECTION LABELS
========================================================== */

export const collectionLabels: Record<
  CollectionType,
  string
> = {
  lehengas: "Lehengas",
  sarees: "Sarees",
  sherwanis: "Sherwanis",
  anarkalis: "Anarkali Collection",
  jewellery: "Jewellery",
  collections: "Collections",
};

/* ==========================================================
   FALLBACK IMAGES
========================================================== */

export const fallbackImages: Record<
  CollectionType,
  string
> = {
  lehengas: "/images/lehenga-bridal.png",
  sarees: "/images/saree-1.png",
  sherwanis: "/images/sherwani-1.png",
  anarkalis: "/images/anarkali-collection.png",
  jewellery: "/images/jewellery-collection.png",
  collections: "/images/collectionpage1.png",
};

/* ==========================================================
   ANARKALI PRODUCTS

   Displayed when no Anarkali products have been
   registered in the admin product service.
========================================================== */

export const anarkaliProducts: CollectionProduct[] = [
  {
    id: "AN-001",

    slug: "ivory-elegance-anarkali",

    name: "Ivory Elegance Anarkali",

    image: "/images/anarkali-1.png",

    color: "Ivory Gold",

    description:
      "A graceful ivory silhouette with delicate embroidery and refined detailing, designed for elegant celebrations.",

    featured: false,

    categories: ["anarkali"],

    collection: "anarkalis",
  },

  {
    id: "AN-002",

    slug: "royal-rose-anarkali",

    name: "Royal Rose Anarkali",

    image: "/images/anarkali-2.png",

    color: "Rose Pink",

    description:
      "A beautifully flowing Anarkali with intricate craftsmanship and timeless feminine elegance.",

    featured: false,

    categories: ["anarkali"],

    collection: "anarkalis",
  },
];

/* ==========================================================
   JEWELLERY PRODUCTS

   Displayed when no jewellery products have been
   registered in the admin product service.
========================================================== */

export const jewelleryProducts: CollectionProduct[] = [
  {
    id: "JWL-001",

    slug: "royal-ruby-bridal-set",

    name: "Royal Ruby Bridal Set",

    image: "/images/jewellery-1.png",

    color: "Ruby & Gold",

    description:
      "An exquisite gold-toned bridal necklace set, beautifully adorned with ruby-coloured stones, delicate pearl accents and matching earrings.",

    featured: false,

    categories: [
      "bridal",
      "necklaces",
      "earrings",
    ],

    collection: "jewellery",
  },

  {
    id: "JWL-002",

    slug: "ivory-pearl-earrings",

    name: "Ivory Pearl Earrings",

    image: "/images/jewellery-2.png",

    color: "Ivory & Gold",

    description:
      "Gracefully detailed earrings featuring luminous pearl accents and delicate gold-toned craftsmanship, selected to complement bridal and occasionwear.",

    featured: false,

    categories: [
      "bridal",
      "earrings",
    ],

    collection: "jewellery",
  },
];

/* ==========================================================
   CATEGORY NORMALIZATION
========================================================== */

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/* ==========================================================
   ANARKALI CATEGORY
========================================================== */

export function isAnarkaliCategory(
  category: string,
): boolean {
  return normalize(category).includes("anarkali");
}

/* ==========================================================
   JEWELLERY CATEGORY
========================================================== */

export function isJewelleryCategory(
  category: string,
): boolean {
  const value = normalize(category);

  return (
    [
      "jewellery",
      "jewelry",
      "necklace",
      "earring",
      "bangle",
      "bracelet",
      "maang tikka",
      "tikka",
      "choker",
      "jhumka",
      "accessor",
      "pendant",
      "anklet",
      "kangan",
      "headpiece",
      "waist belt",
    ].some((keyword) => value.includes(keyword)) ||
    /\b(ring|rings|haar|haram|stud|studs)\b/.test(value)
  );
}

/* ==========================================================
   JEWELLERY PRODUCT CLASSIFICATION
========================================================== */

export function getJewelleryCategories(
  category: string,
  name: string,
): JewelleryCategory[] {
  const text = normalize(`${category} ${name}`);

  const result: JewelleryCategory[] = [];

  /* Bridal jewellery */

  if (text.includes("bridal")) {
    result.push("bridal");
  }

  /* Necklace sets */

  if (
    text.includes("necklace") ||
    text.includes("choker") ||
    text.includes("pendant") ||
    text.includes("haar") ||
    text.includes("haram")
  ) {
    result.push("necklaces");
  }

  /* Earrings */

  if (
    text.includes("earring") ||
    text.includes("jhumka") ||
    /\bstuds?\b/.test(text)
  ) {
    result.push("earrings");
  }

  /* Bangles and bracelets */

  if (
    text.includes("bangle") ||
    text.includes("bracelet") ||
    text.includes("kangan")
  ) {
    result.push("bangles");
  }

  /* Maang tikka */

  if (
    text.includes("maang") ||
    text.includes("tikka") ||
    text.includes("headpiece")
  ) {
    result.push("maang-tikka");
  }

  /* Accessories */

  if (
    text.includes("accessor") ||
    text.includes("anklet") ||
    /\brings?\b/.test(text) ||
    text.includes("waist belt")
  ) {
    result.push("accessories");
  }

  /* Unclassified jewellery */

  if (result.length === 0) {
    result.push("accessories");
  }

  return Array.from(new Set(result));
}

/* ==========================================================
   COLLECTION ROUTING
========================================================== */

export function resolveCollection(
  value: string,
): CollectionType {
  switch (normalize(value)) {
    case "lehenga":
    case "lehengas":
      return "lehengas";

    case "saree":
    case "sarees":
      return "sarees";

    case "sherwani":
    case "sherwanis":
      return "sherwanis";

    case "anarkali":
    case "anarkalis":
    case "anarkali collection":
      return "anarkalis";

    case "jewellery":
    case "jewelry":
    case "jewellery collection":
    case "jewelry collection":
      return "jewellery";

    default:
      return "collections";
  }
}

/* ==========================================================
   PRODUCT COLLECTION MATCHING
========================================================== */

export function belongsToCollection(
  category: string,
  collection: CollectionType,
): boolean {
  if (collection === "jewellery") {
    return isJewelleryCategory(category);
  }

  if (collection === "anarkalis") {
    return isAnarkaliCategory(category);
  }

  /*
   * Preserve compatibility with existing legacy
   * clothing categories in the admin product service.
   */

  return (
    !isJewelleryCategory(category) &&
    !isAnarkaliCategory(category)
  );
}