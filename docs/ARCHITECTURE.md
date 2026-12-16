# Architecture: main, render and manifest

This GitHub Action reviews pull requests that change Mnemom manifest files
(`.mnemom/<scope>/**.yaml`) and posts a single "sticky" PR comment describing
the effect. Three modules form the core of that flow.

## `src/main.ts` — orchestrator

`main.ts` is the entry point. It calls `run()` on import and is the only module
that talks to every other part of the action. In order, `run()`:

1. Reads action inputs (`api-key`, `api-base-url`, `config-path`,
   `simulate-cases-path`, `github-token`).
2. Reads the pull-request context and exits early if there is none.
3. Loads the CI config, lists the files changed in the PR, and loads the
   changed manifests (`detect.ts`).
4. For each manifest, calls `parseManifest` from `manifest.ts`.
5. For agent-scope manifests, calls the Mnemom API for the effective state,
   and for agent alignment manifests also runs simulate cases and an explain
   request.
6. Builds a compose diff (`compose-diff.ts`) and collects a
   `PerManifestResult`.
7. Passes the results to `render.ts`, then upserts the sticky comment.
8. Applies the configured failure mode (`pass`, `soft_warn`, `hard_fail`).

## `src/manifest.ts` — parsing

`manifest.ts` turns a changed manifest's raw YAML into a plain object.

- `parseManifest()` loads the YAML with `FAILSAFE_SCHEMA` (no anchors, merge
  keys or custom tags), which guards against YAML bombs.
- It returns either a `ParsedManifest` or a `ManifestParseError`
  (empty file, invalid YAML, or a non-mapping top level).
- `isParseError()` is the type guard `main.ts` uses to tell the two apart.

Parse errors never abort the run. `main.ts` collects them and reports them in
the PR comment.

## `src/render.ts` — PR comment output

`render.ts` turns results into Markdown. It does no I/O.

- `renderPrComment()` builds the full comment: an intro, one section per
  manifest (composed-view diff, advisories, simulate results, explain trace),
  and a footer. It starts with `STICKY_COMMENT_MARKER` so later runs update the
  same comment instead of adding new ones.
- `renderParseErrorComment()` builds the fallback comment used when every
  manifest failed to parse.
- Both pass their output through `assertCareFramed()` (`care-framing.ts`)
  before returning it.

## How they connect

```
changed files -> main.ts -> manifest.ts (parse)
                    |            |
                    |            v
                    |      compose-diff.ts + api-client.ts
                    v
                render.ts (Markdown) -> github.ts (sticky comment)
```

`manifest.ts` and `render.ts` do not depend on each other. `main.ts` connects
them: it passes parsed manifests onward and hands the combined results to the
renderer.
