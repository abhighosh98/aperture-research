# Aperture Research · V5

Explore a research question on a canvas. Resize a panel to go from a headline to a sourced explanation. Compile the panels you want to keep and print the result as a report.

A person or research agent gathers and verifies the evidence. Aperture selects components from structured evidence and renders a static site locally. No API key, service, package installation or model is required for rendering.

![Gen Z at work canvas with a housing survey chart, headline figures, source links and a panel dock](docs/screenshots/genz-desktop-launch.png)

*Compare the housing survey with earnings and employment figures on the same canvas.*

## Try it

Download the repository ZIP and extract it, or clone it with Git. Open [dist/index.html](dist/index.html) from the extracted folder in a modern browser. Switch between **AI in 2027**, **Gen Z at work** and **JEPA**. These are saved research examples with a December 2026 cutoff. Treat forecasts as conditional and check the sources before reuse.

- Drag a corner to reveal more detail. Double-click the title to expand or restore a panel.
- Scroll to pan. Choose **Read** to scroll within a panel and **Done** or Escape to return. Use the stacked layout on a phone.
- **Compile report** respects included panels, selected data and current depth. Use **Print / Save PDF** for a reading copy. Notes and layouts stay in browser storage. Use a fresh report ID when changing topics.

## Inside the reports

<details>
<summary>Compare survey responses in a compiled report</summary>

![Table of Gen Z and millennial career preferences with question wording, numbered citations and sample sizes](docs/screenshots/genz-desktop-compiled.png)

*The question column separates a primary career goal from longer-term interest in management.*

</details>

<details>
<summary>Read the equations behind JEPA</summary>

![JEPA prediction loss, two model-specific distance equations and the teacher update, each with a plain-language explanation](docs/screenshots/jepa-compiled-objectives.png)

*Compare how I-JEPA and V-JEPA 2 measure prediction error, then follow the citations to the papers.*

</details>

<details>
<summary>Follow an implementation walkthrough</summary>

![V-JEPA feature extraction and training pseudocode with a notebook link and numbered references](docs/screenshots/jepa-compiled-implementation.png)

*Check the input settings alongside the pseudocode before trying the linked notebook.*

</details>

<details>
<summary>Read on a phone</summary>

![Narrow screen showing the JEPA objective above the implementation walkthrough in a single column](docs/screenshots/jepa-mobile-390-math.png)

*The equation, explanation and citations stay together as the report stacks vertically.*

</details>

## Build your own

From the repository root with Node.js 22 or newer, run

```sh
npm run lint
npm test
node render.mjs examples/moon.json
node render.mjs examples/moon.json build
```

The first render command validates and prints the plan. The second creates a **new** folder with an independent site and component-plan.json. Open build/index.html or, with Python 3, run `python -m http.server 8000 --bind 127.0.0.1 --directory build` and visit http://127.0.0.1:8000/. Use dist in place of build to serve the gallery. Host only the intended output folder. Review its contents before sharing.

### Claude and Codex

Give your agent access to this checkout, shell tools and the sources you want it to use. Ask it to read [SKILL.md](skills/aperture-research/SKILL.md) in place. For project discovery, copy the aperture-research skill folder under `.claude/skills/` or `.agents/skills/` in the working project and point the agent to the checkout. Research capabilities depend on the agent.

> Read skills/aperture-research/SKILL.md. Investigate why a lunar month depends on the reference point. Verify NASA's figures, build a report in a fresh folder, and check each citation in the compiled view.

> Use Aperture to compare two cities’ public bike systems using their annual reports. Check whether trip definitions match before charting them. Explain gaps, show the comparison and deliver a tested local site.

## How it works

[The input guide](AUTHORING.md) explains the JSON command. [The catalog](CATALOG.md) covers component payloads and [the gallery manifest](component-plan.json) records its panel choices. See [QA](QA.md) for repeatable checks.

The [MIT license](LICENSE) covers original project code, documentation and authored report material. Third-party assets retain their own terms. See [media credits and licenses](dist/MEDIA-LICENSES.md) for attribution, changes and original links. Linked publications, brands and external videos belong to their respective owners.
