// Boost ledger for the 2026-12-28 make.fun round.
// Reads POSTS.json beside this file, checks each entry looks like a
// public X status link, and prints a short tally. No network use.
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type Ledger = { posts?: unknown };

const here = dirname(fileURLToPath(import.meta.url));
const ledgerPath = join(here, "POSTS.json");

function loadPosts(): string[] {
  if (!existsSync(ledgerPath)) return [];
  const parsed = JSON.parse(readFileSync(ledgerPath, "utf8")) as Ledger;
  if (!Array.isArray(parsed.posts)) return [];
  return parsed.posts.filter((p): p is string => typeof p === "string");
}

function statusId(url: string): string | null {
  const match = url.match(/^https:\/\/x\.com\/[^/]+\/status\/(\d+)$/);
  return match ? match[1] : null;
}

const posts = loadPosts();
const ids = posts.map(statusId);
const valid = ids.filter((id) => id !== null);
const unique = new Set(valid);

console.log(`boost posts recorded: ${posts.length} (target 4)`);
console.log(`valid status links: ${valid.length}`);
console.log(`distinct status ids: ${unique.size}`);
console.log(`remaining to reach four: ${Math.max(0, 4 - valid.length)}`);
for (const [index, url] of posts.entries()) {
  console.log(`${index + 1}. ${url} -> ${ids[index] ?? "INVALID"}`);
}
if (valid.length !== posts.length || unique.size !== valid.length) {
  console.error("ledger has invalid or duplicate links");
  process.exit(1);
}
console.log("ledger ok");
