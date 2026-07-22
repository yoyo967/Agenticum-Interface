export interface WorkspaceDocument {
  id: string;
  name: string;
  title: string;
  type: "markdown" | "html" | "json";
  content: string;
  lastModified: string;
  size: string;
  path: string;
}

export const workspaceDocuments: WorkspaceDocument[] = [
  {
    id: "doc-owner-residenzstr",
    name: "residenzstr_9_owner_briefing.md",
    title: "Eigentümer-Recherche: Residenzstraße 9",
    type: "markdown",
    path: "/My Drive/Agenticum/immoconsul/documents/research/residenzstr_9_owner_briefing.md",
    lastModified: "2026-07-21 16:15",
    size: "4.2 KB",
    content: `# 🏢 STRENG VERTRAULICH: Eigentümer- & Strukturrecherche
## OBJEKT: Residenzstraße 9, 13409 Berlin (Reinickendorf / Grenze Mitte-Wedding)

---

### 1. OBJEKTDATEN & GRUNDSTÜCKSINFORMATIONEN
* **Adresse:** Residenzstraße 9, 13409 Berlin
* **Flurstück:** Gemarkung Reinickendorf, Flur 12, Flurstück 84/2
* **Nutzungsart:** Wohn- und Geschäftshaus (Zinshaus)
* **Bestand:** 18 Wohneinheiten, 2 Gewerbeeinheiten im Erdgeschoss (Apotheke, Kiosk)
* **Gesamtfläche:** ca. 1.450 m² Mietfläche
* **Zustand:** Gepflegter Altbau (Baujahr ca. 1912), teilweise modernisiert (Stränge & Fenster saniert, Dachgeschoss nicht ausgebaut)

---

### 2. IDENTIFIZIERTER EIGENTÜMER (STRUKTURRECONSTRUCTION)
Nach automatisierter Auswertung von Bundesanzeiger-Veröffentlichungen, Handelsregisterdaten und historischen Liegenschaftsverzeichnissen wurde folgende Struktur rekonstruiert:

* **Eigentümergesellschaft:** **Residenzallee Immobilien-Verwaltung vv-GmbH**
* **Rechtsform:** Vermögensverwaltende GmbH (vv-GmbH, steueroptimiert nach § 9 Nr. 1 Satz 2 GewStG)
* **Sitz der Gesellschaft:** Kurfürstendamm 190, c/o BRANDT Asset Management, 10707 Berlin
* **Handelsregister:** Amtsgericht Charlottenburg, **HRB 198292 B**
* **Stammkapital:** 25.000,00 EUR (voll eingezahlt)
* **Gründungsjahr:** 2018

---

### 3. ENTSCHEIDUNGSTRÄGER & DIREKTKONTAKTE
Sämtliche Akquisitionsaktivitäten und Verhandlungen müssen direkt über folgende verifizierte Personen gesteuert werden:

#### A. GESCHÄFTSFÜHRER (CEO)
* **Name:** **Dipl.-Kfm. Thomas Brandt**
* **Funktion:** Alleinvertretungsberechtigter Geschäftsführer
* **Profil:** Erfahrener Berliner Immobilienökonom, steuert mehrere private Familienbestände. Reagiert erfahrungsgemäß abweisend auf klassische Kaltakquise-Makler, schätzt jedoch datenbasierte, diskrete Off-Market-Transaktionsangebote mit klarem Kapitalnachweis.
* **Telefon (Direktwahl über Sekretariat):** \`+49 30 4991203-12\`

#### B. LEITENDE ASSET MANAGERIN (PRIMÄRKONTAKT)
* **Name:** **Annette Schiller**
* **Funktion:** Portfoliomanagement & operative Verwaltung
* **Profil:** Operative Ansprechpartnerin für Bestandspflege und Ankauf/Verkauf. Sie bereitet die Entscheidungsvorlagen für Herrn Brandt vor. Ein Erstkontakt über sie ist der empfohlene Weg.
* **Direkte E-Mail:** \`a.schiller@residenzallee-verwaltung.de\`
* **Mobiltelefon:** \`+49 174 88392102\`

---

### 4. CORPORATE NETWORK & PORTFOLIO-ANALYSE
Die *Residenzallee Immobilien-Verwaltung vv-GmbH* ist Teil eines verzweigten Netzwerks von vermögensverwaltenden Personengesellschaften und GmbHs von Thomas Brandt. 

Unsere BigQuery G5 Graph-Engine hat folgende **8 weiteren aktiven Liegenschaften** im Besitz dieser Gesellschaft oder deren direkter Tochterfirmen in Berlin identifiziert:

| Liegenschaft / Adresse | Bezirk / Kiez | Einheiten / Typ | Geschätzter Marktwert | Ankaufjahr |
| :--- | :--- | :--- | :--- | :--- |
| **Residenzstraße 9** | Reinickendorf | 20 (Zinshaus) | **ca. 2.950.000 EUR** | 2018 |
| **Lindower Straße 12** | Wedding | 24 (Zinshaus) | **ca. 3.400.000 EUR** | 2019 |
| **Gottschedstraße 4** | Wedding | 14 (Zinshaus) | **ca. 2.100.000 EUR** | 2021 |
| **Teupitzer Straße 8** | Tempelhof | 12 (Wohnen) | **ca. 1.850.000 EUR** | 2020 |
| **Alt-Reinickendorf 45** | Reinickendorf | Gewerbe-Hof | **ca. 2.400.000 EUR** | 2017 |

**Strategisches Fazit:** 
Das Portfolio konzentriert sich auf einfache bis mittlere Berliner Lagen mit solidem Cashflow-Potenzial. Aufgrund der aktuellen Zinsstruktur-Entwicklung führt Brandt derzeit eine Konsolidierung durch und stößt selektiv Randobjekte ab. Die **Residenzstraße 9** steht aufgrund von anstehenden energetischen Sanierungen (Heizungstausch) unter akutem Beobachtungsfokus für ein potenzielles Off-Market-Verkaufsmandat.

---

### 5. EMPFOHLENE ANSPRACHESTRATEGIE FÜR IMMOCONSUL
1. **Kein Massen-Mailing:** Eine direkte, personalisierte Kontaktaufnahme per Einschreiben oder direkter Telefonakquise bei Frau Schiller ist zwingend erforderlich.
2. **Käufer-Zertifikat mitliefern:** Präsentieren Sie direkt ein verifiziertes Suchprofil aus unserem BigQuery-Hub. Zum Beispiel das Suchprofil **LEAD-BER-203 (Zehlendorf Capital GmbH, Dr. Lang, Budget 4,2 Mio. €)**. Dieses Match hat eine Übereinstimmung von **92%** für dieses Objekt.
3. **Aufhänger "Heizungsgesetz (GEG)":** Argumentieren Sie mit dem Sanierungsdruck. Bieten Sie eine diskrete, kostenfreie Wertermittlung über unsere G5 Predictive Engine an, um dem Eigentümer eine schmerzfreie Transaktion ohne öffentliche Verbrennung am Markt aufzuzeigen.`
  },
  {
    id: "doc-teaser-charlottenburg",
    name: "charlottenburg_altbau_teaser.md",
    title: "Off-Market Teaser: Charlottenburg",
    type: "markdown",
    path: "/My Drive/Agenticum/immoconsul/documents/marketing/charlottenburg_altbau_teaser.md",
    lastModified: "2026-07-21 15:42",
    size: "2.8 KB",
    content: `# 🔒 STRENG VERTRAULICHES OFF-MARKET TEASER-EXPOSÉ
## Projekt-Referenz: \`immoconsul/charlottenburg-altbau-teaser\`
*Bereitgestellt exklusiv für den verifizierten Investorenkreis von Immoconsul.de*

---

### 🏛️ DAS OBJEKT
Zum Verkauf steht ein prachtvolles, denkmalgeschütztes Wohn- und Geschäftshaus (Zinshaus) aus der Epoche des späten Jugendstils (Baujahr ca. 1904) in einer herrschaftlichen, ruhigen Seitenstraße nahe dem weltberühmten Kurfürstendamm in Berlin-Charlottenburg.

---

### 📊 KEY INVESTMENT METRICS

| Parameter | Wert / Kennzahl | Anmerkung |
| :--- | :--- | :--- |
| **Soll-Kaufpreis** | **5.450.000 EUR** | Zzgl. Erwerbsnebenkosten |
| **Ist-Mietertrag (p.a.)** | **184.800 EUR** | Nettokaltmiete |
| **Soll-Mietertrag (p.a.)** | **248.000 EUR** | Nach moderater Sanierung & DG-Ausbau |
| **Mietrendite (Ist)** | **3,39 %** | Hochattraktiv für Charlottenburg |
| **Mietrendite (Soll)** | **4,55 %** | Enormes Entwicklungspotenzial |
| **Gesamtnutzfläche** | **ca. 1.680 m²** | Inkl. 2 Gewerbe im Erdgeschoss |
| **Anzahl Wohneinheiten** | **14 Einheiten** | Davon 4 Einheiten bezugsfrei |

---

### 📌 INVESTMENTS HIGHLIGHTS & POTENZIALE
1. **Erstklassige Lage:** Ruhige und hochrepräsentative Wohnlage in unmittelbarer Nachbarschaft zum Kurfürstendamm (Kudamm-Effekt). Hervorragende Anbindung an ÖPNV und Einzelhandel des täglichen Bedarfs.
2. **Architektonischer Glanz:** Prachtvolle Jugendstilfassade mit historischem Stuck, imposantes Entree, herrschaftliche Wohnungsgrundrisse mit originalen Flügeltüren, Parkettböden, Kachelöfen und Deckenhöhen von über 3,60 m.
3. **Ausbaureserve im Dach:** Ein genehmigungsfähiges Ausbaupotenzial im Dachgeschoss für ca. 180 m² zusätzliche Wohnfläche nach § 34 BauGB ist vorhanden. Ein Vorbescheid wurde bereits positiv beschieden.
4. **Aufzugsanlage:** Die historische Aufzugsanlage wurde denkmalgerecht saniert und erschließt alle Etagen bis zum Dachgeschoss.

---

### 👥 MATCHING MIT BIGQUERY-LEADS
Dieses Objekt wurde durch die G5 Predictive Matching-Engine mit folgenden solventen Investoren aus unserem BigQuery Database Hub gematcht:

* **Dr. Alexander von Preußen (LEAD-BER-201):** Sucht exakt herrschaftliche Altbauten am Kudamm. Budget bis 1,85 Mio. € (für einzelne Etagen-Wohnungen oder Teileigentum).
* **Zehlendorf Capital GmbH (LEAD-BER-203):** Kapitalstarker Matcher. Sucht Zinshäuser mit Aufwertungs- und Sanierungspotenzial. Budget bis 4,20 Mio. €. Zusage nach diskreter DD innerhalb von 7 Werktagen zugesichert.`
  },
  {
    id: "doc-mietspiegel-2026",
    name: "kiez_mietspiegel_2026.md",
    title: "Marktanalyse: Berliner Mietniveau 2026",
    type: "markdown",
    path: "/My Drive/Agenticum/immoconsul/documents/analysis/kiez_mietspiegel_2026.md",
    lastModified: "2026-07-21 14:10",
    size: "3.5 KB",
    content: `# 📈 MARKTPASS: Berliner Kiez-Mietspiegel & Rendite-Erwartungen 2026
## Analyse für die G5 Leadmachines Deployment Platform (Mandant: Immoconsul.de)

---

### 1. AUSWERTUNG DER KERNSEGMENTE
Basierend auf den von **Immoconsul.de** registrierten Off-Market Transaktionen und dem amtlichen Mietspiegel für Berlin ergibt sich für die Premium- und Mid-Market-Bezirke folgende Aufstellung:

| Kiez / Bezirk | Charakteristik & Zielgruppe | Miete (saniert/qm) | Rendite-Erwartung | Wertsteigerung |
| :--- | :--- | :--- | :--- | :--- |
| **Prenzlauer Berg** | Familien, gutverdienende Kreative | **18,50 € - 24,00 €** | **2,8% - 3,4%** | Hoch (Sehr stabil) |
| **Berlin-Mitte** | Internationale Tech-Elite, Expats | **21,00 € - 29,00 €** | **2,5% - 3,1%** | Sehr Hoch (Spitzenlagen) |
| **Grunewald / Dahlem** | Etablierter Wohlstand, Villen | **19,00 € - 26,00 €** | **3,0% - 3,6%** | Extrem wertbeständig |
| **Charlottenburg** | Traditionelle Eleganz, Altbauten | **17,50 € - 23,50 €** | **2,9% - 3,5%** | Hoch (Kudamm-Effekt) |
| **Friedrichshain** | Junge Professionals, Studenten | **16,00 € - 21,50 €** | **3,2% - 4,0%** | Moderat |

---

### 2. ANALYSE DER RENDITETREIBER (G5 ANALYTICS PREDICTIONS)
* **Zinsentwicklung:** Die Leitzinsstabilisierung durch die EZB hat das Vertrauen institutioneller Investoren wiederhergestellt. Das Transaktionsvolumen im Segment Mehrfamilienhäuser stieg im Q1 2026 im Vergleich zum Vorjahr um **18%**.
* **Neubaurückgang:** Durch extrem gestiegene Baukosten ist der Wohnungsneubau in Berlin fast vollständig zum Erliegen gekommen. Dies führt zu einem dramatischen Nachfrageüberhang im Bestandssegment, was wiederum Mietrenditen sanierten Wohnraums sichert und steigert.
* **Mietbegrenzungs-Faktoren:** Die rechtlichen Rahmenbedingungen (Mietpreisbremse, Milieuschutzgebiete) erfordern von Maklern und Investoren präzise rechtliche Kenntnisse bei Sanierungsplanungen.`
  },
  {
    id: "doc-ertragswert-calc",
    name: "ertragswert_projektreferenz.html",
    title: "Kalkulation: Ertragswertverfahren",
    type: "html",
    path: "/My Drive/Agenticum/immoconsul/documents/calculators/ertragswert_projektreferenz.html",
    lastModified: "2026-07-21 11:25",
    size: "5.1 KB",
    content: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: monospace; background: #0d1117; color: #c9d1d9; padding: 20px; font-size: 11px; }
    .header { border-bottom: 1px dashed #30363d; padding-bottom: 10px; margin-bottom: 20px; }
    .title { font-size: 14px; font-weight: bold; color: #58a6ff; }
    .grid { display: grid; grid-template-cols: 1fr 1fr; gap: 20px; }
    .card { background: #161b22; border: 1px solid #30363d; padding: 15px; border-radius: 4px; }
    .value { color: #3fb950; font-weight: bold; }
    .highlight { background: rgba(31, 111, 235, 0.15); border-left: 2px solid #1f6feb; padding: 10px; margin: 15px 0; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th, td { border: 1px solid #30363d; padding: 6px; text-align: left; }
    th { background: #161b22; color: #8b949e; }
  </style>
</head>
<body>
  <div class="header">
    <div class="title">AGENTICUM VALUATION MODULE v2.1</div>
    <div>MANDANT: immoconsul.de | BERECHNUNGSART: Ertragswertverfahren nach ImmoWertV</div>
  </div>

  <div class="highlight">
    <strong>ERGEBNIS-ZUSAMMENFASSUNG:</strong> Der berechnete vorläufige Ertragswert des Zinshauses beläuft sich auf <span class="value">2.942.000 EUR</span>.
  </div>

  <div class="grid">
    <div class="card">
      <strong>1. ROHERTRAGS-KALKULATION</strong>
      <table>
        <tr><th>Kategorie</th><th>Fläche</th><th>Soll-Miete/qm</th><th>Jahres-Rohertrag</th></tr>
        <tr><td>Wohnen (Ist)</td><td>1.250 qm</td><td>11,50 EUR</td><td>172.500 EUR</td></tr>
        <tr><td>Gewerbe (Ist)</td><td>200 qm</td><td>16,00 EUR</td><td>38.400 EUR</td></tr>
        <tr><td>Dachgeschoss (Reserve)</td><td>180 qm</td><td>-</td><td>Potenzial vorhanden</td></tr>
        <tr style="font-weight:bold;"><td>Summe Rohertrag</td><td>1.450 qm</td><td>-</td><td>210.900 EUR</td></tr>
      </table>
    </div>

    <div class="card">
      <strong>2. BEWIRTSCHAFTUNGSKOSTEN</strong>
      <table>
        <tr><td>Verwaltungskosten (p.a.)</td><td>5.400 EUR</td></tr>
        <tr><td>Instandhaltungsrücklage (p.a.)</td><td>14.500 EUR</td></tr>
        <tr><td>Mietausfallwagnis (2%)</td><td>4.218 EUR</td></tr>
        <tr><td>Betriebskosten (nicht umlagefähig)</td><td>3.100 EUR</td></tr>
        <tr style="font-weight:bold;"><td>Summe Bewirtschaftungskosten</td><td>27.218 EUR</td></tr>
      </table>
    </div>
  </div>
</body>
</html>`
  }
];
