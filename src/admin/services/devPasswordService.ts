// Browser-only development credential verifier. This is not authentication
// for a deployed site. A production app needs a server/auth provider.
const KEY = "muhurtham.dev-password-verifier.v1";
const ITERATIONS = 600_000;
type Verifier = { salt: string; hash: string; version: string };
function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
}
function hexToBytes(hex: string) {
  return Uint8Array.from(hex.match(/.{2}/g) ?? [], part => Number.parseInt(part, 16));
}
function read(): Verifier | null {
  const value = localStorage.getItem(KEY);
  if (!value) return null;
  const row = JSON.parse(value) as Partial<Verifier>;
  if (typeof row.salt !== "string" || !/^[0-9a-f]{32}$/.test(row.salt) ||
      typeof row.hash !== "string" || !/^[0-9a-f]{64}$/.test(row.hash) ||
      typeof row.version !== "string") throw new Error("Development password storage is invalid.");
  return row as Verifier;
}
async function derive(password: string, salt: Uint8Array) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const saltBuffer = new Uint8Array(salt).buffer;
  const bits = await crypto.subtle.deriveBits({name:"PBKDF2", hash:"SHA-256", iterations:ITERATIONS, salt:saltBuffer}, key, 256);
  return bytesToHex(new Uint8Array(bits));
}
export function devCredentialVersion() { return read()?.version ?? "initial"; }
export async function verifyDevPassword(password: string, initial: string) {
  if (!import.meta.env.DEV) return false;
  const row = read();
  return row ? (await derive(password, hexToBytes(row.salt))) === row.hash : password === initial;
}
export async function changeDevPassword(current: string, next: string, initial: string) {
  if (!import.meta.env.DEV) throw new Error("Production password changes require backend authentication.");
  if (next.length < 12 || next.length > 128) throw new Error("Use a password of 12–128 characters.");
  if (current === next) throw new Error("Choose a different password.");
  if (!(await verifyDevPassword(current, initial))) throw new Error("Current password is incorrect.");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const row: Verifier = {salt:bytesToHex(salt),hash:await derive(next,salt),version:crypto.randomUUID()};
  localStorage.setItem(KEY, JSON.stringify(row));
}
