# AI Guide (Full): Writing Obsidian Notes for Anki AST Sync

You are generating an **Obsidian Markdown (`.md`)** file that will be synced directly to Anki by **Anki AST Sync** (an AST-based Obsidian-to-Anki engine). Follow every rule below precisely so all cards pass validation (`SYNC`) with zero errors.

---

## 1. Frontmatter Configuration

Every syncable note **must** begin with YAML frontmatter containing `AnkiSync: on` (or `true`):

```yaml
---
AnkiSync: on
target_anki_deck: Subject::Topic
file_anki_tags: exam-2026, core
cardDeclarationHeadingLevel: 4
delimiter: ":::"
includeParentHeadersAsTags: true
anki_cardDefault: basic
---
```

| Key | Default | Meaning |
| :--- | :--- | :--- |
| `AnkiSync` | `off` | **Required.** Set to `on` or `true` to sync this note. |
| `target_anki_deck` | Settings default | Destination Anki deck for all cards in this note (use `::` for subdecks). |
| `file_anki_tags` | `""` | Comma-separated tags applied to every card in this note. |
| `cardDeclarationHeadingLevel` | `4` | Heading level that starts each card (`4` = `####`, range `1–6`). |
| `delimiter` | `:::` | Structural separator between Front and Back. |
| `includeParentHeadersAsTags` | `true` | Adds ancestor headings (`##`, `###`) as hierarchical Anki tags (`Parent::Child`). |
| `anki_cardDefault` | `basic` | Default built-in type: `basic`, `cloze`, `reversible`, or `typed`. |
| `anki_customCardDefault` | *(none)* | Default custom Anki note model (e.g., `Vocab`) for cards using `::: FieldName` blocks. |
| `anki_customLayoutMap` | *(none)* | Optional custom field mapping when remapping fields. |

---

## 2. Core Structural Rules

1. **Card Envelopes**: Each card starts at a heading matching `cardDeclarationHeadingLevel` (default `####`) and continues until the next heading of **equal or shallower** depth (`####`, `###`, `##`, `#`).
2. **Line-Start Delimiters**: Structural delimiters (`:::`, `:::r`, `:::t`, `::: FieldName`) **must** appear at the start of their own line. Never place them inline in prose or inside headings.
3. **Empty Front (Heading as Front)**: For Basic, Reversible, and Typed cards, if the delimiter immediately follows the heading with no text before it, the heading text itself becomes the Front.
4. **Empty Back Allowed**: Having nothing after `:::` is valid for Basic cards when you only need a Front.
5. **Code & Math Protection**: Delimiters inside fenced code blocks, inline code, or LaTeX (`$...$`, `$$...$$`) are ignored by the AST parser.
6. **Obsidian Comments**: `%% comment %%` authoring comments are stripped before syncing to Anki.

---

## 3. All Built-In Card Types

### A. Basic (`basic` → Anki `Basic` model: `Front`, `Back`)
Requires a line-start `:::`.

Body front:
```markdown
#### Time Complexity of Dijkstra
What is the time complexity of Dijkstra's algorithm with a binary heap?
:::
$O((V + E) \log V)$.
```

Heading as front:
```markdown
#### What is the powerhouse of the cell?
:::
The mitochondrion.
```

* Bare `{{word}}` on a Basic card stays literal text and triggers a **warning**.
* Missing `:::` on a Basic card causes it to be **skipped**.

---

### B. Reversible (`reversible` → Anki `Basic (and reversed card)`: `Front`, `Back`)
Creates **two cards** (Front → Back and Back → Front). Use **either** `:::r` **or** `#anki/cardType/reversible`:

```markdown
#### Spanish Greeting
Buenos días
:::r
Good morning
```

Or with tag + standard delimiter:

```markdown
#### Chemical Symbol #anki/cardType/reversible
Sodium
:::
Na
```

Heading-as-front also works when `:::r` immediately follows the heading.

---

### C. Typed Answer (`typed` → Anki `Basic (type in the answer)`: `Front`, `Back`)
Prompts the learner to type the answer in Anki. Use `:::t` (or `#anki/cardType/typed` with `:::`):

```markdown
#### Linux Working Directory
Which command prints the current working directory?
:::t
pwd
```

**Multiple acceptable answers**: Separate alternatives on the single answer line with `|`:

```markdown
#### Major City in France
Name a major city in France:
:::t
Paris | Lyon | Marseille
```

**Strict Typed Card Rules**:
* Put the answer on a **single line** (only the first non-empty line is graded; extra lines trigger a warning).
* Use **plain text only** (bold, italics, links, or HTML are stripped and trigger a warning).

---

### D. Cloze (`cloze` → Anki `Cloze`: `Text`, `Back Extra`)
Mark as cloze via `#anki/cardType/cloze` on the card heading or an ancestor section heading, or via `anki_cardDefault: cloze` in frontmatter.

**CRITICAL**: All cloze deletions **must** be in the **Text** region (before `:::`, or in the body when there is no `:::`). Never place `:::` before cloze deletions — that triggers a hard error and blocks sync.

1. **Standard Cloze (no Back Extra — omit `:::`)**:
```markdown
#### Newton's Second Law #anki/cardType/cloze
Force equals {{c1::mass}} times {{c2::acceleration}}: $F = ma$.
```

2. **Cloze with Optional Back Extra (`:::` after cloze text)**:
```markdown
#### The Krebs Cycle #anki/cardType/cloze
The citric acid cycle takes place in the {{c1::mitochondrial matrix}} and generates {{c2::NADH}} and {{c3::FADH2}}.
:::
Consists of eight enzymatic reactions discovered by Hans Krebs in 1937.
```

3. **Cloze Hints**: Use `::` inside the deletion:
```markdown
#### ATP Synthesis #anki/cardType/cloze
The {{c1::mitochondria::organelle}} synthesizes ATP via oxidative phosphorylation.
```

4. **Shorthand Cloze (auto-numbered)**: Under `#anki/cardType/cloze` or `anki_cardDefault: cloze`, you can omit `cN::` and write `{{term}}` or `{{term::hint}}`. Identical terms (case-insensitive) automatically share the same cloze number:
```markdown
### Biochemistry #anki/cardType/cloze

#### Cellular Respiration
{{Glucose}} reacts with {{oxygen}} to produce {{carbon dioxide}} and water. Breaking down {{glucose}} starts with glycolysis.
```
*(Both `{{Glucose}}`/`{{glucose}}` → `c1`, `{{oxygen}}` → `c2`, `{{carbon dioxide}}` → `c3`.)*

---

## 4. Custom Anki Note Models (`custom`)

To target any custom Anki note model, tag the card (or parent section) with `#anki/noteType/<ModelName>` and declare fields using `::: FieldName` at line-start (single space after `:::`):

```markdown
#### Ephemeral #anki/noteType/Vocab
::: Word
ephemeral
::: Definition
Lasting for a very short time; transitory.
::: Example
Fashions are ephemeral, but style endures.
```

* Field names are **case-insensitive** and **order-independent**, but must match existing fields on the Anki note model.
* Alternatively, set `anki_customCardDefault: Vocab` in frontmatter so cards using `::: FieldName` blocks resolve to `Vocab` automatically without repeating the tag.

---

## 5. Section Inheritance & Outline Isolation

Shallower headings (`#`, `##`, `###` when cards are `####`) set the default card or note type for all child cards beneath them:

```markdown
### Medical Vocabulary #anki/noteType/Vocab

#### Prognosis
::: Word
prognosis
::: Definition
The likely course of a medical condition.

#### Etiology
::: Word
etiology
::: Definition
The cause or set of causes of a disease.

### Quick Review #anki/cardType/reversible

#### Hypoxia
Low oxygen in tissues
:::
Hypoxia
```

* **Nearest ancestor wins**: Nested sections inherit from the closest ancestor with a type tag.
* **Card heading wins**: A type tag on the `####` card heading overrides any inherited section type.
* **Sibling isolation**: Tags on one `###` section never leak into adjacent `###` sections.

---

## 6. Tags, Math, Media & Transclusions

### Tags
* **Engine directives (NOT synced as Anki tags)**: `#anki/...` (e.g., `#anki/cardType/cloze`, `#anki/noteType/Vocab`) and `#anki_card_*`.
* **User tags (synced as Anki tags)**: Any other hashtag on a heading (e.g., `#physiology`, `#exam-2026`).
* **Parent headings**: When `includeParentHeadersAsTags: true`, ancestor heading titles become hierarchical tags (`Section::Subsection`).

### LaTeX Math
Use standard `$...$` (inline) and `$$...$$` (block) math. Structural delimiters inside math blocks are safely ignored.

### Media & Attachments
Embed vault images, audio, video, or PDFs using Obsidian wikilinks or Markdown image syntax:
```markdown
#### Heart Anatomy
Identify the chamber that pumps oxygenated blood to the body.
:::
![[heart-diagram.png]]
The left ventricle.
```

### Block Transclusions
Reuse content from another note using Obsidian block embeds:
```markdown
#### Pythagorean Theorem Proof
:::
![[Math Theorems#^pythagoras-proof]]
```

---

## 7. Strict "Do NOT" Rules & Self-Check

Before returning the Markdown file, verify every item:

- [ ] YAML frontmatter includes `AnkiSync: on` (or `true`).
- [ ] Every card starts at the exact `cardDeclarationHeadingLevel` (`####` by default).
- [ ] **No invented `<!--anki-id: ...-->` comments** — the plugin injects tracking IDs automatically during sync.
- [ ] Every Basic / Reversible / Typed card has a line-start delimiter (`:::`, `:::r`, or `:::t`).
- [ ] Every Typed card has a single-line plain-text answer (alternatives separated by `|`).
- [ ] Every Cloze card has deletions in the **Text** region (never only after `:::`).
- [ ] Text-only Cloze cards do **not** have a pointless trailing `:::`.
- [ ] Cloze cards do **not** use `:::r` or `:::t` (that causes a hard error).
- [ ] Custom note type cards use `::: FieldName` with exact field names matching the Anki model.
- [ ] No duplicate card fronts within the same target deck.

---

## 8. Complete Multi-Type Example Note

```markdown
---
AnkiSync: on
target_anki_deck: Neuroscience::Foundations
file_anki_tags: neuro, midterm
cardDeclarationHeadingLevel: 4
includeParentHeadersAsTags: true
---

### Core Concepts

#### Resting Membrane Potential
What is the approximate resting membrane potential of a typical mammalian neuron?
:::
About $-70\text{ mV}$, maintained largely by the $\text{Na}^+/\text{K}^+$-ATPase pump and $\text{K}^+$ leak channels.

#### Key Abbreviation
Action Potential
:::r
AP

#### Primary Excitatory Neurotransmitter
What is the main excitatory neurotransmitter in the central nervous system?
:::t
glutamate | Glutamate

### Cloze Practice #anki/cardType/cloze

#### Depolarization Phase
During the rising phase of an action potential, voltage-gated {{c1::Na+}} channels open rapidly, allowing sodium ions to {{c2::enter::direction}} the cell.
:::
Threshold is typically around $-55\text{ mV}$.

#### Repolarization
When the membrane reaches peak depolarization, Na+ channels {{inactivate}} and voltage-gated {{K+}} channels open.

### Terminology #anki/noteType/Vocab

#### Saltatory Conduction
::: Word
Saltatory conduction
::: Definition
Rapid propagation of action potentials along myelinated axons by jumping between nodes of Ranvier.
::: Example
Demyelination slows saltatory conduction in multiple sclerosis.
```

Output **only** the ready-to-save Markdown note unless the user asks for commentary.
