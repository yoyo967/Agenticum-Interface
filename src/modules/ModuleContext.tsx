import React, { createContext, useContext } from "react";

/**
 * ModuleContext (Phase 0)
 * -----------------------------------------------------------------
 * Trägt den gesamten geteilten State + Handler + Consts, damit die
 * aus dem ChatPanel-Monolithen ausgelagerten Modul-Views ohne
 * 90-faches Prop-Drilling auskommen.
 *
 * TODO (Tech-Debt, siehe docs/MASTERPLAN.md): Value-Typ von `any`
 * schrittweise auf eine echte Schnittstelle verengen, sobald die
 * Module stabil ausgelagert sind.
 */
const ModuleContext = createContext<any>(null);

export function ModuleProvider({ value, children }: { value: any; children: React.ReactNode }) {
  return <ModuleContext.Provider value={value}>{children}</ModuleContext.Provider>;
}

export function useModules(): any {
  const ctx = useContext(ModuleContext);
  if (!ctx) throw new Error("useModules must be used within <ModuleProvider>");
  return ctx;
}
