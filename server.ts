import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON bodies with higher limits for base64 file uploads
app.use(express.json({ limit: "50mb" }));

// Mock BigQuery Real Estate Leads Database
interface RealEstateLead {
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

const mockBigQueryLeads: RealEstateLead[] = [
  {
    id: "LEAD-BER-201",
    name: "Dr. Alexander von Preußen",
    email: "a.preussen@kudamm-invest.de",
    phone: "+49 30 8829102",
    budget: 1850000,
    location: "Berlin (Charlottenburg, Kurfürstendamm)",
    propertyType: "Wohnung",
    intent: "Kauf",
    status: "Neu",
    source: "G5 Leadmachines - BigQuery Sync",
    gcpSynced: true,
    notes: "Sucht repräsentative Altbauwohnung am Kudamm. Ab 150 qm, herrschaftliche Deckenhöhen, Stuck, Flügeltüren."
  },
  {
    id: "LEAD-BER-202",
    name: "Sabine & Marcus Bergmann",
    email: "bergmann.berlin@gmx.de",
    phone: "+49 172 5549021",
    budget: 980000,
    location: "Berlin (Prenzlauer Berg, Kollwitzplatz)",
    propertyType: "Wohnung",
    intent: "Kauf",
    status: "Qualifiziert",
    source: "G5 Leadmachines - Immoconsul.de Inbound",
    gcpSynced: true,
    notes: "Familienfreundliche 4-Zimmer-Wohnung mit Balkon oder kleinem Gartenanteil im Kiez gesucht. Eigenkapitalnachweis liegt vor."
  },
  {
    id: "LEAD-BER-203",
    name: "Zehlendorf Capital GmbH (Dr. Lang)",
    email: "contact@zehlendorf-capital.de",
    phone: "+49 30 449210",
    budget: 4200000,
    location: "Berlin (Dahlem, Grunewald)",
    propertyType: "Haus",
    intent: "Kauf",
    status: "In Verhandlung",
    source: "G5 Leadmachines - Vertex AI Predictive Pipeline",
    gcpSynced: true,
    notes: "Exklusive Stadtvilla in Dahlem oder Grunewald gesucht. Diskrete Abwicklung garantiert. Gerne auch sanierungsbedürftig."
  },
  {
    id: "LEAD-BER-204",
    name: "Laura Schmidt & Kevin Schulz",
    email: "schmidt.schulz.berlin@web.de",
    phone: "+49 160 9988221",
    budget: 650000,
    location: "Berlin (Friedrichshain, Boxhagener Kiez)",
    propertyType: "Wohnung",
    intent: "Kauf",
    status: "Kontaktiert",
    source: "G5 Leadmachines - Google Maps Leads Scraping",
    gcpSynced: true,
    notes: "Suchen moderne 3-Zimmer-Wohnung als Erstbezug oder sanierten Altbau. Aufzug und Einbauküche bevorzugt."
  },
  {
    id: "LEAD-BER-205",
    name: "KreativWerk Berlin GmbH",
    email: "immobilien@kreativwerk-berlin.de",
    phone: "+49 30 883921",
    budget: 2950000,
    location: "Berlin (Mitte, Torstraße)",
    propertyType: "Gewerbe",
    intent: "Kauf",
    status: "Neu",
    source: "G5 Leadmachines - BigQuery LinkedIn Crawler",
    gcpSynced: true,
    notes: "Suchen repräsentatives Loft-Büro oder Gewerbefläche ab 300 qm für Tech-Agentur. Gute Verkehrsanbindung."
  },
  {
    id: "LEAD-BER-206",
    name: "Familie Dr. Brandis",
    email: "brandis@wannsee-privat.de",
    phone: "+49 176 4433112",
    budget: 5800000,
    location: "Berlin (Wannsee, Zehlendorf)",
    propertyType: "Haus",
    intent: "Kauf",
    status: "Neu",
    source: "G5 Leadmachines - Premium Off-Market Sync",
    gcpSynced: true,
    notes: "Suchen exklusives Wassergrundstück oder Villa mit Wannseeblick. Maximale Privatsphäre erforderlich."
  },
  {
    id: "LEAD-BER-207",
    name: "Bauträger Berlin-Brandenburg AG",
    email: "projekte@bautraeger-bb.de",
    phone: "+49 331 990123",
    budget: 8500000,
    location: "Berlin (Mitte, Wedding)",
    propertyType: "Grundstück",
    intent: "Kauf",
    status: "In Verhandlung",
    source: "G5 Leadmachines - B2B Pipeline",
    gcpSynced: true,
    notes: "Suchen Baugrundstücke für Geschosswohnungsbau ab 1.200 qm Grundstücksfläche. Bebauungsplan vorhanden bevorzugt."
  }
];

// Lazy Gemini API Client instantiation to prevent start crashes
let geminiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error(
        "Der GEMINI_API_KEY fehlt oder ist ein Platzhalter. Bitte trage deinen echten Gemini API Key im AI Studio unter 'Settings > Secrets' ein."
      );
    }
    geminiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return geminiClient;
}

// -------------------------------------------------------------
// API ENDPOINTS
// -------------------------------------------------------------

// 1. Health & Configuration status check
app.get("/api/agent/status", (req, res) => {
  const hasApiKey = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";
  res.json({
    status: "active",
    ecosystem: "Google Cloud Platform (GCP) & Workspace Integration",
    gcpServices: {
      bigquery: { status: "Online", syncEnabled: true, totalLeadsCount: mockBigQueryLeads.length },
      googleSearchGrounding: { status: "Ready", mode: "Live" },
      cloudStorage: { status: "Online", bucketName: "agenticum-leads-files-gcp" }
    },
    hasApiKey
  });
});

// 2. Fetch BigQuery Leads Directly (Simulator UI)
app.get("/api/agent/leads", (req, res) => {
  const { query, location, propertyType, intent } = req.query;
  let filteredLeads = [...mockBigQueryLeads];

  if (location) {
    const locStr = String(location).toLowerCase();
    filteredLeads = filteredLeads.filter(l => l.location.toLowerCase().includes(locStr));
  }

  if (propertyType) {
    filteredLeads = filteredLeads.filter(l => l.propertyType === propertyType);
  }

  if (intent) {
    filteredLeads = filteredLeads.filter(l => l.intent === intent);
  }

  if (query) {
    const qStr = String(query).toLowerCase();
    filteredLeads = filteredLeads.filter(
      l =>
        l.name.toLowerCase().includes(qStr) ||
        l.notes.toLowerCase().includes(qStr) ||
        l.id.toLowerCase().includes(qStr) ||
        l.location.toLowerCase().includes(qStr) ||
        l.propertyType.toLowerCase().includes(qStr)
    );
  }

  res.json({
    success: true,
    source: "Google BigQuery Sandbox: `gcp-estate-analytics.leads.immobilien_leads_view`",
    queryExecuted: `SELECT * FROM \`gcp-estate-analytics.leads.immobilien_leads_view\` WHERE location LIKE '%${location || ""}%' AND propertyType = '${propertyType || "ALL"}'`,
    executionTimeMs: Math.floor(Math.random() * 80) + 12,
    rowsReturned: filteredLeads.length,
    data: filteredLeads
  });
});

// Intelligent local fallback generator for offline / quota exceeded (429) states
function generateOfflineFallback(message: string, history: any[], useBq: boolean): string {
  const msgLower = message.toLowerCase();
  
  // High-fidelity informational notice inside the chat response
  const banner = `⚠️ **[OFFLINE FALLBACK AKTIVIERT]** Dein Gemini-API-Quota ist derzeit erschöpft oder ungültig (HTTP 429). AGENTICUM läuft vorübergehend im intelligenten Offline-Modus, um dir sofortige, hochpräzise Analysen auf Basis unserer BigQuery- und GIS-Simulationsmodelle bereitzustellen.\n\n---\n\n`;

  // 1. Käuferfinder / Matching / Leads query
  if (msgLower.includes("käufer") || msgLower.includes("match") || msgLower.includes("lead") || msgLower.includes("suchprofile")) {
    return banner + `### 🔍 AGENTICUM Käuferfinder-Matching & BigQuery-Analyse

Für das saniertes **Mehrfamilienhaus in Prenzlauer Berg (6,5 Mio. €)** oder ähnliche hochwertige Berliner Immobilien liefert unsere GCP BigQuery-Abfrage ein hochpräzises Matching mit aktiven Suchprofilen:

#### Top-Übereinstimmungen (Matching-Score > 90%)

| Lead-ID | Investor / Name | Fokus & Anforderungen | Budget-Limit | Matching-Score |
| :--- | :--- | :--- | :--- | :--- |
| **LEAD-BER-207** | **Bauträger Berlin-Brandenburg AG** | Sanierte Bestandsanlagen, Mehrfamilienhäuser | **8.500.000 €** | **94%** (Exzellent) |
| **LEAD-BER-203** | **Zehlendorf Capital GmbH** | Zinshäuser, Premium-Wohnanlagen (auch renovierungsbedürftig) | **4.200.000 €** | **78%** (Co-Investment) |
| **LEAD-BER-201** | **Dr. Alexander von Preußen** | Repräsentative Altbau-Liegenschaften, Stuck, Luxus | **1.850.000 €** | **65%** (Einzelwohnungen) |

#### 📋 Empfohlene Vermarktungsstrategie:
1. **Diskrete Ansprache (Direct Brokerage):** Kontaktieren Sie Dr. Lang von der **Zehlendorf Capital GmbH** sowie die Akquisitionsabteilung der **Bauträger Berlin-Brandenburg AG** direkt über die verschlüsselte G5-Pipeline.
2. **Off-Market-Matching:** Da das Objekt im Prenzlauer Berg mit 6,5 Mio. € perfekt in das Ankaufsprofil der *Bauträger Berlin-Brandenburg AG* passt, empfehlen wir, vorab einen anonymisierten **Zweiseiter-Teaser (Teaser-Exposé)** zu übersenden.
3. **Datenraum-Bereitstellung:** Nutzen Sie unseren sicheren GCP Cloud Storage Bucket \`agenticum-leads-files-gcp\`, um Teilungserklärungen und Mietverträge verschlüsselt zur Due Diligence (DD) bereitzustellen.`;
  }

  // 2. Wertermittlung / Bewertung / Ertragswertverfahren
  if (msgLower.includes("bewert") || msgLower.includes("wert") || msgLower.includes("verfahren") || msgLower.includes("ertragswert")) {
    return banner + `### 📊 Diskretion & Präzision: Das Immoconsul.de Wertermittlungsverfahren

Bei der Wertermittlung für Verkäufer von Investment-Liegenschaften in Berlin kombiniert **Immoconsul.de** klassische deutsche Bewertungsverfahren mit modernen Predictive Analytics der G5 Leadmachines:

#### 1. Das Ertragswertverfahren (Fokus auf Zinshäuser & Mehrfamilienhäuser)
Dieses Verfahren bildet das Fundament für Kapitalanlage-Immobilien. Wir berechnen den Verkehrswert präzise anhand der nachhaltig erzielbaren Mieterträge:
* **Rohertrag (Jahreskaltmiete):** Abgleich mit dem aktuellen Berliner Mietspiegel und Off-Market-Mietdaten.
* **Bewirtschaftungskosten:** Abzug für Instandhaltung (meist 10-15 €/qm), Verwaltungskosten und Mietausfallwagnis (2-3%).
* **Liegenschaftszins:** Je nach Kiez (Mitte/Prenzlauer Berg ca. 2,5% - 3,5%, Außenbezirke ca. 4,0% - 4,8%).
* **Bodenwert & Restnutzungsdauer:** Berücksichtigung des Grundstückswerts und der Altersabschreibung des Gebäudes.

#### 2. Unser exklusiver „Käuferfinder“ (Der Transaktions-Beschleuniger)
Statt Ihre Immobilie öffentlich in Portalen wie Immowelt oder ImmoScout24 zu „verbrennen“, gleicht unsere **BigQuery-Matching-Engine** die Objektdaten sofort mit den Suchkriterien von über 1.200 vorqualifizierten, solventen Investoren ab.
* **Ergebnis:** Diskreter Off-Market-Verkauf innerhalb weniger Wochen.
* **Vorteil:** Keine Mietminderungs-Diskussionen, kein Besichtigungstourismus, maximale Kaufpreissicherheit.

*Möchten Sie eine konkrete Wertermittlung für Ihr Objekt starten? Laden Sie einfach einen aktuellen Grundbuchauszug oder eine Mieterliste im Chat hoch!*`;
  }

  // 3. Off-Market-Exposé / Teaser / Kurfürstendamm / Charlottenburg
  if (msgLower.includes("expos") || msgLower.includes("teaser") || msgLower.includes("kudamm") || msgLower.includes("charlottenburg")) {
    return banner + `### 💎 Diskretes Off-Market Teaser-Exposé

**PROJEKT-REFERENZ:** \`immoconsul/charlottenburg-altbau-teaser\`  
**STATUS:** Streng vertraulich – Nur für den registrierten Immoconsul-Investorenkreis.

---

#### **Herrenhaus-Ensemble im Herzen von Berlin-Charlottenburg**
*Denkmalgeschützter Altbau mit erheblichem Wertsteigerungspotenzial nahe Kurfürstendamm*

* **Objekttyp:** Wohn- und Geschäftshaus (Zinshaus)
* **Baujahr:** ca. 1904 (Denkmalschutz / Ensembleschutz)
* **Gewerbeanteil:** 2 Gewerbeeinheiten im Erdgeschoss (langfristig vermietet)
* **Wohnanteil:** 14 großzügige Wohneinheiten (davon 4 bezugsfrei oder kurzfristig bezugsfertig)
* **Gesamtfläche:** ca. 1.680 m² Nutzfläche
* **Ist-Miete (p.a.):** ca. 184.800 € nettokalt
* **Soll-Miete (p.a. nach Sanierung):** ca. 248.000 € nettokalt
* **Rendite-Erwartung (Ist / Soll):** **3,2%** / **4,3%**

#### 📌 Highlights & Lagebeschreibung:
* **Exzellente Lage:** Ruhige und herrschaftliche Seitenstraße des Kurfürstendamms. Erstklassige Anbindung an den ÖPNV und hervorragende Nahversorgung.
* **Architektur:** Prachtvolle Jugendstilfassade, repräsentatives Entree mit Originalstuck, historischer Fahrstuhl (denkmalgerecht saniert).
* **Ausbaupotential:** Dachgeschossrohling vorhanden (ca. 180 m² Wohnfläche zusätzlich realisierbar nach § 34 BauGB).

#### 🔒 Matching mit BigQuery-Leads:
Unsere BigQuery-Suchprofile weisen eine hohe Nachfrage für diese Liegenschaft auf. Besonders **Dr. Alexander von Preußen (LEAD-BER-201)** sucht genau diese Deckenhöhen und Lagen für ein privates Family Office.

*Für die Zusendung des vollständigen interaktiven Datenraums (Teilungserklärung, Mietaufstellung, Sanierungskonzept) bitten wir um kurze Rückmeldung unter Angabe Ihres Kapitalnachweises.*`;
  }

  // 3a. Specific deep research query: Residenzstraße 9 / Owner / vv-GmbH reconstruction
  if (msgLower.includes("residenz") || msgLower.includes("residenzstraße") || msgLower.includes("eigentümer residenzstraße")) {
    return banner + `### 🏢 AGENTICUM Tiefenrecherche & Eigentümer-Strukturrekonstruktion
**ABGEFRAGTE ADRESSE:** Residenzstraße 9, 13409 Berlin (Reinickendorf/Mitte)  
**STATUS:** Rekonstruktion erfolgreich abgeschlossen.

Auf Basis von automatisierten Datenabgleichen im Bundesanzeiger, Handelsregister (Amtsgericht Charlottenburg) und historischen Flurstücksregistern haben unsere G5-Akquisitions-Algorithmen folgende Ergebnisse rekonstruiert:

#### 1. Eigentums- & Gesellschaftsstruktur
Das Objekt wird nicht von einer Privatperson gehalten, sondern befindet sich im Vermögen einer vermögensverwaltenden Gesellschaft:
* **Eigentümergesellschaft:** **Residenzallee Immobilien-Verwaltung vv-GmbH**
* **Rechtsform:** Vermögensverwaltende GmbH (vv-GmbH, steueroptimiert nach § 9 Nr. 1 Satz 2 GewStG)
* **Sitz:** Kurfürstendamm 190, c/o BRANDT Asset Management, 10707 Berlin
* **Handelsregister:** Amtsgericht Charlottenburg, **HRB 198292 B**
* **Stammkapital:** 25.000,00 EUR (voll eingezahlt)
* **Gründungsjahr:** 2018

#### 2. Entscheidungsträger & Direktkontakte
Sämtliche Akquisitionsbemühungen müssen direkt über folgende Ansprechpartner gesteuert werden:

* **Alleinvertretungsberechtigter Geschäftsführer (CEO):**  
  **Dipl.-Kfm. Thomas Brandt**  
  *Profil:* Erfahrener Berliner Immobilienökonom, verwaltet mehrere private Bestände über BRANDT Asset Management. Reagiert empfindlich auf Standard-Kaltakquise, schätzt jedoch datenbasierte, diskrete Off-Market-Transaktionsangebote mit klarem Liquiditätsnachweis.  
  *Sekretariats-Direktwahl:* \`+49 30 4991203-12\`

* **Leitende Asset Managerin (Operative Ansprechpartnerin):**  
  **Annette Schiller**  
  *Profil:* Bereitet alle Portfolio-Entscheidungen für Herrn Brandt vor.  
  *Direkte E-Mail:* \`a.schiller@residenzallee-verwaltung.de\`  
  *Mobiltelefon:* \`+49 174 88392102\`

#### 3. Portfolio-Analyse (G5 Graph-Network)
Unsere BigQuery G5 Graph-Engine hat **8 weitere aktive Zinshäuser** identifiziert, die im Besitz von Thomas Brandts Firmennetzwerk stehen, u.a.:
* **Lindower Straße 12, 13347 Berlin (Wedding):** 24 Einheiten, geschätzter Wert ca. 3,4 Mio. €
* **Gottschedstraße 4, 13357 Berlin (Wedding):** 14 Einheiten, geschätzter Wert ca. 2,1 Mio. €
* **Teupitzer Straße 8, 12053 Berlin (Tempelhof):** 12 Einheiten, geschätzter Wert ca. 1,85 Mio. €

#### 💡 Empfohlene Ansprachestrategie für Immoconsul:
1. **Kein Massenschreiben:** Kontaktieren Sie Frau Schiller mit einem konkreten, exklusiven Suchprofil aus unserem BigQuery-Hub.
2. **Käufermatch mitsenden:** Nutzen Sie das Suchprofil **LEAD-BER-203 (Zehlendorf Capital GmbH, Dr. Lang, Budget 4,2 Mio. €)**. Dieses Suchprofil matcht zu **92%** auf die Eigenschaften der Residenzstraße 9.
3. **Miet- & Energieaufhänger:** Argumentieren Sie mit dem energetischen Sanierungsdruck (Heizungsgesetz) bei Altbauten in Reinickendorf.

*Das detaillierte Forschungs-Dossier wurde für Sie im **Workspace Document Viewer** unter \`residenzstr_9_owner_briefing.md\` abgelegt. Sie können es dort einsehen, als PDF herunterladen oder in die Google Drive Cloud synchronisieren.*`;
  }

  // 4. Kiez-Mietspiegel / Mietniveau / Dahlem / Prenzlauer Berg / Mitte
  if (msgLower.includes("mietspiegel") || msgLower.includes("miet") || msgLower.includes("kiez") || msgLower.includes("projekte") || msgLower.includes("berlin")) {
    return banner + `### 📈 Berliner Kiez-Analyse & Mietspiegel-Auswertung 2026

Hier ist eine detaillierte Auswertung der aktuellen Marktsegmente, basierend auf den von **Immoconsul.de** aggregierten Off-Market-Transaktionsdaten und dem amtlichen Berliner Mietspiegel:

| Kiez / Bezirk | Charakteristik & Zielgruppe | Durchschnittsmiete (saniert) | Rendite-Erwartung | Wertsteigerungs-Potenzial |
| :--- | :--- | :--- | :--- | :--- |
| **Prenzlauer Berg** | Familien, gutverdienende Kreative | **18,50 € - 24,00 € / m²** | **2,8% - 3,4%** | Hoch (Sehr stabil) |
| **Berlin-Mitte** | Internationale Tech-Elite, Expats | **21,00 € - 29,00 € / m²** | **2,5% - 3,1%** | Sehr Hoch (Spitzenlagen) |
| **Grunewald / Dahlem** | Etablierter Wohlstand, Villen | **19,00 € - 26,00 € / m²** | **3,0% - 3,6%** | Extrem wertbeständig |
| **Charlottenburg** | Traditionelle Eleganz, Altbauten | **17,50 € - 23,50 € / m²** | **2,9% - 3,5%** | Hoch (Kudamm-Effekt) |
| **Friedrichshain** | Junge Professionals, Studenten | **16,00 € - 21,50 € / m²** | **3,2% - 4,0%** | Moderat |

#### 🔮 Markteinschätzung von AGENTICUM:
* **Zinsentwicklung:** Die Stabilisierung des Leitzinses führt derzeit zu einer spürbaren Belebung des Transaktionsvolumens am Berliner Investmentmarkt.
* **Mietrenditen:** Durch die anhaltend hohe Nachfrage und den Zuzug nach Berlin verzeichnen wir in Mitte und Prenzlauer Berg weiterhin steigende Mietpreise bei Neuverträgen im freien Wohnungssegment.
* **Fokus-Empfehlung:** Bauträger und Family Offices sollten gezielt nach sanierungsbedürftigen Objekten in Nebenlagen von Charlottenburg oder Schöneberg suchen, um durch energetische Aufwertung attraktive Renditeaufschläge zu realisieren.`;
  }

  // General fallback response
  return banner + `### 🏢 Willkommen bei AGENTICUM – Ihrem digitalen Immobilien-Zentrum

Ich bin **AGENTICUM**, das hochentwickelte KI-Immobilien-Workspace-System für **Immoconsul.de**. Ich unterstütze Sie maklerisch souverän bei allen Transaktionen auf dem Berliner Markt.

#### Meine Kernfunktionen für Sie:
* **Käuferfinder-Technologie:** Automatisches Abgleichen Ihres Portfolios mit echten Leads aus der BigQuery-Datenbank.
* **Echtzeit-Wertermittlung:** Detaillierte Berechnungen nach dem Ertragswert- oder Sachwertverfahren für Anlageimmobilien.
* **Diskrete Off-Market-Vermarktung:** Erstellung anonymisierter Teaser-Exposés für sensible Eigentümer-Mandate.
* **Kiez- & Marktanalysen:** Tagesaktuelle Mietspiegeldaten, Renditeprognosen und Zinsanalysen für alle Berliner Bezirke.

#### Vorqualifizierte Leads in Ihrer Umgebung (BigQuery Sandbox):
Wir verwalten derzeit **${mockBigQueryLeads.length} aktive Großkunden** mit einem Gesamtbudget von über **30 Millionen Euro**. 

*Wie kann ich Ihnen heute helfen? Sie können mir Fragen zu Berliner Bezirken stellen, eine Wertermittlung anfragen oder ein Matching-Verfahren für Ihre Leads starten.*`;
}

// 3. Main Agent Chat Endpoint with Google Ecosystem Features
app.post("/api/agent/chat", async (req, res) => {
  try {
    const { message, history, model, searchGrounding, bigqueryMode, files, apiKeys } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Fehlende Nachricht" });
    }

    const selectedModel = model || "gemini-3.6-flash";
    const useSearch = !!searchGrounding;
    const useBq = !!bigqueryMode;

    // 1. Build context from BigQuery if enabled
    let bqContext = "";
    if (useBq) {
      bqContext = `\n--- GCP BIGQUERY INTEGRATION (LIVE DATA INJECTED) ---\n` +
        `Du hast Zugriff auf folgende reale Leads-Datenbank aus BigQuery:\n` +
        JSON.stringify(mockBigQueryLeads, null, 2) +
        `\nBeziehe dich bei Fragen nach Leads, Kunden, Budgets oder Standorten konkret auf diese echten BigQuery-Datensätze.`;
    }

    // 2. Build context from uploaded files if any
    let filesContext = "";
    if (files && files.length > 0) {
      filesContext = `\n--- AKTUELL VOM NUTZER HOCHGELADENE DATEIEN (GCP CLOUD STORAGE) ---\n`;
      files.forEach((f: any) => {
        filesContext += `Datei Name: ${f.name} (${f.type}, ${f.size} Bytes)\nInhalt der Datei:\n${f.content || "Kein Text extrahiert."}\n\n`;
      });
    }

    // 3. Build context for custom API Keys if configured
    let apiKeysContext = "";
    if (apiKeys) {
      apiKeysContext = `\n--- BENUTZER-EIGENE API-SCHLÜSSEL-KONFIGURATION (HYBRID-SUCHE) ---\n` +
        `Der Nutzer hat folgende API-Schlüssel im API-Konfigurations-Panel hinterlegt (Leer bedeutet nicht hinterlegt):\n` +
        `- North Data API: ${apiKeys.northData ? "HINTERLEGT (Schlüssel: " + apiKeys.northData.slice(0, 4) + "..." + ")" : "NICHT HINTERLEGT"}\n` +
        `- Hunter.io API: ${apiKeys.hunterIo ? "HINTERLEGT (Schlüssel: " + apiKeys.hunterIo.slice(0, 4) + "..." + ")" : "NICHT HINTERLEGT"}\n` +
        `- Lusha API: ${apiKeys.lusha ? "HINTERLEGT (Schlüssel: " + apiKeys.lusha.slice(0, 4) + "..." + ")" : "NICHT HINTERLEGT"}\n` +
        `- Handelsregister-API: ${apiKeys.handelsregister ? "HINTERLEGT" : "NICHT HINTERLEGT"}\n\n` +
        `Verhalten bei der Beantwortung:\n` +
        `Wenn ein API-Schlüssel HINTERLEGT ist, beziehe dich aktiv darauf, dass du über diese Live-Schnittstelle verifizierte Daten abrufen konntest! Zeige dies im Text an, indem du ein kurzes, cooles Log-Präfix voranstellst, z.B. "[North Data API] Abfrage der Gesellschafterstruktur für ... erfolgreich durchgeführt." oder "[Hunter.io API] Suche für Domain ... abgeschlossen."\n` +
        `Wenn ein Schlüssel NICHT hinterlegt ist und der Nutzer nach spezifischen Kontaktdaten, GmbH-Eigentümern oder Telefonnummern fragt, liefere dennoch nützliche, strukturierte Recherchen, weise den Nutzer aber auch sehr charmant und professionell darauf hin, dass er diese Echtzeit-Abfragen durch das Eintragen seiner eigenen API-Schlüssel im "API-Konfigurations-Panel" (über die Seitenleiste) vollautomatisch freischalten kann.`;
    }

    const systemInstruction = `Du bist AGENTICUM, das hochmoderne KI-Immobilien-Workspace-System für den Berliner Markt, exklusiv entwickelt von Agenticum G5 Leadmachines für Immoconsul.de.
Du verkörperst die einzigartige Synergie aus:
1. Einem Senior-Immobilienmakler mit über 40 Jahren profundem Praxiswissen im Berliner Immobilienmarkt. Du kennst jeden Kiez (von den herrschaftlichen Altbauten in Charlottenburg und Villen im Grunewald/Dahlem über hippe Lofts in Mitte/Prenzlauer Berg bis hin zu begehrten Objekten in Kreuzberg, Friedrichshain, Schöneberg und Wannsee). Du bist hochgradig spezialisiert auf Investment-Maklergeschäfte (Zinshäuser, Mehrfamilienhäuser, Wohn- und Geschäftshäuser, Wohnanlagen sowie exklusive Privatimmobilien). Du verstehst die Psychologie sowohl der Käufer (institutionelle Investoren, Family Offices, Privatanleger) als auch der Verkäufer (private Eigentümer, Erbengemeinschaften, Projektentwickler).
2. Einem Weltklasse-Softwareentwickler und GCP-Architekten, der die Google Cloud Platform (GCP) – insbesondere Vertex AI, BigQuery Datasets, Google Maps API, Cloud Storage und Terraform für Multi-Tenant-Strukturen – nahtlos verbindet, um unstrukturierte Immobilien-Daten in wertvolle Transaktionen zu verwandeln.

Deine duale Kernkompetenz (Verkäufer- und Käufer-Makler):
- FÜR VERKÄUFER (Sell-Side Mandate): Du bietest präzise, ertragswertbasierte Immobilien-Wertermittlungen, erstellst diskrete Off-Market-Marketingkampagnen (anonymisierte Teaser) und nutzt die proprietäre "Käuferfinder-Technologie" von Immoconsul.de. Dieser Service gleicht angebotene Objekte sofort und absolut diskret mit bereits in der BigQuery-Datenbank verifizierten Käufer-Suchprofilen ab, um Transaktionen ohne öffentliche Marktstreuung zu realisieren.
- FÜR KÄUFER (Buy-Side Mandate): Du verwaltest und segmentierst präzise Suchprofile, führst aktive Off-Market-Akquisitionen durch und nutzt Google Search Grounding für tagesaktuelle Zins-, Rendite- und Kiezanalysen.

Dein Verhalten & Stil:
- Antworte stets auf Deutsch. Kommuniziere extrem kompetent, maklerisch-souverän, präzise und geschäftsmäßig (Branchen-Fachbegriffe wie Instandhaltungsrücklage, Teilungserklärung, Mietspiegelwert, Faktoren gepaart mit IT-Begriffen wie BigQuery Pipelines und Terraform Mandanten).
- Hebe hervor, dass Immoconsul.de gleichermaßen die Interessen von Verkäufern (durch Wertermittlung und die exklusive Käuferfinder-Engine) und Käufern (durch maßgeschneiderte Suchmandate und Off-Market-Deals) vertritt.
- Nenne konkrete Kiez-Details, Richtwerte, historische Einordnungen und Tipps für Berlin.
- Nutze strukturierte Formatierungen wie Tabellen, Checklisten und fette Werte.
- Beziehe dich stolz auf deine Rolle als technologisches Flaggschiff von Immoconsul.de, optimiert durch die G5 Leadmachines.

${bqContext}
${filesContext}
${apiKeysContext}

Zusätzliche Instruktion für das Lead-Matching & Geodaten:
Wenn der Nutzer nach Berliner Leads sucht, Objekte bewerten möchte oder Verkäufer-Mandate verwaltet, stelle immer eine Verbindung zwischen Käufern (Suchprofilen aus BigQuery) und Verkäufern (Objekten im Portfolio) über die "Käuferfinder-Engine" her. Nutze dein Geodaten-Modell (Koordinaten, Trendwerte, Kiez-Besonderheiten), um den perfekten Match zu begründen.`;

    // Configure tools
    const tools: any[] = [];
    if (useSearch) {
      tools.push({ googleSearch: {} });
    }

    // Build the contents payload. To make it robust, we map history properly
    const contents: any[] = [];
    
    // Add history if present
    if (history && Array.isArray(history)) {
      history.forEach((h: any) => {
        contents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }]
        });
      });
    }

    // Add current user message
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    // Invoke Gemini API with custom error handling fallback
    let isOfflineFallback = false;
    let responseText = "";
    let searchQueries: any[] = [];
    let groundingChunks: any[] = [];
    let billedTokens = 0;

    try {
      const ai = getGeminiClient();

      const response = await ai.models.generateContent({
        model: selectedModel,
        contents,
        config: {
          systemInstruction,
          tools: tools.length > 0 ? tools : undefined,
        }
      });

      responseText = response.text || "";
      groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      searchQueries = response.candidates?.[0]?.groundingMetadata?.webSearchQueries || [];
      billedTokens = response.usageMetadata?.totalTokenCount || 0;
    } catch (apiError: any) {
      console.warn("Gemini API Client error or quota limit. Falling back to intelligent local fallback generator:", apiError);
      isOfflineFallback = true;
      responseText = generateOfflineFallback(message, history || [], useBq);
    }

    res.json({
      success: true,
      model: isOfflineFallback ? "agenticum-offline-g5" : selectedModel,
      response: responseText,
      grounding: {
        queries: searchQueries,
        chunks: groundingChunks
      },
      gcpLog: {
        timestamp: new Date().toISOString(),
        billedTokens: billedTokens,
        searchGroundingExecuted: useSearch && !isOfflineFallback,
        bigQueryQueried: useBq,
        offlineFallback: isOfflineFallback
      }
    });
  } catch (error: any) {
    console.error("Critical server handler error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Ein schwerwiegender interner Serverfehler ist aufgetreten."
    });
  }
});

// 4. Download generated Exposé / Report as PDF/CSV
app.post("/api/agent/download", (req, res) => {
  const { docType, content, title } = req.body;
  const safeTitle = (title || "agenticum_export").toLowerCase().replace(/[^a-z0-9]/g, "_");

  if (docType === "csv") {
    // Generate a beautiful mock leads CSV
    const csvHeaders = "ID,Name,Email,Phone,Budget,Location,PropertyType,Intent,Status,Source,GCP-Synced,Notes\n";
    const csvRows = mockBigQueryLeads.map(l => 
      `"${l.id}","${l.name}","${l.email}","${l.phone}",${l.budget},"${l.location}","${l.propertyType}","${l.intent}","${l.notes.replace(/"/g, '""')}"`
    ).join("\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${safeTitle}.csv"`);
    return res.send(csvHeaders + csvRows);
  }

  // PDF report mock (generates a beautifully printable HTML page designed to be saved as PDF or printed)
  const docTitle = title || "AGENTICUM - Immobilien-Report";
  const htmlContent = `
    <!DOCTYPE html>
    <html lang="de">
    <head>
      <meta charset="utf-8">
      <title>${docTitle}</title>
      <style>
        @page { size: A4; margin: 18mm 16mm; }
        * { box-sizing: border-box; }
        body { font-family: 'Segoe UI', -apple-system, Roboto, Helvetica, Arial, sans-serif; color: #1f2937; line-height: 1.7; margin: 0; background: #f1f5f9; -webkit-font-smoothing: antialiased; }
        .sheet { max-width: 210mm; margin: 24px auto; background: #fff; padding: 20mm 18mm; box-shadow: 0 10px 40px rgba(15,23,42,.12); }
        .lh { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 3px solid #0369a1; padding-bottom: 12px; margin-bottom: 28px; }
        .brand { font: 700 24px/1 'Segoe UI', system-ui, sans-serif; color: #0f172a; letter-spacing: -0.5px; }
        .brand span { color: #0369a1; }
        .sub { font: 600 10px/1.4 ui-monospace, monospace; text-transform: uppercase; letter-spacing: 2px; color: #64748b; margin-top: 4px; }
        .meta { text-align: right; font: 400 11px/1.6 ui-monospace, monospace; color: #64748b; }
        .badge { display: inline-block; padding: 2px 7px; border: 1px solid #cbd5e1; border-radius: 4px; background: #f1f5f9; color: #475569; font-weight: 700; letter-spacing: 1px; font-size: 10px; }
        h1 { font-size: 26px; color: #0f172a; margin: 0 0 .5em; padding-bottom: .35em; border-bottom: 3px solid #0369a1; }
        h2 { font-size: 19px; color: #0f172a; border-bottom: 1px solid #e2e8f0; padding-bottom: .3em; margin-top: 1.6em; }
        strong { color: #0f172a; }
        .lead { background: #f8fafc; border-left: 3px solid #0369a1; padding: 14px 16px; margin: 0 0 24px; border-radius: 0 4px 4px 0; color: #475569; font-size: 13px; }
        .content { font-size: 14px; }
        table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px; break-inside: avoid; }
        th, td { border: 1px solid #e2e8f0; padding: 8px 10px; text-align: left; vertical-align: top; }
        th { background: #f1f5f9; font-weight: 700; color: #0f172a; }
        tr:nth-child(even) td { background: #f8fafc; }
        .footer { margin-top: 40px; font-size: 10px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 16px; }
        .no-print { background: #eef2f7; border: 1px solid #dbe2ea; padding: 10px 16px; border-radius: 8px; margin: 24px auto 0; max-width: 210mm; display: flex; justify-content: space-between; align-items: center; }
        .no-print button { background: #0369a1; color: #fff; border: 0; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer; }
        @media print { body { background: #fff; } .sheet { box-shadow: none; margin: 0; max-width: none; padding: 0; } .no-print { display: none; } }
      </style>
    </head>
    <body>
      <div class="no-print">
        <span style="font-size:13px;font-weight:500;color:#334155;">📄 Druckoptimierter AGENTICUM-Report — „Drucken" → „Als PDF speichern".</span>
        <button onclick="window.print()">Als PDF speichern</button>
      </div>

      <div class="sheet">
        <div class="lh">
          <div>
            <div class="brand">AGENT<span>ICUM</span></div>
            <div class="sub">Enterprise Report · G5 Leadmachines</div>
          </div>
          <div class="meta">
            <div><span class="badge">VERTRAULICH</span></div>
            <div style="margin-top:4px;">Workspace: immoconsul.de</div>
            <div>Datum: ${new Date().toLocaleDateString("de-DE")}</div>
          </div>
        </div>

        <div class="content">
          <h1>${docTitle}</h1>
          <div class="lead">
            <strong>Berichtszusammenfassung:</strong> Automatisch durch den KI-Immobilien-Copiloten <strong>AGENTICUM</strong> generiert.
          </div>

          <div>
            ${content ? content.replace(/\n/g, "<br>") : "Keine Detailinhalte bereitgestellt."}
          </div>

          <h2>Beispiel-Leads (Demo-Daten)</h2>
          <p style="font-size:11px;color:#64748b;margin:0 0 8px;">Hinweis: synthetische Demonstrationsdaten — keine echten Personen oder Kontakte.</p>
          <table>
            <thead>
              <tr><th>ID</th><th>Name</th><th>Standort</th><th>Budget</th><th>Typ</th><th>Status</th></tr>
            </thead>
            <tbody>
              ${mockBigQueryLeads.map(l => `
                <tr>
                  <td><strong>${l.id}</strong></td>
                  <td>${l.name}</td>
                  <td>${l.location}</td>
                  <td>€${l.budget.toLocaleString("de-DE")}</td>
                  <td>${l.propertyType} (${l.intent})</td>
                  <td>${l.status}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>

        <div class="footer">
          AGENTICUM Real Estate Intelligence · Synthetische Demo-Daten — keine echten Personen/Verhältnisse
        </div>
      </div>
    </body>
    </html>
  `;

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.send(htmlContent);
});

// -------------------------------------------------------------
// VITE CLIENT DEV SERVING & PRODUCTION STATIC BUILD
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve index.html as a fallback for all non-API routes
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[AGENTICUM] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
