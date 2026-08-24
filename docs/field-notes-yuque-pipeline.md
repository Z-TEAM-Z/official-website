# Field Notes from Yuque

This project treats Yuque as the drafting surface and Astro as the publication surface for teaching notes.

## Working model

The pipeline has two distinct jobs:

1. Structural parsing
   Read Yuque-exported Markdown and identify headings, paragraphs, lists, quotes, code blocks, tables, and images.
2. Publication enrichment
   Attach frontmatter that controls learning format, topic, level, routing, and page treatment on the public site.

Do not rely on a model to guess the article structure from raw rich text. Export from Yuque as Markdown first, then enrich the result.

## Recommended Yuque export format

Use Yuque's Markdown export whenever possible.

Recommended export rules:

- one article per file
- keep the first `# H1` as the article title
- keep image captions as the paragraph immediately below the image
- avoid layout-only tables for visual spacing
- prefer standard Markdown lists, quotes, and code blocks over rich-text-only formatting

If only HTML is available, convert HTML to Markdown before import. The importer added in this repo intentionally targets the Markdown path because it is more stable and keeps image references easier to rewrite.

## Field Notes frontmatter

Every imported note should end up with the standard `fieldNotes` frontmatter plus publication metadata:

```yaml
---
title: 'Build a simple AI agent workflow'
pubDate: 2026-07-10
description: 'A practical teaching note for turning an agent idea into a small working workflow.'
author: 'ZTEAM'
format: 'tutorial'
topic: 'agent'
level: 'intermediate'
project: 'agent-framework'
layout: 'process-note'
heroStyle: 'title-only'
toc: true
summary: 'Short public summary used in listings and detail intro.'
takeaways:
  - 'Understand the minimum agent loop.'
  - 'Keep tool calls visible while testing.'
  - 'Review outputs before adding more autonomy.'
learningPath:
  - 'Map the agent goal and inputs.'
  - 'Build the first tool-backed loop.'
  - 'Inspect the result and add review points.'
prerequisites:
  - 'Basic JavaScript or TypeScript.'
  - 'A local project that can run scripts.'
outcomes:
  - 'A small working agent workflow.'
  - 'A checklist for deciding what to automate next.'
resultPreview:
  title: 'A working first agent loop'
  description: 'The reader should finish with a visible loop: input, tool use, model response, and review point.'
  items:
    - 'One runnable workflow.'
    - 'One review checkpoint.'
    - 'One next-step decision.'
source:
  provider: 'yuque'
  docPath: '2026/q3/example-note.md'
  importedAt: 2026-07-10
tags: ['publishing']
---
```

Field meaning:

- `format`: the reader intent and primary archive lane
- `topic`: the knowledge domain and secondary archive lane
- `level`: the expected reader stage
- `project`: link back to a case-study, product line, or internal thread
- `layout`: content template family used by the detail page
- `heroStyle`: presentation variant for the detail page hero
- `learningPath`: left-rail learning sequence for `process-note` pages
- `prerequisites`: what the reader should know or prepare before starting
- `outcomes`: what the reader should be able to do after reading
- `resultPreview`: a compact preview card for the expected result
- `toc`: allows long notes to hide the outline when it is not useful
- `source`: records provenance from Yuque

## Teaching classification

Use `format` first. It answers what kind of learning experience the note offers:

- `tutorial`: complete lesson that guides the reader from context to implementation
- `playbook`: reusable operating method for a recurring problem
- `reference`: compact lookup material, snippets, commands, or checklists
- `case-study`: practice story that connects constraints, decisions, and outcomes
- `essay`: opinionated explanation of a method, pattern, or judgment

Use `topic` second. It answers what the note teaches:

- `agent`: AI agent architecture, tools, memory, planning, execution loops
- `prompt`: prompt design, evaluation, instructions, structured outputs
- `workflow`: team or engineering workflow, handoff, review, publishing rhythm
- `automation`: scripts, agents, scheduled jobs, integration glue
- `frontend`: UI implementation, Astro, Vue, CSS, component behavior
- `knowledge-base`: retrieval, documentation, content systems, source handling
- `design-system`: visual systems, typography, layout, product language
- `motion`: animation, interaction rhythm, 3D, scroll behavior
- `deployment`: hosting, build, CI, environment, release notes

Use `level` only to set reader expectation:

- `starter`: the first useful version of a concept
- `intermediate`: practical implementation with tradeoffs
- `advanced`: architecture, scaling, debugging, or production hardening

## Layout variants

The article body does not need to render identically every time.

Use these presets:

- `essay`
  Default long-form note. Title-first hero and calm reading column.
- `case-study`
  Adds more room for project context, result framing, and supporting media.
- `process-note`
  Better for tutorials, playbooks, references, workflow breakdowns, and step sequences.
- `visual-note`
  Better for image-led notes, annotated screenshots, and larger figure breaks.

Use these hero variants:

- `title-only`
  Strong serif title, no image dependence.
- `split-note`
  Text plus a graphic or note specimen.
- `image-band`
  Lead asset becomes part of the hero rhythm.

## Image handling

Do not hotlink Yuque images directly in production pages.

Image rules:

- copy local export assets into `src/assets/field-notes/<slug>/`
- rewrite Markdown image URLs to the new local path
- preserve author-provided alt text
- treat the paragraph directly after an image as a caption candidate
- decide manually whether the first image should be promoted to frontmatter `image`

Display guidance:

- `inline`: ordinary body image
- `wide`: breakout image inside the reading column rhythm
- `full-bleed`: strongest visual interruption
- `gallery`: image sequence or paired screenshots

Inline images stay in Markdown or MDX content. Frontmatter `image` should only represent the lead asset for the article.

## Process-note writing pattern

`process-note` pages are the default for teaching material.

Use frontmatter for orientation:

- `learningPath` appears in the left rail as the recommended learning sequence
- `prerequisites` appears in the left rail before the reader starts
- `outcomes` appears near the top as the result checklist
- `resultPreview` creates a compact "what you will have by the end" panel

Use ordinary Markdown for the body:

- top-level numbered lists become step blocks
- blockquotes become note/caution callouts
- fenced code blocks become code explanation panels
- images render as result or screenshot evidence inside the reading column

## Import command

Use the importer added in this repo:

```bash
pnpm run field-notes:import -- --from ./tmp/yuque-export
```

Useful flags:

```bash
pnpm run field-notes:import -- --from ./tmp/yuque-export --download-remote-assets
pnpm run field-notes:import -- --from ./tmp/yuque-export --promote-first-image
pnpm run field-notes:import -- --from ./tmp/yuque-export --force
```

The importer generates:

- Markdown files in `src/field-notes/`
- copied assets in `src/assets/field-notes/`
- a review manifest in `src/data/field-notes-import-manifest.json`

## Review checklist after import

Every imported note still needs a quick editorial pass:

1. Confirm `topic` and `project`
2. Confirm `format` and `level`
3. Add `learningPath`, `prerequisites`, `outcomes`, and `resultPreview` for `process-note`
4. Tighten `description` and `summary`
5. Decide whether the note should use `essay`, `case-study`, `process-note`, or `visual-note`
6. Review image captions and alt text
7. Decide whether the first image belongs in the body only or should become the lead asset
8. Remove any export noise such as empty headings or duplicated title lines
