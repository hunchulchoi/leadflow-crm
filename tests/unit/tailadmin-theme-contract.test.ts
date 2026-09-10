import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const uiRoot = join(process.cwd(), "src");
const legacyPrimaryClass = /\b(?:bg|text|border|ring|from|to|via)-(?:teal|blue)-\d{2,3}\b/;

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? sourceFiles(path) : entry.name.endsWith(".tsx") ? [path] : [];
  });
}

describe("TailAdmin theme contract", () => {
  it("uses the indigo primary palette rather than legacy teal or blue utilities in user-facing UI", () => {
    const files = sourceFiles(uiRoot).filter((file) => file.includes("/app/") || file.includes("/components/"));
    const violations = files.flatMap((file) => {
      const matches = readFileSync(file, "utf8").match(legacyPrimaryClass) ?? [];
      return matches.map((match) => `${file.replace(process.cwd(), "")}: ${match}`);
    });

    expect(readFileSync(join(uiRoot, "app/globals.css"), "utf8")).toContain("--primary: #465fff");
    expect(violations).toEqual([]);
  });
});
