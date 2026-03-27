export type Answer = "ja" | "nein" | "unsicher" | null;

export type Tarif = "basis" | "plus" | "premium";

export type Insurance = {
  answer: Answer;
  anbieter: string;
  tarif: Tarif;
};

export type Insurances = Record<string, Insurance>;

export type Level = {
  key: string;
  label: string;
  min: number;
  max: number;
  color: string;
  glow: string;
  next: string | null;
};

export type Sparte = {
  key: string;
  label: string;
  pts: number;
  critical: boolean;
  hint: string;
  kategorie?: string;
  katLabel?: string;
  maxPts?: number;
};

export type Kategorie = {
  key: string;
  label: string;
  maxPts: number;
  sparten: Sparte[];
};

export type HistoryPoint = {
  week: string;
  pts: number;
  event: string | null;
};
