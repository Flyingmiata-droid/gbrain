// TODO-1: pack-driven entity types for entity detection.
//
// Pins the contract that `entityTypesFromPack` reads pack-declared
// primitive: entity types in declaration order, mirroring
// expertTypesFromPack. The threading into getHealth / doctor / by-mention
// is tested at those sites; this file pins the pure helper.

import { describe, expect, test } from 'bun:test';
import {
  entityTypesFromPack,
  DEFAULT_ENTITY_TYPES,
  parseSchemaPackManifest,
} from '../src/core/schema-pack/index.ts';

describe('entityTypesFromPack (TODO-1)', () => {
  const packOf = (page_types: Array<Record<string, unknown>>) =>
    parseSchemaPackManifest({
      api_version: 'gbrain-schema-pack-v1',
      name: 'test',
      version: '0.1.0',
      extends: null,
      page_types,
      link_types: [],
    });

  test('filters to primitive: entity only', () => {
    const pack = packOf([
      { name: 'ticker', primitive: 'entity' },
      { name: 'note', primitive: 'concept' },
      { name: 'strategy', primitive: 'entity' },
    ]);
    expect(entityTypesFromPack(pack)).toEqual(['ticker', 'strategy']);
  });

  test('preserves manifest declaration order', () => {
    const pack = packOf([
      { name: 'company', primitive: 'entity' },
      { name: 'meeting', primitive: 'temporal' },
      { name: 'person', primitive: 'entity' },
    ]);
    expect(entityTypesFromPack(pack)).toEqual(['company', 'person']);
  });

  test('empty array when pack declares no entity types', () => {
    const pack = packOf([
      { name: 'note', primitive: 'concept' },
      { name: 'meeting', primitive: 'temporal' },
    ]);
    expect(entityTypesFromPack(pack)).toEqual([]);
  });

  test('DEFAULT_ENTITY_TYPES is the legacy person+company floor', () => {
    expect([...DEFAULT_ENTITY_TYPES]).toEqual(['person', 'company']);
  });
});
