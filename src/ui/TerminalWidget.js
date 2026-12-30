/**
 * Understated Developer Shell (~/jason-wu) embedded inside #contact.
 * Supports: help, whoami, ls [projects|experience|skills], cat <id>,
 * goto <about|experience|projects|skills|contact>,
 * filter <all|languages|frameworks|databases|tools>, links, clear.
 * Includes Up/Down command history and contextual Tab autocomplete.
 */

import { escapeHtml } from "./sections.js";

const COMMAND_LIST = [
  "help",
  "whoami",
  "ls",
  "cat",
  "goto",
  "cd",
  "filter",
  "links",
  "clear",
];

const SECTION_ALIASES = {
  about: "about",
  home: "about",
  experience: "experience",
  exp: "experience",
  projects: "projects",
  proj: "projects",
  skills: "skills",
  stack: "skills",
  contact: "contact",
};

const CANONICAL_SECTIONS = [
  "about",
  "experience",
  "projects",
  "skills",
  "contact",
];

export class TerminalWidget {
  constructor(
    mountEl,
    {
      portfolioData,
      onNavigateSection,
      onFilterSkills,
    } = {}
  ) {
    this.mountEl = mountEl;
    this.portfolioData = portfolioData || {};
    this.onNavigateSection = onNavigateSection || null;
    this.onFilterSkills = onFilterSkills || null;

    this.history = [];
    this.historyIndex = -1;
    this.draftInput = "";

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onContainerClick = this._handleContainerClick.bind(this);

    this._render();
    this._printBanner();
  }

  _render() {
    this.mountEl.innerHTML = `
      <div class="cli-terminal" role="region" aria-label="Interactive Developer Shell">
        <div class="cli-terminal-header">
          <div class="cli-terminal-title-group">
            <span class="cli-dots" aria-hidden="true">
              <span></span><span></span><span></span>
            </span>
            <span class="cli-terminal-title">~/jason-wu</span>
          </div>
          <div class="cli-quick-pills">
            <button type="button" class="cli-quick-pill" data-cli-run="whoami">whoami</button>
            <button type="button" class="cli-quick-pill" data-cli-run="ls projects">ls projects</button>
            <button type="button" class="cli-quick-pill" data-cli-run="help">help</button>
          </div>
        </div>

        <div class="cli-terminal-output" aria-live="polite"></div>

        <div class="cli-terminal-input-row">
          <span class="cli-prompt">~/jason-wu<span class="cli-prompt-symbol">$</span></span>
          <input
            type="text"
            class="cli-input"
            autocomplete="off"
            autocorrect="off"
            autocapitalize="off"
            spellcheck="false"
            placeholder="type 'help', 'whoami', or 'filter languages'..."
            aria-label="Terminal command input"
          />
        </div>
      </div>
    `;

    this.rootEl = this.mountEl.querySelector(".cli-terminal");
    this.outputEl = this.mountEl.querySelector(".cli-terminal-output");
    this.inputEl = this.mountEl.querySelector(".cli-input");

    this.inputEl.addEventListener("keydown", this._onKeyDown);
    this.rootEl.addEventListener("click", this._onContainerClick);
  }

  _printBanner() {
    this._appendLine("Jason Wu — Developer Shell", "system");
    this._appendLine("Type 'help' for commands · Tab to autocomplete · Up/Down for history.", "muted");
  }

  focus() {
    this.inputEl?.focus();
  }

  _handleContainerClick(e) {
    const quickBtn = e.target.closest("[data-cli-run]");
    if (quickBtn) {
      this.runCommand(quickBtn.dataset.cliRun);
      this.inputEl?.focus();
      return;
    }
    if (e.target.closest("a") || e.target.closest("button")) return;
    const sel = window.getSelection?.();
    if (sel && sel.toString().length > 0) return;
    this.inputEl?.focus();
  }

  _handleKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      const raw = this.inputEl.value;
      this.inputEl.value = "";
      this.historyIndex = -1;
      this.draftInput = "";
      this.runCommand(raw);
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (this.history.length === 0) return;
      if (this.historyIndex === -1) {
        this.draftInput = this.inputEl.value;
        this.historyIndex = this.history.length - 1;
      } else if (this.historyIndex > 0) {
        this.historyIndex -= 1;
      }
      this.inputEl.value = this.history[this.historyIndex] ?? "";
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (this.historyIndex === -1) return;
      if (this.historyIndex < this.history.length - 1) {
        this.historyIndex += 1;
        this.inputEl.value = this.history[this.historyIndex] ?? "";
      } else {
        this.historyIndex = -1;
        this.inputEl.value = this.draftInput;
      }
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      this._autocomplete();
    }
  }

  _getAutocompleteCandidates(tokens, endsWithSpace) {
    const projectIds = (this.portfolioData.PROJECTS || []).map((p) => p.id);
    const expIds = (this.portfolioData.EXPERIENCES || []).map((x) => x.id);
    const skillGroups = ["all", ...(this.portfolioData.SKILL_GROUPS || []).map((g) => g.id)];

    if (tokens.length === 0 || (tokens.length === 1 && !endsWithSpace)) {
      return { prefix: tokens[0] || "", pool: COMMAND_LIST, base: "" };
    }

    const cmd = tokens[0].toLowerCase();
    const arg = endsWithSpace ? "" : tokens[1] || "";
    const base = `${tokens[0]} `;

    if (cmd === "goto" || cmd === "cd") {
      return { prefix: arg, pool: CANONICAL_SECTIONS, base };
    }
    if (cmd === "ls") {
      return { prefix: arg, pool: ["projects", "experience", "skills"], base };
    }
    if (cmd === "filter") {
      return { prefix: arg, pool: skillGroups, base };
    }
    if (cmd === "cat") {
      return { prefix: arg, pool: [...projectIds, ...expIds, "profile"], base };
    }
    return { prefix: arg, pool: [], base };
  }

  _autocomplete() {
    const raw = this.inputEl.value;
    const endsWithSpace = /\s$/.test(raw);
    const tokens = raw.trim().split(/\s+/).filter(Boolean);
    const { prefix, pool, base } = this._getAutocompleteCandidates(tokens, endsWithSpace);

    if (!pool.length) return;

    const lowerPrefix = prefix.toLowerCase();
    const matches = pool.filter((item) => item.toLowerCase().startsWith(lowerPrefix));

    if (matches.length === 1) {
      this.inputEl.value = `${base}${matches[0]}${base === "" ? " " : ""}`;
    } else if (matches.length > 1) {
      let common = matches[0];
      for (let i = 1; i < matches.length; i += 1) {
        while (common && !matches[i].toLowerCase().startsWith(common.toLowerCase())) {
          common = common.slice(0, -1);
        }
      }
      if (common.length > prefix.length) {
        this.inputEl.value = `${base}${common}`;
      } else {
        this._appendLine(matches.join("   "), "muted");
      }
    }
  }

  runCommand(rawInput) {
    const trimmed = String(rawInput || "").trim();
    this._appendCommandEcho(trimmed);
    if (!trimmed) return;

    if (this.history[this.history.length - 1] !== trimmed) {
      this.history.push(trimmed);
      if (this.history.length > 50) this.history.shift();
    }

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    switch (cmd) {
      case "help":
      case "?":
        this._cmdHelp();
        break;
      case "whoami":
        this._cmdWhoami();
        break;
      case "ls":
        this._cmdLs(args);
        break;
      case "cat":
        this._cmdCat(args);
        break;
      case "goto":
      case "cd":
        this._cmdGoto(args);
        break;
      case "filter":
        this._cmdFilter(args);
        break;
      case "links":
        this._cmdLinks();
        break;
      case "clear":
      case "cls":
        this.outputEl.innerHTML = "";
        break;
      default:
        this._appendLine(`command not found: ${cmd}. Type 'help' for available commands.`, "error");
        break;
    }
  }

  _cmdHelp() {
    const lines = [
      "Available commands:",
      "  whoami                               Show profile and education",
      "  ls [projects|experience|skills]      List sections or entries",
      "  cat <id>                             Print project or experience details",
      "  goto <section>                       Scroll to about|experience|projects|skills|contact",
      "  filter <all|languages|frameworks|databases|tools>  Filter 3D skills orbit",
      "  links                                Show GitHub, LinkedIn, and jw7914.com URLs",
      "  clear                                Clear terminal output",
    ];
    lines.forEach((line, idx) => this._appendLine(line, idx === 0 ? "system" : "default"));
  }

  _cmdWhoami() {
    const p = this.portfolioData.PROFILE || {};
    this._appendLine(`${p.name || "Jason Wu"} (${p.handle || "jw7914"})`, "system");
    this._appendLine(`${p.role || "Software Engineer @ Google"} · ${p.location || "San Francisco Bay Area"}`, "accent");
    this._appendLine(
      `${p.school || "NYU Tandon School of Engineering"} — ${p.degree || "B.S. in Computer Science · Minor in Cybersecurity"}`,
      "default"
    );
    if (p.bio) this._appendLine(p.bio, "muted");
  }

  _cmdLs(args) {
    const target = (args[0] || "").toLowerCase();
    if (!target) {
      this._appendLine(CANONICAL_SECTIONS.map((s) => `${s}/`).join("   "), "system");
      this._appendLine("Try: 'ls projects', 'ls experience', or 'ls skills'.", "muted");
      return;
    }

    if (target === "projects" || target === "proj") {
      (this.portfolioData.PROJECTS || []).forEach((p) => {
        const tags = (p.tags || []).slice(0, 3).join(", ");
        this._appendLine(`  ${p.id.padEnd(20)} [${p.categoryLabel}]  ${tags}`, "default");
      });
      this._appendLine("Run 'cat <project-id>' for full description and link.", "muted");
      return;
    }

    if (target === "experience" || target === "exp") {
      (this.portfolioData.EXPERIENCES || []).forEach((e) => {
        this._appendLine(`  ${e.id.padEnd(18)} ${e.role} @ ${e.company} (${e.date})`, "default");
      });
      return;
    }

    if (target === "skills") {
      const groupFilter = (args[1] || "").toLowerCase();
      const groups = this.portfolioData.SKILL_GROUPS || [];
      const filtered = groupFilter
        ? groups.filter((g) => g.id.toLowerCase() === groupFilter)
        : groups;
      if (!filtered.length) {
        this._appendLine(`Unknown group '${groupFilter}'. Try: languages, frameworks, databases, tools.`, "error");
        return;
      }
      filtered.forEach((g) => {
        const list = (g.skills || []).map((s) => s.name).join(", ");
        this._appendLine(`  ${g.category}: ${list}`, "default");
      });
      return;
    }

    this._appendLine(`ls: cannot access '${target}': No such directory`, "error");
  }

  _cmdCat(args) {
    const query = (args[0] || "").toLowerCase();
    if (!query) {
      this._appendLine("Usage: cat <project-id|experience-id|profile>", "error");
      return;
    }

    if (query === "profile" || query === "about") {
      this._cmdWhoami();
      return;
    }

    const proj = (this.portfolioData.PROJECTS || []).find(
      (p) =>
        p.id.toLowerCase() === query ||
        (p.shortTitle && p.shortTitle.toLowerCase() === query)
    );
    if (proj) {
      this._appendLine(`${proj.title} [${proj.categoryLabel}]`, "system");
      this._appendLine(proj.description || proj.summary || "", "default");
      this._appendLine(`Stack: ${(proj.tags || []).join(" · ")}`, "muted");
      if (proj.link) {
        this._appendHtmlLine(
          `Link:  <a class="term-link" href="${escapeHtml(proj.link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(proj.link)}</a>`
        );
      }
      return;
    }

    const exp = (this.portfolioData.EXPERIENCES || []).find((e) => e.id.toLowerCase() === query);
    if (exp) {
      this._appendLine(`${exp.role} — ${exp.company}`, "system");
      this._appendLine(`Dates: ${exp.date} | Tags: ${(exp.tags || []).join(", ")}`, "muted");
      (exp.bullets || []).forEach((b) => this._appendLine(`  • ${b}`, "default"));
      return;
    }

    this._appendLine(`cat: ${query}: Not found. Run 'ls projects' or 'ls experience'.`, "error");
  }

  _cmdGoto(args) {
    const raw = (args[0] || "").toLowerCase();
    const section = SECTION_ALIASES[raw];
    if (!section) {
      this._appendLine(`Usage: goto <${CANONICAL_SECTIONS.join("|")}>`, "error");
      return;
    }
    this.onNavigateSection?.(section);
    this._appendLine(`Scrolling to #${section}...`, "accent");
  }

  _cmdFilter(args) {
    const group = (args[0] || "all").toLowerCase();
    const valid = new Set(["all", ...(this.portfolioData.SKILL_GROUPS || []).map((g) => g.id)]);
    if (!valid.has(group)) {
      this._appendLine(`Usage: filter <${Array.from(valid).join("|")}>`, "error");
      return;
    }
    this.onFilterSkills?.(group);
    this.onNavigateSection?.("skills");
    this._appendLine(`Filtered skills to '${group}' → #skills`, "accent");
  }

  _cmdLinks() {
    const p = this.portfolioData.PROFILE || {};
    const links = [
      { label: "GitHub   ", url: p.githubUrl || "https://github.com/jw7914" },
      { label: "LinkedIn ", url: p.linkedinUrl || "https://www.linkedin.com/in/jason-wu-jw7914/" },
      { label: "Portfolio", url: p.portfolioUrl || "https://jw7914.com" },
    ];
    links.forEach(({ label, url }) => {
      this._appendHtmlLine(
        `${escapeHtml(label)} → <a class="term-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a>`
      );
    });
  }

  _appendCommandEcho(cmdText) {
    const div = document.createElement("div");
    div.className = "term-line term-line--cmd";
    div.innerHTML = `<span class="term-prompt-tag">~/jason-wu $</span>${escapeHtml(cmdText)}`;
    this.outputEl.appendChild(div);
    this._scrollToBottom();
  }

  _appendLine(text, variant = "default") {
    const div = document.createElement("div");
    div.className = `term-line${variant !== "default" ? ` term-line--${variant}` : ""}`;
    div.textContent = text;
    this.outputEl.appendChild(div);
    this._scrollToBottom();
  }

  _appendHtmlLine(html, variant = "default") {
    const div = document.createElement("div");
    div.className = `term-line${variant !== "default" ? ` term-line--${variant}` : ""}`;
    div.innerHTML = html;
    this.outputEl.appendChild(div);
    this._scrollToBottom();
  }

  _scrollToBottom() {
    if (this.outputEl) {
      this.outputEl.scrollTop = this.outputEl.scrollHeight;
    }
  }

  dispose() {
    this.inputEl?.removeEventListener("keydown", this._onKeyDown);
    this.rootEl?.removeEventListener("click", this._onContainerClick);
    if (this.mountEl) this.mountEl.innerHTML = "";
  }
}
