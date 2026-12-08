/**
 * How TypeScript writes a type, read for `typeNames`: the types a value annotated with it may hold. A union gives each
 * of its types without `undefined`, `null` and `void` (`User | undefined` gives `User`); an intersection gives each of
 * its parts; the utility types that keep a type's members (`Partial<User>`, `Readonly<User>`, `Required<User>`,
 * `NonNullable<User>`, `Pick<User, …>`, `Omit<User, …>`) give that type; an array gives `Array`; any other named type
 * gives its own name without its arguments (`Map<string, User>` gives `Map`). A type that may hold anything (`any`,
 * `unknown`, `object`, `Function`), an object, function, tuple-free literal or `typeof` type gives `null`, as does text
 * it cannot read.
 */
const KEEPS = new Set(["Partial", "Readonly", "Required", "NonNullable", "Pick", "Omit", "Awaited"]);
const ANYTHING = new Set(["any", "unknown", "object", "Object", "Function", "never", "this"]);
const NONE = new Set(["undefined", "null", "void"]);

export function typeNames(written: string): readonly string[] | null {
  const names = read(written.trim(), 0);
  return names === null || names.length === 0 ? null : [...new Set(names)];
}

function read(text: string, depth: number): string[] | null {
  if (depth > 8 || !text) return null;
  const inner = /^\((.*)\)$/s.exec(text);
  if (inner && balanced(inner[1]!)) return read(inner[1]!.trim(), depth + 1);
  for (const separator of ["|", "&"]) {
    const parts = split(text, separator).filter(Boolean);
    if (parts.length > 1) return each(parts, depth);
  }
  if (/^readonly\s/.test(text)) return read(text.slice(9).trim(), depth + 1);
  if (/\[\s*\]$/.test(text) || /^\[.*\]$/s.test(text)) return ["Array"];
  const match = /^([\p{L}_$][\p{L}\p{N}_$]*(?:\.[\p{L}_$][\p{L}\p{N}_$]*)*)\s*(?:<(.*)>)?$/su.exec(text);
  if (!match) return null;
  const head = match[1]!;
  if (NONE.has(head)) return [];
  if (ANYTHING.has(head)) return null;
  const args = match[2] === undefined ? [] : split(match[2], ",");
  if (KEEPS.has(head)) return args[0] === undefined ? null : read(args[0], depth + 1);
  return [head];
}

/** Each part of a union or intersection, the none dropped; `null` when one of them may hold anything. */
function each(parts: readonly string[], depth: number): string[] | null {
  const out: string[] = [];
  for (const part of parts) {
    const names = read(part, depth + 1);
    if (names === null) return null;
    out.push(...names);
  }
  return out;
}

function balanced(text: string): boolean {
  let depth = 0;
  for (const char of text) {
    if (char === "(") depth++;
    else if (char === ")" && --depth < 0) return false;
  }
  return depth === 0;
}

/** `text` split on `separator` outside brackets and quotes, each part trimmed. */
function split(text: string, separator: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote: string | null = null;
  let start = 0;
  for (let at = 0; at < text.length; at++) {
    const char = text[at]!;
    if (quote) { if (char === quote) quote = null; continue; }
    if (char === "'" || char === '"' || char === "`") quote = char;
    else if ("<([{".includes(char)) depth++;
    else if (">)]}".includes(char) && !(char === ">" && text[at - 1] === "=")) depth--;
    else if (char === separator && depth === 0) { parts.push(text.slice(start, at).trim()); start = at + 1; }
  }
  parts.push(text.slice(start).trim());
  return parts;
}
