# Change Log

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](http://keepachangelog.com/)
and this project adheres to [Semantic Versioning](http://semver.org/).

## [Unreleased]

## [1.0.0] - Unreleased

### Breaking

- Icons default to `currentColor` and inherit the parent CSS `color` instead of rendering `#000000`.
- The `color` prop is applied through the `<svg>` `color` attribute; icon shapes use `currentColor`.
- Icon modules moved from `assets/<Name>Icon/` to `icons/<Name>Icon`; deep imports of `dist/assets/...` no longer resolve.
- Icon components and `PrettyIcons` are `forwardRef` components (objects, not plain functions).
- The package has no default export; use `import { PrettyIcons } from "js-pretty-icons"`.
- ESM files are `.mjs` (`dist/index.mjs`); CJS stays `.js` under `dist/cjs/`.
- Deep imports outside `exports` (for example `js-pretty-icons/dist/...`) are blocked.

### Added

- `size` prop (`number | string`); `width` and `height` override it, and the default stays 32.
- Any other SVG prop (`style`, `onClick`, `id`, `data-*`, `aria-*`, `role`, ...) is forwarded to the `<svg>`; explicit `aria-*` and `role` override the computed accessibility props.
- `ref` support on every icon and on `PrettyIcons`, pointing to the `<svg>` element.
- SVG sources in `src/svg/` as the single source of truth; `npm run generate:registry` runs SVGO and generates `src/icons/*Icon.tsx`, the registry, the exports and the `Icons` type.
- Geometry fixture test proving the migration did not change any icon shape.
- `js-pretty-icons/icons/<Name>Icon` subpath exports with named and default exports.
- Per-format type declarations: `.d.mts` for `import`, `.d.ts` for `require`, one per module.
- `npm run test:package` smoke test of the built package, run in CI.

### Changed

- Output targets ES2020 (native `const`, arrow functions, object spread).
- `tslib` is no longer shipped or imported by the build output.

### Fixed

- `HeartIcon` used kebab-case `fill-rule`/`clip-rule` JSX attributes (React warning); they are now `fillRule`/`clipRule`.
- `CartVariantTwoIcon` used an invalid `stroke-Linecap` attribute that browsers ignored; it is now `strokeLinecap`, so its round line caps apply.
- `LocationVariantOneIcon` had the class `location-variation-1-icon`; it is now `location-variant-1-icon` like every other icon.

## [0.4.0] - 2026-06-11

### Added

- Optional `ariaLabel` and `title` props on all icons via shared `BaseIconSvg` wrapper; icons are decorative by default (`aria-hidden="true"`) unless labeled.
- Code-generated icon registry via `npm run generate:registry`, producing `src/registry/iconRegistry.ts` and `src/registry/iconExports.ts`.
- Named `PrettyIcons` export alongside the default export.
- Expanded tests: `BaseIconSvg.test.tsx`, consolidated `Icons.test.tsx` and `PrettyIcons.test.tsx`.

### Changed

- Rollup build switched to preserveModules dual output: ESM in `dist/`, CJS in `dist/cjs/` to improve tree-shaking for direct named icon imports.
- Package entry points updated: ESM is `dist/index.js` (was `dist/index.mjs`); CJS is `dist/cjs/index.js` (was `dist/index.js`).
- Build output is now modular files under `dist/` and `dist/cjs/`, not single bundled files.
- `PrettyIcons` reduced from hand-maintained inline icon map to registry lookup.
- `src/index.ts` auto-generated from registry instead of manual exports.
- All icon components refactored to use `BaseIconSvg` instead of inline `<svg>` markup.
- Icons now emit `aria-hidden="true"` by default; apps or tests expecting unlabeled SVGs should pass `ariaLabel` or `title`.
- CI pipeline runs registry generation, verifies generated files are committed, coverage tests, and build.
- `prepublish:check` now runs `generate:registry` and `test:coverage`.
- README props table translated to English with accessibility documentation.
- Docs site theme toggle uses `MoonIcon` and `SunIcon` from the package.

### Fixed

- Icon `className` no longer renders literal `"undefined"` when omitted.

### Removed

- Terser minification from the library build.
- Legacy per-icon tests in `src/__tests__/`.

## [0.3.2] - 2026-06-10

### Fixed

- Publishing changes after build and adding a prePublishOnly script

## [0.3.1] - 2026-06-10

### Fixed

- Fixed background block rendering for `git-branch`, `git-pull-request`, `git-commit`, `moon`, `terminal`, and `terminal-variant-1` by removing erroneous full-size fills.

## [0.3.0] - 2026-06-10

### Added

- Added 80 new icons: browsers and web (`github`, `chrome`, `firefox`, `internet-globe`, `internet-globe-variant-1`, `microsoft-edge`, `internet-explorer`, `brave`, `opera`, `safari`, `feed`, `external-link`, `wifi`, `wifi-low`, `wifi-medium`, `wifi-very-low`, `wifi-exclamation`, `wifi-slash`), git and dev tools (`git`, `git-variant-1`, `git-merge`, `git-merge-variant-1`, `git-commit`, `git-commit-variant-1`, `git-branch`, `git-branch-variant-1`, `git-pull-request`, `git-pull-request-variant-1`, `code`, `code-variant-1`, `terminal`, `terminal-variant-1`, `terminal-variant-2`, `bug`, `bug-slash`, `docker`, `npm`, `npm-variant-1`, `vercel`, `vercel-variant-1`, `stackoverflow`, `bitbucket`, `bitbucket-variant-1`, `gitlab`, `gitlab-variant-1`), social and platforms (`youtube`, `youtube-variant-1`, `tiktok`, `linkedin`, `linkedin-variant-1`, `telegram`, `telegram-variant-1`, `discord`, `discord-variant-1`, `twitch`, `reddit`, `pinterest`, `pinterest-variant-1`, `snapchat`, `snapchat-variant-1`, `slack`, `skype`, `signal`, `microsoft-teams`, `google-meet`, `meta`, `google`, `google-variant-1`, `google-drive`, `apple`, `microsoft`, `windows`), and theme/status (`moon`, `moon-variant-1`, `moon-in-the-sea`, `sun`, `sun-variant-1`, `sun-in-the-sea`, `warning-circle`, `warning-triangle`).

## [0.2.1] - 2026-04-07

### Fixed

- Adjusted README file.

## [0.2.0] - 2026-04-07

### Added

- Added Jest test suites for icon exports and the `PrettyIcons` wrapper, including coverage execution via `test:coverage`.
- Added a GitHub Pages documentation app in `page/` (Vite + React + TypeScript + HashRouter) with Home and Icon Catalog pages.
- Added GitHub Actions workflow for Pages deployment (`.github/workflows/pages-deploy.yml`) and configured docs build/deploy pipeline.
- Added a new sparkles favicon for the docs page (`page/public/sparkles-favicon.svg`).
- Added many new icon assets/components and corresponding exports across the library.

### Changed

- Updated package metadata and packaging/build configuration (license, exports, sideEffects, bugs/homepage links, and scripts).
- Updated CI workflow to validate lint and tests in the same pipeline (`.github/workflows/ci.yml`).
- Updated icon catalog UI to show human-readable icon name, usage key (`icon="..."`), and JSX usage (`<IconName />`).
- Updated icon preview behavior in docs to use theme-aware colors (white in dark mode, black in light mode).
- Updated `README.md` icon catalog layout to the mixed HTML + Markdown table format with balanced columns.

### Fixed

- Fixed `PrettyIcons` test import to use the named export and avoid invalid element render errors.
- Fixed dark mode visibility for `CameraVariantFourIcon`, `ProfileVariantOneIcon`, and `RefreshIcon` by removing hardcoded white backgrounds.
- Fixed noisy successful test output and ensured coverage summary is printed at the end of test coverage runs.

## [0.1.2] - 2026-03-22

### Added

- Implemented Filter, Filter Variant 1, Double Chevron, Close, Question and exclamation marks, added them to README file, implemented commit and PR validations.

## [0.1.0] - 2025-02-10

### Added

- Implemented Anchor Link, Bag, Bag Variant 1, Bag Variant 2, Cart, Cart Variant 1, Cart Variant 2, Facebook, Half Heart Filled, Half Heart, Half Star Filled, Half Star, Heart Filled, Heart, Home, Home Variant 1, Instagram, Instagram Old, Location, Location Variant 1, Menu, Messenger, Profile, Profile Variant 1, Search, Star Filled, Star, Twitter and Whatsapp Icons, implemented className prop, rewrite of README file.

## [0.0.2] - 2025-02-09

### Added

- Implemented Chevron Right and Left icons and removing "any" types.

## [0.0.1] - 2025-02-09

### Added

- Package Initial Configuration and Chevron Down and Up Icons.
