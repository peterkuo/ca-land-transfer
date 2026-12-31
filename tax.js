'use strict';

// Single-engine compatibility adapter backed directly by calculator-kit (BigInt exact math).
// Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
(function (root, factory) {
  const api = factory(root);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CaLtt = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('ca-land-transfer: calc-kit.js and calc-descriptor.js must be loaded before tax.js');
  }

  const engine = CK.createCalculatorEngine(DESC);
  const LAW_META = Object.freeze({
    region: DESC.LAW_META.region,
    taxYear: DESC.LAW_META.taxYear,
    effectiveFrom: DESC.LAW_META.effectiveFrom,
    effectiveTo: DESC.LAW_META.effectiveTo,
    reviewDue: DESC.LAW_META.reviewDue,
    authority: DESC.LAW_META.authority,
    officialUrl: DESC.LAW_META.officialUrl,
    checkedAt: DESC.LAW_META.checkedAt,
    timeZone: DESC.LAW_META.timeZone
  });
  const TAX_YEAR = Number(LAW_META.taxYear) || 2026;
  const MAX_PRICE = Number(BigInt(DESC.params.ca2026.maxPriceCents) / 100n);
  const DEFAULT_EVAL_DATE = LAW_META.effectiveFrom || '2026-04-01';

  const JURISDICTIONS = Object.freeze([
    { id: 'on-toronto', province: 'ON', city: 'Toronto', doubleTax: true },
    { id: 'on', province: 'ON', city: null, doubleTax: false },
    { id: 'bc', province: 'BC', city: null, doubleTax: false },
    { id: 'qc-montreal', province: 'QC', city: 'Montréal', doubleTax: false },
    { id: 'qc', province: 'QC', city: null, doubleTax: false }
  ]);

  function tiersToTuples(tiers) {
    let prev = 0;
    return Object.freeze(tiers.map(t => {
      const upper = t.upTo === null ? Infinity : Number(t.upTo);
      const tuple = Object.freeze([prev, upper, Number(t.rateNum) / 10000]);
      prev = upper;
      return tuple;
    }));
  }

  const ON_PROVINCIAL_BRACKETS = tiersToTuples(DESC.params.ca2026.onProvTiers);
  const TORONTO_MUNICIPAL_BRACKETS = tiersToTuples(DESC.params.ca2026.toMuniTiers);
  const BC_BRACKETS = tiersToTuples(DESC.params.ca2026.bcTiers);
  const QC_STANDARD_BRACKETS = tiersToTuples(DESC.params.ca2026.qcStdTiers);
  const QC_MONTREAL_BRACKETS = tiersToTuples(DESC.params.ca2026.qcMtlTiers);

  function centsToDollars(minor) {
    return Number(minor) / 100;
  }

  function roundCents(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return 0;
    return centsToDollars(CK.roundMajorNumberToMinorBigInt(n, 2, 'HALF_UP'));
  }

  function parseAmountInput(raw, { required = true } = {}) {
    const str = raw === undefined || raw === null ? '' : String(raw);
    const parsed = CK.parseStrictInputNumber(str, {
      digits: 2,
      decimal: '.',
      group: ',',
      allowGrouping: true,
      signed: false,
      min: 0n,
      max: BigInt(DESC.params.ca2026.maxPriceCents)
    });
    if (parsed.status === 'missing' && !required) {
      return { status: 'ok', value: 0n, major: 0 };
    }
    if (parsed.status !== 'ok') return parsed;
    return { status: 'ok', value: parsed.value, major: centsToDollars(parsed.value) };
  }

  function clampAmount(raw) {
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) return 0;
    return Math.min(roundCents(n), MAX_PRICE);
  }

  function mapBreakdown(entries) {
    if (!Array.isArray(entries)) return [];
    const rows = [];
    for (const row of entries) {
      const taxable = typeof row.taxable === 'bigint' ? row.taxable : BigInt(row.taxable);
      if (taxable <= 0n) continue;
      rows.push({
        min: Number(row.from),
        max: row.upTo === null ? Infinity : Number(row.upTo),
        rate: Number(row.rateNum) / 10000,
        taxable: centsToDollars(taxable),
        tax: centsToDollars(typeof row.charge === 'bigint' ? row.charge : BigInt(row.charge))
      });
    }
    return rows;
  }

  function normalizeAmountArg(val, fallback) {
    if (val === undefined) return fallback;
    if (val === null) return '';
    if (typeof val === 'number') {
      if (!Number.isFinite(val)) return 'NaN';
      return String(val);
    }
    return String(val);
  }

  function evaluateStrict(input = {}, options = {}) {
    const evalInput = {
      jurisdiction: input.jurisdiction,
      price: normalizeAmountArg(input.price, ''),
      assessmentBase: normalizeAmountArg(input.assessmentBase, '0'),
      isFthb: Boolean(input.isFthb),
      isNewBuild: Boolean(input.isNewBuild)
    };
    const evalDate = options.evaluationDate !== undefined ? options.evaluationDate : DEFAULT_EVAL_DATE;
    return engine.evaluate(evalInput, { evaluationDate: evalDate });
  }

  function calculateTax(input = {}, options = {}) {
    const res = evaluateStrict(input, options);
    const jur = input?.jurisdiction;
    if (!res || !res.actionsAllowed) {
      return {
        ok: false,
        taxYear: TAX_YEAR,
        jurisdiction: jur,
        errorField: res?.errorField || 'price',
        reason: res?.reason || 'invalid-input',
        grossTax: null,
        rebate: null,
        netTax: null,
        dueAtClosing: null,
        sections: [],
        appliedProgram: null,
        reviewNotice: res?.reviewNotice || null
      };
    }

    const o = res.snapshot.outputs;
    const price = centsToDollars(CK.parseStrictInputNumber(normalizeAmountArg(input.price, ''), {
      digits: 2, decimal: '.', group: ',', allowGrouping: true, signed: false,
      min: 0n, max: BigInt(DESC.params.ca2026.maxPriceCents)
    }).value);
    const taxBase = centsToDollars(o.taxBaseCents);
    const grossTax = centsToDollars(o.grossTaxCents);
    const rebate = centsToDollars(o.rebateCents);
    const netTax = centsToDollars(o.netTaxCents);
    const dueAtClosing = centsToDollars(o.dueAtClosingCents);
    const effectiveRate = taxBase > 0 ? (netTax / taxBase) * 100 : 0;
    const appliedProgram = o.appliedProgram === 'none' ? null : o.appliedProgram;

    if (jur === 'on') {
      return {
        ok: true,
        ruleSetId: res.snapshot.ruleSetId,
        reviewNotice: res.snapshot.reviewNotice,
        taxYear: TAX_YEAR,
        jurisdiction: jur,
        province: 'ON',
        price,
        taxBase,
        grossTax,
        rebate,
        netTax,
        dueAtClosing,
        rebateTiming: o.rebateTiming,
        effectiveRate,
        sections: [{
          id: 'on-provincial',
          gross: centsToDollars(o.provGrossCents),
          rebate: centsToDollars(o.provRebateCents),
          net: centsToDollars(o.provNetCents),
          rows: mapBreakdown(o.onProvBreakdown)
        }],
        appliedProgram
      };
    }

    if (jur === 'on-toronto') {
      const provincial = {
        gross: centsToDollars(o.provGrossCents),
        rebate: centsToDollars(o.provRebateCents),
        net: centsToDollars(o.provNetCents)
      };
      const municipal = {
        gross: centsToDollars(o.muniGrossCents),
        rebate: centsToDollars(o.muniRebateCents),
        net: centsToDollars(o.muniNetCents)
      };
      return {
        ok: true,
        ruleSetId: res.snapshot.ruleSetId,
        reviewNotice: res.snapshot.reviewNotice,
        taxYear: TAX_YEAR,
        jurisdiction: jur,
        province: 'ON',
        price,
        taxBase,
        grossTax,
        rebate,
        netTax,
        dueAtClosing,
        rebateTiming: o.rebateTiming,
        effectiveRate,
        provincial,
        municipal,
        sections: [
          { id: 'on-provincial', ...provincial, rows: mapBreakdown(o.onProvBreakdown) },
          { id: 'to-municipal', ...municipal, rows: mapBreakdown(o.toMuniBreakdown) }
        ],
        appliedProgram
      };
    }

    if (jur === 'bc') {
      return {
        ok: true,
        ruleSetId: res.snapshot.ruleSetId,
        reviewNotice: res.snapshot.reviewNotice,
        taxYear: TAX_YEAR,
        jurisdiction: jur,
        province: 'BC',
        price,
        taxBase,
        grossTax,
        rebate,
        netTax,
        dueAtClosing,
        rebateTiming: o.rebateTiming,
        effectiveRate,
        fthbExemption: centsToDollars(o.bcFthbExemptionCents),
        newBuildExemption: centsToDollars(o.bcNewBuildExemptionCents),
        bothSelected: Boolean(o.bcBothSelected),
        sections: [{ id: 'bc-ptt', gross: grossTax, rebate, net: netTax, rows: mapBreakdown(o.bcBreakdown) }],
        appliedProgram
      };
    }

    const isMontreal = jur === 'qc-montreal';
    return {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      reviewNotice: res.snapshot.reviewNotice,
      taxYear: TAX_YEAR,
      jurisdiction: jur,
      province: 'QC',
      price,
      taxBase,
      assessmentApplied: Boolean(o.qcAssessmentApplied),
      grossTax,
      rebate,
      netTax,
      dueAtClosing,
      rebateTiming: o.rebateTiming,
      effectiveRate,
      sections: [{
        id: isMontreal ? 'qc-montreal' : 'qc-standard',
        gross: grossTax,
        rebate,
        net: netTax,
        rows: mapBreakdown(isMontreal ? o.qcMtlBreakdown : o.qcStdBreakdown)
      }],
      appliedProgram
    };
  }

  return {
    TAX_YEAR,
    MAX_PRICE,
    LAW_META,
    DEFAULT_EVAL_DATE,
    JURISDICTIONS,
    ON_PROVINCIAL_BRACKETS,
    TORONTO_MUNICIPAL_BRACKETS,
    BC_BRACKETS,
    QC_STANDARD_BRACKETS,
    QC_MONTREAL_BRACKETS,
    roundCents,
    parseAmountInput,
    clampAmount,
    evaluateStrict,
    calculateTax,
    engine
  };
});
