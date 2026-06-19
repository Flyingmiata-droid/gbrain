// Pack-driven entity types (mirrors expert-types.ts for primitive: entity).
//
// Resolves TODO-1 (by-mention.ts D2/D10): entity detection reads the active
// schema pack instead of hardcoded ['person','company'] literals scattered
// across doctor.ts, the engines' getHealth, by-mention's gazetteer, and
// onboard checks.
//
// Unlike expert-types (where an empty list means "expert search not
// applicable"), entity detection has a legacy floor: callers that have no
// pack — or want pre-patch behavior — fall back to DEFAULT_ENTITY_TYPES.
// The getHealth engine signature uses that fallback as its default arg so
// un-threaded callers are byte-for-byte unchanged.

import type { SchemaPackManifest } from './manifest-v1.ts';

/**
 * Page-type names whose primitive is 'entity', in manifest declaration
 * order. For gbrain-base-v2 this returns ['person','company']; gbrain-base
 * additionally returns ['yc','civic'] because it declares them as
 * primitive: entity. Custom packs (e.g. gbrain-nick-v1) add their own
 * entity types such as ticker / strategy.
 *
 * Empty array means the pack declares NO entity types. Callers that need a
 * legacy floor should `entityTypesFromPack(pack) || DEFAULT_ENTITY_TYPES`
 * via length check, or rely on the getHealth default arg.
 */
export function entityTypesFromPack(
  pack: Pick<SchemaPackManifest, 'page_types'>,
): string[] {
  return pack.page_types
    .filter((pt) => pt.primitive === 'entity')
    .map((pt) => pt.name);
}

/** Legacy fallback when no pack is available (engine default param). */
export const DEFAULT_ENTITY_TYPES = ['person', 'company'] as const;
