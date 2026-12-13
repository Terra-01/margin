export const KINDS = ["lease", "insurance", "contract", "handbook", "other"] as const;
export type Kind = (typeof KINDS)[number];

export const KIND_LABEL: Record<Kind, string> = {
  lease: "Lease",
  insurance: "Insurance",
  contract: "Contract",
  handbook: "Handbook",
  other: "Other",
};

export const KIND_PLURAL: Record<Kind, string> = {
  lease: "Leases",
  insurance: "Insurance",
  contract: "Contracts",
  handbook: "Handbooks",
  other: "Other",
};

const HINTS: [Kind, RegExp][] = [
  ["lease", /\b(lease|tenancy|landlord|tenant|rent(al)?)\b/i],
  ["insurance", /\b(insurance|insurer|policy|cover(age)?|premium|deductible)\b/i],
  ["handbook", /\b(handbook|employee|staff|holiday|hr policy)\b/i],
  ["contract", /\b(contract|agreement|supplier|supply|terms|service level)\b/i],
];

/** Best guess of a document's kind from its file name and, if available, its first page. */
export function guessKind(fileName: string, firstText = ""): Kind {
  const name = fileName.replace(/[_\-.]+/g, " ");
  for (const [kind, re] of HINTS) if (re.test(name)) return kind;
  for (const [kind, re] of HINTS) if (re.test(firstText.slice(0, 3000))) return kind;
  return "other";
}

/** A readable title from a file name: "shop_lease-2026.pdf" → "Shop lease 2026". */
export function titleFromFileName(fileName: string): string {
  const base = fileName.replace(/\.[a-z0-9]+$/i, "").replace(/[_\-]+/g, " ").replace(/\s+/g, " ").trim();
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : "Untitled document";
}
