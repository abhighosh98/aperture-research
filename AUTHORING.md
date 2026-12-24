# From evidence to a canvas

Start with [moon.json](examples/moon.json). The example turns two rounded durations from [NASA](https://science.nasa.gov/moon/facts/) into a comparison, a derived difference and a geometric explanation. No topic names are used by the planner.

## Input contract

Supply one UTF-8 JSON object. Use lowercase IDs starting with a letter, followed by letters, digits or hyphens. Use distinct IDs within each collection. Reserve findings, references and plot- prefixes for generated panels.

| Field | Meaning |
| --- | --- |
| id, label, title, dek | Stable storage key, short navigation label, headline and one-sentence scope |
| asOf | Evidence cutoff in YYYY-MM-DD form |
| sources | Nonempty list with id, title, publisher, date label, canonical HTTPS url, type and provenance note. No credentials. |
| candidates | One to forty catalog candidates. Each has id, intent, title, key, summary, sources (IDs), notes and data. See [catalog](CATALOG.md). |
| charts | Optional array. Each chart needs id, title, unit, period, denominator, caveat, max (positive), digits (0–3), suffix, points, sources and notes. Each point has label and nonnegative value within max. |
| facts | Optional array with id, value (display string), label, detail, sources and notes. |

Include at least one note per item with at, title, text and sources. Use levels 3–5 for chart and fact notes and 2–5 for component notes. Cite registered source IDs. Keep total panels at or below 48 including one per chart, one for all facts if present and one for sources. Use prose for qualitative work. Dates and claims need editorial verification even if validation passes.

## Architecture

1. render.mjs reads JSON as data. dist/catalog.js matches intent and payload, validates the selected union member and records a reason. Layout follows candidate order, charts, findings and references.
2. dist/schema.js checks panel placement, source references, coverage, datasets and synthesis. Validation runs before folder creation and again on page load. Generated reports use an external data script and the same renderer and styles as the gallery.
3. dist/app.js manages interaction, saved state and compilation. dist/render.js and dist/component-render.js build each tier. dist/transition.js handles motion. Gallery-only reports.js, evidence.js, outlook-components.js and jepa.js supply richer handwritten data, layouts, media and outlooks. The JSON command does not import gallery media or scenario records.

## Extend

To add a native kind, register its name, bounded validator and selection rule in dist/catalog.js. Check source subsets and disclosure levels. Add an escaped rendering branch to dist/component-render.js, matching styles in dist/components.css and a plain-text equivalent for graphical data. Add positive and rejection cases in catalog-test.mjs, then run both checks in the README. For a new top-level collection also update the command allowlist, mapping, schema coverage, manifest, renderer and fixtures together. Keep data out of executable templates.
