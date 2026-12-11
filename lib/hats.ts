import { useEffect, useState } from "react";
import { HAT_SCHEDULE } from "@/data/hats";
import type { Hat } from "@/types/hats";

const toMmDd = (mmdd: string) => {
  const [m, d] = mmdd.split("-").map(Number);
  return m * 100 + d;
};

function isDateInRange(today: number, start: number, end: number): boolean {
  if (start <= end) {
    return today >= start && today <= end;
  }
  return today >= start || today <= end;
}

export function getActiveHat(date: Date = new Date()): Hat | null {
  const today = (date.getMonth() + 1) * 100 + date.getDate();
  return (
    HAT_SCHEDULE.find((h) => {
      const start = toMmDd(h.start);
      const end = h.end ? toMmDd(h.end) : start;
      return isDateInRange(today, start, end);
    }) ?? null
  );
}

export function useActiveHat(): Hat | null {
  const [hat, setHat] = useState<Hat | null>(null);

  useEffect(() => {
    setHat(getActiveHat());
  }, []);

  return hat;
}
