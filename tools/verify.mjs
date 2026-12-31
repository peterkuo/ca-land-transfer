import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const { messages, detectLanguage } = require('../locales.js');
const { calculateTax } = require('../tax.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('Beta CA locales (en/fr), complete labels and primary language fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'fr']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], field);
  }
  assert.equal(detectLanguage(['en-CA']), 'en');
  assert.equal(detectLanguage(['fr-CA']), 'fr');
  assert.equal(detectLanguage(['pl-PL', 'fr-CA']), 'en');
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  assert.equal(html.split("<a id=\"moreApps\" href=\"https://peterkuo.github.io/webApps/\" target=\"_blank\" rel=\"noopener noreferrer\">Web Apps ↗</a>").length, 2);
  const stripped = html.replace("<a id=\"moreApps\" href=\"https://peterkuo.github.io/webApps/\" target=\"_blank\" rel=\"noopener noreferrer\">Web Apps ↗</a>", '').replace(/<a id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"]*" target="_blank" rel="noopener noreferrer" data-text="feedback">[^<]*<\/a>/g, '');
  assert.doesNotMatch(stripped, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=ca-land-transfer&amp;lang=en"/);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline\.html" download=/);
  assert.ok(html.includes('CalculatorKit') && html.includes('CalculatorDescriptor'));
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {
    document: {
      addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
      getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
    }
  });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true,
      window: { caches: {} },
      navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: {
        match: async (url, options) => {
          assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
          return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
        }
      },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {
    registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; },
    skipWaiting() {},
    clients: { claim() {} }
  };
  runInNewContext(read('sw.js'), {
    self,
    Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); }
  });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and active input typing prevents a reload', async () => {
  for (const busy of [false, true]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = {
      documentElement: { lang: 'en' },
      visibilityState: 'visible',
      activeElement: { tagName: busy ? 'INPUT' : 'BODY' },
      getElementById: id => elements[id],
      querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: true } : null
    };
    const active = {
      postMessage(message, [port]) {
        assert.equal(message, 'check-and-update');
        checks++;
        port.postMessage(10);
      }
    };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), {
      document, navigator, messages, RELEASE: 'v009',
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ }
    });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, busy ? 0 : 1);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names (all 18 languages)', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.equal(Object.keys(names).length, 18);
  validateDirectoryNames(names, 'ca-land-transfer');
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/ca-land-transfer/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=fr&room=private#p=850000', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/ca-land-transfer/');
    assert.equal(u.searchParams.get('t'), 'ca-land-transfer');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///ca-land-transfer/index.html', 'http://localhost/ca-land-transfer/',
    'https://example.org/ca-land-transfer/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
});

test('archive index is valid and clean', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  assert.deepEqual(readdirSync('history').sort(), ['index.json']);
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html + 'fetch(url)', version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html + 'localStorage.clear()', version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

// --- Product Calculation Tests ---

test('Ontario provincial LTT and FTHB rebate', () => {
  const zeroFthb = calculateTax({ jurisdiction: 'on', price: 368333.33, isFthb: true });
  assert.equal(zeroFthb.grossTax, 4000);
  assert.equal(zeroFthb.rebate, 4000);
  assert.equal(zeroFthb.netTax, 0);

  const mid = calculateTax({ jurisdiction: 'on', price: 750000, isFthb: false });
  assert.equal(mid.grossTax, 11475);
  assert.equal(mid.netTax, 11475);

  const luxury = calculateTax({ jurisdiction: 'on', price: 2500000, isFthb: true });
  assert.equal(luxury.grossTax, 48975);
  assert.equal(luxury.rebate, 4000);
  assert.equal(luxury.netTax, 44975);
});

test('Toronto double LTT, combined $8,475 FTHB rebate and Apr 2026 luxury tiers', () => {
  const at400k = calculateTax({ jurisdiction: 'on-toronto', price: 400000, isFthb: true });
  assert.equal(at400k.provincial.gross, 4475);
  assert.equal(at400k.municipal.gross, 4475);
  assert.equal(at400k.rebate, 8475);
  assert.equal(at400k.netTax, 475);

  const at850k = calculateTax({ jurisdiction: 'on-toronto', price: 850000, isFthb: false });
  assert.equal(at850k.grossTax, 26950);
  assert.equal(at850k.netTax, 26950);

  const apr2026Luxury = calculateTax({ jurisdiction: 'on-toronto', price: 3500000, isFthb: false });
  assert.equal(apr2026Luxury.provincial.gross, 73975);
  assert.equal(apr2026Luxury.municipal.gross, 83475);
  assert.equal(apr2026Luxury.grossTax, 157450);
});

test('BC PTT brackets, $835k FTHB phase-out and $1.1M Newly Built exemption', () => {
  const bc500k = calculateTax({ jurisdiction: 'bc', price: 500000, isFthb: true });
  assert.equal(bc500k.grossTax, 8000);
  assert.equal(bc500k.rebate, 8000);
  assert.equal(bc500k.netTax, 0);

  const bc750k = calculateTax({ jurisdiction: 'bc', price: 750000, isFthb: true });
  assert.equal(bc750k.grossTax, 13000);
  assert.equal(bc750k.rebate, 8000);
  assert.equal(bc750k.netTax, 5000);

  const bcPhaseOut = calculateTax({ jurisdiction: 'bc', price: 847500, isFthb: true });
  assert.equal(bcPhaseOut.rebate, 4000);
  assert.equal(bcPhaseOut.netTax, 10950);

  const bcOver860k = calculateTax({ jurisdiction: 'bc', price: 860000, isFthb: true });
  assert.equal(bcOver860k.rebate, 0);

  const bcNewBuild = calculateTax({ jurisdiction: 'bc', price: 1100000, isFthb: true, isNewBuild: true });
  assert.equal(bcNewBuild.grossTax, 20000);
  assert.equal(bcNewBuild.rebate, 20000);
  assert.equal(bcNewBuild.netTax, 0);
  assert.equal(bcNewBuild.appliedProgram, 'bc-new-build');

  const bcNewBuildPartial = calculateTax({ jurisdiction: 'bc', price: 1125000, isNewBuild: true });
  assert.equal(bcNewBuildPartial.grossTax, 20500);
  assert.equal(bcNewBuildPartial.rebate, 10250);
  assert.equal(bcNewBuildPartial.netTax, 10250);

  const bcLuxury = calculateTax({ jurisdiction: 'bc', price: 3500000 });
  assert.equal(bcLuxury.grossTax, 93000); // 2000 + 36000 + 30000 + 25000
});

test('Quebec 2026 indexed brackets, Montreal schedule, assessment base & 2026 FTHB credit', () => {
  const qcStd = calculateTax({ jurisdiction: 'qc', price: 400000, isFthb: true });
  // 62900*0.005 (314.5) + 252100*0.01 (2521) + 85000*0.015 (1275) = 4110.5
  assert.equal(qcStd.grossTax, 4110.5);
  assert.equal(qcStd.dueAtClosing, 4110.5);
  assert.equal(qcStd.rebate, 4110.5);
  assert.equal(qcStd.netTax, 0);

  const mtlAssess = calculateTax({ jurisdiction: 'qc-montreal', price: 600000, assessmentBase: 750000, isFthb: true });
  assert.equal(mtlAssess.taxBase, 750000);
  assert.equal(mtlAssess.assessmentApplied, true);
  // 314.5 + 2521 + (552300-315000)*0.015 (3559.5) + (750000-552300)*0.02 (3954) = 10349
  assert.equal(mtlAssess.grossTax, 10349);
  assert.equal(mtlAssess.rebate, 5875); // max QC 2026 credit at <= 750k
  assert.equal(mtlAssess.netTax, 4474);

  const mtlPhaseOut = calculateTax({ jurisdiction: 'qc-montreal', price: 875000, isFthb: true });
  assert.equal(mtlPhaseOut.rebate, 2937.5); // 50% of $5,875

  const mtlMillion = calculateTax({ jurisdiction: 'qc-montreal', price: 1000000, isFthb: true });
  assert.equal(mtlMillion.rebate, 0);
});

test('Clamps invalid or extreme amounts safely', () => {
  // Calculator-kit strict rejection (corrected from silent clamping to 0)
  const neg = calculateTax({ jurisdiction: 'on-toronto', price: -500 });
  assert.equal(neg.ok, false);
  assert.equal(neg.netTax, null);
  assert.equal(neg.errorField, 'price');
  const bad = calculateTax({ jurisdiction: 'invalid', price: NaN });
  assert.equal(bad.ok, false);
  assert.equal(bad.netTax, null);
  const badGroup = calculateTax({ jurisdiction: 'on', price: '750,00' });
  assert.equal(badGroup.ok, false);
  assert.equal(badGroup.netTax, null);
  const overMax = calculateTax({ jurisdiction: 'bc', price: '100000000.01' });
  assert.equal(overMax.ok, false);
  assert.equal(overMax.netTax, null);
});

test('calculator-kit single-engine parity, float-bug regressions and storage rollback', () => {
  const { LAW_META, evaluateStrict } = require('../tax.js');
  const desc = JSON.parse(read('tools/calculator-kit/descriptor.json'));
  assert.equal(LAW_META.region, desc.LAW_META.region);
  assert.equal(LAW_META.taxYear, desc.LAW_META.taxYear);
  assert.equal(LAW_META.effectiveFrom, desc.LAW_META.effectiveFrom);
  assert.equal(LAW_META.reviewDue, desc.LAW_META.reviewDue);
  assert.equal(LAW_META.officialUrl, desc.LAW_META.officialUrl);

  // R-8, R-95, R-1158 exact HALF_UP regressions (1 cent fixed vs legacy IEEE-754 float)
  assert.equal(calculateTax({ jurisdiction: 'qc', price: '2986367.00', assessmentBase: '1194919.58' }).netTax, 42906.01);
  assert.equal(calculateTax({ jurisdiction: 'on-toronto', price: '27020668.20' }).netTax, 2505744.18);
  assert.equal(calculateTax({ jurisdiction: 'bc', price: '5895860.30', isFthb: true, isNewBuild: true }).netTax, 212793.02);

  // Stale year ruleset boundary (2027-01-01 must NOT silently apply 2026 parameters)
  assert.equal(evaluateStrict({ jurisdiction: 'on-toronto', price: '750000' }, { evaluationDate: '2026-12-31' }).actionsAllowed, true);
  assert.equal(evaluateStrict({ jurisdiction: 'on-toronto', price: '750000' }, { evaluationDate: '2027-01-01' }).actionsAllowed, false);

  // Service worker caches single-engine classic scripts
  const sw = read('sw.js');
  assert.ok(sw.includes("'./calc-kit.js'"));
  assert.ok(sw.includes("'./calc-descriptor.js'"));

  // Existing v1 storage key preserved without lossy rename
  assert.ok(read('app.js').includes("const stateStorageKey = 'ca-land-transfer.state.v1';"));
  assert.ok(read('app.js').includes("const langStorageKey = 'ca-land-transfer.language';"));
});
