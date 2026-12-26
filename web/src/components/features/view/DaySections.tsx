"use client";

import { type ReactNode, useState } from "react";
import { ALL_DAYS, DayFilter } from "@/components/features/common/DayFilter";

type DaySection = {
  value: string;
  label: string;
  content: ReactNode;
};

export function DaySections({ days }: { days: DaySection[] }) {
  const [selectedDay, setSelectedDay] = useState(ALL_DAYS);

  return (
    <section className="flex min-w-0 flex-col gap-4">
      <DayFilter days={days} onChange={setSelectedDay} value={selectedDay} />
      {days
        .filter((day) => selectedDay === ALL_DAYS || selectedDay === day.value)
        .map((day) => (
          <div className="min-w-0" key={day.value}>
            {day.content}
          </div>
        ))}
    </section>
  );
}
