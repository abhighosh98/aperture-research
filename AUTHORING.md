# From evidence to a canvas

Start with [moon.json](examples/moon.json). The example turns two rounded durations from [NASA](https://science.nasa.gov/moon/facts/) into a comparison, a derived difference and a geometric explanation. For a complete structural reference, [parcel.json](examples/parcel.json) exercises every kind with a fictional ledger, a placeholder player and a docked scenario. Replace all illustrative records and URLs before using it for research.

## Input contract

Supply one UTF-8 JSON object. Use lowercase IDs starting with a letter, followed by letters, digits or hyphens. Use distinct IDs within each collection. Reserve `findings`, `references` and the prefixes `plot-`, `media-` and `outlook-` for generated panels.

| Field | Meaning |
| --- | --- |
| id, label, title, dek | Stable storage key, short navigation label, headline and one-sentence scope |
| asOf | Evidence cutoff in YYYY-MM-DD form |
| sources | Nonempty list with id, title, publisher, date label, canonical HTTPS url, type and provenance note. No credentials. |
| candidates | One to forty catalog candidates. Each has id, intent, title, key, summary, sources (IDs), notes and data. See [catalog](CATALOG.md). |
| charts | Optional array. Each chart needs id, title, unit, period, denominator, caveat, max (positive), digits (0–3), suffix, points, sources and notes. Each point has label and nonnegative value within max. |
| facts | Optional array with id, value (display string), label, summary, detail, sources and notes. The first fact leads the grouped panel. |
| media | Optional array of credited external embeds or authorized local files. |
| mediaGroups | Optional array of grouped choices, each with id, title and refs. |
| outlooks | Optional scenarios with id, title, key, summary, sources, sections and notes. Each section has label, text and sources. Clearly distinguish assumptions, observed evidence and conditional results. |
| layout | Optional object keyed by panel ID. Each entry may set rect, mobileHeight and docked. |
| synthesis | Optional nonempty list of cited conclusions with depth requirements. Defaults to candidate summaries at level 1. |

## Write a different answer at each depth

Run `node render.mjs evidence.json` before building. New input is checked automatically. Existing gallery data retains its original validation path. When migrating a draft with a single note, revisit its sources to fill the missing levels. If the evidence stops early, declare the limit.

| Level | Reader question | Authoring requirement |
| --- | --- | --- |
| 0 · Headline | What matters? | Give a short cited key or measurement. Keep the title safe to show in the dock. |
| 1 · Compact | What does it mean? | Supply a standalone summary or measurement context. Math includes its core formula. |
| 2 · Standard | What supports it? | Show the primary payload, such as a connected diagram, labelled comparison or calculation. |
| 3 · Context | How does it work? | Add the kind-specific evidence below. |
| 4 · Deep reading | How was this established? | Add a cited note explaining a method, comparison, uncertainty or limitation. |
| 5 · Full evidence | What follows? | Add a distinct cited implication, test, caveat or unresolved question. Qualify inferences. |

For candidates, supply the following level 2 and 3 increments. Add further structured entries at 4 and 5 wherever the material supports them.

- **Architecture and flow** start with a connected core. At 3 and 5 add a node and connecting edge. Every subsequent node must connect to the existing graph at its introduction. Keep positions stable. Give each node its own sourced detail, available from level 4 or the declared limit.
- **Math** adds symbol definitions at 2, then a new equation or symbol at 3. Explain assumptions and boundary conditions in notes.
- **Code** starts with pseudocode and adds a Python or shell example at 3. Snippets are displayed as escaped text. Explain inputs and failure cases.
- **Text** needs separate blocks at 2 and 3. **Timeline and checklist** start with at least two entries and add another at 3. **Matrix** starts with two rows and a column, then adds a row or a new comparison column at 3. A column inherits the rows’ citations.
- **Charts, facts, media and outlooks** need a cited note at each of 3, 4 and 5. Use comparable chart points with distinct labels. Explain units, denominator, derivation and limitations for measured results. Describe how media relates to the claim. For scenarios, explain what could change the outcome.
- **Sources** automatically stops at 3 after adding the publication type. Its register follows open panels.

**Levels 4 and 5 each need two distinct cited increments.** Aim for two to four specific claims at each supported level. Include at least one note at each. The second contribution may be another note or newly visible structured evidence such as a calculation block, symbol, entry, comparison, graph element or sourced node details first disclosed at 4. For charts, facts, media and scenarios, a note can also include a `table` with at least two `headers` and two distinct `rows` of strings. A repeated table or a single short note with a new ID cannot satisfy a deep level. Short quantitative observations count. Verify every claim against the source.

Use `notes` arrays with objects like `{"id":"sampling","at":4,"title":"Sampling","text":"The count excludes incomplete shifts.","sources":["log"]}`. Every item cites registered sources. Child references must belong to the parent item. Give every block and note a stable id. Keep IDs unique within a payload. Normalized duplicate text, recycled notes across panels, placeholder padding, unsupported levels and missing citations can fail validation. The checks cannot determine truth or catch every paraphrase. Read each increment against its cited passage.

For items with multiple sources, specify `keySources` and `summarySources` as nonempty subsets of the declared `sources`. Also supply `primarySources` for charts, facts and media and `limitSources` for a capped item. A single registered source on the item supplies these defaults automatically. The register collects citations from the actual displayed tier and selection. Synthesis requires its sources to be visible in the named panels. Keep deeper sources out of headline and summary lists unless they directly support those claims.

If sources genuinely run out, set e.g. `"maxDepth": 2, "limitedReason": "The archive contains only the original observation."` on the candidate, chart, fact, media or outlook record. Use a limit of 2–4, supply every required increment up to that limit and remove later material. Use `"notes":[]` when no notes are due. Grouped facts or grouped media must agree on the limit and reason. The title bar, content and compiled report cap at the supported level. Never manufacture extra measurements or scenarios to reach 5.

## Layout, disclosure and media

The CLI places candidates by ID, charts as `plot-ID`, facts together as `findings`, media as `media-ID`, scenarios as `outlook-ID` and the register as `references`. Keep the total at or below 48. A layout entry such as `"outlook-review":{"docked":true,"rect":[16,16,552,348],"mobileHeight":390}` sets initial state. Rectangles use nonnegative x and y, width at least 195 and height at least 144. Stacked heights range from 144 to 900. The canvas grows to contain placements.

A synthesis object such as `{"text":"The missing labels limit comparisons.","sources":["ledger"],"needs":{"scope":2,"lanes":3}}` requires **all** named panels at those minimum depths. Cite sources from the required panels. An optional `choice` restricts a rule to the matching selection. Keep spoiler details and exclusive sources in the docked panel, give its title a neutral label and require at least level 1 for related conclusions. Explicitly including docked headlines exposes level 0. Docking is a reading preference. Anyone with the files can inspect all data.

Each external media record has `id, kind, title, key, description, alt, credit, license, source, sources, notes`. Use `kind` of `embed` and only a supplied, authorized HTTPS player URL on `www.youtube-nocookie.com/embed/VIDEO_ID` (11 characters) or `player.vimeo.com/video/NUMBER`. No query strings, fragments, credentials, HTML, downloaded files or autoplay. The browser contacts the provider only on a user action. Players may be unavailable offline or blocked by the provider. Give enough context in the text alternative for offline and print readers. The synthetic player ID illustrates syntax only.

Group related choices with e.g. `"mediaGroups":[{"id":"views","title":"Views","refs":["overview","detail"]}]`. This creates one `media-views` panel. Each media ID can occur in only one group. The first item is initially selected. Only the selected item renders and contributes citations. Other titles remain visible in the picker, so keep spoilers in separate docked panels.

For **authorized local files** use `kind` of `image` or `video`, omit `source`, and supply `changes` plus a `poster` path such as `media/overview.png`. For video also supply `file` such as `media/demo.webm`. Keep attribution, license, text alternative and citations. Review rights and the exact files before adding `--local-media` to the end of each validation or build command. This opt-in allows packaging only named files inside a real `media` directory beside the input JSON. Use lowercase letters, digits and hyphens for filenames. Regular JPG, PNG and WebP stills and silent WebM video are supported up to 100 MiB total. The CLI checks image signatures. For video it also needs `ffprobe` on PATH and accepts one VP8, VP9 or AV1 video track with no audio. Playback depends on browser codec support. Check the output visually before distribution.

## Architecture

1. render.mjs reads JSON as data. dist/catalog.js matches intent and payload, validates the selected union member and records a reason. Layout follows collection order.
2. dist/schema.js checks panel placement, source references, coverage, datasets and synthesis. Validation runs before folder creation and again on page load. Generated reports use an external data script and the same renderer and styles as the gallery.
3. dist/app.js manages interaction, saved state and compilation. dist/render.js and dist/component-render.js build each tier. dist/transition.js handles motion. Gallery-only reports.js, evidence.js, outlook-components.js and jepa.js supply richer handwritten data, layouts, media and outlooks. The JSON command does not import gallery media or scenario records.

## Extend

To add a native kind, register its name, bounded validator and selection rule in dist/catalog.js. Check source subsets and disclosure levels. Add an escaped rendering branch to dist/component-render.js, matching styles in dist/components.css and a plain-text equivalent for graphical data. Add positive and rejection cases in catalog-test.mjs, then run both checks in the README. For a new top-level collection also update the command allowlist, mapping, schema coverage, manifest, renderer and fixtures together. Keep data out of executable templates.
