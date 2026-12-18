# Retired check suites

These suites verified Revision 01–03 behaviour that Revision 04 (D-073–D-079) deliberately replaced: the custom cursor and its comparison, the announcement strip, the Index menu, plane/turntable logo variants, the eight-slot placeholder catalogue, `/collection`, `/homeware`, `/supply`, `/ready-to-wear`, and the pinned horizontal editorial sequence.

They are kept unchanged for history. Their still-valid concerns are covered by:
- `scripts/rev04-checks.mjs`: header, logo, navigation, homepage, Shop, product pages, auction and Archive;
- `scripts/phase03-checks.mjs`, `phase04-checks.mjs`: product world, rotation, bag, checkout;
- `scripts/phase05-audit.mjs`: axe WCAG 2.2 AA, keyboard, overflow and vitals.

They are not part of `npm run test:e2e`.

- `rev04-checks.mjs` — Revision 04 suite, superseded by `scripts/rev05-checks.mjs`
  (Rev 05 replaced the header, logo, homepage order, catalogue hover spin,
  Standalone garments and the Glacier Blue bag). Every Rev 04 rule Rev 05
  kept is still asserted in the Rev 05 suite.
