import { describe, it, expect, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { webMcpJs } from './helpers.js';

// 素の <script> 版の共通ヘルパー（window.SiteWebMcp）を、偽の
// modelContext（registerTool の呼び出しを記録するだけ）で確かめる。
function setup(prepare) {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'https://freddiefujiwara.com/',
    runScripts: 'outside-only',
  });
  if (prepare) prepare(dom.window);
  dom.window.eval(webMcpJs);
  return dom.window;
}

function fakeContext() {
  const calls = [];
  return { calls, registerTool: vi.fn((tool, options) => calls.push({ tool, options })) };
}

const tools = [{ name: 'a' }, { name: 'b' }];

describe('webmcp.js（WebMCP 共通ヘルパー）', () => {
  it('WebMCP の無いブラウザでは何もしない', () => {
    const { SiteWebMcp } = setup();
    expect(SiteWebMcp.getModelContext()).toBeNull();
    expect(SiteWebMcp.getModelContext(null)).toBeNull();
    expect(SiteWebMcp.getModelContext({ navigator: { modelContext: {} } })).toBeNull();
    expect(SiteWebMcp.registerWebMcpTools(tools)).toBeNull();
  });

  it('document.modelContext を navigator.modelContext より優先する', () => {
    const { SiteWebMcp } = setup();
    const fromDocument = fakeContext();
    const fromNavigator = fakeContext();
    const scope = { document: { modelContext: fromDocument }, navigator: { modelContext: fromNavigator } };
    expect(SiteWebMcp.getModelContext(scope)).toBe(fromDocument);
    SiteWebMcp.registerWebMcpTools(tools, { scope });
    expect(fromDocument.registerTool).toHaveBeenCalledTimes(2);
    expect(fromNavigator.registerTool).not.toHaveBeenCalled();
    expect(SiteWebMcp.getModelContext({ navigator: { modelContext: fromNavigator } })).toBe(fromNavigator);
  });

  it('ページの document.modelContext にすべてのツールを登録し、abort で外す', () => {
    const context = fakeContext();
    const window = setup((w) => { w.document.modelContext = context; });
    const controller = window.SiteWebMcp.registerWebMcpTools(tools);
    expect(context.calls.map((c) => c.tool.name)).toEqual(['a', 'b']);
    const signal = context.calls[0].options.signal;
    expect(context.calls[1].options.signal).toBe(signal);
    expect(signal.aborted).toBe(false);
    controller.abort();
    expect(signal.aborted).toBe(true);
  });

  it('外から渡した signal に従う', () => {
    const window = setup();
    const scope = { document: { modelContext: fakeContext() } };
    const outer = new window.AbortController();
    const controller = window.SiteWebMcp.registerWebMcpTools(tools, { scope, signal: outer.signal });
    outer.abort();
    expect(controller.signal.aborted).toBe(true);
    const already = new window.AbortController();
    already.abort();
    expect(window.SiteWebMcp.registerWebMcpTools(tools, { scope, signal: already.signal }).signal.aborted).toBe(true);
  });

  it('登録に失敗したツールがあっても残りを登録する', async () => {
    const window = setup();
    const warn = vi.spyOn(window.console, 'warn').mockImplementation(() => {});
    const context = {
      registerTool: vi.fn()
        .mockImplementationOnce(() => { throw new Error('sync'); })
        .mockImplementationOnce(() => Promise.reject(new Error('async')))
        .mockImplementationOnce(() => undefined),
    };
    window.SiteWebMcp.registerWebMcpTools([...tools, { name: 'c' }], { scope: { document: { modelContext: context } } });
    await new Promise((r) => setTimeout(r, 0));
    expect(context.registerTool).toHaveBeenCalledTimes(3);
    expect(warn).toHaveBeenCalledTimes(2);
  });
});
