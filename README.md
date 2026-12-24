# Aperture Research · V5



https://github.com/user-attachments/assets/2ff5ecd9-8b10-4dd2-bfb6-5ddd0a732f14



**Turn a wall of text into an infinite whiteboard.** Put a chart beside the claim you want to check. Expand it to see the evidence, then build a report from the panels you keep.

**[▶ Watch the 49-second demo](docs/aperture-demo.mp4)** · [Download MP4](docs/aperture-demo.mp4?raw=true) · 720p · 4.81 MB

[![Aperture opens with movable panels for media, charts and cited findings above a dock](docs/screenshots/ai-canvas.png)](docs/aperture-demo.mp4)

## Explore the board

**Give the whiteboard the full window.** Choose **Focus canvas** to hide the introduction. Scroll to pan, pinch or use Ctrl/⌘ + scroll to zoom, and choose **Fit all** to bring every open panel back into view.

![Focus mode at 63% zoom with the open panels fitted into one view](docs/screenshots/ai-overview.png)

**Move the evidence side by side.** Drag a panel by its title. Here the chart from the upper right has moved to the left and shrunk to a single figure, 61.0%, with its source.

![A compact 61.0% headline sits beside two bar charts and a panel of related findings](docs/screenshots/ai-arrange.png)

**Resize to read deeper.** Drag the corner of that same panel. The headline opens into a trend line, a survey note and six cited explanations. Compact it again when you only need the number.

![The expanded panel shows the trend behind 61.0%, sampling limits, a data table control and source links](docs/screenshots/ai-depth.png)

## Choose what goes into the report

**Keep three panels, set aside five.** Minimize panels to the dock, then use the level menu in each remaining title bar to set its reading depth. Here we choose **Deep reading** for one chart and leave the other two at launch size.

![Three charts remain on the whiteboard with the reading size menu open on the first chart](docs/screenshots/ai-select.png)

**Compile your selection.** Choose **Compile report**. The result shows “3 of 8 panels included” and keeps the first chart at **Deep reading**. Use **Back to canvas** to revise the selection or **Print / Save PDF** to keep a copy.

![Compiled report with three included sections, a cited executive summary and the first chart at Deep reading](docs/screenshots/ai-report.png)

## Try it

A person or research agent gathers and verifies the evidence. Aperture selects components from structured evidence and renders a static site locally. No API key, service, package installation or model is required for rendering.

Download the repository ZIP and extract it, or clone it with Git. Open [dist/index.html](dist/index.html) from the extracted folder in a modern browser. Switch between **AI in 2027**, **Gen Z at work** and **JEPA**. These are saved research examples with a December 2026 cutoff. Treat forecasts as conditional and check the sources before reuse.

- Drag a corner or use the title bar’s current/maximum level menu. Double-click or double-tap a title for **Full evidence** and again to restore the previous size. **Deep reading** is level 4. **Expand all** reaches each open panel’s limit, even on narrow phones. **Compact all** returns open panels to level 0 headlines. Individual **Compact** shows level 1 summaries.
- Scroll to pan. Choose **Read** to scroll within a panel and **Done** or Escape to return. Use the stacked layout on a phone.
- **Compile report** respects included panels, selected data and current depth. Use **Print / Save PDF** for a reading copy. Notes and layouts stay in browser storage. Use a fresh report ID when changing topics.

## Build your own

From the repository root with Node.js 22 or newer, run

```sh
npm run lint
npm test
node render.mjs examples/moon.json
node render.mjs examples/moon.json build
```

The first render command validates and prints the plan. The second creates a **new** folder with an independent site and component-plan.json. Open build/index.html or, with Python 3, run `python -m http.server 8000 --bind 127.0.0.1 --directory build` and visit http://127.0.0.1:8000/. Use dist in place of build to serve the gallery. Host only the intended output folder. Review its contents before sharing.

Generated reports must provide at least two distinct cited increments at each of levels 4 and 5 or declare a supported `maxDepth` and `limitedReason`. The [authoring guide](AUTHORING.md) gives the requirements for each kind and explains layout, docking, scenarios and synthesis. Validation checks structure and repeated content. Authors still verify each claim.

Run `node render.mjs examples/parcel.json practice` for a fictional example covering all 13 kinds. Grouped media can use an allow-listed player loaded on request or authorized local stills and silent WebM files. Local packaging requires explicit opt-in and video validation needs ffprobe. This example has a placeholder ID and works as a text report offline. See [browser checks](QA.md) for optional integration tests.

### Claude and Codex

Give your agent access to this checkout, shell tools and the sources you want it to use. Ask it to read [SKILL.md](skills/aperture-research/SKILL.md) in place. For project discovery, copy the aperture-research skill folder under `.claude/skills/` or `.agents/skills/` in the working project and point the agent to the checkout. Research capabilities depend on the agent.

> Read skills/aperture-research/SKILL.md. Investigate why a lunar month depends on the reference point. Verify NASA's figures, build a report in a fresh folder, and check each citation in the compiled view.

> Use Aperture to compare two cities’ public bike systems using their annual reports. Check whether trip definitions match before charting them. Explain gaps, show the comparison and deliver a tested local site.

## How it works

[The input guide](AUTHORING.md) explains the JSON command. [The catalog](CATALOG.md) covers component payloads and [the gallery manifest](component-plan.json) records its panel choices. See [QA](QA.md) for repeatable checks.

The [MIT license](LICENSE) covers original project code, documentation and authored report material. Third-party assets retain their own terms. See [media credits and licenses](dist/MEDIA-LICENSES.md) for attribution, changes and original links. Linked publications, brands and external videos belong to their respective owners.
