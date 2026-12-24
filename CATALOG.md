# Aperture component catalog, version 1

[catalog.js](dist/catalog.js) validates the declarative union and matches source structure to a component. [component-render.js](dist/component-render.js) maps components to fixed renderers. [schema.js](dist/schema.js) checks the full report, including coverage, source IDs, launch rectangles and editorial order. The [generated manifest](component-plan.json) gives the choices for this build.

## Add evidence to a report

1. Register a stable source `id` with a title, publisher, date label, HTTPS URL, provenance note and source type. Prefer the paper or original dataset for evidence and the maintainer repository for code details.
2. Supply a candidate with `id`, `intent`, `title`, `key`, `summary`, `sources`, `data` and `notes`. Optionally set `override` to `{kind, reason}` when the source shape still meets the selected kind. The planner produces a validated component and decision. Figures and labels should describe the underlying evidence or identify a schematic as such.
3. Set the panel’s launch rectangle `[x,y,width,height]`, stacked height and initial docking state. The panel ID is also its component reference. Add it to the editorial reading order. Existing chart records retain ownership of their alternative datasets, units and denominators.
4. Verify progressive disclosure with a physical resize, a compiled report, a narrow viewport and print. Use `node catalog-test.mjs` from this folder to verify the catalog fixtures and rejected inputs.

`key` is the shortest claim or relationship. `summary` explains it in plain language. Generated notes use `{id,at,title,text,sources}` and generated blocks also need an id. An item’s citations must be drawn from the component’s registered sources. The planner records why it selected a component so editorial decisions can be reviewed alongside the evidence.

## Payloads

| Intent and kind | `data` properties and constraints |
|---|---|
| `dependencies` → `architecture` | `nodes`, `edges`, `groups`, `alternative`. Roles include input, module, objective, output and training annotation. Relations are data, target, update or optional dependency. An optional group is a named row with citations and a shared lane. |
| `procedure` → `flow` | The same graph shape with start, step, decision and end roles. Relations are next, decision, retry or conceptual. Label conceptual links accordingly. |
| `formalism` → `math` | `equations` and `symbols`. Each equation has a label, plain-language equivalent and a bounded MathML tree. Leaves are identifier, number, operator or label. Containers are row, sub, sup, subsup, frac, sqrt or under. |
| `implementation` → `code` | `blocks` with at least one rank-2 code block. Languages are pseudocode, Python, shell or plain text. Statements are displayed as text. |
| `explanation` → `text` | `blocks` with paragraph, list or code types and optional titles. Links must match a registered HTTPS URL cited by that block. |
| `chronology` → `timeline` | `entries` with validated ISO calendar dates in ascending order. Status is published, released, preprint, scheduled or observed. |
| `comparison` → `matrix` | `columns` define IDs, labels, depth and optional units. `rows` define labels, citations, optional notes and one cell per declared column. Finite numeric values require a unit. |
| `verification` → `checklist` | `entries` of observable steps with labels, details, depth and citations. |

Example candidate before layout assignment

```json
{
  "id": "field-check",
  "intent": "verification",
  "title": "Field inspection",
  "key": "Check the shield and its clearance",
  "summary": "The recorded procedure defines two inspection points.",
  "sources": ["manual"],
  "data": {
    "entries": [
      {"id":"seating","at":2,"label":"Inspect seating","detail":"Check that the shield sits flush.","sources":["manual"]},
      {"id":"gap","at":2,"label":"Measure the gap","detail":"Use the marked measurement points.","sources":["manual"]}
    ]
  },
  "maxDepth": 2,
  "limitedReason": "The inspection sheet records only these two checks.",
  "notes": []
}
```

## Depth and rendering rules

- The existing Aperture tiers are 0–5. Rank 0 shows the key. Rank 1 shows the standalone summary. At rank 1 a math panel also shows its core equation. Rank 2 introduces the primary data. Ranks 3–5 add supported evidence as the window gains reading space. World dimensions determine the desktop tier, and height determines the stacked tier. See the [generated report contract](AUTHORING.md) for required increments and evidence limits.
- Graph nodes specify `id`, `label`, `role`, `at`, `col`, `row`, `detail`, `sources` and optional `group`. Edges specify `id`, `from`, `to`, `label`, `relation`, `at` and `sources`. The first graph contains 3–5 connected nodes. Expanded graphs introduce additional nodes and edges with stable IDs and positions. An edge can appear only once both endpoints are visible. Diagrams have a text equivalent, and selecting a node at rank 4 or 5 opens its sourced explanation.
- Graphs are capped at 24 nodes, 38 edges, six lanes and an eight-by-eight coordinate grid. Equations are capped at six per panel, 160 tokens per tree and depth 12. Code blocks hold up to 4,200 characters, notes up to 2,200. Timeline dates use full calendar dates and a separate status. Source IDs, cross-references, bounds and union shape are validated at load.
- Trusted templates use escaped string fields and fixed shapes. Graph path coordinates come from bounded integer positions. Math uses native MathML with a plain-text equivalent in standard and larger views. Structured text treats Markdown-like markers and tags as literal text. External hyperlinks are user-activated and use registered source entries. The app bundles its own scripts, styles and licensed legacy media.
- The compiled report calls the same component renderer and passes the actual tier and active dataset. It adds source numbering and open text equivalents for graph connections. The print stylesheet fits diagram geometry to page width and wraps code and prose.
