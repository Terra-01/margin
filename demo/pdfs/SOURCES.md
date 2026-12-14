# Demo PDFs: data centers and water

Three public US government PDFs, downloaded straight from the agency sites (congress.gov, energy.gov). They are all text PDFs, not scans: `pdftotext` pulls their full text. They are all under 50 pages and 4 MB.

Every quote below was checked by a script. Each one appears word for word in the `pdftotext` text of the PDF page shown, once whitespace is normalised. Page numbers are given two ways:
- **PDF p.**: the 1-based page index in the file.
- **printed p.**: the number printed in the page footer.

Some quotes contain curly quotes, curly apostrophes, an en dash (–) or a degree sign (°F). These are kept exactly as they appear in the PDF.

---

## 1. Data Centers and Water: Frequently Asked Questions

- **File:** `crs-data-centers-and-water.pdf`
- **Agency:** Congressional Research Service (Library of Congress)
- **Report number:** R49057 (version 5)
- **Date:** July 31, 2026 (the file was created Oct 21, 2026)
- **Official URL:** https://www.congress.gov/crs_external_products/R/PDF/R49057/R49057.5.pdf (landing page: https://www.congress.gov/crs-product/R49057)
- **Pages:** 42
- **Size:** 1,109,541 bytes (1.1 MB)
- **Page offset:** printed page = PDF page − 4. The summary on PDF p.2 has no printed number.

| # | Quote | PDF p. | printed p. |
|---|---|---|---|
| 1 | "One study estimates that in 2023, U.S. data centers directly used approximately 17 billion gallons of water, compared with 5.6 billion gallons in 2014." | 7 | 3 |
| 2 | "the International Energy Agency estimates that a 100 megawatt (MW) U.S. data center may directly consume roughly the same amount of water per day as 2,600 households." | 5 | 1 |
| 3 | "As computing demands increase for AI training and inference (inference is when the AI system stops training and starts “doing” or producing output), cooling needs are also increasing." | 7 | 3 |
| 4 | "Data centers generally require more water for cooling during the hotter parts of the day and of the year." | 9 | 5 |
| 5 | "Further reductions in water use can be achieved through operational and management practices, such as elevating setpoint temperatures (the target temperature that a thermostat or control system aims to maintain)." | 8 | 4 |
| 6 | "a 2026 study found that 66 data centers were completed or under construction in Central Arizona." | 15 | 11 |
| 7 | "All of these municipalities receive a significant portion of their water supplies from the federally managed Colorado River, through the Central Arizona Project." | 15 | 11 |
| 8 | "the timing of peak water demand for data centers (e.g., hot days) may also be a factor if it occurs simultaneously to other users’ peak demands, or when supplies are particularly constrained." | 14 | 10 |
| 9 | "As of 2025, U.S. data centers relied on municipal water systems, so-called public water systems, for an estimated 97% of their on-site water needs, according to one analysis." | 8 | 4 |
| 10 | "Data center water use is difficult to quantify comprehensively, and understanding of its potential effects on local water resources is evolving." | 5 | 1 |

---

## 2. Data Centers and Their Energy Consumption: Frequently Asked Questions

- **File:** `crs-data-centers-energy.pdf`
- **Agency:** Congressional Research Service (Library of Congress)
- **Report number:** R48646 (version 8)
- **Date:** Updated May 12, 2026
- **Official URL:** https://www.congress.gov/crs_external_products/R/PDF/R48646/R48646.8.pdf (landing page: https://www.congress.gov/crs-product/R48646)
- **Pages:** 20
- **Size:** 821,288 bytes (0.8 MB)
- **Page offset:** printed page = PDF page − 3.

| # | Quote | PDF p. | printed p. |
|---|---|---|---|
| 1 | "Some projections show that data center energy consumption could double or triple by 2028." (also in the summary on PDF p.2) | 4 | 1 |
| 2 | "In a separate analysis, in 2024, EPRI estimated that AI consumed 10% to 20% of data center energy." | 6 | 3 |
| 3 | "The cooling systems could account for another 38% to 40% of electricity consumption in a data center." | 7 | 4 |
| 4 | "A report released in April 2025 estimated that training a specific large AI model required a total power draw of 25.3 MW and that the power required to train these models could double annually." | 7 | 4 |
| 5 | "A study by the International Energy Agency estimates, for illustration, that a 100 MW U.S. data center may consume roughly 2 million liters (roughly 530,000 gallons) per day, averaged across the various cooling strategies, with 725,000 liters (roughly 190,000 gallons) per day consumed on site, or a little less than 40%." | 11 | 8 |
| 6 | "The water evaporates to provide cooling and must constantly be replenished." | 11 | 8 |
| 7 | "that nearly 30% of the city’s water consumption was attributable to Google data centers, which had tripled water consumption over a five-year period." (The sentence begins "A city in Oregon reported" at the bottom of PDF p.11 and carries over to p.12. The quoted part is entirely on p.12.) | 12 | 9 |

---

## 3. Best Practices Guide for Energy-Efficient Data Center Design

- **File:** `doe-data-center-best-practices.pdf`
- **Agency:** U.S. Department of Energy, Federal Energy Management Program (FEMP). Written by the National Renewable Energy Laboratory (NREL): O. Van Geet and D. Sickinger.
- **Report number:** DOE/GO-102024-6283
- **Date:** Revised July 2024
- **Official URL:** https://www.energy.gov/sites/default/files/2024-07/best-practice-guide-data-center-design.pdf
- **Pages:** 48
- **Size:** 1,428,000 bytes (1.4 MB)
- **Page offset:** printed page = PDF page − 9.

| # | Quote | PDF p. | printed p. |
|---|---|---|---|
| 1 | "Reject as much remaining heat to dry coolers as possible – water savings reflected in data center metric Water Usage Effectiveness (WUE)." | 10 | 1 |
| 2 | "Free cooling is usually best suited for climates that have wet bulb temperatures lower than 55°F for 3,000 or more hours per year." | 28 | 19 |
| 3 | "Many data centers in cool climates use only water-side economizer cooling and no chillers." | 28 | 19 |
| 4 | "Liquid cooling can serve higher heat densities and be much more efficient than traditional air cooling, as water flow is a much more efficient method of transporting heat." | 28 | 19 |
| 5 | "Higher ASHRAE W-classes (see section below) may allow the use of dry coolers to reject heat to atmosphere saving even more energy and water." | 29 | 20 |
| 6 | "Heat reuse enables water savings and offsetting fossil fuel used for heating, and this is why it appears in the Key Steps to Sustainable Data Centers after energy efficiency." | 37 | 28 |
| 7 | "This metric has units of liters/kilowatt-hour (L/kWh)." (WUE) | 39 | 30 |

---

## Considered but not used

- **GAO-25-107172**, *Artificial Intelligence: Generative AI's Environmental and Human Effects* (April 2025). gao.gov answered automated downloads with HTTP 403. I did not try to get around the block, so I have not checked this file. Official URL: https://www.gao.gov/assets/gao-25-107172.pdf. To use it, download it in a browser and check the page count before adding it.
- **LBNL**, *2024 United States Data Center Energy Usage Report* (LBNL-2001637). eta-publications.lbl.gov returned 403 to automated downloads. The report is also far longer than 50 pages.
- **EPA**, *Water Reuse Action Plan 2.0* booklet (2026, 18 pages): https://www.epa.gov/system/files/documents/2026-04/wrap-2.0-booklet.pdf. Two of its pages are about AI and data center water reuse; for example, over 745 million gallons of recycled water cooled Loudoun County data centers in 2025. The rest covers other industries, and it uses political framing, so I left it out.
- **CRS In Focus IF12899**, *Data Centers and Cloud Computing* (3 pages). It does not mention water.
