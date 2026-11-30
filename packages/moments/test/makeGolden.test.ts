import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const pkg = fileURLToPath(new URL("..", import.meta.url));
const committed = join(pkg, "..", "..", "desktop", "src-tauri", "crates", "clipy-local-moments", "tests", "golden");

// A Windows checkout with core.autocrlf has CRLF copies of files the script writes with LF.
const read = (dir: string, name: string) => readFileSync(join(dir, name), "utf8").replace(/\r\n/g, "\n");

describe("make-golden.mjs", () => {
  it("regenerates the Rust planner's golden files exactly as committed", () => {
    const crate = mkdtempSync(join(tmpdir(), "clipy-golden-"));
    try {
      execFileSync(process.execPath, [join(pkg, "scripts", "make-golden.mjs"), crate], { stdio: "pipe" });
      const out = join(crate, "tests", "golden");
      const names = readdirSync(committed).filter((n) => n.endsWith(".json")).sort();
      expect(readdirSync(out).sort()).toEqual(names);
      for (const name of names) expect(read(out, name), name).toBe(read(committed, name));
    } finally {
      rmSync(crate, { recursive: true, force: true });
    }
  }, 180_000);
});
