import { useSyncExternalStore } from "react";

/** Browser-local configuration, shared by admin components in this origin. */
export function createAdminConfigStore<T>(
  key: string,
  fallback: T,
  validate: (value: unknown) => value is T,
) {
  let cachedRaw: string | null | undefined;
  let cachedValue = fallback;
  const eventName = key + ":change";

  function getSnapshot(): T {
    if (typeof window === "undefined") return fallback;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== cachedRaw) {
        cachedRaw = raw;
        const parsed: unknown = raw === null ? fallback : JSON.parse(raw);
        cachedValue = validate(parsed) ? parsed : fallback;
      }
    } catch {
      cachedValue = fallback;
    }
    return cachedValue;
  }

  function subscribe(listener: () => void) {
    const onStorage = (event: StorageEvent) => {
      if (event.key === key || event.key === null) listener();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(eventName, listener);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(eventName, listener);
    };
  }

  function save(value: T): void {
    if (!validate(value)) throw new Error("Invalid configuration.");
    // Do not announce a successful save if storage fails.
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(eventName));
  }

  function useValue() {
    return useSyncExternalStore(subscribe, getSnapshot, () => fallback);
  }

  return { getSnapshot, save, useValue };
}
