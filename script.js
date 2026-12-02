/* THE HUBBLE TENSION — PCS181
   All interactive behaviour is client-side and GitHub Pages compatible. */

(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const fmt = (value) => Number(value).toFixed(1);

  // Ambient starfield.
  const starCanvas = $("#starfield");
  const starCtx = starCanvas?.getContext("2d");
  let stars = [];
  let starFrame = 0;
  function resizeStarfield() {
    if (!starCanvas || !starCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    starCanvas.width = Math.floor(window.innerWidth * dpr);
    starCanvas.height = Math.floor(window.innerHeight * dpr);
    starCanvas.style.width = `${window.innerWidth}px`;
    starCanvas.style.height = `${window.innerHeight}px`;
    starCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: Math.floor((window.innerWidth * window.innerHeight) / 6500) }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.1 + .15,
      a: Math.random() * .55 + .12,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * .012 + .002
    }));
  }
  function drawStarfield() {
    if (!starCtx) return;
    starCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    stars.forEach(star => {
      star.phase += star.speed;
      const alpha = star.a * (.68 + Math.sin(star.phase) * .32);
      starCtx.beginPath();
      starCtx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      starCtx.fillStyle = `rgba(190,218,255,${alpha})`;
      starCtx.fill();
    });
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      starFrame = requestAnimationFrame(drawStarfield);
    }
  }
  resizeStarfield();
  drawStarfield();
  window.addEventListener("resize", () => {
    cancelAnimationFrame(starFrame);
    resizeStarfield();
    drawStarfield();
    drawLightCurve();
    drawCmbMap();
  });

  // Measurement method tabs.
  const methodTabs = $$(".method-tab");
  const methodPanels = $$(".method-panel");
  function activateMethod(name) {
    methodTabs.forEach(tab => {
      const active = tab.dataset.method === name;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    methodPanels.forEach(panel => {
      const active = panel.id === `panel-${name}`;
      panel.classList.toggle("active", active);
      panel.hidden = !active;
    });
    if (name === "cepheid") drawLightCurve();
    if (name === "cmb") drawCmbMap();
  }
  methodTabs.forEach(tab => tab.addEventListener("click", () => activateMethod(tab.dataset.method)));

  // Cepheid-style illustrative light curve.
  const lightCurve = $("#lightCurve");
  const lightCtx = lightCurve?.getContext("2d");
  const phaseSlider = $("#phaseSlider");
  const phaseOutput = $("#phaseOutput");
  const cepheidStar = $("#cepheidStar");
  let phase = 22;
  let lightCurveRunning = true;
  let lightCurveFrame = 0;
  function drawLightCurve() {
    if (!lightCtx || !lightCurve) return;
    const rect = lightCurve.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(320, Math.floor(rect.width * dpr));
    const height = Math.floor(110 * dpr);
    lightCurve.width = width;
    lightCurve.height = height;
    lightCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = width / dpr, h = height / dpr;
    lightCtx.clearRect(0, 0, w, h);
    lightCtx.strokeStyle = "rgba(155,183,220,.13)";
    lightCtx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const y = (h / 4) * i;
      lightCtx.beginPath(); lightCtx.moveTo(0, y); lightCtx.lineTo(w, y); lightCtx.stroke();
    }
    const points = [];
    const currentPhase = phase / 100 * Math.PI * 2;
    for (let x = 0; x <= w; x += 2) {
      const t = x / w * Math.PI * 4 + currentPhase;
      const y = h * .52 - (Math.sin(t) * .27 + Math.sin(t * 2) * .055) * h;
      points.push([x, y]);
    }
    const gradient = lightCtx.createLinearGradient(0, 0, w, 0);
    gradient.addColorStop(0, "rgba(98,216,255,.25)");
    gradient.addColorStop(1, "rgba(181,154,255,.95)");
    lightCtx.beginPath();
    points.forEach(([x, y], i) => i ? lightCtx.lineTo(x, y) : lightCtx.moveTo(x, y));
    lightCtx.strokeStyle = gradient; lightCtx.lineWidth = 2; lightCtx.shadowBlur = 10; lightCtx.shadowColor = "rgba(98,216,255,.35)"; lightCtx.stroke(); lightCtx.shadowBlur = 0;
    const currentX = (phase / 100) * w;
    const currentY = h * .52 - (Math.sin(currentPhase) * .27 + Math.sin(currentPhase * 2) * .055) * h;
    lightCtx.beginPath(); lightCtx.arc(currentX, currentY, 4, 0, Math.PI * 2); lightCtx.fillStyle = "#eaf8ff"; lightCtx.fill();
    lightCtx.beginPath(); lightCtx.arc(currentX, currentY, 8, 0, Math.PI * 2); lightCtx.strokeStyle = "rgba(98,216,255,.45)"; lightCtx.stroke();
    if (cepheidStar) cepheidStar.style.transform = `scale(${.78 + (Math.sin(currentPhase) + 1) * .2})`;
  }
  function animateLightCurve() {
    if (!lightCurveRunning || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    phase = (phase + .12) % 100;
    if (phaseSlider) phaseSlider.value = String(Math.round(phase));
    if (phaseOutput) phaseOutput.value = `${Math.round(phase)}%`;
    drawLightCurve();
    lightCurveFrame = requestAnimationFrame(animateLightCurve);
  }
  phaseSlider?.addEventListener("input", () => {
    phase = Number(phaseSlider.value);
    if (phaseOutput) phaseOutput.value = `${Math.round(phase)}%`;
    drawLightCurve();
  });
  $("#lightCurveToggle")?.addEventListener("click", (event) => {
    lightCurveRunning = !lightCurveRunning;
    event.currentTarget.textContent = lightCurveRunning ? "PAUSE CYCLE" : "RUN CYCLE";
    cancelAnimationFrame(lightCurveFrame);
    if (lightCurveRunning) animateLightCurve();
  });
  drawLightCurve();
  animateLightCurve();

  // Replayable supernova illustration.
  $("#replayExplosion")?.addEventListener("click", () => {
    const stage = $("#explosionStage");
    stage.classList.remove("replay");
    void stage.offsetWidth;
    stage.classList.add("replay");
    $$(".explosion-ring, .explosion-particle", stage).forEach(node => {
      node.style.animation = "none";
      void node.offsetWidth;
      node.style.animation = "";
    });
  });

  // Procedural CMB-like map. It is explicitly a schematic, not real data.
  const cmbCanvas = $("#cmbMap");
  const cmbCtx = cmbCanvas?.getContext("2d");
  const contrastSlider = $("#cmbContrast");
  const contrastOutput = $("#contrastOutput");
  let cmbContrast = 100;
  function drawCmbMap() {
    if (!cmbCtx || !cmbCanvas) return;
    const w = cmbCanvas.width, h = cmbCanvas.height;
    cmbCtx.clearRect(0, 0, w, h);
    cmbCtx.save();
    cmbCtx.beginPath();
    cmbCtx.ellipse(w / 2, h / 2, w * .47, h * .44, 0, 0, Math.PI * 2);
    cmbCtx.clip();
    const image = cmbCtx.createImageData(w, h);
    // Deterministic smooth field from overlapping waves and seeded pseudo-noise.
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const nx = x / w, ny = y / h;
        const wave =
          Math.sin(nx * 27 + Math.cos(ny * 18) * 2.4) * .28 +
          Math.cos(ny * 31 + Math.sin(nx * 12) * 1.7) * .24 +
          Math.sin((nx + ny) * 48) * .12 +
          Math.cos((nx * 2 - ny) * 63) * .08 +
          Math.sin(nx * 93 + ny * 72) * .045;
        const value = wave * (cmbContrast / 100);
        let r, g, b;
        if (value < 0) {
          const t = clamp(-value * 2.1, 0, 1);
          r = 30 + t * 95; g = 53 + t * 105; b = 105 + t * 125;
        } else {
          const t = clamp(value * 2.1, 0, 1);
          r = 120 + t * 120; g = 69 + t * 125; b = 47 + t * 90;
        }
        const idx = (y * w + x) * 4;
        image.data[idx] = r; image.data[idx + 1] = g; image.data[idx + 2] = b; image.data[idx + 3] = 245;
      }
    }
    cmbCtx.putImageData(image, 0, 0);
    cmbCtx.strokeStyle = "rgba(231,240,255,.23)";
    cmbCtx.lineWidth = 2;
    cmbCtx.beginPath(); cmbCtx.ellipse(w / 2, h / 2, w * .47, h * .44, 0, 0, Math.PI * 2); cmbCtx.stroke();
    cmbCtx.restore();
  }
  contrastSlider?.addEventListener("input", () => {
    cmbContrast = Number(contrastSlider.value);
    if (contrastOutput) contrastOutput.value = `${cmbContrast}%`;
    drawCmbMap();
  });
  drawCmbMap();

  // Hubble Tension simulator.
  const localSlider = $("#localSlider");
  const cmbSlider = $("#cmbSlider");
  const localOutput = $("#localOutput");
  const cmbOutput = $("#cmbOutput");
  const gapOutput = $("#gapOutput");
  const correctionTarget = $("#correctionTarget");
  const correctionSlider = $("#correctionSlider");
  const correctionOutput = $("#correctionOutput");
  const graph = {
    local: $("#localMarker"),
    cmb: $("#cmbMarker"),
    gap: $("#gapLine"),
    localLabel: $("#localGraphLabel"),
    cmbLabel: $("#cmbGraphLabel"),
    adjusted: $("#adjustedMarker"),
    adjustedLabel: $("#adjustedGraphLabel"),
    status: $("#gapStatus")
  };
  const chart = { min: 55, max: 85, left: 70, right: 790 };
  const xFor = value => chart.left + ((value - chart.min) / (chart.max - chart.min)) * (chart.right - chart.left);
  const getBaseValues = () => ({ local: Number(localSlider.value), cmb: Number(cmbSlider.value) });
  const gap = (a, b) => Math.abs(a - b);

  function setRangeProgress(input) {
    const min = Number(input.min), max = Number(input.max), value = Number(input.value);
    const pct = ((value - min) / (max - min)) * 100;
    input.style.setProperty("--range-progress", `${pct}%`);
  }

  function updateSimulator() {
    if (!localSlider || !cmbSlider) return;
    const { local, cmb } = getBaseValues();
    const baseGap = gap(local, cmb);
    const target = correctionTarget.value;
    const adjustment = Number(correctionSlider.value);
    const original = target === "local" ? local : cmb;
    const adjusted = original + adjustment;
    const adjustedLocal = target === "local" ? adjusted : local;
    const adjustedCmb = target === "cmb" ? adjusted : cmb;
    const newGap = gap(adjustedLocal, adjustedCmb);

    localOutput.value = fmt(local);
    cmbOutput.value = fmt(cmb);
    gapOutput.textContent = fmt(baseGap);
    correctionOutput.value = `${adjustment > 0 ? "+" : ""}${fmt(adjustment)}`;
    $("#originalValue").textContent = fmt(original);
    $("#adjustedValue").textContent = fmt(adjusted);
    $("#originalGap").textContent = fmt(baseGap);
    $("#newGap").textContent = fmt(newGap);

    setRangeProgress(localSlider);
    setRangeProgress(cmbSlider);
    setRangeProgress(correctionSlider);

    const localX = xFor(local), cmbX = xFor(cmb);
    graph.local.setAttribute("cx", localX);
    graph.cmb.setAttribute("cx", cmbX);
    graph.gap.setAttribute("x1", Math.min(localX, cmbX));
    graph.gap.setAttribute("x2", Math.max(localX, cmbX));
    graph.localLabel.setAttribute("x", localX);
    graph.localLabel.textContent = fmt(local);
    graph.cmbLabel.setAttribute("x", cmbX);
    graph.cmbLabel.textContent = fmt(cmb);

    const adjustedX = xFor(adjusted);
    const adjustedY = target === "local" ? 122 : 122;
    const markerPath = `M ${adjustedX} ${adjustedY - 10} L ${adjustedX + 10} ${adjustedY} L ${adjustedX} ${adjustedY + 10} L ${adjustedX - 10} ${adjustedY} Z`;
    graph.adjusted.setAttribute("d", markerPath);
    graph.adjusted.setAttribute("opacity", Math.abs(adjustment) > 0.001 ? "1" : "0");
    graph.adjustedLabel.setAttribute("x", adjustedX);
    graph.adjustedLabel.setAttribute("y", target === "local" ? 147 : 112);
    graph.adjustedLabel.setAttribute("opacity", Math.abs(adjustment) > 0.001 ? "1" : "0");
    graph.adjustedLabel.textContent = `ADJUSTED ${fmt(adjusted)}`;

    if (baseGap < 0.05) {
      graph.status.textContent = "VALUES MATCH";
      graph.status.style.color = "#8ee7bb";
      graph.status.style.borderColor = "rgba(142,231,187,.3)";
    } else {
      graph.status.textContent = "BASELINE";
      graph.status.style.color = "#8ddfff";
      graph.status.style.borderColor = "rgba(99,216,255,.24)";
    }
  }

  [localSlider, cmbSlider, correctionSlider, correctionTarget].forEach(control => {
    control?.addEventListener("input", updateSimulator);
    control?.addEventListener("change", updateSimulator);
  });

  $("#exactMatchButton")?.addEventListener("click", () => {
    const { local, cmb } = getBaseValues();
    const needed = correctionTarget.value === "local" ? cmb - local : local - cmb;
    correctionSlider.value = String(clamp(needed, Number(correctionSlider.min), Number(correctionSlider.max)));
    updateSimulator();
  });

  $("#resetSimulator")?.addEventListener("click", () => {
    localSlider.value = "73";
    cmbSlider.value = "67.5";
    correctionTarget.value = "local";
    correctionSlider.value = "0";
    updateSimulator();
  });
  updateSimulator();

  // Hypothesis tabs.
  const hypothesisTabs = $$(".hypothesis-tab");
  const hypothesisPanels = $$(".hypothesis-panel");
  function activateHypothesis(number) {
    hypothesisTabs.forEach(tab => {
      const active = tab.dataset.hypothesis === String(number);
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    hypothesisPanels.forEach(panel => {
      const active = panel.id === `hyp-panel-${number}`;
      panel.classList.toggle("active", active);
      panel.hidden = !active;
    });
  }
  hypothesisTabs.forEach(tab => tab.addEventListener("click", () => activateHypothesis(tab.dataset.hypothesis)));

  // Guided presentation mode.
  const presentationSections = $$("[data-presentation-section]");
  const guideToggle = $("#guideToggle");
  const presentationControls = $("#presentationControls");
  const stepLabel = $("#presentationStep");
  const stepFill = $("#presentationProgressFill");
  let currentStep = 0;

  function setCurrentStep(index, shouldScroll = false) {
    currentStep = clamp(index, 0, presentationSections.length - 1);
    const section = presentationSections[currentStep];
    if (stepLabel) stepLabel.textContent = `${String(currentStep + 1).padStart(2, "0")} / ${String(presentationSections.length).padStart(2, "0")}`;
    if (stepFill) stepFill.style.width = `${((currentStep + 1) / presentationSections.length) * 100}%`;
    $("#previousSection").disabled = currentStep === 0;
    $("#nextSection").disabled = currentStep === presentationSections.length - 1;
    if (shouldScroll && section) section.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  guideToggle?.addEventListener("click", () => {
    const enabled = !document.body.classList.contains("guided-mode");
    document.body.classList.toggle("guided-mode", enabled);
    guideToggle.setAttribute("aria-pressed", String(enabled));
    if (enabled) {
      const visibleIndex = presentationSections.findIndex(section => {
        const rect = section.getBoundingClientRect();
        return rect.top < window.innerHeight * .55 && rect.bottom > 120;
      });
      setCurrentStep(visibleIndex >= 0 ? visibleIndex : 0);
    }
  });
  $("#previousSection")?.addEventListener("click", () => setCurrentStep(currentStep - 1, true));
  $("#nextSection")?.addEventListener("click", () => setCurrentStep(currentStep + 1, true));

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const index = presentationSections.indexOf(entry.target);
      if (index >= 0) setCurrentStep(index);
    });
  }, { rootMargin: "-25% 0px -55% 0px", threshold: 0 });
  presentationSections.forEach(section => sectionObserver.observe(section));

  document.addEventListener("keydown", event => {
    if (!document.body.classList.contains("guided-mode")) return;
    if (["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
    if (event.key === "ArrowRight") { event.preventDefault(); setCurrentStep(currentStep + 1, true); }
    if (event.key === "ArrowLeft") { event.preventDefault(); setCurrentStep(currentStep - 1, true); }
    if (event.key === "Escape") {
      document.body.classList.remove("guided-mode");
      guideToggle?.setAttribute("aria-pressed", "false");
    }
  });

  // Scroll progress, active navigation and back-to-top.
  const progressBar = $("#progressBar");
  const backToTop = $("#backToTop");
  const navLinks = $$(".main-nav a");
  const sectionIds = ["overview", "methods", "simulator", "hypotheses", "evidence", "sources"];
  function onScroll() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progressBar) progressBar.style.width = `${progress}%`;
    backToTop?.classList.toggle("visible", window.scrollY > 500);
    let active = "";
    sectionIds.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top < window.innerHeight * .42) active = id;
    });
    navLinks.forEach(link => link.classList.toggle("active", link.dataset.nav === active));
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // Mobile navigation.
  const mobileMenuButton = $("#mobileMenuButton");
  const mainNav = $(".main-nav");
  mobileMenuButton?.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    mobileMenuButton.setAttribute("aria-expanded", String(open));
    mobileMenuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  navLinks.forEach(link => link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    mobileMenuButton?.setAttribute("aria-expanded", "false");
  }));

  // Reveal sections as they enter the viewport.
  const revealTargets = $$(".section-heading, .measurement-board, .overview-visual, .method-tabs, .method-panel, .simulator-shell, .correction-lab, .hypothesis-layout, .evidence-grid, .reference-list");
  revealTargets.forEach(el => el.classList.add("reveal"));
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .08 });
  revealTargets.forEach(el => revealObserver.observe(el));
})();
