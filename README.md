# Jason Wu — Portfolio

Live at [jw7914.com](https://jw7914.com).

Personal portfolio for Jason Wu (Software Engineer at Google, San Francisco Bay Area), pairing minimal 2D editorial sections with targeted interactive 3D elements.

## Features

- **Scroll-Morphing Navigation**: Full-width header at the top of the page that transitions smoothly into a floating frosted-glass pill navbar on scroll, with active section scroll-spy.
- **Sticky Experience Timeline**: Scroll-driven vertical progress indicator with sticky date markers across engineering roles.
- **Interactive 3D Skills Orbit**: Full-bleed Three.js constellation displaying 19 Devicon badges across 4 color-coded orbital rings (Languages, Frameworks, Databases, Tools) around a wireframed monochrome `JW` emblem, with drag-to-orbit controls, raycast hover tooltips, and interactive category legend filtering.
- **Contact Terminal (`#contact`)**: Pinned scroll-scrubbed 3D optical hologram Unix shell (`guest@jw7914.com`) with an authentic login MOTD (aligned client diagnostics, timezone offset, cached HTTP latency), trailing inline prompt, and virtual home filesystem (`ls [-la]`, `cat github.txt` / `linkedin.txt`, `open` / `xdg-open`, `./contact` interactive email composer backed by `/api/contact`, `./repos.sh` live GitHub repo fetcher, `pwd`, `whoami`, `uname`, `pbcopy`, and Tab filename completion).

## Tech Stack

- **Build & Runtime**: [Vite 6](https://vite.dev/), Vanilla JavaScript (ES Modules)
- **3D Graphics**: [Three.js](https://threejs.org/) (`WebGLRenderer`, `OrbitControls`, procedural `CanvasTexture` sprites)
- **Styling & Icons**: Custom CSS (`Inter` & `JetBrains Mono`), [Devicon](https://devicon.dev/) SVGs, custom vector `JW` emblem
- **Email Delivery**: Vercel Serverless Function (`/api/contact.js`) via [Resend](https://resend.com/)
- **Hosting**: [Vercel](https://vercel.com/)

## Project Structure

```text
.
├── api/
│   └── contact.js               # Vercel serverless endpoint forwarding messages via Resend
├── index.html
├── vercel.json
├── vite.config.js
├── public/
│   ├── favicon.svg              # Browser tab favicon (monochrome JW mark)
│   ├── logo.svg                 # Navbar & 3D orbit centerpiece vector emblem
│   └── logo.png                 # 512x512 PNG fallback / apple-touch-icon
└── src/
    ├── main.js                  # Application bootstrap & WebGL mounting
    ├── data/
    │   └── portfolio.js         # Profile, experience, skills, and contact data
    ├── scene/
    │   └── SkillsOrbitCanvas.js # Three.js 3D orbiting skills constellation & raycast hover
    ├── styles/
    │   └── main.css             # Theme variables, layout, scroll animations, and responsive styles
    └── ui/
        ├── PageApp.js           # Page controller, scroll-spy, timeline beam, and 3D contact terminal scrub
        ├── sections.js          # Semantic section templates (Hero, Experience, Skills, Contact Terminal)
        └── TerminalWidget.js    # Virtual Unix filesystem shell (ls, cat, open, ./contact, ./repos.sh), MOTD, and autocomplete
```

## Local Development

```bash
npm install
npm run dev
```

Other scripts:

- `npm run build` — Build production bundle to `dist/`
- `npm run preview` — Preview the production build locally

### Environment Variables (Vercel / Resend)

Configure these environment variables in Vercel to enable the `/api/contact` serverless endpoint:

```env
RESEND_API_KEY=re_your_api_key
# Optional: custom verified sender (defaults to "Jason Wu Portfolio <onboarding@resend.dev>")
RESEND_FROM="Jason Wu Portfolio <hello@jw7914.com>"
# Optional: destination inbox (defaults to jw7914+contact@nyu.edu)
CONTACT_TO_EMAIL=jw7914+contact@nyu.edu
```
