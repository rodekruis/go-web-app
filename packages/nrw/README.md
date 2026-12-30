# National Risk Watch package

`@ifrc-go/nrw` contains the National Risk Watch (NRW) frontend. Two apps use the same code:

- The GO web app shows NRW under Country > Country Profile > National Risk Watch
- The package builds the NRW Portal as a separate site without GO navigation

See [NRW.md](../../NRW.md) for the first setup.

## Why NRW is a separate package

The GO app and the NRW Portal need the same map, events and legend. With one shared package, we write and fix this code once.

The package also keeps NRW and GO less dependent on each other.

Build and deployment:

- The portal builds and runs without any GO variables. The GO app builds and runs without any NRW variables
- The GO app shows the National Risk Watch tab only when `APP_NRW_API_ENDPOINT` is set
- Each app has its own release and deployment. An error in the GO app does not stop a portal deployment
- CI has a separate job for the portal, so you can see which app has a problem
- The portal builds faster and is smaller, because it does not include the GO pages. This also makes it possible to use a small Docker image of the portal for faster end-to-end tests

Code:

- The GO app has no code for the standalone portal
- The GO app and the package have a small, clear connection: the props of `NationalRiskWatch`. You can change the rest of the package without changing the GO app
- Each app chooses its own libraries. For example, NRW uses Mapbox 3 and GO uses Mapbox 1
- The portal does not include the GO login code or libraries that only GO needs. A security problem in those does not affect the portal

Daily work:

- You can develop NRW in the portal alone. You do not need to run the GO backend
- New developers and AI tools only need to read one folder to understand NRW
- Almost all NRW code is in one folder, and few GO files have NRW changes. This makes it easier to get updates from the main GO repository (upstream) and to send changes back, with a lower risk of merge conflicts

### Trade-offs

- The package has its own copy of some GO code: alerts, API requests, base CSS and lint settings. When one copy changes, check if the other copy needs the same change
- The end-to-end tests only cover the portal. Check the GO tab yourself
- Both apps use the same `@ifrc-go/ui` and React versions. A breaking change there affects both

### Decisions

| Decision | Reason |
|---|---|
| The portal has its own build | It does not include the rest of the GO app |
| The package is in the same repository as GO | One pull request can change the package and the GO page. CI checks both apps together |
| The GO app uses the source code of the package | There is no package to build or publish first. Changes appear in both apps immediately |
| The app passes settings to the package as props | Each app has its own environment variables. The package works the same in both |
| The package does not use react-router | The portal is a single page and has no router. Each app passes a `navigation` prop to read and change the URL |
| The package has its own API request code | It only calls the NRW API and does not depend on the request code of the GO app |
| The package has one import alias, `#nrw` | The GO aliases, such as `#components`, already point to `app/src` when GO compiles the package |

## Structure

```
packages/nrw/
├── env.ts               environment variables of the standalone app
├── schemas/             OpenAPI schema of the NRW API
└── src/
    ├── index.ts         what the GO app can import
    ├── NationalRiskWatch/   main component and dashboard
    ├── components/      events, map, legend, PDF export
    ├── contexts/
    ├── hooks/
    ├── utils/           helpers and API requests
    └── standalone/      entry point of the NRW Portal
```

## Commands

Run these commands from the repository root.

| Command | Use |
|---|---|
| `pnpm -F @ifrc-go/nrw start` | Run the standalone app at `http://localhost:3001` |
| `pnpm start` | Run the GO app at `http://localhost:3000` |
| `pnpm -F @ifrc-go/nrw test` | Run unit tests |
| `pnpm -F @ifrc-go/nrw typecheck` | Check types |
| `pnpm -F @ifrc-go/nrw lint` | Run ESLint and Stylelint |
| `pnpm lint:unused` | Find unused files, exports and dependencies |
| `pnpm -F @ifrc-go/nrw build` | Build the standalone app |
| `pnpm -F @ifrc-go/nrw generate:type` | Generate types from the OpenAPI schema |

You can run both apps at the same time. The GO app uses the source code of the package directly. You see your changes in both apps without building the package.

## Working on the code

- Put NRW code in `packages/nrw` and GO app code in `app/`
- Do not import from `app/` into the package. You can use `@ifrc-go/ui` and `@ifrc-go/icons`
- Read `import.meta.env` only in `src/standalone/`. All other code gets these values as props (component inputs)
- Add NRW dependencies to `packages/nrw/package.json`
- Export only what the GO app needs from `src/index.ts`
- Check each change in the standalone app, the GO app and the PDF export

### Imports

Use `#nrw/...` for files two or more folders up, such as `#nrw/hooks/useNrwLegend`. This alias (short import path) points to the `packages/nrw/src` folder. Use a relative path for closer files.

Do not use the GO aliases (`#components`, `#hooks`, `#utils`) here.

### The component

`NationalRiskWatch` is the main component. The app that shows it passes everything it needs as props.

| Prop | Use |
|---|---|
| `apiEndpoint` | Base URL of the NRW API |
| `mapboxAccessToken` | Mapbox token |
| `navigation` | Reads and changes the URL search. The GO app uses react-router. The standalone app uses the browser history |
| `countries` | ISO3 (three-letter) country codes. If you leave it out, the component uses the `countries` URL parameter |
| `variant` | Use `section` (default) to show it inside a page. Use `page` for the standalone layout, with navigation bar and PDF export |

### Environment variables

Standalone variables are in `packages/nrw/env.ts`. To add one for shared code:

1. Add it to `packages/nrw/env.ts`, `packages/nrw/sample.env` and `src/standalone/config.ts`
2. Add a prop to `NationalRiskWatch` and pass it in `src/standalone/App`
3. Add the variable to `app/env.ts` as optional, and to `app/src/config.ts`. Pass the prop in the GO page
4. Set it in the `deploy_*_nrw.yml` and `ci.yml` workflows

### Text

Each component keeps its text in a nearby `i18n.json` file. The standalone app always shows English text. The GO app shows translations. After you change text, run `pnpm lint:translation` in the `app/` folder.

## CI and deployment

| Workflow | What it does for NRW |
|---|---|
| `ci.yml` | Runs on pull requests and on `nrw-develop`. The `nrw` job checks types, runs lint and tests, and builds the standalone app. Other jobs check and build the GO app |
| `deploy_test_nrw.yml` | Deploys pull requests and `nrw-develop` to the test site |
| `deploy_staging_nrw.yml` | Deploys to staging when a release is published |
| `deploy_prod_nrw.yml` | Deploys to production when someone starts it by hand |

The deploy workflows use `.github/actions/build-nrw` to build the app. Then they upload the `packages/nrw/build` folder.

The end-to-end tests are in the [NRW repository](https://github.com/rodekruis/NRW/tree/main/e2e). They build the standalone app from `nrw-develop` and test it in a browser. To test another branch, add `go-web-app-ref: <branch>` to the NRW pull request description. If you change the build command, output folder or variables, also change `.github/workflows/test_e2e_portal.yml` in the NRW repository.
