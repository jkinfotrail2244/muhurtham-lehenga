import { createAdminConfigStore } from "./adminConfigStore";

export type AdminSettings = {
  adminName: string;
  businessName: string;
  address: string;
  contactEmail: string;
  telephone: string;
  instagram: string;
  tiktok: string;
  googleReviews: string;
  timezone: string;
};

export const defaultAdminSettings: AdminSettings = {
  adminName: "Administrator",
  businessName: "Muhurtham Collection",
  address: "Moospark 8, 6221 Rickenbach LU, Switzerland",
  contactEmail: "info@muhurtham.ch",
  telephone: "",
  instagram: "https://www.instagram.com/muhurtham_lehenga/",
  tiktok: "",
  googleReviews: "",
  timezone: "Europe/Zurich",
};

function isSettings(value: unknown): value is AdminSettings {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return Object.keys(defaultAdminSettings).every(key => typeof record[key] === "string")
    && typeof record.adminName === "string" && !!record.adminName.trim();
}

const store = createAdminConfigStore(
  "muhurtham.admin.settings.v1", defaultAdminSettings, isSettings,
);

export const useAdminSettings = store.useValue;
export const getAdminSettings = store.getSnapshot;

export function saveAdminSettings(settings: AdminSettings) {
  if (!settings.adminName.trim() || !settings.businessName.trim()) {
    throw new Error("Admin name and business name are required.");
  }
  for (const key of ["instagram", "tiktok", "googleReviews"] as const) {
    if (settings[key].trim()) {
      const url = new URL(settings[key]);
      if (url.protocol !== "https:" && url.protocol !== "http:") {
        throw new Error("Social links must use HTTP or HTTPS.");
      }
    }
  }
  // Ensure an IANA timezone is valid before storing.
  new Intl.DateTimeFormat("en", { timeZone: settings.timezone }).format();
  const clean = { ...settings };
  for (const key of Object.keys(clean) as (keyof AdminSettings)[]) {
    clean[key] = clean[key].trim();
  }
  store.save(clean);
}
