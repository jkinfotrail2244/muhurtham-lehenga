import { createAdminConfigStore } from "./adminConfigStore";

export const categoryCollections = [
  "Lehengas", "Sarees", "Sherwanis", "Anarkalis", "Jewellery", "Unassigned",
] as const;
export type CategoryCollection = typeof categoryCollections[number];

export type AdminCategory = {
  id: string;
  name: string;
  collection: CategoryCollection;
  active: boolean;
  order: number;
};

export function normalizeCategory(value: string) {
  return value.trim().toLowerCase().replace(/[-_\s]+/g, " ");
}

const defaultRows: [CategoryCollection, string[]][] = [
  ["Lehengas", ["Bridal Lehengas", "Guest Lehengas"]],
  ["Sarees", ["Bridal Sarees", "Kanjivaram Sarees", "Occasion Sarees"]],
  ["Sherwanis", ["Groom Sherwanis", "Occasion Sherwanis"]],
  ["Anarkalis", ["Anarkalis"]],
  ["Jewellery", ["Bridal Jewellery", "Necklace Sets", "Earrings", "Bangles & Bracelets", "Maang Tikka", "Accessories"]],
];

const defaultCategories = defaultRows.flatMap(([collection, names], group) =>
  names.map((name, index): AdminCategory => ({
    id: `default-${group}-${index}`, name, collection, active: true,
    order: group * 10 + index,
  })),
);

function isCategory(value: unknown): value is AdminCategory {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Partial<AdminCategory>;
  return typeof row.id === "string" && typeof row.name === "string"
    && row.name.trim().length > 0
    && categoryCollections.includes(row.collection as CategoryCollection)
    && typeof row.active === "boolean"
    && typeof row.order === "number" && Number.isFinite(row.order);
}

const store = createAdminConfigStore(
  "muhurtham.admin.categories.v1",
  defaultCategories,
  (value): value is AdminCategory[] => Array.isArray(value) && value.every(isCategory),
);

export const useCategories = store.useValue;
export const getCategories = store.getSnapshot;

export function saveCategory(row: AdminCategory) {
  const rows = store.getSnapshot();
  const name = row.name.trim();
  if (!name) throw new Error("Enter a category name.");
  if (rows.some(item => item.id !== row.id &&
      normalizeCategory(item.name) === normalizeCategory(name))) {
    throw new Error("This category name already exists.");
  }
  const next = { ...row, name };
  store.save(rows.some(item => item.id === row.id)
    ? rows.map(item => item.id === row.id ? next : item)
    : [...rows, next]);
}

export function deleteCategory(id: string, assignedProducts: number) {
  if (assignedProducts > 0) {
    throw new Error("Move the assigned products to another category first.");
  }
  store.save(store.getSnapshot().filter(row => row.id !== id));
}
