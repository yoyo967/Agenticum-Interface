import React from "react";
import { 
  FolderOpen, 
  Map, 
  Database, 
  ChevronLeft, 
  ChevronRight, 
  MessageSquare, 
  Plus, 
  Building2,
  GitBranch,
  Terminal,
  FileCode,
  Shield,
  CircleDot,
  Briefcase,
  Settings
} from "lucide-react";

interface NavigationSidebarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  activeProject: string;
  setActiveProject: (proj: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  onNewChat: () => void;
}

export default function NavigationSidebar({
  currentView,
  setCurrentView,
  activeProject,
  setActiveProject,
  isOpen,
  setIsOpen,
  onNewChat
}: NavigationSidebarProps) {
  
  const repos = [
    { id: "proj-berlin", name: "immoconsul/berlin-portfolio", count: 12 },
    { id: "proj-dahlem", name: "immoconsul/grunewald-villas", count: 4 },
    { id: "proj-mitte", name: "immoconsul/mitte-apartments", count: 8 }
  ];

  const recentIssues = [
    { id: "issue-1", name: "#12 Kiez-Wertanalyse Kudamm", status: "open" },
    { id: "issue-2", name: "#09 Teilungserklärung Charlottenburg", status: "closed" }
  ];

  const modules = [
    { id: "chat", name: "Copilot-Chatbereich", icon: <MessageSquare className="w-4 h-4" /> },
    { id: "maps", name: "GIS Geodaten-Layer", icon: <Map className="w-4 h-4 text-[#58a6ff]" />, badge: "Karten" },
    { id: "leads", name: "BigQuery Datenbank-Hub", icon: <Database className="w-4 h-4 text-[#58a6ff]" />, badge: "BigQuery" },
    { id: "documents", name: "Workspace-Dokumente", icon: <FileCode className="w-4 h-4 text-[#58a6ff]" />, badge: "VS Code" },
    { id: "crm", name: "CRM-Pipeline (HubSpot)", icon: <Briefcase className="w-4 h-4 text-[#58a6ff]" />, badge: "HubSpot" },
    { id: "settings", name: "API-Konfiguration", icon: <Settings className="w-4 h-4 text-[#58a6ff]" />, badge: "APIs" }
  ];

  return (
    <div 
      className={`h-full bg-[#0d1117] border-r border-[#30363d] flex flex-col transition-all duration-300 relative select-none shrink-0 ${
        isOpen ? "w-64" : "w-16"
      }`}
    >
      {/* Top Brand Logo Panel - styled like GitHub Enterprise Header */}
      <div className="h-16 border-b border-[#30363d] px-4 flex items-center justify-between overflow-hidden bg-[#161b22]">
        {isOpen ? (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-[#21262d] border border-[#30363d] rounded-lg flex items-center justify-center font-bold text-[#f0f6fc] text-xs shadow-sm">
              <Building2 className="w-4 h-4 text-[#58a6ff]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-[#f0f6fc] tracking-tight">AGENTICUM</span>
                <span className="text-[9px] bg-[#1f6feb]/15 border border-[#1f6feb]/35 text-[#58a6ff] px-1 py-0.2 rounded font-mono font-medium">
                  Enterprise
                </span>
              </div>
              <span className="text-[10px] text-[#8b949e] font-mono tracking-tight block">g5-leadmachines</span>
            </div>
          </div>
        ) : (
          <div className="w-7 h-7 bg-[#21262d] border border-[#30363d] rounded-lg flex items-center justify-center text-[#58a6ff] mx-auto shadow-sm" title="Agenticum Enterprise">
            <Building2 className="w-4 h-4" />
          </div>
        )}

        {/* Toggle Collapse Button */}
        {isOpen && (
          <button 
            onClick={() => setIsOpen(false)}
            className="p-1 hover:bg-[#21262d] border border-transparent hover:border-[#30363d] rounded-md text-[#8b949e] hover:text-[#f0f6fc] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* If closed, show a tiny expand handle on hover */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="absolute top-5 -right-3 w-6 h-6 bg-[#21262d] hover:bg-[#30363d] text-[#c9d1d9] border border-[#30363d] rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105 z-50 cursor-pointer"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Navigation Content List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-5 scrollbar-thin">
        
        {/* Quick New Conversation button styled like classic GitHub New Repo green button */}
        {isOpen ? (
          <button 
            onClick={onNewChat}
            className="w-full bg-[#238636] hover:bg-[#2ea44f] text-white border border-[#238636]/80 py-1.5 px-3 rounded-md text-xs font-semibold transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Neuer Workspace-Chat
          </button>
        ) : (
          <button 
            onClick={onNewChat}
            className="w-10 h-10 bg-[#238636] hover:bg-[#2ea44f] text-white border border-[#238636]/80 rounded-md flex items-center justify-center mx-auto transition-all cursor-pointer shadow-sm"
            title="Neuer Workspace-Chat"
          >
            <Plus className="w-4 h-4" />
          </button>
        )}

        {/* 1. SEKTION: SYSTEM MODULES */}
        <div className="space-y-0.5">
          {isOpen && (
            <span className="text-[10px] font-bold text-[#8b949e] uppercase tracking-wider px-2 block mb-1.5 font-mono">
              System-Module
            </span>
          )}
          {modules.map((m) => {
            const isSelected = currentView === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setCurrentView(m.id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs transition-all duration-150 group cursor-pointer ${
                  isSelected 
                    ? "bg-[#21262d] text-[#f0f6fc] font-semibold border-l-2 border-[#1f6feb]" 
                    : "text-[#8b949e] hover:bg-[#21262d]/50 hover:text-[#c9d1d9] border-l-2 border-transparent"
                }`}
                title={m.name}
              >
                <div className={`${isSelected ? "text-[#58a6ff]" : "text-[#8b949e] group-hover:text-[#c9d1d9]"}`}>
                  {m.icon}
                </div>
                {isOpen && (
                  <div className="flex-1 flex items-center justify-between text-left truncate">
                    <span className="truncate">{m.name}</span>
                    {m.badge && (
                      <span className="text-[9px] bg-[#30363d] border border-[#30363d] text-[#8b949e] px-1.5 py-0.2 rounded font-mono">
                        {m.badge}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* 2. SEKTION: REPOSITORIES */}
        <div className="space-y-0.5">
          {isOpen && (
            <span className="text-[10px] font-bold text-[#8b949e] uppercase tracking-wider px-2 block mb-1.5 font-mono">
              Datenräume & Bestände
            </span>
          )}
          {repos.map((r) => {
            const isSelected = activeProject === r.id;
            return (
              <button
                key={r.id}
                onClick={() => {
                  setActiveProject(r.id);
                  setCurrentView("chat");
                }}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs transition-all duration-150 group cursor-pointer ${
                  isSelected && currentView === "chat"
                    ? "bg-[#21262d] text-[#f0f6fc] font-semibold border-l-2 border-[#1f6feb]" 
                    : "text-[#8b949e] hover:bg-[#21262d]/50 hover:text-[#c9d1d9] border-l-2 border-transparent"
                }`}
                title={r.name}
              >
                <FileCode className={`w-4 h-4 ${isSelected && currentView === "chat" ? "text-[#58a6ff]" : "text-[#8b949e] group-hover:text-[#c9d1d9]"}`} />
                {isOpen && (
                  <div className="flex-1 flex items-center justify-between text-left truncate">
                    <span className="truncate font-mono text-[11px]">{r.name}</span>
                    <span className="text-[9px] bg-[#21262d] text-[#8b949e] border border-[#30363d] px-1 py-0.2 rounded font-mono">
                      {r.count}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* 3. SEKTION: ACTIVE ISSUE FLOWS */}
        {isOpen && (
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-[#8b949e] uppercase tracking-wider px-2 block mb-1.5 font-mono">
              Workspace-Tickets
            </span>
            {recentIssues.map((issue) => (
              <button
                key={issue.id}
                onClick={() => {
                  setCurrentView("chat");
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left text-[#8b949e] hover:bg-[#21262d]/40 hover:text-[#c9d1d9] transition-all truncate text-[11px] cursor-pointer"
              >
                <CircleDot className={`w-3.5 h-3.5 shrink-0 ${issue.status === "open" ? "text-[#3fb950]" : "text-[#a371f7]"}`} />
                <div className="flex-1 truncate">
                  <p className="truncate font-mono">{issue.name}</p>
                </div>
              </button>
            ))}
          </div>
        )}

      </div>

      {/* User Info / Brand Footer - GitHub Styled */}
      <div className="p-3 border-t border-[#30363d] bg-[#161b22] shrink-0">
        {isOpen ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-1">
              <div className="w-6 h-6 rounded-full bg-[#30363d] border border-[#8b949e]/20 flex items-center justify-center text-[10px] font-mono font-bold text-white">
                IM
              </div>
              <div className="truncate">
                <p className="text-[11px] font-bold text-[#f0f6fc] truncate">immoconsul-admin</p>
                <p className="text-[9px] text-[#8b949e] truncate font-mono">G5-Enterprise-Knoten</p>
              </div>
            </div>
            <div className="text-[8px] text-[#8b949e] font-semibold tracking-wider font-mono uppercase bg-[#21262d] py-1 rounded text-center border border-[#30363d] flex items-center justify-center gap-1">
              <Shield className="w-2.5 h-2.5 text-[#3fb950]" /> Cloud Ingress OK
            </div>
          </div>
        ) : (
          <div className="w-6 h-6 rounded-full bg-[#30363d] border border-[#8b949e]/20 flex items-center justify-center text-[10px] font-mono font-bold text-white mx-auto" title="immoconsul-admin">
            IM
          </div>
        )}
      </div>
    </div>
  );
}
