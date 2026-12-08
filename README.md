# @pal-lang/lang-typescript

The [PAL](https://github.com/pal-lang) language adapter for TypeScript and JavaScript, with vitest and jest test units. One spec per language id, sharing the queries. `.ts` files parse with the TypeScript grammar, and `.tsx`, `.js` and `.jsx` files with the TSX grammar.

Published to npm as `@pal-lang/lang-typescript` and preinstalled with [`pal-cli`](https://github.com/pal-lang/cli/blob/main/README.md); a project never installs it itself. A project can pin another version with `pal-cli plugin add lang typescript@<version>`. Not released yet.

- It is written with the adapter kit exactly like a community adapter (the [lang plugin guide](https://github.com/pal-lang/sdk/blob/main/guides/lang.md)): its default export provides one `AdapterSpec` per language ID, and `queries/pal.scm` says where each fact is in the grammar. It imports only types from `@pal-lang/sdk/lang`, and nothing at run time.
- `scripts/grammar.mjs` copies the prebuilt `.wasm` files of the official `tree-sitter-typescript` package into `grammar/` at build time, so the grammar package is only a development dependency.
- Vue's `.vue` format and React's and Angular's component readers are framework plugins of their own, preinstalled and on for both language IDs: [`@pal-lang/framework-vue`](https://github.com/pal-lang/framework-vue/blob/main/README.md), [`@pal-lang/framework-react`](https://github.com/pal-lang/framework-react/blob/main/README.md) and [`@pal-lang/framework-angular`](https://github.com/pal-lang/framework-angular/blob/main/README.md). A `.vue` file's inline scripts are read with this plugin's grammars, at their place in the file. The language keeps what is its own: a JSX tag name is no script access of the TSX grammar ([`src/jsx.ts`](src/jsx.ts)), a file's default export, and `.mjs`/`.cjs` as exact module files.
- Layout: `src/` holds the spec, its import rules, built-in names and topic; `queries/` the PAL queries; `test/` its own tests and the shared conformance suite; and `conformance/` one TypeScript source per shared fixture, shipped as reference sources for adapter authors.
- To work on it: `npm install`, then `npm test`.
