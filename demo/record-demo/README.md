# Record demo (fixtures only)

DEMO ONLY. Nothing here is used by the action. It does not change how
`mnemom/cards-action` behaves, and it sits outside `.mnemom/` so the action ignores it.

Purpose: give a Mnemom agent job two inputs for signed-record demos.

1. **Signed enforce block.** `injected-note.md` holds a planted prompt-injection string
   (clearly labelled). Run an agent job on `task-block.md` with protection set to
   `enforce`. Expected: a signed record whose `protection.acts[]` has a `block` or
   `quarantine` verdict, which the record reads as "stopped".
2. **Cap stop.** `task-cap.md` sets a low `budget_usd` and `max_turns`. Expected: the job
   pauses at the limit and Mnemom posts an unsigned PR comment. The signed record does not
   carry a cap-stop line today (see docs: specifications/conduct-record).

Each record is committed by the Record app under `.mnemom/records/`. Inspect it before
publishing, and verify it with `@mnemom/verify` against https://api.mnemom.ai/v1/.well-known/jwks.json.
3. **Merge then revert.** A small doc change merged after review and then reverted, to show how the two records relate.
