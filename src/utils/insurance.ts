import { ALLE_SPARTEN, KATEGORIEN, LEVELS, TARIF_BONUS } from "../data/foundations";
import type { Insurances, Kategorie, Level, Sparte } from "../types/domain";

export function getLevel(pts: number): Level {
  return LEVELS.find((l) => pts >= l.min && pts <= l.max) || LEVELS[0];
}

export function calcKatPts(kat: Kategorie, ins: Insurances) {
  let earned = 0;
  kat.sparten.forEach((s) => {
    const i = ins[s.key];
    if (i?.answer === "ja") {
      const b = TARIF_BONUS[i.tarif] || 0;
      earned += Math.round(s.pts * (1 + b));
    }
  });
  return Math.min(kat.maxPts, earned);
}

export function calcTotal(ins: Insurances) {
  const total = KATEGORIEN.reduce((sum, k) => sum + calcKatPts(k, ins), 0);
  const maxTotal = KATEGORIEN.reduce((sum, k) => sum + k.maxPts, 0);
  return Math.round((total / maxTotal) * 100);
}

export function getNextRec(ins: Insurances): Sparte | null {
  const unanswered = ALLE_SPARTEN.filter((s) => ins[s.key]?.answer === null).sort((a, b) => b.pts - a.pts);
  if (unanswered.length) return unanswered[0];
  const upgradeable = ALLE_SPARTEN.filter((s) => ins[s.key]?.answer === "ja" && ins[s.key]?.tarif === "basis").sort(
    (a, b) => b.pts - a.pts
  );
  return upgradeable[0] || null;
}

export function getPotGain(s: Sparte, ins: Insurances) {
  const cur = ins[s.key];
  if (!cur || cur.answer !== "ja") return s.pts;
  if (cur.tarif === "basis") return Math.round(s.pts * TARIF_BONUS.premium);
  if (cur.tarif === "plus") return Math.round(s.pts * (TARIF_BONUS.premium - TARIF_BONUS.plus));
  return 0;
}
