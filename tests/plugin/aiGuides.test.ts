import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseCardDocument } from "../../src/cardSyntax/parseCardDocument";

const QUICK_PATH = join(import.meta.dir, "../../Docs/For_AI/AI_GUIDE_QUICK.md");
const FULL_PATH = join(import.meta.dir, "../../Docs/For_AI/AI_GUIDE_FULL.md");

function extractLastMarkdownFence(doc: string): string {
  const matches = [...doc.matchAll(/```markdown\r?\n([\s\S]*?)```/g)];
  const last = matches.at(-1)?.[1];
  if (!last) {
    throw new Error("Expected a ```markdown ... ``` example block in guide");
  }
  return last;
}

describe("For_AI authoring guides", () => {
  test("AI_GUIDE_QUICK.md complete example parses with all cards syncable", () => {
    const content = readFileSync(QUICK_PATH, "utf8");
    expect(content.length).toBeGreaterThan(500);

    const example = extractLastMarkdownFence(content);
    const result = parseCardDocument(example);
    expect(result.syncEligible).toBe(true);
    expect(result.cards.length).toBe(3);
    for (const card of result.cards) {
      expect(["sync", "warn"]).toContain(card.outcome);
    }
  });

  test("AI_GUIDE_FULL.md complete example parses with all card types syncable", () => {
    const content = readFileSync(FULL_PATH, "utf8");
    expect(content.length).toBeGreaterThan(1500);

    const example = extractLastMarkdownFence(content);
    const result = parseCardDocument(example, {
      noteTypeFieldMap: {
        Vocab: ["Word", "Definition", "Example"],
      },
    });
    expect(result.syncEligible).toBe(true);
    expect(result.cards.length).toBe(6);
    for (const card of result.cards) {
      expect(["sync", "warn"]).toContain(card.outcome);
    }
  });
});
