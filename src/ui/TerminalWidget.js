/**
 * Interactive Virtual Unix Filesystem Shell (guest@jw7914.com) inside #contact.
 * Features an authentic Unix MOTD (live env + live ping), virtual home directory
 * (/home/guest: contact, repos.sh, github.txt, linkedin.txt, README.md), real Unix
 * commands (ls, cat, open/xdg-open, ./contact, ./repos.sh, pwd, whoami, id, uname,
 * echo, copy/pbcopy + pipe support), inline EmailJS composer, history, and smart
 * command + filename Tab autocomplete.
 */

import emailjs from "@emailjs/browser";
import { escapeHtml } from "./sections.js";

const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const COMMAND_LIST = [
  "ls",
  "cat",
  "open",
  "xdg-open",
  "./contact",
  "./repos.sh",
  "copy",
  "pwd",
  "whoami",
  "id",
  "uname",
  "echo",
  "time",
  "ping",
  "env",
  "focus",
  "help",
  "clear",
];

async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function formatLastLogin(date) {
  try {
    const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date);
    const month = new Intl.DateTimeFormat("en-US", { month: "short" }).format(date);
    const day = String(date.getDate()).padStart(2, " ");
    const time = new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).format(date);
    return `${weekday} ${month} ${day} ${time}`;
  } catch {
    return date.toUTCString();
  }
}

function formatClock(date, timeZone) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      timeZoneName: "short",
    }).format(date);
  } catch {
    return date.toLocaleTimeString();
  }
}

function getTimeZoneOffsetMinutes(date, timeZone) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date);
    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    const asUtc = Date.UTC(
      Number(map.year),
      Number(map.month) - 1,
      Number(map.day),
      Number(map.hour),
      Number(map.minute),
      Number(map.second)
    );
    return Math.round((asUtc - date.getTime()) / 60000);
  } catch {
    return 0;
  }
}

function describeOffsetFromSF(date) {
  const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Local";
  const sfOffset = getTimeZoneOffsetMinutes(date, "America/Los_Angeles");
  const localOffset = -date.getTimezoneOffset();
  const diffHours = Math.round(((localOffset - sfOffset) / 60) * 10) / 10;

  if (Math.abs(diffHours) < 0.05) {
    return `same timezone as Jason (${localTz})`;
  }
  const absH = Math.abs(diffHours);
  const label = `${absH}h ${diffHours > 0 ? "ahead of" : "behind"} Jason`;
  return `${label} (${localTz})`;
}

function formatRelativeTime(isoString) {
  if (!isoString) return "";
  const ts = Date.parse(isoString);
  if (!Number.isFinite(ts)) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  const diffMo = Math.floor(diffDay / 30);
  if (diffMo < 12) return `${diffMo}mo ago`;
  return `${Math.floor(diffMo / 12)}y ago`;
}

function probeWebGLInfo() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return { version: "Unavailable", renderer: "None" };
    const version = gl instanceof WebGL2RenderingContext ? "WebGL2" : "WebGL1";
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = dbg
      ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)
      : gl.getParameter(gl.RENDERER);
    gl.getExtension("WEBGL_lose_context")?.loseContext?.();
    return { version, renderer: String(renderer || "Hardware/Software GPU") };
  } catch {
    return { version: "Unavailable", renderer: "Unknown" };
  }
}

export class TerminalWidget {
  constructor(
    mountEl,
    {
      portfolioData,
      onNavigateSection,
      onFilterSkills,
      onCommandRun,
    } = {}
  ) {
    this.mountEl = mountEl;
    this.portfolioData = portfolioData || {};
    this.onNavigateSection = onNavigateSection || null;
    this.onFilterSkills = onFilterSkills || null;
    this.onCommandRun = onCommandRun || null;

    this.history = [];
    this.historyIndex = -1;
    this.draftInput = "";
    this._awake = false;
    this._userInteracted = false;
    this._bootLines = [];
    this._composer = null;
    this._disposed = false;
    this._wakeTimers = [];
    this._ghCache = null;
    this._ghPromise = null;

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onFormSubmit = (e) => e.preventDefault();
    this._onContainerClick = this._handleContainerClick.bind(this);
    this._onInputFocus = () => this.wakeUp({ instant: true });

    this._render();
    this._printStandby();
  }

  _getFiles() {
    const p = this.portfolioData.PROFILE || {};
    const handle = p.handle || "jw7914";
    const ghUrl = p.githubUrl || "https://github.com/jw7914";
    const liUrl = p.linkedinUrl || "https://www.linkedin.com/in/jw7914/";
    const readmeText =
      "jw7914.com — run ./contact to send a message, cat/open *.txt for links, or ./repos.sh for GitHub activity.";
    const reposScript = [
      "#!/usr/bin/env sh",
      `# Fetch latest public GitHub repositories for @${handle}`,
      `curl -s "https://api.github.com/users/${handle}/repos?sort=updated&per_page=5"`,
    ].join("\n");
    const profileText = [
      'export PATH="$HOME/bin:/usr/local/bin:/usr/bin:/bin"',
      'export PS1="guest@jw7914.com:~ $ "',
    ].join("\n");

    return [
      {
        name: "contact",
        type: "exec",
        perms: "-rwxr-xr-x",
        links: 1,
        owner: "jasonwu",
        group: "staff",
        size: 16384,
        mtime: "Jun  1 09:00",
        binary: true,
        runCmd: "./contact",
      },
      {
        name: "repos.sh",
        type: "exec",
        perms: "-rwxr-xr-x",
        links: 1,
        owner: "jasonwu",
        group: "staff",
        size: reposScript.length + 1,
        mtime: "Jun  1 09:00",
        text: reposScript,
        runCmd: "./repos.sh",
      },
      {
        name: "github.txt",
        type: "file",
        perms: "-rw-r--r--",
        links: 1,
        owner: "jasonwu",
        group: "staff",
        size: ghUrl.length + 1,
        mtime: "Jun  1 09:00",
        url: ghUrl,
        text: ghUrl,
        runCmd: "cat github.txt",
      },
      {
        name: "linkedin.txt",
        type: "file",
        perms: "-rw-r--r--",
        links: 1,
        owner: "jasonwu",
        group: "staff",
        size: liUrl.length + 1,
        mtime: "Jun  1 09:00",
        url: liUrl,
        text: liUrl,
        runCmd: "cat linkedin.txt",
      },
      {
        name: "README.md",
        type: "file",
        perms: "-rw-r--r--",
        links: 1,
        owner: "jasonwu",
        group: "staff",
        size: readmeText.length + 1,
        mtime: "Jun  1 09:00",
        text: readmeText,
        runCmd: "cat README.md",
      },
      {
        name: ".profile",
        type: "file",
        hidden: true,
        perms: "-rw-r--r--",
        links: 1,
        owner: "jasonwu",
        group: "staff",
        size: profileText.length + 1,
        mtime: "Jun  1 09:00",
        text: profileText,
        runCmd: "cat .profile",
      },
    ];
  }

  _normalizePath(raw) {
    let s = String(raw || "").trim();
    if (s.startsWith("/home/guest/")) s = s.slice("/home/guest/".length);
    else if (s.startsWith("~/")) s = s.slice(2);
    else if (s.startsWith("./")) s = s.slice(2);
    return s;
  }

  _resolveFile(raw, { allowShorthand = false } = {}) {
    const name = this._normalizePath(raw);
    const files = this._getFiles();
    let match = files.find((f) => f.name === name);
    if (!match && allowShorthand) {
      const lower = name.toLowerCase();
      if (lower === "github") match = files.find((f) => f.name === "github.txt");
      else if (lower === "linkedin") match = files.find((f) => f.name === "linkedin.txt");
      else if (lower === "readme") match = files.find((f) => f.name === "README.md");
      else if (lower === "repos") match = files.find((f) => f.name === "repos.sh");
    }
    return match || null;
  }

  _render() {
    this.mountEl.innerHTML = `
      <div class="cli-terminal" role="region" aria-label="Interactive Developer Shell">
        <div class="cli-terminal-header">
          <span class="cli-dots" aria-hidden="true">
            <span></span><span></span><span></span>
          </span>
          <span class="cli-terminal-title">guest@jw7914.com</span>
          <span class="cli-header-spacer" aria-hidden="true"></span>
        </div>

        <div class="cli-screen" data-terminal-screen>
          <div class="cli-output" data-terminal-output aria-live="polite"></div>

          <form class="cli-prompt-line" data-terminal-form>
            <label class="cli-prompt" for="cli-input" data-terminal-prompt><span class="cli-prompt-user">guest@jw7914.com</span>:<span class="cli-prompt-dir">~</span> <span class="cli-prompt-symbol">$</span></label>
            <input
              id="cli-input"
              type="text"
              class="cli-input"
              autocomplete="off"
              autocorrect="off"
              autocapitalize="off"
              spellcheck="false"
              aria-label="Terminal command input"
            />
          </form>
        </div>
      </div>
    `;

    this.rootEl = this.mountEl.querySelector(".cli-terminal");
    this.screenEl = this.mountEl.querySelector("[data-terminal-screen]");
    this.outputEl = this.mountEl.querySelector("[data-terminal-output]");
    this.formEl = this.mountEl.querySelector("[data-terminal-form]");
    this.promptEl = this.mountEl.querySelector("[data-terminal-prompt]");
    this.inputEl = this.mountEl.querySelector("#cli-input");

    this.formEl.addEventListener("submit", this._onFormSubmit);
    this.inputEl.addEventListener("keydown", this._onKeyDown);
    this.inputEl.addEventListener("focus", this._onInputFocus);
    this.rootEl.addEventListener("click", this._onContainerClick);
  }

  _printStandby() {
    this._appendLine("Last login: waiting for optical lock on ttys001 — jw7914.com", "muted");
  }

  _clearWakeTimers() {
    this._wakeTimers.forEach((id) => clearTimeout(id));
    this._wakeTimers = [];
  }

  async _fetchGitHubData() {
    if (this._ghCache) return this._ghCache;
    if (this._ghPromise) return this._ghPromise;

    const handle = this.portfolioData?.PROFILE?.handle || "jw7914";
    this._ghPromise = (async () => {
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 4500) : null;
      try {
        const opts = controller ? { signal: controller.signal } : {};
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${encodeURIComponent(handle)}`, opts),
          fetch(
            `https://api.github.com/users/${encodeURIComponent(handle)}/repos?sort=updated&per_page=5`,
            opts
          ),
        ]);

        if (!userRes.ok || !reposRes.ok) {
          return { ok: false, status: userRes.ok ? reposRes.status : userRes.status };
        }

        const [user, repos] = await Promise.all([userRes.json(), reposRes.json()]);
        const result = {
          ok: true,
          publicRepos: Number(user?.public_repos) || (Array.isArray(repos) ? repos.length : 0),
          repos: Array.isArray(repos) ? repos.slice(0, 5) : [],
        };
        this._ghCache = result;
        return result;
      } catch {
        return { ok: false, status: 0 };
      } finally {
        if (timer) clearTimeout(timer);
        this._ghPromise = null;
      }
    })();

    return this._ghPromise;
  }

  renderDefaultView() {
    if (!this.outputEl) return;
    this.outputEl.innerHTML = "";
    this._bootLines = [];

    const now = new Date();
    const gpu = probeWebGLInfo();
    const sfClock = formatClock(now, "America/Los_Angeles");
    const offsetText = describeOffsetFromSF(now);
    const origin = window.location.origin;

    const loginLine = this._appendLine(
      `Last login: ${formatLastLogin(now)} on ttys001 — jw7914.com`,
      "muted"
    );

    const hostLine = this._appendLine(
      `  host      San Francisco, CA · ${sfClock} (${offsetText})`,
      "system"
    );

    const clientLine = this._appendLine(
      `  client    ${window.innerWidth}×${window.innerHeight} @ ${window.devicePixelRatio || 1}x · ${gpu.version} (${gpu.renderer})`,
      "default"
    );

    const latencyLine = this._appendLine(
      `  latency   probing ${origin} ...`,
      "muted"
    );

    const cmdWord = (c) =>
      `<button type="button" class="term-cmd-link" data-cli-run="${escapeHtml(c)}">${escapeHtml(c)}</button>`;

    const hintLine = this._appendHtmlLine(
      `Type ${cmdWord("help")} for commands.`,
      "muted"
    );

    this._bootLines = [loginLine, hostLine, clientLine, latencyLine, hintLine];

    // Live non-blocking HTTP HEAD ping updating latencyLine in place
    const probeUrl = `${origin}/logo.svg`;
    (async () => {
      const samples = [];
      for (let i = 1; i <= 3; i += 1) {
        const t0 = performance.now();
        try {
          const res = await fetch(`${probeUrl}?t=${Date.now()}-${i}`, {
            method: "HEAD",
            cache: "no-store",
          });
          if (res.ok || res.status < 500) {
            samples.push(Math.max(0.1, performance.now() - t0));
          }
        } catch {
          // Ignore individual probe failure
        }
      }
      if (this._disposed || !latencyLine || !latencyLine.isConnected) return;
      if (samples.length) {
        const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
        const min = Math.min(...samples);
        const max = Math.max(...samples);
        latencyLine.className = "term-line term-line--accent";
        latencyLine.textContent = `  latency   ${avg.toFixed(1)} ms avg to ${origin} (min ${min.toFixed(1)} / max ${max.toFixed(1)} ms)`;
      } else {
        latencyLine.className = "term-line term-line--muted";
        latencyLine.textContent = `  latency   live probe unavailable (${origin})`;
      }
      this._scrollToBottom();
    })();
  }

  wakeUp() {
    if (this._awake) return;
    this._awake = true;
    this.rootEl?.classList.add("is-awake");
    this.renderDefaultView();
  }

  setScrollProgress(m) {
    if (!this.rootEl) return;
    if (this._userInteracted) {
      this.rootEl.classList.add("is-awake");
      this._bootLines.forEach((el) => {
        if (el) el.style.opacity = "1";
      });
      if (this.formEl) this.formEl.style.opacity = "1";
      return;
    }

    this.rootEl.classList.toggle("is-awake", m >= 0.42);
    if (!this._awake) return;

    const reveal = (threshold) => Math.min(1, Math.max(0, (m - threshold) / 0.14));
    const thresholds = [0.36, 0.43, 0.50, 0.57, 0.65];
    this._bootLines.forEach((el, idx) => {
      if (el) el.style.opacity = reveal(thresholds[idx] ?? 0.65).toFixed(3);
    });
    if (this.formEl) {
      this.formEl.style.opacity = reveal(0.68).toFixed(3);
    }
  }

  focus() {
    this._userInteracted = true;
    this.inputEl?.focus();
  }

  _handleContainerClick(e) {
    this._userInteracted = true;
    if (!this._awake) {
      this.wakeUp({ instant: true });
    }
    this.setScrollProgress(1);
    const quickBtn = e.target.closest("[data-cli-run]");
    if (quickBtn) {
      if (this._composer) {
        this._composer = null;
        this._setNormalPrompt();
      }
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
    if (this._composer?.sending) {
      e.preventDefault();
      return;
    }

    if (
      this._composer &&
      (e.key === "Escape" || (e.ctrlKey && e.key.toLowerCase() === "c"))
    ) {
      e.preventDefault();
      this.inputEl.value = "";
      this._cancelComposer();
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      this._composer = null;
      this._setNormalPrompt();
      this.renderDefaultView();
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      const raw = this.inputEl.value;
      this.inputEl.value = "";
      this.historyIndex = -1;
      this.draftInput = "";
      if (this._composer) {
        this._handleComposerInput(raw);
      } else {
        this.runCommand(raw);
      }
      return;
    }

    if (this._composer) {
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
    const visibleFiles = this._getFiles()
      .filter((f) => !f.hidden)
      .map((f) => f.name);
    const skillGroups = ["all", ...(this.portfolioData.SKILL_GROUPS || []).map((g) => g.id)];

    if (tokens.length === 0 || (tokens.length === 1 && !endsWithSpace)) {
      return { prefix: tokens[0] || "", pool: COMMAND_LIST, base: "", isFile: false };
    }

    const cmd = tokens[0].toLowerCase();
    const arg = endsWithSpace ? "" : tokens[tokens.length - 1] || "";
    const leadingTokens = endsWithSpace ? tokens : tokens.slice(0, -1);
    const base = `${leadingTokens.join(" ")} `;

    if (["cat", "ls", "open", "xdg-open", "copy", "pbcopy", "sh", "bash"].includes(cmd)) {
      const dotSlash = arg.startsWith("./");
      const pool = visibleFiles.map((name) => (dotSlash ? `./${name}` : name));
      return { prefix: arg, pool, base, isFile: true };
    }
    if (cmd === "focus") {
      return { prefix: arg, pool: skillGroups, base, isFile: false };
    }
    return { prefix: arg, pool: [], base, isFile: false };
  }

  _autocomplete() {
    const raw = this.inputEl.value;
    const endsWithSpace = /\s$/.test(raw);
    const tokens = raw.trim().split(/\s+/).filter(Boolean);
    const { prefix, pool, base, isFile } = this._getAutocompleteCandidates(tokens, endsWithSpace);

    if (!pool.length) return;

    const lowerPrefix = prefix.toLowerCase();
    const matches = pool.filter((item) => item.toLowerCase().startsWith(lowerPrefix));

    if (matches.length === 1) {
      const addTrailingSpace = base === "" && !matches[0].startsWith("./");
      this.inputEl.value = `${base}${matches[0]}${addTrailingSpace ? " " : ""}`;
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
        this._appendLine(matches.join("   "), isFile ? "default" : "muted");
      }
    }
  }

  _setNormalPrompt() {
    if (this.promptEl) {
      this.promptEl.innerHTML = `<span class="cli-prompt-user">guest@jw7914.com</span>:<span class="cli-prompt-dir">~</span> <span class="cli-prompt-symbol">$</span>`;
    }
    if (this.inputEl) {
      this.inputEl.disabled = false;
      this.inputEl.placeholder = "";
    }
  }

  _setComposerPrompt(label, placeholder) {
    if (this.promptEl) {
      this.promptEl.innerHTML = `<span class="cli-prompt-step">${escapeHtml(label)}</span>`;
    }
    if (this.inputEl) {
      this.inputEl.placeholder = placeholder;
      this.inputEl.focus();
    }
    this._scrollToBottom();
  }

  _startComposer() {
    this._composer = {
      step: "name",
      data: { name: "", email: "", message: "" },
      sending: false,
    };
    this._appendLine("Compose message to Jason Wu (Esc or Ctrl+C to cancel)", "muted");
    this._setComposerPrompt("  name:", "Your name");
  }

  _cancelComposer() {
    if (!this._composer) return;
    this._composer = null;
    this._appendLine("  cancelled.", "muted");
    this._setNormalPrompt();
    this.inputEl?.focus();
  }

  _handleComposerInput(rawInput) {
    const comp = this._composer;
    if (!comp || comp.sending) return;

    const val = String(rawInput || "").trim();
    if (val.toLowerCase() === "cancel" || val === ":q") {
      this._cancelComposer();
      return;
    }

    if (comp.step === "name") {
      if (!val) {
        this._appendLine("  name cannot be empty.", "error");
        return;
      }
      this._appendLine(`  name: ${val}`, "cmd");
      comp.data.name = val;
      comp.step = "email";
      this._setComposerPrompt("  email:", "you@example.com");
      return;
    }

    if (comp.step === "email") {
      this._appendLine(`  email: ${val}`, "cmd");
      if (!EMAIL_RE.test(val)) {
        this._appendLine("  invalid email address — try e.g. you@example.com", "error");
        return;
      }
      comp.data.email = val;
      comp.step = "message";
      this._setComposerPrompt("  message:", "Write your message...");
      return;
    }

    if (comp.step === "message") {
      if (!val) {
        this._appendLine("  message cannot be empty.", "error");
        return;
      }
      this._appendLine(`  message: ${val}`, "cmd");
      comp.data.message = val;
      comp.step = "confirm";
      this._setComposerPrompt("  send message? [Y/n]:", "Y/n");
      return;
    }

    if (comp.step === "confirm") {
      const lower = val.toLowerCase();
      if (lower === "" || lower === "y" || lower === "yes") {
        this._appendLine("  send message? [Y/n]: y", "cmd");
        this._transmitEmail();
        return;
      }
      if (lower === "n" || lower === "no") {
        this._appendLine("  send message? [Y/n]: n", "cmd");
        this._cancelComposer();
        return;
      }
      this._appendLine("  please enter y to send or n to cancel.", "error");
    }
  }

  async _transmitEmail() {
    const comp = this._composer;
    if (!comp) return;
    comp.sending = true;
    if (this.inputEl) this.inputEl.disabled = true;

    const statusLine = this._appendLine("  transmitting via emailjs ...", "muted");

    if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
      if (!this._disposed && statusLine) {
        statusLine.className = "term-line term-line--error";
        statusLine.textContent =
          "  ✗ Email delivery isn't configured locally — try 'open linkedin.txt' or 'open github.txt'.";
      }
      this._composer = null;
      this._setNormalPrompt();
      this.inputEl?.focus();
      return;
    }

    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          name: comp.data.name,
          email: comp.data.email,
          Message: comp.data.message,
        },
        EMAILJS_PUBLIC_KEY
      );
      if (this._disposed) return;
      if (statusLine && statusLine.isConnected) {
        statusLine.className = "term-line term-line--accent";
        statusLine.textContent = "  ✓ Message sent! Thanks for reaching out.";
      }
      this.onCommandRun?.("./contact");
    } catch {
      if (this._disposed) return;
      if (statusLine && statusLine.isConnected) {
        statusLine.className = "term-line term-line--error";
        statusLine.textContent = "  ✗ Failed to send message. Please try again.";
      }
    } finally {
      if (!this._disposed) {
        this._composer = null;
        this._setNormalPrompt();
        this.inputEl?.focus();
        this._scrollToBottom();
      }
    }
  }

  _evalPipeSource(leftCmd) {
    const parts = leftCmd.trim().split(/\s+/);
    const cmd = (parts[0] || "").toLowerCase();
    const args = parts.slice(1);

    if (cmd === "cat") {
      if (!args.length) return { error: "usage: cat <file>" };
      const out = [];
      for (const arg of args) {
        const file = this._resolveFile(arg);
        if (!file) return { error: `cat: ${arg}: No such file or directory` };
        if (file.binary) return { error: `cat: ${file.name}: binary executable (run ./contact)` };
        out.push(file.text || "");
      }
      return { text: out.join("\n") };
    }
    if (cmd === "echo") {
      const text = args.join(" ").replace(/^(['"])(.*)\1$/, "$2");
      return { text };
    }
    if (cmd === "pwd") {
      return { text: "/home/guest" };
    }
    if (cmd === "whoami") {
      return { text: "guest" };
    }
    if (cmd === "uname") {
      return {
        text: args.includes("-a")
          ? "Linux jw7914.com 6.8.0-generic #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux"
          : "Linux",
      };
    }
    return { error: `sh: command not found: ${cmd}` };
  }

  runCommand(rawInput) {
    this._userInteracted = true;
    if (!this._awake) {
      this.wakeUp({ instant: true });
    }
    this.setScrollProgress(1);
    const trimmed = String(rawInput || "").trim();
    this._appendCommandEcho(trimmed);
    if (!trimmed) return;

    if (this.history[this.history.length - 1] !== trimmed) {
      this.history.push(trimmed);
      if (this.history.length > 50) this.history.shift();
    }

    // Handle Unix pipe to clipboard (e.g., `cat linkedin.txt | pbcopy`)
    if (trimmed.includes("|")) {
      const segments = trimmed.split("|").map((s) => s.trim());
      if (segments.length === 2 && segments[0] && segments[1]) {
        const sink = segments[1].split(/\s+/)[0].toLowerCase();
        if (["pbcopy", "copy", "xclip", "xsel"].includes(sink)) {
          this.onCommandRun?.("pipe-copy");
          const result = this._evalPipeSource(segments[0]);
          if (result.error) {
            this._appendLine(result.error, "error");
            return;
          }
          copyText(result.text).then((ok) => {
            if (this._disposed) return;
            this._appendLine(
              ok ? `copied to clipboard: ${result.text}` : `copy failed — ${result.text}`,
              ok ? "accent" : "error"
            );
          });
          return;
        }
      }
    }

    const parts = trimmed.split(/\s+/);
    const rawCmd = parts[0];
    const cmd = rawCmd.toLowerCase();
    const args = parts.slice(1);
    this.onCommandRun?.(cmd);

    switch (cmd) {
      case "ls":
      case "ll":
        this._cmdLs(cmd === "ll" ? ["-la", ...args] : args);
        break;
      case "cat":
        this._cmdCat(args);
        break;
      case "open":
      case "xdg-open":
        this._cmdOpen(cmd, args);
        break;
      case "./contact":
      case "/home/guest/contact":
      case "~/contact":
      case "./contact.sh":
      case "contact":
      case "send":
      case "mail":
      case "message":
        this._startComposer();
        break;
      case "./repos.sh":
      case "/home/guest/repos.sh":
      case "~/repos.sh":
      case "repos.sh":
      case "repos":
        this._cmdRepos();
        break;
      case "sh":
      case "bash":
        this._cmdShellExec(cmd, args);
        break;
      case "pwd":
        this._appendLine("/home/guest", "default");
        break;
      case "whoami":
        this._appendLine("guest", "default");
        break;
      case "id":
        this._appendLine("uid=1000(guest) gid=1000(guest) groups=1000(guest)", "default");
        break;
      case "uname":
        this._cmdUname(args);
        break;
      case "echo":
        this._cmdEcho(trimmed.slice(rawCmd.length).trim());
        break;
      case "cd":
        this._cmdCd(args);
        break;
      case "copy":
      case "pbcopy":
        this._cmdCopy(args);
        break;
      case "links":
      case "socials":
        this._cmdLinks();
        break;
      case "help":
      case "?":
        this._cmdHelp();
        break;
      case "time":
      case "date":
        this._cmdTime();
        break;
      case "ping":
        this._cmdPing();
        break;
      case "env":
      case "sysinfo":
        this._cmdEnv();
        break;
      case "focus":
        this._cmdFocus(args);
        break;
      case "history":
        this.history.forEach((entry, idx) => {
          this._appendLine(`${String(idx + 1).padStart(4, " ")}  ${entry}`, "default");
        });
        break;
      case "clear":
      case "cls":
      case "reset":
      case "exit":
      case "logout":
        this._composer = null;
        this._setNormalPrompt();
        this.renderDefaultView();
        break;
      default:
        this._appendLine(`sh: command not found: ${rawCmd}`, "error");
        break;
    }
  }

  _formatLsToken(entry) {
    const cls =
      entry.type === "exec"
        ? "term-ls-exec"
        : entry.type === "dir"
          ? "term-ls-dir"
          : "term-ls-file";
    if (entry.runCmd) {
      return `<button type="button" class="term-ls-entry ${cls}" data-cli-run="${escapeHtml(entry.runCmd)}">${escapeHtml(entry.name)}</button>`;
    }
    return `<span class="${cls}">${escapeHtml(entry.name)}</span>`;
  }

  _cmdLs(args) {
    let showLong = false;
    let showAll = false;
    const targets = [];

    for (const arg of args) {
      if (arg.startsWith("-") && arg.length > 1) {
        if (arg === "--all") {
          showAll = true;
          continue;
        }
        const flags = arg.slice(1);
        for (const ch of flags) {
          if (ch === "l") showLong = true;
          else if (ch === "a") showAll = true;
          else if (ch === "1") showLong = false;
          else {
            this._appendLine(`ls: invalid option -- '${ch}'`, "error");
            return;
          }
        }
      } else {
        targets.push(arg);
      }
    }

    const allFiles = this._getFiles();
    const dirEntries = [
      {
        name: ".",
        type: "dir",
        perms: "drwxr-xr-x",
        links: 2,
        owner: "jasonwu",
        group: "staff",
        size: 4096,
        mtime: "Jun  1 09:00",
      },
      {
        name: "..",
        type: "dir",
        perms: "drwxr-xr-x",
        links: 3,
        owner: "root",
        group: "root",
        size: 4096,
        mtime: "Jun  1 09:00",
      },
    ];

    let entries = [];
    let isDirListing = false;

    if (
      targets.length === 0 ||
      (targets.length === 1 && [".", "~", "/home/guest", "./"].includes(targets[0]))
    ) {
      isDirListing = true;
      entries = showAll
        ? [...dirEntries, ...allFiles]
        : allFiles.filter((f) => !f.hidden);
    } else {
      for (const target of targets) {
        const match = this._resolveFile(target);
        if (!match) {
          this._appendLine(`ls: cannot access '${target}': No such file or directory`, "error");
        } else {
          entries.push(match);
        }
      }
      if (!entries.length) return;
    }

    if (showLong) {
      if (isDirListing) {
        this._appendLine("total 24", "muted");
      }
      entries.forEach((entry) => {
        const meta = `${entry.perms}  ${String(entry.links).padStart(2, " ")} ${entry.owner.padEnd(7)} ${entry.group.padEnd(5)} ${String(entry.size).padStart(5, " ")} ${entry.mtime}`;
        this._appendHtmlLine(
          `<span class="term-ls-meta">${escapeHtml(meta)}</span> ${this._formatLsToken(entry)}`
        );
      });
      return;
    }

    this._appendHtmlLine(entries.map((entry) => this._formatLsToken(entry)).join("   "));
  }

  _cmdCat(args) {
    if (!args.length) {
      this._appendLine("usage: cat <file>", "error");
      return;
    }

    args.forEach((arg) => {
      const file = this._resolveFile(arg);
      if (!file) {
        this._appendLine(`cat: ${arg}: No such file or directory`, "error");
        return;
      }
      if (file.binary) {
        this._appendLine(`cat: ${file.name}: binary executable (run ./contact)`, "muted");
        return;
      }
      if (file.url) {
        this._appendHtmlLine(
          `<a class="term-link" href="${escapeHtml(file.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(file.url)}</a>`
        );
        return;
      }
      String(file.text || "")
        .split("\n")
        .forEach((line) => this._appendLine(line, "default"));
    });
  }

  _cmdOpen(cmd, args) {
    if (!args.length) {
      this._appendLine(`usage: ${cmd} <file>`, "error");
      return;
    }

    const rawTarget = args[0];
    const file = this._resolveFile(rawTarget, { allowShorthand: true });
    if (!file) {
      this._appendLine(`${cmd}: ${rawTarget}: No such file or directory`, "error");
      return;
    }

    if (file.name === "contact") {
      this._startComposer();
      return;
    }

    if (file.name === "repos.sh") {
      this._cmdRepos();
      return;
    }

    if (file.url) {
      window.open(file.url, "_blank", "noopener,noreferrer");
      this._appendHtmlLine(
        `opening <a class="term-link" href="${escapeHtml(file.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(file.url)}</a>`,
        "accent"
      );
      return;
    }

    String(file.text || "")
      .split("\n")
      .forEach((line) => this._appendLine(line, "default"));
  }

  _cmdShellExec(shellName, args) {
    if (!args.length) {
      this._appendLine(`usage: ${shellName} <script>`, "error");
      return;
    }
    const target = args[0];
    const file = this._resolveFile(target);
    if (!file) {
      this._appendLine(`${shellName}: ${target}: No such file or directory`, "error");
      return;
    }
    if (file.name === "repos.sh") {
      this._cmdRepos();
      return;
    }
    if (file.binary) {
      this._appendLine(`${shellName}: ${file.name}: cannot execute binary file (run ./contact)`, "error");
      return;
    }
    this._appendLine(`${shellName}: ${file.name}: not an executable shell script`, "error");
  }

  _cmdUname(args) {
    if (args.includes("-a") || args.includes("--all")) {
      this._appendLine(
        "Linux jw7914.com 6.8.0-generic #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux",
        "default"
      );
      return;
    }
    if (args.includes("-n")) {
      this._appendLine("jw7914.com", "default");
      return;
    }
    if (args.includes("-m")) {
      this._appendLine("x86_64", "default");
      return;
    }
    if (args.includes("-r")) {
      this._appendLine("6.8.0-generic", "default");
      return;
    }
    this._appendLine("Linux", "default");
  }

  _cmdEcho(text) {
    const clean = text.replace(/^(['"])(.*)\1$/, "$2");
    this._appendLine(clean, "default");
  }

  _cmdCd(args) {
    const target = args[0] || "~";
    if (["~", ".", "./", "/home/guest", "/home/guest/"].includes(target)) {
      return;
    }
    this._appendLine(`cd: ${target}: No such file or directory`, "error");
  }

  _cmdLinks() {
    const p = this.portfolioData.PROFILE || {};
    const ghUrl = p.githubUrl || "https://github.com/jw7914";
    const liUrl = p.linkedinUrl || "https://www.linkedin.com/in/jw7914/";
    this._appendHtmlLine(
      `  github.txt    <a class="term-link" href="${escapeHtml(ghUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ghUrl)}</a>`
    );
    this._appendHtmlLine(
      `  linkedin.txt  <a class="term-link" href="${escapeHtml(liUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(liUrl)}</a>`
    );
  }

  _cmdHelp() {
    this._appendLine("Available commands:", "system");
    const rows = [
      ["ls", "ls [-la] [file]", "List directory contents"],
      ["cat README.md", "cat <file>", "Print file contents"],
      ["open github.txt", "open <file>", "Open link or file (alias: xdg-open)"],
      ["./contact", "./contact", "Send a message to Jason"],
      ["./repos.sh", "./repos.sh", "Fetch recent GitHub repositories"],
      ["copy github.txt", "copy <file>", "Copy file contents or URL (or | pbcopy)"],
      ["time", "time", "Compare local clock with San Francisco"],
      ["ping", "ping", "Measure HTTP RTT to jw7914.com"],
      ["env", "env", "Show client runtime telemetry"],
      ["pwd", "pwd", "Print working directory"],
      ["whoami", "whoami", "Print effective user"],
      ["clear", "clear", "Reset terminal screen"],
    ];
    rows.forEach(([runCmd, label, desc]) => {
      const padded = label.padEnd(22);
      const trailingSpaces = padded.slice(label.length);
      this._appendHtmlLine(
        `  <button type="button" class="term-cmd-link" data-cli-run="${escapeHtml(runCmd)}">${escapeHtml(label)}</button>${escapeHtml(trailingSpaces)}<span class="term-help-desc">${escapeHtml(desc)}</span>`
      );
    });
  }

  _cmdRepos() {
    const handle = this.portfolioData?.PROFILE?.handle || "jw7914";
    const ghUrl = this.portfolioData?.PROFILE?.githubUrl || "https://github.com/jw7914";
    const statusLine = this._appendLine(
      `Fetching latest public repositories for @${handle}...`,
      "muted"
    );

    this._fetchGitHubData().then((data) => {
      if (this._disposed) return;

      if (!data.ok || !data.repos.length) {
        if (statusLine && statusLine.isConnected) {
          statusLine.className = "term-line term-line--muted";
          statusLine.innerHTML = `GitHub API rate-limited or offline — browse directly: <a class="term-link" href="${escapeHtml(ghUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ghUrl)}</a>`;
        }
        return;
      }

      if (statusLine && statusLine.isConnected) {
        statusLine.className = "term-line term-line--system";
        statusLine.textContent = `Latest GitHub repositories (@${handle} · ${data.publicRepos} public):`;
      }

      data.repos.forEach((repo) => {
        const name = String(repo.name || "").padEnd(22);
        const lang = String(repo.language || "—").padEnd(12);
        const stars = `★ ${repo.stargazers_count ?? 0}`.padEnd(6);
        const updated = formatRelativeTime(repo.pushed_at || repo.updated_at);
        const href = repo.html_url || ghUrl;
        this._appendHtmlLine(
          `  <a class="term-link" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(name)}</a> ${escapeHtml(lang)} ${escapeHtml(stars)} ${escapeHtml(updated)}`
        );
      });
    });
  }

  _cmdTime() {
    const now = new Date();
    const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Local";
    this._appendLine(`  San Francisco  ${formatClock(now, "America/Los_Angeles")}`, "system");
    this._appendLine(`  New York       ${formatClock(now, "America/New_York")}`, "default");
    this._appendLine(`  UTC            ${formatClock(now, "UTC")}`, "default");
    this._appendLine(`  Your Local     ${formatClock(now, localTz)}`, "default");
    this._appendLine(`  Offset         ${describeOffsetFromSF(now)}`, "accent");
  }

  _cmdPing() {
    const origin = window.location.origin;
    const probeUrl = `${origin}/logo.svg`;
    const statusLine = this._appendLine(`PING ${origin} ...`, "muted");

    (async () => {
      const samples = [];
      for (let i = 1; i <= 3; i += 1) {
        const t0 = performance.now();
        try {
          const res = await fetch(`${probeUrl}?t=${Date.now()}-${i}`, {
            method: "HEAD",
            cache: "no-store",
          });
          const ms = Math.max(0.1, performance.now() - t0);
          samples.push(ms);
          if (!this._disposed) {
            this._appendLine(
              `  seq=${i}  status=${res.status}  time=${ms.toFixed(1)} ms`,
              "default"
            );
          }
        } catch {
          if (!this._disposed) {
            this._appendLine(`  seq=${i}  request timed out`, "error");
          }
        }
      }

      if (!this._disposed && samples.length) {
        const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
        const min = Math.min(...samples);
        const max = Math.max(...samples);
        if (statusLine && statusLine.isConnected) {
          statusLine.className = "term-line term-line--system";
          statusLine.textContent = `PING ${origin} (${samples.length}/3 replies):`;
        }
        this._appendLine(
          `  rtt min/avg/max = ${min.toFixed(1)} / ${avg.toFixed(1)} / ${max.toFixed(1)} ms`,
          "accent"
        );
      }
    })();
  }

  _cmdEnv() {
    const gpu = probeWebGLInfo();
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Unknown";
    const darkScheme = window.matchMedia?.("(prefers-color-scheme: dark)")?.matches;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    this._appendLine("Client runtime telemetry:", "system");
    this._appendLine(
      `  Viewport        ${window.innerWidth}×${window.innerHeight} @ ${window.devicePixelRatio || 1}x DPR`,
      "default"
    );
    this._appendLine(`  Graphics        ${gpu.version} · ${gpu.renderer}`, "default");
    this._appendLine(`  Timezone        ${tz} (${navigator.language || "en-US"})`, "default");
    this._appendLine(
      `  Preferences     color-scheme: ${darkScheme ? "dark" : "light"} · reduced-motion: ${reducedMotion ? "on" : "off"}`,
      "muted"
    );
  }

  _cmdCopy(args) {
    const rawTarget = args[0] || "";
    if (!rawTarget) {
      this._appendLine("usage: copy <file|url>", "error");
      return;
    }

    if (rawTarget.toLowerCase() === "url") {
      const val = window.location.href;
      copyText(val).then((ok) => {
        if (this._disposed) return;
        this._appendLine(
          ok ? `copied to clipboard: ${val}` : `copy failed — ${val}`,
          ok ? "accent" : "error"
        );
      });
      return;
    }

    const file = this._resolveFile(rawTarget, { allowShorthand: true });
    if (!file) {
      this._appendLine(`copy: ${rawTarget}: No such file or directory`, "error");
      return;
    }
    if (file.binary) {
      this._appendLine(`copy: ${file.name}: binary file`, "error");
      return;
    }

    const value = file.url || file.text || "";
    copyText(value).then((ok) => {
      if (this._disposed) return;
      this._appendLine(
        ok ? `copied to clipboard: ${value}` : `copy failed — ${value}`,
        ok ? "accent" : "error"
      );
    });
  }

  _cmdFocus(args) {
    const group = (args[0] || "all").toLowerCase();
    const valid = new Set(["all", ...(this.portfolioData.SKILL_GROUPS || []).map((g) => g.id)]);
    if (!valid.has(group)) {
      this._appendLine(`usage: focus <${Array.from(valid).join("|")}>`, "error");
      return;
    }
    this.onFilterSkills?.(group);
    this.onNavigateSection?.("skills");
    this._appendLine(`focused 3D skills orbit on '${group}' → #skills`, "accent");
  }

  _appendCommandEcho(cmdText) {
    const div = document.createElement("div");
    div.className = "term-line term-line--cmd";
    div.innerHTML = `<span class="term-prompt-tag"><span class="cli-prompt-user">guest@jw7914.com</span>:<span class="cli-prompt-dir">~</span> <span class="cli-prompt-symbol">$</span></span>${escapeHtml(cmdText)}`;
    this.outputEl.appendChild(div);
    this._scrollToBottom();
    return div;
  }

  _appendLine(text, variant = "default") {
    const div = document.createElement("div");
    div.className = `term-line${variant !== "default" ? ` term-line--${variant}` : ""}`;
    div.textContent = text;
    this.outputEl.appendChild(div);
    this._scrollToBottom();
    return div;
  }

  _appendHtmlLine(html, variant = "default") {
    const div = document.createElement("div");
    div.className = `term-line${variant !== "default" ? ` term-line--${variant}` : ""}`;
    div.innerHTML = html;
    this.outputEl.appendChild(div);
    this._scrollToBottom();
    return div;
  }

  _scrollToBottom() {
    if (this.screenEl) {
      this.screenEl.scrollTop = this.screenEl.scrollHeight;
    }
  }

  dispose() {
    this._disposed = true;
    this._clearWakeTimers();
    this.formEl?.removeEventListener("submit", this._onFormSubmit);
    this.inputEl?.removeEventListener("keydown", this._onKeyDown);
    this.inputEl?.removeEventListener("focus", this._onInputFocus);
    this.rootEl?.removeEventListener("click", this._onContainerClick);
    if (this.mountEl) this.mountEl.innerHTML = "";
  }
}
