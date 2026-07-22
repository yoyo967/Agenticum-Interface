<div align="center">

# AGENTICUM · Enterprise Interface

**Ein „Makler-Betriebssystem" für den Immobilienmarkt — agentischer Copilot, Workbench & Modul-System in einem.**

![Status](https://img.shields.io/badge/status-alpha%20(Phase%200)-blue)
![Stack](https://img.shields.io/badge/React_19-TypeScript-149eca)
![Vite](https://img.shields.io/badge/build-Vite_6-646cff)
![Backend](https://img.shields.io/badge/server-Express_+_Gemini-3fb950)
![License](https://img.shields.io/badge/license-Proprietary-lightgrey)

</div>

---

## Was ist Agenticum?

**Agenticum** (von *G5 Leadmachines*) ist eine Enterprise-Workspace-Plattform für Immobilienprofis —
konzipiert als **Betriebssystem**, nicht als bloßer Chatbot. Der Nutzer *managt* darüber seine Arbeit:
Recherche-Dossiers erstellen, Dokumente sichten & exportieren, eine CRM-Pipeline führen, Kiez-/GIS-Daten
analysieren und den Copiloten (Google Gemini) mit Live-Suche und Fachdaten-Schnittstellen steuern.

> **Produkt vs. Mandant:** *Agenticum* ist das Produkt. *Immoconsul.de* ist ein aktiver Beispiel-**Mandant**
> (Tenant), nicht Eigentümer der Marke. Es wird kein White-Label/Branding für Dritte eingebaut, bevor ein
> konkreter Auftrag vorliegt.

Design-Sprache: **GitHub Enterprise + VS Code** (dunkel, informationsdicht, Panel-/Tab-/Terminal-Ästhetik).

---

## ⚠️ Projektstatus & Demo-Daten (ehrlich)

Dies ist ein **frühes Alpha (Phase 0 abgeschlossen)**. Die UI-Shell steht; viele „Enterprise"-Backends sind
aktuell **noch simuliert** (siehe [`docs/MASTERPLAN.md`](docs/MASTERPLAN.md), Abschnitt *IST-Zustand*):

- **Echt:** Gemini-Chat + optionales Google-Search-Grounding, Datei-Upload in den Prompt, CSV-/Druck-Export.
- **Simuliert (Kulisse):** „BigQuery"-Leads (hartcodiert), North Data / Hunter.io / Lusha / Handelsregister
  (Keys werden **nicht** wirklich aufgerufen), Google-Drive-Sync, SQL-Terminal.

> **Wichtiger Hinweis zu Personendaten:** Alle in der App gezeigten Eigentümer-, Kontakt- und Firmendaten
> (z. B. das „Residenzstraße 9"-Dossier mit Namen, Telefon, E-Mail, HRB) sind **frei erfundene Demo-/Mock-Daten**
> und **keine echten Personen oder Verhältnisse**. In Deutschland ist das Grundbuch nicht öffentlich (§ 12 GBO)
> und Kontaktdaten sind DSGVO-geschützt — echte Daten kommen ausschließlich aus echten APIs mit Rechtsgrundlage.

---

## Features (Phase 0)

- 🧩 **Modul-System** — GIS-Geodaten, BigQuery-Hub, Dokumenten-DMS (VS-Code-Stil), CRM-Pipeline, API-Konfiguration.
- 🪟 **Fenster-Manager v1** — Module als schwebende Fenster öffnen: Drag, Fokus/Z-Order, Minimieren (Taskleiste),
  Maximieren, Schließen.
- ↔️ **Resizable/collapsible Panels** — Modul-Panel **und** Copilot-Chat per Splitter regeln & einklappen; Layout
  persistiert (`localStorage`).
- 🎨 **Design-Tokens + globales Scrollbar-System** — einheitliche, thematisierte Scrollbars und CSS-Variablen.
- 🤖 **Copilot** — Google Gemini mit Search-Grounding, robustem Offline-Fallback und Markdown-Rendering.

Vollständige Vision, Architektur, API-/Kostenstrategie und Roadmap: **[`docs/MASTERPLAN.md`](docs/MASTERPLAN.md)**.

---

## Tech-Stack

| Ebene       | Technologie                                              |
| ----------- | -------------------------------------------------------- |
| Frontend    | React 19, TypeScript, Vite 6, Tailwind CSS v4            |
| UI          | lucide-react (Icons), react-markdown, motion             |
| Backend     | Express (`server.ts`), Google Gemini (`@google/genai`)   |
| Tooling     | tsx, esbuild                                             |

---

## Schnellstart

**Voraussetzungen:** Node.js ≥ 18

```bash
# 1. Abhängigkeiten installieren
npm install

# 2. Umgebungsvariablen setzen
cp .env.example .env
#   -> GEMINI_API_KEY in .env eintragen (ohne Key läuft der intelligente Offline-Fallback)

# 3. Dev-Server starten (Express + Vite, Port 3000)
npm run dev
```

Weitere Skripte:

```bash
npm run build   # Production-Build (Vite + esbuild-Bundle des Servers)
npm start       # Production-Server (nach build)
npm run lint    # tsc --noEmit (Type-Check)
```

---

## Projektstruktur

```
agenticum/
├─ server.ts                 # Express + Gemini + Offline-Fallback + Export-Endpunkte
├─ src/
│  ├─ App.tsx                # State-Root + WindowManagerProvider
│  ├─ index.css              # Design-Tokens, globale Scrollbars, Markdown-Styling
│  ├─ components/
│  │  ├─ ChatPanel.tsx       # Shell: Layout, Splitter, Copilot-Chat, Provider
│  │  └─ NavigationSidebar.tsx
│  ├─ modules/               # Ausgelagerte Modul-Views (Phase-0-Refactor)
│  │  ├─ ModuleContext.tsx   #   geteilter State/Handler-Kontext
│  │  ├─ MapsModule.tsx · LeadsModule.tsx · DocumentsModule.tsx
│  │  └─ CrmModule.tsx · SettingsModule.tsx
│  ├─ shell/
│  │  └─ WindowManager.tsx   # Fenster-Manager v1 (Provider + Render-Layer)
│  ├─ data/workspaceDocuments.ts   # Demo-Dossiers (synthetisch, siehe Hinweis oben)
│  └─ types.ts
└─ docs/MASTERPLAN.md        # Vision · Audit · Architektur · Roadmap (lebendes Dokument)
```

---

## Roadmap (Kurzfassung)

- **Phase 0 — Fundament & UX-Shell** ✅ *(abgeschlossen)*
- **Phase 1 — Viewer/DMS** als echtes Output-Zentrum (echter PDF-Export, perfektes Dokument-Rendering)
- **Phase 2 — CRM** verhärten (Persistenz, Objekt↔Käufer-Matching)
- **Phase 3 — Echte Recherche-Pipeline** (Places, SerpAPI, North Data, Hunter — mit Kosten-Guard)
- **Phase 4 — Google Workspace / Drive** (OAuth, echte Sync)
- **Phase 5+ — Wertermittlung, GIS-Ausbau, Multi-Tenant-Plattform**

Details & Akzeptanzkriterien: [`docs/MASTERPLAN.md`](docs/MASTERPLAN.md).

---

## Lizenz

Proprietär — © 2026 Agenticum (G5 Leadmachines). Alle Rechte vorbehalten. Siehe [`LICENSE`](LICENSE).
