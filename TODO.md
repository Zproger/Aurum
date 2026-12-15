# Technical improvement backlog

## Avoid iOS focus zoom in authentication fields

- **Problem:** credential inputs inherit the labels' small text size, which may cause iOS Safari to zoom when a field receives focus.
- **Why it matters:** unexpected zoom can disrupt the mobile sign-in layout and make controls harder to reach.
- **Suggested direction:** apply explicit 16px-or-larger input text without conflicting shared utilities, and verify focus behavior on a real iOS browser.

## Explicit legacy ownership migration remains a separate deliverable

- **Current boundary:** populated legacy upgrades preserve financial rows in the `NULL` workspace namespace; they do not create an initial owner or transfer records. Compatibility tests cover repeated upgrades/startup seeds and transactional rejection of an already scoped budget category.
- **Remaining work:** design and independently review explicit administrator bootstrap and ownership backfill across every financial family, with invalid relationships failing closed. Do not infer ownership from existing categories or enable auth/readiness as part of this repair.

## Extend populated upgrade and downgrade regression coverage

- **Problem:** populated fixtures exercise core finances, budgets, settings, goals and assets, but recurring, crypto, investment, categorization-rule and envelope tables are empty. An installation already at head under the previous migration files is checked statically, and downgrade roundtrips use empty databases.
- **Why it matters:** broader linked fixtures will detect unintended changes in future migrations; scoped installations cannot treat downgrade as a general rollback because restoring global uniqueness may reject scoped duplicates.
- **Suggested direction:** add representative linked records for untouched families, an old-head no-op upgrade fixture, and populated NULL-only downgrade preservation tests. Keep these separate from auth activation and ownership backfill.

## Refresh pinned Docker GitHub Actions for their Node.js runtime migration

- **Problem:** the successful GHCR image workflow emitted GitHub's October 3, 2026 warning that the pinned Docker login, metadata, and build-push actions still target deprecated Node.js 20 and are currently forced onto Node.js 24 runners.
- **Why it matters:** the workflow succeeds today, but an eventual removal of the compatibility shim could block image publishing and therefore CasaOS recovery/updates.
- **Suggested direction:** periodically review trusted immutable releases of the three Docker actions that natively support the current GitHub Actions runtime, update all pins together, and re-run the independent workflow review.

## Collapse duplicated dark-theme tokens in index.css

- **Problem:** every color token is declared twice (light `@theme` value and a `.dark` override), so a new token can easily get a light value without a dark one.
- **Why it matters:** a missed dark override silently ships unreadable contrast in dark mode.
- **Suggested direction:** move to `light-dark()` once the oldest supported Telegram/Android WebView handles it, or generate both blocks from one table; keep the contrast test in `components/ui/colorContrast.test.ts` covering both themes.

## Split oversized frontend modules

- **Problem:** `lib/i18n.ts`, `TransactionFormModal.tsx` and `CsvImportPage.tsx` have grown into single files that mix unrelated concerns.
- **Why it matters:** large files make review harder and raise the chance that a change in one flow breaks another.
- **Suggested direction:** split i18n dictionaries per feature area behind the same `t()` API; extract form sections and import steps into their own components with tests.

## Group the 18-item navigation into sections

- **Problem:** the sidebar lists every page in one flat list.
- **Why it matters:** related pages (imports, investments, planning) are hard to find, especially in the mobile drawer.
- **Suggested direction:** group items under short section headings, keep `activeNavItem`/`documentTitle` in `lib/navigation.ts` as the single source, and verify collapsed-sidebar tooltips still work.

## Goal names are truncated by amounts on mobile

- **Problem:** at 375px the goal card header puts the name and the amounts on one row, so longer names are cut off.
- **Suggested direction:** stack amounts under the name below the `sm` breakpoint and allow the name to wrap to two lines.
