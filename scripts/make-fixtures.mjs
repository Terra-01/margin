// Generates the sample documents used by the end-to-end tests (tests/fixtures).
import { writeFileSync } from "node:fs";
import { Document, HeadingLevel, Packer, Paragraph } from "docx";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const OUT = "tests/fixtures";

async function pdf(name, pages) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.TimesRoman);
  const bold = await doc.embedFont(StandardFonts.TimesRomanBold);
  for (const page of pages) {
    const p = doc.addPage([595, 842]);
    let y = 780;
    for (const [i, para] of page.entries()) {
      const f = i === 0 ? bold : font;
      const size = i === 0 ? 14 : 11;
      const words = para.split(" ");
      let line = "";
      for (const w of words) {
        const t = line ? `${line} ${w}` : w;
        if (f.widthOfTextAtSize(t, size) > 480) {
          p.drawText(line, { x: 56, y, size, font: f });
          y -= size + 5;
          line = w;
        } else line = t;
      }
      p.drawText(line, { x: 56, y, size, font: f });
      y -= size + 14;
    }
  }
  writeFileSync(`${OUT}/${name}`, await doc.save());
}

const filler = (topic) => `This part of the document sets out general wording about ${topic}. It is included so that the document has realistic length and does not change any of the terms above.`;

await pdf("Business insurance policy.pdf", [
  ["Your policy at a glance", "Policyholder: Rosa Alvarez, trading as Rosa's Bakery.", "Period of insurance: 1 March 2026 to 1 March 2027, both dates inclusive.", "We will write to you before your renewal date."],
  ["The Schedule", "Premises: 14 Mill Street.", "Deductible: $250 each and every claim.", "Spoilage of stock limit: $2,500 any one claim."],
  ["Section 1 - What is insured", "1.1 Business property means the contents, stock and equipment kept at the Premises.", "1.2 Business property does not include money or anything kept away from the Premises.", filler("property")],
  ["Section 3 - Injury to customers", "3.1 We will pay compensation you become legally liable to pay for accidental injury to any person while they are at the Premises.", "3.2 This includes legal costs we agree to in writing.", filler("liability")],
  ["Section 7 - Spoilage of stock", "7.1 In this Section, stock means food, ingredients and packaging held for sale or use in the Business.", "7.3 We will pay for refrigerated stock that spoils because of a failure of the public power supply, up to $2,500 for any one claim.", "7.4 Cover under 7.3 applies only where the supply is interrupted for more than 24 consecutive hours."],
  ["Section 9 - Making a claim", "9.1 You must notify us within 7 days of discovering any loss or damage.", "9.2 Keep any damaged stock, or proof of it, until we have seen it.", filler("claims")],
  ["Section 11 - What is not covered", "We will not pay for loss caused by faults in wiring or equipment you own, including power cuts that start there.", filler("exclusions")],
]);

await pdf("Shop lease 14 Mill Street.pdf", [
  ["2. Term", "2.1 The term of this Lease is ten years from 1 November 2021 to 31 October 2031.", "2.2 Rent is payable monthly in advance."],
  ["8. Repairs", "8.1 The Landlord shall keep the structure, heating and hot water systems in good repair and working order.", "8.3 The Tenant shall keep the interior of the Premises, including shop fittings, clean and in good repair."],
  ["12. Ending this lease", "12.1 The Tenant may end this Lease by giving not less than six months' written notice.", "12.2 Notice must be given to the Landlord at the address in clause 1."],
]);

await pdf("Shop lease side letter.pdf", [
  ["Side letter: Lease of 14 Mill Street", "With effect from 20 November 2026, clause 12.1 of the Lease is varied so that the notice period for the Tenant is three months.", "All other terms of the Lease remain unchanged."],
]);

// A "scan": a page with an image-like rectangle and no text layer.
{
  const doc = await PDFDocument.create();
  const p = doc.addPage([595, 842]);
  p.drawRectangle({ x: 40, y: 40, width: 515, height: 762, color: rgb(0.93, 0.92, 0.9) });
  writeFileSync(`${OUT}/Oven warranty scan.pdf`, await doc.save());
}

const docx = new Document({
  sections: [{
    children: [
      new Paragraph({ text: "Holiday", heading: HeadingLevel.HEADING_1 }),
      new Paragraph("Full-time staff receive 28 days of paid holiday each year, including public holidays. Holiday requests must be made at least two weeks in advance."),
      new Paragraph({ text: "Sick pay", heading: HeadingLevel.HEADING_1 }),
      new Paragraph("Staff who are off sick must tell the manager before their shift starts. Sick pay is paid from the fourth day of absence."),
    ],
  }],
});
writeFileSync(`${OUT}/Staff handbook.docx`, await Packer.toBuffer(docx));
console.log("fixtures written");
