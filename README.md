# Aditya Bhardwaj — Portfolio

Personal portfolio of **Aditya Bhardwaj**, B.Tech Computer Science student at Graphic Era Hill University (class of 2028) and iOS development trainee.

**Live:** https://adityaweb.xyz (GitHub Pages)

A static site: plain HTML, CSS and JavaScript (ES modules). No framework, no bundler, no build step, no server code.

## What's on the page

1. **3D laptop intro.** A laptop built in code with [Three.js](https://threejs.org/) (no downloaded model). Drag to rotate; scroll to turn it toward you and move the camera into the screen. The display is a live canvas: a lock screen, then a small Xcode-style file list.
2. **Xcode-style workspace.** Each section is a "file": About, Projects, Experience, Skills, Certifications, Contact. It has light and dark themes, read ticks with a compile-progress bar, and a build report.
3. **Seven flagship project cards** with banners, descriptions, tags and GitHub links, then a *View More on GitHub* button. Earlier projects sit in a collapsed panel below.
4. **Case studies:** `case.html?id=<project-id>` renders any earlier project from the same data. A bad id falls back to the first project.
5. **Batman button** (bottom right): opens a video fullscreen with sound. The video file is requested only after you click.

Accessibility and robustness: keyboard navigable, visible focus, `prefers-reduced-motion` respected, a no-WebGL fallback screen (`?no3d` forces it), and storage access that fails safe in private browsing.

## Project layout

```
index.html            home page (intro + workspace)
case.html             case-study template
projects.html         redirect stubs for old URLs (projects / connect / developer)
connect.html          -> index.html#contact
developer/index.html  -> index.html
CNAME                 custom domain for GitHub Pages
.nojekyll             tells Pages to serve files as-is

css/
  site.css            design system, workspace, responsive rules
  components.css      shared: project summary card, Batman button + dialog
  flagship.css        flagship project cards (home page only)
  case.css            case-study layout

js/
  app.js              home page: intro scroll, file tracking, Run button, projects, contact
  laptop.js           Three.js scene (lazy-loaded; only when WebGL is available)
  screen.js           2D canvas drawn onto the laptop display (also the no-WebGL fallback)
  flagship.js         reusable project card + "View More" button
  projects.js         view-models and summary card for the earlier projects
  content.js          the Swift-style "files" shown on the laptop screen (generated from data)
  batman.js           floating button + video dialog
  case.js             case-study page
  util.js             shared helpers ($, clamp, esc, light/dark toggle)
  data/
    profile.js        name, links, skills, education, experience, achievements
    projects.js       earlier projects
    flagship.js       the seven flagship projects, banner folder and format

assets/
  img/profile.jpg     profile photo
  img/projects/       the seven flagship banners (see below)
  media/batman.mp4    video (loaded on click)
  Aditya-Bhardwaj-Resume.pdf
vendor/three/         Three.js r171 (vendored, MIT) loaded via an import map
LICENSES/             third-party licence texts
```

## Updating content

Everything on the page comes from three data files, so nothing is typed twice:

| To change | Edit |
| --- | --- |
| Name, links, skills, experience, certifications | `js/data/profile.js` |
| The seven flagship cards | `js/data/flagship.js` |
| Earlier projects and their case studies | `js/data/projects.js` |

The résumé PDF goes in `assets/`. The Swift-style code shown on the laptop screen is generated from the data above.

## Project banners

Each flagship card shows `assets/img/projects/<banner>.webp`, where `<banner>` is the `banner` field in `js/data/flagship.js`. Until a file exists the card shows a same-size neutral placeholder, so a missing image never shifts the layout.

| Spec | Value |
| --- | --- |
| Aspect ratio | 16:9 (the banner box is 16:9 at every screen size, so images are never cropped by layout) |
| Delivered size | 1600 × 900 px, WebP, quality 80–85, roughly 250 KB or less |
| Displayed at | about 286–718 px wide |
| Safe area | keep key content inside the central 85% (1360 × 765); the card's rounded corners clip the outer ~8% of each corner |

Current files: `adios`, `depthforge`, `touchgraph`, `nfc-attendance-pro`, `contour-extractor`, `pyq-portal`, `portfolio`.

## Run locally

ES modules and the import map need HTTP (opening the file from disk will not work):

```
python -m http.server 8000
```

then open http://localhost:8000.

## Deploy (GitHub Pages)

Settings → Pages → *Deploy from a branch* → `main` / root. The `CNAME` file sets the custom domain. All paths are relative, so the site also works from a `/repo-name/` sub-path. File names are case-sensitive on Pages; the paths in the code match the files exactly.

## Browser support

Modern evergreen browsers. The 3D intro needs WebGL and import-map support (Safari 16.4+); otherwise the site shows a 2D version of the same screen.

## Credits and licences

The laptop scene and Xcode-workspace layout are adapted from [kharolapiyush/Portfolio](https://github.com/kharolapiyush/Portfolio) (MIT, © 2026 kharolapiyush). All content, data wiring, project cards, case pages and the Batman button are my own. Licence texts are in `LICENSES/`. [Three.js](https://threejs.org/) is vendored in `vendor/three/` (MIT).

The Contour Extractor project is a fork; the card links to the upstream repository, [LyreZ61/contour-extractor](https://github.com/LyreZ61/contour-extractor), which owns the original work.

## History

Earlier versions of this site (the original multi-page site and the first 3D-laptop version) are preserved in the Git history.
