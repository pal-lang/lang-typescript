import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { leftToDefault } from "@pal-lang/sdk/lang";
import { adapterFromSpec, conformance, host } from "@pal-lang/sdk/testing";
import specs from "../src/index.js";

const adapters = await Promise.all(specs.map((spec) => adapterFromSpec(spec, host)));
const typescript = adapters.find((item) => item.languageId === "typescript")!;
const scan = (path: string, text: string, isTest = false) => typescript.scan(path, new TextEncoder().encode(text), isTest);

conformance(typescript, { sources: new URL("../../conformance/", import.meta.url), extension: ".ts" });

test("one spec each gives the typescript and javascript adapters, with async, visibility, type annotation sites and this", () => {
  assert.deepEqual(adapters.map((item) => item.languageId), ["typescript", "javascript"]);
  for (const spec of specs) assert.deepEqual(spec.fileExtensions, [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);
  for (const adapter of adapters) {
    assert.deepEqual(adapter.features, ["async", "visibility", "types", "annotations", "awaited", "routines", "branches", "texts", "conditions", "writes"]);
    assert.deepEqual(adapter.receivers, ["this"]);
  }
});

test("javascript: a call on a call's result reports both calls, the outer one marked as such (the references/results case)", () => {
  const javascript = adapters.find((item) => item.languageId === "javascript")!;
  const text = "export function prepare(config) {\n  make(config).run();\n  wrap(stamp().iso());\n}\n";
  const sites = javascript.scan("prepare.js", new TextEncoder().encode(text), false).referenceSites.filter((site) => site.in === "prepare");
  assert.deepEqual(sites.map(({ text: written, result }) => [written, result === true]),
    [["make", false], ["make.run", true], ["config", false], ["wrap", false], ["stamp", false], ["stamp.iso", true]]);
  assert.deepEqual(sites.find((site) => site.text === "make")?.args, ["config"]);
});

test("javascript: a method called on what a method returns is a site on that call's result (this.client().post)", () => {
  const javascript = adapters.find((item) => item.languageId === "javascript")!;
  const text = "export class T {\n  go() {\n    this.client().post('/x', {});\n    api.make().get('/y');\n  }\n}\n";
  const sites = javascript.scan("t.js", new TextEncoder().encode(text), false).referenceSites;
  const post = sites.find((site) => site.text === "this.client.post");
  assert.ok(post?.result && post.call, "this.client().post is the site this.client.post, on a call's result");
  assert.deepEqual(post.args, ["'/x'", "{}"]);
  assert.ok(sites.some((site) => site.text === "this.client" && site.call && !site.result), "the inner call is a site of its own");
  assert.ok(sites.find((site) => site.text === "api.make.get")?.result);
});

test("import candidates: relative paths only, with a written extension dropped", () => {
  assert.deepEqual(typescript.importCandidates("./emails", "users/service.ts", "web/src"), ["users/emails"]);
  assert.deepEqual(typescript.importCandidates("../core/errors.js", "users/service.ts", "web/src"), ["core/errors"]);
  assert.deepEqual(typescript.importCandidates("./emails.mjs", "users/service.ts", "web/src"), ["users/emails.mjs"]);
  assert.deepEqual(typescript.moduleCandidates("users/emails.mjs"), ["users/emails.mjs"]);
  assert.deepEqual(typescript.importCandidates("./emails.cjs", "users/service.ts", "web/src"), ["users/emails.cjs"]);
  assert.deepEqual(typescript.moduleCandidates("users/emails.cjs"), ["users/emails.cjs"]);
  assert.deepEqual(typescript.importCandidates(".", "users/service.ts", "web/src"), ["users"]);
  assert.deepEqual(typescript.importCandidates("react", "users/service.ts", "web/src"), []);
  assert.deepEqual(typescript.importCandidates("@/lib/x", "users/service.ts", "web/src"), []);
  assert.deepEqual(typescript.importCandidates("../../out", "users/service.ts", "web/src"), []);
});

test("built-ins include the global types and values", () => {
  for (const name of ["string", "Promise", "Record", "console", "fetch"]) assert.ok(typescript.builtins.includes(name), name);
});

test("module candidates: TypeScript before JavaScript, the file before its index", () => {
  assert.deepEqual(typescript.moduleCandidates("api/client"), [
    "api/client.ts",
    "api/client.tsx",
    "api/client/index.ts",
    "api/client/index.tsx",
    "api/client.js",
    "api/client.jsx",
    "api/client/index.js",
    "api/client/index.jsx",
    "api/client.mjs",
    "api/client/index.mjs",
    "api/client.cjs",
    "api/client/index.cjs",
  ]);
});

test("interfaces, type aliases and enums with their members", () => {
  const { symbols } = scan("x.ts", "export interface Repo extends Base { id: string; save(item: Item): void }\ntype Id = string;\nexport enum Color { Red, Green = 2 }\n");
  assert.deepEqual(symbols.map((item) => [item.id, item.kind, item.public]), [
    ["Repo", "interface", true],
    ["Repo.id", "field", true],
    ["Repo.save", "method", true],
    ["Id", "type", false],
    ["Color", "enum", true],
    ["Color.Red", "enum_member", true],
    ["Color.Green", "enum_member", true],
  ]);
  assert.deepEqual(symbols.find((item) => item.id === "Repo")?.bases, ["Base"]);
  assert.deepEqual(symbols.find((item) => item.id === "Repo.save")?.params.map((param) => [param.name, param.type]), [["item", "Item"]]);
});

test("TSX: JSX parses, and markers inside JSX expressions are not markers", () => {
  const { markers, symbols, problems } = scan("x.tsx", "export const App = () => (\n  <div>\n    {/* pal-intent: no */}\n    {\n      // pal-intent: neither\n      value\n    }\n  </div>\n);\n");
  assert.deepEqual(symbols.map((item) => item.id), ["App"]);
  assert.deepEqual(markers, []);
  assert.deepEqual(problems, []);
});

test("JavaScript files parse with JSX", () => {
  const { symbols } = scan("x.js", "export function view() {\n  return <p>hi</p>;\n}\n");
  assert.deepEqual(symbols.map((item) => item.id), ["view"]);
});

test("optional chaining reads as dotted text; a default import is named default", () => {
  const { referenceSites, imports } = scan("x.ts", "import api from './api';\nexport function f(a) { a?.b?.c(); }\n");
  assert.deepEqual(referenceSites.map((item) => item.text), ["a.b.c"]);
  assert.deepEqual(imports, [{ local: "api", module: "./api", name: "default", line: 1 }]);
});

test("a non-null assertion reads as dotted text", () => {
  const { referenceSites } = scan("x.ts", "export class S {\n  repo: any;\n  place(order) { this.repo!.add(order); order!.items!.clear(); }\n}\n");
  assert.deepEqual(referenceSites.map((item) => [item.text, item.call]), [["this.repo.add", true], ["order", false], ["order.items.clear", true]]);
});

test("test units: .only, .skip, nested describe; other calls are not units", () => {
  const { testUnits, testGroups } = scan("x.test.ts", "describe('a', () => {\n  describe.skip('b', () => { test.only('c', () => {}); });\n  helper('d');\n});\nit.concurrent('e', async () => {});\n", true);
  assert.deepEqual(testUnits.map((item) => [item.id, item.groups]), [["a > b > c", ["a", "a > b"]], ["e", []]]);
  assert.deepEqual(testGroups.map((item) => item.id), ["a", "a > b"]);
});

test("the language topics follow the topic standard: under 63 lines", () => {
  for (const adapter of adapters) {
    assert.ok(adapter.languageTopic().trimEnd().split("\n").length < 63);
    assert.match(adapter.languageTopic(), new RegExp(`^# lang/${adapter.languageId}: `));
  }
});

test("the adapter imports nothing from pal-cli at run time", () => {
  const dir = new URL("../src/", import.meta.url);
  for (const file of readdirSync(dir).filter((name) => name.endsWith(".js"))) {
    assert.doesNotMatch(readFileSync(join(dir.pathname, file), "utf8"), /from ["']pal-cli/, file);
  }
});

test("TSX: a tag name, dotted or not, is no script access; a value or a call inside JSX is", () => {
  const result = scan("App.tsx", `import * as Labels from "./labels";
import { Row } from "./row";
function clear() {}
export function App() {
  return <><Labels.Status onClick={clear} /><Row title={Labels.title} />{clear()}</>;
}`);
  const texts = result.referenceSites.map(({ text }) => text);
  assert.equal(texts.filter((text) => text === "Labels.Status" || text === "Row").length, 0);
  assert.ok(texts.includes("Labels.title"));
  assert.ok(result.referenceSites.some(({ text, call }) => text === "clear" && call));
});

test("environmentReads: the names an environment read uses, by a literal", () => {
  const grammar = typescript.grammarFor!("x.ts")!;
  const tree = grammar.parse("export const u = process.env.API_URL ?? process.env[\"FALLBACK\"] ?? import.meta.env.VITE_BASE;\n");
  const names = grammar.query(typescript.environmentReads!).matches(tree.rootNode).flatMap((match) => match.captures.filter((capture) => capture.name === "env.name").map((capture) => capture.node.text));
  assert.deepEqual([...new Set(names)].sort(), ["API_URL", "FALLBACK", "VITE_BASE"]);
});

test("typeNames reads a written type the way TypeScript writes it", () => {
  const read = (written: string) => typescript.typeNames!(written);
  assert.deepEqual(read("User | undefined"), ["User"]);
  assert.deepEqual(read("null | models.User"), ["models.User"]);
  assert.deepEqual(read("(User | null)"), ["User"]);
  assert.deepEqual(read("User | Admin"), ["User", "Admin"]);
  assert.deepEqual(read("Readonly<User>"), ["User"]);
  assert.deepEqual(read("Map<string, User>"), ["Map"]);
  assert.deepEqual(read("User[]"), ["Array"]);
  assert.deepEqual(read("Record<string, () => void>"), ["Record"]);
  assert.deepEqual(read("string"), ["string"]);
  for (const anything of ["any", "unknown", "object", "User | any", "{ id: string }", "(a: number) => User", "typeof user", "\"a\" | \"b\"", ""]) {
    assert.equal(read(anything), null, anything);
  }
});

test("javascript writes no types, but reports a local's literal and construction, the receiver's attributes and a default in the signature", () => {
  const javascript = adapters.find((item) => item.languageId === "javascript")!;
  const facts = javascript.scan("build.js", new TextEncoder().encode([
    "export class Service {",
    "  constructor() {",
    "    this.client = new Client();",
    "    this.names = [];",
    "  }",
    "}",
    "export function build(limit = fallback()) {",
    "  const cache = [];",
    "  const user = new User();",
    "  const made = make();",
    "  return run(limit);",
    "}",
  ].join("\n")), false);
  assert.deepEqual((facts.localTypes ?? []).map(({ in: within, name, type, kind }) => `${within}:${name}=${kind ?? "call"} ${type}`),
    ["Service.constructor:this.client=class Client", "Service.constructor:this.names=literal Array", "build:cache=literal Array", "build:user=class User", "build:made=call make"]);
  assert.deepEqual(facts.referenceSites.filter((site) => site.call && site.in === "build").map((site) => `${site.text}${site.signature ? " (signature)" : ""}`),
    ["fallback (signature)", "User", "make", "run"]);
});

test("javascript: a write to an attribute path is reported as a dotted name (the references/writes case)", () => {
  const javascript = adapters.find((item) => item.languageId === "javascript")!;
  const text = "export function mark(request, claims) {\n  request.state.userRole = claims.role;\n  request.state.count += 1;\n  request.state.update(claims);\n}\n";
  const writes = javascript.scan("mark.js", new TextEncoder().encode(text), false).writes ?? [];
  assert.deepEqual(writes.map(({ in: at, path, line }) => [at, path, line]), [["mark", "request.state.userRole", 2], ["mark", "request.state.count", 3]]);
});

test("states every optional fact of the lang contract itself: none is left to the contract's defaults", () => {
  for (const spec of specs) assert.deepEqual(leftToDefault(spec), [], spec.languageId);
});
