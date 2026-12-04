# Locubby

Landing page for Locubby, a personal inventory, location and reminder app.

## Run it

Open `index.html` in a browser, or in VS Code install the "Live Server" extension,
right-click `index.html` and choose "Open with Live Server".

You need an internet connection: Three.js and the fonts load from public CDNs.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page content |
| `styles.css` | Colours, layout, light and dark themes |
| `main.js` | Scroll animation, 3D scene, sample search, reminder date calculator |

## Put it on GitHub

Create an empty repository on github.com (no README), then run in the VS Code terminal:

```bash
git init
git add .
git commit -m "Add Locubby landing page"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/locubby.git
git push -u origin main
```

## Status

Front page only. Accounts, saving items, photo uploads and notifications are not built yet.
The search uses example items and the reminder calculator sends nothing.
