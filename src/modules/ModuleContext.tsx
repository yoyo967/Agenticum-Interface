import React, { createContext, useContext } from "react";
import {
  Message,
  RealEstateLead,
  UploadedFile,
  Deal,
  DealStage,
  SellerProperty,
  DistrictDetails,
  ModelOption,
  ChatMacro,
} from "../types";
import { WorkspaceDocument } from "../data/workspaceDocuments";

/**
 * ModuleContext (Phase 0)
 * -----------------------------------------------------------------
 * Trägt den gesamten geteilten State + Handler + Consts, damit die
 * aus dem ChatPanel-Monolithen ausgelagerten Modul-Views ohne
 * 90-faches Prop-Drilling auskommen.
 *
 * Voll typisiert: die Schnittstelle ist die eine Quelle der Wahrheit
 * dafür, was der Kontext bereitstellt. Fehlt/verrutscht ein Feld,
 * meldet es der Compiler (statt still zur Laufzeit zu scheitern).
 */

type BoolMap = { [key: string]: boolean };

export interface ModuleContextValue {
  // --- Props (von App durchgereicht) ---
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

  // --- Refs ---
  workbenchRef: React.RefObject<HTMLDivElement | null>;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  fileInputRef: React.RefObject<HTMLInputElement | null>;

  // --- Allgemeiner UI-State ---
  isDragging: boolean;
  setIsDragging: React.Dispatch<React.SetStateAction<boolean>>;
  showModelDropdown: boolean;
  setShowModelDropdown: React.Dispatch<React.SetStateAction<boolean>>;
  activeStep: number;
  setActiveStep: React.Dispatch<React.SetStateAction<number>>;

  // --- GIS / Maps ---
  selectedMapDistrict: string;
  setSelectedMapDistrict: React.Dispatch<React.SetStateAction<string>>;
  districtData: Record<string, DistrictDetails>;
  currentDistrictDetails: DistrictDetails;

  // --- Leads / BigQuery ---
  searchTerm: string;
  setSearchTerm: React.Dispatch<React.SetStateAction<string>>;
  sqlQuery: string;
  setSqlQuery: React.Dispatch<React.SetStateAction<string>>;
  executingSql: boolean;
  setExecutingSql: React.Dispatch<React.SetStateAction<boolean>>;
  sqlMessage: string | null;
  setSqlMessage: React.Dispatch<React.SetStateAction<string | null>>;
  activeLeadsTab: "buyers" | "sellers";
  setActiveLeadsTab: React.Dispatch<React.SetStateAction<"buyers" | "sellers">>;
  selectedTenant: string;
  setSelectedTenant: React.Dispatch<React.SetStateAction<string>>;
  selectedSellerProperty: string | null;
  setSelectedSellerProperty: React.Dispatch<React.SetStateAction<string | null>>;
  sellerProperties: SellerProperty[];
  runSqlSandbox: () => void;

  // --- Dokumente / DMS ---
  workspaceDocsList: WorkspaceDocument[];
  selectedDocId: string;
  setSelectedDocId: React.Dispatch<React.SetStateAction<string>>;
  viewMode: "rendered" | "raw" | "pdf";
  setViewMode: React.Dispatch<React.SetStateAction<"rendered" | "raw" | "pdf">>;
  syncStatus: "idle" | "syncing" | "synced";
  setSyncStatus: React.Dispatch<React.SetStateAction<"idle" | "syncing" | "synced">>;
  syncLogs: string[];
  setSyncLogs: React.Dispatch<React.SetStateAction<string[]>>;
  activeDoc: WorkspaceDocument;
  syncToWorkspace: () => void;

  // --- CRM / Pipeline ---
  deals: Deal[];
  setDeals: React.Dispatch<React.SetStateAction<Deal[]>>;
  activeDealId: string | null;
  setActiveDealId: React.Dispatch<React.SetStateAction<string | null>>;
  newDealTitle: string;
  setNewDealTitle: React.Dispatch<React.SetStateAction<string>>;
  newDealClient: string;
  setNewDealClient: React.Dispatch<React.SetStateAction<string>>;
  newDealVolume: string;
  setNewDealVolume: React.Dispatch<React.SetStateAction<string>>;
  newDealStage: DealStage;
  setNewDealStage: React.Dispatch<React.SetStateAction<DealStage>>;
  newDealProperty: string;
  setNewDealProperty: React.Dispatch<React.SetStateAction<string>>;
  isAddingDeal: boolean;
  setIsAddingDeal: React.Dispatch<React.SetStateAction<boolean>>;
  crmLogs: string[];
  setCrmLogs: React.Dispatch<React.SetStateAction<string[]>>;
  crmSyncStatus: "idle" | "syncing" | "synced";
  setCrmSyncStatus: React.Dispatch<React.SetStateAction<"idle" | "syncing" | "synced">>;
  syncCrmToGoogleDrive: () => void;
  addCrmDeal: (e: React.FormEvent) => void;
  moveDealStage: (dealId: string, newStage: DealStage) => void;

  // --- API-Konfiguration ---
  northDataKey: string;
  setNorthDataKey: React.Dispatch<React.SetStateAction<string>>;
  hunterIoKey: string;
  setHunterIoKey: React.Dispatch<React.SetStateAction<string>>;
  lushaKey: string;
  setLushaKey: React.Dispatch<React.SetStateAction<string>>;
  handelsregisterKey: string;
  setHandelsregisterKey: React.Dispatch<React.SetStateAction<string>>;
  showKeys: BoolMap;
  setShowKeys: React.Dispatch<React.SetStateAction<BoolMap>>;
  testingService: string | null;
  setTestingService: React.Dispatch<React.SetStateAction<string | null>>;
  testLogs: string[];
  setTestLogs: React.Dispatch<React.SetStateAction<string[]>>;
  saveStatus: BoolMap;
  setSaveStatus: React.Dispatch<React.SetStateAction<BoolMap>>;
  saveApiKey: (service: string, keyVal: string) => void;
  deleteApiKey: (service: string) => void;
  testConnection: (service: string, apiKey: string) => void;

  // --- Sonstige Handler & Consts ---
  handleKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  handleDragOver: (e: React.DragEvent) => void;
  handleDragLeave: () => void;
  handleDrop: (e: React.DragEvent) => void;
  removeFile: (id: string) => void;
  revealChat: () => void;
  models: ModelOption[];
  macros: ChatMacro[];

  // --- Shell-Steuerung (vom ChatModule genutzt) ---
  chatCollapsed: boolean;
  hasLeftPanel: boolean;
  toggleChatPanel: () => void;
  openCurrentModuleWindow: () => void;
  docIdForMessage: (msgId: string) => string;
  openDocInDms: (msgId: string) => void;
  archiveMessageToDms: (msg: Message) => void;
}

const ModuleContext = createContext<ModuleContextValue | null>(null);

export function ModuleProvider({ value, children }: { value: ModuleContextValue; children: React.ReactNode }) {
  return <ModuleContext.Provider value={value}>{children}</ModuleContext.Provider>;
}

export function useModules(): ModuleContextValue {
  const ctx = useContext(ModuleContext);
  if (!ctx) throw new Error("useModules must be used within <ModuleProvider>");
  return ctx;
}
