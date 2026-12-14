# Nasaq UI

A React component system: accessible building blocks, a theme-first token set,
and a live playground that exports matching JSX, semantic CSS and Tailwind —
without stylesheet drift.

| Package | Description |
| --- | --- |
| [`packages/react`](packages/react) | **`nasaq-react`** — the published component library (Button, Accordion, Tabs + theme) |
| [`apps/docs`](apps/docs) | **`@nasaq-ui/docs`** — the documentation site and playground (private) |

This repository is an [npm workspaces](https://docs.npmjs.com/cli/v10/using-npm/workspaces)
monorepo.

## Install the library

```bash
npm install nasaq-react
```

Requires **React 18 or 19**. Import the stylesheet once, then the components:

```jsx
import 'nasaq-react/styles.css';
import { Button, Accordion, Tabs } from 'nasaq-react';

export default function App() {
  return <Button>Save changes</Button>;
}
```

## Developing this repo

Use Node.js 24.x.

```bash
npm install      # hoists all workspaces
npm run dev      # the docs site + playground at http://localhost:5173
```

## Deploying the docs site

Vercel should use the repository root as its Root Directory and `npm run build`
as its Build Command. The root build preserves both workspace builds; Vercel
deploys the docs application from `apps/docs/dist` (configured in `vercel.json`).
Set the Vercel Project's Node.js Version to 24.x to match the root package
engine.

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the docs dev server |
| `npm run build` | Build `nasaq-react`, then the docs site |
| `npm run build:lib` | Build only `packages/react` into `dist/` |
| `npm run build:docs` | Build only the docs app |
| `npm test` | Run the package and docs test suites |
| `npm run lint` | ESLint over the docs app |
| `npm run check` | Package gate: build + tests + `npm pack --dry-run` |
| `npm run coverage` | Docs tests with V8 coverage |

See [CONTRIBUTING.md](CONTRIBUTING.md) for structure and conventions, and
[CHANGELOG.md](CHANGELOG.md) for releases.

## Structure

```
.
├── packages/react        # nasaq-react library
│   ├── src/index.js      # public entry
│   ├── src/styles        # published stylesheet (tokens + component styles)
│   ├── src/components    # Accordion, Button, Tabs
│   ├── src/theme         # THEME_TOKENS, themeDefaults, resolveTheme
│   ├── types/index.d.ts  # hand-written declarations
│   └── tests
└── apps/docs             # documentation + playground (private)
    └── src
        ├── app           # routes, shell, header
        ├── layouts       # docs shell (header + sidebar)
        ├── pages         # landing, docs, component docs, theming
        ├── playground    # live component studio
        ├── registry      # single index of components + generators
        ├── generators    # CSS / Tailwind exporters
        └── tests
```

## License

MIT