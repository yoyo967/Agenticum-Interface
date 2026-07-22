import React from "react";
import { Sparkles, Key, RefreshCw, HelpCircle, Shield } from "lucide-react";
import { useModules } from "./ModuleContext";

export default function SettingsModule() {
  const {
    northDataKey, setNorthDataKey,
    hunterIoKey, setHunterIoKey,
    lushaKey, setLushaKey,
    handelsregisterKey, setHandelsregisterKey,
    showKeys, setShowKeys,
    saveApiKey, saveStatus, deleteApiKey,
    testConnection, testingService, testLogs, setTestLogs,
  } = useModules();

  return (
        <div className="w-full lg:w-[var(--agmw)] lg:min-w-0 shrink-0 border-r border-[#30363d] bg-[#0d1117] flex flex-col h-full overflow-hidden" id="api-settings-view">
          {/* Header Bar */}
          <div className="h-16 border-b border-[#30363d] bg-[#161b22] px-6 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-[#58a6ff] inline-block animate-pulse"></span>
              <span className="text-[#f0f6fc] font-bold">API-KONFIGURATIONSMANAGER:</span>
              <span className="text-[#8b949e]">Datenquellen & Broker-Abos</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[#8b949e] text-[10px] font-mono">Local State:</span>
              <span className="text-[#3fb950] text-[10px] font-mono font-bold">Sicher im Browser</span>
            </div>
          </div>

          {/* Body Content - Scrollable */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">

            {/* Intro text */}
            <div className="bg-[#161b22]/50 border border-[#30363d] rounded p-4 space-y-2">
              <h2 className="text-sm font-bold text-[#f0f6fc] font-mono flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#58a6ff]" />
                Hybrid-Recherche für Immobilienmakler
              </h2>
              <p className="text-[#8b949e] text-xs leading-relaxed">
                Um die Vorarbeit der Recherche eines Objekts zu automatisieren und an <strong>echte Ansprechpartner, Telefonnummern und E-Mail-Adressen</strong> zu gelangen, nutzt Agenticum eine Hybrid-Strategie.
                Google Search Grounding liefert Kiez-Preise und Baupläne, während Premium-APIs Gesellschafter, Firmen-Inhaber und Direktwahldaten freischalten.
              </p>
            </div>

            {/* Grid of Keys */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-[#f0f6fc] font-mono uppercase tracking-wider text-[#8b949e] border-b border-[#30363d] pb-1">
                Abonnierte Dienste konfigurieren
              </h3>

              {/* Service Cards */}
              {[
                {
                  id: "North Data",
                  name: "North Data API",
                  desc: "Recherchiert verifizierte GmbHs, Gesellschafterstrukturen, Inhaber, Handelsregisterbekanntmachungen (HRB) und Bilanzen.",
                  keyVal: northDataKey,
                  setKeyVal: setNorthDataKey,
                  placeholder: "z.B. nd_api_prod_991823...",
                  docUrl: "https://www.northdata.de/api",
                  pricing: "€49/Monat Flat oder Pay-as-you-go (~0.12€ pro Abfrage)"
                },
                {
                  id: "Hunter.io",
                  name: "Hunter.io API",
                  desc: "Findet und verifiziert geschäftliche E-Mail-Adressen von Entscheidungsträgern direkt über die Firmen-Domain.",
                  keyVal: hunterIoKey,
                  setKeyVal: setHunterIoKey,
                  placeholder: "z.B. ht_live_883a92b...",
                  docUrl: "https://hunter.io/api",
                  pricing: "50 Anfragen/Monat kostenlos, danach ab €34/Monat (~0.02€ pro Abfrage)"
                },
                {
                  id: "Lusha",
                  name: "Lusha / ZoomInfo API",
                  desc: "Liefert direkte B2B-Telefonnummern und verifizierte Mobilrufnummern von Geschäftsführern und Asset-Managern.",
                  keyVal: lushaKey,
                  setKeyVal: setLushaKey,
                  placeholder: "z.B. lu_secret_22109...",
                  docUrl: "https://www.lusha.com",
                  pricing: "5 Credits kostenlos, danach ab €39/Monat (~0.20€ pro Abfrage)"
                },
                {
                  id: "Handelsregister",
                  name: "OffeneRegister / Register-API",
                  desc: "Liefert direkten, unstrukturierten JSON-Zugriff auf das deutsche Handelsregister (Amtsgerichte) für Eigentümer-GmbHs.",
                  keyVal: handelsregisterKey,
                  setKeyVal: setHandelsregisterKey,
                  placeholder: "z.B. reg_free_charlottenburg...",
                  docUrl: "https://offeneregister.de",
                  pricing: "Kostenlos (Open-Source-Daten) / Rate-Limitiert"
                }
              ].map((service) => (
                <div key={service.id} className="bg-[#161b22]/70 border border-[#30363d] rounded p-4 space-y-3 hover:border-[#8b949e]/30 transition-all">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-white font-mono flex items-center gap-1.5">
                        <Key className="w-3.5 h-3.5 text-[#58a6ff]" />
                        {service.name}
                        {service.keyVal ? (
                          <span className="text-[8px] bg-[#238636]/20 text-[#3fb950] border border-[#238636]/45 px-1.5 py-0.2 rounded font-mono font-bold uppercase">
                            Verbunden
                          </span>
                        ) : (
                          <span className="text-[8px] bg-yellow-950/20 text-yellow-500 border border-yellow-900/40 px-1.5 py-0.2 rounded font-mono font-bold uppercase">
                            Inaktiv
                          </span>
                        )}
                      </h4>
                      <p className="text-[10px] text-[#8b949e] mt-1 leading-relaxed">
                        {service.desc}
                      </p>
                    </div>
                  </div>

                  {/* Input form */}
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <input
                          type={showKeys[service.id] ? "text" : "password"}
                          value={service.keyVal}
                          onChange={(e) => service.setKeyVal(e.target.value)}
                          placeholder={service.placeholder}
                          className="w-full bg-[#0d1117] border border-[#30363d] rounded px-3 py-1.5 text-xs text-[#f0f6fc] placeholder-[#8b949e]/50 outline-none font-mono focus:border-[#58a6ff]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowKeys((prev: any) => ({ ...prev, [service.id]: !prev[service.id] }))}
                          className="absolute right-2 top-1.5 text-[#8b949e] hover:text-white text-[10px] font-mono cursor-pointer"
                        >
                          {showKeys[service.id] ? "Verbergen" : "Anzeigen"}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => saveApiKey(service.id, service.keyVal)}
                        className={`px-3 py-1.5 text-[11px] font-mono font-bold rounded cursor-pointer transition-all border ${
                          saveStatus[service.id]
                            ? "bg-[#238636]/10 border-[#3fb950] text-[#3fb950]"
                            : "bg-[#21262d] border-[#30363d] text-[#c9d1d9] hover:bg-[#30363d]"
                        }`}
                      >
                        {saveStatus[service.id] ? "Gespeichert ✓" : "Sichern"}
                      </button>

                      {service.keyVal && (
                        <button
                          type="button"
                          onClick={() => deleteApiKey(service.id)}
                          className="px-2 py-1.5 bg-red-950/20 hover:bg-red-900/30 text-red-400 border border-red-900/40 rounded text-[11px] font-mono cursor-pointer transition-colors"
                          title="Schlüssel löschen"
                        >
                          Löschen
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[9px] font-mono text-[#8b949e] pt-1">
                      <span className="flex items-center gap-1">
                        Tarif: <strong className="text-white">{service.pricing}</strong>
                      </span>
                      <div className="flex gap-2">
                        <a
                          href={service.docUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#58a6ff] hover:underline"
                        >
                          Doku-Link
                        </a>
                        <button
                          type="button"
                          onClick={() => testConnection(service.id, service.keyVal)}
                          className="text-[#58a6ff] hover:underline cursor-pointer"
                        >
                          Verbindung testen →
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Terminal logger */}
            {(testingService || testLogs.length > 0) && (
              <div className="bg-[#0c0c0d] border border-[#30363d] rounded overflow-hidden">
                <div className="bg-[#161b22] px-4 py-2 border-b border-[#30363d] flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56] inline-block"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e] inline-block"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f] inline-block"></span>
                    <span className="text-[10px] text-[#8b949e] font-mono font-bold ml-2">
                      API-CONNECTOR TERMINAL
                    </span>
                  </div>
                  <button
                    onClick={() => setTestLogs([])}
                    className="text-[#8b949e] hover:text-white text-xs font-mono"
                  >
                    Clear
                  </button>
                </div>
                <div className="p-4 font-mono text-[10px] text-[#3fb950] space-y-1 max-h-48 overflow-y-auto leading-relaxed bg-[#0c0c0d]">
                  {testLogs.map((log: string, idx: number) => (
                    <div key={idx} className={`${log.startsWith("⚠️") ? "text-yellow-500" : log.includes("[SUCCESS]") ? "text-[#3fb950] font-bold" : "text-gray-300"}`}>
                      {log}
                    </div>
                  ))}
                  {testingService && (
                    <div className="text-white flex items-center gap-1 animate-pulse">
                      <RefreshCw className="w-3 h-3 animate-spin text-[#58a6ff]" />
                      <span>Verbinde mit Server-Knoten für {testingService}...</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Strategic Pricing Insights Section */}
            <div className="bg-[#161b22]/30 border border-[#30363d]/50 rounded p-4 space-y-4">
              <h3 className="text-xs font-bold text-[#f0f6fc] font-mono uppercase tracking-wider flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-yellow-500" />
                Makler-Leitfaden: Was kostet die automatisierte Recherche?
              </h3>

              <div className="text-xs text-[#8b949e] space-y-3 leading-relaxed">
                <p>
                  Als Immobilienmakler müssen Sie bei automatisierten Workflows nicht unnötig viel Geld ausgeben.
                  Wir unterscheiden zwischen <strong>Abonnements (Base Subs)</strong> und reinen <strong>API-Kosten pro Anfrage</strong>:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  <div className="bg-[#161b22] border border-[#30363d]/60 p-3 rounded space-y-1.5">
                    <h4 className="font-bold text-white font-mono text-[11px]">
                      1. Registrierung & Abos (Fest)
                    </h4>
                    <p className="text-[10px]">
                      Plattformen wie <strong>North Data</strong> verlangen für vollautomatische API-Abfragen im Hintergrund ein Entwickler-Paket (ca. €49/Monat).
                      <strong>Hunter.io</strong> bietet ein völlig kostenloses Starter-Paket an (50 Gratis-Mails/Monat).
                      Sie bezahlen nur die offiziellen Tarife der Betreiber direkt – wir schlagen <strong>keine Gebühren (0% Markup)</strong> auf!
                    </p>
                  </div>

                  <div className="bg-[#161b22] border border-[#30363d]/60 p-3 rounded space-y-1.5">
                    <h4 className="font-bold text-[#58a6ff] font-mono text-[11px]">
                      2. Kosten pro Anfrage (Variabel)
                    </h4>
                    <p className="text-[10px]">
                      Wenn Sie eine Recherche wie *&quot;Residenzstraße 9&quot;* starten, verbraucht die Abfrage:
                    </p>
                    <ul className="text-[9px] list-disc pl-4 space-y-0.5 text-[#c9d1d9] font-mono">
                      <li>Google Search Grounding: <span className="text-[#3fb950]">0,00 €</span></li>
                      <li>North Data (Inhaber): <span className="text-yellow-500">ca. 0,12 €</span></li>
                      <li>Hunter.io (E-Mail): <span className="text-yellow-500">ca. 0,02 €</span></li>
                      <li>Lusha (Direktwahl-Mobil): <span className="text-yellow-500">ca. 0,20 €</span></li>
                    </ul>
                    <p className="text-[9px] text-[#8b949e]">
                      Gesamtkosten pro Voll-Recherche: <strong>ca. 0,34 €</strong>. Das spart Ihnen stundenlanges PDF-Wälzen und Telefonieren!
                    </p>
                  </div>
                </div>

                <div className="bg-blue-950/20 border border-blue-900/35 p-3 rounded text-[10px] text-blue-300 flex gap-2">
                  <span className="text-lg">💡</span>
                  <div>
                    <strong>Smarter Spar-Workflow:</strong> Agenticum führt zuerst eine kostenlose Google-Search-Grounding-Anfrage durch.
                    Nur wenn ein verifiziertes GmbH-Objekt identifiziert wird, triggert Agenticum im Hintergrund die Premium-APIs für Gesellschafter und E-Mail-Adressen.
                    Damit reduzieren wir Ihre API-Abfragekosten im Makleralltag um bis zu <strong>75%</strong>!
                  </div>
                </div>
              </div>
            </div>

            {/* Trust & Security Badge */}
            <div className="text-[10px] text-[#8b949e] font-mono text-center border-t border-[#30363d]/40 pt-4 flex items-center justify-center gap-2">
              <Shield className="w-3.5 h-3.5 text-[#3fb950]" />
              <span>Sicherheitshinweis: Ihre API-Keys verlassen niemals diesen Rechner. Sie werden nur lokal gespeichert.</span>
            </div>

          </div>
        </div>
  );
}
