import type { HistoryPoint, Insurances, Kategorie, Sparte, Tarif, Level } from "../types/domain";

export const LEVELS: Level[] = [
  { key: "bronze", label: "Bronze", min: 0, max: 29, color: "#CD7F32", glow: "#CD7F3244", next: "Silber" },
  { key: "silber", label: "Silber", min: 30, max: 54, color: "#9CA3B0", glow: "#9CA3B044", next: "Gold" },
  { key: "gold", label: "Gold", min: 55, max: 74, color: "#F5C842", glow: "#F5C84244", next: "Platin" },
  { key: "platin", label: "Platin", min: 75, max: 89, color: "#7EB8E8", glow: "#7EB8E844", next: "Elite" },
  { key: "elite", label: "Elite", min: 90, max: 100, color: "#C084FC", glow: "#C084FC44", next: null },
];

export const KATEGORIEN: Kategorie[] = [
  {
    key: "existenz",
    label: "Existenz",
    maxPts: 40,
    sparten: [
      { key: "bu", label: "Berufsunfähigkeit", pts: 18, critical: true, hint: "Sichert dein Einkommen wenn du ausfällst." },
      { key: "kv", label: "Krankenversicherung", pts: 10, critical: true, hint: "Tarif entscheidet die Qualität des Schutzes." },
      { key: "pflege", label: "Pflegeversicherung", pts: 7, critical: false, hint: "Gesetzlich deckt nur ~50% der Kosten." },
      { key: "risiko", label: "Risikoleben", pts: 5, critical: false, hint: "Schützt Familie bei plötzlichem Tod." },
    ],
  },
  {
    key: "haftung",
    label: "Haftung",
    maxPts: 20,
    sparten: [
      { key: "php", label: "Privathaftpflicht", pts: 13, critical: true, hint: "Schützt vor Schadensersatz in Millionenhöhe." },
      { key: "rechtsschutz", label: "Rechtsschutz", pts: 7, critical: false, hint: "Deckt Anwalts- und Gerichtskosten." },
    ],
  },
  {
    key: "vorsorge",
    label: "Vorsorge",
    maxPts: 25,
    sparten: [
      { key: "ruerup", label: "Basisrente (Rürup)", pts: 10, critical: false, hint: "Steuerlich optimal für Selbstständige." },
      { key: "etf", label: "ETF-Police / Depot", pts: 8, critical: false, hint: "Flexibel und renditestark." },
      { key: "bav", label: "Betriebliche AV", pts: 4, critical: false, hint: "Steuervorteile über Arbeitgeber." },
      { key: "riester", label: "Riester", pts: 3, critical: false, hint: "Staatlich gefördert, prüfen ob sinnvoll." },
    ],
  },
  {
    key: "familie",
    label: "Familie",
    maxPts: 15,
    sparten: [
      { key: "hausrat", label: "Hausrat", pts: 5, critical: false, hint: "Schutz gegen Einbruch, Feuer, Wasser." },
      { key: "wg", label: "Wohngebäude", pts: 5, critical: false, hint: "Nur für Eigentümer relevant." },
      { key: "kfz", label: "Kfz-Haftpflicht", pts: 3, critical: false, hint: "Pflicht für Fahrzeughalter." },
      { key: "kasko", label: "Kfz-Kasko", pts: 2, critical: false, hint: "Schutz auch bei eigenen Schäden." },
    ],
  },
];

export const SPARTEN_MAP: Record<string, Sparte & { kategorie: string; katLabel: string; maxPts: number }> = {};
export const ALLE_SPARTEN: Array<Sparte & { kategorie: string; katLabel: string; maxPts: number }> = [];

KATEGORIEN.forEach((kat) => {
  kat.sparten.forEach((s) => {
    const e = { ...s, kategorie: kat.key, katLabel: kat.label, maxPts: kat.maxPts };
    SPARTEN_MAP[s.key] = e;
    ALLE_SPARTEN.push(e);
  });
});

export const TARIF_BONUS: Record<Tarif, number> = { basis: 0, plus: 0.12, premium: 0.25 };

export const HISTORY: HistoryPoint[] = [
  { week: "W1", pts: 32, event: null },
  { week: "W2", pts: 38, event: "+6 BU angepasst" },
  { week: "W3", pts: 44, event: "+6 Haftpflicht" },
  { week: "W4", pts: 50, event: null },
  { week: "W5", pts: 50, event: null },
  { week: "W6", pts: 54, event: null },
  { week: "W7", pts: 56, event: "+2 Vorsorge" },
  { week: "W8", pts: 58, event: null },
];

export const RANGE_LENGTH: Record<string, number> = { "4W": 4, "3M": 6, "12M": 8 };

export const initIns = (): Insurances =>
  Object.fromEntries(ALLE_SPARTEN.map((s) => [s.key, { answer: null, anbieter: "", tarif: "basis" }]));
