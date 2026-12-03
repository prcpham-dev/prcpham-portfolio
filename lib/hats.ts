import { useEffect, useState } from "react";
import { HAT_SCHEDULE } from "@/data/hats";
import type { Hat } from "@/types/hats";

export function getActiveHat(date: Date = new Date()): Hat | null {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const match = HAT_SCHEDULE.find((h) => h.month === month && h.day === day);
  return match ? { src: match.src, alt: match.alt } : null;
}

export function useActiveHat(): Hat | null {
  const [hat, setHat] = useState<Hat | null>(null);

  useEffect(() => {
    setHat(getActiveHat());
  }, []);

  return hat;
}
