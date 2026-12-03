import { ValidateEnv as validateEnv } from '@julr/vite-plugin-validate-env';
import reactSwc from '@vitejs/plugin-react-swc';
import { existsSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import svgr from 'vite-plugin-svgr';
import webfontDownload from 'vite-plugin-webfont-dl';
import tsconfigPaths from 'vite-tsconfig-paths';

import uiPkg from '../ui/package.json';

import envConfig from './env';

/*
 * NOTE: the dev server compiles @ifrc-go/ui from its source, so a library edit
 * hot-reloads like an app edit without rebuilding the library. Each entry in
 * the library's `exports` maps to the source file its dist file is built
 * from; the library's own `#components/*`-style aliases resolve through its
 * tsconfig, which vite-tsconfig-paths picks up for files under packages/ui.
 * Same as in app/vite.config.ts.
 * Builds, tests and typecheck keep using dist; set GO_UI_FROM_DIST=true to
 * serve dist instead.
 */
const uiRoot = fileURLToPath(new URL('../ui', import.meta.url));
function getUiSourceAliases() {
    return Object.entries(uiPkg.exports).map(([subpath, target]) => {
        const sourceBase = join(uiRoot, target.import.replace(/^\.\/dist\//, 'src/').replace(/\.js$/, ''));
        const sourcePath = ['', '.tsx', '.ts']
            .map((extension) => `${sourceBase}${extension}`)
            .find((candidate) => extname(candidate) !== '' && existsSync(candidate));
        const specifier = `@ifrc-go/ui${subpath.slice(1)}`.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
        return { find: new RegExp(`^${specifier}$`), replacement: sourcePath ?? sourceBase };
    });
}

// NOTE: This builds the standalone app. The GO app compiles the package from
// its source (see `exports` in package.json), so no library build is needed.
export default defineConfig(({ command, mode }) => {
    const isProd = mode === 'production';
    const isTest = mode === 'test';
    const serveUiSource = command === 'serve'
        && !isTest
        && process.env.GO_UI_FROM_DIST !== 'true';
    const env = loadEnv(mode, process.cwd(), '');

    const environmentFaviconPath = `/nrw-favicons/${env.APP_ENVIRONMENT}.svg`;
    const faviconPath = existsSync(new URL(`./public${environmentFaviconPath}`, import.meta.url))
        ? environmentFaviconPath
        : '/nrw-favicons/production.svg';

    return {
        plugins: [
            svgr(),
            reactSwc(),
            tsconfigPaths(),
            webfontDownload(),
            // The tests do not read the environment.
            isTest ? undefined : validateEnv(envConfig),
            {
                name: 'nrw-environment-favicon',
                transformIndexHtml: (html) => html.replace('/nrw-favicon.svg', faviconPath),
            },
        ],
        css: {
            devSourcemap: isProd,
            modules: {
                scopeBehaviour: 'local',
                localsConvention: 'camelCaseOnly',
            },
        },
        resolve: {
            alias: serveUiSource ? getUiSourceAliases() : [],
        },
        envPrefix: 'APP_',
        server: {
            // The GO app uses 3000, so both can run side by side.
            port: 5000,
            strictPort: true,
        },
        build: {
            outDir: 'build',
            sourcemap: isProd,
            emptyOutDir: true,
        },
        test: {
            environment: 'happy-dom',
            setupFiles: ['./vitest.setup.ts'],
        },
    };
});
