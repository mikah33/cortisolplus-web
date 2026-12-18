// Generate the default 1200x630 OG / Twitter card for Cortisol+.
// Run: node scripts/generate-og.mjs
// Outputs: public/og-default.png
//
// Dec 2026: the 6.2 look. The new app icon (Pebble's eyes and plus), the real
// Now screen in an iPhone (scripts/og/phone-now.png, from the App Store set),
// navy capsule button, and the App Store rating read from APP_RATING in
// src/consts.ts so it never goes stale here.

import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');

const interBold = await readFile(resolve(__dirname, 'Inter-Bold.ttf'));
const interRegular = await readFile(resolve(__dirname, 'Inter-Regular.ttf'));
const dataUri = async (path) => `data:image/png;base64,${(await readFile(path)).toString('base64')}`;
const appIcon = await dataUri(resolve(projectRoot, 'public/icon-512.png'));
const phone = await dataUri(resolve(__dirname, 'og/phone-now.png'));

const consts = await readFile(resolve(projectRoot, 'src/consts.ts'), 'utf8');
const ratingBlock = consts.slice(consts.indexOf('APP_RATING'));
const rating = ratingBlock.match(/value:\s*([\d.]+)/)?.[1] ?? '4.4';
const ratingCount = ratingBlock.match(/count:\s*(\d+)/)?.[1] ?? '';

const INK = '#1E2A3B';
const MUTED = '#5f6b7a';
const star = (fill) => ({
  type: 'svg',
  props: {
    width: 26,
    height: 26,
    viewBox: '0 0 24 24',
    children: [{ type: 'path', props: { d: 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z', fill } }],
  },
});
const stars = [1, 2, 3, 4, 5].map((i) => star(Number(rating) >= i - 0.25 ? '#FFB800' : '#E4DED2'));

const card = {
  type: 'div',
  props: {
    style: {
      width: '1200px',
      height: '630px',
      display: 'flex',
      position: 'relative',
      overflow: 'hidden',
      background: 'linear-gradient(160deg, #E4F6EC 0%, #FBF8F2 45%, #FBF8F2 100%)',
      fontFamily: 'Inter',
    },
    children: [
      // Left: brand, headline, rating + button
      {
        type: 'div',
        props: {
          style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '60px 0 60px 64px', width: '760px' },
          children: [
            {
              type: 'div',
              props: {
                style: { display: 'flex', alignItems: 'center', gap: '20px' },
                children: [
                  { type: 'img', props: { src: appIcon, width: 84, height: 84, style: { borderRadius: '19px' } } },
                  {
                    type: 'div',
                    props: {
                      style: { display: 'flex', flexDirection: 'column' },
                      children: [
                        { type: 'div', props: { style: { fontSize: '44px', fontWeight: 700, color: INK, letterSpacing: '-0.02em' }, children: 'Cortisol+' } },
                        { type: 'div', props: { style: { fontSize: '20px', color: MUTED, marginTop: '-2px' }, children: 'cortisolplus.com' } },
                      ],
                    },
                  },
                ],
              },
            },
            {
              type: 'div',
              props: {
                style: { display: 'flex', flexDirection: 'column', gap: '22px' },
                children: [
                  {
                    type: 'div',
                    props: {
                      style: { fontSize: '70px', fontWeight: 700, color: INK, letterSpacing: '-0.035em', lineHeight: 1.02 },
                      children: 'See your stress on your Apple Watch.',
                    },
                  },
                  {
                    type: 'div',
                    props: {
                      style: { fontSize: '26px', color: MUTED, lineHeight: 1.35, maxWidth: '600px' },
                      children: 'A daily stress score from your HRV, resting heart rate and sleep. A wellness estimate, not a lab test.',
                    },
                  },
                ],
              },
            },
            {
              type: 'div',
              props: {
                style: { display: 'flex', alignItems: 'center', gap: '24px' },
                children: [
                  {
                    type: 'div',
                    props: {
                      style: { display: 'flex', alignItems: 'center', padding: '16px 30px', background: INK, color: '#ffffff', fontSize: '22px', fontWeight: 700, borderRadius: '999px' },
                      children: 'Download on the App Store',
                    },
                  },
                  {
                    type: 'div',
                    props: {
                      style: { display: 'flex', alignItems: 'center', gap: '10px', fontSize: '22px', color: INK },
                      children: [
                        { type: 'div', props: { style: { display: 'flex', gap: '2px' }, children: stars } },
                        { type: 'div', props: { style: { fontWeight: 700 }, children: rating } },
                        { type: 'div', props: { style: { color: MUTED }, children: ratingCount ? `${ratingCount} ratings` : 'App Store' } },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        },
      },
      // Right: the real Now screen, rising off the bottom edge
      {
        type: 'img',
        props: {
          src: phone,
          width: 350,
          height: 721,
          style: { position: 'absolute', right: '48px', top: '64px', transform: 'rotate(4deg)' },
        },
      },
    ],
  },
};

const svg = await satori(card, {
  width: 1200,
  height: 630,
  fonts: [
    { name: 'Inter', data: interBold, weight: 700, style: 'normal' },
    { name: 'Inter', data: interRegular, weight: 400, style: 'normal' },
  ],
});

const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();

const out = resolve(projectRoot, 'public/og-default.png');
await writeFile(out, png);
console.log(`✓ Generated ${out} (${(png.length / 1024).toFixed(0)} KB)`);
