# LAW-SPEC: Canada Land Transfer Tax — Ontario, Toronto, BC & Quebec (`ca-land-transfer`)

## 1. Metadata & Effective Window
- **App Slug**: `ca-land-transfer`
- **Jurisdiction**: Canada (CA — Ontario Ministry of Finance, City of Toronto, BC Ministry of Finance, Government of Québec / City of Montréal / Revenu Québec)
- **Statute / Scheme**: Ontario LTT Act (0.5%–2.5%, FHB Rebate C$4,000), Toronto MLTT (incl. 2026-04-01 luxury tiers >$3M, FHB Rebate C$4,475), BC Property Transfer Tax (1%–5%, FHB Exemption up to C$8,000 <= C$835,000 & Newly Built Home Exemption <= C$1,100,000, non-stackable), & Quebec Welcome Tax (2026 indexed baseline 0.5%–1.5%, Montréal 2026 7-tier schedule up to 4.0%, max(price, assessment × factor), & Revenu Québec 2026 refundable credit up to C$5,875). Excludes foreign buyer taxes (NRST / BC additional tax), non-Montréal custom municipal tiers >$500k, legal fees, and title insurance.
- **Active Law Window**: `2026-04-01` to `2026-12-31` (BC thresholds in force since `2024-04-01`; QC 2026 indexed brackets & credit in force since `2026-01-01`; Toronto >$3M luxury schedule in force since `2026-04-01`)
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: CAD (C$); per-tier and final amounts rounded half-up to 2 decimal places (`HALF_UP` to integer cents).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Government of Ontario & City of Toronto | Land Transfer Tax Rates & First-Time Homebuyer Refunds (Ontario C$4,000 / Toronto C$4,475) | https://www.ontario.ca/document/land-transfer-tax |
| S2 | Government of British Columbia | Property Transfer Tax Rates & First Time Home Buyers' Program (C$8,000 Exemption <= C$835,000) | https://www2.gov.bc.ca/gov/content/taxes/property-taxes/property-transfer-tax |
| S3 | City of Toronto | Municipal Land Transfer Tax (MLTT) Rates & Fees (2026-04-01 graduated luxury tiers 4.40%–8.60% above C$3M for 1–2 single-family residences) | https://www.toronto.ca/services-payments/property-taxes-utilities/municipal-land-transfer-tax-mltt/municipal-land-transfer-tax-mltt-rates-and-fees/ |
| S4 | Government of British Columbia | Newly Built Home Exemption (100% exempt <= C$1,100,000; phase-out C$1,100,000–C$1,150,000; non-stackable with FTHB) | https://www2.gov.bc.ca/gov/content/taxes/property-taxes/property-transfer-tax/exemptions/newly-built-home-exemption |
| S5 | Government of Québec / City of Montréal / Revenu Québec | Act respecting duties on transfers of immovables (2026 indexed brackets $62,900/$315,000, Montréal 7-tier schedule up to 4.0%, max(price, adjusted assessment)) & 2026 Refundable Tax Credit for Home Ownership (100% first $5,000 + 25% next $3,500 = max $5,875, phase-out $750k–$1M) | https://montreal.ca/en/how-to/transfer-duties-welcome-tax |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `jurisdiction` | enum | `on-toronto` \| `on` \| `bc` \| `qc-montreal` \| `qc` | `on-toronto` | Jurisdiction (`on-toronto` levies both Ontario LTT and Toronto MLTT). |
| `price` | money (CAD, 2dp) | `0` to `100,000,000.00` | `750000` | Fair market value / purchase price before GST/HST/QST. Reject negative, empty, malformed grouping, scientific notation, or > C$100M. |
| `assessmentBase` | money (CAD, 2dp) | `0` to `100,000,000.00` (optional) | `0` | Quebec only: municipal assessment × comparative factor. Empty treated as `0`. |
| `isFthb` | boolean | `true` \| `false` | `false` | Eligible first-time home buyer. |
| `isNewBuild` | boolean | `true` \| `false` | `false` | BC only: eligible newly built home (non-stackable with `isFthb`; larger exemption applies). |

### 3.2 Core Statutory Constants (2026, S1–S5)
1. **Ontario Provincial LTT (S1)**: `0–55k`: `0.5%`; `55k–250k`: `1.0%`; `250k–400k`: `1.5%` (cum `$4,475`); `400k–2M`: `2.0%`; `>2M`: `2.5%`. FHB max rebate: **`C$4,000`** at closing.
2. **Toronto MLTT (S1, S3)**: `0–55k`: `0.5%`; `55k–250k`: `1.0%`; `250k–400k`: `1.5%`; `400k–2M`: `2.0%`; `2M–3M`: `2.5%`; `3M–4M`: `4.40%`; `4M–5M`: `5.45%`; `5M–10M`: `6.50%`; `10M–20M`: `7.55%`; `>20M`: `8.60%` (effective 2026-04-01, 1–2 single-family residential units). FHB max rebate: **`C$4,475`** at closing (combined `$8,475`).
3. **BC PTT (S2, S4)**: `0–200k`: `1%`; `200k–2M`: `2%`; `2M–3M`: `3%`; `>3M`: `5%` (`3%` + `2%` further residential tax).
   - **FHB Exemption (S2)**: `price <= $500,000` → `gross` (100%); `$500,000 < price <= $835,000` → `min(gross, $8,000)`; `$835,000 < price < $860,000` → `roundHalfUp($8,000 × ($860,000 - price) / $25,000)`; `price >= $860,000` → `$0`.
   - **Newly Built Home Exemption (S4)**: `price <= $1,100,000` → `gross` (100%); `$1,100,000 < price < $1,150,000` → `roundHalfUp(gross × ($1,150,000 - price) / $50,000)`; `price >= $1,150,000` → `$0`.
   - **Non-Stackable Rule**: If both `isFthb` and `isNewBuild` are true, apply `max(fthbExemption, newBuildExemption)` (capped at `gross`).
4. **Quebec Welcome Tax (S5)**:
   - **Tax base**: `taxBase = max(price, assessmentBase)`.
   - **Standard 2026 indexed baseline**: `0–62,900`: `0.5%`; `62,900–315,000`: `1.0%`; `>315,000`: `1.5%` (note: other municipalities may adopt optional higher brackets up to 3.0% above `$500,000`, excluded from standard baseline).
   - **Montréal 2026 municipal schedule**: `0–62,900`: `0.5%`; `62,900–315,000`: `1.0%`; `315,000–552,300`: `1.5%`; `552,300–1,104,700`: `2.0%`; `1,104,700–2,136,500`: `2.5%`; `2,136,500–3,113,000`: `3.5%`; `>3,113,000`: `4.0%`.
   - **Revenu Québec 2026 Refundable Credit (effective 2026-01-01)**: Upfront municipal bill (`dueAtClosing = gross`) is paid in full within 30 days; credit is claimed afterward via tax filing. If `isFthb && taxBase > 0 && taxBase < $1,000,000`:
     `maxCredit = min(gross, $5,000) + roundHalfUp(min(max(gross - $5,000, 0), $3,500) × 0.25)` (max `$5,875`).
     If `taxBase <= $750,000`: `rebate = maxCredit`; else `rebate = roundHalfUp(maxCredit × ($1,000,000 - taxBase) / $250,000)`.

### 3.3 Exact Calculation Algorithm
```text
Round each progressive tier slice tax HALF_UP to integer cents and sum per schedule.
if jurisdiction == 'on':
  gross = onLtt(price); rebate = isFthb ? min(gross, 4000) : 0; dueAtClosing = gross - rebate
elif jurisdiction == 'on-toronto':
  onTax = onLtt(price); toTax = toMltt(price); gross = onTax + toTax
  rebate = isFthb ? (min(onTax, 4000) + min(toTax, 4475)) : 0; dueAtClosing = gross - rebate
elif jurisdiction == 'bc':
  gross = bcPtt(price); fthb = isFthb ? bcFhbExemption(price, gross) : 0
  nb = isNewBuild ? bcNewBuildExemption(price, gross) : 0
  rebate = min(gross, max(fthb, nb)); dueAtClosing = gross - rebate
else: # qc or qc-montreal
  taxBase = max(price, assessmentBase)
  gross = (jurisdiction == 'qc-montreal' ? qcMontreal(taxBase) : qcStandard(taxBase))
  rebate = isFthb ? qcFthbCredit2026(taxBase, gross) : 0
  dueAtClosing = gross # Paid to municipality within 30 days before credit refund
netTax = max(0, gross - rebate)
```

## 4. Independent Ground-Truth Spot Checks (10 Cases)
1. **Case 1 (Ontario non-Toronto C$500,000 non-FHB)**: `on`, `500000`, `isFthb=false` → `4,475 + 100k×2% = C$6,475.00` (S1).
2. **Case 2 (Ontario non-Toronto C$500,000 FHB)**: `on`, `500000`, `isFthb=true` → `6,475 - 4,000 = C$2,475.00` (S1).
3. **Case 3 (Toronto C$500,000 FHB)**: `on-toronto`, `500000`, `isFthb=true` → ON `2,475` + TO `2,000` (`rebate=8,475`) = `C$4,475.00` (S1).
4. **Case 4 (BC C$500,000 non-FHB)**: `bc`, `500000`, `isFthb=false` → `200k×1% + 300k×2% = C$8,000.00` (S2).
5. **Case 5 (BC C$500,000 FHB)**: `bc`, `500000`, `isFthb=true` → `rebate=8,000.00`, `netTax=C$0.00` (S2).
6. **Case 6 (Toronto C$3,500,000 Apr 2026 luxury)**: `on-toronto`, `3500000`, `isFthb=false` → ON `73,975.00` + TO (`61,475 + 500k×4.40% = 83,475.00`) = `C$157,450.00` (S1, S3).
7. **Case 7 (BC C$847,500 FHB midpoint phase-out)**: `bc`, `847500`, `isFthb=true` → gross `14,950.00`, rebate `8,000 × 12,500/25,000 = 4,000.00`, net `C$10,950.00` (S2).
8. **Case 8 (BC C$1,100,000 both FHB & Newly Built)**: `bc`, `1100000`, `isFthb=true`, `isNewBuild=true` → gross `20,000.00`, `bc-new-build` wins over FHB (`0`), rebate `20,000.00`, net `C$0.00` (S4).
9. **Case 9 (Montréal C$600,000 with C$750,000 assessment, FHB)**: `qc-montreal`, `600000`, `assessmentBase=750000`, `isFthb=true` → taxBase `750,000`, gross `314.50 + 2,521.00 + 3,559.50 + 3,954.00 = 10,349.00`, `dueAtClosing=10,349.00`, credit `5,000 + 3,500×0.25 = 5,875.00`, net `C$4,474.00` (S5).
10. **Case 10 (Montréal C$875,000 FHB 50% credit phase-out)**: `qc-montreal`, `875000`, `isFthb=true` → gross `10,349 + 125k×2% = 12,849.00`, `dueAtClosing=12,849.00`, credit `5,875 × 125k/250k = 2,937.50`, net `C$9,911.50` (S5).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Canada 2026 Ontario LTT, Toronto MLTT, and BC PTT brackets & FHB rebates ($4,000/$4,475/$8,000) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 spot checks (tax.js implements 2026 ON LTT, Toronto MLTT, BC PTT and FHB rebates identically); upgraded to R0-VERIFIED. | S1, S2 |
| 2027-01-01 | batch-4-ca-land-transfer | `verified-enacted-in-force` | Supplemented LAW-SPEC.md with previously omitted in-scope statutory schemes verified against official sources (zero feature removal): Toronto Apr 2026 luxury MLTT tiers (S3), BC Newly Built Home Exemption $1.1M–$1.15M non-stackable (S4), and Quebec 2026 indexed welcome tax, Montréal 7-tier schedule, assessment base & Revenu Québec $5,875 refundable credit (S5). Expanded to 10 independent spot checks; matches 2026 in-force rates. | S1, S2, S3, S4, S5 |
