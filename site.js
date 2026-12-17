(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- contact details ---------- */
  const PAYMENTS = window.ONBOARDBRIDGE_PAYMENTS || {};
  const CONTACT = { email: PAYMENTS.email || "onboardbridge@gmail.com", whatsapp: PAYMENTS.whatsapp || "254740417197" };

  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const dateEl = $("#desired_date");
  if (dateEl) {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    dateEl.min = now.toISOString().slice(0, 10);
  }

  const mailBtn = $("#mailBtn");
  if (CONTACT.email && mailBtn) {
    mailBtn.href = "mailto:" + CONTACT.email;
    mailBtn.textContent = "Email the studio";
    mailBtn.hidden = false;
  }
  const waBtn = $("#waBtn");
  if (CONTACT.whatsapp && waBtn) {
    waBtn.href = "https://wa.me/" + CONTACT.whatsapp.replace(/[^0-9]/g, "");
    waBtn.textContent = "WhatsApp +254 740417197";
    waBtn.hidden = false;
  }

  /* ---------- open a linked policy panel ---------- */
  const openLinkedDetail = () => {
    if (!location.hash) return;
    const target = document.getElementById(location.hash.slice(1));
    if (target && target.tagName === "DETAILS") target.open = true;
  };
  window.addEventListener("hashchange", openLinkedDetail);
  document.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.getElementById(link.getAttribute("href").slice(1));
    if (target && target.tagName === "DETAILS") target.open = true;
  });
  openLinkedDetail();

  /* ---------- header / mobile navigation / scroll progress ---------- */
  const header = $("#header");
  const nav = $("#primaryNav");
  const navToggle = $("#navToggle");
  const scrollBar = $("#scrollBar");

  const setNav = (open) => {
    nav.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  navToggle.addEventListener("click", () => setNav(navToggle.getAttribute("aria-expanded") !== "true"));
  $$("#primaryNav a").forEach(a => a.addEventListener("click", () => setNav(false)));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      setNav(false);
      navToggle.focus();
    }
  });

  const onScroll = () => {
    const top = window.scrollY || document.documentElement.scrollTop;
    header.classList.toggle("is-scrolled", top > 24);
    const height = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollBar) scrollBar.style.width = (height > 0 ? Math.min(top / height, 1) * 100 : 0) + "%";
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  if (!reduceMotion.matches && "IntersectionObserver" in window) {
    const revealEls = $$("[data-reveal]");
    revealEls.forEach(el => el.classList.add("reveal"));
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    revealEls.forEach(el => io.observe(el));
  }

  /* ---------- currency display ---------- */
  const currencyNote = $("#currencyNote");
  const setCurrency = cur => {
    document.body.dataset.currency = cur;
    $$("[data-currency-btn]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.currencyBtn === cur)));
    if (currencyNote) {
      currencyNote.textContent = cur === "KES"
        ? "Showing introductory prices in Kenyan shillings."
        : "Showing introductory prices in US dollars.";
    }
  };
  $$("[data-currency-btn]").forEach(btn => btn.addEventListener("click", () => setCurrency(btn.dataset.currencyBtn)));

  /* ---------- service / package prefill ---------- */
  const PACKAGES = {
    "Website development": ["Starter website", "Business website", "Business Plus website", "Custom website"],
    "Business automation": ["Excel tracker", "CRM setup", "Business dashboard", "Customer support workflow", "Custom automation"],
    "Excel and data dashboards": ["Excel tracker", "Business dashboard", "Custom dashboard"],
    "CRM setup and management": ["CRM setup", "CRM setup and management", "Custom"],
    "Lead generation and prospect research": ["50 researched prospects", "100 researched prospects", "Monthly prospecting support"],
    "Appointment setting support": ["Custom engagement"],
    "Social media content": ["Content starter", "Monthly content plan", "Custom engagement"],
    "AI-assisted business solutions": ["Custom engagement"],
    "Website maintenance": ["Monthly care plan", "Ad-hoc support"],
    "Other / not sure yet": []
  };
  const serviceEl = $("#service");
  const packageEl = $("#package");

  const refreshPackages = (service, preselect) => {
    if (!packageEl) return;
    const list = PACKAGES[service] || [];
    packageEl.innerHTML = '<option value="">Not sure / custom</option>' +
      list.map(p => '<option>' + p.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</option>").join("");
    if (preselect && list.includes(preselect)) packageEl.value = preselect;
  };
  if (serviceEl) {
    serviceEl.addEventListener("change", () => refreshPackages(serviceEl.value, ""));
  }
  $$("[data-service-link]").forEach(link => {
    link.addEventListener("click", () => {
      const service = link.dataset.serviceLink;
      if (serviceEl && Array.from(serviceEl.options).some(o => o.value === service)) {
        serviceEl.value = service;
      }
      refreshPackages(service || "", link.dataset.package || "");
      const status = $("#formStatus");
      if (status) { status.textContent = ""; status.classList.remove("is-error"); }
    });
  });

  /* ---------- card spotlight ---------- */
  if (window.matchMedia("(pointer: fine)").matches && !reduceMotion.matches) {
    $$(".cap-card, .plan").forEach(card => {
      card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left) + "px");
        card.style.setProperty("--my", (e.clientY - r.top) + "px");
      }, { passive: true });
    });
  }
})();

(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- in-house demonstration projects ---------- */
  const DEMOS = {
    restaurant: {
      title: "Saffron & Smoke — restaurant website demo",
      desc: "An original OnboardBridge demo website, designed and built in-house for a fictional Nairobi restaurant. A warm, menu-led layout brings the atmosphere, opening details and table-booking action together.",
      points: ["Restaurant identity, menu highlights and visit details", "Clear table-booking action throughout the page", "Responsive layout designed for local discovery"],
      service: "Website development"
    },
    cleaning: {
      title: "Brightline Clean — service website demo",
      desc: "An original OnboardBridge demo website for a fictional cleaning team. It turns a service offer into a clear, reassuring experience with a direct route to a quote.",
      points: ["Distinct home, office and deep-clean service routes", "Prominent quote request and contact action", "Trust-focused content structure for a local service"],
      service: "Website development"
    },
    consultant: {
      title: "M. Achieng — consultant portfolio demo",
      desc: "An original OnboardBridge portfolio demo for a fictional independent strategy consultant. Editorial typography and focused messaging make the expertise and next step easy to understand.",
      points: ["Clear positioning and specialisms above the fold", "Editorial layout for approach and work highlights", "Direct enquiry path with a strong call to action"],
      service: "Website development"
    },
    shop: {
      title: "Kito Supplies — catalogue website demo",
      desc: "An original OnboardBridge demo website for a fictional small-business supplier. It presents a considered product range with a lightweight path from browsing to an enquiry.",
      points: ["Product categories and scannable catalogue cards", "Product details designed for simple enquiries", "Responsive storefront without an unnecessary checkout"],
      service: "Website development"
    },
    dashboard: {
      title: "Sales overview — dashboard demo",
      desc: "An original OnboardBridge dashboard demo showing how sample sales data can become a useful monthly business view. All figures shown are illustrative, not client results.",
      points: ["Revenue, order volume and average sale indicators", "Six-month trend view with clear labels", "At-a-glance summaries for practical decisions"],
      service: "Excel and data dashboards"
    },
    crm: {
      title: "Pipeline — CRM demo",
      desc: "An original OnboardBridge CRM demo using fictional contacts and companies. It shows how a small team can see pipeline stages and keep the next action visible.",
      points: ["Lead stages from new enquiry to proposal", "Next actions and follow-up timing", "Pipeline summary for a quick team review"],
      service: "CRM setup and management"
    },
    leads: {
      title: "Prospect research — lead generation demo",
      desc: "An original OnboardBridge research-sheet demo populated with fictional sample businesses and contact details. It illustrates how source checks and fit notes can make a prospect list more useful.",
      points: ["Company, contact and qualification fields", "Source references alongside each record", "Review flags to support responsible outreach"],
      service: "Lead generation and prospect research"
    },
    automation: {
      title: "New enquiry workflow — automation demo",
      desc: "An original OnboardBridge workflow demo illustrating how an enquiry can be added to a lead tracker, notify a team and create a follow-up task. The screen depicts a sample workflow, not a live integration.",
      points: ["Form-to-tracker hand-off", "Immediate internal notification", "Follow-up task scheduled for the next business day"],
      service: "Business automation"
    }
  };

  const dialog = $("#demoDialog");
  const dialogTitle = $("#dialogTitle");
  const dialogDesc = $("#dialogDesc");
  const dialogList = $("#dialogList");
  const dialogCta = $("#dialogCta");
  let activeDemo = null;

  const openDemo = key => {
    const data = DEMOS[key];
    if (!data || !dialog) return;
    activeDemo = data;
    dialogTitle.textContent = data.title;
    dialogDesc.textContent = data.desc;
    dialogList.innerHTML = data.points.map(p =>
      '<li><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m4 10 4 4 8-9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>' + p + "</li>"
    ).join("");
    dialogCta.dataset.serviceLink = data.service;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  };

  $$("[data-demo]").forEach(btn => btn.addEventListener("click", () => openDemo(btn.dataset.demo)));
  const closeDialog = () => {
    if (!dialog) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  };
  $("#dialogClose").addEventListener("click", closeDialog);
  if (dialog) {
    dialog.addEventListener("click", e => { if (e.target === dialog) closeDialog(); });
    dialog.addEventListener("close", () => { activeDemo = null; });
  }
  if (dialogCta) {
    dialogCta.addEventListener("click", () => {
      const service = dialogCta.dataset.serviceLink;
      const serviceEl = $("#service");
      const packageEl = $("#package");
      const PACKAGES = {
        "Website development": ["Starter website", "Business website", "Business Plus website", "Custom website"],
        "Business automation": ["Excel tracker", "CRM setup", "Business dashboard", "Customer support workflow", "Custom automation"],
        "Excel and data dashboards": ["Excel tracker", "Business dashboard", "Custom dashboard"],
        "CRM setup and management": ["CRM setup", "CRM setup and management", "Custom"],
        "Lead generation and prospect research": ["50 researched prospects", "100 researched prospects", "Monthly prospecting support"],
        "Appointment setting support": ["Custom engagement"],
        "Social media content": ["Content starter", "Monthly content plan", "Custom engagement"],
        "AI-assisted business solutions": ["Custom engagement"],
        "Website maintenance": ["Monthly care plan", "Ad-hoc support"],
        "Other / not sure yet": []
      };
      if (serviceEl && service) serviceEl.value = service;
      if (packageEl && service) {
        const list = PACKAGES[service] || [];
        packageEl.innerHTML = '<option value="">Not sure / custom</option>' + list.map(p => "<option>" + p.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</option>").join("");
      }
      closeDialog();
    });
  }

  /* ---------- enquiry form ---------- */
  const form = $("#enquiryForm");
  const formStatus = $("#formStatus");
  const formSuccess = $("#formSuccess");
  const submitBtn = $("#submitBtn");
  const staticSiteNotice = $("#staticSiteNotice");
  const staticOnly = document.documentElement.dataset.staticOnly === "true";

  if (staticOnly && form && staticSiteNotice) {
    form.hidden = true;
    staticSiteNotice.hidden = false;
  }

  const setStatus = (message, isError) => {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.classList.toggle("is-error", Boolean(isError));
  };

  if (form && !staticOnly) {
    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (!form.reportValidity()) {
        setStatus("Please complete the required fields.", true);
        return;
      }
      const original = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = "Sending…";
      setStatus("", false);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      try {
        const payload = Object.fromEntries(new FormData(form).entries());
        const response = await fetch("/api/enquiries", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
        let result = {};
        try { result = await response.json(); } catch (err) { result = {}; }
        if (!response.ok) throw new Error(result.error || "The enquiry could not be sent. Please check the form and try again.");
        form.hidden = true;
        formSuccess.hidden = false;
        setStatus("", false);
        formSuccess.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "center" });
      } catch (err) {
        const timedOut = err.name === "AbortError";
        const offline = err instanceof TypeError || err.message === "Failed to fetch";
        setStatus(timedOut
          ? "The enquiry timed out. Check your connection and try again."
          : offline
            ? "The enquiry service is unavailable. Make sure the local OnboardBridge server is running, then try again."
            : err.message, true);
      } finally {
        clearTimeout(timer);
        submitBtn.disabled = false;
        submitBtn.innerHTML = original;
      }
    });
  }

  const sendAnother = $("#sendAnother");
  if (sendAnother) {
    sendAnother.addEventListener("click", () => {
      form.reset();
      form.hidden = false;
      formSuccess.hidden = true;
      setStatus("", false);
      const packageEl = $("#package");
      if (packageEl) packageEl.innerHTML = '<option value="">Not sure / custom</option>';
      $("#name").focus();
    });
  }
})();

(async () => {
  "use strict";
  const host = document.getElementById("scene");
  if (!host) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = window.matchMedia("(max-width: 820px)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;

  const hasWebGL = (() => {
    try {
      const canvas = document.createElement("canvas");
      return Boolean(window.WebGLRenderingContext && (canvas.getContext("webgl2") || canvas.getContext("webgl")));
    } catch (err) {
      return false;
    }
  })();
  if (!hasWebGL) return;

  let THREE;
  try {
    THREE = await import("/three.module.min.js");
  } catch (err) {
    return; // quiet fallback: the CSS orb stays visible
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !small, powerPreference: "high-performance" });
  } catch (err) {
    return;
  }

  const width = host.clientWidth || 540;
  const height = host.clientHeight || 560;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.35 : 1.75));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
  camera.position.set(0, 0, 10);
  camera.lookAt(0, 0, 0);

  const group = new THREE.Group();
  group.scale.setScalar(0.82);
  group.rotation.set(0.1, -0.26, -0.04);
  scene.add(group);

  const positions = [];
  const colors = [];
  const left = [];
  const right = [];

  const makeCluster = (center, count, colorHex, target, spreadX, spreadY, spreadZ) => {
    const base = new THREE.Color(colorHex);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = Math.cbrt(Math.random());
      const v = new THREE.Vector3(
        center.x + Math.sin(phi) * Math.cos(theta) * r * spreadX,
        center.y + Math.cos(phi) * r * spreadY,
        center.z + Math.sin(phi) * Math.sin(theta) * r * spreadZ
      );
      target.push(v);
      positions.push(v.x, v.y, v.z);
      const c = base.clone();
      c.offsetHSL((Math.random() - 0.5) * 0.04, 0, (Math.random() - 0.5) * 0.16);
      colors.push(c.r, c.g, c.b);
    }
  };

  makeCluster(new THREE.Vector3(-1.92, 0.12, 0.05), small ? 46 : 78, 0x5fe6ff, left, 1.05, 0.95, 0.78);
  makeCluster(new THREE.Vector3(1.92, -0.14, -0.18), small ? 46 : 78, 0x9a8cff, right, 1.05, 0.95, 0.78);

  const dotGeo = new THREE.BufferGeometry();
  dotGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  dotGeo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  const dots = new THREE.Points(dotGeo, new THREE.PointsMaterial({
    size: 0.055,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  }));
  group.add(dots);

  // The bridge: curved connections between the two node clusters.
  const linePositions = [];
  const lineColors = [];
  const cyan = new THREE.Color(0x5fe6ff);
  const violet = new THREE.Color(0x9a8cff);
  const bridgeCount = small ? 9 : 18;
  for (let i = 0; i < bridgeCount; i++) {
    const a = left[Math.floor(Math.random() * left.length)];
    const b = right[Math.floor(Math.random() * right.length)];
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.y += 0.4 + Math.random() * 1.35;
    mid.z += (Math.random() - 0.5) * 0.9;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const points = curve.getPoints(24);
    for (let j = 0; j < points.length - 1; j++) {
      const p1 = points[j];
      const p2 = points[j + 1];
      const t = j / (points.length - 1);
      const c = cyan.clone().lerp(violet, t);
      linePositions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
      lineColors.push(c.r, c.g, c.b, c.r, c.g, c.b);
    }
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
  lineGeo.setAttribute("color", new THREE.Float32BufferAttribute(lineColors, 3));
  group.add(new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  })));

  // Faint surrounding dust for depth.
  const dustPositions = [];
  const dustCount = small ? 150 : 280;
  for (let i = 0; i < dustCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 2.8 + Math.random() * 3.4;
    dustPositions.push(
      Math.sin(phi) * Math.cos(theta) * r,
      Math.cos(phi) * r * 0.8,
      Math.sin(phi) * Math.sin(theta) * r * 0.75
    );
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.Float32BufferAttribute(dustPositions, 3));
  group.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0x8fb6da,
    size: 0.028,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  })));

  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = glowCanvas.height = 128;
  const gctx = glowCanvas.getContext("2d");
  const gradient = gctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(180,240,255,0.85)");
  gradient.addColorStop(0.4, "rgba(95,190,255,0.22)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  gctx.fillStyle = gradient;
  gctx.fillRect(0, 0, 128, 128);
  const glowTexture = new THREE.CanvasTexture(glowCanvas);

  const makeGlow = (x, y, z, color, scale, opacity) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture,
      color: color,
      transparent: true,
      opacity: opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    }));
    sprite.position.set(x, y, z);
    sprite.scale.setScalar(scale);
    group.add(sprite);
  };
  makeGlow(-1.92, 0.12, 0.05, 0x4fd8f5, 2.9, 0.5);
  makeGlow(1.92, -0.14, -0.18, 0x8f7dff, 2.9, 0.45);

  const ringMatA = new THREE.MeshBasicMaterial({ color: 0x63d8ff, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending });
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.006, 4, 160), ringMatA);
  ringA.rotation.set(1.28, 0.22, 0);
  group.add(ringA);

  const ringMatB = new THREE.MeshBasicMaterial({ color: 0x9a8cff, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending });
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.005, 4, 160), ringMatB);
  ringB.rotation.set(-0.62, -0.3, 0.5);
  group.add(ringB);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.62, 1),
    new THREE.MeshBasicMaterial({ color: 0x9fe8ff, wireframe: true, transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  group.add(core);

  const shards = [];
  for (let i = 0; i < (small ? 3 : 5); i++) {
    const shard = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.07 + Math.random() * 0.05, 0),
      new THREE.MeshBasicMaterial({ color: i % 2 ? 0x9a8cff : 0x5fe6ff, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    const angle = (i / 5) * Math.PI * 2;
    shard.position.set(Math.cos(angle) * 2.55, Math.sin(angle) * 1.1, Math.sin(angle) * 0.8);
    shards.push(shard);
    group.add(shard);
  }

  let targetX = 0;
  let targetY = 0;
  let mouseX = 0;
  let mouseY = 0;

  if (!reduced && !coarse) {
    window.addEventListener("pointermove", e => {
      targetX = (e.clientX / window.innerWidth) - 0.5;
      targetY = (e.clientY / window.innerHeight) - 0.5;
    }, { passive: true });
  }

  const clock = new THREE.Clock();
  let visible = true;
  let rafId = 0;

  const draw = () => {
    const t = clock.getElapsedTime();
    if (!reduced) {
      mouseX += (targetX - mouseX) * 0.045;
      mouseY += (targetY - mouseY) * 0.045;
      group.rotation.y = -0.26 + mouseX * 0.34 + Math.sin(t * 0.12) * 0.055;
      group.rotation.x = 0.1 + mouseY * 0.2 + Math.sin(t * 0.24) * 0.02;
      ringA.rotation.z = t * 0.07;
      ringB.rotation.z = -t * 0.055;
      core.rotation.y = t * 0.16;
      core.rotation.x = Math.sin(t * 0.3) * 0.12;
      shards.forEach((shard, i) => {
        shard.rotation.x = t * (0.2 + i * 0.03);
        shard.rotation.y = t * (0.16 + i * 0.02);
      });
      camera.position.x = mouseX * 0.5;
      camera.position.y = -mouseY * 0.32;
      camera.lookAt(0, 0, 0);
    }
    renderer.render(scene, camera);
  };

  const loop = () => {
    rafId = requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    draw();
  };

  const resize = () => {
    const w = host.clientWidth || width;
    const h = host.clientHeight || height;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };

  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(resize);
    ro.observe(host);
  } else {
    window.addEventListener("resize", resize, { passive: true });
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
    }, { rootMargin: "120px" });
    io.observe(host);
  }

  draw();
  host.classList.add("is-live");

  if (!reduced) {
    loop();
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && visible) draw();
    }, { passive: true });
  }
})();