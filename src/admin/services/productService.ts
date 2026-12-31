import {
  useMemo,
  useSyncExternalStore,
} from "react";

import * as catalog from "../../data/collectionCatalog";

import {
  getCategories,
  useCategories,
  normalizeCategory,
  type AdminCategory,
} from "./categoryService";

/* ==========================================================
   MUHURTHAM COLLECTION
   SHARED PRODUCT MANAGEMENT SERVICE

   Admin Dashboard + Public Website
========================================================== */

/* ==========================================================
   COLLECTIONS
========================================================== */

export const PRODUCT_COLLECTIONS = [
  "lehengas",
  "sarees",
  "sherwanis",
  "anarkalis",
  "jewellery",
] as const;

export type ProductCollection =
  (typeof PRODUCT_COLLECTIONS)[number];

export type PublicCollection =
  | ProductCollection
  | "all"
  | "collections";

export const productCollectionLabels: Record<
  ProductCollection,
  string
> = {
  lehengas: "Lehengas",
  sarees: "Sarees",
  sherwanis: "Sherwanis",
  anarkalis: "Anarkalis",
  jewellery: "Jewellery",
};

/* ==========================================================
   PRODUCT TYPES
========================================================== */

export type Product = {
  id: string;

  sku: string;

  name: string;

  category: string;

  description: string;

  /*
   * Legacy internal field.
   *
   * Retained only for compatibility with
   * existing offers and product-service code.
   *
   * Do not display this on the public website.
   */

  price: number;

  stock: number;

  image: string;

  active: boolean;

  featured: boolean;

  createdAt: string;

  collection?: ProductCollection;

  slug?: string;

  color?: string;

  images?: string[];
};

export type ProductStats = {
  total: number;
  available: number;
  outOfStock: number;
};

/* ==========================================================
   STORAGE CONFIGURATION

   Existing storage keys are preserved.
========================================================== */

const LEGACY_KEY =
  "muhurtham-products-v1";

const STORAGE_KEY =
  "muhurtham-products-v2";

const UPDATE_EVENT =
  "muhurtham-products-updated";

const INITIAL_SNAPSHOT =
  "initial:";

const UNAVAILABLE_SNAPSHOT =
  "unavailable:";

/* ==========================================================
   DEFAULT PRODUCT CREATOR
========================================================== */

type InitialProductInput = {
  id: string;
  sku: string;
  name: string;
  category: string;
  collection: ProductCollection;
  slug: string;
  image: string;
  description: string;
  stock: number;
  featured?: boolean;
  color?: string;
  price?: number;
  createdAt: string;
};

function createInitialProduct(
  input: InitialProductInput,
): Product {
  return {
    ...input,

    price:
      input.price ?? 0,

    active: true,

    featured:
      input.featured ?? false,

    images: [
      input.image,
    ],
  };
}

/* ==========================================================
   INITIAL LEHENGA PRODUCTS
========================================================== */

const INITIAL_LEHENGAS: Product[] = [
  createInitialProduct({
    id: "mc-lh-001",

    sku: "MC-LH-001",

    slug: "royal-maroon",

    name: "Royal Maroon Lehenga",

    collection: "lehengas",

    category: "Bridal Lehengas",

    description:
      "A richly embroidered bridal lehenga in deep ceremonial maroon.",

    image: "/images/lehenga-bridal.png",

    price: 145000,

    stock: 3,

    featured: true,

    createdAt: "2026-10-24T09:00:00.000Z",
  }),

  createInitialProduct({
    id: "mc-lh-002",

    sku: "MC-LH-002",

    slug: "ivory-garden",

    name: "Ivory Garden Lehenga",

    collection: "lehengas",

    category: "Bridal Lehengas",

    description:
      "A graceful bridal lehenga in soft ivory with subtle champagne undertones.",

    image: "/images/lehenga-collection.png",

    price: 135000,

    stock: 2,

    createdAt: "2026-10-23T09:00:00.000Z",
  }),

  createInitialProduct({
    id: "mc-lh-003",

    sku: "MC-LH-003",

    slug: "blush-pink",

    name: "Blush Pink Lehenga",

    collection: "lehengas",

    category: "Guest Lehengas",

    description:
      "A delicate blush lehenga with romantic, feminine embroidery.",

    image: "/images/lehenga-occasion.png",

    price: 115000,

    stock: 4,

    createdAt: "2026-10-22T09:00:00.000Z",
  }),

  createInitialProduct({
    id: "mc-lh-004",

    sku: "MC-LH-004",

    slug: "golden-tissue",

    name: "Golden Tissue Lehenga",

    collection: "lehengas",

    category: "Guest Lehengas",

    description:
      "A luminous metallic lehenga with fine texture and graceful movement.",

    image: "/images/lehenga-wedding.png",

    price: 128000,

    stock: 2,

    createdAt: "2026-10-21T09:00:00.000Z",
  }),
];

/* ==========================================================
   INITIAL SAREE PRODUCTS
========================================================== */

const INITIAL_SAREES: Product[] = [
  createInitialProduct({
    id: "mc-sa-001",

    sku: "MC-SA-001",

    slug: "royal-red",

    name: "Royal Red Saree",

    collection: "sarees",

    category: "Bridal Sarees",

    description:
      "A majestic bridal silk saree in auspicious crimson with hand-woven zari work.",

    image: "/images/saree-1.png",

    price: 89000,

    stock: 5,

    featured: true,

    createdAt: "2026-10-20T09:00:00.000Z",
  }),

  createInitialProduct({
    id: "mc-sa-002",

    sku: "MC-SA-002",

    slug: "ivory-gold",

    name: "Ivory Gold Saree",

    collection: "sarees",

    category: "Bridal Sarees",

    description:
      "A sophisticated pure silk saree in ivory with opulent gold borders.",

    image: "/images/saree-2.png",

    price: 92000,

    stock: 3,

    createdAt: "2026-10-19T09:00:00.000Z",
  }),

  createInitialProduct({
    id: "mc-sa-003",

    sku: "MC-SA-003",

    slug: "blush-rose",

    name: "Blush Rose Saree",

    collection: "sarees",

    category: "Occasion Sarees",

    description:
      "An ethereal organza saree in blush pink with soft shimmering motifs.",

    image: "/images/saree-3.png",

    price: 78000,

    stock: 4,

    createdAt: "2026-10-18T09:00:00.000Z",
  }),

  createInitialProduct({
    id: "mc-sa-004",

    sku: "MC-SA-004",

    slug: "emerald-grace",

    name: "Emerald Grace Saree",

    collection: "sarees",

    category: "Occasion Sarees",

    description:
      "A rich emerald green silk saree with traditional antique gold pallu.",

    image: "/images/saree-4.png",

    price: 85000,

    stock: 2,

    createdAt: "2026-10-17T09:00:00.000Z",
  }),

  createInitialProduct({
    id: "mc-sa-005",

    sku: "MC-SA-005",

    slug: "champagne-drape",

    name: "Champagne Drape Saree",

    collection: "sarees",

    category: "Occasion Sarees",

    description:
      "A modern celebration saree in champagne gold tissue with crystal border.",

    image: "/images/saree-5.png",

    price: 94000,

    stock: 3,

    createdAt: "2026-10-16T09:00:00.000Z",
  }),

  createInitialProduct({
    id: "mc-sa-006",

    sku: "MC-SA-006",

    slug: "midnight-blue",

    name: "Midnight Blue Saree",

    collection: "sarees",

    category: "Occasion Sarees",

    description:
      "A commanding midnight navy saree with delicate silver zari craftsmanship.",

    image: "/images/saree-6.png",

    price: 82000,

    stock: 3,

    createdAt: "2026-10-15T09:00:00.000Z",
  }),
];

/* ==========================================================
   INITIAL SHERWANI PRODUCTS
========================================================== */

const INITIAL_SHERWANIS: Product[] = [
  createInitialProduct({
    id: "mc-mw-001",

    sku: "MC-MW-001",

    slug: "ivory-heritage",

    name: "Ivory Heritage Sherwani",

    collection: "sherwanis",

    category: "Groom Sherwanis",

    description:
      "A regal raw silk sherwani in pristine ivory with understated tonal embroidery.",

    image: "/images/sherwani-1.png",

    price: 62000,

    stock: 2,

    featured: true,

    createdAt: "2026-10-14T09:00:00.000Z",
  }),

  createInitialProduct({
    id: "mc-mw-002",

    sku: "MC-MW-002",

    slug: "royal-sand",

    name: "Royal Sand Sherwani",

    collection: "sherwanis",

    category: "Groom Sherwanis",

    description:
      "A distinguished groom sherwani in royal sand with intricate hand-embroidered collar.",

    image: "/images/sherwani-2.png",

    price: 68000,

    stock: 3,

    featured: true,

    createdAt: "2026-10-13T09:00:00.000Z",
  }),

  createInitialProduct({
    id: "mc-mw-003",

    sku: "MC-MW-003",

    slug: "midnight-embroidery",

    name: "Midnight Embroidery Sherwani",

    collection: "sherwanis",

    category: "Groom Sherwanis",

    description:
      "A bold navy sherwani accented with metallic thread embroidery.",

    image: "/images/sherwani-3.png",

    price: 74000,

    stock: 2,

    createdAt: "2026-10-12T09:00:00.000Z",
  }),

  createInitialProduct({
    id: "mc-mw-004",

    sku: "MC-MW-004",

    slug: "champagne-classic",

    name: "Champagne Classic Sherwani",

    collection: "sherwanis",

    category: "Groom Sherwanis",

    description:
      "A timeless champagne sherwani suited for receptions and celebrations.",

    image: "/images/sherwani-4.png",

    price: 58000,

    stock: 4,

    createdAt: "2026-10-11T09:00:00.000Z",
  }),

  createInitialProduct({
    id: "mc-mw-005",

    sku: "MC-MW-005",

    slug: "regal-ivory",

    name: "Regal Ivory Sherwani",

    collection: "sherwanis",

    category: "Groom Sherwanis",

    description:
      "An opulent wedding sherwani in warm ivory with textured woven silk.",

    image: "/images/sherwani-5.png",

    price: 79000,

    stock: 2,

    createdAt: "2026-10-10T09:00:00.000Z",
  }),

  createInitialProduct({
    id: "mc-mw-006",

    sku: "MC-MW-006",

    slug: "mocha-textured",

    name: "Mocha Textured Sherwani",

    collection: "sherwanis",

    category: "Groom Sherwanis",

    description:
      "A tailored modern sherwani in mocha with fine geometric weave.",

    image: "/images/sherwani-6.png",

    price: 64000,

    stock: 3,

    createdAt: "2026-10-09T09:00:00.000Z",
  }),
];

/* ==========================================================
   IMPORT EXISTING COLLECTION CATALOGUE

   Preserve existing Anarkali and Jewellery product
   IDs, slugs, names and PNG image paths.
========================================================== */

type SeedPiece = {
  id: string | number;
  slug: string;
  name: string;
  image: string;
  description: string;
  color?: string;
  featured: boolean;
  categories: string[];
};

const importedCatalog =
  catalog as unknown as Record<
    string,
    unknown
  >;

/* ==========================================================
   INITIAL ANARKALI PRODUCTS
========================================================== */

const fallbackAnarkalis: SeedPiece[] = [
  {
    id: "AN-001",

    slug: "ivory-elegance-anarkali",

    name: "Ivory Elegance Anarkali",

    image: "/images/anarkali-1.png",

    color: "Ivory Gold",

    description:
      "A graceful ivory silhouette with delicate embroidery and refined detailing, designed for elegant celebrations.",

    featured: false,

    categories: [
      "anarkali",
    ],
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

    categories: [
      "anarkali",
    ],
  },
];

/* ==========================================================
   INITIAL JEWELLERY PRODUCTS
========================================================== */

const fallbackJewellery: SeedPiece[] = [
  {
    id: "JWL-001",

    slug: "royal-ruby-bridal-set",

    name: "Royal Ruby Bridal Set",

    image: "/images/jewellery-1.png",

    color: "Ruby & Gold",

    description:
      "An exquisite gold toned bridal necklace set, beautifully adorned with ruby coloured stones, delicate pearl accents and matching earrings.",

    featured: false,

    categories: [
      "bridal",
      "necklaces",
      "earrings",
    ],
  },

  {
    id: "JWL-002",

    slug: "ivory-pearl-earrings",

    name: "Ivory Pearl Earrings",

    image: "/images/jewellery-2.png",

    color: "Ivory & Gold",

    description:
      "Gracefully detailed earrings featuring luminous pearl accents and delicate gold toned craftsmanship, selected to complement bridal and occasionwear.",

    featured: false,

    categories: [
      "earrings",
    ],
  },
];

/* ==========================================================
   VALIDATE CATALOGUE SEED DATA
========================================================== */

function isSeedPiece(
  value: unknown,
): value is SeedPiece {
  if (
    !value ||
    typeof value !== "object"
  ) {
    return false;
  }

  const piece =
    value as Partial<SeedPiece>;

  return (
    (
      typeof piece.id === "string" ||
      typeof piece.id === "number"
    ) &&
    typeof piece.slug === "string" &&
    typeof piece.name === "string" &&
    typeof piece.image === "string" &&
    typeof piece.description === "string" &&
    typeof piece.featured === "boolean" &&
    Array.isArray(piece.categories) &&
    piece.categories.every(
      (item) =>
        typeof item === "string",
    )
  );
}

function seedPieces(
  key: string,
  fallback: SeedPiece[],
): SeedPiece[] {
  const value =
    importedCatalog[key];

  if (
    Array.isArray(value) &&
    value.every(isSeedPiece)
  ) {
    return value;
  }

  return fallback;
}

/* ==========================================================
   JEWELLERY CATEGORY MAPPING
========================================================== */

function getSeedJewelleryCategory(
  categories: string[],
): string {
  if (
    categories.includes(
      "bridal",
    )
  ) {
    return "Bridal Jewellery";
  }

  if (
    categories.includes(
      "necklaces",
    )
  ) {
    return "Necklace Sets";
  }

  if (
    categories.includes(
      "earrings",
    )
  ) {
    return "Earrings";
  }

  if (
    categories.includes(
      "bangles",
    )
  ) {
    return "Bangles & Bracelets";
  }

  if (
    categories.includes(
      "maang-tikka",
    )
  ) {
    return "Maang Tikka";
  }

  return "Accessories";
}

/* ==========================================================
   CONVERT ANARKALI CATALOGUE
========================================================== */

const INITIAL_ANARKALIS: Product[] =
  seedPieces(
    "anarkaliProducts",
    fallbackAnarkalis,
  ).map((piece) =>
    createInitialProduct({
      id: String(piece.id),

      sku: String(piece.id),

      slug: piece.slug,

      name: piece.name,

      collection: "anarkalis",

      category: "Anarkalis",

      image: piece.image,

      description: piece.description,

      color: piece.color,

      featured: piece.featured,

      stock: 1,

      createdAt:
        "2026-10-08T09:00:00.000Z",
    }),
  );

/* ==========================================================
   CONVERT JEWELLERY CATALOGUE
========================================================== */

const INITIAL_JEWELLERY: Product[] =
  seedPieces(
    "jewelleryProducts",
    fallbackJewellery,
  ).map((piece) =>
    createInitialProduct({
      id: String(piece.id),

      sku: String(piece.id),

      slug: piece.slug,

      name: piece.name,

      collection: "jewellery",

      category:
        getSeedJewelleryCategory(
          piece.categories,
        ),

      image: piece.image,

      description: piece.description,

      color: piece.color,

      featured: piece.featured,

      stock: 1,

      createdAt:
        "2026-10-07T09:00:00.000Z",
    }),
  );

/* ==========================================================
   COMPLETE INITIAL CATALOGUE

   Only used when neither storage key exists.

   Existing saved product lists are never merged
   with this list automatically.
========================================================== */

const INITIAL_PRODUCTS: Product[] = [
  ...INITIAL_LEHENGAS,

  ...INITIAL_SAREES,

  ...INITIAL_SHERWANIS,

  ...INITIAL_ANARKALIS,

  ...INITIAL_JEWELLERY,
];

/* ==========================================================
   SLUG HELPERS
========================================================== */

export function slugify(
  text: string,
): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/* ==========================================================
   LEGACY PRODUCT SLUGS

   Preserve existing public detail-page links.
========================================================== */

const legacySlugs:
  Record<string, string> = {
    "mc-lh-001": "royal-maroon",

    "mc-lh-002": "ivory-garden",

    "mc-lh-003": "blush-pink",

    "mc-lh-004": "golden-tissue",

    "mc-sa-001": "royal-red",

    "mc-sa-002": "ivory-gold",

    "mc-sa-003": "blush-rose",

    "mc-sa-004": "emerald-grace",

    "mc-sa-005": "champagne-drape",

    "mc-sa-006": "midnight-blue",

    "mc-mw-001": "ivory-heritage",

    "mc-mw-002": "royal-sand",

    "mc-mw-003": "midnight-embroidery",

    "mc-mw-004": "champagne-classic",

    "mc-mw-005": "regal-ivory",

    "mc-mw-006": "mocha-textured",

    "an-001": "ivory-elegance-anarkali",

    "an-002": "royal-rose-anarkali",

    "jwl-001": "royal-ruby-bridal-set",

    "jwl-002": "ivory-pearl-earrings",
  };

/* ==========================================================
   RESERVED ROUTE SLUGS

   Prevent products from conflicting with
   collection category URLs.
========================================================== */

const reservedSlugs =
  new Set<string>([
    "all",
    "bridal",
    "guest",
    "groom",
    "occasion",
    "kanjivaram",
    "necklaces",
    "earrings",
    "bangles",
    "maang-tikka",
    "accessories",
    "collections",
    ...PRODUCT_COLLECTIONS,
  ]);

export function getProductSlug(
  product: Product,
): string {
  const savedSlug =
    typeof product.slug === "string"
      ? product.slug.trim()
      : "";

  if (savedSlug) {
    return savedSlug;
  }

  const legacySlug =
    legacySlugs[
      product.id.toLowerCase()
    ];

  if (legacySlug) {
    return legacySlug;
  }

  return (
    slugify(product.name) ||
    slugify(product.id) ||
    "collection-piece"
  );
}

/* ==========================================================
   UNIQUE PRODUCT SLUG
========================================================== */

export function createUniqueProductSlug(
  name: string,
  products: Product[],
  id: string,
): string {
  const base =
    slugify(name) ||
    slugify(id) ||
    "collection-piece";

  const used = new Set([
    ...reservedSlugs,

    ...products
      .filter(
        (product) =>
          product.id !== id,
      )
      .flatMap((product) => [
        getProductSlug(product)
          .toLowerCase(),

        product.id
          .trim()
          .toLowerCase(),

        product.sku
          .trim()
          .toLowerCase(),
      ]),
  ]);

  let candidate = base;

  let index = 2;

  while (
    used.has(candidate.toLowerCase())
  ) {
    candidate =
      `${base}-${index}`;

    index += 1;
  }

  return candidate;
}

/* ==========================================================
   CATEGORY LOOKUP
========================================================== */

function findConfiguredCategory(
  name: string,
  categories: AdminCategory[],
): AdminCategory | undefined {
  const normalizedName =
    normalizeCategory(name);

  if (!normalizedName) {
    return undefined;
  }

  return categories.find(
    (category) =>
      normalizeCategory(
        category.name,
      ) === normalizedName,
  );
}

/* ==========================================================
   COLLECTION RESOLUTION
========================================================== */

function getCollectionFromCategory(
  category: AdminCategory,
): ProductCollection | undefined {
  return PRODUCT_COLLECTIONS.find(
    (collection) =>
      productCollectionLabels[
        collection
      ] === category.collection,
  );
}

function inferCollection(
  product: Product,

  categories: AdminCategory[] = [],
): ProductCollection {
  const configuredCategory =
    findConfiguredCategory(
      product.category,
      categories,
    );

  /*
   * Registered categories are authoritative.
   *
   * If an administrator reassigns a category
   * to another collection, the associated
   * products follow that collection.
   */

  if (configuredCategory) {
    const configuredCollection =
      getCollectionFromCategory(
        configuredCategory,
      );

    if (configuredCollection) {
      return configuredCollection;
    }
  }

  /*
   * Keep the saved collection for products
   * with missing or unassigned categories.
   *
   * These products remain accessible from
   * admin for correction, but are not published.
   */

  if (
    product.collection &&
    PRODUCT_COLLECTIONS.includes(
      product.collection,
    )
  ) {
    return product.collection;
  }

  /* Legacy product identification */

  const id =
    product.id.toLowerCase();

  if (id.startsWith("mc-lh-")) {
    return "lehengas";
  }

  if (id.startsWith("mc-sa-")) {
    return "sarees";
  }

  if (id.startsWith("mc-mw-")) {
    return "sherwanis";
  }

  if (id.startsWith("an-")) {
    return "anarkalis";
  }

  if (id.startsWith("jwl-")) {
    return "jewellery";
  }

  /* Legacy category and name detection */

  const text =
    `${product.category} ${product.name}`
      .toLowerCase()
      .replace(/[-_]/g, " ");

  if (
    /\banarkali/.test(text)
  ) {
    return "anarkalis";
  }

  if (
    /jewel(?:lery|ry)|necklace|earring|bangle|bracelet|tikka|choker|jhumka|pendant|anklet|\brings?\b|accessor/.test(
      text,
    )
  ) {
    return "jewellery";
  }

  if (
    /saree|sari|kanjivaram/.test(
      text,
    )
  ) {
    return "sarees";
  }

  if (
    /sherwani|menswear|groom/.test(
      text,
    )
  ) {
    return "sherwanis";
  }

  return "lehengas";
}

/* ==========================================================
   PUBLIC COLLECTION PATH
========================================================== */

export function getProductCollectionPath(
  product: Product,
): ProductCollection {
  return inferCollection(
    product,
    getCategories(),
  );
}

export function belongsToCollection(
  product: Product,

  collection: PublicCollection,
): boolean {
  if (
    collection === "all" ||
    collection === "collections"
  ) {
    return true;
  }

  return (
    getProductCollectionPath(product) ===
    collection
  );
}

/* ==========================================================
   PRODUCT VALIDATION
========================================================== */

function isProduct(
  value: unknown,
): value is Product {
  if (
    !value ||
    typeof value !== "object"
  ) {
    return false;
  }

  const product =
    value as Partial<Product>;

  return (
    typeof product.id === "string" &&

    Boolean(product.id.trim()) &&

    typeof product.sku === "string" &&

    Boolean(product.sku.trim()) &&

    typeof product.name === "string" &&

    Boolean(product.name.trim()) &&

    typeof product.category === "string" &&

    typeof product.description === "string" &&

    typeof product.image === "string" &&

    typeof product.createdAt === "string" &&

    typeof product.active === "boolean" &&

    typeof product.featured === "boolean" &&

    typeof product.stock === "number" &&

    Number.isSafeInteger(
      product.stock,
    ) &&

    product.stock >= 0
  );
}

/* ==========================================================
   IMAGE NORMALIZATION

   Preserves existing gallery images.
   Does not invent additional image filenames.
========================================================== */

function normalizeProductImages(
  product: Product,
): string[] {
  const gallery =
    Array.isArray(product.images)
      ? product.images
      : [];

  const images = [
    product.image,
    ...gallery,
  ]
    .filter(
      (image): image is string =>
        typeof image === "string" &&
        Boolean(image.trim()),
    )
    .map(
      (image) => image.trim(),
    );

  return Array.from(
    new Set(images),
  );
}

/* ==========================================================
   NORMALIZE PRODUCT
========================================================== */

function normalizeProduct(
  product: Product,

  categories: AdminCategory[],
): Product {
  const configuredCategory =
    findConfiguredCategory(
      product.category,
      categories,
    );

  const images =
    normalizeProductImages(
      product,
    );

  return {
    ...product,

    id: product.id,

    sku:
      product.sku
        .trim()
        .toUpperCase(),

    name:
      product.name.trim(),

    category:
      configuredCategory?.name ||
      product.category.trim(),

    description:
      product.description.trim(),

    collection:
      inferCollection(
        product,
        categories,
      ),

    slug:
      getProductSlug(product),

    color:
      typeof product.color === "string"
        ? product.color.trim()
        : "",

    price:
      typeof product.price === "number" &&
      Number.isFinite(product.price) &&
      product.price >= 0
        ? product.price
        : 0,

    image:
      images[0] || "",

    images,
  };
}

/* ==========================================================
   LEGACY CATEGORY MIGRATION

   Only migrate known original development products.
   Do not rename custom categories automatically.
========================================================== */

const legacyCategoryLabels:
  Record<string, string> = {
    "mc-lh-001": "Bridal Wear",

    "mc-lh-002": "Bridal Wear",

    "mc-lh-003": "Occasion Wear",

    "mc-lh-004": "Occasion Wear",

    "mc-sa-001": "Sarees",

    "mc-sa-002": "Sarees",

    "mc-sa-003": "Sarees",

    "mc-sa-004": "Sarees",

    "mc-sa-005": "Sarees",

    "mc-sa-006": "Sarees",

    "mc-mw-001": "Menswear",

    "mc-mw-002": "Menswear",

    "mc-mw-003": "Menswear",

    "mc-mw-004": "Menswear",

    "mc-mw-005": "Menswear",

    "mc-mw-006": "Menswear",
  };

function migrateLegacyProduct(
  product: Product,

  categories: AdminCategory[],
): Product {
  const id =
    product.id.toLowerCase();

  const oldCategory =
    legacyCategoryLabels[id];

  if (!oldCategory) {
    return product;
  }

  /*
   * Respect a category that has already
   * been registered by the administrator.
   */

  if (
    findConfiguredCategory(
      product.category,
      categories,
    )
  ) {
    return product;
  }

  if (
    normalizeCategory(
      oldCategory,
    ) !==
    normalizeCategory(
      product.category,
    )
  ) {
    return product;
  }

  const initialProduct =
    INITIAL_PRODUCTS.find(
      (item) =>
        item.id.toLowerCase() === id,
    );

  if (!initialProduct) {
    return product;
  }

  const targetCategory =
    findConfiguredCategory(
      initialProduct.category,
      categories,
    );

  if (
    !targetCategory ||
    targetCategory.collection !==
      productCollectionLabels[
        initialProduct.collection!
      ]
  ) {
    return product;
  }

  return {
    ...product,

    collection:
      initialProduct.collection,

    category:
      targetCategory.name,
  };
}

/* ==========================================================
   STORAGE SNAPSHOT

   Stable primitive snapshot for React's
   useSyncExternalStore.
========================================================== */

function getSnapshot(): string {
  if (
    typeof window === "undefined"
  ) {
    return INITIAL_SNAPSHOT;
  }

  try {
    const current =
      window.localStorage.getItem(
        STORAGE_KEY,
      );

    if (current !== null) {
      return `v2:${current}`;
    }

    const legacy =
      window.localStorage.getItem(
        LEGACY_KEY,
      );

    if (legacy !== null) {
      return `legacy:${legacy}`;
    }

    return INITIAL_SNAPSHOT;
  } catch {
    return UNAVAILABLE_SNAPSHOT;
  }
}

function getServerSnapshot(): string {
  return INITIAL_SNAPSHOT;
}

/* ==========================================================
   STORAGE DECODER

   Never silently replace corrupted storage
   with the original sample products.
========================================================== */

function decodeSnapshot(
  snapshot: string,
): {
  products: Product[];
  isLegacy: boolean;
  isInitial: boolean;
} {
  if (
    snapshot === UNAVAILABLE_SNAPSHOT
  ) {
    throw new Error(
      "Browser storage is unavailable.",
    );
  }

  if (
    snapshot === INITIAL_SNAPSHOT
  ) {
    return {
      products: INITIAL_PRODUCTS,

      isLegacy: false,

      isInitial: true,
    };
  }

  const isLegacy =
    snapshot.startsWith(
      "legacy:",
    );

  const isCurrent =
    snapshot.startsWith(
      "v2:",
    );

  if (
    !isLegacy &&
    !isCurrent
  ) {
    throw new Error(
      "Invalid product storage format.",
    );
  }

  const raw =
    snapshot.slice(
      isLegacy
        ? 7
        : 3,
    );

  const parsed: unknown =
    JSON.parse(raw);

  if (
    !Array.isArray(parsed) ||
    !parsed.every(isProduct)
  ) {
    throw new Error(
      "Existing product data is invalid and requires repair.",
    );
  }

  return {
    products: parsed,

    isLegacy,

    isInitial: false,
  };
}

/* ==========================================================
   PARSE PRODUCTS

   Saved catalogues are authoritative.

   Empty stored arrays remain empty.
   No deleted products are recreated.
========================================================== */

function parseProducts(
  snapshot: string,

  categories: AdminCategory[],
): Product[] {
  try {
    const decoded =
      decodeSnapshot(snapshot);

    return decoded.products.map(
      (product) => {
        const migrated =
          decoded.isLegacy
            ? migrateLegacyProduct(
                product,
                categories,
              )
            : product;

        return normalizeProduct(
          migrated,
          categories,
        );
      },
    );
  } catch {
    /*
     * Fail closed if storage cannot be read.
     * saveProducts will also reject writes until
     * the existing data has been repaired.
     */

    return [];
  }
}

/* ==========================================================
   READ PRODUCTS
========================================================== */

export function readProducts(): Product[] {
  return parseProducts(
    getSnapshot(),

    getCategories(),
  );
}

/* ==========================================================
   VALIDATE UNIQUE PRODUCT DATA
========================================================== */

function validateUniqueProducts(
  products: Product[],
): string | null {
  const usedIds =
    new Set<string>();

  const usedSkus =
    new Set<string>();

  const usedSlugs =
    new Set<string>();

  for (const product of products) {
    const id =
      product.id
        .trim()
        .toLowerCase();

    const sku =
      product.sku
        .trim()
        .toUpperCase();

    const slug =
      getProductSlug(product)
        .trim()
        .toLowerCase();

    if (usedIds.has(id)) {
      return `Duplicate product ID: ${product.id}`;
    }

    if (usedSkus.has(sku)) {
      return `Duplicate product SKU: ${product.sku}`;
    }

    if (usedSlugs.has(slug)) {
      return `Duplicate product URL slug: ${slug}`;
    }

    usedIds.add(id);

    usedSkus.add(sku);

    usedSlugs.add(slug);
  }

  return null;
}

/* ==========================================================
   SAVE PRODUCTS

   Important:
   - Existing storage is validated first.
   - No sample products are appended.
   - Empty arrays are intentionally saved.
   - Storefront subscribers update immediately.
========================================================== */

export function saveProducts(
  products: Product[],
): string | null {
  if (
    typeof window === "undefined"
  ) {
    return "Browser storage is unavailable.";
  }

  try {
    /*
     * Prevent accidental replacement of
     * damaged or unreadable saved data.
     */

    try {
      decodeSnapshot(
        getSnapshot(),
      );
    } catch (error) {
      return error instanceof Error
        ? error.message
        : "Existing product data needs repair. Back it up before saving.";
    }

    if (
      !Array.isArray(products) ||
      !products.every(isProduct)
    ) {
      return "Invalid product data.";
    }

    const categories =
      getCategories();

    const normalized =
      products.map(
        (product) =>
          normalizeProduct(
            product,
            categories,
          ),
      );

    const validationError =
      validateUniqueProducts(
        normalized,
      );

    if (validationError) {
      return validationError;
    }

    window.localStorage.setItem(
      STORAGE_KEY,

      JSON.stringify(normalized),
    );

    window.dispatchEvent(
      new Event(UPDATE_EVENT),
    );

    return null;
  } catch (error) {
    if (
      error instanceof DOMException &&
      error.name === "QuotaExceededError"
    ) {
      return "Browser storage is full. Remove unused product images or use smaller images.";
    }

    return "Unable to save products. Browser storage may be unavailable or disabled.";
  }
}

/* ==========================================================
   REACTIVE PRODUCT SUBSCRIPTION

   Synchronizes same-tab and other-tab updates
   for the same browser and website origin.
========================================================== */

function subscribe(
  callback: () => void,
): () => void {
  if (
    typeof window === "undefined"
  ) {
    return () => {};
  }

  function handleStorage(
    event: StorageEvent,
  ) {
    if (
      event.key === STORAGE_KEY ||
      event.key === LEGACY_KEY ||
      event.key === null
    ) {
      callback();
    }
  }

  window.addEventListener(
    UPDATE_EVENT,
    callback,
  );

  window.addEventListener(
    "storage",
    handleStorage,
  );

  return () => {
    window.removeEventListener(
      UPDATE_EVENT,
      callback,
    );

    window.removeEventListener(
      "storage",
      handleStorage,
    );
  };
}

/* ==========================================================
   ADMIN PRODUCT HOOK

   Returns every product, including hidden
   and out-of-stock products.
========================================================== */

export function useProducts(): Product[] {
  const snapshot =
    useSyncExternalStore(
      subscribe,
      getSnapshot,
      getServerSnapshot,
    );

  const categories =
    useCategories();

  return useMemo(
    () =>
      parseProducts(
        snapshot,
        categories,
      ),

    [
      snapshot,
      categories,
    ],
  );
}

/* ==========================================================
   PRODUCT CATEGORY AVAILABILITY

   Unregistered, inactive and unassigned
   categories are not publishable.
========================================================== */

export function isProductCategoryActive(
  product: Product,

  categories = getCategories(),
): boolean {
  const configuredCategory =
    findConfiguredCategory(
      product.category,

      categories,
    );

  if (
    !configuredCategory ||
    !configuredCategory.active
  ) {
    return false;
  }

  const collection =
    getCollectionFromCategory(
      configuredCategory,
    );

  if (!collection) {
    return false;
  }

  return (
    collection ===
    inferCollection(
      product,
      categories,
    )
  );
}

/* ==========================================================
   PUBLIC PRODUCT AVAILABILITY

   A product is visible publicly only when:

   1. Product is active.
   2. Product has available stock.
   3. Category exists.
   4. Category is active.
   5. Category belongs to a valid collection.
========================================================== */

export function isProductPublished(
  product: Product,

  categories = getCategories(),
): boolean {
  return Boolean(
    product.active &&

    Number.isSafeInteger(
      product.stock,
    ) &&

    product.stock > 0 &&

    isProductCategoryActive(
      product,
      categories,
    ),
  );
}

/* ==========================================================
   PRODUCT STATISTICS
========================================================== */

function calculateStats(
  products: Product[],

  categories: AdminCategory[],
): ProductStats {
  return {
    total:
      products.length,

    available:
      products.filter(
        (product) =>
          isProductPublished(
            product,
            categories,
          ),
      ).length,

    outOfStock:
      products.filter(
        (product) =>
          product.active &&
          product.stock === 0 &&
          isProductCategoryActive(
            product,
            categories,
          ),
      ).length,
  };
}

/* ==========================================================
   READ PRODUCT STATISTICS
========================================================== */

export function getProductStats(): ProductStats {
  return calculateStats(
    readProducts(),

    getCategories(),
  );
}

/* ==========================================================
   REACTIVE PRODUCT STATISTICS

   Used by Admin Dashboard Overview.
========================================================== */

export function useProductStats(): ProductStats {
  const products =
    useProducts();

  const categories =
    useCategories();

  return useMemo(
    () =>
      calculateStats(
        products,
        categories,
      ),

    [
      products,
      categories,
    ],
  );
}

/* ==========================================================
   FILTER PUBLIC PRODUCTS
========================================================== */

function filterPublicProducts(
  products: Product[],

  collection: PublicCollection,

  categories: AdminCategory[],
): Product[] {
  return products
    .filter((product) => {
      if (
        !isProductPublished(
          product,
          categories,
        )
      ) {
        return false;
      }

      if (
        collection === "all" ||
        collection === "collections"
      ) {
        return true;
      }

      return (
        inferCollection(
          product,
          categories,
        ) === collection
      );
    })
    .sort(
      (a, b) =>
        Number(b.featured) -
          Number(a.featured) ||

        b.createdAt.localeCompare(
          a.createdAt,
        ),
    );
}

/* ==========================================================
   GET PUBLISHED PRODUCTS

   Use this for non-component logic.
========================================================== */

export function getPublishedProducts(
  collection: PublicCollection = "all",
): Product[] {
  return filterPublicProducts(
    readProducts(),

    collection,

    getCategories(),
  );
}

/* ==========================================================
   REACTIVE PUBLIC PRODUCT HOOK

   Use this hook in ALL frontend collection pages.
========================================================== */

export function usePublishedProducts(
  collection: PublicCollection = "all",
): Product[] {
  const products =
    useProducts();

  const categories =
    useCategories();

  return useMemo(
    () =>
      filterPublicProducts(
        products,

        collection,

        categories,
      ),

    [
      products,
      collection,
      categories,
    ],
  );
}

/* ==========================================================
   COLLECTION CATEGORY PRODUCT HOOK

   Supports dynamic category filtering.
========================================================== */

export function usePublishedCategoryProducts(
  collection: ProductCollection,

  category: string,
): Product[] {
  const products =
    usePublishedProducts(
      collection,
    );

  return useMemo(() => {
    const normalizedCategory =
      normalizeCategory(
        category,
      );

    if (
      !normalizedCategory ||
      normalizedCategory === "all"
    ) {
      return products;
    }

    return products.filter(
      (product) =>
        normalizeCategory(
          product.category,
        ) === normalizedCategory,
    );
  }, [
    products,
    category,
  ]);
}

/* ==========================================================
   AVAILABLE COLLECTION CATEGORIES

   Can be used to render dynamic storefront
   category tabs.
========================================================== */

export function getActiveProductCategories(
  collection: ProductCollection,
): AdminCategory[] {
  return getCategories()
    .filter(
      (category) =>
        category.active &&
        category.collection ===
          productCollectionLabels[
            collection
          ],
    )
    .sort(
      (a, b) =>
        a.order - b.order ||
        a.name.localeCompare(
          b.name,
        ),
    );
}

export function useActiveProductCategories(
  collection: ProductCollection,
): AdminCategory[] {
  const categories =
    useCategories();

  return useMemo(
    () =>
      categories
        .filter(
          (category) =>
            category.active &&
            category.collection ===
              productCollectionLabels[
                collection
              ],
        )
        .sort(
          (a, b) =>
            a.order - b.order ||
            a.name.localeCompare(
              b.name,
            ),
        ),

    [
      categories,
      collection,
    ],
  );
}

/* ==========================================================
   PRODUCT LOOKUP HELPERS

   Supports:
   - Product slug
   - Product ID
   - Product SKU

   Examples:
   /en/jewellery/JWL-001
   /en/jewellery/royal-ruby-bridal-set
   /en/anarkalis/ivory-elegance-anarkali
========================================================== */

function findProductByIdentifier(
  products: Product[],

  identifier: string,
): Product | undefined {
  const query =
    identifier
      .trim()
      .toLowerCase();

  if (!query) {
    return undefined;
  }

  /*
   * Canonical slug takes precedence.
   *
   * Then resolve older links containing
   * an ID or SKU.
   */

  return (
    products.find(
      (product) =>
        getProductSlug(product)
          .toLowerCase() === query,
    ) ||

    products.find(
      (product) =>
        product.id
          .trim()
          .toLowerCase() === query,
    ) ||

    products.find(
      (product) =>
        product.sku
          .trim()
          .toLowerCase() === query,
    )
  );
}

/* ==========================================================
   GET ADMIN PRODUCT BY ID

   Includes hidden and out-of-stock products.
========================================================== */

export function getProductById(
  id: string,
): Product | undefined {
  const normalizedId =
    id.trim().toLowerCase();

  return readProducts().find(
    (product) =>
      product.id.toLowerCase() ===
      normalizedId,
  );
}

/* ==========================================================
   GET PUBLISHED PRODUCT

   Does not return hidden, deleted
   or out-of-stock items.
========================================================== */

export function getPublishedProduct(
  identifier: string,

  collection: PublicCollection = "all",
): Product | undefined {
  return findProductByIdentifier(
    getPublishedProducts(
      collection,
    ),

    identifier,
  );
}

/* ==========================================================
   REACTIVE PUBLIC PRODUCT DETAIL HOOK

   Use in CollectionDetailPage.tsx.
========================================================== */

export function usePublishedProduct(
  identifier: string,

  collection: PublicCollection = "all",
): Product | undefined {
  const products =
    usePublishedProducts(
      collection,
    );

  return useMemo(
    () =>
      findProductByIdentifier(
        products,
        identifier,
      ),

    [
      products,
      identifier,
    ],
  );
}

/* ==========================================================
   RELATED COLLECTION PRODUCTS

   Excludes the currently viewed product.
========================================================== */

export function useRelatedProducts(
  productId: string,

  collection: PublicCollection,

  limit = 4,
): Product[] {
  const products =
    usePublishedProducts(
      collection,
    );

  return useMemo(
    () =>
      products
        .filter(
          (product) =>
            product.id !== productId,
        )
        .slice(
          0,
          Math.max(
            0,
            Math.floor(limit),
          ),
        ),

    [
      products,
      productId,
      limit,
    ],
  );
}

/* ==========================================================
   PRODUCT GALLERY HELPER

   Returns the main image followed by
   additional admin-managed images.
========================================================== */

export function getProductImages(
  product: Product,
): string[] {
  return normalizeProductImages(
    product,
  );
}

/* ==========================================================
   PUBLIC PRODUCT URL HELPER
========================================================== */

export function getProductDetailPath(
  product: Product,
): string {
  const collection =
    getProductCollectionPath(
      product,
    );

  const slug =
    getProductSlug(
      product,
    );

  return `/en/${collection}/${encodeURIComponent(slug)}`;
}