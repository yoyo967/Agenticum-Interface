import React from "react";
import { Database, FileText, Terminal, Code, Play, AlertCircle, Download, RefreshCw, CheckCircle } from "lucide-react";
import { useModules } from "./ModuleContext";

export default function LeadsModule() {
  const {
    currentView,
    selectedTenant, setSelectedTenant,
    activeLeadsTab, setActiveLeadsTab,
    sqlQuery, setSqlQuery, runSqlSandbox, executingSql, sqlMessage,
    selectedSellerProperty, setSelectedSellerProperty, sellerProperties,
    onDownloadCSV, loadingLeads, leads, setInputValue, revealChat,
  } = useModules();

  return (
        <div className={`${currentView === "leads" ? "flex w-full lg:w-[var(--agmw)] lg:min-w-0" : "hidden lg:flex lg:w-[var(--agmw)] lg:min-w-0"} border-r border-[#30363d] flex-col bg-[#0d1117] h-full overflow-hidden`}>
          {/* GCP Terraform Multi-Tenant Header */}
          <div className="p-3 bg-[#161b22] border-b border-[#30363d] space-y-1.5 font-mono text-[10px]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3fb950] inline-block animate-pulse"></span>
                <span className="text-[#f0f6fc] font-bold">GCP Mandant-Knoten:</span>
              </div>
              <select
                value={selectedTenant}
                onChange={(e) => setSelectedTenant(e.target.value)}
                className="bg-[#0d1117] border border-[#30363d] text-[#c9d1d9] text-[10px] px-1.5 py-0.5 rounded focus:outline-none cursor-pointer font-mono"
              >
                <option value="immoconsul-g5-hauptmandant">immoconsul-g5-hauptmandant (Prod)</option>
                <option value="immoconsul-g5-premium-west">immoconsul-g5-premium-west (Dahlem)</option>
                <option value="immoconsul-g5-b2b-projekte">immoconsul-g5-b2b-projekte (Staging)</option>
              </select>
            </div>
            <div className="flex items-center justify-between text-[#8b949e]">
              <span>Active Workspace: <strong className="text-[#58a6ff]">gcp-prod-tenant-01</strong></span>
              <span>Terraform Status: <strong className="text-[#3fb950]">synchronized</strong></span>
            </div>
          </div>

          {/* Tab Selection Header */}
          <div className="bg-[#161b22] border-b border-[#30363d] px-2 py-1.5 flex gap-1.5 shrink-0">
            <button
              onClick={() => setActiveLeadsTab("buyers")}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeLeadsTab === "buyers"
                  ? "bg-[#21262d] text-[#58a6ff] border border-[#30363d]"
                  : "text-[#8b949e] hover:text-[#c9d1d9]"
              }`}
            >
              <Database className="w-3.5 h-3.5 text-[#58a6ff]" />
              Käufer-Suchprofile (BigQuery)
            </button>
            <button
              onClick={() => setActiveLeadsTab("sellers")}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeLeadsTab === "sellers"
                  ? "bg-[#21262d] text-[#58a6ff] border border-[#30363d]"
                  : "text-[#8b949e] hover:text-[#c9d1d9]"
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-[#58a6ff]" />
              Verkäufer-Mandate (Objekte)
            </button>
          </div>

          {activeLeadsTab === "buyers" ? (
            <>
              {/* Header styled like a GitHub repository sub-header */}
              <div className="p-4 border-b border-[#30363d] bg-[#161b22] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4.5 h-4.5 text-[#58a6ff]" />
                  <div>
                    <h2 className="text-xs font-semibold text-[#f0f6fc] font-mono">
                      immoconsul / lead-query-terminal
                    </h2>
                    <p className="text-[10px] text-[#8b949e] font-mono">Direkter Sandbox-Zugriff auf relationale BigQuery-Datenbanken</p>
                  </div>
                </div>
                <span className="text-[10px] bg-[#30363d] border border-[#30363d] text-[#c9d1d9] px-2 py-0.5 rounded font-mono">
                  SQL Aktiv
                </span>
              </div>

              {/* Code Editor Styled SQL Panel */}
              <div className="p-4 border-b border-[#30363d] bg-[#161b22] space-y-2 shrink-0">
                <div className="flex items-center justify-between text-[10px] font-semibold text-[#8b949e] font-mono">
                  <span className="flex items-center gap-1">
                    <Code className="w-3.5 h-3.5 text-[#58a6ff]" /> g5_leads_view.sql
                  </span>
                  <span className="text-[9px] text-[#8b949e]">
                    BigQuery Read-Only-Schnittstelle
                  </span>
                </div>

                <div className="relative border border-[#30363d] rounded-md overflow-hidden bg-[#0d1117]">
                  <div className="absolute top-0 left-0 bottom-0 w-8 bg-[#161b22] border-r border-[#30363d] flex flex-col items-center pt-2 text-[10px] font-mono text-[#8b949e] select-none">
                    <span>1</span>
                    <span>2</span>
                    <span>3</span>
                  </div>
                  <textarea
                    value={sqlQuery}
                    onChange={(e) => setSqlQuery(e.target.value)}
                    className="w-full h-16 bg-transparent text-[#c9d1d9] text-[11px] p-2 pl-10 rounded font-mono focus:outline-none resize-none leading-relaxed"
                    spellCheck="false"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <button
                    onClick={runSqlSandbox}
                    disabled={executingSql}
                    className="flex items-center gap-1.5 bg-[#238636] hover:bg-[#2ea44f] text-white px-3 py-1.5 rounded-md text-[11px] font-semibold transition-all disabled:opacity-50 cursor-pointer shadow-sm"
                  >
                    <Play className="w-3 h-3 fill-white text-white" />
                    {executingSql ? "Query wird ausgeführt..." : "Query ausführen"}
                  </button>
                  {sqlMessage && (
                    <span className="text-[10px] text-[#3fb950] font-mono truncate max-w-[280px]">
                      ✓ {sqlMessage}
                    </span>
                  )}
                </div>
              </div>

              {/* Database Row/List Hub */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {selectedSellerProperty && (
                  <div className="bg-[#1f6feb]/10 border border-[#1f6feb]/30 rounded p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-[#58a6ff]" />
                      <p className="text-[11px] text-[#c9d1d9]">
                        Gefiltert nach Käufer-Matches für das Objekt <strong>{sellerProperties.find((p: any) => p.id === selectedSellerProperty)?.address}</strong>
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedSellerProperty(null)}
                      className="text-[10px] text-[#8b949e] hover:text-[#f0f6fc] font-bold underline font-mono cursor-pointer"
                    >
                      Filter löschen
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between shrink-0">
                  <span className="text-[11px] font-bold text-[#8b949e] uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-[#58a6ff]" /> BigQuery Käufer-Suchprofile (Zeilen)
                  </span>
                  <button
                    onClick={onDownloadCSV}
                    className="flex items-center gap-1 text-[10px] bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-[#c9d1d9] px-2.5 py-1 rounded font-semibold cursor-pointer"
                  >
                    <Download className="w-3 h-3 text-[#58a6ff]" /> CSV exportieren
                  </button>
                </div>

                {loadingLeads ? (
                  <div className="p-12 text-center text-[#8b949e] font-mono text-xs">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto text-[#58a6ff] mb-2" />
                    Scanne Zeilen aus immoconsul.g5_leads_view...
                  </div>
                ) : (
                  <div className="border border-[#30363d] bg-[#161b22] rounded-md divide-y divide-[#30363d]">
                    {(selectedSellerProperty
                      ? leads.filter((lead: any) => {
                          const prop = sellerProperties.find((p: any) => p.id === selectedSellerProperty);
                          if (!prop) return true;
                          return lead.location.toLowerCase().includes(prop.location.toLowerCase()) || lead.budget >= prop.price * 0.8;
                        })
                      : leads
                    ).map((lead: any) => (
                      <div
                        key={lead.id}
                        onClick={() => {
                          setInputValue(`Ich habe den Käufer-Lead **${lead.name}** (${lead.id}, Budget: €${lead.budget.toLocaleString("de-DE")}) ausgewählt. Bitte erstelle ein passendes Kaltakquise-Anschreiben oder Kiez-Suchprofil-Update.`);
                          revealChat();
                        }}
                        className="p-3 hover:bg-[#21262d]/40 cursor-pointer transition-colors group space-y-1.5"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-xs font-bold text-[#f0f6fc] group-hover:text-[#58a6ff] transition-colors">
                                {lead.name}
                              </h4>
                              <span className="text-[10px] bg-[#30363d] text-[#8b949e] px-1.5 py-0.2 rounded font-mono">
                                {lead.id}
                              </span>
                            </div>
                            <span className="text-[10px] text-[#8b949e] font-mono block">
                              Suchgebiet: Berlin-{lead.location}
                            </span>
                          </div>
                          <span className="text-xs font-mono font-bold text-[#3fb950]">
                            €{(lead.budget).toLocaleString("de-DE")}
                          </span>
                        </div>

                        <p className="text-[11px] text-[#8b949e] leading-relaxed bg-[#0d1117] p-2 rounded border border-[#30363d]/50">
                          {lead.notes}
                        </p>

                        <div className="flex items-center justify-between text-[9px] font-mono">
                          <span className="text-[#8b949e]">
                            Kategorie: {lead.propertyType === "Wohnung" ? "Eigentumswohnung" : lead.propertyType} • {lead.intent}
                          </span>
                          <span className="text-[#3fb950] font-semibold flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> Relationaler Sync OK
                          </span>
                        </div>
                      </div>
                    ))}
                    {(selectedSellerProperty && leads.filter((lead: any) => {
                      const prop = sellerProperties.find((p: any) => p.id === selectedSellerProperty);
                      if (!prop) return true;
                      return lead.location.toLowerCase().includes(prop.location.toLowerCase()) || lead.budget >= prop.price * 0.8;
                    }).length === 0) && (
                      <div className="p-8 text-center text-[#8b949e] text-xs font-mono">
                        Keine direkten Käufer-Matches im aktuellen BigQuery Segment gefunden.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Verkäufer (Sellers) Mandates View */
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-[#30363d] pb-2">
                <div>
                  <h3 className="text-xs font-bold text-[#f0f6fc] font-mono">Aktive Verkäufer-Mandate</h3>
                  <p className="text-[10px] text-[#8b949e] font-mono">Eigentümer, deren Verkaufsprozesse oder Bewertungen über Immoconsul.de laufen</p>
                </div>
                <span className="text-[9px] bg-[#1f6feb]/15 border border-[#1f6feb]/35 text-[#58a6ff] px-2 py-0.5 rounded font-mono font-semibold">
                  Sellers Matrix
                </span>
              </div>

              <div className="space-y-3">
                {sellerProperties.map((prop: any) => (
                  <div
                    key={prop.id}
                    className="p-4 bg-[#161b22] border border-[#30363d] rounded-md space-y-3 hover:border-[#8b949e]/30 transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-[#f0f6fc]">{prop.owner}</h4>
                          <span className="text-[9px] bg-[#30363d] text-[#8b949e] px-1.5 py-0.2 rounded font-mono">{prop.id}</span>
                        </div>
                        <p className="text-[10px] text-[#8b949e] font-mono mt-0.5">
                          {prop.address}, Berlin-{prop.location}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-mono font-bold text-[#f0f6fc]">
                          €{prop.price.toLocaleString("de-DE")}
                        </span>
                        <span className="text-[9px] bg-[#238636]/15 text-[#3fb950] border border-[#238636]/30 px-1.5 py-0.2 rounded font-mono block mt-1">
                          Energieklasse {prop.energyClass}
                        </span>
                      </div>
                    </div>

                    <p className="text-[11px] text-[#8b949e] leading-relaxed bg-[#0d1117] p-2.5 rounded border border-[#30363d]/50">
                      {prop.notes}
                    </p>

                    <div className="flex items-center justify-between text-[10px] border-t border-[#30363d]/50 pt-2.5">
                      <span className="text-[10px] text-[#8b949e] font-mono flex items-center gap-1">
                        Status: <strong className="text-[#58a6ff]">{prop.status}</strong>
                      </span>

                      <div className="flex gap-2 font-mono">
                        <button
                          onClick={() => {
                            setInputValue(`Führe eine detaillierte **Immobilien-Wertermittlung** für das Objekt von ${prop.owner} durch:\n- Lage: Berlin-${prop.location} (${prop.address})\n- Typ: ${prop.propertyType}\n- Wohnfläche: ${prop.size}\n- Energieeffizienz: ${prop.energyClass}\n- Richtwert: €${prop.price.toLocaleString("de-DE")}.\nNenne Kiez-Vorteile und begründe den Marktpreis.`);
                            revealChat();
                          }}
                          className="px-2 py-1 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-[#c9d1d9] rounded text-[10px] font-semibold transition-all cursor-pointer"
                        >
                          Wertermittlung
                        </button>
                        <button
                          onClick={() => {
                            setInputValue(`Erstelle ein hochprofessionelles, verkaufsstarkes **Immobilien-Exposé** für das Objekt in Berlin-${prop.location} (${prop.address}).\n- Eigentümer: ${prop.owner}\n- Wohnfläche: ${prop.size}\n- Erwartungspreis: €${prop.price.toLocaleString("de-DE")}.\nVerfasse eine fesselnde Kiez-Beschreibung und strukturiere das Exposé mit Lagebeschreibung, Objektbeschreibung und Ausstattungsdetails.`);
                            revealChat();
                          }}
                          className="px-2 py-1 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-[#c9d1d9] rounded text-[10px] font-semibold transition-all cursor-pointer"
                        >
                          Exposé entwerfen
                        </button>
                        <button
                          onClick={() => {
                            setSelectedSellerProperty(prop.id);
                            setActiveLeadsTab("buyers");
                          }}
                          className="px-2 py-1 bg-[#1f6feb] hover:bg-[#388bfd] text-white rounded text-[10px] font-semibold transition-all cursor-pointer"
                        >
                          Käufer matchen
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
  );
}
