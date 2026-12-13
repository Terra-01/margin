import { readFileSync } from "node:fs";
import { expect, type APIRequestContext, type Page } from "@playwright/test";

export const PDF = "application/pdf";
export const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export async function wipe(request: APIRequestContext) {
  const r = await request.delete("/api/account", { data: { confirm: "delete everything" } });
  expect(r.ok()).toBeTruthy();
}

export async function upload(request: APIRequestContext, file: string, kind: string, extra: Record<string, string> = {}) {
  const r = await request.post("/api/documents", {
    multipart: { file: { name: file, mimeType: file.endsWith(".docx") ? DOCX : PDF, buffer: readFileSync(`tests/fixtures/${file}`) }, kind, ...extra },
  });
  expect(r.ok(), await r.text()).toBeTruthy();
  const { documentId } = (await r.json()) as { documentId: string };
  await expect
    .poll(async () => ((await (await request.get(`/api/documents/${documentId}`)).json()) as { versions: { status: string }[] }).versions.every((v) => v.status !== "processing"), { timeout: 60_000 })
    .toBe(true);
  return documentId;
}

export async function ask(page: Page, question: string) {
  await page.getByLabel("Your question").fill(question);
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await expect(page).toHaveURL(/\/ask\/[a-z0-9-]+$/, { timeout: 30_000 });
}
