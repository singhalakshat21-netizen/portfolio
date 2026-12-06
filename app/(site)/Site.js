"use client";

import { useEffect, useRef, useState } from "react";

const navItems = ["Work", "Services", "Process", "FAQ"];
const sectionIds = ["top", "work", "services", "process", "why", "quote", "faq", "contact"];

function ArrowLink({ href, children, secondary = false }) {
  return <a className={secondary ? "button button-secondary" : "button"} href={href}>{children}<span aria-hidden="true">↗</span></a>;
}

function SectionHeading({ eyebrow, title, description }) {
  return <div className="section-heading"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{description ? <p>{description}</p> : null}</div>;
}

function DemoPoster({ variant }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (context) drawDemoFrame(context, variant, 0, readAccent());
  }, [variant]);

  return <canvas ref={canvasRef} className="project-poster" width="1280" height="720" aria-hidden="true" />;
}

function DemoVideo({ variant, className = "" }) {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const [noStream, setNoStream] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    let frameId = 0;
    const accent = readAccent();
    const canStream = video && typeof canvas.captureStream === "function";
    let stream = null;
    if (canStream) {
      stream = canvas.captureStream(24);
      video.srcObject = stream;
      video.play().catch(() => {});
      setNoStream(false);
    } else {
      setNoStream(true);
    }

    const paint = (time) => {
      drawDemoFrame(context, variant, time / 1000, accent);
      frameId = window.requestAnimationFrame(paint);
    };
    frameId = window.requestAnimationFrame(paint);

    return () => {
      window.cancelAnimationFrame(frameId);
      if (stream) stream.getTracks().forEach((track) => track.stop());
      if (video) video.srcObject = null;
    };
  }, [variant]);

  return (
    <div className={"demo-video " + (noStream ? "no-stream " : "") + className}>
      <canvas ref={canvasRef} width="1280" height="720" aria-hidden="true" />
      {!noStream ? <video ref={videoRef} autoPlay muted playsInline aria-label="Animated website preview demo" /> : null}
    </div>
  );
}

function readAccent() {
  if (typeof window === "undefined") return "";
  return getComputedStyle(document.documentElement).getPropertyValue("--orange").trim();
}

// An uploaded image wins; otherwise the animated demo artwork is shown.
function MediaOrDemo({ image, variant, className = "" }) {
  if (image) return <img className={"media-img " + className} src={image} alt="" />;
  return <DemoVideo variant={variant} className={className} />;
}

function drawDemoFrame(ctx, variant, time, accentColor) {
  const width = 1280;
  const height = 720;
  const orange = accentColor || "#f97316";
  const cream = "#eee8df";
  const pale = "#f4f2ee";
  const isEditorial = variant === "editorial";
  const background = isEditorial ? "#e9e4dc" : "#0c0d10";
  const panel = isEditorial ? "#f6f3ee" : "#17191e";
  const ink = isEditorial ? "#1c1b1b" : "#eef0f2";
  const muted = isEditorial ? "#77736e" : "#9097a2";
  const accent = isEditorial ? "#ba5524" : orange;
  const card = (x, y, w, h, fill, radius = 12) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
  };
  const label = (text, x, y, size = 20, color = ink, weight = 500) => {
    ctx.fillStyle = color;
    ctx.font = weight + " " + size + "px Arial, sans-serif";
    ctx.fillText(text, x, y);
  };
  const line = (x, y, w, color, thickness = 2) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, thickness);
  };

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = panel;
  ctx.fillRect(0, 0, width, 76);
  ctx.fillStyle = isEditorial ? "#d7d1c8" : "#262930";
  ctx.fillRect(0, 75, width, 1);
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(61, 38, 13, 0, Math.PI * 2);
  ctx.fill();
  label(variant === "commerce" ? "YOUR STORE" : variant === "dashboard" ? "DASHBOARD" : variant === "editorial" ? "YOUR BRAND" : "RAVINDRA", 88, 45, 22, ink, 700);
  label("WORK", 816, 43, 15, muted, 600);
  label("ABOUT", 912, 43, 15, muted, 600);
  label("CONTACT", 1018, 43, 15, muted, 600);
  card(1144, 19, 94, 39, accent, 8);
  label(variant === "commerce" ? "SHOP NOW" : "LET'S TALK", 1160, 44, 13, "#24150f", 700);

  if (variant === "dashboard") {
    ctx.fillStyle = "#121419";
    ctx.fillRect(0, 76, 220, height - 76);
    label("Workspace", 32, 125, 15, muted, 600);
    ["Overview", "Customers", "Projects", "Reports", "Settings"].forEach((item, index) => {
      if (index === 0) card(17, 145 + index * 55, 187, 43, "#262a32", 8);
      label(item, 49, 174 + index * 55, 16, index === 0 ? ink : muted, index === 0 ? 600 : 400);
      ctx.fillStyle = index === 0 ? accent : "#555b66";
      ctx.beginPath();
      ctx.arc(32, 168 + index * 55, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    label("Overview", 264, 139, 30, ink, 700);
    label("Here’s what’s happening with your business today.", 264, 170, 15, muted, 400);
    ["$48,290", "1,842", "74.8%"].forEach((value, index) => {
      const x = 264 + index * 310;
      card(x, 203, 286, 118, panel, 12);
      label(["Revenue", "New customers", "Conversion"][index], x + 22, 238, 14, muted, 500);
      label(value, x + 22, 282, 29, ink, 700);
      label(index === 0 ? "+12.8%" : index === 1 ? "+8.4%" : "+3.2%", x + 198, 281, 14, "#71d9ad", 600);
    });
    card(264, 342, 920, 310, panel, 12);
    label("Revenue over time", 290, 382, 19, ink, 600);
    label("Last 30 days", 1034, 380, 13, muted, 500);
    for (let i = 0; i < 4; i++) line(293, 431 + i * 55, 857, "#30333b", 1);
    ctx.beginPath();
    ctx.moveTo(298, 572);
    for (let i = 0; i < 24; i++) {
      const x = 298 + i * 37;
      const y = 554 - Math.sin(i * 0.48 + time * 0.8) * 35 - (i / 24) * 123 - Math.sin(i * 1.9) * 15;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.lineTo(1150, 620);
    ctx.lineTo(298, 620);
    ctx.closePath();
    const glow = ctx.createLinearGradient(0, 450, 0, 630);
    glow.addColorStop(0, "rgba(249,115,22,.22)");
    glow.addColorStop(1, "rgba(249,115,22,0)");
    ctx.fillStyle = glow;
    ctx.fill();
    return;
  }

  if (variant === "editorial") {
    label("OBJECTS FOR LIVING", 86, 146, 13, accent, 700);
    label("A quieter kind", 83, 238, 62, ink, 700);
    label("of everyday.", 83, 304, 62, ink, 700);
    label("Thoughtful pieces and timeless forms,", 87, 353, 19, muted, 400);
    label("designed to stay with you.", 87, 381, 19, muted, 400);
    card(87, 418, 162, 48, accent, 4);
    label("EXPLORE THE EDIT", 104, 449, 12, "#fff8f1", 700);
    const grad = ctx.createLinearGradient(610, 105, 1115, 626);
    grad.addColorStop(0, "#b98a69");
    grad.addColorStop(.52, "#ded1bf");
    grad.addColorStop(1, "#7f7566");
    card(590, 105, 600, 520, grad, 4);
    ctx.fillStyle = "rgba(45,31,23,.22)";
    ctx.fillRect(590, 105, 600, 520);
    ctx.fillStyle = "#44352a";
    ctx.beginPath();
    ctx.ellipse(887 + Math.sin(time * .4) * 12, 463, 172, 70, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d9c2a7";
    ctx.beginPath();
    ctx.roundRect(753, 264, 264, 218, 36);
    ctx.fill();
    ctx.fillStyle = "#b39b82";
    ctx.fillRect(782, 289, 206, 14);
    ctx.fillStyle = "#c4ad91";
    ctx.fillRect(807, 482, 18, 87);
    ctx.fillRect(947, 482, 18, 87);
    label("COLLECTION 01     /     FORM & FUNCTION", 624, 588, 12, pale, 600);
    return;
  }

  if (variant === "commerce") {
    label("NEW SEASON · 2026", 88, 142, 13, accent, 700);
    label("Move at your", 84, 235, 60, ink, 700);
    label("own pace.", 84, 301, 60, ink, 700);
    label("Performance footwear for every kind", 88, 348, 18, muted, 400);
    label("of forward motion.", 88, 375, 18, muted, 400);
    card(88, 416, 143, 49, accent, 5);
    label("SHOP THE DROP", 106, 447, 13, "#27160d", 700);
    card(550, 110, 630, 443, "#25272b", 18);
    const shoe = ctx.createLinearGradient(600, 320, 1100, 500);
    shoe.addColorStop(0, "#faf3e7");
    shoe.addColorStop(.6, "#bbb4a9");
    shoe.addColorStop(1, "#f97316");
    ctx.fillStyle = shoe;
    ctx.beginPath();
    ctx.ellipse(865 + Math.sin(time * .6) * 15, 373, 250, 95, -.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4eee6";
    ctx.beginPath();
    ctx.ellipse(876, 411, 235, 38, -.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4b4b4b";
    for (let i = 0; i < 5; i++) line(784 + i * 25, 349 - i * 6, 62, "#4b4b4b", 5);
    label("YOUR STORE / PRODUCT 01", 583, 515, 13, "#d8d3ca", 600);
    card(254, 565, 200, 92, panel, 12);
    card(475, 565, 200, 92, panel, 12);
    card(696, 565, 200, 92, panel, 12);
    label("LIGHTWEIGHT", 278, 600, 12, muted, 600);
    label("ALL TERRAIN", 499, 600, 12, muted, 600);
    label("MADE TO MOVE", 720, 600, 12, muted, 600);
    return;
  }

  ctx.fillStyle = "#111318";
  ctx.fillRect(0, 76, 250, height - 76);
  label("FREELANCE WEB DEVELOPER", 45, 135, 12, accent, 700);
  label("Websites that", 42, 238, 54, ink, 700);
  label("work for you.", 42, 301, 54, ink, 700);
  label("Shopify, WordPress and custom sites.", 46, 349, 17, muted, 400);
  card(46, 388, 152, 46, accent, 5);
  label("START A PROJECT", 64, 417, 12, "#28160d", 700);
  card(292, 120, 930, 514, "#171a20", 14);
  card(315, 142, 884, 38, "#22252c", 7);
  ["#f06c53", "#e6b75c", "#5bc295"].forEach((color, index) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(336 + index * 21, 161, 5, 0, Math.PI * 2);
    ctx.fill();
  });
  label("app / dashboard.tsx", 409, 166, 12, muted, 400);
  for (let i = 0; i < 10; i++) {
    const y = 224 + i * 32;
    const length = 210 + ((i * 73) % 330);
    line(353, y, 34 + (i % 3) * 15, i % 2 ? "#8a8cf2" : accent, 5);
    line(407 + (i % 3) * 15, y, length, i % 3 ? "#8c9baa" : "#6fc7a7", 5);
    if (i % 2 === 0) line(620 + (i % 4) * 18, y, 126 + (i % 3) * 21, "#d6b45f", 5);
  }
  card(826, 210, 324, 300, "#252933", 10);
  label("PREVIEW", 850, 248, 12, accent, 700);
  card(850, 272, 275, 161, "#363b46", 6);
  for (let i = 0; i < 3; i++) card(871 + i * 80, 300 + Math.sin(time + i) * 7, 61, 78, ["#a35d3d", "#6f8f80", "#d0b88d"][i], 5);
  line(871, 454, 220, "#868b96", 4);
  line(871, 470, 158, "#626873", 4);
  ctx.fillStyle = "#6bc69a";
  ctx.beginPath();
  ctx.arc(1112, 597, 7, 0, Math.PI * 2);
  ctx.fill();
  label("DESIGN  ·  BUILD  ·  LAUNCH", 873, 603, 12, "#d6d7dc", 600);
}

const pad = (n) => String(n).padStart(2, "0");

export default function Site({ content }) {
  const { general, projects, services, steps, reasons, quote, faqs, metrics } = content;
  const hasWhatsApp = Boolean(general.whatsappLink);
  const waLink = hasWhatsApp
    ? general.whatsappLink + (general.whatsappMessage ? (general.whatsappLink.includes("?") ? "&" : "?") + "text=" + encodeURIComponent(general.whatsappMessage) : "")
    : "#contact";
  const waTarget = hasWhatsApp ? { target: "_blank", rel: "noreferrer" } : {};
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("top");
  const [progress, setProgress] = useState(0);
  const [activeProject, setActiveProject] = useState(0);
  const [activeService, setActiveService] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const [formState, setFormState] = useState("idle");
  const [formError, setFormError] = useState("");
  const dragOriginRef = useRef(null);
  const suppressProjectClickRef = useRef(false);
  const carouselStageRef = useRef(null);
  const lastWheelAtRef = useRef(0);
  const projectCount = projects.length;

  useEffect(() => {
    const updateProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0);
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveSection(entry.target.id || "top");
      });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
    sectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => {
      window.removeEventListener("scroll", updateProgress);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const stage = carouselStageRef.current;
    if (!stage || !projectCount) return;
    const onWheel = (event) => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (Math.abs(delta) < 8) return;
      event.preventDefault();
      const now = Date.now();
      if (now - lastWheelAtRef.current < 180) return;
      lastWheelAtRef.current = now;
      setActiveProject((current) => (current + (delta > 0 ? 1 : -1) + projectCount) % projectCount);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [projectCount]);

  useEffect(() => {
    if (!previewExpanded) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setPreviewExpanded(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewExpanded]);

  async function handleSubmit(event) {
    event.preventDefault();
    setFormState("sending");
    setFormError("");
    const form = event.currentTarget;
    const values = new FormData(form);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: values.get("name"), email: values.get("email"), brief: values.get("brief") }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "The message could not be sent.");
      }
      form.reset();
      setFormState("success");
    } catch (error) {
      setFormError(error.message || "");
      setFormState("error");
    }
  }

  function shiftProject(direction) {
    if (!projects.length) return;
    setActiveProject((current) => (current + direction + projects.length) % projects.length);
  }

  function handleCarouselPointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragOriginRef.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handleCarouselPointerUp(event) {
    if (dragOriginRef.current === null) return;
    const delta = event.clientX - dragOriginRef.current;
    dragOriginRef.current = null;
    if (Math.abs(delta) < 35) return;
    suppressProjectClickRef.current = true;
    window.setTimeout(() => { suppressProjectClickRef.current = false; }, 0);
    shiftProject(delta < 0 ? 1 : -1);
  }

  function handleCarouselKeyDown(event) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      shiftProject(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      shiftProject(-1);
    }
  }

  const selectedProject = projects[activeProject];
  const selectedService = services[activeService];

  return (
    <>
      <header className="site-header">
        <div className="nav-wrap">
          <a className="wordmark" href="#top" aria-label="Home">{general.brandName}<span>.</span></a>
          <nav className="desktop-nav" aria-label="Primary navigation">
            {navItems.map((item) => <a key={item} className={activeSection === item.toLowerCase() ? "active" : ""} href={"#" + item.toLowerCase()}>{item}</a>)}
          </nav>
          <div className="nav-actions"><ArrowLink href="#contact">Hire me</ArrowLink><button className="menu-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-expanded={mobileOpen} aria-label="Toggle navigation">{mobileOpen ? "×" : "☰"}</button></div>
        </div>
        {mobileOpen ? <nav className="mobile-nav" aria-label="Mobile navigation">{navItems.map((item) => <a key={item} href={"#" + item.toLowerCase()} onClick={() => setMobileOpen(false)}>{item}</a>)}</nav> : null}
        <div className="progress-track"><span style={{ width: progress + "%" }} /></div>
      </header>

      <aside className="chapter-rail" aria-label="Page sections">{sectionIds.map((id, index) => <a key={id} href={"#" + id} className={activeSection === id ? "current" : ""} aria-label={String(index + 1).padStart(2, "0") + " " + id}><span>{String(index + 1).padStart(2, "0")}</span><i /></a>)}</aside>

      <main>
        <section className="hero section-wrap" id="top">
          <div className="hero-copy">
            <p className="hero-kicker">{general.heroKicker}</p>
            <h1>{general.heroTitleLead} <em>{general.heroTitleEmphasis}</em></h1>
            <p className="hero-description">{general.heroDescription}</p>
            <div className="hero-actions"><ArrowLink href="#contact">{general.heroPrimaryCta}</ArrowLink><a className="text-link" href="#work">{general.heroSecondaryCta} <span aria-hidden="true">↓</span></a></div>
            <div className="trusted-row"><span>{general.trustedText}</span></div>
          </div>
          <div className="hero-visual">
            <div className="hero-image-wrap">
              <MediaOrDemo image={general.heroImage} variant="studio" className="hero-demo" />
              <div className="hero-image-shade" />
              <div className="preview-caption"><span className="pin">⌖</span><span><b>{general.reelName}</b><small>{general.reelStack}</small></span></div>
            </div>
          </div>
        </section>

        <section className="metrics section-wrap" aria-label="Experience and technology">
          <div className="metric-grid">{metrics.map((m) => <div className="metric" key={m.id}><strong>{m.value}<span>{/^[a-z]/i.test(m.suffix || "") ? " " : ""}{m.suffix}</span></strong><small>{m.label}</small></div>)}</div>
          <div className="stack-row"><span className="eyebrow">Tools I use</span><div className="stack-tags">{general.stack.map((item) => <span key={item}>{item}</span>)}</div></div>
        </section>

        <section className="section-wrap section-block" id="work">
          <SectionHeading eyebrow="Selected work" title={general.workTitle} description={general.workDescription} />
          <div className="carousel-hint"><span>Drag or scroll to spin</span><span aria-hidden="true">↻</span></div>
          <div className="carousel-stage" ref={carouselStageRef} role="region" aria-label="Selected work carousel" tabIndex={0} onKeyDown={handleCarouselKeyDown} onPointerDown={handleCarouselPointerDown} onPointerUp={handleCarouselPointerUp} onPointerCancel={() => { dragOriginRef.current = null; }}>
            {projects.map((project, index) => {
              const relative = (index - activeProject + projects.length) % projects.length;
              const position = relative === 0 ? "center" : relative === 1 ? "next" : relative === projects.length - 1 ? "previous" : "hidden";
              return <button type="button" className={"project-card carousel-card slot-" + position + (activeProject === index ? " selected" : "")} key={project.id} onClick={() => {
                if (suppressProjectClickRef.current) {
                  suppressProjectClickRef.current = false;
                  return;
                }
                setActiveProject(index);
              }} aria-pressed={activeProject === index} aria-label={project.title + (activeProject === index ? ", selected" : ", select project")}>
            <div className="project-image">{project.image ? <img className="project-poster" src={project.image} alt="" /> : <DemoPoster variant={project.video} />}<span className="project-index">{project.number || pad(index + 1)} <i>·</i> {project.category}</span>{project.year ? <span className="project-year">{project.year}</span> : null}<span className="project-open">↗</span></div>
            <div className="project-info"><div><h3>{project.title}</h3><p>{project.description}</p></div>{project.outcome ? <span className="outcome"><small>Result</small><b>{project.outcome}</b></span> : null}</div>
            <div className="tag-row">{project.stack.map((tag) => <span key={tag}>{tag}</span>)}</div>
              </button>;
            })}
          </div>
          <div className="carousel-controls" aria-label="Carousel controls">
            <button className="carousel-arrow" type="button" aria-label="Previous project" onClick={() => shiftProject(-1)}>←</button>
            <div className="carousel-dots" role="group" aria-label="Choose a project">{projects.map((project, index) => <button key={project.id} className={activeProject === index ? "active" : ""} type="button" aria-label={"Show " + project.title} aria-pressed={activeProject === index} onClick={() => setActiveProject(index)} />)}</div>
            <span className="carousel-count">{String(activeProject + 1).padStart(2, "0")} <i>/</i> {String(projects.length).padStart(2, "0")}</span>
            <button className="carousel-arrow" type="button" aria-label="Next project" onClick={() => shiftProject(1)}>→</button>
          </div>
          {selectedProject ? <div className="spotlight-card">
            <div className="spotlight-copy"><span className="eyebrow">{selectedProject.category}</span><h3>{selectedProject.title}</h3><p>{selectedProject.extended}</p><div className="tag-row">{selectedProject.stack.map((tag) => <span key={tag}>{tag}</span>)}</div>{selectedProject.link ? <p><a className="text-link" href={selectedProject.link} target="_blank" rel="noreferrer">View project <span>↗</span></a></p> : null}<div className="spotlight-tabs" role="tablist" aria-label="Choose a project">{projects.map((project, index) => <button type="button" key={project.id} className={activeProject === index ? "selected" : ""} onClick={() => setActiveProject(index)} role="tab" aria-selected={activeProject === index}>{project.number || pad(index + 1)} · {project.title.split(" ")[0]}</button>)}</div></div>
            <div className={"spotlight-preview" + (previewExpanded ? " expanded" : "")}><MediaOrDemo image={selectedProject.image} variant={selectedProject.video} className="spotlight-demo" /><div className="spotlight-overlay"><span>PROJECT PREVIEW</span><b>{selectedProject.title}</b><small>{selectedProject.outcome}</small></div><button type="button" className="fullscreen-btn" aria-label={previewExpanded ? "Close project preview" : "Open project preview"} aria-expanded={previewExpanded} onClick={() => setPreviewExpanded((v) => !v)}>{previewExpanded ? "✕" : "⛶"}</button></div>
          </div> : null}
        </section>

        <section className="section-wrap section-block" id="services">
          <SectionHeading eyebrow="Services" title={general.servicesTitle} description={general.servicesDescription} />
          <div className="service-layout">
            <div className="service-list" role="tablist" aria-label="Services">{services.map((service, index) => <button key={service.id} className={activeService === index ? "service-item selected" : "service-item"} onClick={() => setActiveService(index)} role="tab" aria-selected={activeService === index}><span className="service-icon">{service.icon || pad(index + 1)}</span><span className="service-main"><b>{service.title}</b><small>{service.duration || "Service"}</small></span><span className="service-arrow">↗</span></button>)}</div>
            {selectedService ? <div className="service-detail"><div className="service-image"><MediaOrDemo image={selectedService.image} variant={selectedService.video} className="service-demo" /><div className="service-image-shade" /><span className="service-badge">{String(activeService + 1).padStart(2, "0")} · {selectedService.title}</span></div><div className="service-detail-copy"><p>{selectedService.description}</p><ul>{selectedService.checks.map((check) => <li key={check}><span>✓</span>{check}</li>)}</ul><a href="#contact" className="text-link">{general.servicesCta} <span>↗</span></a></div></div> : null}
          </div>
        </section>

        <section className="section-wrap section-block" id="process">
          <SectionHeading eyebrow="How I work" title={general.processTitle} description={general.processDescription} />
          <div className="process-intro"><div className="guarantee-card"><h3>{general.processNoteTitle}</h3><p>{general.processNoteText}</p><a className="text-link" href="#contact">{general.processNoteCta} <span>↗</span></a></div></div>
          <div className="steps-grid">{steps.map((step) => <article className="step-card" key={step.id}><div className="step-top"><span>{step.number}</span><b>{step.icon}</b></div><h3>{step.title}</h3><p>{step.description}</p><small>OUTPUT: <strong>{step.output}</strong></small></article>)}</div>
        </section>

        <section className="section-wrap section-block" id="why">
          <SectionHeading eyebrow="Why me" title={general.whyTitle} description={general.whyDescription} />
          <div className="why-grid">{reasons.map((reason, index) => <article className="why-card" key={reason.id}><span>{pad(index + 1)}</span><h3>{reason.title}</h3><p>{reason.text}</p></article>)}</div>
        </section>

        <section className="section-wrap section-block" id="quote">
          <div className="quote-box">
            <div><span className="eyebrow">Quote</span><h2>{general.quoteTitle}</h2><p>{general.quoteDescription}</p></div>
            <div className="quote-side"><ul>{quote.map((point) => <li key={point.id}><span>✓</span><p><b>{point.title}</b> {point.text}</p></li>)}</ul><ArrowLink href="#contact">{general.quoteCta}</ArrowLink></div>
          </div>
        </section>

        <section className="section-wrap section-block faq-layout" id="faq">
          <div className="faq-intro"><SectionHeading eyebrow="FAQ" title={general.faqTitle} description={general.faqDescription} /><div className="faq-cta"><p>{general.faqNote}</p><a className="text-link" href="#contact">{general.faqCta} <span>↗</span></a></div></div>
          <div className="faq-list">{faqs.map((faq, index) => <article className={openFaq === index ? "faq-item open" : "faq-item"} key={faq.id}><button onClick={() => setOpenFaq(openFaq === index ? -1 : index)} aria-expanded={openFaq === index}><span className="faq-number">{String(index + 1).padStart(2, "0")}</span><b>{faq.q}</b><span className="faq-plus">{openFaq === index ? "−" : "+"}</span></button>{openFaq === index ? <p>{faq.a}</p> : null}</article>)}</div>
        </section>

        <section className="contact-section" id="contact">
          <div className="section-wrap contact-grid"><div className="contact-copy"><span className="eyebrow">Let’s talk</span><h2>{general.contactTitleLead}<br /><em>{general.contactTitleEmphasis}</em></h2><p>{general.contactText}</p><a className="contact-email" href={"mailto:" + general.contactEmail}>{general.contactEmail} <span>↗</span></a><a className="contact-email" href={waLink} {...waTarget}>WhatsApp {general.whatsappNumber} <span>↗</span></a><div className="contact-location"><span>⌖</span> {general.contactLocation}</div><div className="social-links">{[["GitHub", general.github], ["LinkedIn", general.linkedin]].filter(([, url]) => url).map(([label, url]) => <a key={label} href={url} target="_blank" rel="noreferrer">{label} ↗</a>)}</div></div>
            <form className="contact-form" onSubmit={handleSubmit}><label>Your name<input name="name" placeholder="Name" autoComplete="name" required minLength={2} maxLength={120} /></label><label>Email address<input name="email" type="email" placeholder="you@company.com" autoComplete="email" required maxLength={254} /></label><label>Project details<textarea name="brief" placeholder="What do you want to build or fix?" rows="4" required minLength={10} maxLength={5000} /></label><button className="button submit-button" type="submit" disabled={formState === "sending"}>{formState === "sending" ? "Sending…" : general.formSubmit}<span>↗</span></button><a className="button button-secondary whatsapp-button" href={waLink} {...waTarget}>{general.whatsappCta}<span aria-hidden="true">↗</span></a>{formState === "success" ? <p className="form-status success" role="status">Message sent — I will reply within 24 hours.</p> : null}{formState === "error" ? <p className="form-status error" role="alert">{formError || `I couldn’t send that just now. Please try again or email ${general.contactEmail}.`}</p> : null}</form>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="section-wrap footer-main">
          <h2 className="footer-heading">{general.footerHeading}</h2>
          <nav className="footer-cols" aria-label="Footer">
            <div><h3>Navigate</h3>{navItems.map((item) => <a key={item} href={"#" + item.toLowerCase()}>{item}</a>)}<a href="#contact">Contact</a></div>
            <div><h3>Services</h3>{services.map((service) => <a key={service.id} href="#services">{service.title}</a>)}</div>
            <div><h3>Contact</h3><a href={"mailto:" + general.contactEmail}>{general.contactEmail}</a><a href={waLink} {...waTarget}>WhatsApp {general.whatsappNumber}</a><span>{general.contactLocation}</span></div>
            {general.github || general.linkedin ? <div><h3>Follow</h3>{general.github ? <a href={general.github} target="_blank" rel="noreferrer">GitHub</a> : null}{general.linkedin ? <a href={general.linkedin} target="_blank" rel="noreferrer">LinkedIn</a> : null}</div> : null}
          </nav>
        </div>
        <div className="section-wrap footer-bar">
          <a className="wordmark" href="#top">{general.brandName}<span>.</span></a>
          <div className="footer-buttons"><a className="footer-pill" href="#contact">{general.quoteCta}</a><a className="footer-pill" href={waLink} {...waTarget}>{general.whatsappCta}</a></div>
        </div>
        <div className="section-wrap footer-legal">
          <span>{general.footerText}</span>
          <span>{general.contactEmail} · WhatsApp {general.whatsappNumber}</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </>
  );
}
