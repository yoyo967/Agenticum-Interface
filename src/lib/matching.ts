import { RealEstateLead, SellerProperty } from "../types";

/**
 * Käuferfinder — Objekt↔Käufer-Matching (Phase 2)
 * -----------------------------------------------------------------
 * Deterministische, ERKLÄRBARE Bewertung: jeder Score kommt mit
 * konkreten Gründen. Keine erfundenen „KI-Scores" — die Logik ist
 * transparent und im UI nachvollziehbar (Honesty-Prinzip).
 *
 * Gewichtung (max 100):
 *   Lage        45  (stärkstes Signal: Berliner Kiez)
 *   Budget      35  (deckt Kaufpreis / knapp darunter)
 *   Objekttyp   20  (Kategorie passt / Investment-Profil)
 */

export interface LeadMatch {
  lead: RealEstateLead;
  score: number; // 0..100
  reasons: string[];
}

export const MATCH_THRESHOLD = 40;

const euro = (n: number) => "€" + n.toLocaleString("de-DE");

/** Freitext-Objekttyp eines Mandats auf eine grobe Kategorie abbilden. */
export function inferPropertyCategory(text: string): string {
  const s = (text || "").toLowerCase();
  if (/grundst|baugrund/.test(s)) return "Grundstück";
  if (/gewerbe|büro|buero|laden|praxis/.test(s)) return "Gewerbe";
  if (/mehrfamil|zinshaus|wohnanlage|geschäftshaus|geschaeftshaus/.test(s)) return "Investment";
  if (/villa|haus|reihenhaus/.test(s)) return "Haus";
  if (/wohnung|penthouse|etw|apartment|loft/.test(s)) return "Wohnung";
  return "Sonstige";
}

/** Einzelnen Käufer-Lead gegen ein Verkäufer-Mandat bewerten. */
export function scoreLeadForProperty(
  lead: RealEstateLead,
  property: SellerProperty
): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];

  // 1. Lage (Kiez)
  const loc = (property.location || "").toLowerCase();
  if (loc && lead.location.toLowerCase().includes(loc)) {
    score += 45;
    reasons.push(`Lage passt (Berlin-${property.location})`);
  }

  // 2. Budget
  if (lead.budget >= property.price) {
    score += 35;
    reasons.push(`Budget deckt Kaufpreis (${euro(property.price)})`);
  } else if (lead.budget >= property.price * 0.8) {
    score += 20;
    reasons.push("Budget knapp unter Kaufpreis");
  }

  // 3. Objekttyp / Kategorie
  const cat = inferPropertyCategory(property.propertyType);
  if (cat === lead.propertyType) {
    score += 20;
    reasons.push(`Objekttyp passt (${lead.propertyType})`);
  } else if (cat === "Investment" && (lead.propertyType === "Haus" || lead.propertyType === "Gewerbe")) {
    score += 12;
    reasons.push("Investment-Profil passt");
  }

  return { score: Math.min(100, score), reasons };
}

/** Alle passenden Käufer für ein Mandat, sortiert nach Score (absteigend). */
export function matchLeadsForProperty(
  property: SellerProperty,
  leads: RealEstateLead[],
  threshold: number = MATCH_THRESHOLD
): LeadMatch[] {
  return leads
    .map((lead) => ({ lead, ...scoreLeadForProperty(lead, property) }))
    .filter((m) => m.score >= threshold)
    .sort((a, b) => b.score - a.score);
}

/** Einstufung des Scores für UI-Badges. */
export function matchTier(score: number): { label: string; color: string } {
  if (score >= 85) return { label: "Exzellent", color: "#3fb950" };
  if (score >= 65) return { label: "Stark", color: "#58a6ff" };
  if (score >= MATCH_THRESHOLD) return { label: "Passend", color: "#d29922" };
  return { label: "Schwach", color: "#8b949e" };
}
