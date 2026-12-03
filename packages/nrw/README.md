# @ifrc-go/nrw

National Risk Watch as a workspace package. It does two things:

- exports a `NationalRiskWatch` component that the GO app mounts in the country profile
- builds the standalone NRW app, which renders the same component full page

This branch is a proof of concept: the dashboard is made of placeholder components. The full move of the NRW code into this package lives on `poc/nrw-package-full-migration`.

## Run

```sh
cp packages/nrw/sample.env packages/nrw/.env
pnpm start:nrw   # standalone app on http://localhost:5000
pnpm build:nrw   # standalone build in packages/nrw/build
```

In the GO app, the country profile's National Risk Watch tab mounts the component (`app/src/views/CountryProfileNrwPackage`).

## How it fits together

- **Only `@ifrc-go/ui` from the workspace.** The package never imports from `app/`. React, react-dom and `@ifrc-go/ui` are peer dependencies, so the GO app and the package share one instance (and one `LanguageContext`).
- **Consumed from source.** `exports` points at `src/index.ts` and the GO app's Vite compiles it, so there is no library build and edits hot-reload in both apps. Imports inside the package are relative, because the GO app's typecheck sees these files and its `#components/*` style aliases would otherwise apply to them.
- **No router.** The risk watch keeps its view in search parameters only. The host passes a `navigation` object (`search`, `type`, `navigate`): the GO app builds it from react-router, the standalone app from the History API (`src/utils/browserNavigation.ts`). Same idea as GO UI v3's `LinkProvider`: the router plugs in from outside.
- **Configuration as props.** `apiEndpoint` and `mapboxAccessToken` come from the host; only the standalone entry reads `import.meta.env`.
- **Countries.** The host may fix them (`countries` prop, as the country profile does); otherwise the `countries` search parameter decides.
- **Strings.** Components use `useTranslation` with an `i18n.json` per directory. In GO they come through the app's language context; the standalone app serves the bundled English strings.
- **Same tooling as the app.** TypeScript, ESLint (airbnb, React Compiler rules), Stylelint, PostCSS, Vitest and env validation are copied from `app/`. The app's `i18n-usage` ESLint rule is left out, since it lives in `app/scripts`.

## Alignment with GO UI v3

Upstream is building `@ifrc-go/ui/next` (`packages/ui/src/next`, rules in its README). This package follows the parts that do not depend on it yet: composition from library primitives with little CSS, tokens only (`var(--go-ui-*)`), the router plugged in from outside, one `variant` prop for the look, and React 19's `<title>` in the standalone app. Once this fork has the next library, the views switch their imports to `@ifrc-go/ui/next`.
