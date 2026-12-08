"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Briefcase,
  Code2,
  FolderKanban,
  GitBranch,
  Globe,
  HelpCircle,
  Home,
  LayoutDashboard,
  LayoutGrid,
  Mail,
  Palette,
  Settings,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import OsWindow from "./OsWindow";
import MapleLeaves from "./MapleLeaves";
import { useLiveContent } from "./useLiveContent";
import {
  ContactWindow,
  FaqWindow,
  HomeWindow,
  ProcessWindow,
  ProjectDetailWindow,
  ProjectsWindow,
  ServicesWindow,
  WhyMeWindow,
} from "./WindowContents";

const desktopApps = [
  {
    id: "home",
    label: "Home",
    windowTitle: "Welcome — Portfolio OS",
    badge: "overview",
    icon: <Home size={20} strokeWidth={1.75} />,
    defaultSize: { width: 920, height: 610 },
  },
  {
    id: "projects",
    label: "Projects",
    windowTitle: "Projects Explorer",
    badge: "folder",
    icon: <FolderKanban size={20} strokeWidth={1.75} />,
    defaultSize: { width: 900, height: 590 },
  },
  {
    id: "services",
    label: "Services",
    windowTitle: "Services & Pricing",
    badge: "services",
    icon: <Briefcase size={20} strokeWidth={1.75} />,
    defaultSize: { width: 880, height: 580 },
  },
  {
    id: "process",
    label: "Process",
    windowTitle: "How We Work",
    badge: "workflow",
    icon: <GitBranch size={20} strokeWidth={1.75} />,
    defaultSize: { width: 820, height: 540 },
  },
  {
    id: "whyMe",
    label: "Why Me",
    windowTitle: "Why Clients Choose Me",
    badge: "metrics",
    icon: <Sparkles size={20} strokeWidth={1.75} />,
    defaultSize: { width: 840, height: 560 },
  },
  {
    id: "faq",
    label: "Docs / FAQ",
    windowTitle: "Frequently Asked Questions",
    badge: "docs",
    icon: <HelpCircle size={20} strokeWidth={1.75} />,
    defaultSize: { width: 760, height: 540 },
  },
  {
    id: "contact",
    label: "Talk to human",
    windowTitle: "Start a Project",
    badge: "contact",
    icon: <Mail size={20} strokeWidth={1.75} />,
    defaultSize: { width: 820, height: 560 },
  },
];

function getProjectIcon(project, size = 20) {
  switch (project?.video) {
    case "commerce":
      return <ShoppingBag size={size} strokeWidth={1.75} />;
    case "editorial":
      return <Globe size={size} strokeWidth={1.75} />;
    case "dashboard":
      return <LayoutDashboard size={size} strokeWidth={1.75} />;
    case "studio":
      return <Palette size={size} strokeWidth={1.75} />;
    default:
      return <Code2 size={size} strokeWidth={1.75} />;
  }
}

function computeCenteredGeometry(index, size) {
  const stageEl =
    typeof document !== "undefined"
      ? document.querySelector(".os-windows-stage")
      : null;
  const stageW = stageEl ? stageEl.clientWidth : 980;
  const stageH = stageEl ? stageEl.clientHeight : 640;
  const width = Math.min(size.width, Math.max(320, stageW - 24));
  const height = Math.min(size.height, Math.max(340, stageH - 24));
  const cascadeOffset = (index % 5) * 24;
  const baseX = Math.max(12, Math.round((stageW - width) / 2));
  const baseY = Math.max(10, Math.round((stageH - height) / 2));
  const x = Math.min(Math.max(12, baseX + cascadeOffset - 24), Math.max(12, stageW - width - 12));
  const y = Math.min(Math.max(10, baseY + cascadeOffset - 20), Math.max(10, stageH - height - 12));
  return { x, y, width, height };
}

export default function DesktopOs({ initialContent }) {
  const { content } = useLiveContent(initialContent);
  const topZRef = useRef(10);
  const [clock, setClock] = useState("");
  const [windows, setWindows] = useState([
    {
      id: "home",
      title: "Welcome — Portfolio OS",
      badge: "overview",
      kind: "app",
      isMinimized: false,
      isMaximized: false,
      zIndex: 10,
      geometry: { x: 24, y: 14, width: 920, height: 600 },
    },
  ]);

  // Center initial Home window cleanly on mount
  useEffect(() => {
    setWindows((prev) =>
      prev.map((w, idx) =>
        w.id === "home"
          ? {
              ...w,
              geometry: computeCenteredGeometry(idx, { width: 920, height: 600 }),
            }
          : w
      )
    );
  }, []);

  useEffect(() => {
    const updateClock = () => {
      setClock(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  const activeWindowId = useMemo(() => {
    const visible = windows.filter((w) => !w.isMinimized);
    if (visible.length === 0) return null;
    return visible.reduce((a, b) => (a.zIndex > b.zIndex ? a : b)).id;
  }, [windows]);

  const focusWindow = useCallback((id) => {
    const nextZ = ++topZRef.current;
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, isMinimized: false, zIndex: nextZ } : w))
    );
  }, []);

  const openApp = useCallback((appId) => {
    const def = desktopApps.find((a) => a.id === appId);
    if (!def) return;
    const nextZ = ++topZRef.current;
    setWindows((prev) => {
      if (prev.some((w) => w.id === appId)) {
        return prev.map((w) =>
          w.id === appId ? { ...w, isMinimized: false, zIndex: nextZ } : w
        );
      }
      return [
        ...prev,
        {
          id: def.id,
          title: def.windowTitle,
          badge: def.badge,
          kind: "app",
          isMinimized: false,
          isMaximized: false,
          zIndex: nextZ,
          geometry: computeCenteredGeometry(prev.length, def.defaultSize),
        },
      ];
    });
  }, []);

  const openProject = useCallback((project) => {
    const winId = `project:${project.id}`;
    const nextZ = ++topZRef.current;
    setWindows((prev) => {
      if (prev.some((w) => w.id === winId)) {
        return prev.map((w) =>
          w.id === winId ? { ...w, isMinimized: false, zIndex: nextZ } : w
        );
      }
      return [
        ...prev,
        {
          id: winId,
          title: project.title,
          badge: project.category || "project",
          kind: "project",
          projectId: project.id,
          isMinimized: false,
          isMaximized: false,
          zIndex: nextZ,
          geometry: computeCenteredGeometry(prev.length, { width: 800, height: 560 }),
        },
      ];
    });
  }, []);

  const closeWindow = useCallback((id) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const minimizeWindow = useCallback((id) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, isMinimized: true } : w))
    );
  }, []);

  const toggleMaximize = useCallback((id) => {
    const nextZ = ++topZRef.current;
    setWindows((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, isMaximized: !w.isMaximized, zIndex: nextZ } : w
      )
    );
  }, []);

  const moveWindow = useCallback((id, x, y) => {
    setWindows((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, geometry: { ...w.geometry, x, y } } : w
      )
    );
  }, []);

  const cascadeWindows = useCallback(() => {
    setWindows((prev) => {
      topZRef.current = 10 + prev.length;
      return prev.map((w, idx) => ({
        ...w,
        isMinimized: false,
        isMaximized: false,
        zIndex: 10 + idx,
        geometry: computeCenteredGeometry(idx, {
          width: w.geometry.width,
          height: w.geometry.height,
        }),
      }));
    });
  }, []);

  const closeAllWindows = useCallback(() => {
    setWindows([]);
  }, []);

  function getWindowIcon(win) {
    if (win.kind === "project") {
      const project = content.projects.find((p) => p.id === win.projectId);
      return getProjectIcon(project, 15);
    }
    return desktopApps.find((a) => a.id === win.id)?.icon ?? <LayoutGrid size={15} />;
  }

  function renderWindowBody(win) {
    if (win.kind === "project" && win.projectId) {
      const project = content.projects.find((p) => p.id === win.projectId);
      if (!project) {
        return (
          <div className="os-doc">
            <p className="os-muted">This project was removed from the backend.</p>
          </div>
        );
      }
      return <ProjectDetailWindow project={project} onOpenApp={openApp} />;
    }

    switch (win.id) {
      case "home":
        return (
          <HomeWindow
            content={content}
            onOpenApp={openApp}
            onOpenProject={openProject}
          />
        );
      case "projects":
        return <ProjectsWindow content={content} onOpenProject={openProject} />;
      case "services":
        return <ServicesWindow content={content} onOpenApp={openApp} />;
      case "process":
        return <ProcessWindow content={content} onOpenApp={openApp} />;
      case "whyMe":
        return <WhyMeWindow content={content} onOpenApp={openApp} />;
      case "faq":
        return <FaqWindow content={content} onOpenApp={openApp} />;
      case "contact":
        return <ContactWindow content={content} />;
      default:
        return null;
    }
  }

  return (
    <div className="os-desktop">
      <MapleLeaves />
      {/* Top PostHog-Style Menu Bar */}
      <header className="os-menubar">
        <div className="os-menubar-left">
          <button
            type="button"
            className="os-brand-btn"
            onClick={() => openApp("home")}
          >
            <span className="os-brand-mark">◆</span>
            <span>{content.general.brandName}</span>
          </button>
          <nav className="os-top-nav" aria-label="Desktop applications">
            {desktopApps.map((app) => (
              <button
                key={app.id}
                type="button"
                className={`os-top-nav-btn ${activeWindowId === app.id ? "is-active" : ""}`}
                onClick={() => openApp(app.id)}
              >
                {app.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="os-menubar-right">
          {clock ? <span className="os-clock">{clock}</span> : null}
          <button
            type="button"
            className="os-cta-top"
            onClick={() => openApp("contact")}
          >
            {content.general.heroPrimaryCta}
            <ArrowUpRight size={13} />
          </button>
          <a href="/admin" className="os-admin-link" title="Open Admin Panel">
            <Settings size={14} />
          </a>
        </div>
      </header>

      {/* Main Grass-Green Desktop Workspace with Left & Right Icon Columns */}
      <main className="os-workspace">
        {/* Left Desktop Icons Column */}
        <aside className="os-icons-rail os-rail-left" aria-label="System apps">
          {desktopApps.map((app) => (
            <button
              key={app.id}
              type="button"
              className={`os-desktop-icon ${activeWindowId === app.id ? "is-selected" : ""}`}
              onClick={() => openApp(app.id)}
            >
              <span className="os-icon-box">{app.icon}</span>
              <span className="os-icon-label">{app.label}</span>
            </button>
          ))}
        </aside>

        {/* Center Floating Windows Stage */}
        <div className="os-windows-stage">
          {windows.map((win) => {
            const liveTitle =
              win.kind === "project" && win.projectId
                ? content.projects.find((p) => p.id === win.projectId)?.title ?? win.title
                : win.title;
            return (
              <OsWindow
                key={win.id}
                id={win.id}
                title={liveTitle}
                badge={win.badge}
                icon={getWindowIcon(win)}
                isActive={activeWindowId === win.id}
                isMinimized={win.isMinimized}
                isMaximized={win.isMaximized}
                zIndex={win.zIndex}
                geometry={win.geometry}
                onFocus={focusWindow}
                onClose={closeWindow}
                onMinimize={minimizeWindow}
                onToggleMaximize={toggleMaximize}
                onMove={moveWindow}
              >
                {renderWindowBody(win)}
              </OsWindow>
            );
          })}
        </div>

        {/* Right Desktop Icons Column (Projects + Admin + Trash/Clear) */}
        <aside className="os-icons-rail os-rail-right" aria-label="Projects and tools">
          {content.projects.map((project, idx) => {
            const winId = `project:${project.id}`;
            return (
              <button
                key={project.id}
                type="button"
                className={`os-desktop-icon is-project ${activeWindowId === winId ? "is-selected" : ""}`}
                onClick={() => openProject(project)}
                title={`Open ${project.title}`}
              >
                <span className="os-icon-box">
                  {getProjectIcon(project, 20)}
                </span>
                <span className="os-icon-label">
                  {project.number || String(idx + 1).padStart(2, "0")}. {project.title}
                </span>
              </button>
            );
          })}

          <a href="/admin" className="os-desktop-icon" title="Open Admin Panel">
            <span className="os-icon-box">
              <Settings size={20} strokeWidth={1.75} />
            </span>
            <span className="os-icon-label">Admin</span>
          </a>

          <button
            type="button"
            className="os-desktop-icon"
            onClick={closeAllWindows}
            title="Close all open windows"
          >
            <span className="os-icon-box">
              <Trash2 size={20} strokeWidth={1.75} />
            </span>
            <span className="os-icon-label">Clear desktop</span>
          </button>
        </aside>
      </main>

      {/* Bottom Taskbar / Dock */}
      <footer className="os-dock">
        <div className="os-dock-windows">
          {windows.length === 0 ? (
            <span className="os-dock-empty">
              Desktop clear — click any icon on the left or right to open a window
            </span>
          ) : (
            windows.map((win) => (
              <button
                key={win.id}
                type="button"
                className={`os-dock-item ${
                  activeWindowId === win.id && !win.isMinimized ? "is-active" : ""
                } ${win.isMinimized ? "is-minimized" : ""}`}
                onClick={() => focusWindow(win.id)}
              >
                {getWindowIcon(win)}
                <span>{win.title}</span>
              </button>
            ))
          )}
        </div>
        <div className="os-dock-actions">
          <button
            type="button"
            className="os-dock-util"
            onClick={cascadeWindows}
            title="Arrange all open windows"
          >
            <LayoutGrid size={13} />
            <span>Arrange</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
