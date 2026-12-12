# Client content approval register

Everything below is on the staging build but **must be approved by Tenex before launch**. Copy was written from the services Tenex supplied. Nothing here invents projects, figures, licences, response times, warranties or equipment specifications.

Status key: **Supplied** (from Tenex, needs final sign-off) · **Draft** (written by the developer, needs approval) · **Missing** (not supplied; feature hidden)

## Company details (`src/config/company.ts`)

| Item | Value | Status |
|---|---|---|
| Name | Tenex Engineering Limited | Supplied |
| Address | ICD Gate A, off Mombasa Road, Nairobi, Kenya | Supplied |
| Postal | P.O. Box 8586–00100, Nairobi | Supplied |
| Phone | +254 722 470 949 | Supplied |
| WhatsApp | same number | **Confirm it is on WhatsApp** |
| Email | info@tenexeng.co.ke | Supplied |
| Map link | address search only | **Missing:** verified Google Business Profile link |
| Opening hours, service area | not published | **Missing** |

## Service pages (`src/data/services.ts`)

For each of the seven services, Tenex should confirm or correct: the scope list ("What we do"), who it's for, the process steps, the after-installation line, and the FAQ answers.

| Page | Items to check especially | Status |
|---|---|---|
| Electrical installation | Scope: wiring for new buildings and fit-outs; rewiring; distribution boards and protection; lighting and power; testing | Draft |
| Lift procurement and installation | Scope includes "electrical supply to the lift"; five-step process | Draft |
| Lift maintenance | Scope: servicing, inspection, repairs, parts advice. "Do you maintain lifts you did not install?" is answered non-committally until Tenex decides | Draft |
| Generators | Scope includes servicing | Draft |
| Solar PV | Scope includes roof assessment and maintenance | Draft |
| Solar water heating | Scope includes plumbing connection; "Homes" listed as a customer type | Draft |
| Electrical engineering projects | Scope: combined work, planning and drawings, upgrades, site assessments | Draft |

## About page (`src/pages/about.astro`)

| Item | Status |
|---|---|
| "Who we are" paragraph | Draft |
| "How we deliver a job" (reuses the approved homepage steps) | Draft |
| "Safety and quality": "done by trained engineers, planned before it starts and tested before handover" | **Draft, confirm it is true as written** |
| Manufacturers: KONE (lifts), Cummins and Perkins (generators) | Owner confirmed written agreements 12 Dec 2026. **Keep copies on file.** No logos until each brand's rules are checked |

## Licences (`src/data/licences.ts`)

| Item | Status |
|---|---|
| EPRA licence(s): number, class, expiry, document | **Missing.** Component built, renders nothing |
| NCA registration: number, category, expiry, document | **Missing.** Component built, renders nothing |

Regulated services should not be advertised at launch until the matching licence is verified.

## Not published

| Item | Status |
|---|---|
| Reviews / testimonials | **Missing.** Not on the site |
| Projects | **Missing.** Data model only (`src/data/projects.ts`); no route, link or sitemap entry |

## Legal pages

| Item | Status |
|---|---|
| Privacy policy | Draft. Describes what the site actually does today (no analytics, no cookies, enquiries sent by the visitor via WhatsApp or email). **Needs: retention period, legal review, ODPC registration check.** Must be updated when the server-side form goes live |
| Terms of use | Draft, needs legal review |
| "Draft" notice on both pages | Shown until `legalApproved` is set to `true` in `company.ts` |

## Illustrations

All illustrations are the existing approved set. New pages reuse them; no new artwork was generated. Descriptions (alt text) are in `src/data/services.ts` and the page files.
