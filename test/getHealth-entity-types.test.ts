// TODO-1: getHealth(entityTypes) is pack-aware (PGLite path).
//
// Pins two contracts on the higher-risk engine (the $1 array-binding path):
//   1. Default arg behaves like pre-patch: only person/company count as
//      entities, so a custom 'widget' entity page is NOT credited.
//   2. Passing entityTypes including 'widget' counts it — timeline_coverage
//      drops from 1.0 (alice only) to 0.5 (alice + widget, widget untimelined),
//      proving the custom type entered the entity_pages CTE.

import { describe, test, expect, beforeAll, afterAll, beforeEach } from 'bun:test';
import { PGLiteEngine } from '../src/core/pglite-engine.ts';
import type { PageInput } from '../src/core/types.ts';

let engine: PGLiteEngine;

beforeAll(async () => {
  engine = new PGLiteEngine();
  await engine.connect({}); // in-memory
  await engine.initSchema();
});

afterAll(async () => {
  await engine.disconnect();
});

async function truncateAll() {
  for (const t of ['content_chunks', 'links', 'tags', 'raw_data', 'timeline_entries', 'page_versions', 'ingest_log', 'pages']) {
    await (engine as any).db.exec(`DELETE FROM ${t}`);
  }
}

const base: PageInput = { type: 'concept', title: 'x', compiled_truth: 'x' };

describe('getHealth entityTypes (TODO-1)', () => {
  beforeEach(async () => {
    await truncateAll();
    // alice: a person entity WITH a timeline entry.
    await engine.putPage('people/alice', { ...base, type: 'person', title: 'Alice' });
    await engine.addTimelineEntry('people/alice', { date: '2024-01-15', summary: 'joined' });
    // foo: a custom 'widget' entity, NO timeline entry.
    await engine.putPage('widgets/foo', { ...base, type: 'widget', title: 'Foo' });
  });

  test('default arg ignores custom widget entity (pre-patch behavior)', async () => {
    const h = await engine.getHealth();
    // Only alice counts; she has a timeline entry → full coverage.
    expect(h.timeline_coverage).toBe(1);
    expect(h.most_connected.some((m) => m.slug === 'widgets/foo')).toBe(false);
  });

  test('passing widget counts it as an entity', async () => {
    const h = await engine.getHealth(['person', 'company', 'widget']);
    // alice (timelined) + foo (not) → 1 of 2 covered.
    expect(h.timeline_coverage).toBe(0.5);
  });
});
