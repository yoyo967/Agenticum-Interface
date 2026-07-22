export interface Message {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
  groundingLinks?: Array<{ title: string; uri: string }>;
  searchQueries?: string[];
  gcpLog?: {
    billedTokens: number;
    searchGroundingExecuted: boolean;
    bigQueryQueried: boolean;
  };
}

export interface RealEstateLead {
  id: string;
  name: string;
  email: string;
  phone: string;
  budget: number;
  location: string;
  propertyType: "Wohnung" | "Haus" | "Gewerbe" | "Grundstück";
  intent: "Kauf" | "Verkauf" | "Miete";
  status: "Neu" | "Kontaktiert" | "Qualifiziert" | "In Verhandlung" | "Erfolgreich";
  source: string;
  gcpSynced: boolean;
  notes: string;
}

export interface UploadedFile {
  id: string;
  name: string;
  type: string;
  size: number;
  content: string;
}

export interface AgentStatus {
  status: string;
  ecosystem: string;
  gcpServices: {
    bigquery: { status: string; syncEnabled: boolean; totalLeadsCount: number };
    googleSearchGrounding: { status: string; mode: string };
    cloudStorage: { status: string; bucketName: string };
  };
  hasApiKey: boolean;
}

// --- CRM ---
export type DealStage = "leads" | "kontakt" | "angebot" | "verhandlung" | "abgeschlossen";

export interface Deal {
  id: string;
  title: string;
  client: string;
  volume: number;
  stage: DealStage;
  property: string;
  date: string;
  lastActivity: string;
}

// --- Verkäufer-Mandate (Objekt-Portfolio) ---
export interface SellerProperty {
  id: string;
  owner: string;
  location: string;
  address: string;
  propertyType: string;
  size: string;
  price: number;
  status: string;
  energyClass: string;
  notes: string;
}

// --- GIS / Kiez-Geodaten ---
export interface DistrictDetails {
  lat: string;
  lng: string;
  indexValue: string;
  typeRatio: string;
  trend: string;
  bqLeads: number;
  description: string;
}

// --- Modell-Auswahl ---
export interface ModelOption {
  id: string;
  name: string;
  desc: string;
}

// --- Chat-Makro (Vorlage) ---
export interface ChatMacro {
  label: string;
  prompt: string;
}
