#!/usr/bin/env node
// The adapter ships its grammars as .wasm files, so it has no runtime
// dependency. The files come prebuilt from the official grammar package.
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";

const pkg = resolve(import.meta.dirname, "..");
const grammar = dirname(createRequire(join(pkg, "package.json")).resolve("tree-sitter-typescript/package.json"));
mkdirSync(join(pkg, "grammar"), { recursive: true });
for (const name of ["typescript", "tsx"]) copyFileSync(join(grammar, `tree-sitter-${name}.wasm`), join(pkg, "grammar", `${name}.wasm`));
