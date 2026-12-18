import * as path from 'node:path';
import * as fs from 'node:fs/promises';
import type { ChangedManifest } from './types.js';
import { classifyManifestPath } from './paths/index.js';

export { classifyManifestPath };

/**
 * Read a manifest file from disk and return a ChangedManifest record.
 * Surfaces both the classified triple and the raw YAML text.
 */
export async function loadChangedManifest(
  repoRoot: string,
  relativePath: string,
): Promise<ChangedManifest | null> {
  const classified = classifyManifestPath(relativePath);
  if (!classified) return null;
  const abs = path.join(repoRoot, relativePath);
  let raw: string;
  try {
    raw = await fs.readFile(abs, 'utf8');
  } catch {
    return null;
  }
  return {
    path: relativePath,
    resource: classified.resource,
    scope: classified.scope,
    scope_id: classified.scope_id,
    raw_yaml: raw,
  };
}

/**
 * Load every changed manifest the caller has identified.
 *
 * Caller provides the path list (e.g. from the GitHub PR API or
 * `git diff --name-only`). This helper filters down to manifest paths,
 * classifies them, and reads their bodies.
 */
export async function loadChangedManifests(
  repoRoot: string,
  changedPaths: ReadonlyArray<string>,
): Promise<ChangedManifest[]> {
  const out: ChangedManifest[] = [];
  for (const rel of changedPaths) {
    const m = await loadChangedManifest(repoRoot, rel);
    if (m) out.push(m);
  }
  return out;
}
