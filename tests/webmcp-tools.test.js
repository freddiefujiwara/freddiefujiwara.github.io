import { describe, it, expect, vi } from 'vitest';
import { loadPage, runI18n, webMcpJs, webMcpToolsJs } from './helpers.js';

// 実物の index.html にツールを読み込み、偽の modelContext に登録された
// ツールを呼んで中身を確かめる。
function setup({ withContext = true, withHelper = true, url } = {}) {
  const { window, document } = loadPage(url ? { url } : {});
  const registered = [];
  if (withContext) {
    document.modelContext = {
      registerTool: vi.fn((tool, { signal }) => registered.push({ tool, signal })),
    };
  }
  if (withHelper) window.eval(webMcpJs);
  window.eval(webMcpToolsJs);
  const tools = Object.fromEntries(registered.map((r) => [r.tool.name, r.tool]));
  return { window, document, registered, tools };
}

describe('webmcp-tools.js（トップページの WebMCP ツール）', () => {
  it('読み取り専用のツールを4つ登録する', () => {
    const { registered } = setup();
    expect(registered.map((r) => r.tool.name)).toEqual([
      'get_site_profile',
      'list_profile_links',
      'list_popular_articles',
      'list_series_posts',
    ]);
    for (const { tool, signal } of registered) {
      expect(tool.annotations.readOnlyHint).toBe(true);
      expect(tool.inputSchema.type).toBe('object');
      expect(tool.description.length).toBeGreaterThan(20);
      expect(signal.aborted).toBe(false);
    }
  });

  it('WebMCP の無いブラウザやヘルパーが無いときは何もしない', () => {
    expect(() => setup({ withContext: false })).not.toThrow();
    const { document } = setup({ withHelper: false });
    expect(document.modelContext.registerTool).not.toHaveBeenCalled();
  });

  it('get_site_profile はプロフィールと数字を返す', async () => {
    const { tools } = setup();
    const profile = await tools.get_site_profile.execute({});
    expect(profile.lang).toBe('ja');
    expect(profile.name).toBe('藤原史和');
    expect(profile.roman_name).toBe('FUMIKAZU FUJIWARA');
    expect(profile.tagline).toBe('川口を歩くQAエンジニア');
    expect(profile.location).toContain('Kawaguchi');
    expect(profile.lead.length).toBeGreaterThan(10);
    expect(profile.facts[0]).toEqual({ label: '名前', value: '藤原史和（ふじわら ふみかず）' });
    expect(profile.facts.map((f) => f.label)).toEqual(['名前', '拠点', '出身', '関心']);
    expect(profile.stats).toHaveLength(4);
    expect(profile.stats[0].value).toBe('4,000人');
    expect(profile.stats[0].label).toContain('延べフォロワー数');
    expect(profile.stats_note).toBe('数字は自動更新しています');
  });

  it('get_site_profile は表示言語の文言を返す', async () => {
    const { window, document } = loadPage({ url: 'https://freddiefujiwara.com/en/' });
    const registered = [];
    document.modelContext = { registerTool: (tool) => registered.push(tool) };
    runI18n(window);
    window.SiteI18n.applyLang('en');
    window.eval(webMcpJs);
    window.eval(webMcpToolsJs);
    const profile = await registered[0].execute();
    expect(profile.lang).toBe('en');
    expect(profile.facts[0].label).not.toBe('名前');
  });

  it('list_profile_links はグループごとのリンクを返す', async () => {
    const { tools } = setup();
    const all = await tools.list_profile_links.execute({});
    expect(all.groups.map((g) => g.group)).toEqual(['activity', 'site', 'sns', 'reviews', 'profile', 'tools']);
    const activity = all.groups[0];
    expect(activity.title).toBe('活動・発信');
    expect(activity.links[0]).toEqual({
      label: 'Instagram',
      url: 'https://freddiefujiwara.com/instagram',
      description: expect.stringContaining('リール'),
    });
    const sns = await tools.list_profile_links.execute({ group: 'sns' });
    expect(sns.groups).toHaveLength(1);
    expect(sns.groups[0].links[0]).toEqual({ label: 'Instagram', url: 'https://www.instagram.com/freddiefujiwara' });
    expect((await tools.list_profile_links.execute({ group: 'bogus' })).groups).toHaveLength(6);
    expect((await tools.list_profile_links.execute()).groups).toHaveLength(6);
    const profile = await tools.list_profile_links.execute({ group: 'profile' });
    expect(profile.groups[0].links.map((l) => l.label)).toContain('GitHub');
  });

  it('list_popular_articles は表示中のカードを返す', async () => {
    const { tools, document } = setup();
    const result = await tools.list_popular_articles.execute({});
    expect(result.heading).toBe('よく読まれている記事');
    expect(result.articles).toHaveLength(document.querySelectorAll('#articles .act').length);
    expect(result.articles[0].title).toBe(document.querySelector('#articles .act h3').textContent.trim());
    expect(result.articles[0].url).toMatch(/^https:\/\/freddiefujiwara\.com\/blog\//);
    expect((await tools.list_popular_articles.execute({ limit: 2 })).articles).toHaveLength(2);
    expect((await tools.list_popular_articles.execute({ limit: 0 })).articles).toHaveLength(1);
    expect((await tools.list_popular_articles.execute()).articles.length).toBeLessThanOrEqual(5);
  });

  it('list_series_posts はシリーズ記事を日付つきで返す', async () => {
    const { tools } = setup();
    const result = await tools.list_series_posts.execute({ limit: 2 });
    expect(result.series).toContain('サイト運営の裏側');
    expect(result.posts).toHaveLength(2);
    expect(result.posts[0].date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(result.posts[0].title.length).toBeGreaterThan(0);
    expect(result.posts[0].url).toMatch(/^https:\/\/freddiefujiwara\.com\/blog\//);
    expect((await tools.list_series_posts.execute({ limit: 'x' })).posts.length).toBeGreaterThan(2);
  });

  it('長い文言は切り詰める', async () => {
    const { tools, document } = setup();
    document.querySelector('#articles .act h3').textContent = 'あ'.repeat(400);
    const result = await tools.list_popular_articles.execute({ limit: 1 });
    expect(result.articles[0].title).toHaveLength(301);
    expect(result.articles[0].title.endsWith('…')).toBe(true);
  });
});
