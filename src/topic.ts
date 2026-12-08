const NAMES: Record<string, string> = { typescript: "TypeScript", javascript: "JavaScript" };

export function topic(id: string): string {
  const language = NAMES[id] ?? id;
  return `# lang/${id}: PAL in ${language}

What each PAL declaration and stage kind is in ${language}. Markers use \`//\`, never block comments.

| PAL | In ${language} |
| --- | --- |
| \`routine\` | a \`function\`, a method, or an arrow function assigned to a name |
| \`async routine\` | an \`async\` function, method, or arrow function |
| \`class\` | a \`class\` |
| \`data\` | an \`interface\` or object \`type\` (TypeScript), or a class with fields |
| \`enum\` | an \`enum\` (TypeScript), or a frozen object of constants |
| \`protocol\` | an \`interface\` (TypeScript) |
| constant | a module-level \`const\`: \`export const LIMIT = 10\` |

| Stage kind | Resolves to |
| --- | --- |
| \`&name\` | the region of \`// pal-anchor: name\` markers in the mapped function |
| \`name\` | a function or name of the covered module; in a class, a sibling method or field |
| \`::name\` | a name the module imports, or a symbol of another module of the source |
| \`scope::name\` | routine scope: a nested function; class scope: a method or static method; module scope: an exported function |
| \`value.member\` | a member of a parameter, an assigned name, or a field: \`this.repo.save\` |

Imports: relative paths, the \`compilerOptions.paths\` aliases of the nearest tsconfig.json or
jsconfig.json (\`@/*\`; \`extends\` is not followed), and \`export *\` barrels.
Use \`tests\` globs in pal.toml to include existing \`.mjs\` and \`.cjs\` tests; Node \`test(...)\` counts.
Test units: vitest or jest \`it(...)\` and \`test(...)\` (\`.each\`, \`.only\`, \`.skip\`, \`.concurrent\`).
\`describe(...)\` is a group. In TSX, put markers at statement level, outside JSX.

RIGHT
\`\`\`${id}
export async function register(email, password) {
  // pal-intent: same_error An existing email gets the same error
  //   as an invalid email.
  try {
    return await auth.signUp(email, password);
  } catch {
    throw new RegistrationError("registration failed");
  }
}
\`\`\`

WRONG
\`\`\`${id}
export async function register(email, password) {
  /* pal-intent: same_error An existing email … */   // <- a block comment is no marker
  try {
    return await auth.signUp(email, password);
  } catch {
    throw new RegistrationError("registration failed");
  }
}
\`\`\`
`;
}
