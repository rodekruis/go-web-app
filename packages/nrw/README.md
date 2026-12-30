# National Risk Watch

A system that forecasts Early Warning alerts, disseminates notifications, and visualizes exposure information to support decision making, following the country advisory. It has:

- A front-end, which is being developed in (a fork of) this repo. It can be rendered as standalone, or embedded within the IFRC GO navigation structure.
- And `data pipelines` (producing forecasts) and `back-end services` (ingesting and processing forecast data via API and publishing this - alongside seed data - via APIs) which are developed in a [separate repo](https://github.com/rodekruis/NRW/blob/main).

## Getting started

### GitHub SSH

To be able to check out and update the submodules in this repository, you'll need to connect to GitHub via SSH. This is configured/determined by the contents of `.gitmodules` where the URLs for the different submodules are set to be `url = git@github.com:IFRCGo/go-api.git`. GitHub URLs that start with `git@` clone and pull over SSH.

GitHub provides [documentation](https://docs.github.com/en/authentication/connecting-to-github-with-ssh) on how to do this.

The broad steps are:

1. generate an SSH public/private key pair with a passphrase (commandline)
2. configure your local ssh-agent to manage these keys (commandline)
3. add the public key to GitHub (browser)
4. test the SSH connection (commandline)

### Start

1. Launch the [NRW backend services](https://github.com/rodekruis/NRW/blob/main/services) and populate the DB. See [README](https://github.com/rodekruis/NRW/blob/main/README.md)
2. Generate TypeScript types for talking to the various backends:
3. Check out all submodules: `git submodule update --init --recursive`
4. In `app/` run `pnpm initialize:type`
5. In the root of the repository, run `pnpm generate:type`, this should exit successfully.
6. For the _standalone_ version, copy [`sample.env`](./sample.env), rename it to `.env` and set any needed values there. For the _embedded_ version, create `app/.env` with the variables in [`app/env.ts`](../../app/env.ts). The tab only appears when `APP_NRW_API_ENDPOINT` is set.
7. For the _embedded_ version, set up and run the `go-api` submodule service first. See [go-api README](../../go-api/README.md).
8. The FontAwesome API token must be available when installing dependencies: `FONTAWESOME_API_KEY=XXXX pnpm install`.
9. Launch the _standalone_ version with `pnpm -F @ifrc-go/nrw start` and visit `http://localhost:3001`.
10. Launch the _embedded_ version with `pnpm start`, visit `http://localhost:3000` and go to Country > Country Profile > National Risk Watch.

## CI/CD setup

The CI workflow needs the environment variable `FONTAWESOME_API_KEY`.

| Workflow | What it does for NRW |
|---|---|
| `ci.yml` | Runs on pull requests and on `nrw-develop`. The `nrw` job checks types, runs lint and tests, and builds the standalone app. Other jobs check and build the GO app |
| `deploy_test_nrw.yml` | Deploys pull requests and `nrw-develop` to the test site |
| `deploy_staging_nrw.yml` | Deploys to staging when a release is published |
| `deploy_prod_nrw.yml` | Deploys to production when someone starts it by hand |

The deploy workflows use `.github/actions/build-nrw` to build the app. Then they upload the `packages/nrw/build` folder.

The end-to-end tests are in the [NRW repository](https://github.com/rodekruis/NRW/tree/main/e2e). They build the standalone app from `nrw-develop` and test it in a browser. To test another branch, add `go-web-app-ref: <branch>` to the NRW pull request description. If you change the build command, output folder or variables, also change `.github/workflows/test_e2e_portal.yml` in the NRW repository.

## Flood depth legend

The flood depth legend colours and endpoint labels are defined in `packages/nrw/src/utils/colors.ts`. They duplicate the backend's `FLOOD_DEPTH_CONFIG` in `services/api-service/src/utils/raster-colorization.helper.ts` in the NRW repo. Keep them aligned when changing raster styling; the legend currently shows `<0.1 m` and `>1.5 m`. The API does not provide these values.

## Updating NRW API types

Do this when the NRW backend API changes.

1. Copy the new OpenAPI schema from `services/api-service/nrw.openapi-schema.json` in the NRW backend repo to `packages/nrw/schemas/nrw.openapi-schema.json`
2. From the root of the repository, run `pnpm -F @ifrc-go/nrw generate:type`
3. Commit the updated schema. The generated types are gitignored; CI generates them from the schema with `pnpm generate:type`

## Commands

Run these commands from the root of the repository.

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

## Why NRW is a separate package

The GO app and the NRW Portal (the _standalone_ version) need the same map, events and legend. With one shared package, we write and fix this code once.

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
