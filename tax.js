'use strict';

(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CaLtt = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const TAX_YEAR = 2026;
  const MAX_PRICE = 100000000;

  const JURISDICTIONS = Object.freeze([
    { id: 'on-toronto', province: 'ON', city: 'Toronto', doubleTax: true },
    { id: 'on', province: 'ON', city: null, doubleTax: false },
    { id: 'bc', province: 'BC', city: null, doubleTax: false },
    { id: 'qc-montreal', province: 'QC', city: 'Montréal', doubleTax: false },
    { id: 'qc', province: 'QC', city: null, doubleTax: false }
  ]);

  const ON_PROVINCIAL_BRACKETS = Object.freeze([
    [0, 55000, 0.005],
    [55000, 250000, 0.01],
    [250000, 400000, 0.015],
    [400000, 2000000, 0.02],
    [2000000, Infinity, 0.025]
  ]);

  // Effective April 1, 2026 for Toronto 1-2 single-family residential properties
  const TORONTO_MUNICIPAL_BRACKETS = Object.freeze([
    [0, 55000, 0.005],
    [55000, 250000, 0.01],
    [250000, 400000, 0.015],
    [400000, 2000000, 0.02],
    [2000000, 3000000, 0.025],
    [3000000, 4000000, 0.044],
    [4000000, 5000000, 0.0545],
    [5000000, 10000000, 0.065],
    [10000000, 20000000, 0.0755],
    [20000000, Infinity, 0.086]
  ]);

  // British Columbia residential PTT (3% over $2M + 2% further tax over $3M = 5%)
  const BC_BRACKETS = Object.freeze([
    [0, 200000, 0.01],
    [200000, 2000000, 0.02],
    [2000000, 3000000, 0.03],
    [3000000, Infinity, 0.05]
  ]);

  // Quebec 2026 indexed standard brackets
  const QC_STANDARD_BRACKETS = Object.freeze([
    [0, 62900, 0.005],
    [62900, 315000, 0.01],
    [315000, Infinity, 0.015]
  ]);

  // City of Montreal 2026 municipal brackets
  const QC_MONTREAL_BRACKETS = Object.freeze([
    [0, 62900, 0.005],
    [62900, 315000, 0.01],
    [315000, 552300, 0.015],
    [552300, 1104700, 0.02],
    [1104700, 2136500, 0.025],
    [2136500, 3113000, 0.035],
    [3113000, Infinity, 0.04]
  ]);

  function roundCents(value) {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
  }

  function clampAmount(raw) {
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) return 0;
    return Math.min(roundCents(n), MAX_PRICE);
  }

  function computeMarginal(amount, brackets) {
    const rows = [];
    let total = 0;
    for (const [min, max, rate] of brackets) {
      if (amount <= min) break;
      const upper = max === Infinity ? amount : Math.min(amount, max);
      const taxable = roundCents(upper - min);
      if (taxable <= 0) continue;
      const tax = roundCents(taxable * rate);
      total = roundCents(total + tax);
      rows.push({ min, max, rate, taxable, tax });
    }
    return { total, rows };
  }

  function calculateTax(input = {}) {
    const jurisdiction = JURISDICTIONS.some(j => j.id === input.jurisdiction)
      ? input.jurisdiction
      : 'on-toronto';
    const price = clampAmount(input.price);
    const assessmentBase = clampAmount(input.assessmentBase);
    const isFthb = Boolean(input.isFthb);
    const isNewBuild = Boolean(input.isNewBuild);

    if (jurisdiction === 'on') {
      const prov = computeMarginal(price, ON_PROVINCIAL_BRACKETS);
      const rebate = isFthb ? roundCents(Math.min(prov.total, 4000)) : 0;
      const netTax = roundCents(Math.max(0, prov.total - rebate));
      return {
        taxYear: TAX_YEAR,
        jurisdiction,
        province: 'ON',
        price,
        taxBase: price,
        grossTax: prov.total,
        rebate,
        netTax,
        dueAtClosing: netTax,
        rebateTiming: 'closing',
        effectiveRate: price > 0 ? (netTax / price) * 100 : 0,
        sections: [
          {
            id: 'on-provincial',
            gross: prov.total,
            rebate,
            net: netTax,
            rows: prov.rows
          }
        ],
        appliedProgram: rebate > 0 ? 'on-fthb' : null
      };
    }

    if (jurisdiction === 'on-toronto') {
      const prov = computeMarginal(price, ON_PROVINCIAL_BRACKETS);
      const muni = computeMarginal(price, TORONTO_MUNICIPAL_BRACKETS);
      const provRebate = isFthb ? roundCents(Math.min(prov.total, 4000)) : 0;
      const muniRebate = isFthb ? roundCents(Math.min(muni.total, 4475)) : 0;
      const provNet = roundCents(Math.max(0, prov.total - provRebate));
      const muniNet = roundCents(Math.max(0, muni.total - muniRebate));
      const grossTax = roundCents(prov.total + muni.total);
      const rebate = roundCents(provRebate + muniRebate);
      const netTax = roundCents(provNet + muniNet);
      return {
        taxYear: TAX_YEAR,
        jurisdiction,
        province: 'ON',
        price,
        taxBase: price,
        grossTax,
        rebate,
        netTax,
        dueAtClosing: netTax,
        rebateTiming: 'closing',
        effectiveRate: price > 0 ? (netTax / price) * 100 : 0,
        provincial: { gross: prov.total, rebate: provRebate, net: provNet },
        municipal: { gross: muni.total, rebate: muniRebate, net: muniNet },
        sections: [
          {
            id: 'on-provincial',
            gross: prov.total,
            rebate: provRebate,
            net: provNet,
            rows: prov.rows
          },
          {
            id: 'to-municipal',
            gross: muni.total,
            rebate: muniRebate,
            net: muniNet,
            rows: muni.rows
          }
        ],
        appliedProgram: rebate > 0 ? 'on-to-fthb' : null
      };
    }

    if (jurisdiction === 'bc') {
      const bc = computeMarginal(price, BC_BRACKETS);
      let fthbExemption = 0;
      if (isFthb && price > 0) {
        if (price <= 500000) {
          fthbExemption = bc.total;
        } else if (price <= 835000) {
          fthbExemption = Math.min(bc.total, 8000);
        } else if (price < 860000) {
          fthbExemption = roundCents(8000 * ((860000 - price) / 25000));
        }
      }
      let newBuildExemption = 0;
      if (isNewBuild && price > 0) {
        if (price <= 1100000) {
          newBuildExemption = bc.total;
        } else if (price < 1150000) {
          newBuildExemption = roundCents(bc.total * ((1150000 - price) / 50000));
        }
      }
      let rebate = 0;
      let appliedProgram = null;
      if (newBuildExemption > fthbExemption) {
        rebate = newBuildExemption;
        appliedProgram = 'bc-new-build';
      } else if (fthbExemption > 0) {
        rebate = fthbExemption;
        appliedProgram = 'bc-fthb';
      }
      rebate = roundCents(Math.min(bc.total, rebate));
      const netTax = roundCents(Math.max(0, bc.total - rebate));
      return {
        taxYear: TAX_YEAR,
        jurisdiction,
        province: 'BC',
        price,
        taxBase: price,
        grossTax: bc.total,
        rebate,
        netTax,
        dueAtClosing: netTax,
        rebateTiming: 'closing',
        effectiveRate: price > 0 ? (netTax / price) * 100 : 0,
        fthbExemption,
        newBuildExemption,
        bothSelected: isFthb && isNewBuild,
        sections: [
          {
            id: 'bc-ptt',
            gross: bc.total,
            rebate,
            net: netTax,
            rows: bc.rows
          }
        ],
        appliedProgram
      };
    }

    // Quebec (Montréal or standard municipal schedule)
    const isMontreal = jurisdiction === 'qc-montreal';
    const taxBase = roundCents(Math.max(price, assessmentBase));
    const brackets = isMontreal ? QC_MONTREAL_BRACKETS : QC_STANDARD_BRACKETS;
    const qc = computeMarginal(taxBase, brackets);

    // Quebec 2026 Refundable Tax Credit for Home Ownership (effective Jan 1, 2026)
    let rebate = 0;
    if (isFthb && taxBase > 0 && taxBase < 1000000) {
      const basePart = Math.min(qc.total, 5000);
      const extraPart = Math.min(Math.max(qc.total - 5000, 0), 3500) * 0.25;
      const maxCredit = roundCents(basePart + extraPart);
      if (taxBase <= 750000) {
        rebate = maxCredit;
      } else {
        rebate = roundCents(maxCredit * ((1000000 - taxBase) / 250000));
      }
    }
    const netTax = roundCents(Math.max(0, qc.total - rebate));
    return {
      taxYear: TAX_YEAR,
      jurisdiction,
      province: 'QC',
      price,
      taxBase,
      assessmentApplied: assessmentBase > price,
      grossTax: qc.total,
      rebate,
      netTax,
      dueAtClosing: qc.total,
      rebateTiming: rebate > 0 ? 'tax-credit' : 'municipal-bill',
      effectiveRate: taxBase > 0 ? (netTax / taxBase) * 100 : 0,
      sections: [
        {
          id: isMontreal ? 'qc-montreal' : 'qc-standard',
          gross: qc.total,
          rebate,
          net: netTax,
          rows: qc.rows
        }
      ],
      appliedProgram: rebate > 0 ? 'qc-fthb-2026' : null
    };
  }

  return {
    TAX_YEAR,
    MAX_PRICE,
    JURISDICTIONS,
    ON_PROVINCIAL_BRACKETS,
    TORONTO_MUNICIPAL_BRACKETS,
    BC_BRACKETS,
    QC_STANDARD_BRACKETS,
    QC_MONTREAL_BRACKETS,
    roundCents,
    clampAmount,
    computeMarginal,
    calculateTax
  };
});
