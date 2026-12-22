### About
> This is a work-in-progress repository, things may seem buggy or unfinished

Browser extension intended to clean some useless buttons and functionalities, heavy animations and other bloated stuff.

### Test locally (Firefox)

1. Open `about:debugging#/runtime/this-firefox`
2. Click **Load temporary extension...**
3. Select the file `manifest.json`
4. Open ClickUp and use DevTools (F12) to collect the selectors (`data-test`, `cu-*`, `aria-label`, `href`) and add in folder `styles/`.
