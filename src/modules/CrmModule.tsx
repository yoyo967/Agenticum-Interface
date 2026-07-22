import React from "react";
import { Plus, Check, RefreshCw, Printer, Briefcase, Sparkles, Trash2 } from "lucide-react";
import { useModules } from "./ModuleContext";

export default function CrmModule() {
  const {
    currentView,
    deals, setDeals,
    isAddingDeal, setIsAddingDeal,
    syncCrmToGoogleDrive, crmSyncStatus, crmLogs,
    addCrmDeal,
    newDealTitle, setNewDealTitle, newDealClient, setNewDealClient,
    newDealVolume, setNewDealVolume, newDealProperty, setNewDealProperty,
    newDealStage, setNewDealStage,
    activeDealId, setActiveDealId, moveDealStage,
    setInputValue, onSendMessage, revealChat,
  } = useModules();

  return (
        <div className={`${currentView === "crm" ? "flex w-full lg:w-[var(--agmw)] lg:min-w-0" : "hidden lg:flex lg:w-[var(--agmw)] lg:min-w-0"} border-r border-[#30363d] flex-col bg-[#0d1117] h-full overflow-hidden`}>
          {/* CRM HubSpot-Style Top Action Bar */}
          <div className="p-3 bg-[#161b22] border-b border-[#30363d] flex items-center justify-between font-mono text-[10px] shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3fb950] inline-block animate-pulse"></span>
              <span className="text-[#f0f6fc] font-bold">G5 HubSpot-Brokerage:</span>
              <span className="text-[#8b949e]">Deals & Transaktionen</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[#8b949e]">Pipeline-Volumen:</span>
              <strong className="text-[#3fb950] font-bold text-xs">
                {(deals.reduce((sum: number, d: any) => sum + d.volume, 0) / 1000000).toFixed(2)} Mio. €
              </strong>
            </div>
          </div>

          {/* CRM Controls & Sync Row */}
          <div className="p-3 bg-[#161b22]/50 border-b border-[#30363d] flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIsAddingDeal(!isAddingDeal)}
                className="flex items-center gap-1 bg-[#238636] hover:bg-[#2ea44f] text-white px-2.5 py-1 rounded text-[10px] font-semibold font-mono transition-colors cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Neuer Deal</span>
              </button>

              <button
                onClick={syncCrmToGoogleDrive}
                disabled={crmSyncStatus === "syncing"}
                className={`flex items-center gap-1 px-2.5 py-1 rounded border text-[10px] font-semibold font-mono transition-colors cursor-pointer ${
                  crmSyncStatus === "synced"
                    ? "bg-[#238636]/15 border-[#238636]/35 text-[#3fb950]"
                    : crmSyncStatus === "syncing"
                    ? "bg-[#21262d] border-[#30363d] text-[#8b949e] animate-pulse"
                    : "bg-[#21262d] border-[#30363d] text-[#c9d1d9] hover:bg-[#30363d]"
                }`}
              >
                {crmSyncStatus === "synced" ? (
                  <>
                    <Check className="w-3 h-3" />
                    <span>In Sheets synced (OK)</span>
                  </>
                ) : crmSyncStatus === "syncing" ? (
                  <>
                    <RefreshCw className="w-2.5 h-2.5 animate-spin text-[#58a6ff]" />
                    <span>Syncing...</span>
                  </>
                ) : (
                  <>
                    <Printer className="w-2.5 h-2.5 text-[#58a6ff]" />
                    <span>Pipeline in Drive ablegen</span>
                  </>
                )}
              </button>
            </div>

            <div className="text-[9px] text-[#8b949e] font-mono">
              Status: <strong className="text-[#58a6ff]">Konto verknüpft (immoconsul-g5)</strong>
            </div>
          </div>

          {/* Sync Console Logs */}
          {crmLogs.length > 0 && (
            <div className="p-2.5 bg-[#0d1117] border-b border-[#30363d] font-mono text-[9px] text-[#3fb950] space-y-0.5 max-h-24 overflow-y-auto">
              {crmLogs.map((log: string, idx: number) => (
                <div key={idx} className="truncate">{log}</div>
              ))}
            </div>
          )}

          {/* Interactive Addition Form Panel */}
          {isAddingDeal && (
            <form onSubmit={addCrmDeal} className="p-3 bg-[#161b22] border-b border-[#30363d] space-y-2.5 font-mono text-[11px]">
              <div className="text-[10px] font-bold text-[#58a6ff] uppercase tracking-wider mb-1">
                ➕ NEUEN WORKSPACE-DEAL ANLEGEN (HUBSPOT INTERFACE)
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[#8b949e] block mb-1">Deal-Name:</label>
                  <input
                    type="text"
                    required
                    value={newDealTitle}
                    onChange={(e) => setNewDealTitle(e.target.value)}
                    placeholder="z.B. Residenzstraße 9 (vv-GmbH)"
                    className="w-full bg-[#0d1117] border border-[#30363d] rounded p-1 text-[#f0f6fc] outline-none"
                  />
                </div>
                <div>
                  <label className="text-[#8b949e] block mb-1">Entscheidungsträger / Client:</label>
                  <input
                    type="text"
                    required
                    value={newDealClient}
                    onChange={(e) => setNewDealClient(e.target.value)}
                    placeholder="z.B. Dipl.-Kfm. Thomas Brandt"
                    className="w-full bg-[#0d1117] border border-[#30363d] rounded p-1 text-[#f0f6fc] outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[#8b949e] block mb-1">Volumen (€):</label>
                  <input
                    type="number"
                    required
                    value={newDealVolume}
                    onChange={(e) => setNewDealVolume(e.target.value)}
                    placeholder="z.B. 2950000"
                    className="w-full bg-[#0d1117] border border-[#30363d] rounded p-1 text-[#f0f6fc] outline-none"
                  />
                </div>
                <div>
                  <label className="text-[#8b949e] block mb-1">Liegenschaft / Typ:</label>
                  <input
                    type="text"
                    value={newDealProperty}
                    onChange={(e) => setNewDealProperty(e.target.value)}
                    placeholder="z.B. Zinshaus (20 WE)"
                    className="w-full bg-[#0d1117] border border-[#30363d] rounded p-1 text-[#f0f6fc] outline-none"
                  />
                </div>
                <div>
                  <label className="text-[#8b949e] block mb-1">Pipeline-Stufe:</label>
                  <select
                    value={newDealStage}
                    onChange={(e: any) => setNewDealStage(e.target.value)}
                    className="w-full bg-[#0d1117] border border-[#30363d] rounded p-1 text-[#f0f6fc] outline-none"
                  >
                    <option value="leads">1. Leads (Identifiziert)</option>
                    <option value="kontakt">2. Erstkontakt</option>
                    <option value="angebot">3. Exposé/Angebot</option>
                    <option value="verhandlung">4. Verhandlung</option>
                    <option value="abgeschlossen">5. Abgeschlossen</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddingDeal(false)}
                  className="bg-[#21262d] hover:bg-[#30363d] text-[#c9d1d9] px-2 py-1 rounded cursor-pointer"
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  className="bg-[#238636] hover:bg-[#2ea44f] text-white px-2.5 py-1 rounded cursor-pointer font-bold"
                >
                  Hinzufügen & Sichern
                </button>
              </div>
            </form>
          )}

          {/* MAIN CRM KANBAN & DETAIL AREA */}
          <div className="flex-1 flex overflow-hidden h-full">

            {/* KANBAN BOARD VIEWPORT (left 65%) */}
            <div className="w-[65%] border-r border-[#30363d] flex flex-col bg-[#0d1117] h-full overflow-hidden">
              <div className="flex-1 overflow-x-auto overflow-y-auto p-3 flex gap-3 scrollbar-thin">

                {/* COLUMN 1: LEADS */}
                <div className="w-52 shrink-0 flex flex-col h-full bg-[#161b22]/30 border border-[#30363d]/40 rounded p-2">
                  <div className="flex items-center justify-between border-b border-[#30363d] pb-2 mb-2">
                    <span className="text-[9px] font-bold text-[#8b949e] uppercase font-mono">📁 1. LEADS</span>
                    <span className="text-[9px] bg-[#30363d] text-[#8b949e] px-1 rounded font-mono font-bold">
                      {deals.filter((d: any) => d.stage === "leads").length}
                    </span>
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-2">
                    {deals.filter((d: any) => d.stage === "leads").map((deal: any) => (
                      <div
                        key={deal.id}
                        onClick={() => setActiveDealId(deal.id)}
                        className={`p-2 rounded border text-left cursor-pointer transition-all ${
                          activeDealId === deal.id
                            ? "bg-[#21262d] border-[#1f6feb] text-white"
                            : "bg-[#161b22]/80 border-[#30363d] hover:border-[#8b949e]/50 text-[#c9d1d9]"
                        }`}
                      >
                        <div className="text-[11px] font-bold truncate">{deal.title}</div>
                        <div className="text-[9px] text-[#8b949e] font-mono truncate mt-0.5">{deal.client}</div>
                        <div className="flex justify-between items-center mt-2 pt-1 border-t border-[#30363d]/50">
                          <span className="text-[10px] text-[#3fb950] font-bold font-mono">€{(deal.volume / 1000000).toFixed(2)}M</span>
                          <span className="text-[8px] text-[#8b949e] font-mono">{deal.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* COLUMN 2: ERSTKONTAKT */}
                <div className="w-52 shrink-0 flex flex-col h-full bg-[#161b22]/30 border border-[#30363d]/40 rounded p-2">
                  <div className="flex items-center justify-between border-b border-[#30363d] pb-2 mb-2">
                    <span className="text-[9px] font-bold text-[#58a6ff] uppercase font-mono">📨 2. KONTAKT</span>
                    <span className="text-[9px] bg-[#30363d] text-[#8b949e] px-1 rounded font-mono font-bold">
                      {deals.filter((d: any) => d.stage === "kontakt").length}
                    </span>
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-2">
                    {deals.filter((d: any) => d.stage === "kontakt").map((deal: any) => (
                      <div
                        key={deal.id}
                        onClick={() => setActiveDealId(deal.id)}
                        className={`p-2 rounded border text-left cursor-pointer transition-all ${
                          activeDealId === deal.id
                            ? "bg-[#21262d] border-[#1f6feb] text-white"
                            : "bg-[#161b22]/80 border-[#30363d] hover:border-[#8b949e]/50 text-[#c9d1d9]"
                        }`}
                      >
                        <div className="text-[11px] font-bold truncate">{deal.title}</div>
                        <div className="text-[9px] text-[#8b949e] font-mono truncate mt-0.5">{deal.client}</div>
                        <div className="flex justify-between items-center mt-2 pt-1 border-t border-[#30363d]/50">
                          <span className="text-[10px] text-[#3fb950] font-bold font-mono">€{(deal.volume / 1000000).toFixed(2)}M</span>
                          <span className="text-[8px] text-[#8b949e] font-mono">{deal.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* COLUMN 3: EXPOSÉ / ANGEBOT */}
                <div className="w-52 shrink-0 flex flex-col h-full bg-[#161b22]/30 border border-[#30363d]/40 rounded p-2">
                  <div className="flex items-center justify-between border-b border-[#30363d] pb-2 mb-2">
                    <span className="text-[9px] font-bold text-[#d29922] uppercase font-mono">📄 3. ANGEBOT</span>
                    <span className="text-[9px] bg-[#30363d] text-[#8b949e] px-1 rounded font-mono font-bold">
                      {deals.filter((d: any) => d.stage === "angebot").length}
                    </span>
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-2">
                    {deals.filter((d: any) => d.stage === "angebot").map((deal: any) => (
                      <div
                        key={deal.id}
                        onClick={() => setActiveDealId(deal.id)}
                        className={`p-2 rounded border text-left cursor-pointer transition-all ${
                          activeDealId === deal.id
                            ? "bg-[#21262d] border-[#1f6feb] text-white"
                            : "bg-[#161b22]/80 border-[#30363d] hover:border-[#8b949e]/50 text-[#c9d1d9]"
                        }`}
                      >
                        <div className="text-[11px] font-bold truncate">{deal.title}</div>
                        <div className="text-[9px] text-[#8b949e] font-mono truncate mt-0.5">{deal.client}</div>
                        <div className="flex justify-between items-center mt-2 pt-1 border-t border-[#30363d]/50">
                          <span className="text-[10px] text-[#3fb950] font-bold font-mono">€{(deal.volume / 1000000).toFixed(2)}M</span>
                          <span className="text-[8px] text-[#8b949e] font-mono">{deal.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* COLUMN 4: VERHANDLUNG */}
                <div className="w-52 shrink-0 flex flex-col h-full bg-[#161b22]/30 border border-[#30363d]/40 rounded p-2">
                  <div className="flex items-center justify-between border-b border-[#30363d] pb-2 mb-2">
                    <span className="text-[9px] font-bold text-[#a371f7] uppercase font-mono">🤝 4. VERHANDLUNG</span>
                    <span className="text-[9px] bg-[#30363d] text-[#8b949e] px-1 rounded font-mono font-bold">
                      {deals.filter((d: any) => d.stage === "verhandlung").length}
                    </span>
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-2">
                    {deals.filter((d: any) => d.stage === "verhandlung").map((deal: any) => (
                      <div
                        key={deal.id}
                        onClick={() => setActiveDealId(deal.id)}
                        className={`p-2 rounded border text-left cursor-pointer transition-all ${
                          activeDealId === deal.id
                            ? "bg-[#21262d] border-[#1f6feb] text-white"
                            : "bg-[#161b22]/80 border-[#30363d] hover:border-[#8b949e]/50 text-[#c9d1d9]"
                        }`}
                      >
                        <div className="text-[11px] font-bold truncate">{deal.title}</div>
                        <div className="text-[9px] text-[#8b949e] font-mono truncate mt-0.5">{deal.client}</div>
                        <div className="flex justify-between items-center mt-2 pt-1 border-t border-[#30363d]/50">
                          <span className="text-[10px] text-[#3fb950] font-bold font-mono">€{(deal.volume / 1000000).toFixed(2)}M</span>
                          <span className="text-[8px] text-[#8b949e] font-mono">{deal.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* COLUMN 5: ABGESCHLOSSEN */}
                <div className="w-52 shrink-0 flex flex-col h-full bg-[#161b22]/30 border border-[#30363d]/40 rounded p-2">
                  <div className="flex items-center justify-between border-b border-[#30363d] pb-2 mb-2">
                    <span className="text-[9px] font-bold text-[#3fb950] uppercase font-mono">🏆 5. ERFOLG</span>
                    <span className="text-[9px] bg-[#30363d] text-[#8b949e] px-1 rounded font-mono font-bold">
                      {deals.filter((d: any) => d.stage === "abgeschlossen").length}
                    </span>
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-2">
                    {deals.filter((d: any) => d.stage === "abgeschlossen").map((deal: any) => (
                      <div
                        key={deal.id}
                        onClick={() => setActiveDealId(deal.id)}
                        className={`p-2 rounded border text-left cursor-pointer transition-all ${
                          activeDealId === deal.id
                            ? "bg-[#21262d] border-[#1f6feb] text-white"
                            : "bg-[#238636]/15 border-[#238636]/40 hover:border-[#238636] text-[#3fb950]"
                        }`}
                      >
                        <div className="text-[11px] font-bold truncate">{deal.title}</div>
                        <div className="text-[9px] text-[#8b949e] font-mono truncate mt-0.5">{deal.client}</div>
                        <div className="flex justify-between items-center mt-2 pt-1 border-t border-[#30363d]/50">
                          <span className="text-[10px] text-[#3fb950] font-bold font-mono">€{(deal.volume / 1000000).toFixed(2)}M</span>
                          <span className="text-[8px] text-[#8b949e] font-mono">{deal.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>

            {/* DEAL DETAIL INSPECTOR PANE (right 35%) */}
            <div className="w-[35%] bg-[#161b22]/30 flex flex-col h-full overflow-hidden border-l border-[#30363d]">
              <div className="p-3 border-b border-[#30363d] bg-[#161b22]/80 flex items-center gap-1.5 font-mono text-[10px] font-bold text-[#8b949e] uppercase">
                <Briefcase className="w-3.5 h-3.5 text-[#58a6ff]" /> DEAL-DETAILS INSPEKTOR
              </div>

              {activeDealId && deals.find((d: any) => d.id === activeDealId) ? (
                (() => {
                  const activeDeal = deals.find((d: any) => d.id === activeDealId)!;
                  return (
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-[11px]">

                      {/* Title Header */}
                      <div className="space-y-1">
                        <span className="text-[9px] bg-[#21262d] border border-[#30363d] text-[#58a6ff] px-2 py-0.5 rounded">
                          {activeDeal.id}
                        </span>
                        <h4 className="text-[13px] font-bold text-[#f0f6fc] mt-1">{activeDeal.title}</h4>
                        <p className="text-[10px] text-[#8b949e]">{activeDeal.property}</p>
                      </div>

                      {/* Deal Metrics Cards */}
                      <div className="bg-[#161b22] border border-[#30363d] rounded p-3 space-y-2">
                        <div className="flex justify-between">
                          <span className="text-[#8b949e]">Transaktionswert:</span>
                          <strong className="text-[#3fb950] font-bold">€{activeDeal.volume.toLocaleString("de-DE")}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#8b949e]">Entscheidungsträger:</span>
                          <span className="text-[#c9d1d9] font-medium">{activeDeal.client}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#8b949e]">Angelegt am:</span>
                          <span className="text-[#c9d1d9]">{activeDeal.date}</span>
                        </div>
                      </div>

                      {/* Phase Editor Dropdown */}
                      <div className="space-y-1.5">
                        <label className="text-[#8b949e] block">Pipeline-Stufe ändern:</label>
                        <select
                          value={activeDeal.stage}
                          onChange={(e: any) => moveDealStage(activeDeal.id, e.target.value)}
                          className="w-full bg-[#0d1117] border border-[#30363d] rounded p-1.5 text-[#f0f6fc] outline-none cursor-pointer"
                        >
                          <option value="leads">1. Leads (Identifiziert)</option>
                          <option value="kontakt">2. Erstkontakt</option>
                          <option value="angebot">3. Exposé/Angebot</option>
                          <option value="verhandlung">4. Verhandlung</option>
                          <option value="abgeschlossen">5. Abgeschlossen</option>
                        </select>
                      </div>

                      {/* Workspace Integration Actions */}
                      <div className="space-y-2">
                        <span className="text-[9px] font-bold text-[#8b949e] uppercase tracking-wider block">Workspace-Dokumenten-Brücke:</span>

                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            onClick={() => {
                              setInputValue(`Schreibe eine professionelle **Direktansprache (Brief-Entwurf)** an den Eigentümer ${activeDeal.client} für das Deal-Objekt **${activeDeal.title}**. Nutze ein diskretes und wertschätzendes Wording.`);
                              revealChat();
                            }}
                            className="p-1.5 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-[#c9d1d9] rounded text-[9px] font-semibold text-center transition-all cursor-pointer"
                          >
                            Anschreiben entwerfen
                          </button>

                          <button
                            onClick={() => {
                              setInputValue(`Kalkuliere eine vorläufige **Rendite-Erwartung** für den Deal **${activeDeal.title}** mit einem Erwartungswert von €${activeDeal.volume.toLocaleString("de-DE")}. Gib die Ist-Rendite, Soll-Rendite nach Sanierung und die voraussichtlichen Bewirtschaftungskosten an.`);
                              revealChat();
                            }}
                            className="p-1.5 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-[#c9d1d9] rounded text-[9px] font-semibold text-center transition-all cursor-pointer"
                          >
                            Rendite-Kalkulation
                          </button>
                        </div>

                        <button
                          onClick={() => {
                            setInputValue(`Führe eine KI-gestützte **Plausibilitätsprüfung** für den Deal ${activeDeal.title} durch:\n- Käufer/Eigentümer: ${activeDeal.client}\n- Volumen: €${activeDeal.volume.toLocaleString("de-DE")}\n- Typ: ${activeDeal.property}.\nNenne Chancen, Risiken und Handlungsoptionen im Kiez.`);
                            revealChat();
                            onSendMessage();
                          }}
                          className="w-full p-2 bg-[#1f6feb] hover:bg-[#388bfd] text-white rounded text-[10px] font-semibold text-center transition-all cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" /> KI-Deal-Audit starten
                        </button>
                      </div>

                      {/* Log / Timeline History */}
                      <div className="space-y-1.5">
                        <span className="text-[9px] font-bold text-[#8b949e] uppercase tracking-wider block">Letzte Aktivitäten:</span>
                        <div className="bg-[#0d1117] border border-[#30363d] rounded p-2.5 text-[10px] text-[#3fb950] font-mono leading-relaxed max-h-32 overflow-y-auto">
                          {activeDeal.lastActivity}
                        </div>
                      </div>

                      {/* Delete Deal Button */}
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setDeals((prev: any) => prev.filter((d: any) => d.id !== activeDeal.id));
                            setActiveDealId(null);
                          }}
                          className="w-full p-1.5 bg-red-950/20 hover:bg-red-900/30 text-red-400 border border-red-900/40 rounded text-[10px] transition-colors cursor-pointer flex items-center justify-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" /> Deal löschen
                        </button>
                      </div>

                    </div>
                  );
                })()
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-4 text-center text-[#8b949e] font-mono text-[10px] space-y-2">
                  <p>Kein Deal ausgewählt.</p>
                  <p className="max-w-[150px]">Klicken Sie auf ein Kärtchen auf der linken Seite, um Details einzusehen.</p>
                </div>
              )}
            </div>

          </div>
        </div>
  );
}
