# Repository Guidelines

## Project Overview
This repository will host a single-page Klondike Solitaire game. The UI should use primitive shapes (rectangles, circles, simple icons) rather than image assets. Keep visuals lightweight and rely on CSS/SVG for rendering.

## Project Structure & Module Organization
Planned layout (adjust as the codebase grows):
- `src/` — application source code (game logic, UI, state, utilities).
- `src/components/` — UI components (tableau, stock, waste, foundations).
- `src/styles/` — CSS or styling modules.
- `public/` — static HTML shell and any non-code assets.
- `tests/` — unit/integration tests for game rules and UI behavior.

## Build, Test, and Development Commands
No tooling is configured yet. When you add a build system, document commands here, for example:
- `npm install` — install dependencies.
- `npm run dev` — start local dev server.
- `npm test` — run tests.
- `npm run build` — produce production bundle.

## Coding Style & Naming Conventions
Default to consistent, readable code:
- Indentation: 2 spaces for JS/TS, 2 spaces for CSS.
- Naming: `PascalCase` for components, `camelCase` for functions/variables, `kebab-case` for file names where appropriate.
- Prefer small, focused modules. Keep game rules separate from rendering.
- Use a formatter (e.g., Prettier) once tooling is set up.

## Testing Guidelines
Testing is not configured yet. Target coverage for core rules:
- Tableau moves (alternating colors, descending order).
- Foundation moves (ascending order, matching suit).
- Stock/waste behavior and undo/redo if implemented.
Name tests after behavior, e.g., `movesCardToFoundation()` or `preventsInvalidTableauMove()`.

## Commit & Pull Request Guidelines
No conventions are established. Suggested baseline:
- Commits: short, present tense (e.g., "Add tableau drag logic").
- PRs: include a summary, screenshots or GIFs for UI changes, and link related issues.

## Agent-Specific Instructions
When implementing UI, avoid bitmap assets. Use CSS borders, gradients, and SVG paths to render cards, suits, and placeholders. Keep interactions accessible: keyboard shortcuts and clear focus states are a plus.
