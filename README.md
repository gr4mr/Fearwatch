# Fearwatch 1.1 • Daggerheart for Owlbear Rodeo

Local test build. Live-room acceptance is pending. Open **Open-Preview.html** directly in a browser to try the offline simulation. It starts at seven and uses one in-memory pool. The preview does not contact Owlbear. For a single sound, enable audio on just one simulated bar.

## Browser-only deployment

1. Extract Fearwatch-v1.1.zip. Create a GitHub repository for Fearwatch. Use Add file → Upload files and drag the extracted contents, including the docs and public folders, into the repository root. Commit to main. Check that docs/manifest.json exists, with no enclosing Fearwatch directory.
2. Select Settings → Pages → Deploy from a branch → main → /docs, then Save.
3. After deployment open https://<username>.github.io/<repo>/manifest.json and confirm it returns JSON. Check the same base URL with preview.html. The base page itself expects the Owlbear SDK.
4. In Owlbear use Add Extension with the manifest URL and enable Fearwatch in a disposable test room. Validate below before campaign use.

If branch publishing is unavailable, choose Settings → Pages → GitHub Actions. Use Add file → Create new file, name it .github/workflows/pages.yml, paste the following and commit to main. Check Actions for deployment status. If Pages is disabled by account policy, a workflow cannot override it.

~~~yaml
name: Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: github-pages
    steps:
      - uses: actions/checkout@v4
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: docs
      - uses: actions/deploy-pages@v4
~~~

## Playing

The background opens a screen-anchored popover and tracks the toolbar badge separately. Drag the dotted handle and release to move. With the handle focused, use arrows for 24 px steps or Home to reset. Use Hide or Show in the Fearwatch menu. Each browser remembers visibility per room and player when local storage is available. While hidden, the toolbar count stays current and the overlay is silent. Reset position keeps a hidden bar hidden. Resize checks run every 1.5 seconds. Storage restrictions may prevent restoring a position. Visibility and normalized placement are saved per room and local player on this browser.

GM + and − change the pool by one. Use one editing GM at a time. Each HUD queues its own writes, but simultaneous GMs in a mock both read zero and wrote one. There is no atomic compare-and-swap. Allow changes to finish before moving or closing the HUD because relocation replaces its iframe. GM controls and role checks are UI safeguards. Public room metadata is not a security boundary. Only value, revision and changedAt are shared under com.fearwatch.v1. No scene writes or external services.

The action menu controls browser-local sound and volume (initially 25%). Click Enable sound in the HUD to unlock and test its own audio. Reopening, dragging or resizing may require unlocking again. Check the tab mute setting. Turn off Sound for silent play or set trial=false in audio.js and rebuild to disable synthesis. Visual feedback remains. Consecutive sounds within 150 ms are coalesced. First reads, polling recovery, old timestamps (over 10 seconds), revision gaps and offline catch-up are silent. Clock differences can suppress feedback. Host reconnects without a browser offline event may look like a recent single edit.

## Development and checks

Use Node 24, npm ci, npm test, npm run build, then node check.mjs. Commit rebuilt docs and Open-Preview.html with the source. npm run dev serves /preview.html locally. The manifest is in public. The production SDK is @owlbear-rodeo/sdk 3.1.0. No backend or secrets are needed.

Six Node tests cover mocked placement, bounds, rapid clicks, permissions, failure, synchronization, room separation and the concurrent GM limitation. Headless Edge checked the offline simulation at 350 × 96 and 304 × 84, 12 slots each, two GM buttons and zero player editing buttons, both counts 7 → 8 → 7 and spend text. Static checks cover relative entry and asset paths.

## Outstanding live acceptance

- Use a new disposable room, one GM and two separate player sessions. Confirm initial zero, GM-only writes, 6 → 7 → 6, rapid edits, limits and badge while hidden.
- Verify map clicks, zoom, pan, other extensions, scene changes, deliberate close, reopen and reset. Move each bar separately with pointer, touch and keyboard. Resize narrow, reload, leave and rejoin, then check a second room. Confirm LOCAL message delivery and placement isolation. If popovers block play, evaluate a native detached action HUD before release. This build has no verified detached fallback.
- Verify red eye pulse, pip transitions, reduced motion and audible metallic impact on each client. Test autoplay blocking, muted tabs, local volume, relocation, duplicate events, unrelated metadata, interrupted network and reconnect. Verify the deployed project subpath in GitHub Pages.

None of these live checks or actual audio listening tests have been performed.
