import type { schedules } from "@/db/schema";

type Schedule = Pick<typeof schedules.$inferSelect, "id" | "time" | "title" | "note">;

type ScheduleTimelineProps = {
  dayNumber: string;
  schedules: Schedule[];
};

export function ScheduleTimeline({ dayNumber, schedules }: ScheduleTimelineProps) {
  return (
    <ol aria-label={`${dayNumber}日目の行程`}>
      {schedules.map((schedule, index) => (
        <li className="grid grid-cols-[2.5rem_minmax(0,1fr)]" key={schedule.id}>
          <div aria-hidden="true" className="relative flex flex-col items-center">
            <span
              className="relative z-10 mt-1 size-3 shrink-0 rounded-full bg-[#3D8A5A]"
              data-testid="timeline-dot"
            />
            {index < schedules.length - 1 && (
              <span className="absolute top-[10px] bottom-[-10px] left-1/2 w-0.5 -translate-x-1/2 bg-[#E5E4E1]" />
            )}
          </div>
          <div className="flex min-w-0 flex-col gap-1 pb-6 pl-1 [overflow-wrap:anywhere]">
            {schedule.time && (
              <time className="font-semibold text-[#3D8A5A] text-sm" dateTime={schedule.time}>
                {schedule.time.slice(0, 5)}
              </time>
            )}
            {schedule.title && (
              <p className="font-semibold text-[#1A1918] text-base">{schedule.title}</p>
            )}
            {schedule.note && (
              <p className="whitespace-pre-wrap text-[#3D3C3A] text-xs">{schedule.note}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
