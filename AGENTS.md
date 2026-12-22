# Project Guidelines

## Code Style

- **Do not leave comments in the code.** Keep CSS, JavaScript, and HTML files completely free of comments.
- **No delays or animations.** Never use CSS transitions, CSS animations, or artificial delays.

## Architecture & Rules

- Target **Firefox Manifest V3** (`background.scripts` and `browser_specific_settings.gecko` in `manifest.json`).
- **CSS-first**: hide elements with `display: none !important` injected at `document_start`. Never remove DOM nodes with `.remove()`, as ClickUp's Angular/React runtime can break.
- Toggle features via classes on `<html>` (`document.documentElement`) synced with `chrome.storage.sync`.
- Prefer resilient selectors (`data-test`, `cu-*` custom elements, `aria-label`, `:has()`, `:is()`) over hashed CSS module classes or brittle `body > div[N]` portal indices.
