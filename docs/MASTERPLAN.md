# AGENTICUM — Masterplan & Bauplan

> Stand: 2026-07-22 · Sprache: Deutsch · Status: lebendes Dokument (wird phasenweise fortgeschrieben)
>
> Dieses Dokument ist die verbindliche Grundlage für die Weiterentwicklung. Es hält fest:
> **wer wir sind**, **wo wir wirklich stehen (ehrlich)**, **wohin wir wollen** und **in welcher Reihenfolge wir bauen**.

---

## 0. Leitplanken & Prinzipien (nicht verhandelbar)

Diese Punkte stammen direkt aus den Vorgaben und stehen über allen Einzelentscheidungen:

1. **Agenticum ist das Produkt.** Agenticum (G5 Leadmachines) ist die Software / das Interface / die Plattform.
2. **Immoconsul.de ist ein Mandant, kein Eigentümer der Marke.** Es wird **kein** White-Label, **keine** Corporate Identity und **kein** Branding für Immoconsul (oder irgendjemanden) eingebaut, **bevor** ein konkreter Auftrag dafür vorliegt. Bis dahin sprechen alle Default-Texte/Logos von **Agenticum**, Immoconsul erscheint nur als aktiver Beispiel-Tenant.
3. **Design-Sprache bleibt: GitHub Enterprise + VS Code.** Dunkel, kontrastreich, informationsdicht, Monospace-Akzente, Panels/Tabs/Terminal-Ästhetik. Kein „helles Makler-Prestige-Theme" (früherer Gemini-Vorschlag wurde verworfen).
4. **Das Interface selbst ist ein Produkt — nicht nur die Tools darin.** Ziel ist ein **Betriebssystem für Makler** (Agenticum OS): Der User soll darüber *managen*, nicht nur *chatten* — Dateien nach Google Workspace schicken, aus Drive holen, ein CRM bedienen, Module bedienen, Output in einem Viewer sehen/konvertieren.
5. **Alles wächst phasenweise.** Ein Modul/Tool ist nie „fertig" — es wird stetig ausgebaut (mehr Funktionen, mehr Formate, bessere Outputs). Genauso das Interface selbst (eigene Werkzeuge: Viewer, Fenster-Manager, Panel-System) und der Agent (Gemini-Modelle, Output-Formate, Werkzeuge des Copiloten). Die „Stadt" wird Straße für Straße gebaut, nicht auf einen Schlag.
6. **100 % Ehrlichkeit bei Daten.** Erfundene/simulierte Daten (Namen, Telefonnummern, E-Mails, HRB-Nummern, Eigentümer) werden **niemals** als echt ausgegeben. Jeder Mock/Demo-Datensatz ist im UI **sichtbar als solcher gekennzeichnet**. Echte Personen-/Firmendaten kommen ausschließlich aus echten APIs mit korrekter Rechtsgrundlage (siehe §5).

---

## 1. Was ist Agenticum? (Produktdefinition)

**Agenticum** = ein Enterprise-Workspace / „Makler-Betriebssystem" für den Immobilienmarkt (Startfokus Berlin).
Es verbindet:
- einen **agentischen Copiloten** (Brain = Google Gemini) mit
- **Live-Recherche** (Google Search Grounding) und
- **Fachdaten-Schnittstellen** (Handelsregister-/B2B-/Kontakt-APIs — via eigene API-Keys des Users) und
- einem **Arbeitsplatz** (Viewer/DMS, CRM, GIS, SQL-Hub), in dem der Output nicht nur entsteht, sondern **gesichtet, bearbeitet, exportiert und in die Cloud synchronisiert** wird.

Kernnutzen für den Makler: Die **Vorarbeit** (Recherche, Aufbereitung, Dokumentation, Pipeline-Pflege) läuft automatisiert im Hintergrund, statt manuell über 5 Websites + PDFs.

### Referenz: So sieht ein echtes Immobilienunternehmen aus (Abgleichsmaßstab)
| Abteilung | Aufgabe | Klassische Tools | Agenticum-Modul (Ziel) |
|---|---|---|---|
| Akquise / Einkauf (Sell-Side) | Eigentümer finden, Kaltakquise, Ersteinschätzung | Register, Geoportale, Telefon | Deep-Research-Agent + Enrichment |
| Vertrieb / Vermarktung (Buy-Side) | Käufer-Matching, Exposés, Besichtigungen | onOffice, FlowFact, Propstack, ImmoScout | CRM-Pipeline + Käuferfinder + Exposé-Generator |
| Analyse / Research / Wertermittlung | Bewertung (Ertragswert/Sachwert/Vergleich) | Sprengnetter, LORA, Excel | Wertermittlungs-Rechner + Marktanalyse |
| Property / Asset Management | Bestände, Mieten, Verträge | Hausverwaltungssoftware | (spätere Phase) Bestands-Modul |
| Backoffice / Compliance | GwG-Prüfung, Notar, Datenraum | Drooms u. a. VDR | DMS/Viewer + Datenraum |

---

## 2. Ehrlicher IST-Zustand (Code-Audit, 2026-07-22)

> Wichtig: Frühere Session-Zusammenfassungen haben viel als „voll funktionsfähig" bezeichnet, was in Wahrheit **UI-Simulation** ist. Hier die überprüfte Realität aus dem Quellcode.

### 2.1 Tech-Stack
- **Frontend:** React 19 + TypeScript, Vite 6, Tailwind CSS v4, `lucide-react`, `react-markdown`, `motion`.
- **Backend:** Express (`server.ts`), Port 3000, bindet **echt** die Gemini-API (`@google/genai`) ein.
- **Start:** `npm run dev` (via `tsx server.ts`, Vite im Middleware-Modus). `.env` braucht `GEMINI_API_KEY` (aktuell Platzhalter → Offline-Fallback aktiv).

### 2.2 Was wirklich funktioniert
- ✅ **Gemini-Chat** inkl. optionalem **Google Search Grounding** (`tools: [{googleSearch:{}}]`) — echt, sobald ein gültiger Key gesetzt ist.
- ✅ **Offline-Fallback** bei fehlendem/erschöpftem Key (HTTP 429): liefert vordefinierte, thematisch passende Texte statt Absturz.
- ✅ **Datei-Upload** in den Chat-Kontext (Text wird ausgelesen, in den Prompt injiziert; Limit 50 MB Body).
- ✅ **Export**: CSV (Mock-Leads) und „PDF" (tatsächlich eine druckoptimierte HTML-Seite mit `window.print()`).
- ✅ **Navigation** zwischen 6 Modulen; Sidebar ein-/ausklappbar (`w-64` ↔ `w-16`).

### 2.3 Was nur SIMULIERT ist (kritisch zu wissen)
- ⚠️ **„GCP / BigQuery / Vertex AI / Cloud Storage"** — reine Kulisse. Die „BigQuery-Leads" sind **7 hartcodierte Objekte** in `server.ts` (`mockBigQueryLeads`).
- ⚠️ **„North Data / Hunter.io / Lusha / Handelsregister"** — die API-Keys werden in `localStorage` gespeichert und an den Server geschickt, aber **kein einziger dieser Dienste wird tatsächlich aufgerufen**. Der Server erwähnt sie nur im Prompt-Text; die „Live-Abfrage"-Logzeilen sind vom Modell erfundene Deko.
- ⚠️ **„Google Drive Sync", „SQL-Terminal", „Verbindung testen"** — animierte `setTimeout`-Konsolen ohne echte Backends.
- ⚠️ **Die „Residenzstraße 9"-Recherche** (Thomas Brandt, Annette Schiller, HRB 198292 B, Telefon/E-Mail, 8 Portfolio-Objekte) ist **zu 100 % erfunden** (`workspaceDocuments.ts` + Fallback in `server.ts`). Rechtlicher Grund: Grundbuch ist in DE nicht öffentlich (§ 12 GBO), private Kontaktdaten sind DSGVO-geschützt. **Diese Daten dürfen nie als echt präsentiert werden.**

### 2.4 Technische Schulden (die uns beim Wachsen ausbremsen)
1. **Monolith:** `ChatPanel.tsx` ist **2192 Zeilen / 116 KB** und enthält *alle* Views (maps, leads, documents, crm, settings, chat) als inline-`if`-Blöcke. Nicht wartbar, nicht erweiterbar.
2. **Scrollbars kaputt:** Es werden Klassen `scrollbar-thin` / `scrollbar-none` benutzt, aber `index.css` ist nur `@import "tailwindcss";` — **kein** Scrollbar-Plugin, **kein** `::-webkit-scrollbar`-CSS. Die Klassen sind **wirkungslos** → überall Default-Browser-Scrollbalken. (Das ist die vom User bemängelte „Schrott-Scrollbalken"-Ursache.)
3. **Layout starr:** Split ist hart auf `lg:w-[52%]` / `flex-1` (48 %) verdrahtet. **Nicht** resizable, **nicht** einklappbar (außer die Haupt-Sidebar). Unter `lg` wird per `hidden lg:flex` umgeschaltet.
4. **Kein Fenster-/Panel-Manager.** Module können nicht in eigene Fenster, nicht andocken, nicht frei angeordnet werden.
5. **Keine Persistenz.** Kein DB-Layer; State nur in React + `localStorage`. Nach Reload ist alles weg (außer API-Keys).
6. **Kein Test / kein Lint-Gate / keine CI.** Nur `tsc --noEmit` als „lint".
7. **Design-Tokens ad hoc.** Farbwerte (`#0d1117`, `#30363d`, `#58a6ff` …) sind hunderte Male hart im JSX verstreut, statt zentral als Tokens.

---

## 3. Zielarchitektur (SOLL): „Agenticum OS"

Das Interface bekommt eine **Workbench-Shell** (Vorbild VS Code / GitHub Enterprise), in die Module als austauschbare „Apps" eingehängt werden.

```
┌──────────────────────────────────────────────────────────────┐
│  Titlebar / Command Bar  (Tenant-Umschalter, Global Search)   │
├───────┬──────────────────────────────────────────────┬───────┤
│ Activity│           Workbench (Panel-Grid)           │ Copilot│
│  Bar   │   ┌────────────┐  ┌────────────┐            │ Dock   │
│ (Module│   │ Modul A    │  │ Modul B    │  resizable │ (Chat, │
│ Icons) │   │ (GIS/CRM/  │∥ │ (Viewer/   │  & dock-   │ dockbar│
│        │   │  Leads/SQL)│  │  DMS)      │  bar       │ /float)│
│        │   └────────────┘  └────────────┘            │        │
├───────┴──────────────────────────────────────────────┴───────┤
│  Statusbar (Modell, Tokens, GCP-Knoten, Sync-Status, Errors)  │
└──────────────────────────────────────────────────────────────┘
```

### 3.1 Interface-eigene Werkzeuge (die „Stadt-Infrastruktur")
Der User braucht Tools — **das Interface aber auch**. Diese Kern-Systeme gehören Agenticum selbst:

- **Panel-/Layout-Manager**: Panels resizable (Splitter-Drag), einklappbar, min/max-Breite, Layout wird persistiert.
- **Window-/Fenster-Manager**: Module optional als eigene Fenster (Tabs → „In neuem Fenster öffnen"), mit Tiling/Float, Fokus-Management, Minimieren/Maximieren, Wiederherstellen. (Umsetzung intern als „MDI innerhalb der App"; optional später echte Browser-Fenster via `window.open` + BroadcastChannel-Sync.)
- **Globales Scrollbar-System**: einheitliche, schlanke, thematisierte Scrollbars (`::-webkit-scrollbar` + Firefox `scrollbar-*`), als eine zentrale CSS-Schicht.
- **Design-Token-System**: zentrale CSS-Variablen (`--bg`, `--border`, `--accent` …) statt Hex-Streuung; Basis für spätere Theming-/White-Label-Fähigkeit (die aber erst auf Auftrag aktiviert wird).
- **Viewer (VS-Code-artig)**: rendert MD & HTML, zeigt Raw-Code, konvertiert nach PDF, mit Tabs, Suche, Export. Wird zum universellen Output-Fenster aller Agenten.
- **Command Palette** (`Strg/Cmd+K`): Module öffnen, Aktionen ausführen, Agenten-Workflows starten.
- **Notification/Toast-System** & **Statusbar** für Hintergrund-Jobs (Recherche läuft, Sync läuft …).

### 3.2 Modul-System
Jedes Modul = eigenständige, lazy-geladene Komponente mit klarer Contract-Schnittstelle (`id`, `title`, `icon`, `render()`, optional `commands`, `panels`). Neue Module werden registriert, nicht in den Monolithen einoperiert.

Aktuelle Module (aus Monolith zu extrahieren): `chat` (Copilot), `maps` (GIS), `leads` (BigQuery-Hub), `documents` (DMS/Viewer), `crm` (Pipeline), `settings` (API-Konfig).

### 3.3 Agent-System
- **Modell-Router**: auswählbare Gemini-Modelle; sauberer Fallback; später Multi-Step-Agenten (Recherche-Workflow §5).
- **Tool-Calling**: Der Copilot ruft interne Interface-Aktionen auf (Datei im Viewer öffnen, CRM-Deal anlegen, Export starten) — nicht nur Text.
- **Output-Formate**: MD, HTML, PDF, CSV, später DOCX/Sheets; strukturierte „Dossier"-Templates.

---

## 4. Datenmodell & Persistenz (Zielbild)
Um vom „State verpufft nach Reload" wegzukommen:
- **Phase-nah:** IndexedDB/`localStorage`-Abstraktion für Layout, Deals, Dokumente, Keys.
- **Später:** echtes Backend (z. B. Firestore/Postgres) + Auth, Multi-Tenant (Agenticum betreibt mehrere Mandanten wie Immoconsul).
- **Kernentitäten:** `Lead/Deal`, `Property (Objekt)`, `Contact`, `Document`, `ResearchDossier`, `Tenant`, `ApiCredential`.

---

## 5. API- & Recherche-Strategie (aus der Analyse destilliert)

### 5.1 Ehrliche Datenrealität (Deutschland)
- **Grundbuch nicht öffentlich** (§ 12 GBO): kein legaler API-Knopf „Adresse → privater Eigentümer + Handynummer".
- **DSGVO**: private Kontaktdaten nicht frei abrufbar.
- **Erfolgsquote der Automatisierung hängt an der Eigentümerstruktur:**
  - Gehört das Objekt einer **Firma** (GmbH/KG/AG/Holding/GbR) → **~100 %** über Register + B2B-Enrichment machbar.
  - Gehört es einer **Privatperson** → **sehr gering** automatisierbar; nur Grounding-Spurensuche + der halbautomatische „Dokumenten-Drop" (User lädt offiziell beschafften Grundbuchauszug hoch → OCR/Gemini extrahiert).

### 5.2 Rolle von Google Search Grounding
Grounding ≠ Recherche-Allheilmittel. Gut für: aktuelle Gesetze (GEG), Marktdaten, Kiez-Preise, öffentliche Firmen-Websites/Impressum. **Nicht** für: geschützte Register (Login/Paywall), Grundbuch, private Kontaktdaten, Firmenverflechtungen.

### 5.3 Welche APIs wir brauchen (Hybrid-Pipeline)
| Zahnrad | Anbieter (Optionen) | Aufgabe | Abrechnung |
|---|---|---|---|
| 1. Adresse/Geo/Gewerbe | **Google Places/Maps API** | Adresse verifizieren, Gewerbe an Adresse finden | ~0,005 €/Abfrage (200 $ Gratis-Guthaben/Monat) |
| 2. Web-Suche programmatisch | **SerpAPI / ValueSerp** (oder Gemini Grounding) | Impressum/Artikel/Firmennamen zur Adresse | ~0,01 €/Suche; Gratis-Kontingent |
| 3. Firmen-/Registerstruktur | **North Data API** (Alternativen: OffeneRegister, handelsregister-api.de) | GmbH, HRB, Geschäftsführer, Verflechtungen | Abo + Cent/Treffer; North Data API-Tarif teuer (Grundgebühr) |
| 4. Kontakt-Enrichment | **Hunter.io / Apollo.io / Lusha** | verifizierte geschäftl. E-Mail + Direktwahl | Abo mit Inklusiv-Credits; Free-Tier vorhanden |
| 5. KI-Strukturierung | **Gemini (Flash)** | Rohdaten → sauberes Dossier | Bruchteile von Cent |

**Abo vs. API — die zwei Modelle (wichtig für den User):**
- **Inklusiv-Credit-Modell** (Hunter.io, SerpAPI, Apollo): Monats-Abo enthält Kontingent; API nutzt dieselben Credits — **keine Doppelkosten**.
- **Enterprise-Schloss-Modell** (North Data): Browser-Abo (49/89 €) erlaubt **keinen** API-Zugriff; dafür separater, teurer Entwickler-Tarif nötig.

### 5.4 Realistische Kosten pro Recherche
- **Günstig-Pfad** (nur Grounding/SerpAPI + Hunter Free-Tier): **< 0,10 €/Objekt**.
- **Voll-Pfad** (inkl. North Data GmbH-Lookup + Kontakt-Reveal): **~0,35–0,60 €/Objekt**.
- Rechenbeispiel: 100 Objekte/Monat ≈ 10–40 €; 1000/Monat ≈ 100–400 €.
- **Makler-Hack:** kostenpflichtige APIs erst triggern, wenn Grounding eine echte **Firmen**struktur erkennt → spart bis ~75 %.

### 5.5 Zielworkflow „Erstkontakt-Recherche"
```
[User-Prompt: „Erstkontakt Residenzstraße 9, 13409 Berlin"]
   → 1. Places/Maps: Adresse + Gewerbe verifizieren
   → 2. Grounding/SerpAPI: Web nach Eigentümer/Verwaltung/GmbH
   → Verzweigung:
        • Firma erkannt → 3. North Data (GmbH, GF) → 4. Hunter/Apollo (Mail/Tel)
        • Privatperson  → Grounding-Spuren + „Dokumenten-Drop"-Pfad (Upload → OCR)
   → 5. Gemini: Dossier rendern → Viewer (DMS) + CRM-Deal automatisch anlegen
```
Alle nicht-verifizierten Angaben werden im Dossier **klar als „unbestätigt/Schätzung" markiert**.

---

## 6. Roadmap (phasenweise)

> Reihenfolge nach Prinzip „erst Fundament, dann Stockwerke". Jede Phase ist lieferbar und testbar.

### Phase 0 — Fundament & UX-Shell  ← **ABGESCHLOSSEN** ✅ 2026-07-22
Ziel: Das Interface „bedienbar wie ein Monitor-Arbeitsplatz" machen + technische Basis fürs Wachsen.
- [x] **Globales Scrollbar-System** (zentrale CSS-Schicht in `src/index.css`, thematisiert, schlank; behebt die zuvor wirkungslosen `scrollbar-thin/none`-Klassen).
- [x] **Design-Token-Layer** (CSS-Variablen `--ag-*` in `src/index.css`; Hex-Migration läuft schrittweise).
- [x] **Resizable/collapsible Modul-Panel**: Modul-Panel ↔ Copilot-Chat per Splitter (20–80 %) ziehen und ein-/ausklappen; Breite + Collapse-Status in `localStorage`. (verifiziert: Drag → 35 %, Collapse → 0 px)
- [x] **Copilot-Chat selbst einklappbar**: rechter Chat-Bereich per Pfeil-Button ein-/ausklappbar (Header-Button + Ausklapp-Leiste); Modul füllt dann 100 %; Status persistiert. (verifiziert)
- [x] **Markdown-Styling** des Copilot-Outputs (Tabellen/Headings/Code/Listen) tokengestützt.
- [x] **Fenster-/Panel-Manager (v1)** in `src/shell/WindowManager.tsx`: Modul als schwebendes Fenster öffnen (Header-Button ⧉), Titelleiste + Drag, Fokus/Z-Order, Minimieren (→ Taskleiste), Maximieren/Wiederherstellen, Schließen. (voller Lebenszyklus im Browser verifiziert)
- [x] **Monolith zerlegt**: `ChatPanel.tsx` von **2192 → ~1010 Z.**; alle 5 Views ausgelagert nach `src/modules/{Maps,Leads,Documents,Crm,Settings}Module.tsx`, geteilter State über `src/modules/ModuleContext.tsx`. (tsc grün, alle Views rendern)

**Offene Tech-Debt aus Phase 0** (in Folgephasen):
- [x] ~~`ModuleContext`-Value `any`-typisiert~~ → **erledigt** 2026-07-22: voll typisierte `ModuleContextValue`-Schnittstelle; Domänen-Typen (`Deal`, `SellerProperty`, `DistrictDetails`, `ModelOption`, `ChatMacro`) in `types.ts`. Typ-Netz verifiziert (Tippfehler = Compile-Fehler).
- [x] ~~Chat-Body noch in `ChatPanel.tsx`~~ → **erledigt** 2026-07-22: Chat-Body (Header, Nachrichten-Feed, Eingabe-Deck) nach `modules/ChatModule.tsx` ausgelagert. **ChatPanel ist jetzt reine Shell** (State + Provider + Layout/Splitter + WindowLayer), ~787 Z. (von ursprünglich 2192). Chat/Senden/Auto-Archiv/Fenster/Einklappen im Browser verifiziert.
- Design-Tokens: verstreute Hex-Werte im JSX weiter auf `--ag-*` migrieren.
- Fenster-Manager v2: Resize der Fenster per Ecke, Snap/Tiling, „aus Activity-Bar direkt als Fenster öffnen".

### Phase 1 — Viewer/DMS als echtes Output-Zentrum  ← **IN ARBEIT**
- [x] **Professionelle Druckansicht** (`.ag-paper`): dunkle Tinte auf weißem Papier, saubere Typografie-Hierarchie, Letterhead. ✅ 2026-07-22
- [x] **Echter PDF-Export**: natives Druckfenster mit `.ag-paper` + `@page A4` → „Als PDF speichern" liefert pixelgenaues PDF (dependency-frei). ✅ 2026-07-22
- [x] **Kennzeichnung „Demo-Daten"** sichtbar im DMS-Viewer (Badge) + Hinweis in exportierten PDFs. ✅ 2026-07-22
- [x] **Server-Export** (`/api/agent/download`) auf dieselbe `.ag-paper`-Typografie angeglichen (Letterhead, VERTRAULICH, A4-Druck-CSS). ✅ 2026-07-22
- [x] **Bugfix**: Modul→Chat-Aktionen (In Chat übernehmen, KI-Audit, Wertermittlung/Exposé, CRM-Aktionen) machen den Chat sichtbar (`revealChat`: klappt aus / wechselt auf schmalen Screens zur Chat-Ansicht). ✅ 2026-07-22
- [x] **Agenten-Output → automatisch ins DMS**: berichtsartige Copilot-Antworten werden als Dokument abgelegt (Explorer-Gruppe „ki-generierte_berichte"), Chip „Im DMS · Öffnen" an der Nachricht, sofort im Viewer + PDF-fähig. ✅ 2026-07-22
- [x] **Persistenz-Schicht** (`src/lib/persist.ts`): robuster `localStorage`-Helfer + `usePersistentState`-Hook + zentrale `STORAGE_KEYS`. Generierte DMS-Dokumente **und** CRM-Deals überleben jetzt einen Reload (per Reload verifiziert). ✅ 2026-07-22
- [ ] Viewer-Funktionen: In-Dokument-Suche, mehr Formate, Zoom.
- [ ] (Optional) Layout-Keys (`panel_*`) auf `usePersistentState` vereinheitlichen; echte Backend-Persistenz bleibt Phase 4/6.

### Phase 2 — CRM-Pipeline verhärten  ← **IN ARBEIT**
- [x] **Kanban-Persistenz** (CRM-Deals überleben Reload). ✅ 2026-07-22
- [x] **Objekt↔Käufer-Matching (Käuferfinder)** — deterministische, **erklärbare** Engine `src/lib/matching.ts` (Lage 45 / Budget 35 / Objekttyp 20; Threshold 40). Im Leads-Modul: Match-Zähler je Verkäufer-Mandat, „Käufer matchen" zeigt bewertete Käufer mit Score-Badge (%/Tier) + Begründungs-Chips, nach Score sortiert. ✅ 2026-07-22 (verifiziert: Königsallee 42 → 85 % Exzellent / 55 % Passend)
- [ ] Deal-Historie/Notizen erweitern; Match-Ergebnis direkt als CRM-Deal/Aufgabe an den Copilot übergeben.
- [ ] (Optional) echte HubSpot-API-Anbindung als Modul.

### Phase 3 — Echte Recherche-Pipeline (§5)
- API-Konfig-Panel → echte Calls (Places, SerpAPI, North Data, Hunter) mit Kosten-/Kontingent-Anzeige.
- Multi-Step-Agent + „Dokumenten-Drop"/OCR-Pfad.
- Kosten-Guard (Firmen-Trigger vor teuren APIs).

### Phase 4 — Google Workspace / Drive echt
- OAuth, Datei aus Drive holen / nach Drive schreiben, Sheets-Export der Pipeline.

### Phase 5 — Wertermittlung & GIS ausbauen
- Interaktiver Ertragswert-Rechner (Frontend-Mathematik + PDF-Zertifikat).
- GIS mit echten Geodaten-Layern statt statischer Kiez-Tabellen.

### Phase 6 — Plattform-Reife
- Backend + Auth + Multi-Tenant (Agenticum betreibt mehrere Mandanten), Rollen/Rechte, CI/Tests, erst **jetzt** optionales White-Label **auf Auftrag**.

---

## 7. Arbeitsweise (wie wir zusammen bauen)
- Jede Phase: kleiner, testbarer Schritt → im echten Browser verifizieren → dann weiter.
- Refactor vor Feature, wenn der Monolith blockiert.
- Ehrliche Kennzeichnung von Simulation vs. Echtdaten in **jedem** neuen Feature.
- Dieses Dokument wird nach jeder Phase aktualisiert (IST-Zustand + abgehakte Punkte).

---

## Anhang A — Dateistruktur (IST)
```
agenticum/
  server.ts                    # Express + Gemini + Mock-Leads + Offline-Fallback + Export
  index.html · main.tsx · index.css (@import tailwindcss)
  vite.config.ts               # HMR via DISABLE_HMR gesteuert
  src/
    App.tsx                    # State-Root, Views, API-Calls
    types.ts                   # Message, RealEstateLead, UploadedFile, AgentStatus
    data/workspaceDocuments.ts # Demo-Dossiers (u.a. erfundene Residenzstraße 9)
    components/
      NavigationSidebar.tsx    # linke Aktivitätsleiste (6 Module)
      ChatPanel.tsx            # 2192-Zeilen-Monolith: ALLE Views + Chat
```

## Anhang B — Ziel-Dateistruktur (SOLL, ab Phase 0)
```
src/
  shell/        # Workbench, PanelManager, WindowManager, CommandPalette, Statusbar
  modules/      # chat/ maps/ leads/ documents/ crm/ settings/  (je Modul eigener Ordner)
  agent/        # modelRouter, tools, prompts, dossier-templates
  ui/           # Tokens, Scrollbar-CSS, Buttons, Tabs, Splitter (wiederverwendbar)
  data/         # Mock + (später) Persistenz-Layer
  types/
```
