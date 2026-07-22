import { useEffect, useRef, useState } from "react";

/**
 * Persistenz-Schicht (localStorage)
 * -----------------------------------------------------------------
 * Eine kleine, robuste, wiederverwendbare Basis, damit State, der
 * einen Reload überleben soll, das konsistent tut. JSON-serialisiert,
 * fehlertolerant (Quota/Parse), SSR-sicher.
 *
 * Neue Keys nutzen den versionierten Namespace `agenticum:v1:` — so
 * lässt sich ein Schema später sauber migrieren, ohne alte Werte zu
 * verwechseln. Bereits etablierte Keys behalten ihren Namen.
 */

const isBrowser = typeof window !== "undefined" && !!window.localStorage;

export const STORAGE_KEYS = {
  // Layout (bereits etabliert – Namen beibehalten)
  panelWidth: "agenticum_panel_width",
  panelCollapsed: "agenticum_panel_collapsed",
  chatCollapsed: "agenticum_chat_collapsed",
  // Neu (versionierter Namespace)
  generatedDocs: "agenticum:v1:generated_docs",
  crmDeals: "agenticum:v1:crm_deals",
  // API-Schlüssel (verwaltet in SettingsModule / ChatPanel)
  northDataKey: "agenticum_north_data_key",
  hunterIoKey: "agenticum_hunter_io_key",
  lushaKey: "agenticum_lusha_key",
  handelsregisterKey: "agenticum_handelsregister_key",
} as const;

export function loadState<T>(key: string, fallback: T): T {
  if (!isBrowser) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveState<T>(key: string, value: T): void {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Quota-/Serialisierungsfehler bewusst ignorieren (nicht fatal) */
  }
}

export function removeState(key: string): void {
  if (!isBrowser) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* noop */
  }
}

/**
 * Drop-in-Ersatz für useState, der den Wert automatisch persistiert.
 * Der Initialwert wird beim ersten Render aus dem Speicher geladen
 * (Fallback = übergebener Initialwert); der erste Render löst keinen
 * überflüssigen Schreibvorgang aus.
 */
export function usePersistentState<T>(key: string, initial: T | (() => T)) {
  const [state, setState] = useState<T>(() => {
    const fallback = typeof initial === "function" ? (initial as () => T)() : initial;
    return loadState<T>(key, fallback);
  });

  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    saveState(key, state);
  }, [key, state]);

  return [state, setState] as const;
}
