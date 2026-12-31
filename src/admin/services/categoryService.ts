import { createAdminConfigStore } from "./adminConfigStore";
export const categoryCollections = ["Lehengas", "Sarees", "Sherwanis", "Anarkalis", "Jewellery", "Unassigned"] as const;
export type CategoryCollection = typeof categoryCollections[number];
export type AdminCategory = { id: string; name: string; collection: CategoryCollection; active: boolean; order: number };
export function normalizeCategory(value: string) { return value.trim().toLowerCase().replace(/[-_\s]+/g, " "); }
const defaultRows: [CategoryCollection, string[]][] = [
  ["Lehengas", ["Bridal Lehengas", "Guest Lehengas"]],
  ["Sarees", ["Bridal Sarees", "Kanjivaram Sarees", "Occasion Sarees"]],
  ["Sherwanis", ["Groom Sherwanis", "Occasion Sherwanis"]],
  ["Anarkalis", ["Anarkalis"]],
  ["Jewellery", ["Bridal Jewellery", "Necklace Sets", "Earrings", "Bangles & Bracelets", "Maang Tikka", "Accessories"]],
];
const defaults = defaultRows.flatMap(([collection, names], group) => names.map((name, i): AdminCategory => ({
  id: `default-${group}-${i}`, name, collection, active: true, order: group * 10 + i,
})));
function isCategory(value: unknown): value is AdminCategory {
  if (!value || typeof value !== "object") return false;
  const r = value as Partial<AdminCategory>;
  return typeof r.id === "string" && typeof r.name === "string" && !!r.name.trim()
    && categoryCollections.includes(r.collection as CategoryCollection)
    && typeof r.active === "boolean" && typeof r.order === "number" && Number.isFinite(r.order);
}
const store = createAdminConfigStore("muhurtham.admin.categories.v1", defaults,
  (value): value is AdminCategory[] => Array.isArray(value) && value.every(isCategory));
export const useCategories = store.useValue;
export const getCategories = store.getSnapshot;
export function saveCategory(row: AdminCategory) {
  const rows = store.getSnapshot();
  const name = row.name.trim();
  if (!name || name.length > 100) throw new Error("Enter a category name of 1–100 characters.");
  if (!categoryCollections.includes(row.collection) || row.collection === "Unassigned") throw new Error("Choose a collection.");
  if (!Number.isSafeInteger(row.order) || row.order < 0) throw new Error("Display order must be a non-negative whole number.");
  // Preserve globally unique labels for compatibility with older product records.
  if (rows.some(item => item.id !== row.id && normalizeCategory(item.name) === normalizeCategory(name))) throw new Error("This category name already exists.");
  const next = { ...row, name };
  store.save(rows.some(item => item.id === row.id) ? rows.map(item => item.id === row.id ? next : item) : [...rows, next]);
}
export function deleteCategory(id: string, assignedProducts: number) {
  if (assignedProducts > 0) throw new Error("Move the assigned products to another category first.");
  store.save(store.getSnapshot().filter(row => row.id !== id));
}
