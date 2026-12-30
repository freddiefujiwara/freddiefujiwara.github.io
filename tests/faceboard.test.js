import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pagePath = path.join(root, 'public/faceboard/index.html');
const html = readFileSync(pagePath, 'utf8');
const { document } = new JSDOM(html, { url: 'https://freddiefujiwara.com/faceboard/' }).window;

describe('faceboard 製品ページ', () => {
  it('タイトルと OGP が faceboard のもの', () => {
    expect(document.title).toContain('faceboard');
    expect(document.querySelector('meta[property="og:url"]').content)
      .toBe('https://freddiefujiwara.com/faceboard/');
    expect(document.querySelector('meta[property="og:image"]').content)
      .toBe('https://freddiefujiwara.com/faceboard/ogp.svg');
  });

  it('ロゴ・favicon・OGP 画像が存在する', () => {
    for (const name of ['logo.svg', 'ogp.svg']) {
      expect(existsSync(path.join(root, 'public/faceboard', name)), name).toBe(true);
    }
    expect(document.querySelector('link[rel="icon"]').getAttribute('href'))
      .toBe('/faceboard/logo.svg');
    expect(document.querySelector('.brand img').getAttribute('src'))
      .toBe('/faceboard/logo.svg');
  });

  it('三言語の切り替えボタンがある', () => {
    const langs = [...document.querySelectorAll('.lang button')].map((b) => b.dataset.lang);
    expect(langs).toEqual(['ja', 'en', 'zh']);
  });

  it('翻訳キーが en / zh 両方にそろっている', () => {
    const keys = [...document.querySelectorAll('[data-i18n]')]
      .map((el) => el.getAttribute('data-i18n'));
    expect(keys.length).toBeGreaterThan(30);
    for (const key of keys) {
      const occurrences = html.split(`"${key}":`).length - 1;
      expect(occurrences, key).toBe(2);
    }
  });

  it('使い方のコマンド例がある', () => {
    const code = document.querySelector('pre code').textContent;
    for (const cmd of ['npx faceboard', 'faceboard show', 'faceboard wait', 'faceboard idle']) {
      expect(code).toContain(cmd);
    }
  });

  it('パッケージ一覧に npm と GitHub のリンクがある', () => {
    for (const name of ['faceboard', 'faceboard-ui', 'board-json-ui', 'faceboard-muse']) {
      expect(html).toContain(`https://www.npmjs.com/package/${name}`);
      expect(html).toContain(`https://github.com/freddiefujiwara/${name}`);
    }
  });

  it('フッターからトップへ戻れる', () => {
    const hrefs = [...document.querySelectorAll('footer a')].map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('https://freddiefujiwara.com/');
  });

  it('秘密値らしい文字列を含まない', () => {
    expect(html).not.toMatch(/#share=|#magic=|ghp_|github_pat_|sk-[A-Za-z0-9]{20,}/);
  });
});
