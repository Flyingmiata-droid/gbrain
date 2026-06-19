// TODO-1: pack-aware gazetteer in by-mention auto-linker.
//
// Pins that buildGazetteer honors opts.entityTypes: a custom 'ticker' entity
// is linkable only when its type is passed; the default floor
// (person/company/organization/entity) ignores it.

import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import { PGLiteEngine } from '../src/core/pglite-engine.ts';
import { buildGazetteer, findMentionedEntities } from '../src/core/by-mention.ts';
import type { PageInput } from '../src/core/types.ts';

let engine: PGLiteEngine;

beforeAll(async () => {
  engine = new PGLiteEngine();
  await engine.connect({});
  await engine.initSchema();
  await engine.putPage('tickers/palantir', {
    type: 'ticker', title: 'Palantir', compiled_truth: 'PLTR',
  } as PageInput);
});

afterAll(async () => {
  await engine.disconnect();
});

const scanText = 'Bought more Palantir today after the dip.';
const scanOpts = { fromSlug: 'daily/2026-06-19', fromSourceId: 'default' };

describe('buildGazetteer entityTypes (TODO-1)', () => {
  test('default floor ignores custom ticker entity', async () => {
    const gz = await buildGazetteer(engine);
    const mentions = findMentionedEntities(scanText, gz, scanOpts);
    expect(mentions.some((m) => m.slug === 'tickers/palantir')).toBe(false);
  });

  test('passing entityTypes:[ticker] links the ticker mention', async () => {
    const gz = await buildGazetteer(engine, { entityTypes: ['ticker'] });
    const mentions = findMentionedEntities(scanText, gz, scanOpts);
    expect(mentions.some((m) => m.slug === 'tickers/palantir')).toBe(true);
  });
});
