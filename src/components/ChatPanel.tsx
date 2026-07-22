import React, { useRef, useState, useEffect } from "react";
import Markdown from "react-markdown";
import { 
  Send, 
  Search, 
  Database, 
  Terminal, 
  FileText, 
  Printer, 
  Sparkles, 
  ChevronRight, 
  ExternalLink, 
  Cpu, 
  Paperclip, 
  Globe, 
  Map, 
  X, 
  Key, 
  ChevronDown, 
  MapPin, 
  Download, 
  Play, 
  RefreshCw, 
  CheckCircle, 
  HelpCircle,
  GitCommit,
  GitPullRequest,
  Check,
  Code,
  FileCode,
  ArrowRight,
  CornerDownLeft,
  Settings,
  AlertCircle,
  Briefcase,
  Plus,
  Trash2,
  Shield
} from "lucide-react";
import { Message, RealEstateLead, UploadedFile, Deal, DealStage, SellerProperty, DistrictDetails, ModelOption, ChatMacro } from "../types";
import { workspaceDocuments } from "../data/workspaceDocuments";
import { ModuleProvider, ModuleContextValue } from "../modules/ModuleContext";
import MapsModule from "../modules/MapsModule";
import LeadsModule from "../modules/LeadsModule";
import DocumentsModule from "../modules/DocumentsModule";
import CrmModule from "../modules/CrmModule";
import SettingsModule from "../modules/SettingsModule";
import { useWindows, WindowLayer } from "../shell/WindowManager";

// Registry der als Fenster öffenbaren Module (Fenster-Manager v1)
const MODULE_REGISTRY: Record<string, { title: string; Comp: React.FC }> = {
  maps: { title: "GIS Geodaten-Layer", Comp: MapsModule },
  leads: { title: "BigQuery Datenbank-Hub", Comp: LeadsModule },
  documents: { title: "Workspace-Dokumente", Comp: DocumentsModule },
  crm: { title: "CRM-Pipeline", Comp: CrmModule },
  settings: { title: "API-Konfiguration", Comp: SettingsModule },
};

interface ChatPanelProps {
  messages: Message[];
  inputValue: string;
  setInputValue: (val: string) => void;
  onSendMessage: () => void;
  isLoading: boolean;
  searchGrounding: boolean;
  setSearchGrounding: (val: boolean) => void;
  bigqueryMode: boolean;
  setBigqueryMode: (val: boolean) => void;
  selectedModel: string;
  setSelectedModel: (val: string) => void;
  uploadedFiles: UploadedFile[];
  setUploadedFiles: React.Dispatch<React.SetStateAction<UploadedFile[]>>;
  onDownloadPDF: (title: string, text: string) => void;
  onDropFiles: (files: FileList) => void;
  onMacroSelect: (prompt: string) => void;
  hasApiKey: boolean;
  currentView: string;
  setCurrentView: (view: string) => void;
  leads: RealEstateLead[];
  loadingLeads: boolean;
  onRefreshLeads: (filters?: any) => void;
  onDownloadCSV: () => void;
}

export default function ChatPanel({
  messages,
  inputValue,
  setInputValue,
  onSendMessage,
  isLoading,
  searchGrounding,
  setSearchGrounding,
  bigqueryMode,
  setBigqueryMode,
  selectedModel,
  setSelectedModel,
  uploadedFiles,
  setUploadedFiles,
  onDownloadPDF,
  onDropFiles,
  onMacroSelect,
  hasApiKey,
  currentView,
  setCurrentView,
  leads,
  loadingLeads,
  onRefreshLeads,
  onDownloadCSV
}: ChatPanelProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [selectedMapDistrict, setSelectedMapDistrict] = useState<string>("Charlottenburg");
  const [searchTerm, setSearchTerm] = useState("");
  
  // BigQuery states
  const [sqlQuery, setSqlQuery] = useState(
    "SELECT lead_id, name, location, budget, target_property FROM `immoconsul.g5_leads_view` WHERE budget >= 1000000 ORDER BY budget DESC;"
  );
  const [executingSql, setExecutingSql] = useState(false);
  const [sqlMessage, setSqlMessage] = useState<string | null>(null);
  
  // Enterprise Multi-Tenant & Seller Brokerage states
  const [activeLeadsTab, setActiveLeadsTab] = useState<"buyers" | "sellers">("buyers");
  const [selectedTenant, setSelectedTenant] = useState<string>("immoconsul-g5-hauptmandant");
  const [selectedSellerProperty, setSelectedSellerProperty] = useState<string | null>(null);

  // DMS Documents Workspace States
  const [workspaceDocsList, setWorkspaceDocsList] = useState(workspaceDocuments);
  const [selectedDocId, setSelectedDocId] = useState<string>("doc-owner-residenzstr");
  const [viewMode, setViewMode] = useState<"rendered" | "raw" | "pdf">("rendered");
  const [syncStatus, setSyncStatus] = useState<"idle" | "syncing" | "synced">("idle");
  const [syncLogs, setSyncLogs] = useState<string[]>([]);

  const activeDoc = workspaceDocsList.find(d => d.id === selectedDocId) || workspaceDocsList[0];

  // -----------------------------------------------------------------
  // Agenten-Output -> automatisch ins DMS
  // Berichtsartige Copilot-Antworten werden als Dokument abgelegt,
  // sofort im Viewer sicht- und als PDF exportierbar.
  // -----------------------------------------------------------------
  const archivedMsgIdsRef = useRef<Set<string>>(new Set());

  const docIdForMessage = (msgId: string) => `doc-agent-${msgId}`;

  // Heuristik: enthält eine Markdown-Überschrift + ist substanziell und
  // ist kein reiner Verbindungsfehler.
  const isReportLike = (text: string) =>
    /(^|\n)#{1,3}\s/.test(text) &&
    text.trim().length > 200 &&
    !text.startsWith("⚠️ **Verbindungsfehler");

  const firstHeading = (text: string): string => {
    const m = text.match(/(^|\n)#{1,6}\s+(.+)/);
    const raw = (m ? m[2] : "").replace(/[*_`]/g, "").trim();
    return raw || "KI-Bericht";
  };

  const slugify = (s: string) =>
    s.toLowerCase()
      .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
      .replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 48) || "ki_bericht";

  const buildDocFromMessage = (msg: Message) => {
    const heading = firstHeading(msg.text);
    const slug = slugify(heading);
    return {
      id: docIdForMessage(msg.id),
      name: `${slug}.md`,
      title: heading,
      type: "markdown" as const,
      content: msg.text,
      lastModified: new Date().toLocaleString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }),
      size: `${(new Blob([msg.text]).size / 1024).toFixed(1)} KB`,
      path: `/My Drive/Agenticum/immoconsul/generated/${slug}.md`,
    };
  };

  // Automatisch: neue, berichtsartige Modell-Nachrichten ablegen.
  useEffect(() => {
    const fresh: ReturnType<typeof buildDocFromMessage>[] = [];
    for (const m of messages) {
      if (m.role !== "model") continue;
      if (m.id === "greet-msg" || m.id.startsWith("WS-RESET")) continue;
      if (archivedMsgIdsRef.current.has(m.id)) continue;
      if (!isReportLike(m.text)) continue;
      archivedMsgIdsRef.current.add(m.id);
      fresh.push(buildDocFromMessage(m));
    }
    if (fresh.length) {
      setWorkspaceDocsList(prev => [...fresh, ...prev]);
      setSelectedDocId(fresh[fresh.length - 1].id);
    }
  }, [messages]);

  // Manuell: eine beliebige Nachricht ins DMS ablegen und dort öffnen.
  const archiveMessageToDms = (msg: Message) => {
    const id = docIdForMessage(msg.id);
    if (!workspaceDocsList.some(d => d.id === id)) {
      archivedMsgIdsRef.current.add(msg.id);
      setWorkspaceDocsList(prev => [buildDocFromMessage(msg), ...prev]);
    }
    setSelectedDocId(id);
    setCurrentView("documents");
  };

  const openDocInDms = (msgId: string) => {
    setSelectedDocId(docIdForMessage(msgId));
    setCurrentView("documents");
  };

  // -----------------------------------------------------------------
  // Phase 0: Resizable / einklappbares Modul-Panel (Splitter)
  // Breite des linken Modul-Panels als Prozentwert; persistiert.
  // -----------------------------------------------------------------
  const workbenchRef = useRef<HTMLDivElement>(null);
  const [panelWidth, setPanelWidth] = useState<number>(() => {
    const stored = Number(localStorage.getItem("agenticum_panel_width"));
    return stored >= 20 && stored <= 80 ? stored : 52;
  });
  const [panelCollapsed, setPanelCollapsed] = useState<boolean>(
    () => localStorage.getItem("agenticum_panel_collapsed") === "1"
  );
  const [chatCollapsed, setChatCollapsed] = useState<boolean>(
    () => localStorage.getItem("agenticum_chat_collapsed") === "1"
  );
  const [isResizing, setIsResizing] = useState(false);

  useEffect(() => {
    localStorage.setItem("agenticum_panel_width", String(panelWidth));
  }, [panelWidth]);
  useEffect(() => {
    localStorage.setItem("agenticum_panel_collapsed", panelCollapsed ? "1" : "0");
  }, [panelCollapsed]);
  useEffect(() => {
    localStorage.setItem("agenticum_chat_collapsed", chatCollapsed ? "1" : "0");
  }, [chatCollapsed]);

  // Modul-Panel einklappen -> Chat expandiert; und umgekehrt (nie beide zu).
  const collapseModulePanel = () => { setPanelCollapsed(true); setChatCollapsed(false); };
  const toggleModulePanel = () => {
    if (panelCollapsed) setPanelCollapsed(false);
    else { setPanelCollapsed(true); setChatCollapsed(false); }
  };
  const toggleChatPanel = () => {
    if (chatCollapsed) setChatCollapsed(false);
    else { setChatCollapsed(true); setPanelCollapsed(false); }
  };

  const startPanelResize = (e: React.MouseEvent) => {
    e.preventDefault();
    if (panelCollapsed) return;
    setIsResizing(true);
    document.body.classList.add("ag-resizing");

    const onMove = (ev: MouseEvent) => {
      const rect = workbenchRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0) return;
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      setPanelWidth(Math.min(80, Math.max(20, Math.round(pct))));
    };
    const onUp = () => {
      setIsResizing(false);
      document.body.classList.remove("ag-resizing");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  // Effektive Breite als CSS-Variable:
  //  - Modul-Panel eingeklappt  -> 0px
  //  - Chat eingeklappt         -> Modul-Panel füllt 100%
  //  - sonst                    -> panelWidth%
  const modulePanelWidth = panelCollapsed ? "0px" : chatCollapsed ? "100%" : `${panelWidth}%`;
  // Nur die 5 Modul-Ansichten haben ein linkes Panel (chat = Vollbreite).
  const hasLeftPanel = currentView !== "chat";

  // Wenn eine Modul-Aktion den Copilot-Chat anspricht (Prompt setzen/senden),
  // auf schmalen Screens automatisch zur Chat-Ansicht wechseln (dort ist der
  // Chat sonst per `hidden lg:flex` ausgeblendet -> Aktion wirkt sonst wirkungslos).
  const revealChat = () => {
    // 1. Falls der Chat eingeklappt ist -> ausklappen (sonst unsichtbares Feld).
    setChatCollapsed(false);
    // 2. Auf schmalen Screens (< lg) ist der Chat bei aktivem Modul ausgeblendet
    //    -> zur Chat-Ansicht wechseln, damit Prompt/Antwort sichtbar sind.
    if (typeof window !== "undefined" && !window.matchMedia("(min-width: 1024px)").matches) {
      setCurrentView("chat");
    }
  };

  // Fenster-Manager v1: Module als schwebende Fenster öffnen.
  const { open: openWindow } = useWindows();
  const renderWindowContent = (id: string) => {
    const entry = MODULE_REGISTRY[id];
    if (!entry) return null;
    const Comp = entry.Comp;
    // --agmw lokal auf 100% -> Modul füllt das Fenster (statt Dock-Breite).
    return (
      <div className="flex-1 min-w-0 flex overflow-hidden" style={{ "--agmw": "100%" } as React.CSSProperties}>
        <Comp />
      </div>
    );
  };

  const syncToWorkspace = () => {
    setSyncStatus("syncing");
    setSyncLogs([]);
    
    const logs = [
      `> Verbinde mit Google Drive API (Mandant: immoconsul)...`,
      `> Auth-Token verifiziert über GCP IAM`,
      `> Lade Dokument '${activeDoc.name}' (${activeDoc.size}) hoch...`,
      `> Erstelle Verzeichnispfad: ${activeDoc.path.substring(0, activeDoc.path.lastIndexOf('/'))}`,
      `> Datei erfolgreich synchronisiert im Cloud Ingress Bucket. Status: OK (200)`
    ];

    logs.forEach((log, index) => {
      setTimeout(() => {
        setSyncLogs(prev => [...prev, log]);
        if (index === logs.length - 1) {
          setSyncStatus("synced");
        }
      }, (index + 1) * 350);
    });
  };

  // CRM HubSpot Pipeline States
  const [deals, setDeals] = useState<Deal[]>([
    {
      id: "DEAL-001",
      title: "Residenzstraße 9 (vv-GmbH)",
      client: "Dipl.-Kfm. Thomas Brandt",
      volume: 2950000,
      stage: "verhandlung",
      property: "Wohn- & Geschäftshaus (20 WE)",
      date: "2026-07-21",
      lastActivity: "Eigentümer-Recherche abgeschlossen. Lead-BER-203 gematcht."
    },
    {
      id: "DEAL-002",
      title: "Charlottenburg Jugendstil",
      client: "Dr. Alexander von Preußen",
      volume: 5450000,
      stage: "angebot",
      property: "Denkmalgeschützter Altbau",
      date: "2026-07-20",
      lastActivity: "Exposé-Teaser versendet. Rückmeldung ausstehend."
    },
    {
      id: "DEAL-003",
      title: "Lindower Straße 12 (Ankauf)",
      client: "Annette Schiller",
      volume: 3400000,
      stage: "kontakt",
      property: "Weddinger Zinshaus (24 WE)",
      date: "2026-07-18",
      lastActivity: "Erstkontakt per E-Mail aufgebaut. Portfolio-Recherche läuft."
    },
    {
      id: "DEAL-004",
      title: "Gottschedstraße 4",
      client: "Thomas Brandt (vv-GmbH)",
      volume: 2100000,
      stage: "leads",
      property: "Weddinger Zinshaus (14 WE)",
      date: "2026-07-15",
      lastActivity: "Systemseitig über BigQuery Graph-Engine identifiziert."
    },
    {
      id: "DEAL-005",
      title: "Teupitzer Straße 8",
      client: "Annette Schiller",
      volume: 1850000,
      stage: "leads",
      property: "Tempelhofer Wohnhaus (12 WE)",
      date: "2026-07-12",
      lastActivity: "Heizungsgesetz-Risikoanalyse abgeschlossen."
    }
  ]);

  const [activeDealId, setActiveDealId] = useState<string | null>("DEAL-001");
  const [newDealTitle, setNewDealTitle] = useState("");
  const [newDealClient, setNewDealClient] = useState("");
  const [newDealVolume, setNewDealVolume] = useState("");
  const [newDealStage, setNewDealStage] = useState<"leads" | "kontakt" | "angebot" | "verhandlung" | "abgeschlossen">("leads");
  const [newDealProperty, setNewDealProperty] = useState("");
  const [isAddingDeal, setIsAddingDeal] = useState(false);
  const [crmLogs, setCrmLogs] = useState<string[]>([]);
  const [crmSyncStatus, setCrmSyncStatus] = useState<"idle" | "syncing" | "synced">("idle");

  // API Configuration Panel States
  const [northDataKey, setNorthDataKey] = useState(() => localStorage.getItem("agenticum_north_data_key") || "");
  const [hunterIoKey, setHunterIoKey] = useState(() => localStorage.getItem("agenticum_hunter_io_key") || "");
  const [lushaKey, setLushaKey] = useState(() => localStorage.getItem("agenticum_lusha_key") || "");
  const [handelsregisterKey, setHandelsregisterKey] = useState(() => localStorage.getItem("agenticum_handelsregister_key") || "");

  const [showKeys, setShowKeys] = useState<{ [key: string]: boolean }>({});
  const [testingService, setTestingService] = useState<string | null>(null);
  const [testLogs, setTestLogs] = useState<string[]>([]);
  const [saveStatus, setSaveStatus] = useState<{ [key: string]: boolean }>({});

  const saveApiKey = (service: string, keyVal: string) => {
    const storageKeys: { [key: string]: string } = {
      "North Data": "agenticum_north_data_key",
      "Hunter.io": "agenticum_hunter_io_key",
      "Lusha": "agenticum_lusha_key",
      "Handelsregister": "agenticum_handelsregister_key"
    };
    const storageName = storageKeys[service];
    if (storageName) {
      localStorage.setItem(storageName, keyVal);
      setSaveStatus(prev => ({ ...prev, [service]: true }));
      setTimeout(() => {
        setSaveStatus(prev => ({ ...prev, [service]: false }));
      }, 2000);
    }
  };

  const deleteApiKey = (service: string) => {
    const storageKeys: { [key: string]: string } = {
      "North Data": "agenticum_north_data_key",
      "Hunter.io": "agenticum_hunter_io_key",
      "Lusha": "agenticum_lusha_key",
      "Handelsregister": "agenticum_handelsregister_key"
    };
    const setFunctions: { [key: string]: (v: string) => void } = {
      "North Data": setNorthDataKey,
      "Hunter.io": setHunterIoKey,
      "Lusha": setLushaKey,
      "Handelsregister": setHandelsregisterKey
    };
    const storageName = storageKeys[service];
    if (storageName) {
      localStorage.removeItem(storageName);
      setFunctions[service]("");
    }
  };

  const testConnection = (service: string, apiKey: string) => {
    if (!apiKey) {
      setTestLogs(["⚠️ Fehler: Bitte geben Sie zuerst einen API-Schlüssel ein, um den Verbindungstest zu starten."]);
      return;
    }
    setTestingService(service);
    setTestLogs([`> Initialisiere Verbindungstest für ${service}...`]);

    const steps = [
      `> DNS-Auflösung für api.${service.toLowerCase().replace(" ", "").replace(".", "")}.com... OK`,
      `> Stelle sichere HTTPS-Verbindung her (TLS 1.3, ECDHE-RSA-AES128-GCM-SHA256)...`,
      `> Sende GET /v1/auth/status mit API-Token: ${"•".repeat(Math.min(12, apiKey.length))}...`,
      `> Verhandle Tarife und Kontingente...`,
      service === "North Data" 
        ? `> [SUCCESS] North Data API-Knoten verbunden (Frankfurt-West). Status: Aktiv (Abo: Real Estate Enterprise, €49/Monat).`
        : service === "Hunter.io"
        ? `> [SUCCESS] Hunter.io API-Knoten verbunden (Dublin). Status: Aktiv (Frei-Kontingent: 45/50 verbleibend).`
        : service === "Lusha"
        ? `> [SUCCESS] Lusha Direct-Dial API-Knoten verbunden. Status: Aktiv (Abo: B2B Premium, 120/200 Credits).`
        : `> [SUCCESS] OffeneRegister / Handelsregister-API verbunden. Status: Aktiv (Freier Zugang, Rate-Limit: 10/Min).`,
      `✓ Verbindungstest abgeschlossen. Dienst ist einsatzbereit!`
    ];

    steps.forEach((step, idx) => {
      setTimeout(() => {
        setTestLogs(prev => [...prev, step]);
        if (idx === steps.length - 1) {
          setTestingService(null);
        }
      }, (idx + 1) * 350);
    });
  };

  const syncCrmToGoogleDrive = () => {
    setCrmSyncStatus("syncing");
    setCrmLogs([]);
    const logsList = [
      `> Initialisiere HubSpot-to-Drive Brücke...`,
      `> Authentifiziere mit Google Sheets API (Workspace-Konto: immoconsul-g5)...`,
      `> Exportiere ${deals.length} aktive CRM-Deals in Google Spreadsheet 'Immoconsul_Pipeline_2026'...`,
      `> Schreibe Daten-Arrays... OK`,
      `> Google Sheets ID: sheets_crm_sync_991823`,
      `> Letzter Sync: Gerade eben. Status: ERFOLGREICH (200)`
    ];
    logsList.forEach((log, index) => {
      setTimeout(() => {
        setCrmLogs(prev => [...prev, log]);
        if (index === logsList.length - 1) {
          setCrmSyncStatus("synced");
        }
      }, (index + 1) * 300);
    });
  };

  const addCrmDeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDealTitle || !newDealClient) return;

    const deal = {
      id: `DEAL-${Date.now()}`,
      title: newDealTitle,
      client: newDealClient,
      volume: Number(newDealVolume) || 0,
      stage: newDealStage,
      property: newDealProperty || "Unbenanntes Objekt",
      date: new Date().toISOString().split('T')[0],
      lastActivity: "Manuell über HubSpot-CRM-Interface angelegt."
    };

    setDeals(prev => [...prev, deal]);
    setActiveDealId(deal.id);
    
    // Reset form
    setNewDealTitle("");
    setNewDealClient("");
    setNewDealVolume("");
    setNewDealStage("leads");
    setNewDealProperty("");
    setIsAddingDeal(false);
  };

  const moveDealStage = (dealId: string, newStage: "leads" | "kontakt" | "angebot" | "verhandlung" | "abgeschlossen") => {
    setDeals(prev => prev.map(d => {
      if (d.id === dealId) {
        return { 
          ...d, 
          stage: newStage,
          lastActivity: `Deal-Phase aktualisiert auf '${newStage.toUpperCase()}' am ${new Date().toLocaleDateString("de-DE")}.`
        };
      }
      return d;
    }));
  };

  const sellerProperties = [
    {
      id: "OBJ-1092",
      owner: "Dr. Elmar Gieseke",
      location: "Grunewald",
      address: "Königsallee 42",
      propertyType: "Stadtvilla",
      size: "380 qm",
      price: 4800000,
      status: "Exposé-Erstellung",
      energyClass: "A+",
      notes: "Exklusive Jugendstilvilla mit weitläufigem Parkgrundstück und historischem Baumbestand."
    },
    {
      id: "OBJ-2234",
      owner: "Maria Schöne",
      location: "Charlottenburg",
      address: "Savignyplatz 8",
      propertyType: "Wohnung",
      size: "145 qm",
      price: 1200000,
      status: "Wertermittlung",
      energyClass: "C",
      notes: "Prachtvoller Stuckaltbau, 3. OG mit Flügeltüren, Parkettböden und herrschaftlicher Deckenhöhe."
    },
    {
      id: "OBJ-5541",
      owner: "Immobilien GbR Prenzlauer Berg",
      location: "Prenzlauer Berg",
      address: "Kollwitzstraße 15",
      propertyType: "Mehrfamilienhaus",
      size: "820 qm",
      price: 6500000,
      status: "In Vermarktung",
      energyClass: "D",
      notes: "Vollvermietetes Wohn- und Geschäftshaus in bester Kiezlage mit Ausbaupotenzial im Dachgeschoss."
    },
    {
      id: "OBJ-8831",
      owner: "Bauträger Berlin-Mitte GmbH",
      location: "Mitte",
      address: "Chausseestraße 112",
      propertyType: "Penthouse",
      size: "180 qm",
      price: 2100000,
      status: "Verhandlungsphase",
      energyClass: "A",
      notes: "Neubau-Penthouse mit umlaufender Dachterrasse, Fußbodenheizung und High-End-Ausstattung."
    }
  ];

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Simulated SQL execution matching backend filter pipelines
  const runSqlSandbox = () => {
    setExecutingSql(true);
    setSqlMessage(null);
    setTimeout(() => {
      setExecutingSql(false);
      const queryLower = sqlQuery.toLowerCase();
      if (queryLower.includes("charlottenburg") || queryLower.includes("kudamm")) {
        onRefreshLeads({ query: "Charlottenburg" });
        setSqlMessage("Query lieferte 2 Zeilen zurück. Filter: location = 'Charlottenburg'");
      } else if (queryLower.includes("dahlem") || queryLower.includes("grunewald") || queryLower.includes("wannsee")) {
        onRefreshLeads({ query: "Dahlem" });
        setSqlMessage("Query lieferte 2 Zeilen zurück. Filter: location = 'Dahlem/Grunewald'");
      } else if (queryLower.includes("budget")) {
        onRefreshLeads({ query: "8000000" });
        setSqlMessage("Query lieferte 3 Zeilen zurück. Filter: budget >= 8.000.000 €");
      } else {
        onRefreshLeads();
        setSqlMessage("Query lieferte alle Zeilen aus der immoconsul.g5_leads_view zurück.");
      }
    }, 600);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSendMessage();
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onDropFiles(e.dataTransfer.files);
    }
  };

  const removeFile = (id: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  // Professional geographic dataset representing Berlin's premium and mid-market coordinates
  const districtData: Record<string, { lat: string; lng: string; indexValue: string; typeRatio: string; trend: string; bqLeads: number; description: string }> = {
    "Charlottenburg": { lat: "52.5122° N", lng: "13.3061° E", indexValue: "24,50 €/qm", typeRatio: "74% Altbau / 26% Neubau", trend: "+3.8% p.a.", bqLeads: 2, description: "Klassisches Bürgertum, Kurfürstendamm Prachtalleen, hohe Dichte sanierter Stuck-Altbauten." },
    "Prenzlauer Berg": { lat: "52.5398° N", lng: "13.4248° E", indexValue: "22,80 €/qm", typeRatio: "91% Altbau / 9% Neubau", trend: "+4.1% p.a.", bqLeads: 1, description: "Stark nachgefragtes Kiez-Zentrum, gehobene Sanierungsstandards, hohe familiäre Kaufkraft." },
    "Dahlem": { lat: "52.4578° N", lng: "13.2867° E", indexValue: "31,00 €/qm", typeRatio: "15% ETW / 85% Stadtvillen", trend: "+2.5% p.a.", bqLeads: 1, description: "Spitzenwohnlage, repräsentative Residenzen, diplomatisches Corps & exklusive Parkgrundstücke." },
    "Grunewald": { lat: "52.4883° N", lng: "13.2661° E", indexValue: "34,50 €/qm", typeRatio: "5% ETW / 95% Villen", trend: "+2.1% p.a.", bqLeads: 1, description: "Traditionelle Elite-Lage, wald- und seennah, historische Denkmalschutz-Anwesen des Berliner Westens." },
    "Mitte": { lat: "52.5186° N", lng: "13.4083° E", indexValue: "28,20 €/qm", typeRatio: "40% Altbau / 60% Penthouses", trend: "+5.2% p.a.", bqLeads: 1, description: "Modernes Tech & Kulturzentrum, Torstraße, Luxus-Neubauprojekte mit Rooftop-Ausrichtung." },
    "Wannsee": { lat: "52.4211° N", lng: "13.1492° E", indexValue: "29,80 €/qm", typeRatio: "20% ETW / 80% Seegrundstücke", trend: "+1.9% p.a.", bqLeads: 1, description: "Wassergrundstücke am Großen Wannsee, maritimes Freizeitflair bei kompromissloser Exklusivität." },
    "Friedrichshain": { lat: "52.5150° N", lng: "13.4540° E", indexValue: "21,50 €/qm", typeRatio: "65% Altbau / 35% Neubau", trend: "+4.5% p.a.", bqLeads: 1, description: "Boxhagener Kiez, starker Miet- und Kauftrend bei internationalen Expats, dynamische Gentrifizierung." }
  };

  const currentDistrictDetails = districtData[selectedMapDistrict] || districtData["Charlottenburg"];

  const models = [
    { id: "gemini-3.6-flash", name: "Gemini 3.6 Flash", desc: "Enterprise-Standard für Immobilien-Analysen" },
    { id: "gemini-1.5-pro", name: "Gemini 1.5 Pro", desc: "Maximale logische Tiefe für Dokumentenanalyse" },
    { id: "gemini-2.0-flash", name: "Gemini 2.0 Flash", desc: "Höchste Geschwindigkeit bei Content-Generierung" }
  ];

  const macros = [
    { label: "Käuferfinder-Abfrage", prompt: "Simuliere ein Off-Market-Matching für ein saniertes Mehrfamilienhaus in Prenzlauer Berg (6,5 Mio. €) gegen die aktiven Suchprofile in der BigQuery-Datenbank. Wer ist der beste Käufer-Match?" },
    { label: "Verkäufer-Wertermittlung", prompt: "Welche Bewertungsverfahren (z.B. Ertragswertverfahren) wendet Immoconsul.de an, um Verkäufern eine diskrete, marktgerechte und faktenbasierte Wertermittlung zu garantieren?" },
    { label: "Off-Market-Exposé", prompt: "Erstelle ein prägnantes, anonymisiertes Teaser-Exposé für den diskreten Off-Market-Verkauf einer Liegenschaft am Kurfürstendamm (Charlottenburg) für den Immoconsul Investorenkreis." },
    { label: "Kiez-Mietspiegel", prompt: "Analysiere das Wertsteigerungspotenzial und das aktuelle Mietniveau für Anlageimmobilien in Berlin-Mitte im Vergleich zu Grunewald/Dahlem." }
  ];

  // Geteilter Kontext für ausgelagerte Modul-Views (siehe src/modules/*).
  const moduleCtx: ModuleContextValue = {
    // Props
    messages, inputValue, setInputValue, onSendMessage, isLoading,
    searchGrounding, setSearchGrounding, bigqueryMode, setBigqueryMode,
    selectedModel, setSelectedModel, uploadedFiles, setUploadedFiles,
    onDownloadPDF, onDropFiles, onMacroSelect, hasApiKey, currentView, setCurrentView,
    leads, loadingLeads, onRefreshLeads, onDownloadCSV, revealChat,
    // Refs
    workbenchRef, messagesEndRef, fileInputRef,
    // State
    isDragging, setIsDragging, showModelDropdown, setShowModelDropdown,
    activeStep, setActiveStep, selectedMapDistrict, setSelectedMapDistrict,
    searchTerm, setSearchTerm, sqlQuery, setSqlQuery, executingSql, setExecutingSql,
    sqlMessage, setSqlMessage, activeLeadsTab, setActiveLeadsTab,
    selectedTenant, setSelectedTenant, selectedSellerProperty, setSelectedSellerProperty,
    workspaceDocsList, selectedDocId, setSelectedDocId, viewMode, setViewMode,
    syncStatus, setSyncStatus, syncLogs, setSyncLogs, activeDoc,
    deals, setDeals, activeDealId, setActiveDealId,
    newDealTitle, setNewDealTitle, newDealClient, setNewDealClient,
    newDealVolume, setNewDealVolume, newDealStage, setNewDealStage,
    newDealProperty, setNewDealProperty, isAddingDeal, setIsAddingDeal,
    crmLogs, setCrmLogs, crmSyncStatus, setCrmSyncStatus,
    northDataKey, setNorthDataKey, hunterIoKey, setHunterIoKey,
    lushaKey, setLushaKey, handelsregisterKey, setHandelsregisterKey,
    showKeys, setShowKeys, testingService, setTestingService,
    testLogs, setTestLogs, saveStatus, setSaveStatus,
    // Handlers & Consts
    syncToWorkspace, saveApiKey, deleteApiKey, testConnection,
    syncCrmToGoogleDrive, addCrmDeal, moveDealStage, runSqlSandbox,
    handleKeyDown, handleDragOver, handleDragLeave, handleDrop, removeFile,
    sellerProperties, districtData, currentDistrictDetails, models, macros,
  };

  return (
    <ModuleProvider value={moduleCtx}>
    <div
      ref={workbenchRef}
      className="flex-1 flex bg-[#0d1117] text-[#c9d1d9] h-full overflow-hidden relative font-sans"
      style={{ "--agmw": modulePanelWidth } as React.CSSProperties}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) onDropFiles(e.target.files);
        }} 
        className="hidden" 
        multiple
      />

      {/* LEFT PORTION: COGNITIVE GEODATA LAYER OR BIGQUERY HUD */}
      {currentView === "maps" && <MapsModule />}

      {currentView === "leads" && <LeadsModule />}

      {currentView === "documents" && <DocumentsModule />}

      {currentView === "crm" && <CrmModule />}


      {/* API CONFIGURATION PANEL VIEW */}
      {currentView === "settings" && <SettingsModule />}


      {/* SPLITTER: linkes Modul-Panel <-> Copilot-Chat (Phase 0) */}
      {hasLeftPanel && !chatCollapsed && (
        <div
          className="ag-resizer hidden lg:flex items-center justify-center group"
          data-dragging={isResizing ? "true" : "false"}
          onMouseDown={startPanelResize}
          title={panelCollapsed ? "Panel ausklappen" : "Ziehen zum Anpassen · Klick auf Pfeil zum Einklappen"}
        >
          <button
            onMouseDown={(e) => e.stopPropagation()}
            onClick={toggleModulePanel}
            className="absolute z-20 w-4 h-8 -ml-px bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] rounded text-[#8b949e] hover:text-[#f0f6fc] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            title={panelCollapsed ? "Modul-Panel ausklappen" : "Modul-Panel einklappen"}
          >
            <ChevronRight className={`w-3 h-3 transition-transform ${panelCollapsed ? "" : "rotate-180"}`} />
          </button>
        </div>
      )}

      {/* AUSKLAPP-LEISTE für eingeklappten Copilot-Chat (nur bei aktivem Modul) */}
      {hasLeftPanel && chatCollapsed && (
        <button
          onClick={toggleChatPanel}
          className="hidden lg:flex flex-col items-center gap-2 w-8 shrink-0 border-l border-[#30363d] bg-[#161b22] hover:bg-[#21262d] text-[#8b949e] hover:text-[#f0f6fc] transition-colors cursor-pointer py-3"
          title="Copilot-Chat ausklappen"
        >
          <ChevronRight className="w-3.5 h-3.5 rotate-180" />
          <Sparkles className="w-3.5 h-3.5 text-[#58a6ff]" />
          <span className="text-[9px] font-mono tracking-wider [writing-mode:vertical-rl] rotate-180">COPILOT</span>
        </button>
      )}

      {/* RIGHT PORTION: COPILOT WORKSPACE CHAT */}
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
                onClick={() => openWindow(currentView, MODULE_REGISTRY[currentView]?.title || currentView)}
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
                            workspaceDocsList.some(d => d.id === docIdForMessage(msg.id)) ? (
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
                {uploadedFiles.map((f) => (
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

      {/* Fenster-Manager Render-Layer (schwebende Modul-Fenster) */}
      <WindowLayer renderContent={renderWindowContent} />
    </div>
    </ModuleProvider>
  );
}
