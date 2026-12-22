import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import * as acquisition from '../src/lib/acquisition.js';

const component = fs.readFileSync(new URL('../src/components/WebsiteAnalytics.astro', import.meta.url), 'utf8');
const script = component.match(/<script>([\s\S]*?)<\/script>/)[1];
const compiled = ts.transpileModule(script, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;

function mount(preference = null, { gpc = false, timeZone = 'America/New_York', referrer = 'https://chatgpt.com/c/private-conversation', pathname = '/download/' } = {}) {
  const listeners = new Map();
  const scripts = [];
  const links = [{ href: 'https://apps.apple.com/app/id6759510126' }, { href: 'https://apps.apple.com/app/id123' }];
  const banner = { hidden: true };
  const storage = new Map(preference ? [['cortisol-website-privacy-v1', preference]] : []);
  const location = { protocol: 'https:', hostname: 'cortisolplus.com', pathname, href: `https://cortisolplus.com${pathname}?utm_campaign=website-qa-private&email=private@example.com`, reload() { this.reloaded = true; } };
  class Element {
    constructor(kind, value) { this.kind = kind; this.value = value; }
    closest(selector) {
      if (selector === '[data-privacy-choice]' && this.kind === 'choice') return { dataset: { privacyChoice: this.value } };
      if (selector === 'a[href]' && this.kind === 'link') return this.value;
      return null;
    }
  }
  const window = {};
  const document = {
    referrer, title: 'Download Cortisol+',
    head: { append: element => scripts.push(element) },
    createElement: () => ({}),
    getElementById: () => banner,
    querySelector: () => ({ focus() {} }),
    querySelectorAll: selector => { if (selector === '[data-privacy-text]') return []; assert.equal(selector, 'a[href]'); return links; },
    addEventListener(name, fn) { listeners.set(name, [...(listeners.get(name) || []), fn]); },
  };
  vm.runInNewContext(compiled, {
    exports: {}, require(name) { assert.equal(name, '../lib/acquisition.js'); return acquisition; },
    URL, Element, window, document, location,
    navigator: { globalPrivacyControl: gpc },
    Intl: { DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone }) }) },
    localStorage: { getItem: key => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) },
  });
  const dispatch = (name, event = {}) => { for (const fn of listeners.get(name) || []) fn(event); };
  return { links, scripts, window, location, dispatch, storage,
    consent: choice => dispatch('click', { target: new Element('choice', choice) }),
    click: (link = links[0]) => dispatch('click', { target: new Element('link', link) }),
  };
}

test('opt-in visitors (GPC) keep links untagged without consent and send one attributed click after consent', () => {
  const page = mount(null, { gpc: true });
  page.dispatch('astro:page-load');
  page.click();
  assert.equal(page.scripts.length, 0);
  assert.equal(page.links[0].href, 'https://apps.apple.com/app/id6759510126');
  assert.equal(page.window.dataLayer, undefined);

  page.consent('analytics');
  assert.equal(page.links[0].href, 'https://cortisolplus.onelink.me/6thZ?pid=website&c=website-qa&deep_link_value=website');
  assert.equal(page.links[1].href, 'https://apps.apple.com/app/id123');
  for (let i = 0; i < 10; i++) page.dispatch('astro:page-load');
  page.click();
  const clicks = page.window.dataLayer.filter(args => args[0] === 'event' && args[1] === 'app_store_click');
  assert.equal(clicks.length, 1);
  assert.equal(clicks[0][2].app_store_campaign, 'website-qa');
  assert.equal(page.scripts.length, 1);
  assert.equal(page.window.fbq, undefined);
  assert.ok(!JSON.stringify(clicks).includes('private@example.com'));
  assert.ok(!JSON.stringify(clicks).includes('private-conversation'));

  page.consent('necessary');
  assert.equal(page.location.reloaded, true);
  const reloaded = mount(page.storage.get('cortisol-website-privacy-v1'), { gpc: true });
  reloaded.dispatch('astro:page-load');
  reloaded.click();
  assert.equal(reloaded.links[0].href, 'https://apps.apple.com/app/id6759510126');
  assert.equal(reloaded.scripts.length, 0);
});

test('analytics and Meta Pixel load by default outside Europe, with origin-only referrer', () => {
  const page = mount();
  page.dispatch('astro:page-load');
  page.click();
  assert.equal(page.scripts.length, 2);
  const meta = page.window.fbq.queue.map(args => args.slice(0, 2).join(':'));
  assert.deepEqual([...meta], ['set:autoConfig', 'init:2477485336109709', 'track:PageView', 'trackCustom:AppStoreClick']);
  assert.ok(!JSON.stringify(page.window.fbq.queue).includes('private@example.com'));
  const config = page.window.dataLayer.find(args => args[0] === 'config');
  assert.equal(config[2].page_referrer, 'https://chatgpt.com/');
  const clicks = page.window.dataLayer.filter(args => args[0] === 'event' && args[1] === 'app_store_click');
  assert.equal(clicks.length, 1);
  assert.equal(clicks[0][2].app_store_campaign, 'website-qa');
  assert.ok(!JSON.stringify(page.window.dataLayer).includes('private-conversation'));
});

test('unknown referrers are not sent, and Necessary only turns default analytics off', () => {
  const page = mount(null, { referrer: 'https://forum.example.org/thread/123' });
  page.dispatch('astro:page-load');
  assert.equal(page.window.dataLayer.find(args => args[0] === 'config')[2].page_referrer, '');
  page.consent('necessary');
  assert.equal(page.location.reloaded, true);
  const reloaded = mount(page.storage.get('cortisol-website-privacy-v1'));
  reloaded.dispatch('astro:page-load');
  assert.equal(reloaded.scripts.length, 0);
});

test('European time zones still require opt-in', () => {
  const page = mount(null, { timeZone: 'Europe/Berlin' });
  page.dispatch('astro:page-load');
  page.click();
  assert.equal(page.scripts.length, 0);
  assert.equal(page.window.dataLayer, undefined);
});

test('store buttons rendered after load (quiz results, /start/) are tagged when clicked', () => {
  const page = mount('analytics');
  const late = { href: 'https://apps.apple.com/app/id6759510126' };
  page.click(late);
  assert.equal(late.href, 'https://cortisolplus.onelink.me/6thZ?pid=website&c=website-qa&deep_link_value=website');
  const other = { href: 'https://apps.apple.com/app/id123' };
  page.click(other);
  assert.equal(other.href, 'https://apps.apple.com/app/id123');
});

test('late store buttons stay untagged when analytics is declined', () => {
  const page = mount('necessary');
  const late = { href: 'https://apps.apple.com/app/id6759510126' };
  page.click(late);
  assert.equal(late.href, 'https://apps.apple.com/app/id6759510126');
});

test('Meta Pixel stays off for analytics-only, in Europe, and on non-product pages', () => {
  const analyticsOnly = mount('analytics');
  analyticsOnly.dispatch('astro:page-load');
  assert.equal(analyticsOnly.window.fbq, undefined);

  const europe = mount(null, { timeZone: 'Europe/Paris' });
  europe.dispatch('astro:page-load');
  assert.equal(europe.window.fbq, undefined);

  const article = mount(null, { pathname: '/blog/cortisol-anxiety-link/' });
  article.dispatch('astro:page-load');
  assert.equal(article.window.fbq, undefined);
});

test('choosing Allow analytics after the default unloads the pixel', () => {
  const page = mount();
  page.dispatch('astro:page-load');
  assert.ok(page.window.fbq);
  page.consent('analytics');
  assert.equal(page.location.reloaded, true);
  const reloaded = mount(page.storage.get('cortisol-website-privacy-v1'));
  reloaded.dispatch('astro:page-load');
  assert.equal(reloaded.window.fbq, undefined);
  assert.equal(reloaded.scripts.length, 1);
});

test('/start/ (no ClientRouter, so no astro:page-load) still loads analytics and the pixel once', () => {
  const page = mount(null, { pathname: '/start/' });
  assert.equal(page.scripts.length, 2);
  const views = () => page.window.fbq.queue.filter(args => args[0] === 'track' && args[1] === 'PageView').length;
  assert.equal(views(), 1);
  page.dispatch('astro:page-load');
  assert.equal(views(), 1);
  assert.equal(page.window.dataLayer.filter(args => args[0] === 'event' && args[1] === 'page_view').length, 1);
});

test('the free trial button keeps its offer code and is counted once', () => {
  const page = mount('analytics');
  const trial = { href: 'https://apps.apple.com/redeem?ctx=offercodes&id=6759510126&code=EXAMPLE' };
  page.click(trial);
  assert.equal(trial.href, 'https://apps.apple.com/redeem?ctx=offercodes&id=6759510126&code=EXAMPLE');
  assert.equal(page.window.dataLayer.filter(args => args[1] === 'free_trial_click').length, 1);
  assert.equal(page.window.dataLayer.filter(args => args[1] === 'app_store_click').length, 0);
  page.click({ ...trial, dataset: { trialPopup: '' } });
  assert.equal(page.window.dataLayer.filter(args => args[1] === 'free_trial_open').length, 1);
  assert.equal(page.window.dataLayer.filter(args => args[1] === 'free_trial_click').length, 1);
});
