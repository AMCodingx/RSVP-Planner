const RSVP_CODE_LENGTH = 8;
const RSVP_CODE_GROUPS = 2;
const CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const SEPARATOR = "-";

function generateRandomString(length: number): string {
  let result = "";
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * CHARACTERS.length);
    result += CHARACTERS[randomIndex];
  }
  return result;
}

export function generateRsvpCode(): string {
  const charsPerGroup = RSVP_CODE_LENGTH / RSVP_CODE_GROUPS;
  const groups: string[] = [];
  
  for (let i = 0; i < RSVP_CODE_GROUPS; i++) {
    groups.push(generateRandomString(charsPerGroup));
  }
  
  return groups.join(SEPARATOR);
}

export function generateRsvpToken(): string {
  return generateRandomString(32);
}

export function hashRsvpCode(code: string): string {
  const normalized = code.toUpperCase().replace(/[^A-Z0-9]/g, "");
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    const char = normalized.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(16).padStart(16, "0");
}

export function normalizeRsvpCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function formatRsvpCode(code: string): string {
  const normalized = normalizeRsvpCode(code);
  const charsPerGroup = RSVP_CODE_LENGTH / RSVP_CODE_GROUPS;
  const groups: string[] = [];
  
  for (let i = 0; i < RSVP_CODE_GROUPS; i++) {
    const start = i * charsPerGroup;
    const end = start + charsPerGroup;
    groups.push(normalized.slice(start, end));
  }
  
  return groups.join(SEPARATOR);
}

export function isValidRsvpCodeFormat(code: string): boolean {
  const normalized = normalizeRsvpCode(code);
  return normalized.length === RSVP_CODE_LENGTH;
}
