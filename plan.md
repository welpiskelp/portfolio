# Portfolio website: phase-by-phase plan

**Repository:** https://github.com/welpiskelp/portfolio.git (public, `main` branch)

**Approach:** keep the `retro-science-lab` prototype (Vite, GSAP, marked) and add a small build plugin that turns `content/` into real HTML pages. A phase starts only when its entry list is met, and ends only when every exit check passes.

## Phase 0: Repository and baseline (done, 25 December 2026)
**Needed before entry**
- [x] Your go-ahead to push to the repository, and GitHub sign-in working on this computer
- [x] Repository visibility: public, so anyone can read draft posts in the source, even though the site will hide them

**Work**
- Move the prototype to the repository root, with `requirements.md` and `plan.md`. Commit it unchanged, then push.

**Exit check**
- [x] A fresh clone installs, builds and looks the same as the prototype (its build output is identical)
- [x] No `node_modules`, build output or private details are in the repository

## Phase 1: Publishing system (FR-09 to FR-18, 20, 29, 30; NFR-01, 05, 08) (done, 25 December 2026)
**Needed before entry**
- [x] Phase 0 passed
- [x] Site address chosen: `welpiskelp.github.io/portfolio/`. The `/portfolio/` part is one setting in `vite.config.js`

**Work**
- Split `main.js` into one module per widget.
- Build the plugin: discover content, check metadata, images and alt text, and generate each page as readable HTML.
- Move the three projects and three posts into `content/`. Projects use dates marked as placeholders until Phase 3.

**Exit check**
- [x] Adding a test project and a test entry creates their pages and listings with no code change
- [x] Missing metadata, a missing image and missing alt text each stop the build and name the file
- [x] Drafts appear in development and are absent from the built site
- [x] Every page opens directly at its address and is readable with JavaScript off

## Phase 2: Shared shell, Home and Reach Out (FR-01, 02, 19, 21 to 25, 31, 32) (done, 25 December 2026)
**Needed before entry**
- [x] Phase 1 passed
- [x] GitHub and LinkedIn addresses, kept in `content/site.json`
- [x] Images for the slide viewer: nine, from the `images` folder

**Work**
- Put the annunciator bar on every page: Home, Projects, Blog, Reach Out.
- Rebuild Home in the required order. The three-card drawer moves to Projects.
- Tool index fed from project metadata, plus `content/tools.json` for tools no project uses yet (already done in Phase 1).
- Build Reach Out, replace the placeholder email address, and remove the credit for a NASA photo no longer used.

**Exit check**
- [x] The current page is lit in the bar on every page
- [x] Changing a date changes Latest Project and Latest Blog, and Home still works with no published entries
- [x] All four lab widgets match the prototype by mouse, touch and keyboard
- [x] Transmit opens an email to the approved address, and no phone number appears in the built site

## Phase 3: Projects (FR-03, 04, 15, 16) (built with placeholder data, 25 December 2026)
**Needed before entry**
- [x] Phase 2 passed
- [ ] For Tracktion, SkillSync and ROP Detection: real date, confirmed tools and results, one main image, and gallery images you may publish. Going ahead with placeholders for now

**Work**
- Build the archive listing and three custom project pages, each with its own layout and gallery.

**Exit check**
- [x] Every project shows its description, tools, main image and gallery (gallery pictures are labelled placeholders)
- [x] Listing cards come only from `project.json`
- [ ] No placeholder dates or pictures left. `npm run build` lists the ones that remain
- [x] Custom pages keep the shared bar, fonts and colours

## Phase 4: Blog and Mars log (FR-05 to 08, 10, 26 to 28; NFR-06) (done, 25 December 2026)
**Needed before entry**
- [x] Phase 2 passed (this phase can run before Phase 3)
- [x] A first entry: a labelled placeholder dated 26 December 2026, 12:00 IST, which is Sol 1. Still to do: replace it with a real log
- [x] A thumbnail for each published entry (a placeholder for now)

**Work**
- Write the Martian date module, tests first.
- Build the listing with "Log entry: Sol n" headings, and open entries in the microfilm reader with images and figures.
- Add the scroll-linked landing rocket.

**Exit check**
- [x] 6 January 2000, 00:00 UTC gives MSD 44796.0 and Ls 277.2° to one decimal place, in MY 24 (the exact MSD is 44795.9998, so the test must round, not floor)
- [x] Adding a later entry leaves earlier Sol numbers unchanged
- [x] Entries are newest first, and text size, light and dark, and reading progress all work
- [x] The rocket lands at the end of the list, climbs on scroll up, never covers text, and starts landed with reduced motion

## Phase 5: Quality and launch (NFR-02 to 10)
**Needed before entry**
- [ ] Phases 3 and 4 passed
- [ ] Hosting account ready, and domain details if you use one
- [ ] An Apple device or testing service for Safari
- [ ] Your time to confirm every fact, result and date

**Work**
- Test, fix, set up automatic deployment from the repository, and write a short guide to adding content.

**Exit check**
- [ ] Works in Chrome, Edge, Firefox and Safari, at phone, tablet and desktop sizes
- [ ] Meets WCAG 2.2 AA contrast, with visible focus and full keyboard use
- [ ] Scrolling holds about 60 frames per second on a mid-range laptop
- [ ] Simulated content is labelled, and you have approved all facts
- [ ] The live site opens at its final address, and a pushed content change appears on it automatically
