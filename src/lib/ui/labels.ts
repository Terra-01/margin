/** Where a quote is, in plain words: "Page 4 of Shop lease", or "Staff handbook · Holiday" when there are no pages. */
export function chipLabel(title: string, page: number | null, heading?: string | null): string {
  if (page) return `Page ${page} of ${title}`;
  if (heading) return `${title} · ${heading.length > 28 ? heading.slice(0, 27) + "…" : heading}`;
  return title;
}

/** A change's own name: the label it was given, else its file name without the extension ("Shop lease side letter"). */
export const changeName = (label: string | null, fileName: string) => label?.trim() || fileName.replace(/\.[^./]+$/, "");

/** A change in plain words: the change “Notice period”, or "a change" when its name is unknown. */
export const theChange = (name: string | null) => (name ? `the change “${name}”` : "a change");

/** Where a quote from a change is, named by the change, never by the document it changes (its page 1 is not the
 *  document's page 1). Short for the chip: "Page 1 of the change “Notice period”". `full` adds what it changes, for the
 *  accessible name and the source panel: "Page 1 of the change “Notice period” to Shop lease". */
export const changeLabel = (name: string | null, title: string, page: number | null, heading?: string | null, full = false) =>
  chipLabel(full ? `${theChange(name)} to ${title}` : theChange(name), page, heading);

export const pages =(n: number) => `${n} page${n === 1 ? "" : "s"}`;

/** Whether a change has no name of its own: `versionLabel` (src/lib/versions.ts) calls it "Change", and answers saved
 *  before the remake call it "Amendment". */
export const unnamedChange = (label: string) => label === "Change" || label === "Amendment";

/** Says that a document has a change in use, which wins where the two disagree: "This lease has a change, “Notice
 *  period”. Where they disagree, the change wins." `subject` is "This lease" or the document's title. */
export function changeNote(subject: string, labels: string[]): string {
  const names = labels.filter((l) => !unnamedChange(l)).map((l) => `“${l}”`);
  if (labels.length > 1) return `${subject} has ${labels.length} changes${names.length ? `: ${names.join(" and ")}` : ""}. Where they disagree, the changes win.`;
  return `${subject} has a change${names.length ? `, ${names[0]}` : ""}. Where they disagree, the change wins.`;
}
