import type { DocumentVersion } from "@/generated/prisma/client";

type V = Pick<DocumentVersion, "number" | "role" | "label" | "status" | "active" | "createdAt">;

/** How a person sees one file of a document: "Copy 2", or a change's own name ("Notice period"), else "Change". */
export function versionLabel(v: Pick<V, "number" | "role" | "label">): string {
  if (v.role === "amendment") return v.label || "Change";
  return v.label ? `Copy ${v.number} · ${v.label}` : `Copy ${v.number}`;
}

/** The main version answers come from: the newest active original/replacement. */
export function currentVersion<T extends V>(versions: T[]): T | undefined {
  return [...versions].filter((v) => v.role !== "amendment").sort((a, b) => b.number - a.number)[0];
}

/** The main version answers come from right now: the current one once it's read, else the older one still in use. */
export function liveVersion<T extends V>(versions: T[]): T | undefined {
  const cur = currentVersion(versions);
  if (cur?.status === "ready") return cur;
  return versions.filter((v) => v.role !== "amendment" && v.active && v.status === "ready").sort((a, b) => b.number - a.number)[0];
}

/** Ready amendments that still apply on top of the current version. */
export function activeAmendments<T extends V>(versions: T[]): T[] {
  return versions.filter((v) => v.role === "amendment" && v.active && v.status === "ready");
}

export function versionNote(v: Pick<V, "role" | "label" | "createdAt">): string {
  if (v.role === "amendment") return `amendment "${v.label ?? ""}" added ${v.createdAt.toISOString().slice(0, 10)} — overrides the main document where they disagree`;
  return "current version";
}
