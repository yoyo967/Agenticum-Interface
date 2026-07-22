import React, { createContext, useContext, useState, useCallback, useRef } from "react";
import { Minus, Square, X, Copy } from "lucide-react";

/**
 * WindowManager (Phase 0, v1)
 * -----------------------------------------------------------------
 * Leichtgewichtiges Fenster-Management für Agenticum. Module können
 * als schwebende Fenster (float) geöffnet werden — mit Titelleiste,
 * Drag, Fokus/Z-Order, Minimieren, Maximieren und Schließen.
 *
 * Bewusst framework-frei (kein externes Lib) und vom Modul-Inhalt
 * entkoppelt: der Inhalt wird über eine renderContent-Funktion
 * (id -> ReactNode) von außen geliefert.
 */

export interface AgWindow {
  id: string;          // == Modul-id
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
}

interface WindowManagerValue {
  windows: AgWindow[];
  isOpen: (id: string) => boolean;
  open: (id: string, title: string) => void;
  close: (id: string) => void;
  focus: (id: string) => void;
  toggleMin: (id: string) => void;
  toggleMax: (id: string) => void;
}

const WindowManagerContext = createContext<WindowManagerValue | null>(null);

export function useWindows(): WindowManagerValue {
  const ctx = useContext(WindowManagerContext);
  if (!ctx) throw new Error("useWindows must be used within <WindowManagerProvider>");
  return ctx;
}

let zCounter = 10;

export function WindowManagerProvider({ children }: { children: React.ReactNode }) {
  const [windows, setWindows] = useState<AgWindow[]>([]);
  const spawnIndex = useRef(0);

  const focus = useCallback((id: string) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, z: ++zCounter, minimized: false } : w)));
  }, []);

  const open = useCallback((id: string, title: string) => {
    setWindows((prev) => {
      const existing = prev.find((w) => w.id === id);
      if (existing) {
        return prev.map((w) => (w.id === id ? { ...w, z: ++zCounter, minimized: false } : w));
      }
      const offset = (spawnIndex.current++ % 6) * 28;
      return [
        ...prev,
        {
          id,
          title,
          x: 120 + offset,
          y: 90 + offset,
          w: 720,
          h: 460,
          z: ++zCounter,
          minimized: false,
          maximized: false,
        },
      ];
    });
  }, []);

  const close = useCallback((id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const toggleMin = useCallback((id: string) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, minimized: !w.minimized } : w)));
  }, []);

  const toggleMax = useCallback((id: string) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, maximized: !w.maximized, z: ++zCounter } : w)));
  }, []);

  const isOpen = useCallback((id: string) => windows.some((w) => w.id === id), [windows]);

  const value: WindowManagerValue = { windows, isOpen, open, close, focus, toggleMin, toggleMax };

  return <WindowManagerContext.Provider value={value}>{children}</WindowManagerContext.Provider>;
}

/**
 * Render-Layer: zeichnet alle offenen Fenster. Muss innerhalb des
 * Providers UND innerhalb evtl. benötigter Daten-Contexts liegen.
 */
export function WindowLayer({ renderContent }: { renderContent: (id: string) => React.ReactNode }) {
  const { windows, close, focus, toggleMin, toggleMax } = useWindows();
  const dragState = useRef<{ id: string; startX: number; startY: number; winX: number; winY: number } | null>(null);
  const [, force] = useState(0);
  const posOverride = useRef<Record<string, { x: number; y: number }>>({});

  const startDrag = (e: React.MouseEvent, win: AgWindow) => {
    if (win.maximized) return;
    focus(win.id);
    const cur = posOverride.current[win.id] || { x: win.x, y: win.y };
    dragState.current = { id: win.id, startX: e.clientX, startY: e.clientY, winX: cur.x, winY: cur.y };
    document.body.classList.add("ag-resizing");

    const onMove = (ev: MouseEvent) => {
      const ds = dragState.current;
      if (!ds) return;
      posOverride.current[ds.id] = {
        x: Math.max(0, ds.winX + (ev.clientX - ds.startX)),
        y: Math.max(0, ds.winY + (ev.clientY - ds.startY)),
      };
      force((n) => n + 1);
    };
    const onUp = () => {
      dragState.current = null;
      document.body.classList.remove("ag-resizing");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const visible = windows.filter((w) => !w.minimized);
  const minimized = windows.filter((w) => w.minimized);

  return (
    <>
      {visible.map((win) => {
        const pos = posOverride.current[win.id] || { x: win.x, y: win.y };
        const style: React.CSSProperties = win.maximized
          ? { left: 0, top: 0, right: 0, bottom: 0, zIndex: win.z }
          : { left: pos.x, top: pos.y, width: win.w, height: win.h, zIndex: win.z };
        return (
          <div
            key={win.id}
            className="absolute flex flex-col rounded-lg overflow-hidden shadow-2xl border border-[#30363d] bg-[#0d1117]"
            style={style}
            onMouseDown={() => focus(win.id)}
          >
            {/* Titelleiste */}
            <div
              className="h-9 shrink-0 bg-[#161b22] border-b border-[#30363d] flex items-center justify-between px-3 select-none cursor-move"
              onMouseDown={(e) => startDrag(e, win)}
              onDoubleClick={() => toggleMax(win.id)}
            >
              <span className="text-[11px] font-mono font-bold text-[#f0f6fc] truncate flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#3fb950] inline-block" />
                {win.title}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => { e.stopPropagation(); toggleMin(win.id); }}
                  className="w-6 h-6 flex items-center justify-center rounded text-[#8b949e] hover:text-[#f0f6fc] hover:bg-[#21262d] cursor-pointer"
                  title="Minimieren"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); toggleMax(win.id); }}
                  className="w-6 h-6 flex items-center justify-center rounded text-[#8b949e] hover:text-[#f0f6fc] hover:bg-[#21262d] cursor-pointer"
                  title={win.maximized ? "Wiederherstellen" : "Maximieren"}
                >
                  {win.maximized ? <Copy className="w-3 h-3" /> : <Square className="w-3 h-3" />}
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); close(win.id); }}
                  className="w-6 h-6 flex items-center justify-center rounded text-[#8b949e] hover:text-white hover:bg-[#da3633] cursor-pointer"
                  title="Schließen"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            {/* Inhalt */}
            <div className="flex-1 min-h-0 overflow-hidden flex">{renderContent(win.id)}</div>
          </div>
        );
      })}

      {/* Taskleiste für minimierte Fenster */}
      {minimized.length > 0 && (
        <div className="absolute bottom-3 left-3 flex gap-2 z-[9999]">
          {minimized.map((win) => (
            <button
              key={win.id}
              onClick={() => toggleMin(win.id)}
              className="h-8 px-3 rounded-md bg-[#161b22] border border-[#30363d] text-[11px] font-mono text-[#c9d1d9] hover:bg-[#21262d] hover:text-[#f0f6fc] flex items-center gap-2 shadow-lg cursor-pointer"
              title="Wiederherstellen"
            >
              <span className="w-2 h-2 rounded-full bg-[#d29922] inline-block" />
              {win.title}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
