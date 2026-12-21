# ORG: Organisational assessment

A web application that helps assess the strengths and weaknesses of an organisation by visualising its characteristics, structures, challenges and capabilities.

## Methods

1. **Wait time analysis**, based on value stream mapping.
2. **Dependency analysis**, including coordination cost estimates.
3. **Stakeholder map**, with tiers 1, 2 and 3 derived from influence, dependency and alignment risk.

## Running it

The project has no dependencies, only Node.js 20 or newer is required.

```
npm start
npm test
```

Then open http://localhost:5173.

## Data

Step 1 (current): all numbers come from the files in `public/data/`: `organisation.json`, `wait-time.json`, `team-dependencies.json` and `stakeholder-map.json`.

Step 2 (planned): the same data shape is read from a Google Sheet. `public/js/data-source.js` is the only place that knows where data comes from, so the views and analysis do not change.

Step 3 (planned): a backend application for managing data.

## Structure

- `public/js/analysis/` pure calculation code, covered by tests in `test/`.
- `public/js/views/` SVG rendering for each artifact.
- `public/js/data-source.js` data loading.

## Commits

Commit messages are written in English and start with the project code `ORG:`.

## GitHub Pages

The app is static, so the contents of `public/` can be served by GitHub Pages as they are. All asset and data paths are relative, which keeps the app working from the `/org-assessment/` sub-path. The workflow in `.github/workflows/pages.yml` runs the tests and publishes `public/` on every push to `main`. In the repository settings, Pages must use "GitHub Actions" as its source. Pages needs to publish the `public/` folder, for example with a GitHub Actions workflow, because the branch settings only offer the repository root or `/docs`.
