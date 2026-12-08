import { posix } from "node:path";
import type { SourceSetup } from "@pal-lang/sdk/lang";

/** The script extensions the adapter scans, in the order test globs list them. */
const SCRIPT_EXTENSIONS = ["ts", "tsx", "js", "jsx", "mjs", "cjs"];

export function sourceSetup(languageId: string): SourceSetup {
  const typescript = languageId === "typescript";
  const extensions = typescript ? ["ts", "tsx"] : ["js", "jsx"];
  const entryPoints = ["main", "index"].flatMap((name) => extensions.map((extension) => name + "." + extension));
  if (!typescript) entryPoints.push("main.mjs", "index.mjs");
  return {
    projectFiles: ["package.json"],
    preferredExtension: typescript ? ".ts" : ".js",
    detect(files, project) {
      const source = posix.join(project, "src");
      // TypeScript has a tsconfig.json, or (run directly, as Node 24 can) a TypeScript entry file.
      const tsEntry = [source, project].some((dir) => ["index.ts", "main.ts", "index.tsx", "main.tsx"].some((name) => files.kind(posix.join(dir, name)) === "file"));
      const rooted = files.kind(posix.join(project, "tsconfig.json")) === "file" || tsEntry;
      // A front end kept beside a backend (`resources/assets/tsconfig.json` in a Laravel app): its tsconfig marks it.
      const nested = rooted ? undefined : files.find(project, ["tsconfig.json"])
        .filter((path) => posix.basename(path) === "tsconfig.json" && posix.relative(project, path).split("/").length <= 4)
        .sort((a, b) => a.split("/").length - b.split("/").length || a.localeCompare(b))[0];
      if (typescript) {
        if (rooted) return files.kind(source) === "dir" ? source : project;
        return nested ? posix.dirname(nested) : null;
      }
      if (rooted) return null;
      // Only config scripts beside a nested TypeScript project (vite.config.js, tailwind.config.js): no JavaScript source.
      const jsEntry = [source, project].some((dir) => ["index.js", "main.js", "index.mjs", "main.mjs", "index.jsx", "main.jsx"].some((name) => files.kind(posix.join(dir, name)) === "file"));
      if (nested && !jsEntry && files.kind(source) !== "dir") return null;
      return files.kind(source) === "dir" ? source : project;
    },
    defaults(files, source, project) {
      const root = project ?? (["src", "app", "lib"].includes(posix.basename(source)) ? posix.dirname(source) : source);
      const bootstrap = entryPoints.map((name) => posix.join(source, name)).find((path) => files.kind(path) === "file");
      // The usual globs, and one more for each other script extension a test file is written in.
      const present = (dir: string, suffix: string) => new Set(files.find(dir, SCRIPT_EXTENSIONS.map((extension) => `${suffix}.${extension}`))
        .map((path) => path.slice(path.lastIndexOf(".") + 1)));
      const usual = [...extensions, "mjs"];
      const inSource = present(source, ".test");
      const tests = [...usual, ...SCRIPT_EXTENSIONS.filter((extension) => inSource.has(extension) && !usual.includes(extension))]
        .map((extension) => posix.join(source, `**/*.test.${extension}`));
      // `*.spec.ts` (Vitest, Jest, Angular): proposed only where such files exist.
      tests.push(...SCRIPT_EXTENSIONS.filter((extension) => present(source, ".spec").has(extension)).map((extension) => posix.join(source, `**/*.spec.${extension}`)));
      const testsDir = ["tests", "test"].map((name) => posix.join(root, name)).find((path) => files.kind(path) === "dir");
      if (testsDir) {
        const relative = posix.relative(source, testsDir);
        const outside = relative === ".." || relative.startsWith("../");
        const inDir = outside ? present(testsDir, "") : new Set<string>();
        // A tests folder of another language (PHPUnit's tests/ beside a front end) gets no glob of this one.
        const base = outside && !inDir.size ? [] : [...(outside ? [extensions[0]!] : []), "mjs"];
        tests.push(...SCRIPT_EXTENSIONS.filter((extension) => base.includes(extension) || inDir.has(extension)).map((extension) => posix.join(testsDir, `**/*.${extension}`)));
      }
      return { ...(bootstrap ? { bootstrap } : {}), tests };
    },
  };
}
