/**
 * PageApp — Minimal Software Engineer Portfolio Controller
 * - Pure 2D Hero
 * - Scroll-driven Sticky-Date Experience Timeline (faithful to timeline.jsx)
 * - Single 3D Mount (#skills-3d-canvas) for the Orbiting Skills Constellation
 * - Contact Cards + Embedded Developer Shell
 */

import emailjs from "@emailjs/browser";
import {
  NAV_SECTIONS,
  escapeHtml,
  renderContactSection,
  renderExperienceSection,
  renderFooter,
  renderHeroSection,
  renderNavbar,
  renderSkillsSection,
  renderTerminalSection,
} from "./sections.js";
import { TerminalWidget } from "./TerminalWidget.js";

const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC;

async function copyTextToClipboard(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

export class PageApp {
  constructor(
    rootEl,
    {
      portfolioData,
      onFilterSkills,
      onResetSkillsCamera,
    } = {}
  ) {
    this.rootEl = rootEl;
    this.portfolioData = portfolioData || {};
    this.onFilterSkills = onFilterSkills || null;
    this.onResetSkillsCamera = onResetSkillsCamera || null;

    this.state = {
      activeSection: "about",
      skillFilter: "all",
    };

    this._toastTimer = null;
    this._projectorPulseTimer = null;
    this._timelineResizeObserver = null;
    this._timelineHeight = 0;
    this._scrollRaf = 0;
    this._tiltRaf = 0;
    this._navSectionEls = [];
    this._terminalAwoke = false;
    this._terminalScroll = { rotX: 54, scale: 0.66, transY: 96, opacity: 0.14, wake: 0 };
    this._terminalTilt = { curX: 0, curY: 0, targetX: 0, targetY: 0 };
    this._prefersReducedMotion = Boolean(
      typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    );

    this._onClick = this._handleClick.bind(this);
    this._onContactSubmit = this._handleContactSubmit.bind(this);
    this._onWindowScroll = this._scheduleTimelineUpdate.bind(this);
    this._onWindowResize = this._handleTimelineResize.bind(this);
    this._onStagePointerMove = this._handleStagePointerMove.bind(this);
    this._onStagePointerLeave = this._handleStagePointerLeave.bind(this);

    this._renderPage();
    this._cacheNodes();
    this._mountTerminal();
    this._bindEvents();
    this._setupScrollSpy();
    this._setupTimelineScroll();
    this._updateNavScroll();
    this._updateTerminal3D();
  }

  _renderPage() {
    this.rootEl.innerHTML = `
      ${renderNavbar(this.portfolioData)}
      <main id="main-content">
        ${renderHeroSection(this.portfolioData)}
        ${renderExperienceSection(this.portfolioData)}
        ${renderSkillsSection(this.portfolioData, this.state.skillFilter)}
        ${renderTerminalSection()}
        ${renderContactSection(this.portfolioData)}
      </main>
      ${renderFooter(this.portfolioData)}
      <div class="page-toast" role="status" aria-live="polite" data-page-toast></div>
    `;
  }

  _cacheNodes() {
    this.skillsCanvasEl = this.rootEl.querySelector("#skills-3d-canvas");
    this.skillsStageWrapEl = this.rootEl.querySelector("[data-skills-stage-wrap]");
    this.skillsTooltipEl = this.rootEl.querySelector("[data-skills-tooltip]");
    this.skillsTooltipDotEl = this.rootEl.querySelector("[data-skills-tooltip-dot]");
    this.skillsTooltipNameEl = this.rootEl.querySelector("[data-skills-tooltip-name]");
    this.skillsTooltipCatEl = this.rootEl.querySelector("[data-skills-tooltip-cat]");
    this.contactFormEl = this.rootEl.querySelector("[data-contact-form]");
    this.contactSubmitBtn = this.rootEl.querySelector("[data-contact-submit]");
    this.contactSubmitLabel = this.rootEl.querySelector("[data-contact-submit-label]");
    this.contactSubmitIcon = this.rootEl.querySelector("[data-contact-submit-icon]");
    this.contactStatusEl = this.rootEl.querySelector("[data-contact-status]");
    this.terminalSectionEl = this.rootEl.querySelector("[data-terminal-section]");
    this.terminalStageEl = this.rootEl.querySelector("[data-terminal-stage]");
    this.terminal3dEl = this.rootEl.querySelector("[data-terminal-3d]");
    this.terminalProjectorEl = this.rootEl.querySelector("[data-terminal-projector]");
    this.terminalMountEl = this.rootEl.querySelector("[data-terminal-mount]");
    this.toastEl = this.rootEl.querySelector("[data-page-toast]");
    this.siteNavEl = this.rootEl.querySelector("[data-site-nav]");
    this.navLinks = Array.from(this.rootEl.querySelectorAll(".nav-link[data-nav-section]"));

    this.timelineSectionEl = this.rootEl.querySelector("[data-timeline-section]");
    this.timelineBodyEl = this.rootEl.querySelector("[data-timeline-body]");
    this.timelineTrackEl = this.rootEl.querySelector("[data-timeline-track]");
    this.timelineProgressEl = this.rootEl.querySelector("[data-timeline-progress]");
    this.timelineEntries = Array.from(this.rootEl.querySelectorAll("[data-timeline-entry]"));

    const logoImg = this.rootEl.querySelector(".nav-logo-img");
    const logoWrap = this.rootEl.querySelector(".nav-logo-wrap");
    if (logoImg && logoWrap) {
      logoImg.addEventListener("error", () => {
        logoWrap.classList.add("is-fallback");
      });
    }
  }

  _mountTerminal() {
    if (!this.terminalMountEl) return;
    this.terminal = new TerminalWidget(this.terminalMountEl, {
      portfolioData: this.portfolioData,
      onNavigateSection: (sectionId) => {
        this.scrollToSection(sectionId);
      },
      onFilterSkills: (groupId) => {
        this.setActiveSkillFilter(groupId, { notify: true });
      },
      onFocusContactForm: () => {
        this.scrollToSection("contact");
        const nameInput = this.rootEl.querySelector("#name");
        setTimeout(() => nameInput?.focus?.({ preventScroll: true }), 420);
      },
      onCommandRun: () => {
        this._pulseProjector();
      },
    });
  }

  _bindEvents() {
    this.rootEl.addEventListener("click", this._onClick);
    this.contactFormEl?.addEventListener("submit", this._onContactSubmit);
    if (this.terminalStageEl && !this._prefersReducedMotion) {
      this.terminalStageEl.addEventListener("pointermove", this._onStagePointerMove);
      this.terminalStageEl.addEventListener("pointerleave", this._onStagePointerLeave);
    }
  }

  _pulseProjector() {
    if (!this.terminalStageEl) return;
    this.terminalStageEl.classList.remove("is-pulsing");
    this.terminalProjectorEl?.classList.remove("is-pulsing");
    // Force reflow so consecutive commands re-trigger the pulse smoothly
    void this.terminalStageEl.offsetWidth;
    this.terminalStageEl.classList.add("is-pulsing");
    this.terminalProjectorEl?.classList.add("is-pulsing");
    if (this._projectorPulseTimer) clearTimeout(this._projectorPulseTimer);
    this._projectorPulseTimer = setTimeout(() => {
      this.terminalStageEl?.classList.remove("is-pulsing");
      this.terminalProjectorEl?.classList.remove("is-pulsing");
    }, 380);
  }

  _handleStagePointerMove(e) {
    if (!this.terminal3dEl || this._prefersReducedMotion) return;
    const rect = this.terminal3dEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const rx = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    const ry = clamp((e.clientY - rect.top) / rect.height, 0, 1);
    const nx = rx * 2 - 1;
    const ny = ry * 2 - 1;

    const inputFocused = document.activeElement === this.terminal?.inputEl;
    const parallaxScale = 0.25 + this._terminalScroll.wake * 0.75;
    const maxY = (inputFocused ? 2.5 : 7.0) * parallaxScale;
    const maxX = (inputFocused ? 2.0 : 5.5) * parallaxScale;

    this._terminalTilt.targetY = nx * maxY;
    this._terminalTilt.targetX = -ny * maxX;

    this.terminal3dEl.style.setProperty("--mx", `${(rx * 100).toFixed(1)}%`);
    this.terminal3dEl.style.setProperty("--my", `${(ry * 100).toFixed(1)}%`);
    this.terminal3dEl.style.setProperty("--hover", "1");

    this._ensureTiltLoop();
  }

  _handleStagePointerLeave() {
    if (!this.terminal3dEl) return;
    this._terminalTilt.targetX = 0;
    this._terminalTilt.targetY = 0;
    this.terminal3dEl.style.setProperty("--hover", "0");
    this._ensureTiltLoop();
  }

  _ensureTiltLoop() {
    if (this._tiltRaf || this._prefersReducedMotion) return;
    const step = () => {
      const t = this._terminalTilt;
      t.curX += (t.targetX - t.curX) * 0.16;
      t.curY += (t.targetY - t.curY) * 0.16;

      const settled =
        Math.abs(t.targetX - t.curX) < 0.03 && Math.abs(t.targetY - t.curY) < 0.03;
      if (settled) {
        t.curX = t.targetX;
        t.curY = t.targetY;
      }

      this._applyTerminalTransform();

      if (!settled) {
        this._tiltRaf = requestAnimationFrame(step);
      } else {
        this._tiltRaf = 0;
      }
    };
    this._tiltRaf = requestAnimationFrame(step);
  }

  _applyTerminalTransform() {
    if (!this.terminal3dEl) return;
    const s = this._terminalScroll;
    const t = this._terminalTilt;
    const rotX = s.rotX + t.curX;
    const rotY = t.curY;
    this.terminal3dEl.style.transform = `translate3d(0, ${s.transY.toFixed(1)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${s.scale.toFixed(4)})`;
    this.terminal3dEl.style.opacity = s.opacity.toFixed(3);
  }

  _setContactStatus(type, message) {
    if (!this.contactStatusEl) return;
    if (!type || !message) {
      this.contactStatusEl.innerHTML = "";
      return;
    }
    const isSuccess = type === "success";
    const iconSvg = isSuccess
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
    this.contactStatusEl.innerHTML = `
      <p class="contact-alert contact-alert--${isSuccess ? "success" : "error"}">
        ${iconSvg}
        <span>${escapeHtml(message)}</span>
      </p>
    `;
  }

  _setContactLoading(loading) {
    if (this.contactSubmitBtn) {
      this.contactSubmitBtn.disabled = loading;
      this.contactSubmitBtn.classList.toggle("is-loading", loading);
    }
    if (this.contactSubmitLabel) {
      this.contactSubmitLabel.textContent = loading ? "Sending..." : "Send Message";
    }
    if (this.contactSubmitIcon) {
      this.contactSubmitIcon.classList.toggle("is-spinning", loading);
    }
  }

  _handleContactSubmit(e) {
    e.preventDefault();
    const formEl = this.contactFormEl;
    if (!formEl) return;

    if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
      this._setContactStatus(
        "error",
        "Email delivery isn't configured in this local environment. Please reach out via LinkedIn or GitHub."
      );
      return;
    }

    this._setContactLoading(true);
    this._setContactStatus("", "");

    emailjs
      .sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, formEl, EMAILJS_PUBLIC_KEY)
      .then(
        () => {
          this._setContactLoading(false);
          this._setContactStatus(
            "success",
            "Message sent successfully! Thanks for reaching out."
          );
          formEl.reset();
        },
        () => {
          this._setContactLoading(false);
          this._setContactStatus(
            "error",
            "Failed to send message. Please try again."
          );
        }
      );
  }

  _setupScrollSpy() {
    this._navSectionEls = NAV_SECTIONS.map((s) => this.rootEl.querySelector(`#${s.id}`)).filter(Boolean);
    this._updateScrollSpy();
  }

  _updateScrollSpy() {
    if (!this._navSectionEls.length) return;

    const docEl = document.documentElement;
    const atBottom =
      window.innerHeight + window.scrollY >= Math.max(docEl.scrollHeight, document.body.scrollHeight) - 24;
    if (atBottom) {
      const lastId = this._navSectionEls[this._navSectionEls.length - 1]?.id;
      if (lastId && lastId !== this.state.activeSection) {
        this._setActiveNav(lastId);
      }
      return;
    }

    const probeY = 160;
    let activeId = this._navSectionEls[0].id;
    for (const el of this._navSectionEls) {
      if (el.getBoundingClientRect().top <= probeY) {
        activeId = el.id;
      } else {
        break;
      }
    }

    if (activeId !== this.state.activeSection) {
      this._setActiveNav(activeId);
    }
  }

  _setupTimelineScroll() {
    if (!this.timelineSectionEl || !this.timelineBodyEl || !this.timelineTrackEl || !this.timelineProgressEl) {
      return;
    }

    const measure = () => {
      this._timelineHeight = this.timelineBodyEl.getBoundingClientRect().height;
      this.timelineTrackEl.style.height = `${Math.round(this._timelineHeight)}px`;
      this._updateTimelineProgress();
    };

    measure();

    if (typeof ResizeObserver !== "undefined") {
      this._timelineResizeObserver = new ResizeObserver(measure);
      this._timelineResizeObserver.observe(this.timelineBodyEl);
    }

    window.addEventListener("scroll", this._onWindowScroll, { passive: true });
    window.addEventListener("resize", this._onWindowResize, { passive: true });
  }

  _handleTimelineResize() {
    if (!this.timelineBodyEl || !this.timelineTrackEl) return;
    this._timelineHeight = this.timelineBodyEl.getBoundingClientRect().height;
    this.timelineTrackEl.style.height = `${Math.round(this._timelineHeight)}px`;
    this._scheduleTimelineUpdate();
  }

  _scheduleTimelineUpdate() {
    if (this._scrollRaf) return;
    this._scrollRaf = requestAnimationFrame(() => {
      this._scrollRaf = 0;
      this._updateNavScroll();
      this._updateTimelineProgress();
      this._updateTerminal3D();
      this._updateScrollSpy();
    });
  }

  _updateNavScroll() {
    if (!this.siteNavEl) return;
    const scrolled = (window.scrollY || window.pageYOffset || 0) > 36;
    this.siteNavEl.classList.toggle("is-scrolled", scrolled);
  }

  _updateTerminal3D() {
    if (!this.terminalSectionEl || !this.terminalStageEl || !this.terminal3dEl) return;

    const isMobile = window.innerWidth <= 768;
    if (this._prefersReducedMotion || isMobile) {
      this._terminalScroll = { rotX: 0, scale: 1, transY: 0, opacity: 1, wake: 1 };
      this._applyTerminalTransform();
      this.terminalSectionEl.style.setProperty("--wake", "1");
      this.terminalSectionEl.style.setProperty("--beam", "1");
      this.terminalSectionEl.style.setProperty("--scrub", "1");
      this.terminalSectionEl.style.setProperty("--scan-y", "1");
      this.terminalSectionEl.style.setProperty("--scan-vis", "0");
      this.terminalSectionEl.style.setProperty("--depth-1", "0px");
      this.terminalSectionEl.style.setProperty("--depth-2", "0px");
      this.terminal3dEl.classList.add("is-awake");
      if (!this._terminalAwoke) {
        this._terminalAwoke = true;
        this.terminal?.wakeUp({ instant: true });
      }
      this.terminal?.setScrollProgress?.(1);
      return;
    }

    const rect = this.terminalSectionEl.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const totalScroll = Math.max(1, this.terminalSectionEl.offsetHeight - vh);

    // Pre-warm emitter softly as section enters bottom of viewport before pinning at rect.top = 0
    const preWarm = clamp((vh * 0.45 - rect.top) / Math.max(1, vh * 0.45), 0, 1);

    // True sticky runway progress p: 0.00 -> 1.00 while pinned in viewport
    const p = clamp(-rect.top / totalScroll, 0, 1);

    // Phase 1 (0.00 -> 0.28): Beam ignition from projector lens
    const beam = clamp(Math.max(preWarm * 0.36, p / 0.28), 0, 1);

    // Phase 2 (0.14 -> 0.72): 3D unfold, laser scan materialization & solidification
    const mRaw = clamp((p - 0.14) / 0.58, 0, 1);
    const m = 1 - Math.pow(1 - mRaw, 2.15);

    // Bell-curve visibility for the upward optical scan bar while 0.04 < mRaw < 0.96
    const scanVis =
      mRaw <= 0.04 || mRaw >= 0.96
        ? 0
        : Math.sin(((mRaw - 0.04) / 0.92) * Math.PI);

    this._terminalScroll = {
      rotX: (1 - m) * 54,
      scale: 0.66 + m * 0.34,
      transY: (1 - m) * 96,
      opacity: clamp(preWarm * 0.14, 0, 0.14) + m * 0.86,
      wake: m,
    };

    const mStr = m.toFixed(3);
    const depth1 = (-(1 - m) * 26).toFixed(1);
    const depth2 = (-(1 - m) * 52).toFixed(1);

    this._applyTerminalTransform();
    this.terminalSectionEl.style.setProperty("--wake", mStr);
    this.terminalSectionEl.style.setProperty("--beam", beam.toFixed(3));
    this.terminalSectionEl.style.setProperty("--scrub", p.toFixed(3));
    this.terminalSectionEl.style.setProperty("--scan-y", mRaw.toFixed(3));
    this.terminalSectionEl.style.setProperty("--scan-vis", scanVis.toFixed(3));
    this.terminalSectionEl.style.setProperty("--depth-1", `${depth1}px`);
    this.terminalSectionEl.style.setProperty("--depth-2", `${depth2}px`);

    const isAwakeNow = m >= 0.42;
    this.terminal3dEl.classList.toggle("is-awake", isAwakeNow);
    if (isAwakeNow && !this._terminalAwoke) {
      this._terminalAwoke = true;
      this.terminal?.wakeUp({ instant: true });
    }
    this.terminal?.setScrollProgress?.(m);
  }

  _updateTimelineProgress() {
    if (!this.timelineSectionEl || !this.timelineProgressEl) return;

    const rect = this.timelineSectionEl.getBoundingClientRect();
    const vh = window.innerHeight || 800;

    // Faithful match to Framer Motion offset: ["start 15%", "end 55%"]
    const startOffset = 0.15 * vh;
    const endOffset = 0.55 * vh;
    const travelRange = Math.max(1, rect.height - (endOffset - startOffset));
    const progress = clamp((startOffset - rect.top) / travelRange, 0, 1);

    const beamHeight = progress * this._timelineHeight;
    const opacity = clamp(progress / 0.1, 0, 1);

    this.timelineProgressEl.style.height = `${beamHeight.toFixed(1)}px`;
    this.timelineProgressEl.style.opacity = opacity.toFixed(3);

    // Subtly light up each entry's marker dot once the beam reaches it
    const bodyTop = this.timelineBodyEl.getBoundingClientRect().top;
    const beamBottomViewport = bodyTop + beamHeight;
    this.timelineEntries.forEach((entry) => {
      const marker = entry.querySelector(".timeline-marker");
      const markerCenterY = marker
        ? marker.getBoundingClientRect().top + marker.getBoundingClientRect().height * 0.5
        : entry.getBoundingClientRect().top + 20;
      entry.classList.toggle("is-passed", beamBottomViewport >= markerCenterY && progress > 0.01);
    });
  }

  _setActiveNav(sectionId) {
    if (!sectionId) return;
    this.state.activeSection = sectionId;
    this.navLinks.forEach((link) => {
      const active = link.dataset.navSection === sectionId;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  _showToast(message) {
    if (!this.toastEl) return;
    this.toastEl.textContent = message;
    this.toastEl.classList.add("is-visible");
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this.toastEl?.classList.remove("is-visible");
    }, 2200);
  }

  _handleClick(e) {
    const navTrigger = e.target.closest("[data-nav-section]");
    if (navTrigger) {
      e.preventDefault();
      this.scrollToSection(navTrigger.dataset.navSection);
      return;
    }

    const skillFilterBtn = e.target.closest("[data-skill-filter]");
    if (skillFilterBtn) {
      const clicked = skillFilterBtn.dataset.skillFilter;
      const next =
        clicked !== "all" && this.state.skillFilter === clicked ? "all" : clicked;
      this.setActiveSkillFilter(next, { notify: true });
      return;
    }

    const copyBtn = e.target.closest("[data-copy-value]");
    if (copyBtn) {
      const val = copyBtn.dataset.copyValue;
      const label = copyBtn.dataset.copyLabel || "Link";
      copyTextToClipboard(val).then((ok) => {
        this._showToast(ok ? `Copied ${label} URL` : `Copy failed — ${val}`);
      });
      return;
    }

    const actionBtn = e.target.closest("[data-action]");
    if (!actionBtn) return;

    switch (actionBtn.dataset.action) {
      case "skills-reset":
        this.onResetSkillsCamera?.();
        this._showToast("Skills orbit camera reset");
        break;
      default:
        break;
    }
  }

  /* ========================================================================
     Public Contract Methods
     ======================================================================== */

  getMountNodes() {
    return {
      skillsCanvasEl: this.skillsCanvasEl,
    };
  }

  setActiveSkillFilter(groupId, { notify = false } = {}) {
    const resolved = groupId || "all";
    this.state.skillFilter = resolved;

    const tabs = this.rootEl.querySelectorAll("[data-skill-filter]");
    tabs.forEach((tab) => {
      const active = tab.dataset.skillFilter === resolved;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    if (notify) {
      this.onFilterSkills?.(resolved);
    }
  }

  setHoveredSkill(skill, pos) {
    if (!this.skillsTooltipEl || !this.skillsStageWrapEl) return;

    if (!skill || !pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.y)) {
      this.skillsTooltipEl.classList.remove("is-visible");
      this.skillsTooltipEl.setAttribute("aria-hidden", "true");
      return;
    }

    if (this.skillsTooltipDotEl) {
      this.skillsTooltipDotEl.style.background = skill.color || "#60A5FA";
    }
    if (this.skillsTooltipNameEl) {
      this.skillsTooltipNameEl.textContent = skill.name || "";
    }
    if (this.skillsTooltipCatEl) {
      this.skillsTooltipCatEl.textContent = skill.category || skill.groupId || "";
      this.skillsTooltipCatEl.style.display = skill.category || skill.groupId ? "inline" : "none";
    }

    // Make visible first so offsetWidth/offsetHeight reflect latest content
    this.skillsTooltipEl.classList.add("is-visible");
    this.skillsTooltipEl.setAttribute("aria-hidden", "false");

    const stageW = this.skillsStageWrapEl.clientWidth || 640;
    const stageH = this.skillsStageWrapEl.clientHeight || 500;
    const tipW = this.skillsTooltipEl.offsetWidth || 150;
    const tipH = this.skillsTooltipEl.offsetHeight || 34;
    const pad = 12;

    const clampedX = clamp(pos.x - tipW * 0.5, pad, Math.max(pad, stageW - tipW - pad));
    let topY = pos.y - tipH - 38;
    if (topY < pad) {
      topY = clamp(pos.y + 40, pad, Math.max(pad, stageH - tipH - pad));
    }

    this.skillsTooltipEl.style.transform = `translate3d(${Math.round(clampedX)}px, ${Math.round(topY)}px, 0)`;
  }

  scrollToSection(sectionId) {
    if (!sectionId) return;
    const cleanId = String(sectionId).replace(/^#/, "");
    const target = this.rootEl.querySelector(`#${cleanId}`);
    if (!target) return;

    this._setActiveNav(cleanId);

    // When jumping directly to the sticky #terminal runway on desktop, land at the materialized state (p ≈ 0.80)
    if (
      cleanId === "terminal" &&
      window.innerWidth > 768 &&
      !this._prefersReducedMotion
    ) {
      const sectionTop = window.scrollY + target.getBoundingClientRect().top;
      const totalScroll = Math.max(0, target.offsetHeight - window.innerHeight);
      if (totalScroll > 40) {
        window.scrollTo({
          top: Math.round(sectionTop + totalScroll * 0.8),
          behavior: "smooth",
        });
        return;
      }
    }

    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  dispose() {
    if (this._toastTimer) clearTimeout(this._toastTimer);
    if (this._projectorPulseTimer) clearTimeout(this._projectorPulseTimer);
    if (this._scrollRaf) cancelAnimationFrame(this._scrollRaf);
    if (this._tiltRaf) cancelAnimationFrame(this._tiltRaf);
    this._timelineResizeObserver?.disconnect();
    window.removeEventListener("scroll", this._onWindowScroll);
    window.removeEventListener("resize", this._onWindowResize);
    this.rootEl?.removeEventListener("click", this._onClick);
    this.contactFormEl?.removeEventListener("submit", this._onContactSubmit);
    this.terminalStageEl?.removeEventListener("pointermove", this._onStagePointerMove);
    this.terminalStageEl?.removeEventListener("pointerleave", this._onStagePointerLeave);
    this.terminal?.dispose?.();
    if (this.rootEl) this.rootEl.innerHTML = "";
  }
}
