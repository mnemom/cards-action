import type { CardResource, CardScope } from '../types.js';

const MANIFEST_PATTERN =
  /^\.mnemom\/(agents|protection|orgs|teams|platform)\/(.+?)\.ya?ml$/;

export interface ParsedPath {
  resource: CardResource;
  scope: CardScope;
  scope_id: string;
}

/**
 * Classify a `.mnemom/...` manifest path into its (resource, scope, id)
 * triple. Returns null for paths outside the manifest tree or shapes the
 * action does not yet handle (including nested agent/protection paths,
 * whose id would otherwise contain a `/`).
 */
export function classifyManifestPath(p: string): ParsedPath | null {
  const m = MANIFEST_PATTERN.exec(p);
  if (!m) return null;

  const folder = m[1]!;
  const tail = m[2]!;

  switch (folder) {
    case 'agents':
      if (tail.includes('/')) return null;
      return { resource: 'alignment', scope: 'agent', scope_id: tail };
    case 'protection':
      if (tail.includes('/')) return null;
      return { resource: 'protection', scope: 'agent', scope_id: tail };
    case 'platform':
      return { resource: 'alignment', scope: 'platform', scope_id: tail };
    case 'orgs': {
      const orgMatch = /^([^/]+)\/(alignment|protection)$/.exec(tail);
      if (!orgMatch) return null;
      const orgId = orgMatch[1]!;
      const resource = orgMatch[2] as CardResource;
      return { resource, scope: 'org', scope_id: orgId };
    }
    case 'teams': {
      const teamMatch = /^([^/]+)\/(alignment|protection)$/.exec(tail);
      if (!teamMatch) return null;
      const teamId = teamMatch[1]!;
      const resource = teamMatch[2] as CardResource;
      return { resource, scope: 'team', scope_id: teamId };
    }
    default:
      return null;
  }
}
