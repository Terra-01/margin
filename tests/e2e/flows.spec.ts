import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { ask, upload, wipe } from "./helpers";

test.beforeEach(async ({ request }) => wipe(request));

test("add a document, read its summary, ask, and check the source", async ({ page }) => {
  await page.goto("/documents");
  await expect(page.getByRole("heading", { name: "Start with the document you worry about most." })).toBeVisible();
  await page.getByRole("button", { name: "Add a document" }).first().click();
  await page.locator("#file-input").setInputFiles("tests/fixtures/Business insurance policy.pdf");
  await expect(page.getByRole("heading", { name: "This looks like an insurance policy. Right?" })).toBeVisible();
  await page.getByRole("button", { name: "Yes" }).click();
  await page.getByRole("button", { name: "Add this document" }).click();

  await expect(page).toHaveURL(/\/documents\/[a-z0-9-]+$/);
  await expect(page.getByText("In short")).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText("What's inside")).toBeVisible();

  await page.getByRole("button", { name: /^Source: Page \d+/ }).first().click();
  await expect(page.getByRole("dialog").locator("mark.quote")).toBeVisible();
  await page.keyboard.press("Escape");

  await page.getByRole("link", { name: "Ask about this" }).click();
  await ask(page, "Am I covered if a power cut spoils refrigerated stock?");
  await expect(page.getByText("From your documents")).toBeVisible();
  await page.getByRole("button", { name: /^Source:/ }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator("mark.quote")).toContainText(/refrigerated stock/i);
  await dialog.getByRole("button", { name: "Explain in plain words" }).click();
  await expect(dialog.getByText("General explanation · not from your documents")).toBeVisible();
  await page.keyboard.press("Escape");

  await ask(page, "Is my delivery van covered?");
  await expect(page.getByText("I couldn't find this in your documents.")).toBeVisible();
  await expect(page.getByText("What I searched")).toBeVisible();
});

test("add a change to a document, and get told when a scan can't be read", async ({ page, request }) => {
  const lease = await upload(request, "Shop lease 14 Mill Street.pdf", "lease", { title: "Shop lease" });
  await page.goto(`/documents/${lease}`);
  await page.getByRole("button", { name: "More actions" }).click();
  await page.getByRole("menuitem", { name: "Add a newer copy or change" }).click();
  await page.locator("#file-input").setInputFiles("tests/fixtures/Shop lease side letter.pdf");
  await page.getByText("A change to it", { exact: true }).click();
  await page.getByLabel("What does it change? (optional)").fill("Notice period");
  await page.getByRole("button", { name: "Add this change" }).click();
  await expect(page).toHaveURL(/tab=versions/);
  await expect(page.getByText("Notice period").first()).toBeVisible();
  // The side letter must actually be read (a short letter once failed as a "scan"), and answers must use it.
  await expect(page.getByText("Change · wins where they disagree")).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText("Couldn't read")).toHaveCount(0);
  await page.goto(`/ask?scope=${lease}`);
  await ask(page, "How much notice do I need to give to end the lease?");
  await expect(page.getByText(/the change “Notice period”/)).toBeVisible();

  await page.goto("/documents");
  await page.getByRole("button", { name: "Add a document" }).first().click();
  await page.locator("#file-input").setInputFiles("tests/fixtures/Oven warranty scan.pdf");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Add this document" }).click();
  await expect(page.getByText("I couldn't read this one.")).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText(/looks like a scan/)).toBeVisible();
});

test("spot a newer copy of an existing document", async ({ page, request }) => {
  await upload(request, "Business insurance policy.pdf", "insurance", { title: "Business insurance policy" });
  await page.goto("/documents?add=1");
  await page.locator("#file-input").setInputFiles({ name: "Business insurance policy 2027.pdf", mimeType: "application/pdf", buffer: readFileSync("tests/fixtures/Business insurance policy.pdf") });
  await expect(page.getByText("How does this go with “Business insurance policy”?")).toBeVisible();
  await expect(page.getByRole("radio", { name: /A newer copy/ })).toBeChecked();
});

test("delete a document for good and keep the receipt", async ({ page, request }) => {
  const lease = await upload(request, "Shop lease 14 Mill Street.pdf", "lease", { title: "Shop lease" });
  await page.goto(`/documents/${lease}`);
  await page.getByRole("button", { name: "More actions" }).click();
  await page.getByRole("menuitem", { name: "Delete this lease…" }).click();
  await expect(page.getByRole("button", { name: "Keep it" })).toBeFocused();
  await page.getByRole("button", { name: "Delete this lease" }).click();

  await expect(page).toHaveURL(/\/documents\?deleted=/);
  await expect(page.getByText("“Shop lease” was deleted.", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "View receipt" }).click();
  await expect(page.getByRole("dialog").getByText("“Shop lease” is gone.")).toBeVisible();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page.getByRole("heading", { name: "Start with the document you worry about most." })).toBeVisible();

  await page.goto("/data");
  await expect(page.getByRole("button", { name: /Shop lease/ })).toBeVisible();
});

test("Word documents are read and answered from", async ({ page, request }) => {
  await upload(request, "Staff handbook.docx", "handbook", { title: "Staff handbook" });
  await page.goto("/ask");
  await ask(page, "How many days of paid holiday do full-time staff get?");
  await expect(page.getByText(/28 days of paid holiday/)).toBeVisible();
  await expect(page.getByRole("button", { name: /^Source: Staff handbook/ }).first()).toBeVisible();
});

test("download your data as one zip", async ({ page, request }) => {
  await upload(request, "Shop lease 14 Mill Street.pdf", "lease", { title: "Shop lease" });
  await page.goto("/data");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Download" }).click()]);
  expect(download.suggestedFilename()).toMatch(/^margin-data-\d{4}-\d{2}-\d{2}\.zip$/);
  const { unzipSync, strFromU8 } = await import("fflate");
  const files = unzipSync(readFileSync(await download.path()));
  expect(Object.keys(files)).toContain("files/1. Shop lease/v1 Shop lease 14 Mill Street.pdf");
  const data = JSON.parse(strFromU8(files["margin-data.json"]));
  expect(data.documents[0].title).toBe("Shop lease");
});

test("after the daily export limit, the data page explains instead of downloading", async ({ page, request }) => {
  for (let i = 0; i < 10; i++) expect((await request.get("/api/account/export", { maxRedirects: 0 })).status()).toBe(200);
  await page.goto("/data");
  await expect(page.getByRole("button", { name: "Available tomorrow" })).toBeDisabled();
  await expect(page.getByRole("status")).toContainText(/You.ve downloaded your data 10 times in the last day/);
  // A stale link or a second tab still lands back here with the note, not a JSON error.
  await page.goto("/api/account/export");
  await expect(page).toHaveURL(/\/data\?limit=export$/);
  await expect(page.getByRole("status")).toContainText(/You.ve downloaded your data 10 times in the last day/);
});
