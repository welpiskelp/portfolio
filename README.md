# Retro-futuristic Science Lab

```sh
npm install
npm run dev
```

## Where to edit

- Text: `index.html`. Boot log, archive cards and instrument contents: `src/main.js`.
- Blog posts: Markdown files in `src/posts`. Add a file and it appears on `blog.html`. The number in the file name sets the order. Give it a `date:` line to replace the Draft label.
- Images inside posts: put the file in `src/posts/images`, then write `![description](images/photo.jpg "Caption")` on its own line. Add `#right` or `#left` after the file name to wrap text around it. `03-apogee.md` has both kinds.
- Figures inside posts: `src/figures.js`, placed with `[figure:name]`.
- Slide viewer: drop images in `src/slides`. The file name is the title, so `rocket-2022.jpg` shows as "rocket-2022". Start names with `01-`, `02-` to set the order.
- Tool index: `TOOLS` in `src/main.js`. The list after each tool names the projects that used it.
- Flight recorder: the notes for each phase are in `PHASES`, in `src/main.js`. The curve is simulated and scaled to `PEAK`.
- Schematics: `src/drawings.js`.

## Credits

- Goldstone antenna: NASA/JPL-Caltech, PIA17790. It is cropped or toned. NASA imagery is generally free to use, but its logos and any implied endorsement are not.
- Fonts are open source under the SIL Open Font License, installed through Fontsource.
