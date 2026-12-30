import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const BASE_CAMERA_POS = new THREE.Vector3(0, 2.1, 10.4);
const DEFAULT_TARGET = new THREE.Vector3(0, -0.42, 0);

const RING_CONFIGS = {
  tools: {
    label: "Tools",
    colorCss: "#FBBF24",
    colorHex: 0xfbbf24,
    radius: 2.12,
    yOffset: 0.72,
    tiltX: -0.18,
    tiltZ: 0.15,
    speed: -0.19,
    phaseOffset: 0.42,
  },
  frameworks: {
    label: "Frameworks",
    colorCss: "#A78BFA",
    colorHex: 0xa78bfa,
    radius: 2.9,
    yOffset: 0.24,
    tiltX: 0.15,
    tiltZ: -0.14,
    speed: 0.15,
    phaseOffset: 0.88,
  },
  databases: {
    label: "Databases",
    colorCss: "#34D399",
    colorHex: 0x34d399,
    radius: 3.68,
    yOffset: -0.18,
    tiltX: -0.13,
    tiltZ: -0.15,
    speed: -0.12,
    phaseOffset: 0.28,
  },
  languages: {
    label: "Languages",
    colorCss: "#38BDF8",
    colorHex: 0x38bdf8,
    radius: 4.46,
    yOffset: -0.44,
    tiltX: 0.11,
    tiltZ: 0.12,
    speed: 0.095,
    phaseOffset: 0.15,
  },
};

const GROUP_ORDER = ["tools", "frameworks", "databases", "languages"];

function easeOutCubic(t) {
  const k = Math.min(Math.max(t, 0), 1);
  return 1 - Math.pow(1 - k, 3);
}

function getSkillMonogram(name) {
  const clean = String(name || "?").trim();
  if (clean === "C++") return "C++";
  if (clean === "Node.js") return "JS";
  if (clean === "PostgreSQL") return "PG";
  if (clean === "MySQL") return "SQL";
  if (clean === "JavaScript") return "JS";
  if (clean === "FastAPI") return "FA";
  return clean.slice(0, 2).toUpperCase();
}

/**
 * Draws a uniform, crisp dark matte medallion with a single category-colored ring border
 * and either the loaded Devicon image or a clean monogram fallback while loading.
 */
function paintSkillMedallion(canvas, skill, accentCss, loadedImage = null) {
  const size = canvas.width;
  const cx = size / 2;
  const cy = size / 2;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, size, size);

  // Soft depth drop shadow behind disc
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 108, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
  ctx.fill();
  ctx.restore();

  // Matte dark charcoal disc (#141418 -> #1A1A20)
  const discGrad = ctx.createLinearGradient(0, cy - 104, 0, cy + 104);
  discGrad.addColorStop(0, "#1D1D24");
  discGrad.addColorStop(0.5, "#141418");
  discGrad.addColorStop(1, "#0E0E12");

  ctx.beginPath();
  ctx.arc(cx, cy, 103, 0, Math.PI * 2);
  ctx.fillStyle = discGrad;
  ctx.fill();

  // Subtle top glass rim sheen
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 96, -Math.PI * 0.82, -Math.PI * 0.18);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // Clean uniform single category-colored circular ring border
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 103, 0, Math.PI * 2);
  ctx.strokeStyle = accentCss;
  ctx.globalAlpha = 0.92;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.restore();

  // Draw Devicon centered inside the medallion, or crisp monogram fallback while loading
  if (loadedImage && loadedImage.complete) {
    const maxIconSize = 114;
    const natW = loadedImage.naturalWidth || loadedImage.width || 128;
    const natH = loadedImage.naturalHeight || loadedImage.height || 128;
    const ratio = Math.min(maxIconSize / natW, maxIconSize / natH);
    const drawW = Math.round(natW * ratio);
    const drawH = Math.round(natH * ratio);

    if (skill.invertOnDark || skill.brightenOnDark) {
      // Filter dark icons (Flask, Bash) on an offscreen canvas so they read razor-sharp on #141418
      const off = document.createElement("canvas");
      off.width = 140;
      off.height = 140;
      const offCtx = off.getContext("2d");
      offCtx.filter = skill.invertOnDark
        ? "invert(1) brightness(1.22)"
        : "invert(1) hue-rotate(180deg) brightness(1.26) contrast(1.14)";
      offCtx.drawImage(
        loadedImage,
        (off.width - drawW) / 2,
        (off.height - drawH) / 2,
        drawW,
        drawH
      );
      ctx.drawImage(off, cx - off.width / 2, cy - off.height / 2);
    } else {
      ctx.drawImage(loadedImage, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
    }
  } else {
    ctx.fillStyle = "#E4E4E7";
    ctx.font = "700 58px 'Inter', system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(getSkillMonogram(skill.name), cx, cy + 3);
  }
}

/**
 * Paints Jason's minimal JW logo centered on a 512x512 canvas with a subtle
 * dark + slate-blue radial halo backdrop so it reads cleanly against the 4 rings.
 */
function paintCenterLogo(canvas, loadedImage = null) {
  const size = canvas.width;
  const cx = size / 2;
  const cy = size / 2;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, size, size);

  // Soft dark + subtle slate-blue radial backdrop glow
  const glow = ctx.createRadialGradient(cx, cy, 42, cx, cy, 248);
  glow.addColorStop(0, "rgba(96, 165, 250, 0.20)");
  glow.addColorStop(0.45, "rgba(24, 24, 30, 0.56)");
  glow.addColorStop(0.76, "rgba(17, 17, 22, 0.20)");
  glow.addColorStop(1, "rgba(17, 17, 22, 0)");

  ctx.beginPath();
  ctx.arc(cx, cy, 248, 0, Math.PI * 2);
  ctx.fillStyle = glow;
  ctx.fill();

  if (loadedImage && loadedImage.complete) {
    const drawSize = 376;
    const offset = (size - drawSize) / 2;
    ctx.drawImage(loadedImage, offset, offset, drawSize, drawSize);
  } else {
    // Immediate sleek squircle monogram fallback before /logo.svg finishes loading
    const box = 340;
    const x = (size - box) / 2;
    const y = (size - box) / 2;
    const r = 74;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + box - r, y);
    ctx.quadraticCurveTo(x + box, y, x + box, y + r);
    ctx.lineTo(x + box, y + box - r);
    ctx.quadraticCurveTo(x + box, y + box, x + box - r, y + box);
    ctx.lineTo(x + r, y + box);
    ctx.quadraticCurveTo(x, y + box, x, y + box - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fillStyle = "#111116";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = "#FAFAFA";
    ctx.font = "700 132px 'Inter', system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("JW", cx, cy + 6);
  }
}

/**
 * Interactive 3D Skills Constellation featuring Jason's minimal JW logo as the
 * floating centerpiece surrounded by 4 color-coded tilted orbital rings and
 * 19 uniform orbiting Devicon skill medallions, with raycast hover callbacks.
 */
export class SkillsOrbitCanvas {
  constructor(containerEl, portfolioData = {}, options = {}) {
    if (!containerEl) {
      throw new Error("SkillsOrbitCanvas requires a container element.");
    }

    this.containerEl = containerEl;
    this.portfolioData = portfolioData || {};
    this._onHoverSkill = typeof options?.onHoverSkill === "function" ? options.onHoverSkill : null;

    this._running = false;
    this._disposed = false;
    this._inView = true;
    this._rafId = null;
    this._elapsed = 0;
    this._wireframe = false;
    this._activeFilter = "all";
    this._hoveredEntry = null;
    this._externalHighlightName = null;
    this._clock = new THREE.Clock();

    this._trackedGeometries = new Set();
    this._trackedMaterials = new Set();
    this._trackedTextures = new Set();
    this._wireframeMaterials = [];
    this._ringEntries = [];
    this._skillEntries = [];
    this._colliderMeshes = [];
    this._pendingImages = [];

    // Pointer & raycasting state
    this._raycaster = new THREE.Raycaster();
    this._pointerNdc = new THREE.Vector2(-10, -10);
    this._pointerInside = false;
    this._isDragging = false;
    this._worldPosTmp = new THREE.Vector3();
    this._projTmp = new THREE.Vector3();
    this._lastHoverEmitKey = "";

    this._reducedMotionMq =
      typeof window !== "undefined" && window.matchMedia
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    this._reducedMotion = Boolean(this._reducedMotionMq?.matches);

    this._resetAnim = null;
    this._userInteracted = false;
    this._responsiveCamPos = BASE_CAMERA_POS.clone();

    this._initRenderer();
    this._initScene();
    this._initCenterLogo();
    this._initOrbitalConstellation();
    this._initControls();
    this._bindEventsAndObservers();

    this._updateResponsiveCamera(true);
    this._renderOnce();
  }

  _trackGeo(geo) {
    this._trackedGeometries.add(geo);
    return geo;
  }

  _trackMat(mat, allowWireframe = true) {
    this._trackedMaterials.add(mat);
    if (allowWireframe) {
      this._wireframeMaterials.push(mat);
    } else {
      mat.userData = { ...(mat.userData || {}), noWireframe: true };
    }
    return mat;
  }

  _trackTex(tex) {
    this._trackedTextures.add(tex);
    return tex;
  }

  _computeResponsiveCameraPos(width, height) {
    const aspect = width / Math.max(height, 1);
    const zoomFactor = aspect < 1.55 ? Math.min(1.48, 1.55 / Math.max(aspect, 0.85)) : 1.0;
    return BASE_CAMERA_POS.clone().multiplyScalar(zoomFactor);
  }

  _updateResponsiveCamera(snap = false) {
    const width = Math.max(this.containerEl.clientWidth || 800, 1);
    const height = Math.max(this.containerEl.clientHeight || 480, 1);
    this._responsiveCamPos.copy(this._computeResponsiveCameraPos(width, height));
    if (snap) {
      this.camera.position.copy(this._responsiveCamPos);
      this.camera.lookAt(DEFAULT_TARGET);
      if (this.controls) {
        this.controls.target.copy(DEFAULT_TARGET);
        this.controls.update();
      }
    }
  }

  _initRenderer() {
    const width = Math.max(this.containerEl.clientWidth || 800, 1);
    const height = Math.max(this.containerEl.clientHeight || 480, 1);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.14;

    const canvas = this.renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.cursor = "grab";
    canvas.style.touchAction = "pan-y";
    canvas.setAttribute("aria-label", "Interactive 3D orbiting skills icons");

    this.containerEl.innerHTML = "";
    this.containerEl.appendChild(canvas);

    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    this.camera.position.copy(BASE_CAMERA_POS);
    this.camera.lookAt(DEFAULT_TARGET);
  }

  _initScene() {
    this.scene = new THREE.Scene();

    // Clean neutral studio lighting for subtle specular highlights along the orbital tracks
    const hemiLight = new THREE.HemisphereLight(0xfafafa, 0x18181b, 1.3);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(5.2, 7.0, 6.2);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe4e4e7, 1.1);
    fillLight.position.set(-5.5, 4.0, 3.2);
    this.scene.add(fillLight);
  }

  _initCenterLogo() {
    const logoUrl = this.portfolioData?.PROFILE?.logoPath || "/logo.svg";

    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    paintCenterLogo(canvas, null);

    const texture = this._trackTex(new THREE.CanvasTexture(canvas));
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;

    if (typeof Image !== "undefined") {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (this._disposed) return;
        paintCenterLogo(canvas, img);
        texture.needsUpdate = true;
        this._renderOnce();
      };
      img.src = logoUrl;
      this._pendingImages.push(img);
    }

    const logoMat = this._trackMat(
      new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        opacity: 0.98,
        depthWrite: false,
      }),
      false
    );

    this._centerLogoSprite = new THREE.Sprite(logoMat);
    this._centerLogoSprite.position.set(0, 0, 0);
    this._centerLogoSprite.scale.set(1.74, 1.74, 1);
    this.scene.add(this._centerLogoSprite);

    // Delicate, airy 3D architectural wireframe framing around the JW logo
    this._logoFrameGroup = new THREE.Group();
    this.scene.add(this._logoFrameGroup);

    // 1. Subtle brushed-silver geodesic icosahedron wireframe cage
    const outerIcoGeo = this._trackGeo(new THREE.IcosahedronGeometry(1.28, 0));
    const outerCageGeo = this._trackGeo(new THREE.EdgesGeometry(outerIcoGeo));
    const outerCageMat = this._trackMat(
      new THREE.LineBasicMaterial({
        color: 0xcbd5e1,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      }),
      false
    );
    this._logoOuterCage = new THREE.LineSegments(outerCageGeo, outerCageMat);
    this._logoFrameGroup.add(this._logoOuterCage);

    // Fine brushed-silver micro-nodes at the 12 icosahedron vertices
    const vertGeo = this._trackGeo(new THREE.SphereGeometry(0.022, 8, 8));
    const vertMat = this._trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xe2e8f0,
        transparent: true,
        opacity: 0.55,
      }),
      false
    );
    const posAttr = outerIcoGeo.attributes.position;
    const seen = new Set();
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const vz = posAttr.getZ(i);
      const key = `${vx.toFixed(2)},${vy.toFixed(2)},${vz.toFixed(2)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const dot = new THREE.Mesh(vertGeo, vertMat);
      dot.position.set(vx, vy, vz);
      this._logoOuterCage.add(dot);
    }

    // 2. Subtle counter-rotating inner octahedral wireframe for layered 3D depth
    const innerOctGeo = this._trackGeo(new THREE.OctahedronGeometry(1.06, 0));
    const innerCageMat = this._trackMat(
      new THREE.LineBasicMaterial({
        color: 0x94a3b8,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      }),
      false
    );
    this._logoInnerCage = new THREE.LineSegments(
      this._trackGeo(new THREE.EdgesGeometry(innerOctGeo)),
      innerCageMat
    );
    this._logoFrameGroup.add(this._logoInnerCage);

    // 3. Delicate outer tilted hairline ring + inner counter-tilted #60A5FA hairline accent ring
    const outerRingMat = this._trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x94a3b8,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
      false
    );
    this._logoOuterRing = new THREE.Mesh(
      this._trackGeo(new THREE.TorusGeometry(1.46, 0.008, 8, 96)),
      outerRingMat
    );
    this._logoOuterRing.rotation.set(Math.PI / 2 + 0.48, 0.2, 0.22);
    this._logoFrameGroup.add(this._logoOuterRing);

    const innerRingMat = this._trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x60a5fa,
        transparent: true,
        opacity: 0.46,
        depthWrite: false,
      }),
      false
    );
    this._logoInnerRing = new THREE.Mesh(
      this._trackGeo(new THREE.TorusGeometry(1.36, 0.007, 8, 96)),
      innerRingMat
    );
    this._logoInnerRing.rotation.set(Math.PI / 2 - 0.42, -0.18, -0.28);
    this._logoFrameGroup.add(this._logoInnerRing);
  }

  _initOrbitalConstellation() {
    const allSkills = this.portfolioData?.ALL_SKILLS || [];
    const groupsMeta = Object.fromEntries(
      (this.portfolioData?.SKILL_GROUPS || []).map((g) => [g.id, g])
    );

    const colliderGeo = this._trackGeo(new THREE.SphereGeometry(0.54, 12, 12));
    const hoverRingGeo = this._trackGeo(new THREE.RingGeometry(0.44, 0.49, 36));
    const uniformBadgeSize = 0.78;

    for (const groupId of GROUP_ORDER) {
      const cfg = RING_CONFIGS[groupId];
      const groupMeta = groupsMeta[groupId];
      const accentCss = groupMeta?.color || cfg.colorCss;
      const accentColor = new THREE.Color(accentCss);
      const groupSkills = allSkills.filter((s) => s.groupId === groupId);

      const tiltPivot = new THREE.Group();
      tiltPivot.position.y = cfg.yOffset;
      tiltPivot.rotation.set(cfg.tiltX, 0, cfg.tiltZ);
      this.scene.add(tiltPivot);

      // Category-tinted thin orbital track ring
      const ringMat = this._trackMat(
        new THREE.MeshStandardMaterial({
          color: accentColor.clone(),
          emissive: accentColor.clone(),
          emissiveIntensity: 0.2,
          metalness: 0.65,
          roughness: 0.3,
          transparent: true,
          opacity: 0.38,
        })
      );
      const ringMesh = new THREE.Mesh(
        this._trackGeo(new THREE.TorusGeometry(cfg.radius, 0.015, 10, 96)),
        ringMat
      );
      ringMesh.rotation.x = Math.PI / 2;
      tiltPivot.add(ringMesh);

      const orbitCarrier = new THREE.Group();
      tiltPivot.add(orbitCarrier);

      this._ringEntries.push({
        groupId,
        cfg,
        accentColor,
        ringMat,
        orbitCarrier,
      });

      const count = Math.max(groupSkills.length, 1);
      groupSkills.forEach((skill, idx) => {
        const angle = (idx / count) * Math.PI * 2 + cfg.phaseOffset;
        const nx = Math.cos(angle) * cfg.radius;
        const nz = Math.sin(angle) * cfg.radius;

        const nodeAnchor = new THREE.Group();
        nodeAnchor.position.set(nx, 0, nz);
        orbitCarrier.add(nodeAnchor);

        const skillAccentCss = skill.color || accentCss;

        // Uniform 256x256 Devicon circular medallion CanvasTexture (NO floating 3D text)
        const canvas = document.createElement("canvas");
        canvas.width = 256;
        canvas.height = 256;
        paintSkillMedallion(canvas, skill, skillAccentCss, null);

        const texture = this._trackTex(new THREE.CanvasTexture(canvas));
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
        texture.needsUpdate = true;

        // Async load authentic Devicon SVG with CORS enabled, then repaint crisply
        if (skill.icon && typeof Image !== "undefined") {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => {
            if (this._disposed) return;
            paintSkillMedallion(canvas, skill, skillAccentCss, img);
            texture.needsUpdate = true;
            this._renderOnce();
          };
          img.src = skill.icon;
          this._pendingImages.push(img);
        }

        const spriteMat = this._trackMat(
          new THREE.SpriteMaterial({
            map: texture,
            transparent: true,
            opacity: 0.98,
            depthWrite: false,
          }),
          false
        );
        const iconSprite = new THREE.Sprite(spriteMat);
        iconSprite.scale.set(uniformBadgeSize, uniformBadgeSize, 1);
        nodeAnchor.add(iconSprite);

        // Subtle focus halo ring behind sprite on hover
        const hoverHaloMat = this._trackMat(
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(skillAccentCss),
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
          false
        );
        const hoverHalo = new THREE.Mesh(hoverRingGeo, hoverHaloMat);
        nodeAnchor.add(hoverHalo);

        // Generous invisible sphere collider for effortless raycast hovering on orbiting icons
        const colliderMat = this._trackMat(
          new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0,
            depthWrite: false,
          }),
          false
        );
        const collider = new THREE.Mesh(colliderGeo, colliderMat);
        collider.name = `skill-icon-${skill.name}`;
        nodeAnchor.add(collider);

        const entry = {
          name: skill.name,
          groupId,
          category: skill.category || cfg.label,
          color: skillAccentCss,
          nodeAnchor,
          iconSprite,
          spriteMat,
          hoverHalo,
          hoverHaloMat,
          collider,
          baseSize: uniformBadgeSize,
          currentScale: 1,
          idx,
        };
        collider.userData.skillEntry = entry;
        this._colliderMeshes.push(collider);
        this._skillEntries.push(entry);
      });
    }
  }

  _initControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(DEFAULT_TARGET);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;

    // Disable scroll-zoom & pan so 2D page scrolling is never hijacked
    this.controls.enableZoom = false;
    this.controls.enablePan = false;

    this.controls.minPolarAngle = Math.PI * 0.24;
    this.controls.maxPolarAngle = Math.PI * 0.58;
    this.controls.autoRotate = !this._reducedMotion;
    this.controls.autoRotateSpeed = 0.36;

    this._onControlsStart = () => {
      this._resetAnim = null;
      this._userInteracted = true;
      this._isDragging = true;
      this.renderer.domElement.style.cursor = "grabbing";
      this._clearHover();
    };
    this._onControlsEnd = () => {
      this._isDragging = false;
      this.renderer.domElement.style.cursor = this._hoveredEntry ? "pointer" : "grab";
    };
    this.controls.addEventListener("start", this._onControlsStart);
    this.controls.addEventListener("end", this._onControlsEnd);
    this.controls.update();
  }

  _bindEventsAndObservers() {
    const canvas = this.renderer.domElement;

    this._onPointerMove = (e) => {
      if (this._disposed) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      this._pointerInside = true;
      this._pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this._pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (!this._isDragging) {
        this._performRaycastHover();
      }
    };

    this._onPointerLeave = () => {
      this._pointerInside = false;
      this._pointerNdc.set(-10, -10);
      this._clearHover();
    };

    canvas.addEventListener("pointermove", this._onPointerMove);
    canvas.addEventListener("pointerleave", this._onPointerLeave);

    this._onResize = () => {
      if (this._disposed) return;
      const width = Math.max(this.containerEl.clientWidth || 1, 1);
      const height = Math.max(this.containerEl.clientHeight || 1, 1);
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(width, height, false);
      this._responsiveCamPos.copy(this._computeResponsiveCameraPos(width, height));
      if (!this._userInteracted && !this._resetAnim) {
        this.camera.position.copy(this._responsiveCamPos);
        this.controls.update();
      }
      this._renderOnce();
    };

    if (typeof ResizeObserver !== "undefined") {
      this._resizeObserver = new ResizeObserver(() => this._onResize());
      this._resizeObserver.observe(this.containerEl);
    }
    window.addEventListener("resize", this._onResize);

    if (typeof IntersectionObserver !== "undefined") {
      this._intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          const nextInView = Boolean(entry?.isIntersecting);
          if (nextInView === this._inView) return;
          this._inView = nextInView;
          if (this._inView && this._running) {
            this._clock.getDelta();
            this._scheduleNextFrame();
          } else if (!this._inView && this._rafId !== null) {
            cancelAnimationFrame(this._rafId);
            this._rafId = null;
          }
        },
        { rootMargin: "160px 0px" }
      );
      this._intersectionObserver.observe(this.containerEl);
    }

    this._onReducedMotionChange = (e) => {
      this._reducedMotion = Boolean(e.matches);
      if (this.controls) {
        this.controls.autoRotate = !this._reducedMotion;
      }
    };
    if (this._reducedMotionMq) {
      if (this._reducedMotionMq.addEventListener) {
        this._reducedMotionMq.addEventListener("change", this._onReducedMotionChange);
      } else if (this._reducedMotionMq.addListener) {
        this._reducedMotionMq.addListener(this._onReducedMotionChange);
      }
    }
  }

  _projectEntryToLocalPx(entry) {
    const width = Math.max(this.containerEl.clientWidth || 1, 1);
    const height = Math.max(this.containerEl.clientHeight || 1, 1);
    entry.nodeAnchor.getWorldPosition(this._worldPosTmp);
    this._projTmp.copy(this._worldPosTmp).project(this.camera);

    const x = (this._projTmp.x * 0.5 + 0.5) * width;
    const y = (-this._projTmp.y * 0.5 + 0.5) * height;
    return {
      x: Math.round(x),
      y: Math.round(y),
      ndcZ: this._projTmp.z,
    };
  }

  _emitHover(entry) {
    if (!this._onHoverSkill) return;
    if (!entry) {
      if (this._lastHoverEmitKey !== "") {
        this._lastHoverEmitKey = "";
        this._onHoverSkill(null, null);
      }
      return;
    }

    const pos = this._projectEntryToLocalPx(entry);
    const key = `${entry.name}:${pos.x}:${pos.y}`;
    if (key === this._lastHoverEmitKey) return;
    this._lastHoverEmitKey = key;

    this._onHoverSkill(
      {
        name: entry.name,
        category: entry.category,
        groupId: entry.groupId,
        color: entry.color,
      },
      { x: pos.x, y: pos.y }
    );
  }

  _clearHover() {
    if (this._hoveredEntry) {
      this._hoveredEntry = null;
      if (!this._isDragging && this.renderer?.domElement) {
        this.renderer.domElement.style.cursor = "grab";
      }
    }
    this._emitHover(null);
  }

  _performRaycastHover() {
    if (!this._pointerInside || this._isDragging) return;

    this.scene.updateMatrixWorld();
    this._raycaster.setFromCamera(this._pointerNdc, this.camera);
    const hits = this._raycaster.intersectObjects(this._colliderMeshes, false);

    if (hits.length === 0) {
      this._clearHover();
      return;
    }

    let chosen = null;
    if (this._activeFilter !== "all") {
      for (const hit of hits) {
        const entry = hit.object?.userData?.skillEntry;
        if (entry && entry.groupId === this._activeFilter) {
          chosen = entry;
          break;
        }
      }
    }
    if (!chosen) {
      chosen = hits[0]?.object?.userData?.skillEntry || null;
    }

    if (chosen) {
      this._hoveredEntry = chosen;
      this.renderer.domElement.style.cursor = "pointer";
      this._emitHover(chosen);
    } else {
      this._clearHover();
    }
  }

  _applyVisualTargets(dt, snap = false) {
    const smooth = snap ? 1 : 1 - Math.exp(-9 * dt);
    const isAll = this._activeFilter === "all";
    const hoveredGroupId = this._hoveredEntry?.groupId || null;

    // Update 4 category-tinted orbital rings
    for (const ring of this._ringEntries) {
      const isMatch = isAll || this._activeFilter === ring.groupId;
      const isRingHovered = hoveredGroupId === ring.groupId;

      if (!this._reducedMotion && !snap) {
        const speedFactor = isRingHovered ? 0.18 : isAll ? 1.0 : isMatch ? 0.65 : 0.25;
        ring.orbitCarrier.rotation.y += ring.cfg.speed * speedFactor * dt;
      }

      const targetOpacity = isRingHovered ? 0.82 : isAll ? 0.38 : isMatch ? 0.78 : 0.08;
      ring.ringMat.opacity += (targetOpacity - ring.ringMat.opacity) * smooth;

      const targetEmissive = isRingHovered ? 0.55 : isAll ? 0.2 : isMatch ? 0.45 : 0.04;
      ring.ringMat.emissiveIntensity += (targetEmissive - ring.ringMat.emissiveIntensity) * smooth;
    }

    // Update 19 uniform orbiting icon medallions
    for (const entry of this._skillEntries) {
      const isMatch = isAll || this._activeFilter === entry.groupId;
      const isHovered = this._hoveredEntry === entry;
      const isExtHighlighted =
        Boolean(this._externalHighlightName) &&
        entry.name.toLowerCase() === this._externalHighlightName.toLowerCase();
      const isEmphasized = isHovered || isExtHighlighted;

      let targetScale = 1.0;
      if (!isMatch && !isEmphasized) targetScale = 0.74;
      else if (!isAll && isMatch) targetScale = 1.15;
      if (isEmphasized) targetScale = 1.28;

      entry.currentScale += (targetScale - entry.currentScale) * smooth;

      const s = entry.baseSize * entry.currentScale;
      entry.iconSprite.scale.set(s, s, 1);

      const targetOpacity = isEmphasized ? 1.0 : isMatch ? 0.98 : 0.16;
      entry.spriteMat.opacity += (targetOpacity - entry.spriteMat.opacity) * smooth;

      // Subtle category-colored focus ring behind hovered medallion
      entry.hoverHalo.quaternion.copy(this.camera.quaternion);
      entry.hoverHalo.scale.setScalar(entry.currentScale * 1.04);
      const targetHaloOpacity = isEmphasized ? 0.85 : 0;
      entry.hoverHaloMat.opacity += (targetHaloOpacity - entry.hoverHaloMat.opacity) * smooth;
    }
  }

  _renderOnce() {
    if (this._disposed) return;
    this.renderer.render(this.scene, this.camera);
  }

  _scheduleNextFrame() {
    if (this._disposed || !this._running || !this._inView || this._rafId !== null) return;
    this._rafId = requestAnimationFrame(this._tick);
  }

  _tick = () => {
    this._rafId = null;
    if (this._disposed || !this._running || !this._inView) return;

    const dt = Math.min(this._clock.getDelta(), 0.08);
    this._elapsed += dt;

    if (this._resetAnim) {
      this._resetAnim.elapsed += dt;
      const k = easeOutCubic(this._resetAnim.elapsed / this._resetAnim.duration);
      this.camera.position.lerpVectors(this._resetAnim.startPos, this._responsiveCamPos, k);
      this.controls.target.lerpVectors(this._resetAnim.startTarget, DEFAULT_TARGET, k);
      if (k >= 1) {
        this._resetAnim = null;
      }
    }

    if (this.controls) {
      this.controls.autoRotate = !this._reducedMotion && !this._hoveredEntry;
      this.controls.update();
    }

    if (this._centerLogoSprite && !this._reducedMotion) {
      const bobY = Math.sin(this._elapsed * 1.4) * 0.06;
      this._centerLogoSprite.position.y = bobY;
      if (this._logoFrameGroup) {
        this._logoFrameGroup.position.y = bobY;
      }
    }

    if (this._logoFrameGroup && !this._reducedMotion) {
      this._logoOuterCage.rotation.y += 0.14 * dt;
      this._logoOuterCage.rotation.x += 0.06 * dt;
      this._logoInnerCage.rotation.y -= 0.18 * dt;
      this._logoInnerCage.rotation.z += 0.08 * dt;
      this._logoOuterRing.rotation.z += 0.22 * dt;
      this._logoInnerRing.rotation.z -= 0.26 * dt;
    }

    this._applyVisualTargets(dt, false);

    if (this._pointerInside && !this._isDragging) {
      this._performRaycastHover();
    }

    this.renderer.render(this.scene, this.camera);
    this._scheduleNextFrame();
  };

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  start() {
    if (this._disposed || this._running) return;
    this._running = true;
    this._clock.start();
    this._clock.getDelta();
    this._applyVisualTargets(0.016, true);
    this._renderOnce();
    this._scheduleNextFrame();
  }

  setSkillFilter(groupId) {
    if (this._disposed) return;
    if (!groupId || groupId === "all") {
      this._activeFilter = "all";
    } else if (RING_CONFIGS[groupId]) {
      this._activeFilter = groupId;
    } else {
      this._activeFilter = "all";
    }
    this._applyVisualTargets(0.016, this._reducedMotion || !this._inView);
    this._renderOnce();
  }

  highlightSkill(skillName) {
    if (this._disposed) return;
    this._externalHighlightName = skillName ? String(skillName) : null;
    this._applyVisualTargets(0.016, this._reducedMotion || !this._inView);
    this._renderOnce();
  }

  setWireframe(enabled) {
    if (this._disposed) return;
    const flag = Boolean(enabled);
    this._wireframe = flag;
    for (const mat of this._wireframeMaterials) {
      if (!mat.userData?.noWireframe) {
        mat.wireframe = flag;
      }
    }
    this._renderOnce();
  }

  resetView() {
    if (this._disposed) return;
    this._userInteracted = false;
    if (this._reducedMotion) {
      this.camera.position.copy(this._responsiveCamPos);
      this.controls.target.copy(DEFAULT_TARGET);
      this.controls.update();
      this._renderOnce();
      return;
    }
    this._resetAnim = {
      startPos: this.camera.position.clone(),
      startTarget: this.controls.target.clone(),
      elapsed: 0,
      duration: 0.55,
    };
  }

  /**
   * Returns current container-local { x, y } screen coordinates of all 19 orbiting icons.
   */
  getSkillScreenPositions() {
    if (this._disposed) return [];
    this.scene.updateMatrixWorld();
    return this._skillEntries.map((entry) => {
      const pos = this._projectEntryToLocalPx(entry);
      return {
        name: entry.name,
        groupId: entry.groupId,
        category: entry.category,
        color: entry.color,
        x: pos.x,
        y: pos.y,
      };
    });
  }

  getState() {
    return {
      activeFilter: this._activeFilter,
      hoveredSkill: this._hoveredEntry?.name || null,
      wireframe: this._wireframe,
      running: this._running,
      inView: this._inView,
      skillCount: this._skillEntries.length,
      categories: [...GROUP_ORDER],
      triangles: this.renderer?.info?.render?.triangles ?? 0,
      drawCalls: this.renderer?.info?.render?.calls ?? 0,
    };
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    this._running = false;

    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }

    for (const img of this._pendingImages) {
      img.onload = null;
      img.onerror = null;
    }
    this._pendingImages = [];

    const canvas = this.renderer?.domElement;
    if (canvas) {
      canvas.removeEventListener("pointermove", this._onPointerMove);
      canvas.removeEventListener("pointerleave", this._onPointerLeave);
    }

    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    if (this._intersectionObserver) {
      this._intersectionObserver.disconnect();
      this._intersectionObserver = null;
    }
    window.removeEventListener("resize", this._onResize);

    if (this._reducedMotionMq && this._onReducedMotionChange) {
      if (this._reducedMotionMq.removeEventListener) {
        this._reducedMotionMq.removeEventListener("change", this._onReducedMotionChange);
      } else if (this._reducedMotionMq.removeListener) {
        this._reducedMotionMq.removeListener(this._onReducedMotionChange);
      }
    }

    if (this.controls) {
      this.controls.removeEventListener("start", this._onControlsStart);
      this.controls.removeEventListener("end", this._onControlsEnd);
      this.controls.dispose();
    }

    for (const geo of this._trackedGeometries) geo.dispose();
    for (const tex of this._trackedTextures) tex.dispose();
    for (const mat of this._trackedMaterials) mat.dispose();
    this._trackedGeometries.clear();
    this._trackedTextures.clear();
    this._trackedMaterials.clear();

    if (this.renderer) {
      this.renderer.dispose();
      if (canvas?.parentNode === this.containerEl) {
        this.containerEl.removeChild(canvas);
      }
    }
  }
}
