'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ca-land-transfer",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "CA",
    "jurisdiction": "CA-ON-TO-BC-QC",
    "taxYear": 2026,
    "effectiveFrom": "2026-04-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Ontario Ministry of Finance, City of Toronto, BC Ministry of Finance, Government of Quebec / City of Montreal / Revenu Quebec",
    "officialUrl": "https://www.ontario.ca/document/land-transfer-tax",
    "checkedAt": "2027-01-01",
    "timeZone": "America/Toronto",
    "sources": [
      "Ontario Land Transfer Tax Act (0.5%-2.5%, FHB rebate up to C$4,000)",
      "City of Toronto MLTT Rates & Fees (effective 2026-04-01 luxury tiers 4.40%-8.60% above C$3M for 1-2 single-family residences; FHB rebate up to C$4,475)",
      "BC Property Transfer Tax Act (1%-5%, FHB exemption up to C$8,000 <= C$835,000 phasing out to C$860,000)",
      "BC Newly Built Home Exemption (100% exempt <= C$1,100,000 phasing out to C$1,150,000; non-stackable with FHB)",
      "Quebec Act respecting duties on transfers of immovables (2026 indexed brackets $62,900/$315,000, Montreal 2026 7-tier schedule up to 4.0%, max(price, adjusted assessment)) & Revenu Quebec 2026 refundable credit (max C$5,875, phase-out $750k-$1M)"
    ],
    "exclusions": [
      "Non-resident / foreign buyer taxes (e.g., ON NRST, BC additional foreign buyer tax)",
      "Custom municipal tiers outside Toronto and Montreal (e.g., >$500k up to 3.0% elsewhere in Quebec)",
      "Legal fees, notary fees, disbursements, and title insurance"
    ],
    "assumptions": [
      "1-2 single-family residential properties; per-tier slice tax rounded HALF_UP to integer CAD cents then summed"
    ]
  },
  "ruleSets": [
    {
      "id": "ca-ltt-2026-apr",
      "from": "2026-04-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ca2026"
    }
  ],
  "format": {
    "currency": "CAD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "jurisdiction",
      "type": "enum",
      "options": [
        "on-toronto",
        "on",
        "bc",
        "qc-montreal",
        "qc"
      ],
      "default": "on-toronto",
      "privacy": "public",
      "required": true
    },
    {
      "id": "price",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "750000",
      "allowGrouping": true,
      "signed": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "assessmentBase",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "0",
      "emptyValue": "0",
      "allowGrouping": true,
      "signed": false,
      "privacy": "public",
      "required": false
    },
    {
      "id": "isFthb",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "isNewBuild",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    }
  ],
  "params": {
    "ca2026": {
      "maxPriceCents": "10000000000",
      "onFthbMaxCents": "400000",
      "toFthbMaxCents": "447500",
      "bcFthbFullCutoffCents": "50000000",
      "bcFthbFlatCutoffCents": "83500000",
      "bcFthbEndCents": "86000000",
      "bcFthbPhaseSpanCents": "2500000",
      "bcFthbMaxCents": "800000",
      "bcNewFullCutoffCents": "110000000",
      "bcNewEndCents": "115000000",
      "bcNewPhaseSpanCents": "5000000",
      "qcBaseCreditCapCents": "500000",
      "qcExtraTierCapCents": "350000",
      "qcExtraRateNum": "25",
      "qcRateDen": "100",
      "qcPhaseStartCents": "75000000",
      "qcPhaseEndCents": "100000000",
      "qcPhaseSpanCents": "25000000",
      "onProvTiers": [
        {
          "upTo": "55000",
          "rateNum": "50"
        },
        {
          "upTo": "250000",
          "rateNum": "100"
        },
        {
          "upTo": "400000",
          "rateNum": "150"
        },
        {
          "upTo": "2000000",
          "rateNum": "200"
        },
        {
          "upTo": null,
          "rateNum": "250"
        }
      ],
      "toMuniTiers": [
        {
          "upTo": "55000",
          "rateNum": "50"
        },
        {
          "upTo": "250000",
          "rateNum": "100"
        },
        {
          "upTo": "400000",
          "rateNum": "150"
        },
        {
          "upTo": "2000000",
          "rateNum": "200"
        },
        {
          "upTo": "3000000",
          "rateNum": "250"
        },
        {
          "upTo": "4000000",
          "rateNum": "440"
        },
        {
          "upTo": "5000000",
          "rateNum": "545"
        },
        {
          "upTo": "10000000",
          "rateNum": "650"
        },
        {
          "upTo": "20000000",
          "rateNum": "755"
        },
        {
          "upTo": null,
          "rateNum": "860"
        }
      ],
      "bcTiers": [
        {
          "upTo": "200000",
          "rateNum": "100"
        },
        {
          "upTo": "2000000",
          "rateNum": "200"
        },
        {
          "upTo": "3000000",
          "rateNum": "300"
        },
        {
          "upTo": null,
          "rateNum": "500"
        }
      ],
      "qcStdTiers": [
        {
          "upTo": "62900",
          "rateNum": "50"
        },
        {
          "upTo": "315000",
          "rateNum": "100"
        },
        {
          "upTo": null,
          "rateNum": "150"
        }
      ],
      "qcMtlTiers": [
        {
          "upTo": "62900",
          "rateNum": "50"
        },
        {
          "upTo": "315000",
          "rateNum": "100"
        },
        {
          "upTo": "552300",
          "rateNum": "150"
        },
        {
          "upTo": "1104700",
          "rateNum": "200"
        },
        {
          "upTo": "2136500",
          "rateNum": "250"
        },
        {
          "upTo": "3113000",
          "rateNum": "350"
        },
        {
          "upTo": null,
          "rateNum": "400"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "checkedPrice",
      "op": "round.clamp",
      "args": [
        "$in.price"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPriceCents",
      "errorField": "price"
    },
    {
      "id": "checkedAssessment",
      "op": "round.clamp",
      "args": [
        "$in.assessmentBase"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPriceCents",
      "errorField": "assessmentBase"
    },
    {
      "id": "isToronto",
      "op": "logic.eq",
      "args": [
        "$in.jurisdiction",
        {
          "literal": "on-toronto"
        }
      ]
    },
    {
      "id": "isOnOnly",
      "op": "logic.eq",
      "args": [
        "$in.jurisdiction",
        {
          "literal": "on"
        }
      ]
    },
    {
      "id": "isBc",
      "op": "logic.eq",
      "args": [
        "$in.jurisdiction",
        {
          "literal": "bc"
        }
      ]
    },
    {
      "id": "isQcMtl",
      "op": "logic.eq",
      "args": [
        "$in.jurisdiction",
        {
          "literal": "qc-montreal"
        }
      ]
    },
    {
      "id": "isQcStd",
      "op": "logic.eq",
      "args": [
        "$in.jurisdiction",
        {
          "literal": "qc"
        }
      ]
    },
    {
      "id": "isQc",
      "op": "logic.or",
      "args": [
        "$n.isQcMtl",
        "$n.isQcStd"
      ]
    },
    {
      "id": "pricePos",
      "op": "logic.gt",
      "args": [
        "$n.checkedPrice",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "onProvTier",
      "op": "tier.progressive",
      "args": [
        "$n.checkedPrice",
        "$p.onProvTiers"
      ],
      "rateDenominator": 10000,
      "thresholdScale": {
        "int": "100"
      },
      "roundAt": "perTier",
      "rounding": "HALF_UP",
      "errorField": "price"
    },
    {
      "id": "toMuniTier",
      "op": "tier.progressive",
      "args": [
        "$n.checkedPrice",
        "$p.toMuniTiers"
      ],
      "rateDenominator": 10000,
      "thresholdScale": {
        "int": "100"
      },
      "roundAt": "perTier",
      "rounding": "HALF_UP",
      "errorField": "price"
    },
    {
      "id": "onProvRebateCap",
      "op": "math.min",
      "args": [
        "$n.onProvTier",
        "$p.onFthbMaxCents"
      ]
    },
    {
      "id": "onProvRebate",
      "op": "logic.if",
      "args": [
        "$in.isFthb",
        "$n.onProvRebateCap",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "onProvNetRaw",
      "op": "math.sub",
      "args": [
        "$n.onProvTier",
        "$n.onProvRebate"
      ]
    },
    {
      "id": "onProvNet",
      "op": "math.max",
      "args": [
        "$n.onProvNetRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "toMuniRebateCap",
      "op": "math.min",
      "args": [
        "$n.toMuniTier",
        "$p.toFthbMaxCents"
      ]
    },
    {
      "id": "toMuniRebate",
      "op": "logic.if",
      "args": [
        "$in.isFthb",
        "$n.toMuniRebateCap",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "toMuniNetRaw",
      "op": "math.sub",
      "args": [
        "$n.toMuniTier",
        "$n.toMuniRebate"
      ]
    },
    {
      "id": "toMuniNet",
      "op": "math.max",
      "args": [
        "$n.toMuniNetRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "toGross",
      "op": "math.add",
      "args": [
        "$n.onProvTier",
        "$n.toMuniTier"
      ]
    },
    {
      "id": "toRebate",
      "op": "math.add",
      "args": [
        "$n.onProvRebate",
        "$n.toMuniRebate"
      ]
    },
    {
      "id": "toNet",
      "op": "math.add",
      "args": [
        "$n.onProvNet",
        "$n.toMuniNet"
      ]
    },
    {
      "id": "toHasRebate",
      "op": "logic.gt",
      "args": [
        "$n.toRebate",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "onHasRebate",
      "op": "logic.gt",
      "args": [
        "$n.onProvRebate",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bcTier",
      "op": "tier.progressive",
      "args": [
        "$n.checkedPrice",
        "$p.bcTiers"
      ],
      "rateDenominator": 10000,
      "thresholdScale": {
        "int": "100"
      },
      "roundAt": "perTier",
      "rounding": "HALF_UP",
      "errorField": "price"
    },
    {
      "id": "bcFthbActive",
      "op": "logic.and",
      "args": [
        "$in.isFthb",
        "$n.pricePos"
      ]
    },
    {
      "id": "bcLe500k",
      "op": "logic.lte",
      "args": [
        "$n.checkedPrice",
        "$p.bcFthbFullCutoffCents"
      ]
    },
    {
      "id": "bcLe835k",
      "op": "logic.lte",
      "args": [
        "$n.checkedPrice",
        "$p.bcFthbFlatCutoffCents"
      ]
    },
    {
      "id": "bcLt860k",
      "op": "logic.lt",
      "args": [
        "$n.checkedPrice",
        "$p.bcFthbEndCents"
      ]
    },
    {
      "id": "bcFthbFlat",
      "op": "math.min",
      "args": [
        "$n.bcTier",
        "$p.bcFthbMaxCents"
      ]
    },
    {
      "id": "bcFthbRemRaw",
      "op": "math.sub",
      "args": [
        "$p.bcFthbEndCents",
        "$n.checkedPrice"
      ]
    },
    {
      "id": "bcFthbRem",
      "op": "math.max",
      "args": [
        "$n.bcFthbRemRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bcFthbPhaseAmt",
      "op": "math.mulDivRound",
      "args": [
        "$p.bcFthbMaxCents",
        "$n.bcFthbRem",
        "$p.bcFthbPhaseSpanCents"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "bcFthbOver835",
      "op": "logic.if",
      "args": [
        "$n.bcLt860k",
        "$n.bcFthbPhaseAmt",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bcFthbOver500",
      "op": "logic.if",
      "args": [
        "$n.bcLe835k",
        "$n.bcFthbFlat",
        "$n.bcFthbOver835"
      ]
    },
    {
      "id": "bcFthbByPrice",
      "op": "logic.if",
      "args": [
        "$n.bcLe500k",
        "$n.bcTier",
        "$n.bcFthbOver500"
      ]
    },
    {
      "id": "bcFthbExemption",
      "op": "logic.if",
      "args": [
        "$n.bcFthbActive",
        "$n.bcFthbByPrice",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bcNewActive",
      "op": "logic.and",
      "args": [
        "$in.isNewBuild",
        "$n.pricePos"
      ]
    },
    {
      "id": "bcLe1100k",
      "op": "logic.lte",
      "args": [
        "$n.checkedPrice",
        "$p.bcNewFullCutoffCents"
      ]
    },
    {
      "id": "bcLt1150k",
      "op": "logic.lt",
      "args": [
        "$n.checkedPrice",
        "$p.bcNewEndCents"
      ]
    },
    {
      "id": "bcNewRemRaw",
      "op": "math.sub",
      "args": [
        "$p.bcNewEndCents",
        "$n.checkedPrice"
      ]
    },
    {
      "id": "bcNewRem",
      "op": "math.max",
      "args": [
        "$n.bcNewRemRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bcNewPhaseAmt",
      "op": "math.mulDivRound",
      "args": [
        "$n.bcTier",
        "$n.bcNewRem",
        "$p.bcNewPhaseSpanCents"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "bcNewOver1100",
      "op": "logic.if",
      "args": [
        "$n.bcLt1150k",
        "$n.bcNewPhaseAmt",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bcNewByPrice",
      "op": "logic.if",
      "args": [
        "$n.bcLe1100k",
        "$n.bcTier",
        "$n.bcNewOver1100"
      ]
    },
    {
      "id": "bcNewBuildExemption",
      "op": "logic.if",
      "args": [
        "$n.bcNewActive",
        "$n.bcNewByPrice",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bcPickNew",
      "op": "logic.gt",
      "args": [
        "$n.bcNewBuildExemption",
        "$n.bcFthbExemption"
      ]
    },
    {
      "id": "bcRebateRaw",
      "op": "logic.if",
      "args": [
        "$n.bcPickNew",
        "$n.bcNewBuildExemption",
        "$n.bcFthbExemption"
      ]
    },
    {
      "id": "bcRebate",
      "op": "math.min",
      "args": [
        "$n.bcTier",
        "$n.bcRebateRaw"
      ]
    },
    {
      "id": "bcNetRaw",
      "op": "math.sub",
      "args": [
        "$n.bcTier",
        "$n.bcRebate"
      ]
    },
    {
      "id": "bcNet",
      "op": "math.max",
      "args": [
        "$n.bcNetRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bcFthbPos",
      "op": "logic.gt",
      "args": [
        "$n.bcFthbExemption",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bcAppliedFthb",
      "op": "logic.if",
      "args": [
        "$n.bcFthbPos",
        {
          "literal": "bc-fthb"
        },
        {
          "literal": "none"
        }
      ]
    },
    {
      "id": "bcAppliedProgram",
      "op": "logic.if",
      "args": [
        "$n.bcPickNew",
        {
          "literal": "bc-new-build"
        },
        "$n.bcAppliedFthb"
      ]
    },
    {
      "id": "bcBothSelected",
      "op": "logic.and",
      "args": [
        "$in.isFthb",
        "$in.isNewBuild"
      ]
    },
    {
      "id": "qcTaxBase",
      "op": "math.max",
      "args": [
        "$n.checkedPrice",
        "$n.checkedAssessment"
      ]
    },
    {
      "id": "qcAssessmentApplied",
      "op": "logic.gt",
      "args": [
        "$n.checkedAssessment",
        "$n.checkedPrice"
      ]
    },
    {
      "id": "qcStdTier",
      "op": "tier.progressive",
      "args": [
        "$n.qcTaxBase",
        "$p.qcStdTiers"
      ],
      "rateDenominator": 10000,
      "thresholdScale": {
        "int": "100"
      },
      "roundAt": "perTier",
      "rounding": "HALF_UP",
      "errorField": "price"
    },
    {
      "id": "qcMtlTier",
      "op": "tier.progressive",
      "args": [
        "$n.qcTaxBase",
        "$p.qcMtlTiers"
      ],
      "rateDenominator": 10000,
      "thresholdScale": {
        "int": "100"
      },
      "roundAt": "perTier",
      "rounding": "HALF_UP",
      "errorField": "price"
    },
    {
      "id": "qcGross",
      "op": "logic.if",
      "args": [
        "$n.isQcMtl",
        "$n.qcMtlTier",
        "$n.qcStdTier"
      ]
    },
    {
      "id": "qcBasePos",
      "op": "logic.gt",
      "args": [
        "$n.qcTaxBase",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "qcBaseLt1M",
      "op": "logic.lt",
      "args": [
        "$n.qcTaxBase",
        "$p.qcPhaseEndCents"
      ]
    },
    {
      "id": "qcCreditEligible",
      "op": "logic.and",
      "args": [
        "$in.isFthb",
        "$n.qcBasePos",
        "$n.qcBaseLt1M"
      ]
    },
    {
      "id": "qcBaseCredit",
      "op": "math.min",
      "args": [
        "$n.qcGross",
        "$p.qcBaseCreditCapCents"
      ]
    },
    {
      "id": "qcOverBaseRaw",
      "op": "math.sub",
      "args": [
        "$n.qcGross",
        "$p.qcBaseCreditCapCents"
      ]
    },
    {
      "id": "qcOverBase",
      "op": "math.max",
      "args": [
        "$n.qcOverBaseRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "qcExtraSlice",
      "op": "math.min",
      "args": [
        "$n.qcOverBase",
        "$p.qcExtraTierCapCents"
      ]
    },
    {
      "id": "qcExtraPart",
      "op": "math.mulDivRound",
      "args": [
        "$n.qcExtraSlice",
        "$p.qcExtraRateNum",
        "$p.qcRateDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "qcMaxCredit",
      "op": "math.add",
      "args": [
        "$n.qcBaseCredit",
        "$n.qcExtraPart"
      ]
    },
    {
      "id": "qcLe750k",
      "op": "logic.lte",
      "args": [
        "$n.qcTaxBase",
        "$p.qcPhaseStartCents"
      ]
    },
    {
      "id": "qcPhaseRemRaw",
      "op": "math.sub",
      "args": [
        "$p.qcPhaseEndCents",
        "$n.qcTaxBase"
      ]
    },
    {
      "id": "qcPhaseRem",
      "op": "math.max",
      "args": [
        "$n.qcPhaseRemRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "qcPhasedCredit",
      "op": "math.mulDivRound",
      "args": [
        "$n.qcMaxCredit",
        "$n.qcPhaseRem",
        "$p.qcPhaseSpanCents"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "qcCreditByBase",
      "op": "logic.if",
      "args": [
        "$n.qcLe750k",
        "$n.qcMaxCredit",
        "$n.qcPhasedCredit"
      ]
    },
    {
      "id": "qcRebate",
      "op": "logic.if",
      "args": [
        "$n.qcCreditEligible",
        "$n.qcCreditByBase",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "qcNetRaw",
      "op": "math.sub",
      "args": [
        "$n.qcGross",
        "$n.qcRebate"
      ]
    },
    {
      "id": "qcNet",
      "op": "math.max",
      "args": [
        "$n.qcNetRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "qcHasRebate",
      "op": "logic.gt",
      "args": [
        "$n.qcRebate",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "taxBaseCents",
      "op": "logic.if",
      "args": [
        "$n.isQc",
        "$n.qcTaxBase",
        "$n.checkedPrice"
      ]
    },
    {
      "id": "grossBcOrQc",
      "op": "logic.if",
      "args": [
        "$n.isBc",
        "$n.bcTier",
        "$n.qcGross"
      ]
    },
    {
      "id": "grossOnOrRest",
      "op": "logic.if",
      "args": [
        "$n.isOnOnly",
        "$n.onProvTier",
        "$n.grossBcOrQc"
      ]
    },
    {
      "id": "grossTaxCents",
      "op": "logic.if",
      "args": [
        "$n.isToronto",
        "$n.toGross",
        "$n.grossOnOrRest"
      ]
    },
    {
      "id": "rebateBcOrQc",
      "op": "logic.if",
      "args": [
        "$n.isBc",
        "$n.bcRebate",
        "$n.qcRebate"
      ]
    },
    {
      "id": "rebateOnOrRest",
      "op": "logic.if",
      "args": [
        "$n.isOnOnly",
        "$n.onProvRebate",
        "$n.rebateBcOrQc"
      ]
    },
    {
      "id": "rebateCents",
      "op": "logic.if",
      "args": [
        "$n.isToronto",
        "$n.toRebate",
        "$n.rebateOnOrRest"
      ]
    },
    {
      "id": "netBcOrQc",
      "op": "logic.if",
      "args": [
        "$n.isBc",
        "$n.bcNet",
        "$n.qcNet"
      ]
    },
    {
      "id": "netOnOrRest",
      "op": "logic.if",
      "args": [
        "$n.isOnOnly",
        "$n.onProvNet",
        "$n.netBcOrQc"
      ]
    },
    {
      "id": "netTaxCents",
      "op": "logic.if",
      "args": [
        "$n.isToronto",
        "$n.toNet",
        "$n.netOnOrRest"
      ]
    },
    {
      "id": "dueAtClosingCents",
      "op": "logic.if",
      "args": [
        "$n.isQc",
        "$n.qcGross",
        "$n.netTaxCents"
      ]
    },
    {
      "id": "qcTiming",
      "op": "logic.if",
      "args": [
        "$n.qcHasRebate",
        {
          "literal": "tax-credit"
        },
        {
          "literal": "municipal-bill"
        }
      ]
    },
    {
      "id": "rebateTiming",
      "op": "logic.if",
      "args": [
        "$n.isQc",
        "$n.qcTiming",
        {
          "literal": "closing"
        }
      ]
    },
    {
      "id": "toAppProg",
      "op": "logic.if",
      "args": [
        "$n.toHasRebate",
        {
          "literal": "on-to-fthb"
        },
        {
          "literal": "none"
        }
      ]
    },
    {
      "id": "onAppProg",
      "op": "logic.if",
      "args": [
        "$n.onHasRebate",
        {
          "literal": "on-fthb"
        },
        {
          "literal": "none"
        }
      ]
    },
    {
      "id": "qcAppProg",
      "op": "logic.if",
      "args": [
        "$n.qcHasRebate",
        {
          "literal": "qc-fthb-2026"
        },
        {
          "literal": "none"
        }
      ]
    },
    {
      "id": "appProgBcOrQc",
      "op": "logic.if",
      "args": [
        "$n.isBc",
        "$n.bcAppliedProgram",
        "$n.qcAppProg"
      ]
    },
    {
      "id": "appProgOnOrRest",
      "op": "logic.if",
      "args": [
        "$n.isOnOnly",
        "$n.onAppProg",
        "$n.appProgBcOrQc"
      ]
    },
    {
      "id": "appliedProgram",
      "op": "logic.if",
      "args": [
        "$n.isToronto",
        "$n.toAppProg",
        "$n.appProgOnOrRest"
      ]
    }
  ],
  "outputs": [
    {
      "id": "taxBaseCents",
      "ref": "$n.taxBaseCents",
      "type": "money",
      "required": true
    },
    {
      "id": "grossTaxCents",
      "ref": "$n.grossTaxCents",
      "type": "money",
      "required": true
    },
    {
      "id": "rebateCents",
      "ref": "$n.rebateCents",
      "type": "money",
      "required": true
    },
    {
      "id": "netTaxCents",
      "ref": "$n.netTaxCents",
      "type": "money",
      "required": true
    },
    {
      "id": "dueAtClosingCents",
      "ref": "$n.dueAtClosingCents",
      "type": "money",
      "required": true
    },
    {
      "id": "rebateTiming",
      "ref": "$n.rebateTiming",
      "type": "text",
      "required": true
    },
    {
      "id": "appliedProgram",
      "ref": "$n.appliedProgram",
      "type": "text",
      "required": true
    },
    {
      "id": "provGrossCents",
      "ref": "$n.onProvTier",
      "type": "money",
      "required": true
    },
    {
      "id": "provRebateCents",
      "ref": "$n.onProvRebate",
      "type": "money",
      "required": true
    },
    {
      "id": "provNetCents",
      "ref": "$n.onProvNet",
      "type": "money",
      "required": true
    },
    {
      "id": "muniGrossCents",
      "ref": "$n.toMuniTier",
      "type": "money",
      "required": true
    },
    {
      "id": "muniRebateCents",
      "ref": "$n.toMuniRebate",
      "type": "money",
      "required": true
    },
    {
      "id": "muniNetCents",
      "ref": "$n.toMuniNet",
      "type": "money",
      "required": true
    },
    {
      "id": "bcFthbExemptionCents",
      "ref": "$n.bcFthbExemption",
      "type": "money",
      "required": true
    },
    {
      "id": "bcNewBuildExemptionCents",
      "ref": "$n.bcNewBuildExemption",
      "type": "money",
      "required": true
    },
    {
      "id": "bcBothSelected",
      "ref": "$n.bcBothSelected",
      "type": "boolean",
      "required": true
    },
    {
      "id": "qcAssessmentApplied",
      "ref": "$n.qcAssessmentApplied",
      "type": "boolean",
      "required": true
    },
    {
      "id": "onProvBreakdown",
      "ref": "$n.onProvTier.breakdown",
      "type": "text",
      "required": true
    },
    {
      "id": "toMuniBreakdown",
      "ref": "$n.toMuniTier.breakdown",
      "type": "text",
      "required": true
    },
    {
      "id": "bcBreakdown",
      "ref": "$n.bcTier.breakdown",
      "type": "text",
      "required": true
    },
    {
      "id": "qcStdBreakdown",
      "ref": "$n.qcStdTier.breakdown",
      "type": "text",
      "required": true
    },
    {
      "id": "qcMtlBreakdown",
      "ref": "$n.qcMtlTier.breakdown",
      "type": "text",
      "required": true
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header",
        "id": "header"
      },
      {
        "type": "quickInputs",
        "id": "inputs"
      },
      {
        "type": "kpi",
        "id": "result"
      },
      {
        "type": "actions",
        "id": "actions"
      },
      {
        "type": "breakdown",
        "id": "breakdown"
      },
      {
        "type": "sources",
        "id": "sources"
      }
    ]
  },
  "privacy": {
    "storage": "local",
    "share": "allowlist",
    "shareFields": [
      "jurisdiction",
      "price",
      "assessmentBase",
      "isFthb",
      "isNewBuild"
    ]
  },
  "oracles": {
    "required": [
      "CA-ON-500K-STD",
      "CA-ON-500K-FTHB",
      "CA-TO-500K-FTHB",
      "CA-TO-750K-DEFAULT",
      "CA-TO-3500K-APR2026-LUXURY",
      "CA-BC-500K-STD",
      "CA-BC-500K-FTHB",
      "CA-BC-847500-FTHB-PHASEOUT",
      "CA-BC-1100K-NEWBUILD-WINS",
      "CA-BC-1125K-NEWBUILD-PHASEOUT",
      "CA-QC-400K-STD-FTHB",
      "CA-QCM-750K-ASSESS-FTHB",
      "CA-QCM-875K-FTHB-PHASEOUT",
      "CA-QCM-1000K-FTHB-ZERO"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
