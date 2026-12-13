import type { Kind } from "@/lib/domain/kinds";

/** What each kind is called in a sentence: "this lease", "a lease". */
export const KIND_NOUN: Record<Kind, string> = {
  lease: "lease",
  insurance: "insurance policy",
  contract: "contract",
  handbook: "handbook",
  other: "document",
};

/** "a lease", "an insurance policy". */
export const aKind = (k: Kind) => `${/^[aeiou]/.test(KIND_NOUN[k]) ? "an" : "a"} ${KIND_NOUN[k]}`;

/** Calwyn's house date: "Thu 22 Oct", with the year when it isn't this one. */
export function shortDay(d: Date): string {
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d
    .toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", ...(sameYear ? {} : { year: "numeric" }) })
    .replace(",", "");
}
