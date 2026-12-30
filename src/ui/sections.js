/**
 * Modular, XSS-safe 2D section renderers for Jason Wu's Software Engineer Portfolio.
 * Features: Pure 2D Hero, faithful scroll-animated Sticky Timeline,
 * borderless full-section 3D orbiting Skills constellation,
 * and Get in Touch + neutral developer shell.
 */

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export const NAV_SECTIONS = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "terminal", label: "Terminal" },
  { id: "contact", label: "Contact" },
];

export const ALL_SECTION_IDS = [
  "about",
  "experience",
  "skills",
  "terminal",
  "contact",
];

const ICONS = {
  github: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>`,
  linkedin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  external: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  reset: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,
  briefcase: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
  database: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/></svg>`,
  cpu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3"/><path d="M15 1v3"/><path d="M9 20v3"/><path d="M15 20v3"/><path d="M20 9h3"/><path d="M20 14h3"/><path d="M1 9h3"/><path d="M1 14h3"/></svg>`,
  graduationCap: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
  googleG: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>`,
  send: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
};

const ROLE_ICON_MAP = {
  "google-swe": ICONS.briefcase,
  "google-yt-music": ICONS.briefcase,
  "nyu-databases-ca": ICONS.database,
  "nyu-robotics-vip": ICONS.cpu,
  "google-gsweep": ICONS.graduationCap,
};

export function renderNavbar(portfolioData) {
  const profile = portfolioData?.PROFILE || {};
  const logoPath = profile.logoPath || "/logo.svg";

  return `
    <header class="site-nav" role="banner" data-site-nav>
      <div class="site-nav-shell">
        <div class="site-container site-nav-inner">
          <a href="#about" class="nav-brand" data-nav-section="about">
            <span class="nav-logo-wrap">
              <img class="nav-logo-img" src="${escapeHtml(logoPath)}" alt="${escapeHtml(profile.name || "Jason Wu")} Logo" />
              <span class="nav-logo-fallback" aria-hidden="true">JW</span>
            </span>
            <span class="nav-brand-name">${escapeHtml(profile.name || "Jason Wu")}</span>
          </a>

          <nav class="nav-links" aria-label="Primary navigation">
            ${NAV_SECTIONS.map(
              (s, i) => `
              <a
                href="#${escapeHtml(s.id)}"
                class="nav-link ${i === 0 ? "is-active" : ""}"
                data-nav-section="${escapeHtml(s.id)}"
              >${escapeHtml(s.label)}</a>
            `
            ).join("")}
          </nav>
        </div>
      </div>
    </header>
  `;
}

export function renderHeroSection(portfolioData) {
  const profile = portfolioData?.PROFILE || {};

  return `
    <section id="about" class="page-section hero-section" aria-labelledby="hero-heading">
      <div class="site-container hero-inner">
        <div class="hero-editorial">
          <h1 id="hero-heading" class="hero-title">Hi, I'm ${escapeHtml(profile.name || "Jason Wu")}.</h1>

          <p class="hero-statement">
            <span class="hero-emphasis">Software Engineer</span> at
            <span class="hero-brand-google">${ICONS.googleG}<strong>Google</strong></span>
            in the ${escapeHtml(profile.location || "San Francisco Bay Area")}.
          </p>

          <p class="hero-edu">
            <span class="hero-edu-dot" aria-hidden="true"></span>
            <span class="hero-edu-school">NYU Tandon</span>
            <span class="hero-edu-sep" aria-hidden="true">·</span>
            <span>B.S. Computer Science, Minor in Cybersecurity</span>
          </p>
        </div>
      </div>
    </section>
  `;
}

export function renderExperienceSection(portfolioData) {
  const experiences = Array.isArray(portfolioData?.EXPERIENCES) ? portfolioData.EXPERIENCES : [];

  return `
    <section id="experience" class="page-section experience-section" aria-labelledby="experience-heading" data-timeline-section>
      <div class="site-container">
        <div class="section-header">
          <h2 id="experience-heading" class="section-title">Experience</h2>
          <p class="section-subtitle">
            Software engineering, teaching, robotics, and technical mentorship.
          </p>
        </div>

        <div class="timeline-body" data-timeline-body>
          ${experiences
            .map((item) => {
              const iconSvg = ROLE_ICON_MAP[item.id] || ICONS.briefcase;
              const tags = Array.isArray(item.tags) ? item.tags : [];
              const bullets = Array.isArray(item.bullets) ? item.bullets : [];

              return `
                <div class="timeline-entry" data-timeline-entry data-exp-id="${escapeHtml(item.id)}">
                  <div class="timeline-sticky-col">
                    <div class="timeline-marker" aria-hidden="true">
                      <div class="timeline-marker-dot"></div>
                    </div>
                    <h3 class="timeline-date-desktop">${escapeHtml(item.date)}</h3>
                  </div>

                  <div class="timeline-content-col">
                    <h3 class="timeline-date-mobile">${escapeHtml(item.date)}</h3>

                    <article class="timeline-role-card">
                      <div class="timeline-role-head">
                        <div class="timeline-role-icon">${iconSvg}</div>
                        <div class="timeline-role-titles">
                          <h4 class="timeline-role-title">${escapeHtml(item.role)}</h4>
                          <p class="timeline-role-company">${escapeHtml(item.company)}</p>
                        </div>
                      </div>

                      ${
                        tags.length
                          ? `<div class="timeline-tag-pills">${tags
                              .map((tag) => `<span class="timeline-tag-pill">${escapeHtml(tag)}</span>`)
                              .join("")}</div>`
                          : ""
                      }

                      ${
                        bullets.length
                          ? `<ul class="timeline-bullets">${bullets
                              .map(
                                (bullet) => `
                              <li class="timeline-bullet-item">
                                <span class="timeline-bullet-dot" aria-hidden="true"></span>
                                <span>${escapeHtml(bullet)}</span>
                              </li>
                            `
                              )
                              .join("")}</ul>`
                          : ""
                      }
                    </article>
                  </div>
                </div>
              `;
            })
            .join("")}

          <div class="timeline-track" data-timeline-track aria-hidden="true">
            <div class="timeline-progress" data-timeline-progress></div>
          </div>
        </div>
      </div>
    </section>
  `;
}

const FALLBACK_CATEGORY_COLORS = {
  languages: "#38BDF8",
  frameworks: "#A78BFA",
  databases: "#34D399",
  tools: "#FBBF24",
};

export function renderSkillsSection(portfolioData, activeFilter = "all") {
  const groups = Array.isArray(portfolioData?.SKILL_GROUPS) ? portfolioData.SKILL_GROUPS : [];

  return `
    <section id="skills" class="page-section skills-section" aria-labelledby="skills-heading">
      <div class="site-container">
        <div class="section-header">
          <h2 id="skills-heading" class="section-title">Technical Skills</h2>
          <p class="section-subtitle">
            Interactive 3D skill orbit — hover any icon to inspect, or filter by category.
          </p>
        </div>

        <div class="skills-legend-bar" role="tablist" aria-label="Skill category legend and filter">
          <div class="skills-legend-pills">
            <button
              type="button"
              role="tab"
              class="legend-pill legend-pill--all ${activeFilter === "all" ? "is-active" : ""}"
              aria-selected="${activeFilter === "all" ? "true" : "false"}"
              data-skill-filter="all"
            >
              <span>All</span>
            </button>

            ${groups
              .map((g) => {
                const color = g.color || FALLBACK_CATEGORY_COLORS[g.id] || "#60A5FA";
                const isActive = activeFilter === g.id;
                return `
                  <button
                    type="button"
                    role="tab"
                    class="legend-pill ${isActive ? "is-active" : ""}"
                    style="--legend-color: ${escapeHtml(color)}"
                    aria-selected="${isActive ? "true" : "false"}"
                    data-skill-filter="${escapeHtml(g.id)}"
                  >
                    <span class="legend-dot" style="background: ${escapeHtml(color)}" aria-hidden="true"></span>
                    <span>${escapeHtml(g.category)}</span>
                  </button>
                `;
              })
              .join("")}
          </div>

          <button
            type="button"
            class="skills-reset-btn"
            data-action="skills-reset"
            title="Reset 3D camera"
          >
            ${ICONS.reset}
            <span>Reset</span>
          </button>
        </div>
      </div>

      <!-- Borderless Full-Section Interactive 3D Skills Icon Orbit -->
      <div class="skills-orbit-fullbleed" aria-label="Interactive 3D Orbiting Skills Icons">
        <div class="canvas-stage-wrap" data-skills-stage-wrap>
          <div id="skills-3d-canvas" class="canvas-stage"></div>

          <div
            id="skills-hover-tooltip"
            class="skills-hover-tooltip"
            role="tooltip"
            aria-hidden="true"
            data-skills-tooltip
          >
            <span class="skills-tooltip-dot" data-skills-tooltip-dot aria-hidden="true"></span>
            <span class="skills-tooltip-name" data-skills-tooltip-name></span>
            <span class="skills-tooltip-cat" data-skills-tooltip-cat></span>
          </div>
        </div>

        <p class="skills-orbit-hint">Drag to rotate · Hover icons for names</p>
      </div>
    </section>
  `;
}

function normalizeContactChannels(portfolioData) {
  const profile = portfolioData?.PROFILE || {};
  const raw = portfolioData?.CONTACT_INFO?.channels;
  if (Array.isArray(raw) && raw.length) {
    return raw
      .filter((ch) => ch.id !== "portfolio")
      .map((ch) => ({
        id: ch.id || "link",
        label: ch.label || "Link",
        handle: ch.handle || ch.value || ch.href,
        url: ch.href || ch.value || "",
        icon: ch.id === "github" ? "github" : ch.id === "linkedin" ? "linkedin" : "globe",
      }));
  }

  return [
    {
      id: "github",
      label: "GitHub",
      handle: "github.com/jw7914",
      url: profile.githubUrl || "https://github.com/jw7914",
      icon: "github",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "linkedin.com/in/jw7914",
      url: profile.linkedinUrl || "https://www.linkedin.com/in/jw7914/",
      icon: "linkedin",
    },
  ];
}

export function renderTerminalSection() {
  return `
    <section id="terminal" class="page-section terminal-section" aria-labelledby="terminal-heading" data-terminal-section>
      <div class="terminal-sticky-viewport">
        <div class="site-container terminal-viewport-inner">
          <div class="section-header terminal-header">
            <h2 id="terminal-heading" class="section-title">Terminal</h2>
            <p class="section-subtitle">
              Live GitHub repos, timezone sync, latency checks, and quick actions.
            </p>
          </div>

          <div class="terminal-scroll-stage" data-terminal-stage>
            <div class="terminal-3d-shell" data-terminal-3d>
              <div class="terminal-holo-depth terminal-holo-depth-2" aria-hidden="true"></div>
              <div class="terminal-holo-depth terminal-holo-depth-1" aria-hidden="true"></div>
              <div class="terminal-bezel-glow" aria-hidden="true"></div>
              <div class="terminal-mount-host" data-terminal-mount></div>
              <div class="terminal-scan-bar" aria-hidden="true"></div>
              <div class="terminal-holo-sheen" aria-hidden="true"></div>
              <div class="terminal-bottom-catchlight" aria-hidden="true"></div>
            </div>

            <div class="terminal-projection-beam" aria-hidden="true">
              <div class="terminal-beam-cone"></div>
              <div class="terminal-beam-core"></div>
              <svg class="terminal-beam-rays" viewBox="0 0 1000 120" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="terminalBeamRayGrad" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stop-color="#bae6fd" stop-opacity="0.58" />
                    <stop offset="45%" stop-color="#93c5fd" stop-opacity="0.24" />
                    <stop offset="100%" stop-color="#60a5fa" stop-opacity="0.04" />
                  </linearGradient>
                </defs>
                <line x1="400" y1="120" x2="80" y2="0" stroke="url(#terminalBeamRayGrad)" stroke-width="1.35" vector-effect="non-scaling-stroke" />
                <line x1="600" y1="120" x2="920" y2="0" stroke="url(#terminalBeamRayGrad)" stroke-width="1.35" vector-effect="non-scaling-stroke" />
              </svg>
            </div>

            <div class="terminal-projector-base" data-terminal-projector aria-hidden="true">
              <div class="terminal-projector-lens"></div>
              <div class="terminal-projector-pool"></div>
            </div>
          </div>

          <div class="terminal-scrub-footer" aria-hidden="true">
            <span class="terminal-scrub-hint">Scroll to materialize</span>
            <div class="terminal-scrub-track">
              <div class="terminal-scrub-fill"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function renderContactSection(portfolioData) {
  const profile = portfolioData?.PROFILE || {};
  const contactInfo = portfolioData?.CONTACT_INFO || {};
  const channels = normalizeContactChannels(portfolioData);

  return `
    <section id="contact" class="page-section" aria-labelledby="contact-heading">
      <div class="site-container">
        <div class="section-header">
          <h2 id="contact-heading" class="section-title">Get in Touch</h2>
          <p class="section-subtitle">
            ${escapeHtml(contactInfo.note || "Feel free to reach out to me with any inquiries or just to say hello!")}
          </p>
        </div>

        <div class="contact-grid">
          <div class="contact-form-col">
            <div class="contact-form-card">
              <form class="contact-form" data-contact-form>
                <div class="contact-form-row">
                  <div class="form-field">
                    <label class="form-label" for="name">Name</label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      class="form-input"
                      placeholder="Your Name"
                      autocomplete="name"
                      required
                    />
                  </div>

                  <div class="form-field">
                    <label class="form-label" for="email">Email</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      class="form-input"
                      placeholder="you@example.com"
                      autocomplete="email"
                      required
                    />
                  </div>
                </div>

                <div class="form-field">
                  <label class="form-label" for="Message">Message</label>
                  <textarea
                    id="Message"
                    name="Message"
                    rows="5"
                    class="form-textarea"
                    placeholder="Your Message"
                    required
                  ></textarea>
                </div>

                <button type="submit" class="btn btn--primary contact-submit-btn" data-contact-submit>
                  <span class="contact-submit-icon" data-contact-submit-icon>${ICONS.send}</span>
                  <span data-contact-submit-label>Send Message</span>
                </button>

                <div class="contact-status-slot" aria-live="polite" data-contact-status></div>
              </form>
            </div>
          </div>

          <div class="contact-channels-col">
            <div class="contact-cards">
              ${channels
                .map(
                  (ch) => `
                <div class="contact-card">
                  <a
                    class="contact-card-main"
                    href="${escapeHtml(ch.url)}"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span class="contact-icon-wrap">${ICONS[ch.icon] || ICONS.globe}</span>
                    <span class="contact-card-text">
                      <span class="contact-card-label">${escapeHtml(ch.label)}</span>
                      <span class="contact-card-handle">${escapeHtml(ch.handle)}</span>
                    </span>
                  </a>

                  <div class="contact-card-actions">
                    <button
                      type="button"
                      class="contact-btn"
                      data-copy-value="${escapeHtml(ch.url)}"
                      data-copy-label="${escapeHtml(ch.label)}"
                      title="Copy ${escapeHtml(ch.label)} URL"
                    >
                      ${ICONS.copy}
                      <span>Copy</span>
                    </button>
                    <a
                      class="contact-btn"
                      href="${escapeHtml(ch.url)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open ${escapeHtml(ch.label)}"
                    >
                      ${ICONS.external}
                    </a>
                  </div>
                </div>
              `
                )
                .join("")}
            </div>

            <div class="contact-location-row">
              <span>Location</span>
              <strong>${escapeHtml(contactInfo.location || profile.location || "San Francisco Bay Area")}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function renderFooter(portfolioData) {
  const profile = portfolioData?.PROFILE || {};
  const logoPath = profile.logoPath || "/logo.svg";

  return `
    <footer class="site-footer" role="contentinfo">
      <div class="site-container site-footer-inner">
        <div class="footer-brand">
          <img class="footer-logo" src="${escapeHtml(logoPath)}" alt="" />
          <span><strong>${escapeHtml(profile.name || "Jason Wu")}</strong> · ${escapeHtml(profile.location || "San Francisco Bay Area")}</span>
        </div>

        <div class="footer-links">
          <a href="#about" data-nav-section="about">Back to top</a>
          <a href="${escapeHtml(profile.githubUrl || "https://github.com/jw7914")}" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="${escapeHtml(profile.linkedinUrl || "https://www.linkedin.com/in/jw7914/")}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="${escapeHtml(profile.portfolioUrl || "https://jw7914.com")}" target="_blank" rel="noopener noreferrer">jw7914.com</a>
        </div>
      </div>
    </footer>
  `;
}
