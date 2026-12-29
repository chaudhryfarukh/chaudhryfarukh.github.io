# Portfolio of Chaudhry Muhammad Farukh

A single-page site with a live 3D particle system that forms a new shape for each project, six small demos you can try, a map of tools and where they were used, and a project brief that visitors can email.

Built with React, TypeScript, Three.js with custom GLSL shaders, Motion and Vite.

## Run it

Needs Node.js 22 or newer.

```bash
npm install
npm run dev
```

`npm run build` checks the types and writes the finished site to `dist/`. Any static host can serve that folder.

## Put it online with GitHub Pages

1. Create a public repository named `chaudhryfarukh.github.io` and push this folder to its `main` branch.
2. In the repository, open Settings, then Pages, and set Source to **GitHub Actions**.
3. Open the Actions tab and run "Deploy to GitHub Pages" once. After that, every push to `main` updates the site.

The address will be https://chaudhryfarukh.github.io

## Change things

| What | Where |
| --- | --- |
| Email, WhatsApp, LinkedIn, booking link, CV | `contact` in `src/config.ts`. Empty ones stay hidden. |
| Starting theme (titanium, aurora or light), or hiding the theme buttons | `defaultPalette` and `showPalettes` in `src/config.ts` |
| The metal cursor and its light trail | `showCursor` in `src/config.ts` turns it on or off. The drawings are in `src/cursors/`. |
| The colours themselves | `palettes` in `src/config.ts` for the particles, the top of `src/styles.css` for the page |
| Services and the tool map | `src/data.ts` |
| Projects | `src/sections/Work.tsx` |
| Process and experience | `src/sections/Story.tsx` |
| 3D shapes | `src/stage/shapes.ts` |

## Good to know

- The page text is written into the HTML at build time, so it shows before any script runs and search engines can read it.
- Visitors who ask their system for less motion get still shapes. Browsers without WebGL get the same page with a simple drawing in place of the 3D.
- The metal cursor shows only for visitors with a mouse. People who ask for less motion get the cursor without the light trail.
- Slow graphics chips get fewer particles, so scrolling stays smooth.
- The brief is never sent anywhere by the site. It opens as a new email in Gmail or the visitor's own email app, and they press Send there. An unsent draft stays in their browser.
