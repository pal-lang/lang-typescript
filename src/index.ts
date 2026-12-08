import { sourceSetup } from "./setup.js";
import type { AdapterSpec } from "@pal-lang/sdk/lang";
import { scriptAccess } from "./jsx.js";
import { BUILTINS, importAliases, importCandidates, importedModule } from "./modules.js";
import { topic } from "./topic.js";
import { typeNames } from "./types.js";

const typescriptGrammar = new URL("../../grammar/typescript.wasm", import.meta.url);
const tsxGrammar = new URL("../../grammar/tsx.wasm", import.meta.url);

/** Both language IDs share the same JS/TS grammars. */
const spec = (languageId: string): AdapterSpec => ({
  languageId,
  sourceSetup: sourceSetup(languageId),
  fileExtensions: [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"],
  lineComment: "//",
  grammar: { ".ts": typescriptGrammar, ".tsx": tsxGrammar, ".js": tsxGrammar, ".jsx": tsxGrammar, ".mjs": tsxGrammar, ".cjs": tsxGrammar },
  exactModuleExtensions: [".mjs", ".cjs"],
  refine: { access: scriptAccess },
  defaultExport(tree) {
    const candidates = tree.rootNode.namedChildren.filter((node) => node.type === "export_statement" && node.children.some(({ type }) => type === "default"));
    if (candidates.length !== 1) return undefined;
    const node = candidates[0]!;
    const value = node.childForFieldName("value");
    return value?.type === "identifier" ? value.text : node.childForFieldName("declaration")?.childForFieldName("name")?.text;
  },
  queries: new URL("../../queries/pal.scm", import.meta.url),
  dynamicAccess: new URL("../../queries/dynamic.scm", import.meta.url),
  mains: new URL("../../queries/mains.scm", import.meta.url),
  environmentReads: new URL("../../queries/environment.scm", import.meta.url),
  // expect(...).toThrow(TypeError), rejects.toThrow(ApiError), assert.throws(fn, RangeError).
  raisesAssertion: String.raw`(?:toThrow(?:Error)?\(\s*|assert\.(?:throws|rejects)\([^)]*?)\b{class}\b`,
  // package.json declares the package: its name, workspace members, programs, exports and dependencies.
  manifests: [{
    file: "package.json", format: "json", name: "name", workspaces: "workspaces",
    entries: [
      { kind: "command", path: "bin", value: "file" },
      { kind: "export", path: "main", value: "file" },
      { kind: "export", path: "exports", value: "file" },
    ],
    dependencies: ["dependencies", "devDependencies"],
    // Its dependencies are tables, named by their keys; a list of specs (`"@scope/name@^1.2"`) names the package before the version.
    requirementName: String.raw`^\s*((?:@[A-Za-z0-9._~-]+\/)?[A-Za-z0-9._~-]+)`,
  }],
  // Libraries whose calls leave the process, by category: survey counts the sites that call through them.
  effects: {
    http: ["axios", "node-fetch", "undici", "got", "ky", "node:http", "node:https", "http", "https"],
    database: ["pg", "mysql2", "mongodb", "mongoose", "redis", "ioredis", "@prisma/client", "typeorm", "sequelize", "knex", "drizzle-orm"],
    messaging: ["amqplib", "kafkajs", "bullmq", "nats"],
    email: ["nodemailer", "@sendgrid/mail"],
    cloud: ["@aws-sdk", "aws-sdk", "@google-cloud", "@azure"],
  },
  // Effects a browser or runtime provides without an import.
  globalEffects: {
    http: ["fetch", "XMLHttpRequest", "WebSocket", "EventSource"],
    storage: ["localStorage", "sessionStorage", "indexedDB"],
    browser: ["navigator"],
  },
  layout: {
    // The grammar's comment node (line and block comments alike).
    comments: ["comment"],
    blocks: ["program", "statement_block", "class_body", "switch_body", "switch_case", "switch_default", "interface_body", "enum_body"],
    clauses: ["else_clause", "catch_clause", "finally_clause", "switch_case", "switch_default"],
    prefixes: ["decorator"],
    ignoreIn: ["jsx_expression"],
    functions: ["function_declaration", "generator_function_declaration", "function_expression", "generator_function", "arrow_function", "method_definition"],
    isPreamble: (node) => node.type === "hash_bang_line",
  },
  moduleFiles: ["{path}.ts", "{path}.tsx", "{path}/index.ts", "{path}/index.tsx", "{path}.js", "{path}.jsx", "{path}/index.js", "{path}/index.jsx", "{path}.mjs", "{path}/index.mjs", "{path}.cjs", "{path}/index.cjs"],
  importCandidates,
  importAliases,
  // Who owns what and where a name is seen: a module is its file; a name imported from a folder may be a module of it;
  // a module imported whole is reached by its written name; every import names what it binds; classes, interfaces and
  // enums own members.
  moduleScope: "file",
  importedModule,
  modulesByPath: true,
  importLocal: (module) => module,
  memberKinds: ["class", "interface", "enum"],
  builtins: BUILTINS,
  // A string or a template literal; a value inside a template is `${…}`, and only a template literal puts one there.
  stringLiteral: { pattern: String.raw`^(?<q>["'\x60])(?<text>.*)\k<q>$`, interpolation: String.raw`\$\{[^}]*\}`, interpolated: String.raw`^\x60`,
    // Each literal on a line, a character after `\` kept in it.
    inline: String.raw`(?<q>["'\x60])(?<text>(?:\\.|(?!\k<q>).)*)\k<q>` },
  // How a condition's logic is written: the grammar's operator tokens, strict and loose equality alike.
  operators: { "&&": "and", "||": "or", "!": "not", in: "in", "<": "lt", "<=": "le", ">": "gt", ">=": "ge", "==": "eq", "!=": "ne", "===": "eq", "!==": "ne" },
  // A number as review reads it beside an intent's words: a plain decimal (`200`, `1.5`), its value read without `_`;
  // a status in a constant's name (`HTTP_401_UNAUTHORIZED` states 401).
  numberLiteral: {
    pattern: String.raw`(?<![\w.])\d+(?:\.\d+)?(?![\w.])`,
    value: (text) => Number(text.replaceAll("_", "")),
    named: String.raw`\b[A-Z][A-Z0-9]*_(\d{2,})(?:_[A-Z0-9]+)*\b`,
  },
  // A spread argument (`...items`).
  argumentPrefix: String.raw`^\.\.\.`,
  receivers: ["this"],
  // A method returning `this` returns its own class.
  selfTypes: ["this"],
  // A call of a class runs its constructor: `constructor`.
  constructors: ["constructor"],
  // The types TypeScript writes, read for what a value may hold: `User | undefined` holds a User.
  typeNames,
  // The language's own types: a value written as one, a literal of one or a `new` of one is never the project's object.
  builtinTypes: ["string", "number", "boolean", "bigint", "symbol", "String", "Number", "Boolean", "Array", "ReadonlyArray", "Map", "ReadonlyMap",
    "Set", "ReadonlySet", "WeakMap", "WeakSet", "Record", "Promise", "Date", "RegExp", "Error", "URL", "URLSearchParams", "Headers", "FormData",
    "Blob", "Uint8Array", "ArrayBuffer"],
  // The literals that build them (`const names = []`). An object literal is left out: its own functions are project code.
  literalTypes: { array: "Array", string: "string", template_string: "string", number: "number", true: "boolean", false: "boolean", regex: "RegExp" },
  // A routine's signature: its parameters and their defaults.
  signatures: ["formal_parameters"],
  // Array, Map, Set, String, Promise and Object methods: a `.get` through an object of no written type may be a Map's,
  // so such a match is counted apart and shown on request, never dropped (a class of the project may have a `get` too).
  builtinMembers: ["push", "pop", "shift", "unshift", "map", "filter", "forEach", "reduce", "find", "findIndex", "some", "every", "includes", "indexOf", "slice", "splice", "concat", "join", "sort", "reverse", "flat", "flatMap", "keys", "values", "entries", "get", "set", "has", "delete", "add", "clear", "then", "catch", "finally", "toString", "trim", "split", "replace", "replaceAll", "startsWith", "endsWith", "toLowerCase", "toUpperCase", "padStart", "padEnd", "at"],
  asyncWrappers: ["Promise"],
  // Nodes of this grammar whose body runs on some paths only: a stage there is drafted as `...`.
  branches: { someNodes: ["else_clause", "catch_clause", "switch_case", "switch_default", "for_statement", "for_in_statement", "while_statement", "do_statement", "ternary_expression"], guardedNodes: ["if_statement"], conditionField: "condition" },
  // How TypeScript and JavaScript are written: a name with `$`, a private `#name`; `?.` and `!.` read as `.`; a rest
  // parameter's `...` (and a leading `$`, read off as before); `f(x)`; type arguments in `<…>` (a base written as a
  // call, `extends Mixin(Base)`, is cut at `(`); `{` before a block; modules by `/`.
  identifier: String.raw`#?[\p{L}_$][\p{L}\p{N}_$]*`,
  memberAccess: ["?.", "!."],
  parameterMarks: String.raw`^[.$]+`,
  call: { open: "(", close: ")" },
  typeArguments: ["<", "("],
  blockOpeners: ["{"],
  moduleSeparators: ["/"],
  // An npm package: `@scope/name` for a scoped one, else the first part (`lodash` for `lodash/fp`).
  packageOf: (module) => (module.startsWith("@") ? module.split("/").slice(0, 2).join("/") : module.split("/")[0]!),
  testSeparator: " > ",
  // A test file's symbol in PAL's runner form: `src/cart.test.ts::Helper::run`.
  // vitest and jest name a test by its title, as written: no rewrite of the title in the id.
  testId: { separator: "::", rewrite: [] },
  // vitest's and jest's `-t` take the groups and title joined by spaces; a JUnit report joins them with ` > `.
  runnerName: [" ", " > "],
  // TypeScript has every form the conformance kit asks for; its ecosystem has no format of its own that holds no code
  // beyond those no language owns (package.json, tsconfig.json, lock files).
  lacks: [],
  nonCodeExtensions: [],
  // Test support beside the tests: fixtures, helpers and mocks, not product code.
  testSupport: ["**/__tests__/**", "**/__mocks__/**", "**/test/**", "**/tests/**", "**/test-utils/**"],
  // An HTTP status in a test or a mock response (`status: 200`, `.status(404)`) is not a rule's number.
  // A line that asserts in this language's tests: a tagged test that loses them all is named in review.
  assertions: "\\bexpect\\(|\\bassert[.(]|\\bt\\.(is|deepEqual|true|false|throws)\\(",
  incidentalNumbers: ["\\bstatus(?:Code)?\\s*(?::|===?|!==?)\\s*\\d", "\\.status\\(\\s*\\d", "toHaveStatus|toHaveHTTPStatus"],
  topic: topic(languageId),
});

export default [spec("typescript"), spec("javascript")];
