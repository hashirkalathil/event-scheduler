import { daysBetween } from "./dates.ts";

export type Repeat = "none" | "daily" | "weekly" | "monthly";
export type Rule = { date: string; repeat: Repeat; until?: string; skip?: string[]; endDate?: string };

export function occursOn(rule: Rule, day: string) {
  if (day < rule.date || rule.skip?.includes(day)) return false;
  // A multi-day programme runs from `date` to `endDate` inclusive and never repeats.
  if (rule.endDate) return day <= rule.endDate;
  if (rule.repeat === "none") return day === rule.date;
  if (rule.until && day > rule.until) return false;
  if (rule.repeat === "daily") return true;
  if (rule.repeat === "weekly") return daysBetween(rule.date, day) % 7 === 0;
  // Monthly: months without that day (such as the 31st) are skipped.
  return day.slice(8) === rule.date.slice(8);
}
