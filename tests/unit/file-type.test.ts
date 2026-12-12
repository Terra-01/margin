import { describe, expect, it } from "vitest";
import { DOCX, PDF, acceptedType, sniffType } from "@/lib/limits";

const bytes = (s: string) => new Uint8Array([...s].map((c) => c.charCodeAt(0)));

describe("acceptedType", () => {
  it("trusts a reported PDF or Word type", () => {
    expect(acceptedType({ name: "lease", type: PDF })).toBe(PDF);
  });
  it("falls back to the name when the browser reports no type", () => {
    expect(acceptedType({ name: "Handbook.DOCX", type: "" })).toBe(DOCX);
    expect(acceptedType({ name: "lease.pdf", type: "application/octet-stream" })).toBe(PDF);
  });
  it("refuses other files, even when renamed", () => {
    expect(acceptedType({ name: "rota.xlsx", type: "" })).toBeNull();
    expect(acceptedType({ name: "photo.pdf", type: "image/jpeg" })).toBeNull();
  });
});

describe("sniffType", () => {
  it("knows a PDF and a Word file by their first bytes", () => {
    expect(sniffType(bytes("%PDF-1.7"), "x")).toBe(PDF);
    expect(sniffType(bytes("PK\u0003\u0004"), "Staff handbook.docx")).toBe(DOCX);
  });
  it("refuses anything else, whatever it is called", () => {
    expect(sniffType(bytes("PK\u0003\u0004"), "rota.xlsx")).toBeNull();
    expect(sniffType(bytes("GIF89"), "scan.pdf")).toBeNull();
  });
});
