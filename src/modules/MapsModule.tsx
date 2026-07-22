import React from "react";
import { Map } from "lucide-react";
import { useModules } from "./ModuleContext";

export default function MapsModule() {
  const {
    currentView,
    selectedTenant,
    setSelectedTenant,
    selectedMapDistrict,
    setSelectedMapDistrict,
    currentDistrictDetails,
    districtData,
    setInputValue,
  } = useModules();

  return (
        <div className={`${currentView === "maps" ? "flex w-full lg:w-[var(--agmw)] lg:min-w-0" : "hidden lg:flex lg:w-[var(--agmw)] lg:min-w-0"} border-r border-[#30363d] flex-col bg-[#0d1117] h-full overflow-hidden`}>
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

          {/* Header styled like a GitHub repository sub-header */}
          <div className="p-4 border-b border-[#30363d] bg-[#161b22] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <Map className="w-4.5 h-4.5 text-[#58a6ff]" />
              <div>
                <h2 className="text-xs font-semibold text-[#f0f6fc] font-mono">
                  immoconsul / gis-spatial-telemetry
                </h2>
                <p className="text-[10px] text-[#8b949e] font-mono">Georäumliche Lage-Analyse und Berliner Kiez-Mietspiegel</p>
              </div>
            </div>
            <span className="text-[10px] bg-[#30363d] border border-[#30363d] text-[#c9d1d9] px-2 py-0.5 rounded font-mono">
              Live GIS-Knoten
            </span>
          </div>

          {/* Interactive GIS Coordinate Data Engine */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">

            {/* GIS Overview Dashboard Card */}
            <div className="bg-[#161b22] border border-[#30363d] rounded-md p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-[#30363d] pb-2">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#f0f6fc]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#3fb950] inline-block animate-pulse"></span>
                  Aktiver Geodaten-Fokus: Berlin-{selectedMapDistrict}
                </div>
                <span className="text-[10px] text-[#8b949e] font-mono">
                  KOORDINATEN: {currentDistrictDetails.lat}
                </span>
              </div>

              <p className="text-[11px] text-[#8b949e] leading-relaxed">
                {currentDistrictDetails.description}
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-[#0d1117] border border-[#30363d] rounded p-2.5">
                  <span className="text-[9px] text-[#8b949e] uppercase font-mono block">Mietspiegelwert</span>
                  <span className="text-sm font-semibold text-[#f0f6fc] font-mono">{currentDistrictDetails.indexValue}</span>
                </div>
                <div className="bg-[#0d1117] border border-[#30363d] rounded p-2.5">
                  <span className="text-[9px] text-[#8b949e] uppercase font-mono block">Wohnraumtyp-Verhältnis</span>
                  <span className="text-xs font-semibold text-[#f0f6fc] font-mono truncate block">{currentDistrictDetails.typeRatio}</span>
                </div>
                <div className="bg-[#0d1117] border border-[#30363d] rounded p-2.5">
                  <span className="text-[9px] text-[#8b949e] uppercase font-mono block">Wertsteigerungstrend</span>
                  <span className="text-xs font-semibold text-[#3fb950] font-mono">{currentDistrictDetails.trend}</span>
                </div>
                <div className="bg-[#0d1117] border border-[#30363d] rounded p-2.5">
                  <span className="text-[9px] text-[#8b949e] uppercase font-mono block">Aktive BigQuery-Leads</span>
                  <span className="text-xs font-semibold text-[#58a6ff] font-mono">{currentDistrictDetails.bqLeads} verifizierte Leads</span>
                </div>
              </div>
            </div>

            {/* Structured Kiez Grid Listing */}
            <div className="space-y-2">
              <h3 className="text-[11px] font-bold text-[#8b949e] uppercase tracking-wider font-mono px-1">
                Wähle einen Geodaten-Bezirk zur Analyse
              </h3>

              <div className="border border-[#30363d] bg-[#161b22] rounded-md divide-y divide-[#30363d]">
                {Object.keys(districtData).map((dst) => {
                  const item = districtData[dst];
                  const isSelected = selectedMapDistrict === dst;
                  return (
                    <div
                      key={dst}
                      onClick={() => {
                        setSelectedMapDistrict(dst);
                        setInputValue(`Ich analysiere gerade das Marktsegment **Berlin-${dst}** (${item.lat}, ${item.lng}). Generiere mir eine detaillierte immobilienwirtschaftliche Beurteilung für dieses Gebiet.`);
                      }}
                      className={`p-3 flex items-center justify-between transition-all cursor-pointer hover:bg-[#21262d]/50 ${
                        isSelected ? "bg-[#21262d] border-l-2 border-[#1f6feb]" : ""
                      }`}
                    >
                      <div className="space-y-0.5 max-w-[70%]">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-[#f0f6fc]">{dst}</span>
                          <span className="text-[9px] text-[#8b949e] font-mono">({item.lat})</span>
                        </div>
                        <p className="text-[10px] text-[#8b949e] truncate">{item.description}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-xs font-bold text-[#58a6ff] font-mono block">{item.indexValue}</span>
                        <span className="text-[9px] text-[#3fb950] font-mono block">{item.trend}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
  );
}
