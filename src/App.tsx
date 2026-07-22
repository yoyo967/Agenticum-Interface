import React, { useState, useEffect } from "react";
import NavigationSidebar from "./components/NavigationSidebar";
import ChatPanel from "./components/ChatPanel";
import { WindowManagerProvider } from "./shell/WindowManager";
import { Message, RealEstateLead, UploadedFile, AgentStatus } from "./types";

export default function App() {
  const [selectedModel, setSelectedModel] = useState<string>("gemini-3.6-flash");
  const [searchGrounding, setSearchGrounding] = useState<boolean>(true);
  const [bigqueryMode, setBigqueryMode] = useState<boolean>(true);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [inputValue, setInputValue] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  
  // Navigation states
  const [currentView, setCurrentView] = useState<string>("chat"); // "chat" | "maps" | "leads"
  const [activeProject, setActiveProject] = useState<string>("proj-berlin");
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);

  const [leads, setLeads] = useState<RealEstateLead[]>([]);
  const [loadingLeads, setLoadingLeads] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([]);

  // Fetch GCP Environment Status and initial BigQuery Leads list on mount
  useEffect(() => {
    async function initGcpEnvironment() {
      try {
        const response = await fetch("/api/agent/status");
        if (response.ok) {
          const data: AgentStatus = await response.json();
          setHasApiKey(data.hasApiKey);
        }
      } catch (err) {
        console.error("Error fetching GCP agent status:", err);
      }
      refreshLeadsList();
    }
    
    initGcpEnvironment();

    // Set Welcome greet message focused on Berlin & Senior Broker expertise - Corporate/Enterprise style
    setMessages([
      {
        id: "greet-msg",
        role: "model",
        text: `### Copilot Enterprise Workspace-Initialisierung abgeschlossen

Willkommen im **Agenticum Enterprise Workspace**, der exklusiv für **immoconsul.de** bereitgestellt wurde. Dieser Copilot vereint tagesaktuelle Google Search Grounding-Pipelines mit fortschrittlicher Datenmodellierung für den Berliner Immobilienmarkt.

**Verbundene Datenquellen & Dienste:**
* **GCP BigQuery Sandbox:** Aktive Verbindung zu \`immoconsul.g5_leads_view\` (real-time synchronisierte Käufer- und Verkäuferdaten).
* **GIS Geodaten-Layer:** Direkte Indizierung für Berlins wichtigste Teilmärkte (Grunewald, Dahlem, Charlottenburg, Mitte, Prenzlauer Berg, Wannsee, Friedrichshain).
* **LLM-Engine:** Multi-Modell-Inferenz über Vertex AI (Standard: \`gemini-3.6-flash\`).

**Empfohlene Befehle & Workflows:**
* **Lead-Segmentierung:** *"Welche qualifizierten Käufer-Leads in BigQuery suchen Immobilien mit einem Budget über 1 Mio. EUR in Charlottenburg?"*
* **GIS-Marktbewertung:** *"Vergleiche die aktuelle Mietrendite und das Wertsteigerungspotenzial von Neubauwohnungen in Mitte im Vergleich zu klassischen Altbauten am Kurfürstendamm."*
* **Dokumentenprüfung:** Ziehen Sie Grundrisse oder Teilungserklärungen (*Teilungserklärungen*) direkt in dieses Panel, um automatisierte Risikoberichte und Zusammenfassungen zu erstellen.

Nutzen Sie das unten stehende, terminal-ähnliche Eingabefeld, um zu beginnen. Alle Antworten werden mit Ausführungsmetriken protokolliert und können als professionelle Berichte exportiert werden.`,
        timestamp: new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }),
        gcpLog: {
          billedTokens: 0,
          searchGroundingExecuted: false,
          bigQueryQueried: true
        }
      }
    ]);
  }, []);

  // Fetch / Query simulated BigQuery Leads
  const refreshLeadsList = async (filters: any = {}) => {
    setLoadingLeads(true);
    try {
      const params = new URLSearchParams();
      if (filters.query) params.append("query", filters.query);
      if (filters.propertyType) params.append("propertyType", filters.propertyType);
      if (filters.intent) params.append("intent", filters.intent);

      const res = await fetch(`/api/agent/leads?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setLeads(data.data);
      }
    } catch (err) {
      console.error("Error loading BigQuery leads:", err);
    } finally {
      setLoadingLeads(false);
    }
  };

  // Main sending messaging pipeline
  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userText = inputValue;
    setInputValue("");
    setIsLoading(true);

    const userMsg: Message = {
      id: `MSG-USER-${Date.now()}`,
      role: "user",
      text: userText,
      timestamp: new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })
    };

    setMessages((prev) => [...prev, userMsg]);

    // Construct conversation history for Gemini chat (exclude system/initial context to keep payload simple)
    const historyPayload = messages
      .filter((m) => m.id !== "greet-msg")
      .map((m) => ({
        role: m.role,
        text: m.text
      }));

    try {
      const northData = localStorage.getItem("agenticum_north_data_key") || "";
      const hunterIo = localStorage.getItem("agenticum_hunter_io_key") || "";
      const lusha = localStorage.getItem("agenticum_lusha_key") || "";
      const handelsregister = localStorage.getItem("agenticum_handelsregister_key") || "";

      const response = await fetch("/api/agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          history: historyPayload,
          model: selectedModel,
          searchGrounding,
          bigqueryMode,
          files: uploadedFiles,
          apiKeys: {
            northData,
            hunterIo,
            lusha,
            handelsregister
          }
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "GCP Server-Verbindungsfehler");
      }

      const data = await response.json();

      const modelMsg: Message = {
        id: `MSG-MODEL-${Date.now()}`,
        role: "model",
        text: data.response || "Entschuldigung, ich konnte keine Antwort generieren.",
        timestamp: new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }),
        groundingLinks: data.grounding?.chunks?.map((c: any) => ({
          title: c.web?.title || "Quelle",
          uri: c.web?.uri || "#"
        })) || [],
        searchQueries: data.grounding?.queries || [],
        gcpLog: data.gcpLog
      };

      setMessages((prev) => [...prev, modelMsg]);

      // If BigQuery was queried by the agent's logic, trigger a slight flash reload on our simulator side panel
      if (bigqueryMode) {
        // Berlin focus matching
        if (userText.toLowerCase().includes("charlottenburg") || userText.toLowerCase().includes("kudamm")) {
          refreshLeadsList({ query: "Charlottenburg" });
        } else if (userText.toLowerCase().includes("mitte") || userText.toLowerCase().includes("torstraße")) {
          refreshLeadsList({ query: "Mitte" });
        } else if (userText.toLowerCase().includes("dahlem") || userText.toLowerCase().includes("grunewald")) {
          refreshLeadsList({ query: "Dahlem" });
        } else if (userText.toLowerCase().includes("prenzlauer") || userText.toLowerCase().includes("kollwitzplatz")) {
          refreshLeadsList({ query: "Prenzlauer Berg" });
        } else if (userText.toLowerCase().includes("friedrichshain") || userText.toLowerCase().includes("boxhagener")) {
          refreshLeadsList({ query: "Friedrichshain" });
        } else {
          refreshLeadsList();
        }
      }
    } catch (err: any) {
      console.error("Chat API error:", err);
      const errorMsg: Message = {
        id: `MSG-ERR-${Date.now()}`,
        role: "model",
        text: `⚠️ **Verbindungsfehler zur Google Cloud Platform (GCP) Engine**\n\n${err.message || "Es konnte keine sichere Verbindung hergestellt werden."}\n\n*Bitte stelle sicher, dass ein gültiger Gemini API Key eingepflegt ist.*`,
        timestamp: new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Select Quick Macros commands from sidebar
  const handleMacroSelect = (macroPrompt: string) => {
    setInputValue(macroPrompt);
  };

  // Reset conversation for new chats
  const handleNewChat = () => {
    setMessages([
      {
        id: `WS-RESET-${Date.now()}`,
        role: "model",
        text: `Ein neuer Berliner Kiez-Kanal wurde geöffnet. Wie kann ich Sie heute in Grunewald, Mitte, Charlottenburg oder Dahlem unterstützen?`,
        timestamp: new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })
      }
    ]);
    setInputValue("");
    setUploadedFiles([]);
  };

  // Triggers CSV leads table export
  const handleDownloadCSV = async () => {
    try {
      const response = await fetch("/api/agent/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ docType: "csv", title: "gcp_bigquery_leads" })
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gcp_bigquery_leads_${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error exporting CSV:", err);
    }
  };

  // Triggers print-ready beautiful Report HTML/PDF export
  const handleDownloadReport = async (title: string, content: string) => {
    try {
      const response = await fetch("/api/agent/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          docType: "pdf", 
          title: title || "AGENTICUM Immobilien Analyse", 
          content: content 
        })
      });
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${title.toLowerCase().replace(/[^a-z0-9]/g, "_")}_druckansicht.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error downloading PDF report:", err);
    }
  };

  // Drag and Drop files pipeline
  const handleDropFiles = (files: FileList) => {
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const textContent = event.target?.result as string || "";
        const newFile: UploadedFile = {
          id: `FILE-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          name: file.name,
          type: file.type || "text/plain",
          size: file.size,
          content: textContent.substring(0, 50000)
        };
        setUploadedFiles((prev) => [...prev, newFile]);
      };
      reader.readAsText(file);
    });
  };

  return (
    <WindowManagerProvider>
    <div id="agenticum-root" className="w-full h-screen flex bg-[#0d1117] font-sans overflow-hidden select-none">
      {/* 1. Left Navigation Bar */}
      <NavigationSidebar
        currentView={currentView}
        setCurrentView={setCurrentView}
        activeProject={activeProject}
        setActiveProject={setActiveProject}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        onNewChat={handleNewChat}
      />

      {/* 2. Main Chat Conversation Area (Adapts based on currentView) */}
      <ChatPanel
        messages={messages}
        inputValue={inputValue}
        setInputValue={setInputValue}
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
        searchGrounding={searchGrounding}
        setSearchGrounding={setSearchGrounding}
        bigqueryMode={bigqueryMode}
        setBigqueryMode={setBigqueryMode}
        selectedModel={selectedModel}
        setSelectedModel={setSelectedModel}
        uploadedFiles={uploadedFiles}
        setUploadedFiles={setUploadedFiles}
        onDownloadPDF={handleDownloadReport}
        onDropFiles={handleDropFiles}
        onMacroSelect={handleMacroSelect}
        hasApiKey={hasApiKey}
        currentView={currentView}
        setCurrentView={setCurrentView}
        leads={leads}
        loadingLeads={loadingLeads}
        onRefreshLeads={refreshLeadsList}
        onDownloadCSV={handleDownloadCSV}
      />
    </div>
    </WindowManagerProvider>
  );
}
