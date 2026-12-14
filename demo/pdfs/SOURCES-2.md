# Demo PDFs, part 2: an older edition and tables

Follows on from `SOURCES.md`. Same rules: every quote was checked by a script against the text of the page shown, after whitespace was normalised. Quotes were checked twice: with `pdftotext`, and with `unpdf` (`extractText(pdf, { mergePages: false })`), which is what Margin's server uses (`src/lib/processing/extract.ts`). Page numbers are given as **PDF p.** (1-based index in the file) and **printed p.** (the number in the footer).

---

## A. Older edition: CRS R48646, version 1 (August 26, 2025)

- **File:** `crs-data-centers-energy-2025-08.pdf`
- **What it is:** the first version of *Data Centers and Their Energy Consumption: Frequently Asked Questions*. The current file, `crs-data-centers-energy.pdf`, is version 8 (updated May 12, 2026).
- **Official URL:** https://www.congress.gov/crs_external_products/R/PDF/R48646/R48646.1.pdf (CRS keeps every version at `R48646.<n>.pdf`; versions 1–8 all return HTTP 200)
- **Pages:** 14. **Size:** 683,895 bytes (0.7 MB). Text PDF (Microsoft Word export).
- **SHA-256:** `d8ab876cb5316862f741ff5dd51df09a8697f5aec94300b0004b04ce8df581ce`
- **Page offset:** printed page = PDF page − 3, the same as version 8. The summary on PDF p.2 has no printed number.

### Facts that differ between the editions

**1. Water use of a 100 MW data center (best for the demo: the number changes)**

Question: *"How much water does a 100 MW data center use?"*

| Edition | Quote | PDF p. | printed p. |
|---|---|---|---|
| Old (v1, Aug 2025) | "A study by the International Energy Agency estimates for illustration that a 100 MW U.S. data center may consume roughly the same amount of water as 2,600 households, accounting only for direct water consumption and averaged across the various cooling strategies." | 11 | 8 |
| New (v8, May 2026) | "A study by the International Energy Agency estimates, for illustration, that a 100 MW U.S. data center may consume roughly 2 million liters (roughly 530,000 gallons) per day, averaged across the various cooling strategies, with 725,000 liters (roughly 190,000 gallons) per day consumed on site, or a little less than 40%." | 11 | 8 |

The summaries differ in the same way. Old, PDF p.2: "a 100-megawatt U.S. data center would consume roughly the same amount of water as 2,600 households". New, PDF p.2: "a 100 megawatt U.S. data center may consume roughly 2 million liters (roughly 530,000 gallons) per day".

**Caveat:** the current water report (`crs-data-centers-and-water.pdf`, PDF p.5) still says a 100 MW data center "may directly consume roughly the same amount of water per day as 2,600 households". If all the current files are loaded, "2,600 households" is a fair answer that cites that report. For a clean scene, load only the energy FAQ, or ask about "the energy FAQ".

**2. Share of U.S. electricity by 2028 (cleanest test: the old number is in no current file)**

Question: *"What share of U.S. electricity could data centers use by 2028?"*

| Edition | Quote | PDF p. | printed p. |
|---|---|---|---|
| Old | "Some projections show that data center energy consumption could double or triple by 2028, accounting for up to 12% of U.S. electricity use." | 4 (also the summary, p.2) | 1 |
| New | "Some projections show that data center energy consumption could double or triple by 2028." | 4 (also the summary, p.2) | 1 |

"12%" appears in none of the three current PDFs. So if an answer says 12%, it came from the old file. The right answer from the new file is that it gives no percentage, only "double or triple".

**3. Water per megawatt-hour (removed in the new edition)**

Question: *"How much water do data centers use per megawatt-hour?"*

- Old, PDF p.12, printed p.9: "estimated that data centers use roughly seven cubic meters of water per megawatt-hour (MWh) of energy." (The sentence begins "One study" on PDF p.11.)
- New: the sentence is gone. No "cubic meters" appear anywhere in v8.

### Older DOE guide: tried, not downloaded

The 2024 DOE guide replaced *Best Practices Guide for Energy-Efficient Data Center Design*, DOE/GO-102010-2956 (NREL/BR-6A4-47201, February 2010; FEMP revised it in March 2011). Its official record is OSTI ID 1218444: https://www.osti.gov/servlets/purl/1218444. None of these routes worked from this machine:
- osti.gov: the connection timed out twice (75 s each). I did not try to get around it.
- The old energy.gov path, `/sites/prod/files/2013/10/f3/eedatacenterbestpractices.pdf`, and the old www1.eere.energy.gov path both return 404.
- nrel.gov does not resolve, because NREL is now nlr.gov. `docs.nlr.gov/docs/fy10osti/47201.pdf` returns 404.

To use it, download it from the OSTI link in a browser, then check it is no more than 50 pages and 4 MB.

---

## B. Tables

For each table, the extraction was checked three ways: `pdftotext -layout`, plain `pdftotext`, and `unpdf` (what Margin stores).

### B1. ASHRAE recommended temperature range (best table for the demo)

- **File:** `doe-data-center-best-practices.pdf`, PDF p.16, printed p.7
- **Title:** "Table 3-1. ASHRAE 2021 Thermal Guidelines for Air Cooling"
- **Question:** *"What temperature should the server inlet air be?"* or *"What's the recommended temperature range for a data center?"*
- **Answer (cells, verbatim):** Recommended, A1 – A4: Dry-Bulb Temp, Degree F "64.4 to 80.6"; Degree C "18 to 27"; Humidity, RH "8% to 70%*". The allowable ranges for A1, A2, A3 and A4 are "59 to 89.6", "50 to 95", "41 to 104" and "41 to 113" °F.
- **unpdf:** each row stays on one line, in order: `Dry-Bulb Temp Degree F 64.4 to 80.6 59 to 89.6 50 to 95 41 to 104 41 to 113` / `Degree C 18 to 27 15 to 32 10 to 35 5 to 40 5 to 45` / `Humidity RH 8% to 70%* 8% to 80%* 8% to 80%* 8% to 85%* 8% to 90%*`. The header line `Recommended Allowable` / `A1 – A4 A1 A2 A3 A4` comes just before. **Readable.** You have to count columns to know that the first range is "Recommended".
- **pdftotext -layout:** the grid is kept, with columns aligned. Readable.
- **plain pdftotext:** every cell goes on its own line. The row labels "Dry-Bulb Temp" and "Humidity" are split off from their values. The values stay in row order, but the link to their columns is lost.
- Supporting prose on the same page: "Facilities should be designed and operated to target the recommended range."

### B2. PUE benchmarks: Standard / Good / Better

- **File:** `doe-data-center-best-practices.pdf`, PDF p.38, printed p.29 (section 8.1)
- **Title:** none. It is a small untitled table placed next to the PUE formula.
- **Question:** *"What's a good PUE for a data center?"*
- **Answer (cells):** Standard "1.6", Good "1.4", Better "1.1". Prose on the same page: "An average data center has a PUE of 1.6; however, several recent super-efficient data centers have been known to achieve a PUE below 1.1."
- **unpdf:** the values survive as `Standard Good Better` / `1.6 1.4 1.1`, but they move to the **bottom of the page**, after the *Source PUE* formula. Read in order, they look like benchmarks for Source PUE, not PUE. The formulas themselves come out as garbage: every letter of a word becomes the same math-italic glyph, so "PUE" becomes `𝑃𝑃𝑃𝑃𝑃𝑃`. **The values are readable but in the wrong place.** The prose sentence is what makes the answer reliable.
- **plain pdftotext:** `Standard` / `1.6` / `Good` / `1.4` / `Better` / `1.1` on separate lines, under the garbled formula. **pdftotext -layout:** the values sit on the same line as `𝑃𝑃𝑃𝑃𝑃𝑃 =`.
- A similar table is on PDF p.41, printed p.32, for cooling system efficiency: Standard "1.1 kW/ton", Good "0.8 kW/ton", Better "0.6 kW/ton". unpdf moves it to the end of the page too, after section 8.8. The prose has 0.8 and 0.6 but not 1.1.

### B3. Bills on data centers and water (wide multi-column table)

- **File:** `crs-data-centers-and-water.pdf`, PDF p.32, printed "CRS-28". The table continues on PDF pp.33–34 (CRS-29, CRS-30).
- **Title:** "Table A-1. Selected Bills on Data Centers and Water Use in the 119th Congress" "(as of July 30, 2026)"
- **Question:** *"Is there a bill that would give a tax credit for water recycling at data centers?"*
- **Answer (row, verbatim):** Legislation No. "H.R. 2940"; Short Title "Advancing Water Reuse Act"; Excerpt "Section 2 authorizes a 30% tax credit of the investment for any qualifying water reuse project, which, as defined by the bill, includes “a project which installs, replaces, or modifies an onsite water recycling system within an industrial, manufacturing, data center, or food processing facility.”"; Agencies "—"; Committee "House Committee on Ways and Means"; Latest Action "Referred to committee (4/17/2025)". (H.R. 6900, the American Affordability Act of 2025, on PDF p.33, has the same 30% credit.)
- **unpdf:** **readable.** Each row comes out in order: bill number, short title, long title and excerpt, agency, committee, then latest action. The cells span several lines, but a row stays together.
- **plain pdftotext:** **scrambled.** "Referred to committee (4/17/2025)" and "House Committee on Ways and Means" come *before* "H.R. 2940". H.R. 5227's long title is printed near the top of the page, about 60 lines away from the "H.R. 5227" label. A chunk cut from this text could pair the wrong bill with the wrong text.
- **pdftotext -layout:** each row stays on its lines, with columns side by side. Readable.

### Not tables

`crs-data-centers-energy.pdf` (v8) and the old v1 have no tables, only "Figure 1. Notional Power Draws of IT Equipment and Infrastructure", a chart. The water report's only table is Table A-1.
