import { KIND_LABEL, type Kind } from "../domain/kinds";

/** Short chip label: "Lease · p.13". Long titles fall back to the kind's name; the colour dot carries identity. */
export function chipLabel(title: string, kind: string, page: number | null, heading?: string | null): string {
  const name = title.length <= 18 ? title : (KIND_LABEL[kind as Kind] ?? "Document");
  if (page) return `${name} · p.${page}`;
  if (heading) return `${name} · ${heading.length > 22 ? heading.slice(0, 21) + "…" : heading}`;
  return name;
}

export const pages = (n: number) => `${n} page${n === 1 ? "" : "s"}`;
