import React from "react";
import Markdown from "react-markdown";
import { Terminal, FileCode, FileText, Check, RefreshCw, Printer, Download, Code, Sparkles } from "lucide-react";
import { useModules } from "./ModuleContext";

export default function DocumentsModule() {
  const {
    currentView,
    workspaceDocsList, selectedDocId, setSelectedDocId,
    setSyncStatus, setSyncLogs, activeDoc,
    viewMode, setViewMode, syncToWorkspace, syncStatus,
    onDownloadPDF, syncLogs, setInputValue, onSendMessage,
  } = useModules();

  return (
        <div className={`${currentView === "documents" ? "flex w-full lg:w-[var(--agmw)] lg:min-w-0" : "hidden lg:flex lg:w-[var(--agmw)] lg:min-w-0"} border-r border-[#30363d] flex-col bg-[#0d1117] h-full overflow-hidden`}>
          {/* GCP Multi-Tenant Header */}
          <div className="p-3 bg-[#161b22] border-b border-[#30363d] space-y-1.5 font-mono text-[10px]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3fb950] inline-block animate-pulse"></span>
                <span className="text-[#f0f6fc] font-bold">Workspace-DMS:</span>
              </div>
              <span className="text-[10px] text-[#8b949e] font-mono">
                Storage: <strong className="text-[#58a6ff]">gcp-bucket-documents</strong>
              </span>
            </div>
            <div className="flex items-center justify-between text-[#8b949e]">
              <span>Active Workspace: <strong className="text-[#58a6ff]">immoconsul-documents-01</strong></span>
              <span>Sync Mode: <strong className="text-[#3fb950]">Workspace/Drive</strong></span>
            </div>
          </div>

          <div className="flex flex-1 h-full overflow-hidden">
            {/* VS CODE STYLE SIDEBAR: File Explorer (left 35% of this view) */}
            <div className="w-[35%] border-r border-[#30363d] bg-[#161b22]/40 flex flex-col h-full overflow-hidden">
              <div className="p-3 border-b border-[#30363d] flex items-center justify-between bg-[#161b22]/80">
                <span className="text-[10px] font-bold uppercase font-mono tracking-wider text-[#8b949e] flex items-center gap-1">
                  <Terminal className="w-3.5 h-3.5 text-[#58a6ff]" /> DATEI-EXPLORER
                </span>
                <span className="text-[9px] bg-[#30363d] text-[#8b949e] px-1 rounded font-mono font-bold">
                  {workspaceDocsList.length}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin">
                {/* Folder Group 1 */}
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1 text-[9px] font-bold text-[#8b949e] uppercase font-mono px-1 py-1">
                    <span>📁 research_&_briefs</span>
                  </div>
                  {workspaceDocsList.filter((d: any) => d.name.includes("briefing") || d.name.includes("mietspiegel")).map((doc: any) => (
                    <button
                      key={doc.id}
                      onClick={() => {
                        setSelectedDocId(doc.id);
                        setSyncStatus("idle");
                        setSyncLogs([]);
                      }}
                      className={`w-full flex items-center gap-1.5 px-2 py-1.5 rounded text-[11px] font-mono text-left transition-colors cursor-pointer ${
                        selectedDocId === doc.id
                          ? "bg-[#21262d] text-[#58a6ff] border-l-2 border-[#1f6feb]"
                          : "text-[#c9d1d9] hover:bg-[#21262d]/50 hover:text-white"
                      }`}
                    >
                      <FileCode className="w-3.5 h-3.5 shrink-0 text-[#8b949e]" />
                      <span className="truncate">{doc.name}</span>
                    </button>
                  ))}
                </div>

                {/* Folder Group 2 */}
                <div className="space-y-0.5 pt-3">
                  <div className="flex items-center gap-1 text-[9px] font-bold text-[#8b949e] uppercase font-mono px-1 py-1">
                    <span>📁 exposé_&_marketing</span>
                  </div>
                  {workspaceDocsList.filter((d: any) => d.name.includes("teaser") || d.name.includes("calc") || d.name.includes("projektreferenz")).map((doc: any) => (
                    <button
                      key={doc.id}
                      onClick={() => {
                        setSelectedDocId(doc.id);
                        setSyncStatus("idle");
                        setSyncLogs([]);
                      }}
                      className={`w-full flex items-center gap-1.5 px-2 py-1.5 rounded text-[11px] font-mono text-left transition-colors cursor-pointer ${
                        selectedDocId === doc.id
                          ? "bg-[#21262d] text-[#58a6ff] border-l-2 border-[#1f6feb]"
                          : "text-[#c9d1d9] hover:bg-[#21262d]/50 hover:text-white"
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5 shrink-0 text-[#8b949e]" />
                      <span className="truncate">{doc.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* VS CODE STYLE VIEWPORTS / TABS & VIEWER (right 65% of this view) */}
            <div className="flex-1 bg-[#0d1117] flex flex-col h-full overflow-hidden">
              {/* VS Code styled top Tab list */}
              <div className="h-9 bg-[#161b22] border-b border-[#30363d] flex items-center px-1 overflow-x-auto shrink-0 scrollbar-none">
                <div className="bg-[#0d1117] border-t-2 border-[#1f6feb] border-r border-[#30363d] px-3 h-full flex items-center gap-2 text-[11px] font-mono text-[#f0f6fc]">
                  <FileCode className="w-3.5 h-3.5 text-[#58a6ff]" />
                  <span>{activeDoc.name}</span>
                </div>
              </div>

              {/* Document Toolbar Controls */}
              <div className="p-3 bg-[#161b22]/50 border-b border-[#30363d] flex flex-wrap items-center justify-between gap-2 shrink-0">
                {/* View Switchers */}
                <div className="flex items-center bg-[#0d1117] border border-[#30363d] rounded p-0.5 font-mono text-[10px]">
                  <button
                    onClick={() => setViewMode("rendered")}
                    className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                      viewMode === "rendered" ? "bg-[#21262d] text-[#58a6ff] font-bold" : "text-[#8b949e] hover:text-[#c9d1d9]"
                    }`}
                  >
                    Vorschau
                  </button>
                  <button
                    onClick={() => setViewMode("raw")}
                    className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                      viewMode === "raw" ? "bg-[#21262d] text-[#58a6ff] font-bold" : "text-[#8b949e] hover:text-[#c9d1d9]"
                    }`}
                  >
                    Quellcode
                  </button>
                  <button
                    onClick={() => setViewMode("pdf")}
                    className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                      viewMode === "pdf" ? "bg-[#21262d] text-[#58a6ff] font-bold" : "text-[#8b949e] hover:text-[#c9d1d9]"
                    }`}
                  >
                    Druckansicht (PDF)
                  </button>
                </div>

                {/* DMS Operations buttons */}
                <div className="flex items-center gap-1.5 font-mono text-[10px]">
                  {/* Google Workspace Drive Sync Button */}
                  <button
                    onClick={syncToWorkspace}
                    disabled={syncStatus === "syncing"}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded border transition-colors cursor-pointer font-semibold ${
                      syncStatus === "synced"
                        ? "bg-[#238636]/15 border-[#238636]/35 text-[#3fb950]"
                        : syncStatus === "syncing"
                        ? "bg-[#21262d] border-[#30363d] text-[#8b949e] animate-pulse"
                        : "bg-[#21262d] border-[#30363d] text-[#c9d1d9] hover:bg-[#30363d]"
                    }`}
                  >
                    {syncStatus === "synced" ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>In G-Drive (OK)</span>
                      </>
                    ) : syncStatus === "syncing" ? (
                      <>
                        <RefreshCw className="w-3 h-3 animate-spin text-[#58a6ff]" />
                        <span>Übertrage...</span>
                      </>
                    ) : (
                      <>
                        <Printer className="w-3 h-3 text-[#58a6ff]" />
                        <span>In G-Drive ablegen</span>
                      </>
                    )}
                  </button>

                  {/* Print/Download Button */}
                  <button
                    onClick={() => onDownloadPDF(activeDoc.title, activeDoc.content)}
                    className="flex items-center gap-1 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-[#c9d1d9] px-2.5 py-1 rounded cursor-pointer font-semibold"
                  >
                    <Download className="w-3 h-3 text-[#58a6ff]" />
                    <span>Herunterladen</span>
                  </button>
                </div>
              </div>

              {/* Syncing Console logs on click */}
              {syncLogs.length > 0 && (
                <div className="p-2 bg-[#0d1117] border-b border-[#30363d] font-mono text-[9px] text-[#3fb950] space-y-0.5">
                  {syncLogs.map((log: string, idx: number) => (
                    <div key={idx} className="truncate">{log}</div>
                  ))}
                </div>
              )}

              {/* Active Document Viewer Content Panel */}
              <div className="flex-1 overflow-y-auto p-5 scrollbar-thin">
                {viewMode === "raw" ? (
                  <pre className="bg-[#161b22]/50 border border-[#30363d] rounded p-4 text-[11px] font-mono text-[#c9d1d9] leading-relaxed overflow-x-auto whitespace-pre-wrap select-text">
                    {activeDoc.content}
                  </pre>
                ) : viewMode === "pdf" ? (
                  /* Printable PDF Styled A4 Layout */
                  <div className="bg-white text-slate-800 px-12 py-10 shadow-2xl rounded-sm border border-slate-300 max-w-[210mm] mx-auto min-h-[297mm] select-text">
                    {/* Briefkopf / Letterhead */}
                    <div className="pb-4 mb-8 border-b-2 border-[#0369a1] flex justify-between items-end">
                      <div>
                        <div className="text-[22px] font-bold tracking-tight text-slate-900 leading-none">
                          AGENT<span className="text-[#0369a1]">ICUM</span>
                        </div>
                        <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-500 mt-1">
                          Enterprise Dossier · G5 Leadmachines
                        </div>
                      </div>
                      <div className="text-right text-[10px] font-mono text-slate-500 leading-relaxed">
                        <div><span className="inline-block px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-600 font-semibold tracking-wider">VERTRAULICH</span></div>
                        <div className="mt-1">Workspace: immoconsul.de</div>
                        <div>Datum: 2026-07-21 · {activeDoc.size}</div>
                      </div>
                    </div>

                    {/* Dokument-Inhalt */}
                    {activeDoc.type === "html" ? (
                      <div className="ag-paper" dangerouslySetInnerHTML={{ __html: activeDoc.content }} />
                    ) : (
                      <div className="ag-paper">
                        <Markdown>{activeDoc.content}</Markdown>
                      </div>
                    )}

                    {/* Fusszeile / Footer */}
                    <div className="mt-10 pt-4 border-t border-slate-200 flex justify-between text-[9px] font-mono text-slate-400">
                      <span>AGENTICUM Real Estate Intelligence</span>
                      <span>{activeDoc.name}</span>
                    </div>
                  </div>
                ) : (
                  /* Rendered Mode */
                  <div className="bg-[#161b22]/30 border border-[#30363d]/50 rounded p-5 select-text">
                    {activeDoc.type === "html" ? (
                      <div className="font-mono text-xs text-[#c9d1d9] p-4 bg-[#161b22] rounded border border-[#30363d]" dangerouslySetInnerHTML={{ __html: activeDoc.content }} />
                    ) : (
                      <div className="markdown-body text-xs leading-relaxed space-y-3 text-[#c9d1d9]">
                        <Markdown>{activeDoc.content}</Markdown>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Interoperability / Agentic Prompt Integration Footer */}
              <div className="p-3.5 bg-[#161b22] border-t border-[#30363d] flex items-center justify-between shrink-0">
                <span className="text-[10px] font-mono text-[#8b949e]">
                  Zielpfad: <strong className="text-[#c9d1d9]">{activeDoc.path}</strong>
                </span>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setInputValue(`Ich habe das Dokument **${activeDoc.name}** geladen. Bitte nimm folgende Änderungen oder Erweiterungen vor:\n- `);
                    }}
                    className="px-2.5 py-1 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-[#c9d1d9] rounded text-[10px] font-mono font-semibold transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Code className="w-3 h-3 text-[#58a6ff]" /> In Chat übernehmen
                  </button>

                  <button
                    onClick={() => {
                      setInputValue(`Analysiere das Dokument **${activeDoc.name}** auf immobilienwirtschaftliche Risiken, Plausibilität und nenne die 3 wichtigsten Handlungsempfehlungen für Immoconsul.`);
                      onSendMessage();
                    }}
                    className="px-2.5 py-1 bg-[#1f6feb] hover:bg-[#388bfd] text-white rounded text-[10px] font-mono font-semibold transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" /> KI-Audit starten
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
  );
}
