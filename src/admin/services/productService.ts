import { useMemo, useSyncExternalStore } from "react";
import * as catalog from "../../data/collectionCatalog";
import { getCategories, useCategories, normalizeCategory, type AdminCategory } from "./categoryService";

export const PRODUCT_COLLECTIONS = ["lehengas", "sarees", "sherwanis", "anarkalis", "jewellery"] as const;
export type ProductCollection = typeof PRODUCT_COLLECTIONS[number];
export type PublicCollection = ProductCollection | "all" | "collections";
export const productCollectionLabels: Record<ProductCollection, string> = {
  lehengas: "Lehengas", sarees: "Sarees", sherwanis: "Sherwanis",
  anarkalis: "Anarkalis", jewellery: "Jewellery",
};
export type Product = {
  id: string; sku: string; name: string; category: string; description: string;
  /** Legacy internal field retained for offer-service compatibility. Never display publicly. */
  price: number; stock: number; image: string; active: boolean; featured: boolean; createdAt: string;
  collection?: ProductCollection;
  slug?: string;
  color?: string;
  images?: string[];
};
export type ProductStats = { total: number; available: number; outOfStock: number };
const LEGACY_KEY = "muhurtham-products-v1";
const STORAGE_KEY = "muhurtham-products-v2";
const UPDATE_EVENT = "muhurtham-products-updated";

const INITIAL_PRODUCTS: Product[] = [
  // --- LEHENGAS ---
  {
    id: "mc-lh-001",
    sku: "MC-LH-001",
    name: "Royal Maroon Lehenga",
    category: "Bridal Wear",
    description:
      "A richly embroidered bridal lehenga in deep ceremonial maroon.",
    price: 145000,
    stock: 3,
    image: "/images/lehenga-bridal.png",
    active: true,
    featured: true,
    createdAt: "2026-10-24T09:00:00.000Z",
  },
  {
    id: "mc-lh-002",
    sku: "MC-LH-002",
    name: "Ivory Garden Lehenga",
    category: "Bridal Wear",
    description:
      "A graceful bridal lehenga in soft ivory with subtle champagne undertones.",
    price: 135000,
    stock: 2,
    image: "/images/lehenga-collection.png",
    active: true,
    featured: false,
    createdAt: "2026-10-23T09:00:00.000Z",
  },
  {
    id: "mc-lh-003",
    sku: "MC-LH-003",
    name: "Blush Pink Lehenga",
    category: "Occasion Wear",
    description:
      "A delicate blush lehenga with romantic, feminine embroidery.",
    price: 115000,
    stock: 4,
    image: "/images/lehenga-occasion.png",
    active: true,
    featured: false,
    createdAt: "2026-10-22T09:00:00.000Z",
  },
  {
    id: "mc-lh-004",
    sku: "MC-LH-004",
    name: "Golden Tissue Lehenga",
    category: "Occasion Wear",
    description:
      "A luminous metallic lehenga with fine texture and graceful movement.",
    price: 128000,
    stock: 2,
    image: "/images/lehenga-wedding.png",
    active: true,
    featured: false,
    createdAt: "2026-10-21T09:00:00.000Z",
  },

  // --- SAREES ---
  {
    id: "mc-sa-001",
    sku: "MC-SA-001",
    name: "Royal Red Saree",
    category: "Sarees",
    description:
      "A majestic bridal silk saree in auspicious crimson with hand-woven zari work.",
    price: 89000,
    stock: 5,
    image: "/images/saree-1.png",
    active: true,
    featured: true,
    createdAt: "2026-10-20T09:00:00.000Z",
  },
  {
    id: "mc-sa-002",
    sku: "MC-SA-002",
    name: "Ivory Gold Saree",
    category: "Sarees",
    description:
      "A sophisticated pure silk saree in ivory with opulent gold borders.",
    price: 92000,
    stock: 3,
    image: "/images/saree-2.png",
    active: true,
    featured: false,
    createdAt: "2026-10-19T09:00:00.000Z",
  },
  {
    id: "mc-sa-003",
    sku: "MC-SA-003",
    name: "Blush Rose Saree",
    category: "Sarees",
    description:
      "An ethereal organza saree in blush pink with soft shimmering motifs.",
    price: 78000,
    stock: 4,
    image: "/images/saree-3.png",
    active: true,
    featured: false,
    createdAt: "2026-10-18T09:00:00.000Z",
  },
  {
    id: "mc-sa-004",
    sku: "MC-SA-004",
    name: "Emerald Grace Saree",
    category: "Sarees",
    description:
      "A rich emerald green silk saree with traditional antique gold pallu.",
    price: 85000,
    stock: 2,
    image: "/images/saree-4.png",
    active: true,
    featured: false,
    createdAt: "2026-10-17T09:00:00.000Z",
  },
  {
    id: "mc-sa-005",
    sku: "MC-SA-005",
    name: "Champagne Drape Saree",
    category: "Sarees",
    description:
      "A modern celebration saree in champagne gold tissue with crystal border.",
    price: 94000,
    stock: 3,
    image: "/images/saree-5.png",
    active: true,
    featured: false,
    createdAt: "2026-10-16T09:00:00.000Z",
  },
  {
    id: "mc-sa-006",
    sku: "MC-SA-006",
    name: "Midnight Blue Saree",
    category: "Sarees",
    description:
      "A commanding midnight navy saree with delicate silver zari craftsmanship.",
    price: 82000,
    stock: 3,
    image: "/images/saree-6.png",
    active: true,
    featured: false,
    createdAt: "2026-10-15T09:00:00.000Z",
  },

  // --- SHERWANIS ---
  {
    id: "mc-mw-001",
    sku: "MC-MW-001",
    name: "Ivory Heritage Sherwani",
    category: "Menswear",
    description:
      "A regal raw silk sherwani in pristine ivory with understated tonal embroidery.",
    price: 62000,
    stock: 2,
    image: "/images/sherwani-1.png",
    active: true,
    featured: true,
    createdAt: "2026-10-14T09:00:00.000Z",
  },
  {
    id: "mc-mw-002",
    sku: "MC-MW-002",
    name: "Royal Sand Sherwani",
    category: "Menswear",
    description:
      "A distinguished groom sherwani in royal sand with intricate hand-embroidered collar.",
    price: 68000,
    stock: 3,
    image: "/images/sherwani-2.png",
    active: true,
    featured: true,
    createdAt: "2026-10-13T09:00:00.000Z",
  },
  {
    id: "mc-mw-003",
    sku: "MC-MW-003",
    name: "Midnight Embroidery Sherwani",
    category: "Menswear",
    description:
      "A bold navy sherwani accented with metallic thread embroidery.",
    price: 74000,
    stock: 2,
    image: "/images/sherwani-3.png",
    active: true,
    featured: false,
    createdAt: "2026-10-12T09:00:00.000Z",
  },
  {
    id: "mc-mw-004",
    sku: "MC-MW-004",
    name: "Champagne Classic Sherwani",
    category: "Menswear",
    description:
      "A timeless champagne sherwani suited for receptions and celebrations.",
    price: 58000,
    stock: 4,
    image: "/images/sherwani-4.png",
    active: true,
    featured: false,
    createdAt: "2026-10-11T09:00:00.000Z",
  },
  {
    id: "mc-mw-005",
    sku: "MC-MW-005",
    name: "Regal Ivory Sherwani",
    category: "Menswear",
    description:
      "An opulent wedding sherwani in warm ivory with textured woven silk.",
    price: 79000,
    stock: 2,
    image: "/images/sherwani-5.png",
    active: true,
    featured: false,
    createdAt: "2026-10-10T09:00:00.000Z",
  },
  {
    id: "mc-mw-006",
    sku: "MC-MW-006",
    name: "Mocha Textured Sherwani",
    category: "Menswear",
    description:
      "A tailored modern sherwani in mocha with fine geometric weave.",
    price: 64000,
    stock: 3,
    image: "/images/sherwani-6.png",
    active: true,
    featured: false,
    createdAt: "2026-10-09T09:00:00.000Z",
  },
];

/** Import the configured storefront examples, retaining their exact IDs, slugs and images. */
type SeedPiece = {
  id: string | number; slug: string; name: string; image: string;
  description: string; color?: string; featured: boolean; categories: string[];
};
const importedCatalog = catalog as unknown as Record<string, unknown>;
const fallbackJewellery: SeedPiece[] = [
  { id: "JWL-001", slug: "royal-ruby-bridal-set", name: "Royal Ruby Bridal Set",
    image: "/images/jewellery-1.png", color: "Ruby & Gold",
    description: "An exquisite gold toned bridal necklace set, beautifully adorned with ruby coloured stones, delicate pearl accents and matching earrings.",
    featured: false, categories: ["bridal", "necklaces", "earrings"] },
  { id: "JWL-002", slug: "ivory-pearl-earrings", name: "Ivory Pearl Earrings",
    image: "/images/jewellery-2.png", color: "Ivory & Gold",
    description: "Gracefully detailed earrings featuring luminous pearl accents and delicate gold toned craftsmanship, selected to complement bridal and occasionwear.",
    featured: false, categories: ["earrings"] },
];
function seedPieces(key: string, fallback: SeedPiece[]): SeedPiece[] {
  const value = importedCatalog[key];
  return Array.isArray(value) && value.length
    ? value as SeedPiece[] : fallback;
}
const EXTRA_PRODUCTS: Product[] = [
  ...seedPieces("anarkaliProducts", [
    { id: "AN-001", slug: "ivory-elegance-anarkali", name: "Ivory Elegance Anarkali",
      image: "/images/anarkali-1.png", color: "Ivory Gold",
      description: "A graceful ivory silhouette with delicate embroidery and refined detailing, designed for elegant celebrations.",
      featured: false, categories: ["anarkali"] },
    { id: "AN-002", slug: "royal-rose-anarkali", name: "Royal Rose Anarkali",
      image: "/images/anarkali-2.png", color: "Rose Pink",
      description: "A beautifully flowing Anarkali with intricate craftsmanship and timeless feminine elegance.",
      featured: false, categories: ["anarkali"] },
  ]).map((p): Product => ({ ...p, id: String(p.id), sku: String(p.id),
    category: "Anarkalis", collection: "anarkalis", stock: 1, active: true, price: 0,
    createdAt: "2026-10-08T09:00:00.000Z" })),
  ...seedPieces("jewelleryProducts", fallbackJewellery).map((p): Product => ({
    ...p, id: String(p.id), sku: String(p.id), collection: "jewellery",
    category: p.categories.includes("bridal") ? "Bridal Jewellery" :
      p.categories.includes("necklaces") ? "Necklace Sets" : "Earrings",
    stock: 1, active: true, price: 0, createdAt: "2026-10-07T09:00:00.000Z",
  })),
];

export function slugify(text: string): string {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const legacySlugs: Record<string, string> = {
  "mc-lh-001": "royal-maroon", "mc-lh-002": "ivory-garden",
  "mc-lh-003": "blush-pink", "mc-lh-004": "golden-tissue",
  "mc-sa-001": "royal-red", "mc-sa-002": "ivory-gold", "mc-sa-003": "blush-rose",
  "mc-sa-004": "emerald-grace", "mc-sa-005": "champagne-drape", "mc-sa-006": "midnight-blue",
  "mc-mw-001": "ivory-heritage", "mc-mw-002": "royal-sand", "mc-mw-003": "midnight-embroidery",
  "mc-mw-004": "champagne-classic", "mc-mw-005": "regal-ivory", "mc-mw-006": "mocha-textured",
};
export function getProductSlug(product: Product): string {
  return product.slug || legacySlugs[product.id] || slugify(product.name) || product.id;
}
export function createUniqueProductSlug(name: string, products: Product[], id: string): string {
  const base = slugify(name) || slugify(id);
  const reserved = new Set(products.filter(p => p.id !== id).map(p => getProductSlug(p).toLowerCase()));
  let result = base, number = 2;
  while (reserved.has(result)) result = base + "-" + number++;
  return result;
}

function inferCollection(product: Product, categories: AdminCategory[] = []): ProductCollection {
  if (product.collection && PRODUCT_COLLECTIONS.includes(product.collection)) return product.collection;
  // Old category names are ambiguous. Product identity takes precedence.
  const name = product.name.toLowerCase();
  const category = product.category.toLowerCase().replace(/[-_]/g, " ");
  const text = category + " " + name;
  if (/\banarkali/.test(text)) return "anarkalis";
  if (/jewel(?:lery|ry)|necklace|earring|bangle|bracelet|tikka|choker|jhumka|pendant|anklet|\brings?\b|accessor/.test(text)) return "jewellery";
  if (/saree|sari|kanjivaram/.test(text)) return "sarees";
  if (/sherwani|menswear|groom/.test(text)) return "sherwanis";
  const configured = categories.find(c => normalizeCategory(c.name) === normalizeCategory(product.category));
  const mapped = configured && PRODUCT_COLLECTIONS.find(c => productCollectionLabels[c] === configured.collection);
  return mapped || "lehengas";
}
export function getProductCollectionPath(product: Product): ProductCollection {
  return inferCollection(product, getCategories());
}
export function belongsToCollection(product: Product, collection: PublicCollection): boolean {
  return collection === "all" || collection === "collections" || getProductCollectionPath(product) === collection;
}

function isProduct(value: unknown): value is Product {
  if (!value || typeof value !== "object") return false;
  const p = value as Partial<Product>;
  return typeof p.id === "string" && typeof p.sku === "string" && typeof p.name === "string"
    && typeof p.category === "string" && typeof p.description === "string"
    && typeof p.image === "string" && typeof p.createdAt === "string"
    && typeof p.active === "boolean" && typeof p.featured === "boolean"
    && typeof p.stock === "number" && Number.isInteger(p.stock) && p.stock >= 0;
}
function normalizeProduct(p: Product, categories: AdminCategory[]): Product {
  return {
    ...p,
    collection: inferCollection(p, categories),
    slug: getProductSlug(p),
    price: Number.isFinite(p.price) && p.price >= 0 ? p.price : 0,
    images: Array.from(new Set([p.image, ...(Array.isArray(p.images) ? p.images : [])]
      .filter((v): v is string => typeof v === "string" && v.length > 0))),
  };
}
function getSnapshot(): string {
  if (typeof window === "undefined") return "legacy:null";
  try {
    const current = window.localStorage.getItem(STORAGE_KEY);
    if (current !== null) return "v2:" + current;
    const legacy = window.localStorage.getItem(LEGACY_KEY);
    return "legacy:" + (legacy ?? "null");
  } catch { return "unavailable:"; }
}
function parseProducts(snapshot: string, categories: AdminCategory[]): Product[] {
  if (snapshot === "unavailable:") return [];
  const legacy = snapshot.startsWith("legacy:");
  const raw = snapshot.slice(legacy ? 7 : 3);
  let rows: Product[];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null && legacy) rows = [...INITIAL_PRODUCTS];
    else if (Array.isArray(parsed)) rows = parsed.filter(isProduct);
    else return [];
  } catch { return []; }
  const normalized = rows.map(p => {
    // Transfer previously configured detail gallery paths for unchanged original examples.
    const seed = legacy && !p.images && INITIAL_PRODUCTS.find(row => row.id === p.id && row.image === p.image);
    let item = p;
    if (seed) {
      const base = p.image.replace(/\.png$/i, "");
      item = { ...item, images: [p.image, base + "-2.png", base + "-3.png"] };
    }
    if (legacy) {
      const original = INITIAL_PRODUCTS.find(row => row.id === p.id && row.category === p.category);
      const targetCollection = inferCollection(p, categories);
      // Respect explicitly registered legacy category labels. Only remap the original examples.
      if (original && !categories.some(c => normalizeCategory(c.name) === normalizeCategory(p.category)
          && c.collection === productCollectionLabels[targetCollection])) {
        const target = p.category === "Bridal Wear" ? "Bridal Lehengas"
          : p.category === "Occasion Wear" ? "Guest Lehengas"
          : p.category === "Menswear" ? "Groom Sherwanis"
          : p.category === "Sarees" ? (["mc-sa-001", "mc-sa-002"].includes(p.id) ? "Bridal Sarees" : "Occasion Sarees")
          : p.category;
        if (categories.some(c => normalizeCategory(c.name) === normalizeCategory(target)
          && c.collection === productCollectionLabels[targetCollection])) item = { ...item, category: target };
      }
    }
    return normalizeProduct(item, categories);
  });
  if (!legacy) return normalized; // An intentionally empty catalogue stays empty.
  if (raw !== "null" && normalized.length === 0) return normalized;
  // Only add missing development collections during the first upgrade.
  // Existing custom or hidden records always take precedence.
  const extra = EXTRA_PRODUCTS.filter(seed =>
    !normalized.some(p => p.collection === seed.collection
      || p.id.toLowerCase() === seed.id.toLowerCase()
      || p.sku.toLowerCase() === seed.sku.toLowerCase()));
  return [...normalized, ...extra.map(p => normalizeProduct(p, categories))];
}
export function readProducts(): Product[] {
  return parseProducts(getSnapshot(), getCategories());
}
export function saveProducts(products: Product[]): string | null {
  try {
    if (typeof window === "undefined") return "Browser storage is unavailable.";
    // Do not overwrite unreadable existing storage.
    const snapshot = getSnapshot();
    if (snapshot === "unavailable:") return "Browser storage is unavailable.";
    const raw = snapshot.slice(snapshot.startsWith("legacy:") ? 7 : 3);
    const existing: unknown = JSON.parse(raw);
    if (existing !== null && (!Array.isArray(existing) || !existing.every(isProduct))) {
      return "Existing product data needs repair before saving. Back it up first.";
    }
    if (!products.every(isProduct)) return "Invalid product data.";
    const normalized = products.map(p => normalizeProduct(p, getCategories()));
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    window.dispatchEvent(new Event(UPDATE_EVENT));
    return null;
  } catch { return "Unable to save products. Browser storage may be full, damaged or disabled."; }
}
function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === LEGACY_KEY || event.key === null) callback();
  };
  window.addEventListener(UPDATE_EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(UPDATE_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}
export function useProducts(): Product[] {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => "legacy:null");
  const categories = useCategories();
  return useMemo(() => parseProducts(snapshot, categories), [snapshot, categories]);
}
export function isProductPublished(product: Product, categories = getCategories()): boolean {
  const collection = inferCollection(product, categories);
  const configured = categories.find(c => normalizeCategory(c.name) === normalizeCategory(product.category)
    && c.collection === productCollectionLabels[collection]);
  return product.active && product.stock > 0 && configured?.active !== false;
}
function calculateStats(products: Product[], categories: AdminCategory[]): ProductStats {
  return { total: products.length, available: products.filter(p => isProductPublished(p, categories)).length,
    outOfStock: products.filter(p => p.stock === 0).length };
}
export function getProductStats(): ProductStats { return calculateStats(readProducts(), getCategories()); }
export function useProductStats(): ProductStats {
  const products = useProducts();
  const categories = useCategories();
  return useMemo(() => calculateStats(products, categories), [products, categories]);
}
function filterPublicProducts(products: Product[], collection: PublicCollection, categories: AdminCategory[]) {
  return products.filter(p => isProductPublished(p, categories)
    && (collection === "all" || collection === "collections" || inferCollection(p, categories) === collection))
    .sort((a, b) => Number(b.featured) - Number(a.featured)
      || b.createdAt.localeCompare(a.createdAt));
}
export function getPublishedProducts(collection: PublicCollection = "all"): Product[] {
  return filterPublicProducts(readProducts(), collection, getCategories());
}
export function usePublishedProducts(collection: PublicCollection = "all"): Product[] {
  const products = useProducts();
  const categories = useCategories();
  return useMemo(() => filterPublicProducts(products, collection, categories), [products, collection, categories]);
}
