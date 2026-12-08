import { posix } from "node:path";

const WRITTEN_EXTENSION = /\.(?:[cm]?ts|js|[jt]sx)$/;

/**
 * `./emails` and `../core/errors.js` → relative to the importing file, with a
 * written extension dropped (ES modules import `./x.js` for `x.ts`). An
 * explicit `.mjs` or `.cjs` keeps its extension. A package or a path alias (`react`, `@/x`) names no file of the source.
 */
export function importCandidates(module: string, importer: string, sourcePath: string): string[] {
  if (!module.startsWith("./") && !module.startsWith("../") && module !== "." && module !== "..") return [];
  const file = posix.join(sourcePath, posix.dirname(importer), module);
  const path = posix.relative(sourcePath, file) || ".";
  return path === ".." || path.startsWith("../") ? [] : [path.replace(WRITTEN_EXTENSION, "")];
}

/**
 * A name imported from a folder (`import { Button } from "./components"`) may be a module of the folder of that name
 * (`./components/Button`) when the folder's own module defines no such name.
 */
export function importedModule(path: string, name: string): string | null {
  return path === "." ? name : `${path}/${name}`;
}

/** Global types and values of the TypeScript and JavaScript standard library, and of Node.js and the browser that code uses unimported. */
export const BUILTINS: readonly string[] = [
  "AbortController", "AbortSignal", "Array", "ArrayBuffer", "Awaited", "BigInt", "Blob", "Boolean", "Buffer", "ConstructorParameters",
  "DataView", "Date", "Error", "EvalError", "Exclude", "Extract", "FormData", "Function", "Headers", "Infinity", "InstanceType",
  "Intl", "Iterable", "Iterator", "JSON", "Lowercase", "Map", "Math", "NaN", "NonNullable", "Number", "Object", "Omit", "Parameters",
  "Partial", "Pick", "Promise", "PromiseLike", "Proxy", "RangeError", "Readonly", "ReadonlyArray", "ReadonlyMap", "ReadonlySet",
  "Record", "ReferenceError", "Reflect", "RegExp", "Request", "Required", "Response", "ReturnType", "Set", "String", "Symbol",
  "SyntaxError", "TextDecoder", "TextEncoder", "TypeError", "URIError", "URL", "URLSearchParams", "Uint8Array", "Uppercase",
  "WeakMap", "WeakSet", "any", "bigint", "boolean", "clearInterval", "clearTimeout", "console", "crypto", "decodeURIComponent",
  "document", "encodeURIComponent", "false", "fetch", "globalThis", "isFinite", "isNaN", "localStorage", "never", "null", "number",
  "object", "parseFloat", "parseInt", "process", "queueMicrotask", "sessionStorage", "setInterval", "setTimeout", "string",
  "structuredClone", "symbol", "true", "undefined", "unknown", "void", "window",
];

/**
 * The path aliases of the nearest `tsconfig.json` or `jsconfig.json`, from the source's folder up to the repository
 * root: `compilerOptions.paths` (`"@/*": ["./src/*"]`) against `baseUrl` (default the config's own folder). The first
 * target of each pattern is the one read. `extends` is not followed.
 */
export function importAliases(read: (path: string) => string | null, sourcePath: string): { prefix: string; target: string; exact?: boolean }[] {
  for (let dir = sourcePath; ; dir = posix.dirname(dir)) {
    for (const name of ["tsconfig.json", "jsconfig.json"]) {
      const path = dir === "." ? name : `${dir}/${name}`;
      const text = read(path);
      if (text === null) continue;
      const options = (parseJsonc(text) as { compilerOptions?: { baseUrl?: string; paths?: Record<string, string[]> } } | null)?.compilerOptions;
      const base = posix.normalize(posix.join(dir === "." ? "" : dir, options?.baseUrl ?? "."));
      return Object.entries(options?.paths ?? {}).flatMap(([pattern, targets]) => {
        const first = Array.isArray(targets) ? targets[0] : undefined;
        if (typeof first !== "string") return [];
        const wild = pattern.endsWith("*") && first.endsWith("*");
        if (pattern.includes("*") && !wild) return [];
        const target = posix.normalize(posix.join(base, wild ? first.slice(0, -1) : first));
        if (target.startsWith("..")) return [];
        return [wild ? { prefix: pattern.slice(0, -1), target: target === "." ? "" : target } : { prefix: pattern, target, exact: true }];
      });
    }
    if (dir === "." || dir === "" || dir === "/") return [];
  }
}

/** JSON with comments and trailing commas, as tsconfig allows; `null` when it does not parse. */
function parseJsonc(text: string): unknown {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const char = text[i]!;
    if (char === '"') {
      let j = i + 1;
      while (j < text.length && text[j] !== '"') j += text[j] === "\\" ? 2 : 1;
      out += text.slice(i, j + 1);
      i = j;
    } else if (char === "/" && text[i + 1] === "/") {
      while (i < text.length && text[i] !== "\n") i++;
      out += "\n";
    } else if (char === "/" && text[i + 1] === "*") {
      i = text.indexOf("*/", i + 2);
      if (i < 0) break;
      i++;
    } else out += char;
  }
  try { return JSON.parse(out.replace(/,(\s*[}\]])/g, "$1")); } catch { return null; }
}
