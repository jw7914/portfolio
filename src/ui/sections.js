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
  arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
  reset: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,
  briefcase: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
  database: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/></svg>`,
  cpu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3"/><path d="M15 1v3"/><path d="M9 20v3"/><path d="M15 20v3"/><path d="M20 9h3"/><path d="M20 14h3"/><path d="M1 9h3"/><path d="M1 14h3"/></svg>`,
  graduationCap: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
  mapPin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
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
    <header class="site-nav" role="banner">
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

        <div class="nav-actions">
          <a
            class="nav-icon-link"
            href="${escapeHtml(profile.githubUrl || "https://github.com/jw7914")}"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            title="GitHub"
          >
            ${ICONS.github}
          </a>
          <a
            class="nav-icon-link"
            href="${escapeHtml(profile.linkedinUrl || "https://www.linkedin.com/in/jw7914/")}"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            title="LinkedIn"
          >
            ${ICONS.linkedin}
          </a>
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

          <div class="hero-meta-chips" aria-label="Quick overview">
            <span class="hero-chip hero-chip--role">
              <span class="hero-chip-dot" aria-hidden="true"></span>
              ${ICONS.briefcase}
              <span>SWE @ Google</span>
            </span>
            <span class="hero-chip">
              ${ICONS.mapPin}
              <span>${escapeHtml(profile.location || "San Francisco Bay Area")}</span>
            </span>
            <span class="hero-chip">
              ${ICONS.graduationCap}
              <span>NYU Tandon</span>
            </span>
            <span class="hero-chip">
              ${ICONS.code}
              <span>B.S. Computer Science</span>
            </span>
            <span class="hero-chip">
              ${ICONS.shield}
              <span>Minor in Cybersecurity</span>
            </span>
          </div>

          <div class="hero-cta-row">
            <a href="#experience" class="btn btn--primary" data-nav-section="experience">
              <span>Experience</span>
              ${ICONS.arrowRight}
            </a>
            <a href="#skills" class="btn" data-nav-section="skills">
              <span>Skills</span>
            </a>
            <a
              href="${escapeHtml(profile.githubUrl || "https://github.com/jw7914")}"
              class="btn btn--ghost"
              target="_blank"
              rel="noopener noreferrer"
            >
              ${ICONS.github}
              <span>GitHub</span>
            </a>
            <a
              href="${escapeHtml(profile.linkedinUrl || "https://www.linkedin.com/in/jw7914/")}"
              class="btn btn--ghost"
              target="_blank"
              rel="noopener noreferrer"
            >
              ${ICONS.linkedin}
              <span>LinkedIn</span>
            </a>
          </div>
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
    return raw.map((ch) => ({
      id: ch.id || "link",
      label: ch.label || "Link",
      handle: ch.handle || ch.value || ch.href,
      url: ch.href || ch.value || "",
      description: ch.description || "",
      icon: ch.id === "github" ? "github" : ch.id === "linkedin" ? "linkedin" : "globe",
    }));
  }

  return [
    {
      id: "github",
      label: "GitHub",
      handle: "github.com/jw7914",
      url: profile.githubUrl || "https://github.com/jw7914",
      description: "Source repositories, backend systems, and coursework.",
      icon: "github",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "linkedin.com/in/jw7914",
      url: profile.linkedinUrl || "https://www.linkedin.com/in/jw7914/",
      description: "Engineering experience, background, and messages.",
      icon: "linkedin",
    },
    {
      id: "portfolio",
      label: "Web Portfolio",
      handle: "jw7914.com",
      url: profile.portfolioUrl || "https://jw7914.com",
      description: "Primary web portfolio and showcase.",
      icon: "globe",
    },
  ];
}

export function renderTerminalSection() {
  return `
    <section id="terminal" class="page-section terminal-section" aria-labelledby="terminal-heading">
      <div class="site-container">
        <div class="section-header">
          <h2 id="terminal-heading" class="section-title">Terminal</h2>
          <p class="section-subtitle">
            Interactive developer shell — scroll to wake, type 'help' to explore.
          </p>
        </div>

        <div class="terminal-scroll-stage" data-terminal-stage>
          <div class="terminal-3d-shell" data-terminal-3d>
            <div class="terminal-bezel-glow" aria-hidden="true"></div>
            <div class="terminal-mount-host" data-terminal-mount></div>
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
                      ${ch.description ? `<span class="contact-card-desc">${escapeHtml(ch.description)}</span>` : ""}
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
