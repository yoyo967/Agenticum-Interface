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
