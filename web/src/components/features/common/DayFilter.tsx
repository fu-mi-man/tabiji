"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export const ALL_DAYS = "all";

type DayOption = {
  value: string;
  label: string;
};

type DayFilterProps = {
  days: DayOption[];
  value: string;
  onChange: (value: string) => void;
};

export function DayFilter({ days, value, onChange }: DayFilterProps) {
  if (days.length < 2) return null;

  return (
    <div className="sticky top-0 z-20 min-w-0 overflow-x-auto bg-[#F5F4F1] py-2">
      <ToggleGroup
        aria-label="日程を選択"
        onValueChange={(next) => {
          if (next) onChange(next);
        }}
        spacing={1}
        type="single"
        value={value}
        variant="outline"
      >
        {[{ value: ALL_DAYS, label: "全日" }, ...days].map((day) => (
          <ToggleGroupItem
            className="h-11 min-w-16 whitespace-nowrap bg-white px-3 data-[state=on]:bg-[#3D8A5A] data-[state=on]:text-white"
            key={day.value}
            type="button"
            value={day.value}
          >
            {day.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
