# GitHub Copilot Instructions - National Risk Watch (NRW)

## Project Overview

NRW is a web application for visualizing and analyzing disaster risk data, built on top of the IFRC Go platform. This repo contains code for the whole Go platform, but this fork focuses on NRW development only.
Assume backend services are running locally in development environments. This allows for direct access to the service and data for debugging and changes.

## Repository Overview

Directories that relate to NRW:

- `packages/nrw`: the NRW package (`@ifrc-go/nrw`), with the components, helper files and standalone app
- `app/src/views/CountryProfileNationalRiskWatch`: the GO page that embeds the package

---

## General Conventions (all languages)

- Use full names, no abbreviations — let IDE auto-complete handle length
- Avoid `any` (TypeScript) everywhere
- Use type annotations everywhere
- Do not include "Enum" suffix for enum names (e.g., `HazardType`, not `HazardTypeEnum`)
- Follow existing code patterns — prioritize readability over cleverness
- Do not delete the following when making other changes. The user will delete them later.
  - console.log statements
  - Debug comments that are not resolved

## Repo notes

- New or edited frontend features must always be checked in all render contexts: standalone mode, embedded mode, and the PDF export

## Pull requests

- Use the PR template in `.github/pull_request_template.md`, keeping its headings and order
- Always include the Azure DevOps reference `AB#XXXXX` in the "Addresses" section of the PR description (e.g. `* Issue(s): AB#XXXXX`)
- Remove other template sections that are not relevant (e.g. "Depends On"), rather than filling them with "none" or placeholders
- Always keep the "NRW Portal preview-deployment" block: a GitHub action replaces it
- Do not list validation that CI already covers (tests, `lint:js`, `lint:css`, `lint:translation`, `typecheck`, `build`); only note checks CI cannot prove, such as manual browser checks
