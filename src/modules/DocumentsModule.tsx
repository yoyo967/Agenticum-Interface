import React from "react";
import Markdown from "react-markdown";
import { renderToStaticMarkup } from "react-dom/server";
import { Terminal, FileCode, FileText, Check, RefreshCw, Printer, Download, Code, Sparkles, FileDown, AlertTriangle } from "lucide-react";
import { useModules } from "./ModuleContext";

// Kompakte, eigenständige Papier-Typografie für das Druckfenster
// (muss inline sein — das neue Fenster erbt die App-Styles nicht).
const AG_PAPER_PRINT_CSS = `
  @page { size: A4; margin: 18mm 16mm; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #fff; }
  .sheet { max-width: 190mm; margin: 0 auto; padding: 4mm; }
  .lh { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 3px solid #0369a1; padding-bottom: 10px; margin-bottom: 26px; }
  .lh .brand { font: 700 22px/1 "Segoe UI", system-ui, sans-serif; color: #0f172a; letter-spacing: -0.5px; }
  .lh .brand span { color: #0369a1; }
  .lh .sub { font: 600 10px/1.4 ui-monospace, monospace; text-transform: uppercase; letter-spacing: 2px; color: #64748b; margin-top: 4px; }
  .lh .meta { text-align: right; font: 400 10px/1.5 ui-monospace, monospace; color: #64748b; }
  .lh .badge { display: inline-block; padding: 2px 6px; border: 1px solid #cbd5e1; border-radius: 4px; background: #f1f5f9; color: #475569; font-weight: 700; letter-spacing: 1px; }
  .ft { margin-top: 34px; padding-top: 12px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; font: 400 9px ui-monospace, monospace; color: #94a3b8; }
  .ag-paper { color: #1f2937; font: 400 14px/1.7 "Segoe UI", -apple-system, Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; }
  .ag-paper > :first-child { margin-top: 0; }
  .ag-paper p { margin: 0.65em 0; }
  .ag-paper strong, .ag-paper b { color: #0f172a; font-weight: 700; }
  .ag-paper a { color: #0369a1; text-decoration: none; border-bottom: 1px solid rgba(3,105,161,.35); }
  .ag-paper h1,.ag-paper h2,.ag-paper h3,.ag-paper h4 { color: #0f172a; font-weight: 700; line-height: 1.25; letter-spacing: -0.01em; }
  .ag-paper h1 { font-size: 26px; margin: 0 0 .5em; padding-bottom: .35em; border-bottom: 3px solid #0369a1; }
  .ag-paper h2 { font-size: 19px; margin: 1.6em 0 .6em; padding-bottom: .3em; border-bottom: 1px solid #e2e8f0; break-after: avoid; }
  .ag-paper h3 { font-size: 16px; margin: 1.3em 0 .5em; break-after: avoid; }
  .ag-paper h4 { font-size: 12px; margin: 1.2em 0 .4em; text-transform: uppercase; letter-spacing: .06em; color: #475569; }
  .ag-paper ul,.ag-paper ol { margin: .6em 0; padding-left: 1.5em; }
  .ag-paper ul { list-style: disc; } .ag-paper ol { list-style: decimal; }
  .ag-paper li { margin: .3em 0; } .ag-paper li::marker { color: #0369a1; }
  .ag-paper blockquote { margin: .9em 0; padding: .5em 1em; border-left: 3px solid #0369a1; background: #f8fafc; color: #475569; border-radius: 0 4px 4px 0; }
  .ag-paper hr { border: 0; border-top: 1px solid #e2e8f0; margin: 1.6em 0; }
  .ag-paper code { font: .88em ui-monospace, Consolas, monospace; background: #f1f5f9; color: #0f172a; border: 1px solid #e2e8f0; border-radius: 4px; padding: .1em .36em; }
  .ag-paper pre { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: .9em 1em; overflow-x: auto; break-inside: avoid; }
  .ag-paper pre code { background: none; border: 0; padding: 0; }
  .ag-paper table { width: 100%; border-collapse: collapse; margin: 1em 0; font-size: 13px; break-inside: avoid; }
  .ag-paper th,.ag-paper td { border: 1px solid #e2e8f0; padding: .55em .75em; text-align: left; vertical-align: top; }
  .ag-paper th { background: #f1f5f9; color: #0f172a; font-weight: 700; }
  .ag-paper tr:nth-child(even) td { background: #f8fafc; }
`;

export default function DocumentsModule() {
  const {
    currentView,
    workspaceDocsList, selectedDocId, setSelectedDocId,
    setSyncStatus, setSyncLogs, activeDoc,
    viewMode, setViewMode, syncToWorkspace, syncStatus,
    onDownloadPDF, syncLogs, setInputValue, onSendMessage, revealChat,
  } = useModules();

  // Echter PDF-Export via natives Druckfenster ("Als PDF speichern").
  // Rendert den Doc-Inhalt in exakt der .ag-paper-Typografie.
  const exportPdf = () => {
    const bodyHtml =
      activeDoc.type === "html"
        ? activeDoc.content
        : renderToStaticMarkup(<Markdown>{activeDoc.content}</Markdown>);

    const doc = `<!doctype html><html lang="de"><head><meta charset="utf-8">
<title>${activeDoc.name}</title><style>${AG_PAPER_PRINT_CSS}</style></head>
<body><div class="sheet">
  <div class="lh">
    <div>
      <div class="brand">AGENT<span>ICUM</span></div>
      <div class="sub">Enterprise Dossier · G5 Leadmachines</div>
    </div>
    <div class="meta">
      <div><span class="badge">VERTRAULICH</span></div>
      <div style="margin-top:4px">Workspace: immoconsul.de</div>
      <div>Datum: ${new Date().toLocaleDateString("de-DE")} · ${activeDoc.size}</div>
    </div>
  </div>
  <div class="ag-paper">${bodyHtml}</div>
  <div class="ft"><span>AGENTICUM Real Estate Intelligence</span><span>Synthetische Demo-Daten — keine echten Personen/Verhältnisse</span><span>${activeDoc.name}</span></div>
</div>
<script>window.onload=function(){window.focus();setTimeout(function(){window.print();},120);};</script>
</body></html>`;

    const win = window.open("", "_blank", "width=900,height=1100");
    if (!win) {
      alert("Bitte Popup-Blocker für diese Seite deaktivieren, um den PDF-Export zu öffnen.");
      return;
    }
    win.document.open();
    win.document.write(doc);
    win.document.close();
  };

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
                {/* Folder Group 0: KI-generierte Berichte (Agenten-Output) */}
                {workspaceDocsList.some((d: any) => d.id.startsWith("doc-agent-")) && (
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1 text-[9px] font-bold text-[#3fb950] uppercase font-mono px-1 py-1">
                      <span>🤖 ki-generierte_berichte</span>
                    </div>
                    {workspaceDocsList.filter((d: any) => d.id.startsWith("doc-agent-")).map((doc: any) => (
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
                        <FileCode className="w-3.5 h-3.5 shrink-0 text-[#3fb950]" />
                        <span className="truncate">{doc.name}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Folder Group 1 */}
                <div className="space-y-0.5 pt-3">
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
                {/* Ehrlichkeits-Hinweis: alle mitgelieferten Dokumente sind synthetisch */}
                <span
                  className="ml-auto mr-2 shrink-0 flex items-center gap-1 text-[9px] font-mono font-bold uppercase tracking-wider text-[#d29922] bg-[#d29922]/10 border border-[#d29922]/35 px-2 py-0.5 rounded"
                  title="Diese Inhalte sind erfundene Demo-/Mock-Daten und keine echten Personen, Firmen oder Eigentumsverhältnisse."
                >
                  <AlertTriangle className="w-3 h-3" /> Demo-Daten
                </span>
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

                  {/* Echter PDF-Export (natives Druckfenster) */}
                  <button
                    onClick={exportPdf}
                    className="flex items-center gap-1 bg-[#1f6feb] hover:bg-[#388bfd] border border-[#1f6feb] text-white px-2.5 py-1 rounded cursor-pointer font-semibold"
                    title="Als PDF exportieren (Druckdialog → Als PDF speichern)"
                  >
                    <FileDown className="w-3 h-3" />
                    <span>Als PDF</span>
                  </button>

                  {/* Rohdatei / HTML-Download */}
                  <button
                    onClick={() => onDownloadPDF(activeDoc.title, activeDoc.content)}
                    className="flex items-center gap-1 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-[#c9d1d9] px-2.5 py-1 rounded cursor-pointer font-semibold"
                    title="Druckoptimierte HTML-Datei herunterladen"
                  >
                    <Download className="w-3 h-3 text-[#58a6ff]" />
                    <span>HTML</span>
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
                      revealChat();
                    }}
                    className="px-2.5 py-1 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-[#c9d1d9] rounded text-[10px] font-mono font-semibold transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Code className="w-3 h-3 text-[#58a6ff]" /> In Chat übernehmen
                  </button>

                  <button
                    onClick={() => {
                      setInputValue(`Analysiere das Dokument **${activeDoc.name}** auf immobilienwirtschaftliche Risiken, Plausibilität und nenne die 3 wichtigsten Handlungsempfehlungen für Immoconsul.`);
                      revealChat();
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
