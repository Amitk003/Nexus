/**
 * Nexus SMS parser -- pure, deterministic, regex-first.
 *
 * Intentionally NOT an LLM: providers are busy, messages arrive in bursts,
 * and the parser must never hang or cost money per message. A strict keyword
 * table + a few forgiving regexes covers the real-world vocabulary for an MVP,
 * and every message (understood or not) gets a reply.
 *
 * Supported vocab (case/whitespace-insensitive, punctuation stripped):
 *   Update  : "MEALS 24 till 8pm" | "SHELTER 3 beds" | "CLOSED" | "OPEN till 6"
 *             "PANT 10 boxes" | "DINNER FULL" | "GROCERY 5 bags until 2"
 *   Query   : "STATUS" | "STATUS MISSION" | "STATUS 94110" | "WHAT'S OPEN"
 *   Help    : "HELP" | "INFO" | "MENU"
 */

export type StatusKind = "open" | "limited" | "closed";
export type ResourceType = "meals" | "pantry" | "shelter" | "clinic" | "mutual_aid";

export type ParsedSms =
  | { kind: "help" }
  | { kind: "query"; filter: string | null } // neighborhood name or zip, if given
  | {
      kind: "update";
      status: StatusKind;
      quantity?: number;
      unit?: string;
      until?: string;
      typeHint?: ResourceType;
      note?: string;
    }
  | { kind: "unknown"; reason: string };

export const TYPE_KEYWORDS: Record<ResourceType, string[]> = {
  meals: ["MEAL", "MEALS", "FOOD", "DINNER", "DINNERS", "LUNCH", "BREAKFAST", "SERVING"],
  pantry: ["PANT", "PANTRY", "GROCERY", "GROCERIES", "BOX", "BOXES", "BAG", "BAGS", "PRODUCE", "FOOD BANK", "STAND"],
  shelter: ["SHELTER", "BED", "BEDS", "OVERNIGHT", "BUNK", "BUNKS"],
  clinic: ["CLINIC", "HEALTH", "MEDICAL", "MEDS", "NURSE", "VACCINE", "SHOT", "SHOTS", "TEST", "TESTS"],
  mutual_aid: ["MUTUAL", "AID", "CARE PACKAGE", "DELIVERY", "DELIVERIES"],
};

const STATUS_OPEN = /\b(OPEN|AVAILABLE|YES|READY)\b/i;
const STATUS_LIMITED = /\b(LIMITED|LOW|ALMOST|HALF|RUNNING OUT|POCO|FEW)\b/i;
const STATUS_CLOSED = /\b(CLOSED|SHUT|DONE|SOLD OUT|OUT|FULL|CERRADO|NOT OPEN)\b/i;
const UNTIL_RE = /\b(?:TILL|UNTIL|TIL|TO|HASTA|THRU)\s*(\d{1,2}(?::\d{2})?\s*(?:AM|PM)?)\b/i;
const QUANTITY_RE = /\b(\d{1,4})\s*(MEALS?|BEDS?|BOXES?|BAGS?|PEOPLE|PERSONS|FAMILIES|UNITS?|DINNERS?|LUNCHES?|SACKS?|MEAL|BED)\b/i;
const ZIP_RE = /\b(\d{5})\b/;
const NOTE_RE = /\b(?:NOTE|NOTES|NOTA)\s*[:=|-]?\s*(.{2,})/i;

const QUERY_STARTS = [
  /^STATUS/i,
  /^CHECK/i,
  /^WHAT'?S?\s*(OPEN|AVAILABLE|ON)/i,
  /^ABIERTO/i,
  /^OPEN NOW/i,
  /^WHO'?S?\s*OPEN/i,
  /^HAS\b/i,
];

const HELP_STARTS = [/^HELP/i, /^HOLA/i, /^INFO/i, /^MENU/i, /^COMMANDS/i, /^INSTRUC/i];

function normalize(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9\s:'-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function findType(text: string): ResourceType | undefined {
  for (const [type, words] of Object.entries(TYPE_KEYWORDS)) {
    for (const w of words) {
      // Word-boundary match that tolerates trailing punctuation/plural noise.
      if (new RegExp(`\\b${w}\\b`).test(text)) return type as ResourceType;
    }
  }
  return undefined;
}

function inferStatus(text: string): StatusKind {
  if (STATUS_CLOSED.test(text) && !/\bOPEN\b/i.test(text)) return "closed";
  if (STATUS_LIMITED.test(text)) return "limited";
  return "open";
}

export function parseSms(raw: string, neighborhoods: string[] = []): ParsedSms {
  const text = normalize(raw);
  if (!text) return { kind: "unknown", reason: "empty" };

  if (HELP_STARTS.some((re) => re.test(text))) return { kind: "help" };

  if (QUERY_STARTS.some((re) => re.test(text))) {
    const after = text.replace(/^STATUS|^CHECK|^WHAT'?S?\s*(OPEN|AVAILABLE|ON)|^ABIERTO|^OPEN NOW|^WHO'?S?\s*OPEN|^HAS\b/gi, "").trim();
    const zip = after.match(ZIP_RE)?.[1] ?? null;
    if (zip) return { kind: "query", filter: zip };
    // Match a known neighborhood name anywhere in the remainder.
    const matched = neighborhoods.find((n) => new RegExp(`\\b${n.toUpperCase()}\\b`).test(after));
    if (matched) return { kind: "query", filter: matched };
    // Single remaining word = attempted area filter.
    const word = after.replace(/\s+/g, " ").trim();
    if (word && word.split(" ").length <= 2 && !/(TODOS|ALL|EVERYTHING)/i.test(word)) {
      return { kind: "query", filter: word };
    }
    return { kind: "query", filter: null };
  }

  // ---- update path ----
  const status = inferStatus(text);
  const until = UNTIL_RE.exec(text)?.[1] ?? undefined;
  const qtyMatch = QUANTITY_RE.exec(text);
  const quantity = qtyMatch ? Number(qtyMatch[1]) : undefined;
  const unit = qtyMatch ? qtyMatch[2]?.toLowerCase() : undefined;
  const typeHint = findType(text);
  const note = NOTE_RE.exec(raw)?.[1]?.trim() || undefined;

  const hasUpdateSignal = status === "closed" || status === "limited" || quantity || until || typeHint;
  if (!hasUpdateSignal) {
    return { kind: "unknown", reason: "no-status-signal" };
  }

  return { kind: "update", status, quantity, unit, until, typeHint, note };
}

export function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "");
}
