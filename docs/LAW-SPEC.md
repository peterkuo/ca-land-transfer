# LAW-SPEC: Canada Land Transfer Tax — Ontario, Toronto & BC (`ca-land-transfer`)

## 1. Metadata & Effective Window
- **App Slug**: `ca-land-transfer`
- **Jurisdiction**: Canada (CA — Ontario Ministry of Finance, City of Toronto, BC Ministry of Finance)
- **Statute / Scheme**: Ontario LTT Act (0.5%–2.5%, FHB Rebate C$4,000), Toronto MLTT (FHB Rebate C$4,475), & BC Property Transfer Tax (1%–5%, FHB Exemption up to C$8,000 <= C$835,000)
- **Active Law Window**: `2024-04-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: CAD (C$); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Government of Ontario & City of Toronto | Land Transfer Tax Rates & First-Time Homebuyer Refunds (Ontario C$4,000 / Toronto C$4,475) | https://www.ontario.ca/document/land-transfer-tax |
| S2 | Government of British Columbia | Property Transfer Tax Rates & First Time Home Buyers' Program (C$8,000 Exemption <= C$835,000) | https://www2.gov.bc.ca/gov/content/taxes/property-taxes/property-transfer-tax |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `location` | enum | `ON` \| `TORONTO` \| `BC` | `ON` | Jurisdiction (`TORONTO` levies both Ontario LTT and Toronto MLTT). |
| `purchasePriceCad` | number | `> 0` | `500000` | Residential purchase price / fair market value in CAD. |
| `isFirstTimeBuyer` | boolean | `true` \| `false` | `false` | Eligible Canadian citizen/PR first-time home buyer. |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Ontario Provincial LTT (S1)**: `0–55k`: `0.5%`; `55k–250k`: `1.0%`; `250k–400k`: `1.5%` (cum `$4,475`); `400k–2M`: `2.0%`; `>2M`: `2.5%`. FHB max rebate: **`C$4,000`**.
2. **Toronto MLTT (S1)**: Identical brackets up to `$3M` (luxury tiers `4.4%–8.6%` above `$3M`). FHB max rebate: **`C$4,475`**.
3. **BC PTT (S2)**: `0–200k`: `1%`; `200k–2M`: `2%`; `2M–3M`: `3%`; `>3M`: `5%`. FHB exemption: up to **`C$8,000`** for homes `<= C$835,000` (linear phase-out `$835k–$860k`).

### 3.3 Exact Calculation Algorithm
```text
if location == 'ON':
  gross = onLtt(purchasePriceCad); rebate = isFirstTimeBuyer ? min(gross, 4000) : 0
elif location == 'TORONTO':
  onTax = onLtt(purchasePriceCad); toTax = toMltt(purchasePriceCad)
  gross = onTax + toTax
  rebate = isFirstTimeBuyer ? (min(onTax, 4000) + min(toTax, 4475)) : 0
else: # BC
  gross = bcPtt(purchasePriceCad); rebate = isFirstTimeBuyer ? bcFhbExemption(purchasePriceCad, gross) : 0
netTaxCad = round2(gross - rebate)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Ontario non-Toronto C$500,000 non-FHB -> 4,475 + 100k×2% = C$6,475)**: `location=ON, purchasePriceCad=500000, isFirstTimeBuyer=false, netTaxCad=6475` (S1).
2. **Case 2 (Ontario non-Toronto C$500,000 FHB -> 6,475 - 4,000 = C$2,475)**: `location=ON, purchasePriceCad=500000, isFirstTimeBuyer=true, rebate=4000, netTaxCad=2475` (S1).
3. **Case 3 (Toronto C$500,000 FHB -> ON C$2,475 + TO C$2,000 = C$4,475)**: `location=TORONTO, purchasePriceCad=500000, isFirstTimeBuyer=true, rebate=8475, netTaxCad=4475` (S1).
4. **Case 4 (BC C$500,000 non-FHB -> 200k×1% + 300k×2% = C$8,000)**: `location=BC, purchasePriceCad=500000, isFirstTimeBuyer=false, netTaxCad=8000` (S2).
5. **Case 5 (BC C$500,000 FHB <= C$835,000 -> C$8,000 exemption -> C$0)**: `location=BC, purchasePriceCad=500000, isFirstTimeBuyer=true, rebate=8000, netTaxCad=0` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Canada 2026 Ontario LTT, Toronto MLTT, and BC PTT brackets & FHB rebates ($4,000/$4,475/$8,000) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 spot checks (tax.js implements 2026 ON LTT, Toronto MLTT, BC PTT and FHB rebates identically); upgraded to R0-VERIFIED. | S1, S2 |
