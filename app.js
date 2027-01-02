'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'ca-land-transfer.language';
const stateStorageKey = 'ca-land-transfer.state.v1';
const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  jurisdiction: 'on-toronto',
  price: 750000,
  assessmentBase: 0,
  isFthb: false,
  isNewBuild: false
});

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');
const errorBanner = el('errorBanner');
const reviewNoticeBanner = el('reviewNoticeBanner');
let toastTimer = 0;
let undoSnapshot = null;

function hideToast() {
  clearTimeout(toastTimer);
  toast.classList.remove('show');
  undoBtn.hidden = true;
  undoSnapshot = null;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  const hasUndo = typeof options.onUndo === 'function';
  undoSnapshot = hasUndo ? options.onUndo : null;
  undoBtn.hidden = !hasUndo;
  const durationMs = options.durationMs ?? (hasUndo ? 4500 : 1800);
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

undoBtn.onclick = () => {
  const fn = undoSnapshot;
  hideToast();
  if (typeof fn === 'function') fn();
};

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function fmtMoney(amount, lang, decimals = 0) {
  const locale = lang === 'fr' ? 'fr-CA' : 'en-CA';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'CAD',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(amount);
  } catch {
    return '$' + Math.round(amount).toLocaleString('en-CA');
  }
}

function fmtMoneyAuto(amount, lang) {
  const hasCents = Math.abs(amount - Math.round(amount)) >= 0.005;
  return fmtMoney(amount, lang, hasCents ? 2 : 0);
}

function fmtRate(rate, lang) {
  const pct = Number((rate * 100).toFixed(2));
  return lang === 'fr' ? String(pct).replace('.', ',') + ' %' : pct + '%';
}

function tpl(str, vars) {
  return String(str).replace(/\{(\w+)\}/g, (_, k) => (Object.hasOwn(vars, k) ? vars[k] : ''));
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}

const releaseTag = el('releaseTag');
if (releaseTag) releaseTag.textContent = RELEASE + ' · Beta';
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function sanitizeState(raw) {
  const jurValid = CaLtt.JURISDICTIONS.some(j => j.id === raw?.jurisdiction);
  return {
    schemaVersion: 1,
    jurisdiction: jurValid ? raw.jurisdiction : DEFAULT_STATE.jurisdiction,
    price: CaLtt.clampAmount(raw?.price ?? DEFAULT_STATE.price),
    assessmentBase: CaLtt.clampAmount(raw?.assessmentBase ?? 0),
    isFthb: Boolean(raw?.isFthb),
    isNewBuild: Boolean(raw?.isNewBuild)
  };
}

function loadInitialState() {
  let state = { ...DEFAULT_STATE };
  try {
    const saved = localStorage.getItem(stateStorageKey);
    if (saved) state = sanitizeState(JSON.parse(saved));
  } catch {
    state = { ...DEFAULT_STATE };
  }
  const hash = location.hash.replace(/^#/, '');
  if (hash) {
    const params = new URLSearchParams(hash);
    if (params.has('j') || params.has('p')) {
      state = sanitizeState({
        jurisdiction: params.get('j') || state.jurisdiction,
        price: params.has('p') ? Number(params.get('p')) : state.price,
        assessmentBase: params.has('a') ? Number(params.get('a')) : 0,
        isFthb: params.get('fthb') === '1',
        isNewBuild: params.get('new') === '1'
      });
    }
  }
  return state;
}

let state = loadInitialState();

function formatInputValue(num) {
  if (!num && num !== 0) return '';
  if (num === 0) return '0';
  return num.toLocaleString('en-CA', { maximumFractionDigits: 2 });
}

let priceDraft = formatInputValue(state.price);
let assessDraft = state.assessmentBase ? formatInputValue(state.assessmentBase) : '';

function persistState() {
  try {
    localStorage.setItem(stateStorageKey, JSON.stringify(state));
  } catch {}
}

const priceInput = el('priceInput');
const assessmentInput = el('assessmentInput');
const priceError = el('priceError');
const assessError = el('assessError');
const retractedNotice = el('retractedNotice');
const fthbCheck = el('fthb');
const newBuildCheck = el('newBuild');
const qcAssessWrap = el('qcAssessWrap');
const newBuildWrap = el('newBuildWrap');
const shareBtn = el('shareBtn');
const copyLinkBtn = el('copyLinkBtn');
const jurButtons = [...document.querySelectorAll('#jurisdictionGroup [data-jurisdiction]')];
const presetButtons = [...document.querySelectorAll('#presetRow [data-price]')];

function syncInputsFromState({ forceDrafts = false } = {}) {
  for (const btn of jurButtons) {
    btn.setAttribute('aria-pressed', String(btn.dataset.jurisdiction === state.jurisdiction));
  }
  if (forceDrafts) {
    priceDraft = formatInputValue(state.price);
    assessDraft = state.assessmentBase ? formatInputValue(state.assessmentBase) : '';
  }
  if (document.activeElement !== priceInput || forceDrafts) {
    priceInput.value = priceDraft;
  }
  if (document.activeElement !== assessmentInput || forceDrafts) {
    assessmentInput.value = assessDraft;
  }
  const priceParsed = CaLtt.parseAmountInput(priceDraft, { required: true });
  for (const btn of presetButtons) {
    const active = priceParsed.status === 'ok' && Number(btn.dataset.price) === priceParsed.major;
    btn.setAttribute('aria-pressed', String(active));
  }
  fthbCheck.checked = state.isFthb;
  newBuildCheck.checked = state.isNewBuild;
  const isQc = state.jurisdiction === 'qc' || state.jurisdiction === 'qc-montreal';
  const isBc = state.jurisdiction === 'bc';
  qcAssessWrap.hidden = !isQc;
  newBuildWrap.hidden = !isBc;
}

function sectionTitleKey(id) {
  switch (id) {
    case 'on-provincial': return 'secOnProv';
    case 'to-municipal': return 'secToMuni';
    case 'bc-ptt': return 'secBcPtt';
    case 'qc-montreal': return 'secQcMontreal';
    case 'qc-standard': return 'secQcStandard';
    default: return 'breakdownTitle';
  }
}

function jurisdictionName(id, t) {
  switch (id) {
    case 'on-toronto': return t.jurOnToronto;
    case 'on': return t.jurOn;
    case 'bc': return t.jurBc;
    case 'qc-montreal': return t.jurQcMontreal;
    case 'qc': return t.jurQc;
    default: return id;
  }
}

function buildScenarioUrl() {
  if (location.protocol === 'file:') return '';
  const base = location.origin + location.pathname;
  const params = new URLSearchParams();
  params.set('j', state.jurisdiction);
  params.set('p', String(state.price));
  if (state.assessmentBase > 0 && (state.jurisdiction === 'qc' || state.jurisdiction === 'qc-montreal')) {
    params.set('a', String(state.assessmentBase));
  }
  if (state.isFthb) params.set('fthb', '1');
  if (state.isNewBuild && state.jurisdiction === 'bc') params.set('new', '1');
  return base + '#' + params.toString();
}

function retractOutputs(t, errField) {
  const isPriceErr = errField !== 'assessmentBase';
  priceInput.setAttribute('aria-invalid', String(isPriceErr));
  assessmentInput.setAttribute('aria-invalid', String(errField === 'assessmentBase'));
  priceError.hidden = !isPriceErr;
  priceError.textContent = isPriceErr ? t.invalidPrice : '';
  assessError.hidden = errField !== 'assessmentBase';
  assessError.textContent = errField === 'assessmentBase' ? t.invalidAssessment : '';

  el('resultLabel').textContent = t.resultNetLabel;
  el('netTax').textContent = '—';
  retractedNotice.hidden = false;
  retractedNotice.textContent = t.resultUnavailable;
  el('resultMeta').replaceChildren();
  const subSplit = el('subSplit');
  subSplit.hidden = true;
  subSplit.textContent = '';
  el('breakdownBody').replaceChildren();
  const breakdownBlock = el('breakdownBlock');
  if (breakdownBlock) breakdownBlock.hidden = true;
  el('ruleNote').textContent = '';
  shareBtn.disabled = true;
  copyLinkBtn.disabled = true;
}

function renderCalculation() {
  const code = currentLang();
  const t = messages[code];
  const isQc = state.jurisdiction === 'qc' || state.jurisdiction === 'qc-montreal';
  const effectiveAssess = isQc ? (assessDraft.trim() === '' ? '0' : assessDraft) : '0';

  const priceCheck = CaLtt.parseAmountInput(priceDraft, { required: true });
  if (priceCheck.status !== 'ok') {
    retractOutputs(t, 'price');
    return;
  }
  if (isQc) {
    const assessCheck = CaLtt.parseAmountInput(effectiveAssess, { required: false });
    if (assessCheck.status !== 'ok') {
      retractOutputs(t, 'assessmentBase');
      return;
    }
  }

  const res = CaLtt.calculateTax({
    jurisdiction: state.jurisdiction,
    price: priceDraft,
    assessmentBase: effectiveAssess,
    isFthb: state.isFthb,
    isNewBuild: state.isNewBuild
  });

  if (!res.ok) {
    retractOutputs(t, res.errorField);
    return;
  }

  priceInput.setAttribute('aria-invalid', 'false');
  assessmentInput.setAttribute('aria-invalid', 'false');
  priceError.hidden = true;
  priceError.textContent = '';
  assessError.hidden = true;
  assessError.textContent = '';
  retractedNotice.hidden = true;
  retractedNotice.textContent = '';
  shareBtn.disabled = false;
  copyLinkBtn.disabled = false;
  const breakdownBlock = el('breakdownBlock');
  if (breakdownBlock) breakdownBlock.hidden = false;

  const isQcCredit = res.province === 'QC' && res.rebate > 0;
  el('resultLabel').textContent = isQcCredit ? t.resultMunicipalLabel : t.resultNetLabel;
  el('netTax').textContent = fmtMoneyAuto(isQcCredit ? res.dueAtClosing : res.netTax, code);

  const meta = el('resultMeta');
  meta.replaceChildren();
  const rateSpan = document.createElement('span');
  const effRate = (res.taxBase > 0 ? ((isQcCredit ? res.dueAtClosing : res.netTax) / res.taxBase) * 100 : 0).toFixed(2);
  rateSpan.textContent = tpl(t.effectiveRate, { rate: code === 'fr' ? effRate.replace('.', ',') : effRate });
  const grossSpan = document.createElement('span');
  grossSpan.textContent = tpl(t.grossLabel, { amount: fmtMoneyAuto(res.grossTax, code) });
  meta.append(rateSpan, grossSpan);

  if (res.rebate > 0) {
    const rebSpan = document.createElement('span');
    rebSpan.className = 'rebate-chip';
    rebSpan.textContent = tpl(isQcCredit ? t.creditLabel : t.rebateLabel, { amount: fmtMoneyAuto(res.rebate, code) });
    meta.append(rebSpan);
  }

  const subSplit = el('subSplit');
  if (res.jurisdiction === 'on-toronto') {
    subSplit.hidden = false;
    subSplit.textContent = tpl(t.torontoSplit, {
      prov: fmtMoneyAuto(res.provincial.net, code),
      muni: fmtMoneyAuto(res.municipal.net, code)
    });
  } else if (isQcCredit) {
    subSplit.hidden = false;
    subSplit.textContent = tpl(t.netAfterCredit, { amount: fmtMoneyAuto(res.netTax, code) });
  } else {
    subSplit.hidden = true;
    subSplit.textContent = '';
  }

  const body = el('breakdownBody');
  body.replaceChildren();
  for (const sec of res.sections) {
    const wrap = document.createElement('div');
    wrap.className = 'ledger-section';
    const title = document.createElement('div');
    title.className = 'ledger-title';
    title.textContent = t[sectionTitleKey(sec.id)];
    wrap.append(title);

    const table = document.createElement('table');
    table.className = 'ledger-table';
    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    for (const hKey of ['colTier', 'colRate', 'colTaxable', 'colTax']) {
      const th = document.createElement('th');
      th.textContent = t[hKey];
      headRow.append(th);
    }
    thead.append(headRow);
    table.append(thead);

    const tbody = document.createElement('tbody');
    if (sec.rows.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 4;
      td.textContent = fmtMoneyAuto(0, code);
      tr.append(td);
      tbody.append(tr);
    } else {
      for (const row of sec.rows) {
        const tr = document.createElement('tr');
        const tdTier = document.createElement('td');
        if (row.min === 0) {
          tdTier.textContent = tpl(t.tierUpTo, { max: fmtMoney(row.max, code, 0) });
        } else if (row.max === Infinity) {
          tdTier.textContent = tpl(t.tierOver, { min: fmtMoney(row.min, code, 0) });
        } else {
          tdTier.textContent = tpl(t.tierRange, { min: fmtMoney(row.min, code, 0), max: fmtMoney(row.max, code, 0) });
        }
        const tdRate = document.createElement('td');
        tdRate.textContent = fmtRate(row.rate, code);
        const tdTaxable = document.createElement('td');
        tdTaxable.textContent = fmtMoneyAuto(row.taxable, code);
        const tdTax = document.createElement('td');
        tdTax.textContent = fmtMoneyAuto(row.tax, code);
        tr.append(tdTier, tdRate, tdTaxable, tdTax);
        tbody.append(tr);
      }
    }

    if (sec.rebate > 0) {
      const trGross = document.createElement('tr');
      trGross.className = 'summary-row';
      const tdLabel = document.createElement('td');
      tdLabel.colSpan = 3;
      tdLabel.textContent = t.subtotalLine;
      const tdVal = document.createElement('td');
      tdVal.textContent = fmtMoneyAuto(sec.gross, code);
      trGross.append(tdLabel, tdVal);
      tbody.append(trGross);

      const trReb = document.createElement('tr');
      trReb.className = 'rebate-row';
      const tdRebL = document.createElement('td');
      tdRebL.colSpan = 3;
      tdRebL.textContent = isQcCredit ? t.creditLine : t.rebateLine;
      const tdRebV = document.createElement('td');
      tdRebV.textContent = '−' + fmtMoneyAuto(sec.rebate, code);
      trReb.append(tdRebL, tdRebV);
      tbody.append(trReb);
    }

    const trNet = document.createElement('tr');
    trNet.className = 'summary-row';
    const tdNetL = document.createElement('td');
    tdNetL.colSpan = 3;
    tdNetL.textContent = t.netLine;
    const tdNetV = document.createElement('td');
    tdNetV.textContent = fmtMoneyAuto(sec.net, code);
    trNet.append(tdNetL, tdNetV);
    tbody.append(trNet);

    table.append(tbody);
    wrap.append(table);
    body.append(wrap);
  }

  const noteEl = el('ruleNote');
  if (state.jurisdiction === 'on-toronto') noteEl.textContent = t.noteOnToronto;
  else if (state.jurisdiction === 'on') noteEl.textContent = t.noteOn;
  else if (state.jurisdiction === 'bc') {
    if (res.bothSelected) {
      noteEl.textContent = tpl(t.noteBcBoth, { amount: fmtMoneyAuto(res.rebate, code) });
    } else if (state.isNewBuild) {
      noteEl.textContent = t.noteBcNewBuild;
    } else if (state.isFthb) {
      noteEl.textContent = t.noteBcFthb;
    } else {
      noteEl.textContent = t.noteBcStandard;
    }
  } else if (state.jurisdiction === 'qc-montreal') {
    noteEl.textContent = t.noteQcMontreal;
  } else {
    noteEl.textContent = t.noteQcStandard;
  }
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = t.appTitle;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', t.metaDescription);
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'ca-land-transfer', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  if (reviewNoticeBanner && CaLtt.LAW_META?.reviewDue) {
    const todayIso = new Date().toISOString().slice(0, 10);
    const overdue = todayIso > CaLtt.LAW_META.reviewDue;
    reviewNoticeBanner.hidden = !overdue;
    reviewNoticeBanner.textContent = overdue ? tpl(t.reviewDueBanner, { date: CaLtt.LAW_META.reviewDue }) : '';
  }
  syncInputsFromState();
  renderCalculation();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

for (const btn of jurButtons) {
  btn.addEventListener('click', () => {
    state = sanitizeState({ ...state, jurisdiction: btn.dataset.jurisdiction });
    persistState();
    syncInputsFromState();
    renderCalculation();
  });
}

for (const btn of presetButtons) {
  btn.addEventListener('click', () => {
    state = sanitizeState({ ...state, price: Number(btn.dataset.price) });
    priceDraft = formatInputValue(state.price);
    persistState();
    syncInputsFromState({ forceDrafts: false });
    priceInput.value = priceDraft;
    renderCalculation();
  });
}

priceInput.addEventListener('input', () => {
  priceDraft = priceInput.value;
  const parsed = CaLtt.parseAmountInput(priceDraft, { required: true });
  if (parsed.status === 'ok') {
    state = sanitizeState({ ...state, price: parsed.major });
    persistState();
  }
  for (const btn of presetButtons) {
    const active = parsed.status === 'ok' && Number(btn.dataset.price) === parsed.major;
    btn.setAttribute('aria-pressed', String(active));
  }
  renderCalculation();
});

priceInput.addEventListener('blur', () => {
  const parsed = CaLtt.parseAmountInput(priceInput.value, { required: true });
  if (parsed.status === 'ok') {
    priceDraft = formatInputValue(parsed.major);
    priceInput.value = priceDraft;
  }
});

assessmentInput.addEventListener('input', () => {
  assessDraft = assessmentInput.value;
  const parsed = CaLtt.parseAmountInput(assessDraft, { required: false });
  if (parsed.status === 'ok') {
    state = sanitizeState({ ...state, assessmentBase: parsed.major });
    persistState();
  }
  renderCalculation();
});

assessmentInput.addEventListener('blur', () => {
  const parsed = CaLtt.parseAmountInput(assessmentInput.value, { required: false });
  if (parsed.status === 'ok') {
    assessDraft = parsed.major ? formatInputValue(parsed.major) : '';
    assessmentInput.value = assessDraft;
  }
});

fthbCheck.addEventListener('change', () => {
  state = sanitizeState({ ...state, isFthb: fthbCheck.checked });
  persistState();
  renderCalculation();
});

newBuildCheck.addEventListener('change', () => {
  state = sanitizeState({ ...state, isNewBuild: newBuildCheck.checked });
  persistState();
  renderCalculation();
});

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

el('shareBtn').addEventListener('click', async () => {
  const code = currentLang();
  const t = messages[code];
  const res = CaLtt.calculateTax({
    jurisdiction: state.jurisdiction,
    price: priceDraft,
    assessmentBase: (state.jurisdiction === 'qc' || state.jurisdiction === 'qc-montreal') ? assessDraft : '0',
    isFthb: state.isFthb,
    isNewBuild: state.isNewBuild
  });
  if (!res.ok) return;
  const url = buildScenarioUrl();
  const lines = [
    `${t.appTitle} — ${jurisdictionName(state.jurisdiction, t)}`,
    `${t.priceLabel}: ${fmtMoneyAuto(res.price, code)}`,
    `${t.subtotalLine}: ${fmtMoneyAuto(res.grossTax, code)}`,
    res.rebate > 0 ? `${t.rebateLine}: -${fmtMoneyAuto(res.rebate, code)}` : null,
    `${res.province === 'QC' && res.rebate > 0 ? t.netAfterCredit.replace('{amount}', fmtMoneyAuto(res.netTax, code)) : t.netLine + ': ' + fmtMoneyAuto(res.netTax, code)}`,
    url || null
  ].filter(Boolean);
  const summary = lines.join('\n');

  if (navigator.share) {
    try {
      await navigator.share({ title: t.appTitle, text: summary, ...(url ? { url } : {}) });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  const copied = await copyText(summary);
  showToast(copied ? t.copiedToast : t.shareFailed);
});

el('copyLinkBtn').addEventListener('click', async () => {
  const t = messages[currentLang()];
  if (copyLinkBtn.disabled) return;
  const url = buildScenarioUrl() || location.href;
  const copied = await copyText(url);
  showToast(copied ? t.linkCopiedToast : t.shareFailed);
});

el('resetBtn').addEventListener('click', () => {
  const prev = { ...state };
  state = { ...DEFAULT_STATE };
  persistState();
  syncInputsFromState({ forceDrafts: true });
  renderCalculation();
  const t = messages[currentLang()];
  showToast(t.resetToast, {
    durationMs: 4500,
    onUndo: () => {
      state = sanitizeState(prev);
      persistState();
      syncInputsFromState({ forceDrafts: true });
      renderCalculation();
      showToast(messages[currentLang()].restoredToast);
    }
  });
});

el('recoverBtn').addEventListener('click', () => {
  try {
    localStorage.removeItem(stateStorageKey);
    localStorage.removeItem(langStorageKey);
  } catch {}
  state = { ...DEFAULT_STATE };
  choice = undefined;
  errorBanner.hidden = true;
  syncInputsFromState({ forceDrafts: true });
  translate();
});

window.addEventListener('error', () => {
  if (errorBanner) errorBanner.hidden = false;
});
window.addEventListener('unhandledrejection', () => {
  if (errorBanner) errorBanner.hidden = false;
});

translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  const L = {en:'Share this app','zh-TW':'分享這個 App','zh-CN':'分享这个 App',ja:'このアプリを共有',ko:'이 앱 공유하기',es:'Compartir esta app',pt:'Compartilhar este app',fr:'Partager cette app',de:'Diese App teilen',it:'Condividi questa app',ru:'Поделиться приложением',tr:'Bu uygulamayı paylaş',ar:'شارك هذا التطبيق',hi:'यह ऐप शेयर करें',bn:'এই অ্যাপটি শেয়ার করুন',id:'Bagikan aplikasi ini',vi:'Chia sẻ ứng dụng này',th:'แชร์แอปนี้',da:'Del denne app',fi:'Jaa tämä sovellus',nl:'Deel deze app',no:'Del denne appen',nb:'Del denne appen',pl:'Udostępnij tę aplikację',sv:'Dela den här appen',ms:'Kongsi aplikasi ini',tl:'Ibahagi ang app na ito',fil:'Ibahagi ang app na ito'};
  const syncLabel = () => {
    const lang = (document.documentElement.lang || 'en').trim();
    b.textContent = L[lang] || L[lang.split('-')[0]] || L.en;
  };
  syncLabel();
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(syncLabel).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof document.getElementById !== 'function') return;
  function getFields() {
    var form = (document.querySelector && (document.querySelector('main form') || document.querySelector('form') || document.querySelector('main'))) || document.body;
    if (!form || typeof form.querySelectorAll !== 'function') return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || !el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    if (typeof location === 'undefined') return;
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = typeof v.closest === 'function' ? v.closest('.kpi, .kpi-card, .metric, div') : null;
      var lblEl = card && typeof card.querySelector === 'function' ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1 && typeof document.querySelectorAll === 'function') {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol || '');
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = (document.documentElement && document.documentElement.lang) || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn || typeof btn.addEventListener !== 'function') return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      try {
        btn.disabled = !!copyBtn.disabled;
        new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
          .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
      } catch (_) {}
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      if (typeof area.focus === 'function') area.focus();
      if (typeof area.select === 'function') area.select();
    }
  }
  try {
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', initShareResult);
    } else {
      initShareResult();
    }
  } catch (_) {}
})();
