import { describe, expect, test } from "bun:test";
import { ANKI_ID_REGEX, generateAnkiId } from "../../src/utils/ankiId";
import { buildInjectionPlan } from "../../src/io/surgicalInjector";
import { extractCards } from "../../src/parser/stateMachine";
import { parseMarkdown } from "../../src/ast/processor";
import { parseCardDocument } from "../../src/cardSyntax/parseCardDocument";

describe("ankiId utilities", () => {
  test("generateAnkiId returns 12 lowercase hex characters", () => {
    const id = generateAnkiId();
    expect(id).toMatch(/^[0-9a-f]{12}$/);
  });

  test("generateAnkiId produces unique values across calls", () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateAnkiId()));
    expect(ids.size).toBe(100);
  });

  test("ANKI_ID_REGEX matches short hex IDs and legacy UUIDv4s", () => {
    const shortId = generateAnkiId();
    const shortMatch = `<!--anki-id: ${shortId}-->`.match(ANKI_ID_REGEX);
    expect(shortMatch?.[1]).toBe(shortId);

    const legacyUuid = "550e8400-e29b-41d4-a716-446655440000";
    const legacyMatch = `<!--anki-id: ${legacyUuid}-->`.match(ANKI_ID_REGEX);
    expect(legacyMatch?.[1]).toBe(legacyUuid);

    expect("<!--anki-id: 1234-->".match(ANKI_ID_REGEX)).toBeNull();
    expect("<!--anki-id: not-a-hex-id-->".match(ANKI_ID_REGEX)).toBeNull();
  });

  test("buildInjectionPlan creates a short hex ID", () => {
    const plan = buildInjectionPlan({ injectionOffset: 42 });
    expect(plan).toBeDefined();
    expect(plan?.offset).toBe(42);
    expect(plan?.uuid).toMatch(/^[0-9a-f]{12}$/);
  });

  test("parsers extract both short hex IDs and legacy UUIDv4s", () => {
    const shortId = "a3f91c0b4e2d";
    const legacyUuid = "550e8400-e29b-41d4-a716-446655440000";
    const mdShort = `---\nAnkiSync: true\ncardDeclarationHeadingLevel: 4\n---\n\n#### Card A\n\nFront\n\n:::\n\nBack\n\n<!--anki-id: ${shortId}-->\n`;
    const mdLegacy = `---\nAnkiSync: true\ncardDeclarationHeadingLevel: 4\n---\n\n#### Card B\n\nFront\n\n:::\n\nBack\n\n<!--anki-id: ${legacyUuid}-->\n`;

    expect(
      extractCards(parseMarkdown(mdShort), ":::", { cardDeclarationHeadingLevel: 4 })[0]?.ankiId,
    ).toBe(shortId);
    expect(parseCardDocument(mdShort).cards[0]?.ankiId).toBe(shortId);

    expect(
      extractCards(parseMarkdown(mdLegacy), ":::", { cardDeclarationHeadingLevel: 4 })[0]?.ankiId,
    ).toBe(legacyUuid);
    expect(parseCardDocument(mdLegacy).cards[0]?.ankiId).toBe(legacyUuid);
  });
});
