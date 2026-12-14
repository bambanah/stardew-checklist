---
name: screenshots
description: Capture before/after screenshots of a view in this app, for a PR's Evidence section or to check a UI change.
---

# Screenshots

Run two dev servers, one on the base branch and one on the PR branch, and screenshot the same URL on each.

1. Take the **before** shot from the base branch, checked out in this checkout with `git switch --detach origin/main` (the working tree must be clean).
2. Start each server on a free port with `npx vite --port <port> --strictPort`, in the background. Wait until `curl localhost:<port>` responds.
3. Screenshot with `node .claude/skills/screenshots/shot.mjs <url> <out.png> [state.json]`, writing to the scratchpad, never the repo. Run it from the repo root so `playwright` resolves.
4. Stop the server with `pkill -f "vite --port <port>"` and switch back to the PR branch.
5. Read both PNGs to check they show the intended view, not an error overlay or a half-rendered page.

A fresh browser context has empty `localStorage`, so nothing is checked off and settings are at their defaults. To shoot a view that depends on saved progress or settings, write a JSON file mapping each `localStorage` key to its value and pass it as the third argument; the script stores each value with `JSON.stringify` before the page loads. The keys are the names passed to `persistentStore` in `src/store`, such as `settings`, `storedItems` and `storedItemsRemixed`. A stored value replaces that store's whole default, so give its full shape: `{"settings": {"bundleMode": "remixed", "collapsedRooms": []}}`, not `{"settings": {}}`, which blanks the page.

If Playwright reports a missing browser, run `npx playwright install chromium`.
