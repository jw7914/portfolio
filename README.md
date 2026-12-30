# Jason Wu — Portfolio

Live at [jw7914.com](https://jw7914.com).

Personal portfolio for Jason Wu (Software Engineer at Google, San Francisco Bay Area), pairing minimal 2D editorial sections with targeted interactive 3D elements.

## Features

- **Scroll-Morphing Navigation**: Full-width header at the top of the page that transitions smoothly into a floating frosted-glass pill navbar on scroll, with active section scroll-spy.
- **Sticky Experience Timeline**: Scroll-driven vertical progress indicator with sticky date markers across engineering roles.
- **Interactive 3D Skills Orbit**: Full-bleed Three.js constellation displaying 19 Devicon badges across 4 color-coded orbital rings (Languages, Frameworks, Databases, Tools) around a wireframed monochrome `JW` emblem, with drag-to-orbit controls, raycast hover tooltips, and interactive category legend filtering.
- **Interactive Developer Shell (`#terminal`)**: Standalone terminal section with a scroll-driven 3D wake animation, one-time `whoami` boot sequence, command history, and Tab autocomplete (`help`, `whoami`, `ls`, `cat`, `goto`, `filter`, `links`, `clear`).
- **Contact Form**: EmailJS-powered contact form alongside direct GitHub and LinkedIn links.

## Tech Stack

- **Build & Runtime**: [Vite 6](https://vite.dev/), Vanilla JavaScript (ES Modules)
- **3D Graphics**: [Three.js](https://threejs.org/) (`WebGLRenderer`, `OrbitControls`, procedural `CanvasTexture` sprites)
- **Styling & Icons**: Custom CSS (`Inter` & `JetBrains Mono`), [Devicon](https://devicon.dev/) SVGs, custom vector `JW` emblem
- **Email Delivery**: [EmailJS](https://www.emailjs.com/) (`@emailjs/browser`)
- **Hosting**: [Vercel](https://vercel.com/)

## Project Structure

```text
.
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
        ├── PageApp.js           # Page controller, scroll-spy, timeline beam, 3D terminal wake, EmailJS
        ├── sections.js          # Semantic section templates (Hero, Experience, Skills, Terminal, Contact)
        └── TerminalWidget.js    # Interactive shell parser, history, autocomplete, and wake sequence
```

## Local Development

```bash
npm install
npm run dev
```

Other scripts:

- `npm run build` — Build production bundle to `dist/`
- `npm run preview` — Preview the production build locally

### Environment Variables

Create a `.env` file (or configure in Vercel project settings) to enable the EmailJS contact form:

```env
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC=your_public_key
```
