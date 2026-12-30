import "./styles/main.css";
import {
  PROFILE,
  HIGHLIGHTS,
  EXPERIENCES,
  PROJECTS,
  SKILL_GROUPS,
  ALL_SKILLS,
  CONTACT_INFO,
} from "./data/portfolio.js";
import { PageApp } from "./ui/PageApp.js";
import { SkillsOrbitCanvas } from "./scene/SkillsOrbitCanvas.js";

const portfolioData = {
  PROFILE,
  HIGHLIGHTS,
  EXPERIENCES,
  PROJECTS,
  SKILL_GROUPS,
  ALL_SKILLS,
  CONTACT_INFO,
};

function isWebGLAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

function renderSkills3DFallback(containerEl, reason) {
  if (!containerEl) return;
  containerEl.innerHTML = `
    <div style="
      width: 100%;
      height: 100%;
      min-height: 360px;
      display: grid;
      place-items: center;
      padding: 24px;
      text-align: center;
      background: #111114;
      color: #a1a1aa;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      font-size: 13px;
      line-height: 1.6;
    ">
      <div>
        <div style="color: #fafafa; font-weight: 500; margin-bottom: 4px;">Interactive Skills Orbit</div>
        <div style="color: #71717a; font-size: 12px;">WebGL preview unavailable${reason ? ` (${reason})` : ""}.</div>
      </div>
    </div>
  `;
}

function bootstrap() {
  const appRoot = document.getElementById("app");
  if (!appRoot) {
    console.error("Missing #app mount element.");
    return;
  }

  let skillsCanvas = null;

  const app = new PageApp(appRoot, {
    portfolioData,
    onFilterSkills: (groupId) => {
      skillsCanvas?.setSkillFilter?.(groupId);
    },
    onHoverSkill: (skillName) => {
      skillsCanvas?.highlightSkill?.(skillName);
    },
    onResetSkillsCamera: () => {
      skillsCanvas?.resetView?.();
    },
  });

  const { skillsCanvasEl } = app.getMountNodes?.() || {};

  if (skillsCanvasEl) {
    if (isWebGLAvailable()) {
      try {
        skillsCanvas = new SkillsOrbitCanvas(skillsCanvasEl, portfolioData, {
          onHoverSkill: (skill, pos) => {
            app.setHoveredSkill?.(skill, pos);
          },
        });
        skillsCanvas.start?.();
      } catch (err) {
        console.error("Failed to initialize SkillsOrbitCanvas:", err);
        renderSkills3DFallback(
          skillsCanvasEl,
          err instanceof Error ? err.message : String(err)
        );
      }
    } else {
      renderSkills3DFallback(skillsCanvasEl, "WebGL disabled");
    }
  }

  window.__PORTFOLIO_APP__ = {
    app,
    skillsCanvas,
    portfolioData,
  };

  window.addEventListener("beforeunload", () => {
    skillsCanvas?.dispose?.();
    app?.dispose?.();
  });
}

bootstrap();
