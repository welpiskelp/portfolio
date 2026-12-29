# Portfolio website requirements

Version 3, 25 December 2026. Base design: the Science Lab prototype in this folder.

FR-01 to FR-18 and NFR-01 to NFR-05 keep their original numbers. **(new)** marks a requirement added in this version. Section 7 records the decisions made so far.

## 1. Site structure

| Page | Address | Purpose |
|---|---|---|
| Home | `/` | Introduction, latest work, skills and contact |
| Projects | `/projects/` | All projects |
| Project | `/projects/<name>/` | One project, with its own layout |
| Blog | `/blog/` | All log entries, newest first |
| Blog entry | `/blog/<name>/` | One log entry |
| Reach Out | `/reach-out/` | Contact |

## 2. Functional requirements

### Pages and navigation

- **FR-01:** Home, Projects, Blog and Reach Out shall be separate webpages.
- **FR-19 (new):** Every page shall have the lab's annunciator bar, with the labels Home, Projects, Blog and Reach Out, and the current page lit.
- **FR-20 (new):** Every project and blog entry shall have a permanent address that can be shared and opened directly.

### Home

- **FR-02:** Home shall contain the sections below, each using a lab widget.

| Section | Widget |
|---|---|
| About Me | CRT console with the boot sequence |
| Latest Project | Archive card with its schematic |
| Latest Blog | Lit film frame |
| Laboratory, including Skills | Slide viewer, research interests, flight recorder and punch-card tool index |
| Contact information | Transmitter with punched tape |

- **FR-21 (new):** Latest Project and Latest Blog shall be chosen automatically by date.
- **FR-22 (new):** Home shall keep the full Laboratory section from the prototype, with all four widgets working as they do now, in this order: slide viewer and research interests side by side, flight recorder, then tool index. The tool index serves as the Skills section.
- **FR-23 (new):** The slide viewer shall show every image in its folder and use the file name as the title, so `rocket-2022.jpg` shows as "rocket-2022". The knob changes the image.
- **FR-24 (new):** The tool index shall list languages, frameworks, distributed systems and developer tools. Choosing a project shows its tools, and choosing a tool shows its projects. These links shall come from project metadata (FR-16).
- **FR-25 (new):** The flight recorder shall draw altitude and speed on moving chart paper, with a note on the avionics work behind each flight phase. Visitors can drag the paper, jump to a phase or replay the flight. It shall say which values are measured and which are simulated.

### Projects

- **FR-03:** Each project shall contain a description, the frameworks and programming languages used, a main image and an image gallery.
- **FR-04:** Projects shall be shown in a structured layout styled as the research archive, with an individual page for each project.
- **FR-15:** Each project shall have its own HTML page, allowing custom layouts, animations, galleries and interactive elements.
- **FR-16:** Project metadata shall be stored separately from the page and used to generate the listing cards automatically.

### Blog

- **FR-05:** Entries shall be shown in reverse chronological order, by publication date and time.
- **FR-06:** On the Blog page, a rocket on the right-hand side shall descend as the user scrolls down and touch down at the end of the list. It shall climb again when the user scrolls up and shall never cover text. See NFR-02 and NFR-06 for small screens and reduced motion.
- **FR-07:** Entries shall follow a log-entry format inspired by *The Martian*: a "Log entry: Sol n" heading and a first-person voice. Text and artwork from the book or film shall not be copied.
- **FR-08:** Each entry shall show its Earth date and time together with the Martian Sol, Martian Year (MY) and Solar Longitude (Ls), calculated automatically as set out in section 4.
- **FR-10:** Each entry shall support a title, description, publication date and time, thumbnail and associated images.
- **FR-26 (new):** Images shall be allowed anywhere in the text, with alternative text and an optional caption, either full width or with text wrapped around them.
- **FR-27 (new):** Entries shall support interactive figures, such as the existing screening, state-table and apogee figures.
- **FR-28 (new):** Entries shall open in the microfilm reader, keeping its text size control, light and dark switch, and reading progress.
- **FR-29 (new):** Entries marked as drafts shall not appear on the published site.

### Publishing

- **FR-09:** New entries shall be added as individual Markdown files in the repository, without changing the website's core code.
- **FR-11:** Adding an entry shall automatically generate its page and update the blog listing.
- **FR-12:** Projects and blog entries shall share one repository-based publishing and discovery system.
- **FR-13:** Each project and entry shall have its own directory containing its content, metadata and images.
- **FR-14:** Blog entries shall use Markdown. Projects shall use individually designed HTML pages.
- **FR-17:** The publishing system shall discover new projects and entries when the site is built, and generate their pages.
- **FR-18:** Adding a project or entry shall not require changes to the core routing or listing code.
- **FR-30 (new):** The build shall stop with a clear message naming the file if required metadata is missing or an image cannot be found.

### Reach Out

- **FR-31 (new):** Reach Out shall use the transmitter: a message typed on the page is punched onto tape, then opens in the visitor's own email app, addressed to r2.aarushjaiswal@gmail.com. The address shall also be shown as a link.
- **FR-32 (new):** Only contact details approved for publication shall appear on the site. The email address in FR-31 is approved. The phone number is not.

## 3. Content format

```text
content/
  projects/
    tracktion/
      project.json      metadata
      index.html        custom page
      images/
  blog/
    finding-apogee/
      index.md          metadata and text
      images/
```

The directory name becomes the page address.

**`project.json`**

```json
{
  "title": "Tracktion",
  "description": "Schedules trains running both ways on multi-track railways.",
  "date": "2026-01-31",
  "tools": ["Python"],
  "image": "images/main.jpg",
  "gallery": [{ "src": "images/network.png", "alt": "Map of the simulated network" }]
}
```

**Top of a blog `index.md`**

```yaml
---
title: Finding the top of a flight
description: A rocket has to know when it stops climbing.
date: 2026-01-31T18:30:00+05:30
thumbnail: images/thumbnail.jpg
draft: true
---
```

The dates above are examples. Gallery and thumbnail images need alternative text unless they are decorative.

## 4. Martian date rules

- **Input:** the publication date and time, including its UTC offset.
- **Mars Sol Date:** `MSD = (JD_TT - 2405522.0028779) / 1.0274912517`, where `JD_TT` is the Julian date in Terrestrial Time.
- **Solar Longitude:** 0° to 360°, using the Allison and McEwen (2000) method behind NASA's Mars24 clock.
- **Martian Year:** the Clancy convention, in which MY 1 began on 11 April 1955. A new year starts at Ls 0°.
- **Sol:** counted from the first published entry, which is Sol 1. For any entry, `Sol = floor(MSD of entry) - floor(MSD of first entry) + 1`. The first entry's date shall be stored once as a site setting, so later additions never renumber old entries. Drafts do not count.
- **Check value:** 6 January 2000, 00:00 UTC shall give MSD 44796.0 and Ls 277.2°, in MY 24.

## 5. Non-functional requirements

- **NFR-01:** Each project and blog entry shall be modular, with its own content files rather than being hardcoded into one HTML file.
- **NFR-02:** The website shall be responsive across desktop, tablet and mobile. On small screens the landing rocket shall shrink to a narrow strip or be hidden.
- **NFR-03:** All pages shall share one visual theme and design language, as set out in section 6. Custom project pages shall keep the shared navigation, fonts and colours.
- **NFR-04:** Navigation and scroll animations shall be smooth without significantly affecting performance. Target: 60 frames per second on a mid-range laptop, with off-screen animations paused.
- **NFR-05:** The website shall be easy to maintain and extend, so projects, entries and features can be added with minimal code changes.
- **NFR-06 (new):** When the visitor prefers reduced motion, the site shall show finished states instead of animations. The rocket shall appear already landed. A button shall let that visitor turn the animations on, and the site shall remember the choice.
- **NFR-07 (new):** All controls shall work by keyboard and touch, with visible focus and text contrast that meets WCAG 2.2 AA.
- **NFR-08 (new):** Text, projects and entries shall be readable if animations fail to load.
- **NFR-09 (new):** The site shall work in current versions of Chrome, Edge, Firefox and Safari.
- **NFR-10 (new):** Facts, results and dates shall be real. Simulated or illustrative content shall be labelled.

## 6. Theme and design

The website shall follow the Science Lab prototype and reuse its widgets.

- **Colour:** warm black, cream, faded olive and muted orange, with phosphor green on screens.
- **Type:** Workbench for the CRT heading, Martian Mono for panels, and Courier Prime for cards and reading.
- **Material:** paper grain, enamel panels, film, punched cards and chart paper.
- **Motion:** instruments respond to scrolling or to the visitor, not at random.
- **Writing:** plain, first person and in sentence case.
- **Mars theme:** the log format and landing rocket shall look like lab equipment, using the same colours, type and materials.

## 7. Decisions

| Question | Decision |
|---|---|
| What does "Sol" count from? | The day of the first published entry, which is Sol 1 |
| Which contact details are public? | Email: r2.aarushjaiswal@gmail.com |
| How does Reach Out send messages? | It opens the visitor's email app |
| Markdown or MDX? | Markdown |

**Still open:** the GitHub and LinkedIn addresses to link to, if any.

## 8. Current state of the prototype

| Area | Built | Still to do |
|---|---|---|
| Pages | Home and a blog page | Projects, Reach Out, and individual project and entry pages |
| Home | All lab widgets, archive and transmitter | Latest Project and Latest Blog, GitHub and LinkedIn links |
| Projects | Three cards written into `src/main.js` | Separate metadata, custom pages, main images and galleries |
| Blog | Automatic discovery of Markdown files, images, figures, microfilm reader | Date order, log format, Martian dates, landing rocket, thumbnails, one directory per entry |
| Drafts | A visible "Draft" label | Hiding drafts from the published site |
