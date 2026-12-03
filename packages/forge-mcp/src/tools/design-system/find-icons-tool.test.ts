import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FindIconsTool } from './find-icons-tool.js';
import { _resetIconSearchServiceForTests } from '../../services/icon-search-service.js';

const icons = [
  { name: 'person', data: '', keywords: ['user icon', 'profile'] },
  { name: 'star', data: '', keywords: ['favorite'] },
  { name: 'location_on', data: '', keywords: ['map marker', 'place'] },
  { name: 'restaurant', data: '', keywords: ['dining', 'food'] }
];

const textOf = (result: Awaited<ReturnType<FindIconsTool['execute']>>): string => (result.content[0].type === 'text' ? result.content[0].text : '');

describe('FindIconsTool', () => {
  const tool = new FindIconsTool();

  beforeEach(() => {
    vi.restoreAllMocks();
    _resetIconSearchServiceForTests();
    vi.spyOn(global, 'fetch').mockResolvedValue({ ok: true, json: () => Promise.resolve(icons) } as Response);
  });

  it('should group results per query when several queries are given', async () => {
    const text = textOf(await tool.execute({ queries: ['location place', 'star favorite', 'restaurant food'] }));

    expect(text).toContain('## "location place"');
    expect(text).toContain('`location_on`');
    expect(text).toContain('`star`');
    expect(text).toContain('`restaurant`');
  });

  it('should verify exact names and suggest close matches for missing ones', async () => {
    const text = textOf(await tool.execute({ verify: ['person', 'restaraunt'] }));

    expect(text).toContain('Verified: person');
    expect(text).toContain('Not found: `restaraunt`');
    expect(text).toContain('restaurant');
  });

  it('should omit import and registration snippets unless include_usage is set', async () => {
    const without = textOf(await tool.execute({ query: 'star' }));
    const withUsage = textOf(await tool.execute({ query: 'star', include_usage: true }));

    expect(without).not.toContain('IconRegistry');
    expect(withUsage).toContain('IconRegistry.define');
    expect(withUsage).toContain('tylIconStar');
  });

  it('should ask for input when nothing is provided', async () => {
    await expect(tool.execute({})).rejects.toThrow('Provide `query`, `queries`, or `verify`');
  });

  it('should fail every concurrent search when the icon catalog cannot load', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({ ok: false, statusText: 'Service Unavailable' } as Response);

    const results = await Promise.allSettled([tool.execute({ verify: ['person'] }), tool.execute({ verify: ['star'] })]);

    expect(results.map(result => result.status)).toEqual(['rejected', 'rejected']);
  });

  it('should time out the icon catalog fetch', async () => {
    await tool.execute({ verify: ['person'] });

    expect(vi.mocked(fetch).mock.calls[0][1]?.signal).toBeInstanceOf(AbortSignal);
  });

  it('should retry loading the icon catalog after a failed load', async () => {
    const fetchMock = vi.spyOn(global, 'fetch').mockResolvedValueOnce({ ok: false, statusText: 'Service Unavailable' } as Response);
    fetchMock.mockResolvedValue({ ok: true, json: () => Promise.resolve(icons) } as Response);

    await expect(tool.execute({ verify: ['person'] })).rejects.toThrow('Service Unavailable');
    expect(textOf(await tool.execute({ verify: ['person'] }))).toContain('Verified: person');
  });
});
