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
6. For the _standalone_ version, copy [`packages/nrw/sample.env`](./packages/nrw/sample.env) to `packages/nrw/.env` and set any needed values there. For the _embedded_ version, create `app/.env` with the variables listed in [`app/env.ts`](./app/env.ts).
7. For the _embedded_ version, also set up and run the `go-api` submodule service first. See [go-api README](./go-api/README.md).
8. The FontAwesome API token must be available when installing dependencies: `FONTAWESOME_API_KEY=XXXX pnpm install`.
9. Launch the _standalone_ version with `pnpm -F @ifrc-go/nrw start` and visit `http://localhost:3001`.
10. Launch the _embedded_ version with `pnpm start`, visit `http://localhost:3000` and go to Country > Country Profile > National Risk Watch.

## CI/CD setup

The CI workflow needs the environment variable `FONTAWESOME_API_KEY`.

## Flood depth legend

The flood depth legend colours and endpoint labels are defined in `packages/nrw/src/utils/colors.ts`. They duplicate the backend's `FLOOD_DEPTH_CONFIG` in `services/api-service/src/utils/raster-colorization.helper.ts` in the NRW repo. Keep them aligned when changing raster styling; the legend currently shows `<0.1 m` and `>1.5 m`. The API does not provide these values.

## Updating NRW API types

Do this when the NRW backend API changes.

1. Copy the new OpenAPI schema from `services/api-service/nrw.openapi-schema.json` in the NRW backend repo to `packages/nrw/schemas/nrw.openapi-schema.json`
2. From the root of the repository, run `pnpm -F @ifrc-go/nrw generate:type`
3. Commit the updated schema. The generated types are gitignored; CI generates them from the schema with `pnpm generate:type`
