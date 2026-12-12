# Google Stitch screen exports

These are the approved ScamShield LK screen designs, exported from [the Stitch project](https://stitch.withgoogle.com/projects/5801247247229699441). Each folder holds one screen:

- `screen.png` is the visual target.
- `code.html` is a reference for design tokens (colours, type scale, spacing, radius) and copy.

**Do not copy `code.html` into the app.** It loads Tailwind, Google Fonts and Material Symbols from CDNs, which the app's nonce Content Security Policy blocks. It also hard-codes sample alerts, reports, people and contact channels that must never appear as real data. Rebuild each screen from the shared components in `components/ui/`.

Where a screen conflicts with `CLAUDE.md`, `AGENTS.md` or the privacy, AI-safety and moderation guides, the rules win. [`../../UI_ALIGNMENT_WORKFLOW.md`](../../UI_ALIGNMENT_WORKFLOW.md) maps each screen to its route and records how each conflict was resolved.

`scamshield_lk_sign_in_create_account` shows a self-service "Create account" flow. It is kept for reference only: self-service sign-up is excluded (decision D1).
