/** Where a quote is, in plain words: "Page 4 of Shop lease", or "Staff handbook · Holiday" when there are no pages. */
export function chipLabel(title: string, page: number | null, heading?: string | null): string {
  if (page) return `Page ${page} of ${title}`;
  if (heading) return `${title} · ${heading.length > 28 ? heading.slice(0, 27) + "…" : heading}`;
  return title;
}

export const pages = (n: number) => `${n} page${n === 1 ? "" : "s"}`;

/** Whether a change has no name of its own: `versionLabel` (src/lib/versions.ts) calls it "Change", and answers saved
 *  before the remake call it "Amendment". */
export const unnamedChange = (label: string) => label === "Change" || label === "Amendment";
