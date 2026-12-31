// On iPhone (and iPad), article buttons open the App Store instead of the
// /start/ web offer. Android and desktop keep /start/: every button ships in the
// HTML pointing there, so it also works without JavaScript.
//
// Article buttons carry data-start-cta. data-start-cta="web" opts a link out
// (the quiz cards' "skip to your personal plan", which promises the web plan).
export const ARTICLE_BUTTONS = 'a[data-start-cta]:not([data-start-cta="web"])';
export const WEB_OFFER = '/start/';

/** Buttons without their own data-ios-label use this. */
export const DEFAULT_IOS_LABEL = 'Get ›';

/**
 * Points this page's article buttons, and the bottom bar when the page has any,
 * at the App Store on iPhone. Safe to run again after client-side navigation:
 * the bar is kept between pages, so it is put back on pages without articles.
 */
export function updateArticleButtons(document, appStoreUrl) {
  const ios = document.documentElement.dataset.platform === 'ios';
  const buttons = [...document.querySelectorAll(ARTICLE_BUTTONS)];

  if (ios) {
    for (const button of buttons) {
      button.href = appStoreUrl;
      const label = button.matches('[data-ios-label]') ? button : button.querySelector('[data-ios-label]') || button.querySelector(':scope > span:last-of-type') || button;
      label.textContent = label.dataset.iosLabel || DEFAULT_IOS_LABEL;
    }
  }

  const bar = document.getElementById('sticky-cta');
  if (!bar) return;
  const toStore = ios && buttons.length > 0;
  bar.dataset.store = String(toStore);
  const link = bar.querySelector('a');
  if (link) link.href = toStore ? appStoreUrl : WEB_OFFER;
}
