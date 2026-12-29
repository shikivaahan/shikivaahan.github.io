export const days = ["Mon", "Tue", "Wed", "Thu", "Fri"] as const;
type Day = typeof days[number];
export type Coverage = "Quiet" | "Closed" | "Gap";
export type Calendar = Partial<Record<Day, Coverage>>;

export const week: Calendar = {};

const receipts: { day: Day; time: string }[] = [
  { day: "Mon", time: "04:04:07" },
  { day: "Mon", time: "04:04:21" },
  { day: "Mon", time: "04:04:59" },
  { day: "Wed", time: "04:04:07" },
  { day: "Wed", time: "04:05:00" },
];

export const mornings = days.map(day => ({
  day,
  sales: receipts.filter(r => r.day === day && r.time.slice(0, 5) === "04:04"),
}));

export function tally(calendar: Calendar) {
  let total = 0, active = 0, covered = 0, gaps = 0;
  for (const { day, sales } of mornings) {
    if (sales.length) {
      total += sales.length;
      active++;
      covered++;
    } else if (calendar[day] === "Gap") gaps++;
    else if (calendar[day] !== "Closed") covered++;
  }
  return { total, active, covered, gaps, open: covered + gaps };
}
