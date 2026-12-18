# vimsplain

## 0.3.6

### Patch Changes

- [#95](https://github.com/oller/vimgym/pull/95) [`f3b2f4e`](https://github.com/oller/vimgym/commit/f3b2f4e80f2c7eb46ea678cebd4ac447a932dfe5) Thanks [@oller](https://github.com/oller)! - Narrow exported operator maps with as const satisfies and tighten handler types

## 0.3.5

### Patch Changes

- [#91](https://github.com/oller/vimgym/pull/91) [`5d06bc4`](https://github.com/oller/vimgym/commit/5d06bc40cd81f51b3c6b6b40d0c01f6e2f943e40) Thanks [@oller](https://github.com/oller)! - Fix count pluralization, leading-zero counts, visual/insert/command/search mode transitions, prototype-safe lookups, and package export ordering

## 0.3.4

### Patch Changes

- [#76](https://github.com/oller/vimgym/pull/76) [`685421b`](https://github.com/oller/vimgym/commit/685421b14c0a479cf59a36c181cecfb412dd7b99) Thanks [@oller](https://github.com/oller)! - Fix broken link in Acknowledgements and document remaining `SPECIAL_KEYS` and visual operator constants in README.

## 0.3.3

### Patch Changes

- [#68](https://github.com/oller/vimgym/pull/68) [`8720699`](https://github.com/oller/vimgym/commit/87206997e44f48e92d9e0a9a1e4d969ddf44db64) Thanks [@oller](https://github.com/oller)! - docs: trivial README tweak to verify release publishing

## 0.3.2

### Patch Changes

- [#28](https://github.com/oller/vimgym/pull/28) [`fac1574`](https://github.com/oller/vimgym/commit/fac1574f673c6071c8e0a2a1516b8b917587d645) Thanks [@oller](https://github.com/oller)! - Update README documentation with mutation testing badges, test suite verification instructions, and complete types and constants reference.

## 0.3.1

### Patch Changes

- [#26](https://github.com/oller/vimgym/pull/26) [`3052d91`](https://github.com/oller/vimgym/commit/3052d912cd4057462733134c99797475146e2172) Thanks [@oller](https://github.com/oller)! - Add Stryker mutation testing configuration and strengthen test suite assertions across visual, insert, search, and ex-command handlers.

## 0.3.0

### Minor Changes

- [#24](https://github.com/oller/vimgym/pull/24) [`cc78a44`](https://github.com/oller/vimgym/commit/cc78a446f80e2db0de181b519203768b16d0fe4d) Thanks [@oller](https://github.com/oller)! - Add sentence, paragraph, and counted word text objects, visual block multi-line insert/append operators, and expanded fast-check property tests.

## 0.2.1

### Patch Changes

- [#20](https://github.com/oller/vimgym/pull/20) [`a17e689`](https://github.com/oller/vimgym/commit/a17e689933e7c0f95b0ef5ba17e758e65a087a1f) Thanks [@oller](https://github.com/oller)! - Fix counted change commands and insert mode transitions, handle search and ex-command Esc cancellation and backspace editing, and add Ctrl navigation and scrolling modifiers.

## 0.2.0

### Minor Changes

- [#17](https://github.com/oller/vimgym/pull/17) [`f4b2e73`](https://github.com/oller/vimgym/commit/f4b2e73640a13571df74e07a2466b397ed50f5e9) Thanks [@oller](https://github.com/oller)! - **Internal Architecture Refactor:** The core parser has been completely rewritten from a monolithic loop into a highly performant, isolated Mode-based Handler architecture (Normal, Visual, Insert, Search, Command).
  **New Exports:** Added `VimMode` and `ParsingContext` types to the public API for developers who want to inspect or hook into the parser's internal state machine.
  **Bulletproof Reliability:** The parser is now backed by extensive property-based fuzzing and headless CodeMirror integration testing to guarantee 100% accurate, regression-free explanations.

## 0.1.7

### Patch Changes

- [#15](https://github.com/oller/vimgym/pull/15) [`553c90d`](https://github.com/oller/vimgym/commit/553c90d3ec490d34e169a56e871881d838468d9a) Thanks [@oller](https://github.com/oller)! - docs: remove unused MODIFIER_KEY_MAP import from README

## 0.1.6

### Patch Changes

- [#13](https://github.com/oller/vimgym/pull/13) [`3c3792d`](https://github.com/oller/vimgym/commit/3c3792d19b09431454251cf4ce5010bbf0ac2dff) Thanks [@oller](https://github.com/oller)! - fix: handle nested quotes in command descriptions for README generation

## 0.1.5

### Patch Changes

- [#11](https://github.com/oller/vimgym/pull/11) [`49727f8`](https://github.com/oller/vimgym/commit/49727f857ca80a60c40ffa19425433088ca74cd0) Thanks [@oller](https://github.com/oller)! - optimize contents of bundled package, now minified

## 0.1.4

### Patch Changes

- [#9](https://github.com/oller/vimgym/pull/9) [`7bafa31`](https://github.com/oller/vimgym/commit/7bafa3110e3ba7cb158f45418984be8ac85f6b62) Thanks [@oller](https://github.com/oller)! - docs(vimsplain): optimize README intro and add richer examples

## 0.1.3

### Patch Changes

- [#6](https://github.com/oller/vimgym/pull/6) [`804282a`](https://github.com/oller/vimgym/commit/804282a2a60dde7ab0863e177253b29acd1e5440) Thanks [@oller](https://github.com/oller)! - Fix visual mode operators (d, D, c, C, y, Y, x, X, s, S, ~, >, <, =, J, p, P, gc, gu, gU, g~, gq) now correctly explained as acting on the selection rather than with their normal-mode meanings. Also adds support for block visual mode ([C-v]).

## 0.1.2

### Patch Changes

- [#2](https://github.com/oller/vimgym/pull/2) [`160404f`](https://github.com/oller/vimgym/commit/160404f9c0218265672f17af6b41ed94e0ca3b96) Thanks [@oller](https://github.com/oller)! - Add npm version, downloads, CI status, and license badges to README.

## 0.1.1

### Patch Changes

- Add comprehensive test coverage for all command patterns and CI coverage thresholds.

## 0.1.0

### Minor Changes

- Initial release - parse and explain Vim keystroke sequences.
