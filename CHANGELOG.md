# Changelog

## [Unreleased]

- Care-framing doctrine test now scans every `.ts` file in `src/` (previously a hardcoded list that skipped `src/types.ts`).

## [1.0.0] — 2026-05-21

Initial release. Editorial-feedback GitHub Action for Mnemom alignment +
protection manifests.

### Features

- Detects changed `.mnemom/<scope>/**.yaml` files on every pull request.
- Posts a sticky, care-framed PR comment summarizing the proposed change:
  composed-view diff against the agent's current effective state,
  simulate verdicts for golden-path tool calls, and explain trace from
  the policy engine.
- Configurable failure mode via `.mnemom/ci-config.yaml`: `hard_fail`,
  `soft_warn`, or `pass` per simulate verdict.
- Care-framing doctrine enforced on all rendered prose — forbidden words
  surface as a self-test failure before any comment is posted.
- GitHub-only V1. GitLab, Bitbucket, Azure DevOps, Gitea, and Forgejo
  ports are post-V1-GA backlog.
- Read-only against the Mnemom API. Never PUTs or PATCHes. The merge
  step does not auto-publish; an operator runs `publish_manifest`
  separately to update the canonical card.

For org-wide enforcement (Semgrep + CodeQL rulesets, branch-protection
automation across N repos, compliance posture dashboard), see the
Mnemom Compliance Suite — Phase 6 deliverable.
