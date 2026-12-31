import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getMonthOptions(count = 12) {
  const options = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const iteratorDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = iteratorDate.getFullYear();
    const monthStr = String(iteratorDate.getMonth() + 1).padStart(2, "0");
    const label = iteratorDate.toLocaleString("default", { month: "long", year: "numeric" });
    options.push({ value: `${year}-${monthStr}`, label });
  }
  return options;
}
