"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  Send,
  Sparkles,
} from "lucide-react";
import DemoArtwork from "./DemoArtwork";

export function HomeWindow({ content, onOpenApp, onOpenProject }) {
  const { general, metrics, projects } = content;

  return (
    <div className="os-doc">
      <div className="os-hero-grid">
        <div className="os-hero-copy">
          <div className="os-kicker">
            <span className="os-dot-live" />
            <span>{general.heroKicker}</span>
          </div>
          <h1 className="os-h1">
            {general.heroTitleLead}{" "}
            <span className="os-accent-text">{general.heroTitleEmphasis}</span>
          </h1>
          <p className="os-lead">{general.heroDescription}</p>
          <div className="os-btn-row">
            <button
              type="button"
              className="os-btn os-btn-primary"
              onClick={() => onOpenApp("contact")}
            >
              {general.heroPrimaryCta}
              <ArrowUpRight size={16} />
            </button>
            <button
              type="button"
              className="os-btn os-btn-secondary"
              onClick={() => onOpenApp("projects")}
            >
              {general.heroSecondaryCta}
            </button>
          </div>
          <p className="os-trusted">{general.trustedText}</p>
        </div>

        <div className="os-hero-visual">
          <DemoArtwork
            variant="dashboard"
            title={general.reelName}
            image={general.heroImage}
          />
          <div className="os-reel-caption">
            <strong>{general.reelName}</strong>
            <span>{general.reelStack}</span>
          </div>
        </div>
      </div>

      {metrics.length > 0 ? (
        <div className="os-metrics-strip">
          {metrics.map((m) => (
            <div key={m.id} className="os-metric-card">
              <div className="os-metric-val">
                {m.value}
                <span>{m.suffix}</span>
              </div>
              <div className="os-metric-label">{m.label}</div>
            </div>
          ))}
        </div>
      ) : null}

      <div className="os-section-block">
        <div className="os-section-head">
          <h2>Quick-open projects</h2>
          <button
            type="button"
            className="os-link-btn"
            onClick={() => onOpenApp("projects")}
          >
            View all ({projects.length}) →
          </button>
        </div>
        <div className="os-quick-projects">
          {projects.slice(0, 3).map((project, idx) => (
            <button
              type="button"
              key={project.id}
              className="os-quick-project-btn"
              onClick={() => onOpenProject(project)}
            >
              <span className="os-mono-num">
                {project.number || String(idx + 1).padStart(2, "0")}
              </span>
              <span className="os-qp-info">
                <strong>{project.title}</strong>
                <small>{project.category}</small>
              </span>
              <ArrowUpRight size={15} />
            </button>
          ))}
        </div>
      </div>

      {general.stack.length > 0 ? (
        <div className="os-stack-row">
          {general.stack.map((tech) => (
            <span key={tech} className="os-tag">
              {tech}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function ProjectsWindow({ content, onOpenProject }) {
  const { general, projects } = content;
  return (
    <div className="os-doc">
      <div className="os-doc-header">
        <h2>{general.workTitle}</h2>
        <p className="os-muted">{general.workDescription}</p>
      </div>
      <div className="os-cards-grid">
        {projects.map((project, idx) => (
          <article key={project.id} className="os-card os-project-card">
            <DemoArtwork
              variant={project.video}
              title={project.title}
              image={project.image}
            />
            <div className="os-card-body">
              <div className="os-card-meta">
                <span className="os-mono-num">
                  {project.number || String(idx + 1).padStart(2, "0")}
                </span>
                <span>{project.category}</span>
                {project.year ? <span>· {project.year}</span> : null}
              </div>
              <h3>{project.title}</h3>
              <p className="os-muted">{project.description}</p>
              {project.outcome ? (
                <div className="os-outcome-pill">
                  <Sparkles size={13} />
                  <span>{project.outcome}</span>
                </div>
              ) : null}
              {project.stack?.length > 0 ? (
                <div className="os-tag-wrap">
                  {project.stack.map((s) => (
                    <span key={s} className="os-tag">
                      {s}
                    </span>
                  ))}
                </div>
              ) : null}
              <div className="os-card-actions">
                <button
                  type="button"
                  className="os-btn os-btn-primary os-btn-sm"
                  onClick={() => onOpenProject(project)}
                >
                  Open window
                  <ArrowUpRight size={14} />
                </button>
                {project.link ? (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noreferrer"
                    className="os-btn os-btn-secondary os-btn-sm"
                  >
                    Live site
                    <ExternalLink size={13} />
                  </a>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function ProjectDetailWindow({ project, onOpenApp }) {
  return (
    <div className="os-doc">
      <div className="os-project-detail-hero">
        <DemoArtwork
          variant={project.video}
          title={project.title}
          image={project.image}
        />
      </div>
      <div className="os-card-meta">
        {project.number ? <span className="os-mono-num">{project.number}</span> : null}
        <span>{project.category}</span>
        {project.year ? <span>· {project.year}</span> : null}
      </div>
      <h2 className="os-detail-title">{project.title}</h2>
      {project.outcome ? (
        <div className="os-outcome-pill">
          <Sparkles size={14} />
          <span>{project.outcome}</span>
        </div>
      ) : null}
      <p className="os-lead">{project.extended || project.description}</p>
      {project.stack?.length > 0 ? (
        <div className="os-section-block">
          <h3>Tech stack</h3>
          <div className="os-tag-wrap">
            {project.stack.map((s) => (
              <span key={s} className="os-tag">
                {s}
              </span>
            ))}
          </div>
        </div>
      ) : null}
      <div className="os-btn-row">
        <button
          type="button"
          className="os-btn os-btn-primary"
          onClick={() => onOpenApp("contact")}
        >
          Build something similar
          <ArrowUpRight size={15} />
        </button>
        {project.link ? (
          <a
            href={project.link}
            target="_blank"
            rel="noreferrer"
            className="os-btn os-btn-secondary"
          >
            Visit live project
            <ExternalLink size={14} />
          </a>
        ) : null}
      </div>
    </div>
  );
}

export function ServicesWindow({ content, onOpenApp }) {
  const { general, services } = content;
  return (
    <div className="os-doc">
      <div className="os-doc-header">
        <h2>{general.servicesTitle}</h2>
        <p className="os-muted">{general.servicesDescription}</p>
      </div>
      <div className="os-cards-grid">
        {services.map((service) => (
          <article key={service.id} className="os-card">
            <DemoArtwork
              variant={service.video}
              title={service.title}
              image={service.image}
            />
            <div className="os-card-body">
              <div className="os-card-meta">
                {service.icon ? <span>{service.icon}</span> : null}
                {service.duration ? (
                  <span className="os-mono-num">{service.duration}</span>
                ) : null}
              </div>
              <h3>{service.title}</h3>
              <p className="os-muted">{service.description}</p>
              {service.checks?.length > 0 ? (
                <ul className="os-checklist">
                  {service.checks.map((item) => (
                    <li key={item}>
                      <Check size={14} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </article>
        ))}
      </div>
      <div className="os-callout">
        <button
          type="button"
          className="os-btn os-btn-primary"
          onClick={() => onOpenApp("contact")}
        >
          {general.servicesCta}
          <ArrowUpRight size={15} />
        </button>
      </div>
    </div>
  );
}

export function ProcessWindow({ content, onOpenApp }) {
  const { general, steps } = content;
  return (
    <div className="os-doc">
      <div className="os-doc-header">
        <h2>{general.processTitle}</h2>
        <p className="os-muted">{general.processDescription}</p>
      </div>
      <div className="os-steps-grid">
        {steps.map((step, idx) => (
          <div key={step.id} className="os-card os-step-card">
            <div className="os-card-meta">
              <span className="os-mono-num">
                {step.number || String(idx + 1).padStart(2, "0")}
              </span>
              {step.icon ? <span>{step.icon}</span> : null}
            </div>
            <h3>{step.title}</h3>
            <p className="os-muted">{step.description}</p>
            {step.output ? <div className="os-step-output">Output: {step.output}</div> : null}
          </div>
        ))}
      </div>
      <div className="os-callout-box">
        <div>
          <h3>{general.processNoteTitle}</h3>
          <p className="os-muted">{general.processNoteText}</p>
        </div>
        <button
          type="button"
          className="os-btn os-btn-primary"
          onClick={() => onOpenApp("contact")}
        >
          {general.processNoteCta}
          <ArrowUpRight size={15} />
        </button>
      </div>
    </div>
  );
}

export function WhyMeWindow({ content, onOpenApp }) {
  const { general, reasons, quote, metrics } = content;
  return (
    <div className="os-doc">
      <div className="os-doc-header">
        <h2>{general.whyTitle}</h2>
        <p className="os-muted">{general.whyDescription}</p>
      </div>
      {metrics.length > 0 ? (
        <div className="os-metrics-strip">
          {metrics.map((m) => (
            <div key={m.id} className="os-metric-card">
              <div className="os-metric-val">
                {m.value}
                <span>{m.suffix}</span>
              </div>
              <div className="os-metric-label">{m.label}</div>
            </div>
          ))}
        </div>
      ) : null}
      <div className="os-cards-grid">
        {reasons.map((r) => (
          <div key={r.id} className="os-card os-reason-card">
            <h3>{r.title}</h3>
            <p className="os-muted">{r.text}</p>
          </div>
        ))}
      </div>
      <div className="os-callout-box">
        <div>
          <h3>{general.quoteTitle}</h3>
          <p className="os-muted">{general.quoteDescription}</p>
          <ul className="os-quote-list">
            {quote.map((q) => (
              <li key={q.id}>
                <strong>{q.title}</strong> {q.text}
              </li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          className="os-btn os-btn-primary"
          onClick={() => onOpenApp("contact")}
        >
          {general.quoteCta}
          <ArrowUpRight size={15} />
        </button>
      </div>
    </div>
  );
}

export function FaqWindow({ content, onOpenApp }) {
  const { general, faqs } = content;
  const [openId, setOpenId] = useState(faqs[0]?.id ?? null);

  return (
    <div className="os-doc">
      <div className="os-doc-header">
        <h2>{general.faqTitle}</h2>
        <p className="os-muted">{general.faqDescription}</p>
      </div>
      <div className="os-faq-list">
        {faqs.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className={`os-faq-item ${isOpen ? "is-open" : ""}`}>
              <button
                type="button"
                className="os-faq-q"
                onClick={() => setOpenId(isOpen ? null : item.id)}
              >
                <span>{item.q}</span>
                <ChevronDown size={16} className={isOpen ? "rotated" : ""} />
              </button>
              {isOpen ? <div className="os-faq-a">{item.a}</div> : null}
            </div>
          );
        })}
      </div>
      <div className="os-callout-box">
        <p className="os-muted">{general.faqNote}</p>
        <button
          type="button"
          className="os-btn os-btn-primary"
          onClick={() => onOpenApp("contact")}
        >
          {general.faqCta}
          <ArrowUpRight size={15} />
        </button>
      </div>
    </div>
  );
}

export function ContactWindow({ content }) {
  const { general } = content;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [brief, setBrief] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const whatsappUrl = general.whatsappLink
    ? `${general.whatsappLink}${
        general.whatsappMessage
          ? `${general.whatsappLink.includes("?") ? "&" : "?"}text=${encodeURIComponent(general.whatsappMessage)}`
          : ""
      }`
    : "";

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, brief }),
      });
      const data = await response.json();
      if (!response.ok) {
        setStatus({ kind: "error", text: data.error || "Could not send your message." });
      } else {
        setStatus({
          kind: "ok",
          text: data.message || "Message received! I will reply within 24 hours.",
        });
        setName("");
        setEmail("");
        setBrief("");
      }
    } catch {
      setStatus({ kind: "error", text: "Network error. Please try again." });
    }
    setSubmitting(false);
  }

  return (
    <div className="os-doc">
      <div className="os-doc-header">
        <h2>
          {general.contactTitleLead}{" "}
          <span className="os-accent-text">{general.contactTitleEmphasis}</span>
        </h2>
        <p className="os-muted">{general.contactText}</p>
      </div>

      <div className="os-contact-grid">
        <form onSubmit={handleSubmit} className="os-contact-form">
          <label className="os-field">
            <span>Your name</span>
            <input
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Mercer"
            />
          </label>
          <label className="os-field">
            <span>Email address</span>
            <input
              type="email"
              required
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@company.com"
            />
          </label>
          <label className="os-field">
            <span>Project brief</span>
            <textarea
              required
              minLength={10}
              maxLength={5000}
              rows={4}
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Tell me what you want to build, timeline, and goals..."
            />
          </label>
          {status ? (
            <div className={`os-form-status ${status.kind}`}>{status.text}</div>
          ) : null}
          <button type="submit" className="os-btn os-btn-primary" disabled={submitting}>
            <Send size={15} />
            {submitting ? "Sending..." : general.formSubmit}
          </button>
        </form>

        <div className="os-contact-info">
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="os-btn os-btn-whatsapp"
            >
              <MessageSquare size={16} />
              {general.whatsappCta} ({general.whatsappNumber})
            </a>
          ) : null}
          <div className="os-info-item">
            <Mail size={16} />
            <div>
              <small>Email</small>
              <a href={`mailto:${general.contactEmail}`}>{general.contactEmail}</a>
            </div>
          </div>
          <div className="os-info-item">
            <MapPin size={16} />
            <div>
              <small>Location</small>
              <span>{general.contactLocation}</span>
            </div>
          </div>
          <div className="os-social-links">
            {general.github ? (
              <a href={general.github} target="_blank" rel="noreferrer" className="os-tag">
                GitHub ↗
              </a>
            ) : null}
            {general.linkedin ? (
              <a href={general.linkedin} target="_blank" rel="noreferrer" className="os-tag">
                LinkedIn ↗
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
