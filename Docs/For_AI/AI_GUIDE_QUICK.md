# AI Guide (Quick): Writing Obsidian Notes for Anki AST Sync

You are generating an **Obsidian Markdown (`.md`)** file that will be synced directly to Anki by **Anki AST Sync**. Follow these exact syntax rules so every card parses cleanly with zero errors.

---

## 1. Required Frontmatter

Start the file with YAML frontmatter:

```yaml
---
AnkiSync: on
target_anki_deck: Your Deck Name
cardDeclarationHeadingLevel: 4
---
```

* `AnkiSync: on` (or `true`) is **mandatory** — without it, the entire note is ignored.
* `cardDeclarationHeadingLevel: 4` means every `####` heading starts one flashcard. (Use the default `4` unless told otherwise.)
* Optional: `file_anki_tags: tag1, tag2` (comma-separated tags added to every card in the note).
* Optional: `anki_cardDefault: basic` (or `cloze`, `reversible`, `typed`).

---

## 2. Structural Rules

1. **Card Boundary**: Each flashcard starts at a `####` heading and ends at the next heading of level `####` or shallower (`###`, `##`, `#`).
2. **Line-Start Delimiter**: Place `:::` **alone on its own line** to separate Front from Back. Never put `:::` inline inside a sentence or inside a heading.
3. **Code & Math Are Safe**: `:::` inside fenced code blocks, inline code, or LaTeX (`$...$`, `$$...$$`) is automatically ignored.
4. **Heading as Front**: If there is no body text before `:::`, the `####` heading text itself becomes the Front.

---

## 3. Core Card Types (Quick Focus)

### Basic Card (`Front` / `Back`) — Default
Requires a line-start `:::`.

```markdown
#### Binary Search Complexity
What is the worst-case time complexity of binary search?
:::
$O(\log n)$, because the search space is halved each step.
```

Heading-as-front style:

```markdown
#### What is the speed of light in vacuum?
:::
Approximately $3 \times 10^8$ m/s.
```

### Cloze Card (`Text` / `Back Extra`)
Tag the card heading (or a parent `###` section heading) with `#anki/cardType/cloze`, OR set `anki_cardDefault: cloze` in frontmatter.

* **Without Back Extra** (do **not** add an empty `:::`):

```markdown
#### Mitochondria #anki/cardType/cloze
The {{c1::mitochondria}} generate most of a cell's supply of {{c2::ATP}}.
```

* **With Optional Back Extra** (put `:::` **after** the cloze text, never before it):

```markdown
#### Krebs Cycle #anki/cardType/cloze
The citric acid cycle occurs in the {{c1::mitochondrial matrix::location}} and produces {{c2::NADH}} and {{c3::FADH2}}.
:::
Discovered by Hans Krebs in 1937.
```

* **Shorthand Cloze**: Under `#anki/cardType/cloze` (or `anki_cardDefault: cloze`), you can also write `{{term}}` or `{{term::hint}}` — identical terms share the same cloze number automatically.

---

## 4. Strict "Do NOT" Rules

* **Do NOT** invent, generate, or copy `<!--anki-id: ...-->` comments. The plugin injects real IDs automatically on sync.
* **Do NOT** omit `:::` on a Basic card (missing `:::` causes the card to be skipped).
* **Do NOT** put `:::` **before** cloze deletions (`{{c1::...}}` must be in the Text region above `:::`).
* **Do NOT** add an empty `:::` at the end of a text-only Cloze card.
* **Do NOT** leave bare `{{word}}` on a Basic card unless it is meant to be literal text (it triggers a warning).
* **Do NOT** put `#anki/...` directive tags expecting them as Anki tags — they are consumed by the parser, not synced as tags. (Normal hashtags like `#biology` **are** synced as tags.)

---

## 5. Complete Example Output

```markdown
---
AnkiSync: on
target_anki_deck: CS::Algorithms
file_anki_tags: algorithms, review
cardDeclarationHeadingLevel: 4
---

### Sorting & Searching

#### Big-O of Merge Sort #sorting
What is the worst-case time complexity of merge sort, and is it stable?
:::
$O(n \log n)$ time, $O(n)$ extra space, and **stable**.

#### Why does QuickSort degrade to $O(n^2)$?
:::
When pivot selection consistently produces highly unbalanced partitions (e.g., already-sorted input with a naive first-element pivot).

#### Binary Search Invariant #anki/cardType/cloze
Binary search requires the input array to be {{c1::sorted}} and reduces the search range by {{c2::half}} on each comparison.
:::
Iterative implementation uses $O(1)$ auxiliary space.
```

Output **only** the clean Markdown note unless asked for explanation.
