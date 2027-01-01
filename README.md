# ORG: Organisational assessment

A web application that helps assess the strengths and weaknesses of an organisation by visualising its characteristics, structures, challenges and capabilities.

The app runs at https://assess.simsab.net/.

## Methods

1. **Wait time analysis**, based on value stream mapping.
2. **Decision analysis**, with the Cynefin domain of every decision.
3. **Dependency analysis**, including coordination cost estimates.
4. **Skills analysis**, comparing current and needed skill levels per team.
5. **Stakeholder analysis**, with tiers 1, 2 and 3 derived from decision power, our need and support.
6. **Cadence analysis**, comparing the rhythm of touchpoints with the waiting times.

The menu, the report, the facilitation guide and the tabs of the Google Sheets all follow this order, which is the order of the course modules.

## Running it

The project has no dependencies, only Node.js 20 or newer is required.

```
npm start
npm test
```

Then open http://localhost:5173.

## Hidden views

Four views are built but not offered, because they add little and may confuse readers: Decisions "Domains", Dependencies "Matrix", Stakeholders "Tiers" and Cadences "By tier". Their code is still in `public/js/views`. To show a view again, remove `hidden: true` from its entry in the `modes` list of that file. A page with one view left has no toggle. The views need no extra data in the sheet, and the report contains only the views that are shown.

## Facilitation guide

[docs/facilitation-guide.md](docs/facilitation-guide.md) lists every question to ask a client, in order, and says how each answer is entered in the Google Sheet.

## Report

The Report page collects every analysis with data on one document: a cover page, the key findings, one section per analysis (all views, tables and legends, the explanation from the facilitation guide and the discussion questions) and the scales used. The button "Save as PDF" opens the print dialog of the browser, where the destination "Save as PDF" produces the file. The page is set up for A4 landscape, so charts are never cut by a page break. The texts come from `public/js/report-texts.js`, and a test checks that they match the facilitation guide word for word.

## Themes

The default theme is Studio, with pastel colours, rounded corners and Alegreya and Nunito as fonts. The switch labelled FUI in the sidebar turns the FUI theme on and off, and the choice is remembered in the browser. A link with `?theme=fui`, `?theme=studio` or `?theme=classic` (the earlier standard design) chooses a theme, for example https://assess.simsab.net/?organisation=example&theme=fui. The FUI theme is the Agency theme of [hollywood-ui](https://github.com/simonsablowski/hollywood-ui) at the Thriller level. All colours of the charts are CSS variables (see `public/js/palette.js` and the top of `public/css/styles.css`), so a theme only replaces the variables. Exported charts and the printed report always have a white background, and the FUI theme is never used in them.

## Export

Every analysis page has a "Save chart as PNG" button. The image shows the chart that is currently displayed, cropped to the drawing with an even margin, on a white background and at twice the size. The file name contains the organisation and the analysis, for example `acme-dependencies.png`. The Nunito font is embedded in the image; it is loaded from Google Fonts when the chart is saved for the first time, and without a connection the image uses a fallback font.

## Data

The address decides where the data comes from:

- `?sheet=<ID or link>` reads a Google Sheet. Without a parameter the app shows a start page where the ID or link can be entered.
- `?organisation=<key>` reads the organisation with that key from `public/data/organisations.json`, which names its Google Sheet. `?organisation=example` shows the example sheet.

Nothing else is loaded, so an address shows one organisation only. This selects data, it does not protect it: `organisations.json` is public, and a Google Sheet is readable by anyone with its link. Access control needs the planned backend.

### Google Sheet format

- Template (the "Read me" tab explains how to use it): [make a copy](https://docs.google.com/spreadsheets/d/1y4ZO8rCMn4sVBAwh3V2fd3bOOmvhO40Srj0dB7hPP30/copy)
- Example with the sample data (the organisation Example shop and its initiative Subscription plans, which the facilitation guide uses throughout): [view](https://docs.google.com/spreadsheets/d/1QShFMolz5jfmaJ2Teu7zY2l0k2-etZLCS5HnhdR5fN8/edit), or open it in the app with `?organisation=example`

The diagrams stay readable up to 20 wait time steps, 40 dependency rows (at most 16 teams) and 20 stakeholders. The sheets provided have no more rows than that, and the app shows a message when a sheet has more.

Each organisation or participant has one Google Sheet, shared so that anyone with the link can view it. The first row of every tab holds the column names (capitalisation and units in brackets are ignored):

| Tab | Columns |
| --- | --- |
| Organisation | Property, Value. Rows "Name" and "Initiative". |
| Wait time | Step, Working (days), Waiting (days), Wait type. Wait type is empty, Cadence, Decision gate or Queue. |
| Decisions (optional) | Decision, Domain, Waiting, Approvals, Note. One row per decision that one piece of work needs during its lifetime, in order. Domain is the Cynefin domain: Clear, Complicated, Complex, Chaotic or Confused. Waiting is in days and approvals is the number of approval gates. Decisions in the complex or chaotic domain that pass an approval gate are flagged in the decision analysis. At most 20 rows. |
| Dependencies | Team, Depends on, Type, Frequency, Risk, Note (optional, the reasoning behind frequency and risk, shown under the row in the Dependencies table). One row per dependency, type is Technical, Approval or Knowledge. Leave "Depends on" empty for a team without dependencies. |
| Skills (optional) | Skill, Team, Current, Needed, People. One row per skill and team. Current and needed level from 0 (none) to 4, following the scale of the course: 1 awareness, 2 practised, 3 independent, 4 mentor, always for the best person in the team. People is the number of people in the team who have the skill and can be left empty. Without this tab the skills analysis is not shown. |
| Stakeholders | Stakeholder, Power, Our need, Support, Contact. Power, our need and support from 1 to 5, contact from 0 to 3. Power is the power over the decision, our need is what the work needs from them, support is their attitude today. Sheets with the earlier column names (Influence, Decision power, Dependency, Alignment, Communication intensity) still work. |
| Cadences (optional) | Touchpoint, Format, Interval, Tier, Participants, Purpose, Wait time step. One row per touchpoint of the alignment cadence. Format is Written update, Review meeting, Working session or Informal touchpoint, interval is in days and tier is empty or from 1 to 3. Wait time step is empty or the name of a step in the tab Wait time that waits for this touchpoint. Without this tab the cadence analysis is not shown. |

Colours and positions of teams are chosen automatically. Errors name the tab and the row.

### Planned

A backend application for managing data, with access restricted by organisation.

## Structure

- `public/js/analysis/` pure calculation code, covered by tests in `test/`.
- `public/js/views/` SVG rendering for each artifact.
- `public/js/data-source.js` chooses the data source from the address.
- `public/js/sheet/` reads and parses Google Sheets.

## Commits

Commit messages are written in English and start with the project code `ORG:`.

## GitHub Pages

The app is served from the custom domain `assess.simsab.net`. The domain is set in the Pages settings of the repository, and the DNS of simsab.net (at GoDaddy) has a CNAME record named `assess` that points to `simonsablowski.github.io`. The workflow does not need a CNAME file. The old address under `simonsablowski.github.io/org-assessment` redirects to the custom domain.

The app is static, so the contents of `public/` can be served by GitHub Pages as they are. All asset and data paths are relative, which keeps the app working from the `/org-assessment/` sub-path. The workflow in `.github/workflows/pages.yml` runs the tests and publishes `public/` on every push to `main`. In the repository settings, Pages must use "GitHub Actions" as its source. Pages needs to publish the `public/` folder, for example with a GitHub Actions workflow, because the branch settings only offer the repository root or `/docs`.
