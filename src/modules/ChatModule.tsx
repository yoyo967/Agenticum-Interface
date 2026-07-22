import React from "react";
import Markdown from "react-markdown";
import {
  Sparkles, Key, ExternalLink, ChevronRight, Search, FileText, Printer,
  Cpu, ChevronDown, Globe, Database, Paperclip, Send, X,
} from "lucide-react";
import { useModules } from "./ModuleContext";

export default function ChatModule() {
  const {
    currentView, chatCollapsed, hasLeftPanel, hasApiKey,
    openCurrentModuleWindow, toggleChatPanel,
    messages, isLoading, activeStep, messagesEndRef,
    workspaceDocsList, docIdForMessage, openDocInDms, archiveMessageToDms, onDownloadPDF,
    isDragging,
    macros, onMacroSelect, uploadedFiles, removeFile,
    showModelDropdown, setShowModelDropdown, selectedModel, setSelectedModel, models,
    searchGrounding, setSearchGrounding, bigqueryMode, setBigqueryMode,
    fileInputRef, inputValue, setInputValue, handleKeyDown, onSendMessage,
  } = useModules();

  return (
      <div className={`${currentView === "chat" ? "flex" : (chatCollapsed ? "hidden" : "hidden lg:flex")} flex-1 flex flex-col h-full overflow-hidden relative bg-[#0d1117]`}>

        {/* Top Header of the Chat Pane styled like classic top navigation file tabs */}
        <div className="h-16 border-b border-[#30363d] bg-[#161b22] px-6 flex items-center justify-between shrink-0 z-10">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-[#58a6ff]" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xs font-bold text-[#f0f6fc] font-mono uppercase tracking-wider">
                  Copilot Chat-Engine
                </h1>
                <span className="text-[9px] bg-[#30363d] border border-[#30363d] text-[#8b949e] px-1.5 py-0.2 rounded font-mono font-bold">
                  v3.6-flash
                </span>
              </div>
              <p className="text-[10px] text-[#8b949e] font-mono">
                {currentView === "maps" ? "Georäumliche Lage-Analyse aktiv" : currentView === "leads" ? "BigQuery-Knoten-Synchronisation aktiv" : "Makler-Systemberatung aktiv"}
              </p>
            </div>
          </div>

          {/* Quick API Health */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-[10px] bg-[#21262d] border border-[#30363d] px-2.5 py-1 rounded font-mono text-[#c9d1d9]">
              <Key className={`w-3.5 h-3.5 ${hasApiKey ? "text-[#3fb950]" : "text-[#d29922]"}`} />
              <span className={hasApiKey ? "text-[#3fb950] font-semibold" : "text-[#d29922] font-semibold"}>
                {hasApiKey ? "Live-Knoten" : "Kein Key"}
              </span>
            </div>
            {hasLeftPanel && (
              <button
                onClick={openCurrentModuleWindow}
                className="hidden lg:flex items-center justify-center w-7 h-7 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] rounded text-[#8b949e] hover:text-[#f0f6fc] transition-colors cursor-pointer"
                title="Aktuelles Modul als Fenster öffnen"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
            {hasLeftPanel && (
              <button
                onClick={toggleChatPanel}
                className="hidden lg:flex items-center justify-center w-7 h-7 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] rounded text-[#8b949e] hover:text-[#f0f6fc] transition-colors cursor-pointer"
                title="Copilot-Chat einklappen"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Message Feed styled like continuous commits / PR comments */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.length === 0 ? (
            <div className="max-w-xl mx-auto mt-16 text-center space-y-4">
              <div className="w-12 h-12 bg-[#21262d] border border-[#30363d] text-[#58a6ff] rounded-md flex items-center justify-center mx-auto text-xl">
                🏢
              </div>
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-[#f0f6fc] font-mono uppercase tracking-wider">Berliner Arbeitsbereich-Umgebung</h3>
                <p className="text-xs text-[#8b949e] leading-relaxed max-w-sm mx-auto">
                  Geben Sie unten Ihre Abfrage ein. Ich kombiniere professionelle Google-Suche mit 40 Jahren Berliner Markt- und Maklerexpertise.
                </p>
              </div>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto space-y-6">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "model" && (
                    <div className="w-7 h-7 rounded-md bg-[#21262d] border border-[#30363d] flex items-center justify-center shrink-0 text-[10px] font-mono font-bold text-[#58a6ff] shadow-sm">
                      AG
                    </div>
                  )}

                  <div className="space-y-1 max-w-[90%]">
                    {/* PR Styled Comment Box */}
                    <div className={`rounded-md border ${
                      msg.role === "user"
                        ? "bg-[#21262d]/30 border-[#30363d] text-[#c9d1d9]"
                        : "bg-[#161b22] border-[#30363d] text-[#c9d1d9]"
                    }`}>

                      {/* Comment Box Header */}
                      <div className="flex items-center justify-between px-3.5 py-2 bg-[#161b22] border-b border-[#30363d] rounded-t-md text-[10px] font-mono text-[#8b949e]">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-[#f0f6fc]">
                            {msg.role === "user" ? "immoconsul-admin" : "agenticum-bot"}
                          </span>
                          <span>kommentierte</span>
                          <span>am {msg.timestamp}</span>
                        </div>
                        {msg.role === "model" && (
                          <span className="text-[9px] border border-[#30363d] bg-[#21262d] text-[#8b949e] px-1 py-0.2 rounded font-mono font-semibold">
                            Mitarbeiter
                          </span>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-4 markdown-body text-xs leading-relaxed space-y-3 text-[#c9d1d9]">
                        <Markdown>{msg.text}</Markdown>
                      </div>

                      {/* Grounding Source Links */}
                      {msg.groundingLinks && msg.groundingLinks.length > 0 && (
                        <div className="mx-4 mb-4 p-3 bg-[#0d1117] border border-[#30363d] rounded-md space-y-2">
                          <span className="text-[9px] font-bold text-[#58a6ff] uppercase tracking-widest font-mono flex items-center gap-1">
                            <Search className="w-3 h-3" /> Live-Quellen der Google-Suche
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.groundingLinks.map((link, idx) => (
                              <a
                                key={idx}
                                href={link.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[10px] bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] text-[#c9d1d9] px-2 py-0.5 rounded flex items-center gap-1.5 transition-colors font-mono"
                              >
                                <span className="text-[#58a6ff] font-bold">[{idx + 1}]</span>
                                <span className="truncate max-w-[150px]">{link.title || "Referenz"}</span>
                                <ExternalLink className="w-2.5 h-2.5 text-[#8b949e]" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Operational Action Log */}
                    {msg.role === "model" && msg.gcpLog && (
                      <div className="flex items-center justify-between px-2 text-[9px] text-[#8b949e] font-mono">
                        <div className="flex gap-2 items-center">
                          <span className="text-[#58a6ff] font-bold">✓ GCP-Knoten</span>
                          <span>Tokens: {msg.gcpLog.billedTokens}</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          {!(msg.id === "greet-msg" || msg.id.startsWith("WS-RESET")) && (
                            workspaceDocsList.some((d: any) => d.id === docIdForMessage(msg.id)) ? (
                              <button
                                onClick={() => openDocInDms(msg.id)}
                                className="text-[#3fb950] hover:text-[#f0f6fc] flex items-center gap-1 cursor-pointer font-semibold"
                                title="Automatisch im Workspace-DMS abgelegt — hier öffnen"
                              >
                                <FileText className="w-2.5 h-2.5" /> Im DMS · Öffnen
                              </button>
                            ) : (
                              <button
                                onClick={() => archiveMessageToDms(msg)}
                                className="text-[#8b949e] hover:text-[#f0f6fc] flex items-center gap-1 cursor-pointer font-semibold"
                                title="Diese Antwort als Dokument im DMS ablegen"
                              >
                                <FileText className="w-2.5 h-2.5" /> Im DMS ablegen
                              </button>
                            )
                          )}
                          <button
                            onClick={() => onDownloadPDF("immoconsul_kiez_analyse", msg.text)}
                            className="text-[#58a6ff] hover:text-[#f0f6fc] flex items-center gap-1 cursor-pointer font-semibold"
                          >
                            <Printer className="w-2.5 h-2.5" /> Bericht exportieren
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Research indicator */}
          {isLoading && (
            <div className="max-w-2xl mx-auto flex gap-3.5">
              <div className="w-7 h-7 rounded-md bg-[#21262d] border border-[#30363d] flex items-center justify-center shrink-0 text-[10px] font-mono font-bold text-[#58a6ff] animate-pulse">
                AG
              </div>
              <div className="bg-[#161b22] border border-[#30363d] rounded-md p-4 w-full max-w-[90%] space-y-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-mono text-[#8b949e]">Pipeline verarbeitet Berechnungen...</span>
                  <span className="flex space-x-1">
                    <span className="w-1 h-1 bg-[#58a6ff] rounded-full animate-bounce"></span>
                    <span className="w-1 h-1 bg-[#58a6ff] rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></span>
                    <span className="w-1 h-1 bg-[#58a6ff] rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></span>
                  </span>
                </div>
                <div className="text-[9px] text-[#8b949e] font-mono">
                  {activeStep === 0 ? "Initialisiere GIS-Kartenkoordinaten..." : activeStep === 1 ? "Frage BigQuery-Telemetriedatensätze ab..." : "Generiere Marktbeurteilungs-Protokoll..."}
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Drag & Drop Overlay */}
        {isDragging && (
          <div className="absolute inset-0 bg-[#0d1117]/95 border-2 border-dashed border-[#1f6feb] z-50 flex flex-col items-center justify-center space-y-2">
            <p className="text-sm font-semibold text-[#f0f6fc] font-mono">Dokumenten-Kontext hochladen</p>
            <p className="text-[10px] text-[#8b949e] font-mono">Teilungserklärungen, Pläne oder Exposés direkt hierher ziehen</p>
          </div>
        )}

        {/* Bottom Central Control Input Panel */}
        <div className="p-6 bg-[#0d1117] shrink-0 border-t border-[#30363d]">
          <div className="max-w-2xl mx-auto">

            {/* Action macros styled like template recommendations */}
            {messages.length <= 1 && (
              <div className="mb-4 grid grid-cols-2 md:grid-cols-4 gap-2">
                {macros.map((m, idx) => (
                  <button
                    key={idx}
                    onClick={() => onMacroSelect(m.prompt)}
                    className="p-2.5 bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] hover:border-[#8b949e]/30 rounded-md text-left transition-colors cursor-pointer"
                  >
                    <p className="text-[10px] font-bold text-[#f0f6fc] truncate font-mono">{m.label}</p>
                    <p className="text-[8px] text-[#8b949e] truncate font-mono mt-0.5">Vorlage verwenden</p>
                  </button>
                ))}
              </div>
            )}

            {/* Attached context documents list */}
            {uploadedFiles.length > 0 && (
              <div className="mb-2.5 flex flex-wrap gap-1.5">
                {uploadedFiles.map((f: any) => (
                  <div
                    key={f.id}
                    className="flex items-center gap-1.5 bg-[#21262d] border border-[#30363d] text-[10px] text-[#c9d1d9] px-2.5 py-0.5 rounded-md font-mono"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#58a6ff]" />
                    <span className="truncate max-w-[120px]">{f.name}</span>
                    <button onClick={() => removeFile(f.id)} className="p-0.5 text-[#8b949e] hover:text-white">
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* GitHub Copilot Style Input Deck */}
            <div className="bg-[#161b22] border border-[#30363d] focus-within:border-[#58a6ff]/70 shadow-sm rounded-md p-2 transition-all">

              {/* Toolbar */}
              <div className="flex items-center justify-between border-b border-[#30363d] pb-2 mb-2 px-1">
                <div className="flex items-center gap-1.5 relative">
                  <button
                    onClick={() => setShowModelDropdown(!showModelDropdown)}
                    className="flex items-center gap-1 text-[10px] bg-[#21262d] hover:bg-[#30363d] text-[#c9d1d9] font-mono px-2 py-0.8 rounded border border-[#30363d] transition-colors cursor-pointer"
                  >
                    <Cpu className="w-3 h-3 text-[#58a6ff]" />
                    <span>{selectedModel === "gemini-3.6-flash" ? "gemini-3.6-flash" : selectedModel === "gemini-1.5-pro" ? "gemini-1.5-pro" : "gemini-2.0-flash"}</span>
                    <ChevronDown className="w-2.5 h-2.5 text-[#8b949e]" />
                  </button>

                  {showModelDropdown && (
                    <div className="absolute top-7 left-0 bg-[#161b22] border border-[#30363d] rounded shadow-2xl p-1.5 w-60 z-30 space-y-1">
                      {models.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => {
                            setSelectedModel(m.id);
                            setShowModelDropdown(false);
                          }}
                          className={`w-full text-left p-2 rounded text-[10px] font-mono transition-colors hover:bg-[#21262d] cursor-pointer ${
                            selectedModel === m.id ? "bg-[#21262d] text-[#58a6ff] border-l-2 border-[#1f6feb]" : "text-[#8b949e]"
                          }`}
                        >
                          <div className="font-bold text-[#f0f6fc]">{m.name}</div>
                          <div className="text-[8px] text-[#8b949e] mt-0.5 leading-tight">{m.desc}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Grounding Status Switches */}
                <div className="flex items-center gap-1.5 font-mono">
                  <button
                    onClick={() => setSearchGrounding(!searchGrounding)}
                    className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.8 rounded border transition-colors ${
                      searchGrounding ? "bg-[#1f6feb]/15 border-[#1f6feb]/35 text-[#58a6ff]" : "bg-transparent border-[#30363d] text-[#8b949e]"
                    }`}
                  >
                    <Globe className="w-3 h-3" />
                    <span>Google-Suche</span>
                  </button>

                  <button
                    onClick={() => setBigqueryMode(!bigqueryMode)}
                    className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.8 rounded border transition-colors ${
                      bigqueryMode ? "bg-[#1f6feb]/15 border-[#1f6feb]/35 text-[#58a6ff]" : "bg-transparent border-[#30363d] text-[#8b949e]"
                    }`}
                  >
                    <Database className="w-3 h-3" />
                    <span>BigQuery-Daten</span>
                  </button>
                </div>
              </div>

              {/* Text Input Area */}
              <div className="relative flex items-end">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 text-[#8b949e] hover:text-[#58a6ff] transition-colors cursor-pointer"
                  title="Dokumente anhängen"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Frage den Immoconsul Copilot..."
                  className="w-full bg-transparent border-none focus:ring-0 text-xs py-2 px-1 resize-none h-[40px] text-[#c9d1d9] placeholder:text-[#8b949e] focus:outline-none"
                  rows={1}
                />

                <div className="p-1">
                  <button
                    onClick={onSendMessage}
                    disabled={isLoading || !inputValue.trim()}
                    className="w-8 h-8 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] rounded flex items-center justify-center text-[#c9d1d9] hover:text-[#f0f6fc] disabled:opacity-30 transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>

            {/* Prompt Footer branding info */}
            <div className="text-center text-[9px] text-[#8b949e] font-mono mt-2 tracking-tight">
              immoconsul-enterprise-copilot • Gesichert mit GCP Identity-Aware Proxy (IAP)
            </div>

          </div>
        </div>
      </div>
  );
}
