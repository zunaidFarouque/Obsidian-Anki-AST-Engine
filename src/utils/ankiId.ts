export const ANKI_ID_HEX_BYTES = 6; // 48 bits -> 12 lowercase hex chars

export const ANKI_ID_REGEX =
  /<!--\s*anki-id:\s*([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[0-9a-f]{8,16})\s*-->/i;

export function generateAnkiId(): string {
  const bytes = new Uint8Array(ANKI_ID_HEX_BYTES);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
