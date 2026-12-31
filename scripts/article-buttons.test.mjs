import test from 'node:test';
import assert from 'node:assert/strict';
import { updateArticleButtons, ARTICLE_BUTTONS, DEFAULT_IOS_LABEL } from '../src/lib/articleButtons.js';
import { appStoreCampaignUrl, isAppStoreLink } from '../src/lib/acquisition.js';

const STORE = 'https://apps.apple.com/app/id6759510126';

function page(platform, { articles = 2, barHref = '/start/' } = {}) {
  const make = () => {
    const label = { textContent: 'Start ›', dataset: {} };
    return { href: '/start/', label, matches: () => false, querySelector: s => (s.startsWith(':scope') ? label : null) };
  };
  const buttons = Array.from({ length: articles }, make);
  const link = { href: barHref };
  const bar = { dataset: {}, querySelector: () => link };
  const document = {
    documentElement: { dataset: { platform } },
    querySelectorAll: selector => { assert.equal(selector, ARTICLE_BUTTONS); return buttons; },
    getElementById: () => bar,
  };
  return { document, buttons, link, bar };
}

test('iPhone article buttons and the bottom bar open the App Store', () => {
  const p = page('ios');
  updateArticleButtons(p.document, STORE);
  for (const b of p.buttons) {
    assert.equal(b.href, STORE);
    assert.equal(b.label.textContent, DEFAULT_IOS_LABEL);
  }
  assert.equal(p.link.href, STORE);
  assert.equal(p.bar.dataset.store, 'true');
});

test('Android and desktop keep the web offer', () => {
  for (const platform of ['android', 'other']) {
    const p = page(platform);
    updateArticleButtons(p.document, STORE);
    for (const b of p.buttons) {
      assert.equal(b.href, '/start/');
      assert.equal(b.label.textContent, 'Start ›');
    }
    assert.equal(p.link.href, '/start/');
    assert.equal(p.bar.dataset.store, 'false');
  }
});

test('the bar goes back to the web offer on pages without article buttons', () => {
  const p = page('ios', { articles: 0, barHref: 'https://cortisolplus.onelink.me/6thZ?pid=website' });
  updateArticleButtons(p.document, STORE);
  assert.equal(p.link.href, '/start/');
  assert.equal(p.bar.dataset.store, 'false');
});

test('the App Store link is one the website analytics count and credit to the website', () => {
  assert.ok(isAppStoreLink(STORE));
  assert.match(appStoreCampaignUrl(STORE, { acquisition_source: 'google.com', landing_path: '/blog/' }), /pid=website&c=website-google/);
});
