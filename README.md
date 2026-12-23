# W196 paint shop

Try paint finishes and colour schemes on a 3D model of the 1954 W196 streamliner race car. It runs in the browser and can be installed as an app on a PC.

![The paint shop](screenshot.jpg)

## Install it

**From the website.** Open https://hitsujioyaji-cpu.github.io/w196-paint-shop/

- **Chrome or Edge:** choose **Install app on this PC** at the bottom of the panel, or the install icon in the address bar. The app gets its own window and Start menu entry. To keep it on the taskbar, right-click its icon while it is open and choose **Pin to taskbar**.
- **Firefox on Windows (version 143 or later):** choose the **Add to taskbar** button in the address bar. See [Mozilla's help page](https://support.mozilla.org/kb/web-apps-firefox-windows).

After the first full load it also works without internet.

**From a download (Windows, any browser).** Choose **Code > Download ZIP**, extract it to a folder you will keep, and double-click `start.bat`. Nothing else is needed. It starts a small web server that only your PC can reach and opens the app; close its window to stop.

For desktop and Start menu icons, double-click `add-shortcuts.bat` once. You can then right-click the shortcut and choose **Pin to taskbar**. If you move the folder, run it again.

Windows may warn about files from the internet. The scripts are short and readable.

**On Mac or Linux.** With Python installed, run `python3 -m http.server 8196 --bind 127.0.0.1 --directory docs` and open http://localhost:8196.

You need a browser with WebGL 2. The car is a 19 MB download with about 790,000 triangles.

## What it does

- Nine body finishes: gloss, metallic, pearl, candy, satin, matte, chrome, bare metal and carbon
- A second colour on the hood, nose, lower body, tail or as stripes, and a race number
- Separate colours for wheels, tyres, brightwork, dashboard, steering wheel, seat and trim
- 14 ready-made schemes, four lighting setups and six camera views
- Undo, kept schemes, saved pictures and links that carry a scheme

Kept schemes stay in your browser. Nothing is uploaded.

## How it is built

Plain JavaScript modules and [three.js](https://threejs.org), with no build step. In `docs/`: `data.js` holds the finishes, colours and schemes, `materials.js` the paint shader, `stage.js` the lighting and `app.js` the page.

## Licence and credits

The code and the car model are under the [MIT licence](LICENSE). It does not cover the Mercedes-Benz name or emblem.

three.js is included under the MIT licence (`docs/vendor/THREE_LICENSE.txt`).

This is an unofficial hobby project. It is not connected with or endorsed by Mercedes-Benz, whose names and emblem belong to their owner. The car was modelled from reference photos, so its shape is close but not exact, and the colours are not matched to historic paint codes.
