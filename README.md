# Portfolio: Ground Station

```sh
npm install
npm run dev      # write and preview, drafts included
npm test         # check the publishing system
npm run build    # make the published site in dist, without drafts
```

The development address is http://localhost:5104/portfolio/. The `/portfolio/` part is `base` in `vite.config.js`. Use `/` for a custom domain.

## Add a blog entry

Make a folder in `content/blog`. Its name becomes the address, so use lowercase letters, numbers and hyphens. Put the text in `index.md` and pictures in `images`.

```md
---
title: Finding the top of a flight
description: A rocket has to know when it stops climbing.
date: 2026-01-31T18:30:00+05:30
draft: true
---
The entry starts here.
```

- **Required:** `title`, `description` and `date`, with the UTC offset. A draft can leave out the date.
- **Optional:** `topic`, `thumbnail` with `thumbnailAlt`, and `placeholder: true` to label a stand-in entry.
- **Martian dates** are worked out for you. Sol 1 is the day in `firstEntry`, in `content/site.json`. If you change the first entry’s date, change `firstEntry` to match; otherwise leave it alone, so old entries keep their numbers.
- **To publish:** delete the `draft` line. Drafts never reach the built site, but anyone can read them in a public repository.
- **Images:** `![description](images/photo.jpg "Caption")` on its own line. Add `#right` or `#left` after the file name to wrap text around it.
- **Interactive figures:** `[figure:name]` on its own line. They are written in `src/figures.js`.
- **Links to other pages:** start from the top of the site, like `/projects/tracktion/`.

## Add a project

Make a folder in `content/projects` with these files:

- **`project.json`** needs `title`, `description`, `date` (like `2026-01-31`), `tools`, `image` and `imageAlt`. It can also have `gallery` (a list of `src`, `alt` and `caption`, with `"placeholder": true` until you have the real picture), `builtWith`, `fact` (`label` and `text`), `stamp` and `draft`. `datePlaceholder: true` shows the date as "To be confirmed".
- **`index.html`** is the project's own page, without the `<html>`, `<head>` or navigation, which are added for you. It can have its own `style.css` and `page.js` beside it, as the current projects do. `{{title}}`, `{{description}}`, `{{date}}`, `{{tools}}`, `{{image}}` and `{{gallery}}` are filled in from `project.json`.

If something is missing, the build stops and names the file. Alternative text can be `""` for a purely decorative image in `project.json` or a thumbnail.

## Animations

If the visitor's system asks for reduced motion (on Windows: Settings, Accessibility, Visual effects, Animation effects off), pages open in their finished state. Those visitors get an "Animations" button at the bottom left to turn the animations on.

## Where everything else is

- Contact details: `content/site.json`. Leave out `github` or `linkedin` to remove that link.
- Home page text: `src/pages/home.html`. Each instrument has its own file in `src/home`. Latest project and Latest blog are chosen by date.
- Transmitter text, on Home and Reach Out: `src/pages/transmitter.html`.
- Research interests and flight notes: `src/data`.
- Slide viewer: drop images in `src/slides`, about 1400 pixels wide. Keep full-size originals in `images`, which Git ignores. The file name is the title, so `03-sonus-on-the-pad.jpg` shows as "sonus-on-the-pad". Start names with `01-`, `02-` to set the order.
- Tool index: `content/tools.json` sorts the tools into drawers. The links to projects come from each `project.json`.
- Flight recorder: the curve is simulated and scaled to `PEAK`, in `src/home/flight.js`.
- Publishing system: `build`.

## Credits

- Goldstone antenna: NASA/JPL-Caltech, PIA17790. It is cropped or toned. NASA imagery is generally free to use, but its logos and any implied endorsement are not.
- Fonts are open source under the SIL Open Font License, installed through Fontsource.

## Publishing

Every push to `main` runs the tests, builds the site and publishes it at https://welpiskelp.github.io/portfolio/ (`.github/workflows/publish.yml`). If a test or the build fails, the live site stays as it was.
