"use client";

import { useRef } from "react";
import { Maximize2, Minimize2, Minus, X } from "lucide-react";

export default function OsWindow({
  id,
  title,
  badge,
  icon,
  isActive,
  isMinimized,
  isMaximized,
  zIndex,
  geometry,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onMove,
  children,
}) {
  const dragState = useRef(null);

  if (isMinimized) return null;

  function handlePointerDown(event) {
    if (isMaximized) return;
    if (event.target.closest("button")) return;
    onFocus(id);
    const el = event.currentTarget;
    el.setPointerCapture(event.pointerId);
    dragState.current = {
      startX: event.clientX,
      startY: event.clientY,
      originX: geometry.x,
      originY: geometry.y,
    };
  }

  function handlePointerMove(event) {
    if (!dragState.current || isMaximized) return;
    const dx = event.clientX - dragState.current.startX;
    const dy = event.clientY - dragState.current.startY;
    const stageEl = event.currentTarget.closest(".os-windows-stage");
    const stageW = stageEl ? stageEl.clientWidth : window.innerWidth;
    const stageH = stageEl ? stageEl.clientHeight : window.innerHeight;
    const maxY = Math.max(12, stageH - 56);
    const nextX = Math.max(-geometry.width + 180, Math.min(stageW - 180, dragState.current.originX + dx));
    const nextY = Math.max(8, Math.min(maxY, dragState.current.originY + dy));
    onMove(id, nextX, nextY);
  }

  function handlePointerUp(event) {
    if (dragState.current) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        /* ignore */
      }
      dragState.current = null;
    }
  }

  const style = isMaximized
    ? { zIndex }
    : {
        zIndex,
        left: `${geometry.x}px`,
        top: `${geometry.y}px`,
        width: `${geometry.width}px`,
        height: `${geometry.height}px`,
      };

  return (
    <section
      className={`os-window ${isActive ? "is-active" : ""} ${isMaximized ? "is-maximized" : ""}`}
      style={style}
      onMouseDown={() => onFocus(id)}
      aria-label={title}
    >
      <header
        className="os-window-bar"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onDoubleClick={() => onToggleMaximize(id)}
      >
        <div className="os-window-title">
          <span className="os-window-icon">{icon}</span>
          <span className="os-window-name">{title}</span>
          {badge ? <span className="os-window-badge">{badge}</span> : null}
        </div>

        <div className="os-window-controls">
          <button
            type="button"
            className="os-ctrl os-ctrl-min"
            onClick={(e) => {
              e.stopPropagation();
              onMinimize(id);
            }}
            aria-label={`Minimize ${title}`}
            title="Minimize"
          >
            <Minus size={13} strokeWidth={2} />
          </button>
          <button
            type="button"
            className="os-ctrl os-ctrl-max"
            onClick={(e) => {
              e.stopPropagation();
              onToggleMaximize(id);
            }}
            aria-label={isMaximized ? `Restore ${title}` : `Maximize ${title}`}
            title={isMaximized ? "Restore" : "Maximize"}
          >
            {isMaximized ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
          </button>
          <button
            type="button"
            className="os-ctrl os-ctrl-close"
            onClick={(e) => {
              e.stopPropagation();
              onClose(id);
            }}
            aria-label={`Close ${title}`}
            title="Close"
          >
            <X size={14} strokeWidth={2} />
          </button>
        </div>
      </header>
      <div className="os-window-body">{children}</div>
    </section>
  );
}
