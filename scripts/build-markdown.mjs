// Writes a Markdown copy of every sitemap page to dist/<path>/index.md, for
// AI assistants and agents that read Markdown more cleanly than HTML.
// The copies are noindex (firebase.json) and each page links to its copy
// with <link rel="alternate" type="text/markdown">.
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import TurndownService from 'turndown';
import { SITE } from './release.mjs';

const decode = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const DROP = ['script', 'style', 'noscript', 'svg', 'button', 'form', 'iframe', 'video', 'template', 'dialog', 'input', 'select', 'textarea'];

export function htmlToMarkdown(html, url) {
  const main = html.match(/<main[^>]*>([\s\S]*)<\/main>/i);
  if (!main) throw new Error(`No <main> in ${url}`);
  const title = decode(html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? '').trim();
  const description = decode(html.match(/<meta name="description" content="([^"]*)"/i)?.[1] ?? '').trim();

  const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced', emDelimiter: '*' });
  td.remove(DROP);
  td.remove(node => node.getAttribute?.('aria-hidden') === 'true' || node.classList?.contains('reading-progress'));
  // Decorative images (empty alt) add nothing to a text copy.
  td.addRule('images', {
    filter: 'img',
    replacement: (_, node) => {
      const alt = (node.getAttribute('alt') || '').trim();
      return alt ? `![${alt}](${new URL(node.getAttribute('src') || '', url)})` : '';
    },
  });
  td.addRule('absoluteLinks', {
    filter: node => node.nodeName === 'A' && node.getAttribute('href'),
    replacement: (content, node) => {
      const text = content.trim();
      if (!text) return '';
      const href = node.getAttribute('href');
      if (href.startsWith('#')) return text;
      return `[${text}](${new URL(href, url)})`;
    },
  });

  const body = td.turndown(main[1]).replace(/\n{3,}/g, '\n\n').trim();
  const head = [`# ${title.replace(/^#+\s*/, '')}`, '', `> ${description}`, '', `Source: ${url}`, ''];
  // The page's own H1 usually repeats the title; keep it, since titles carry a site suffix.
  return `${head.join('\n')}\n${body}\n`;
}

async function main() {
  // One copy per page that advertises it (SEO.astro adds the alternate link to indexable pages).
  const files = (await readdir('dist', { recursive: true })).filter(f => f.endsWith('index.html'));
  let count = 0;
  for (const file of files) {
    const html = await readFile(`dist/${file}`, 'utf8');
    if (!html.includes('type="text/markdown"')) continue;
    const dir = file.slice(0, -'index.html'.length);
    await writeFile(`dist/${dir}index.md`, htmlToMarkdown(html, `${SITE}/${dir}`));
    count++;
  }
  console.log(`Markdown copies: ${count} pages`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
