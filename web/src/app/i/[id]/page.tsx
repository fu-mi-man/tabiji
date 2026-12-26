import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import z from "zod";
import { CopyUrlButton } from "@/components/features/view/CopyUrlButton";
import { DaySections } from "@/components/features/view/DaySections";
import { EditButton } from "@/components/features/view/EditButton";
import { Badge } from "@/components/ui/badge";
import { db } from "@/db";
import { shioris } from "@/db/schema";

/** "10:38:00" → "10:38" */
function formatTime(time: string): string {
  return time.slice(0, 5);
}

/** "2026-03-15" → "3月15日（土）" */
function formatDate(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
  const weekday = weekdays[date.getDay()];
  return `${month}月${day}日（${weekday}）`;
}

/**
 * 旅のしおり閲覧ページ
 *
 * @param params - 動的ルートパラメータ（IDを含む）
 * @returns 旅のしおり閲覧ページのJSX
 */
export default async function ShioriPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  if (!z.uuid().safeParse(id).success) {
    notFound();
  }

  const shiori = await db.query.shioris.findFirst({
    where: eq(shioris.id, id),
    with: {
      overviews: {
        orderBy: (overviews, { asc }) => [asc(overviews.sortOrder)],
      },
      schedules: {
        orderBy: (schedules, { asc }) => [asc(schedules.dayNumber), asc(schedules.sortOrder)],
      },
    },
  });

  if (!shiori) {
    notFound();
  }

  const sortedDates = shiori.schedules
    .map((s) => s.date)
    .filter((d): d is string => d !== null)
    .toSorted();
  // schedules.dateから範囲を取得。なければshiorisのstartDateを使用
  const minDate = sortedDates.length > 0 ? sortedDates[0] : (shiori.startDate ?? null);
  const maxDate =
    sortedDates.length > 0 ? sortedDates[sortedDates.length - 1] : (shiori.startDate ?? null);

  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col bg-[#F5F4F1]">
      <header className="flex flex-col gap-4 bg-[#3D8A5A] px-5 py-6">
        <div className="flex flex-col gap-1">
          <h1 className="font-bold text-white text-xl tracking-tight">{shiori.title}</h1>
          {minDate && (
            <p className="text-base text-white/80">
              {!maxDate || minDate === maxDate
                ? formatDate(minDate)
                : `${formatDate(minDate)} 〜 ${formatDate(maxDate)}`}
            </p>
          )}
        </div>
      </header>
      <div className="flex min-w-0 flex-1 flex-col gap-6 px-5 py-6">
        {/* 旅の情報セクション */}
        {shiori.overviews.some((o) => o.title || o.content) && (
          <section className="flex flex-col gap-4">
            {shiori.overviews
              .filter((o) => o.title || o.content)
              .map((overview) => (
                <div className="flex flex-col gap-1" key={overview.id}>
                  {overview.title && (
                    <div className="flex items-stretch gap-2.5">
                      <div className="w-1 shrink-0 rounded-sm bg-[#3D8A5A]" />
                      <p className="min-w-0 font-bold text-[#1A1918] text-base [overflow-wrap:anywhere]">{overview.title}</p>
                    </div>
                  )}
                  {overview.content && (
                    <p className="whitespace-pre-wrap text-[#3D3C3A] text-sm leading-relaxed [overflow-wrap:anywhere]">
                      {overview.content}
                    </p>
                  )}
                </div>
              ))}
          </section>
        )}

        {/* 行程セクション */}
        {shiori.schedules.length > 0 && (
          <DaySections
            days={Object.entries(Object.groupBy(shiori.schedules, (s) => s.dayNumber ?? 0)).map(
              ([dayNumber, schedules]) => ({
                value: dayNumber,
                label: `${dayNumber}日目`,
                content: (
                  <div className="flex min-w-0 flex-col">
                    {/* 日程ヘッダー */}
                    <div className="mb-3 flex items-center gap-2.5">
                      <Badge variant="step">{dayNumber}日目</Badge>
                      {schedules?.[0]?.date && (
                        <span className="font-medium text-[#6D6C6A] text-sm">
                          {formatDate(schedules[0].date)}
                        </span>
                      )}
                      <div className="h-px flex-1 bg-[#E5E4E1]" />
                    </div>
                    {/* スケジュール一覧 */}
                    {schedules?.map((schedule, index) => {
                      const isLast = index === (schedules?.length ?? 0) - 1;
                      return (
                        <div className="grid grid-cols-[2.5rem_minmax(0,1fr)]" key={schedule.id}>
                          {/* タイムライン（左側） */}
                          <div className="relative flex flex-col items-center overflow-visible">
                            <div className="relative z-10 mt-1 size-3 shrink-0 rounded-full bg-[#3D8A5A]" />
                            {!isLast && (
                              <div className="absolute top-[10px] bottom-[-10px] left-1/2 w-0.5 -translate-x-1/2 bg-[#E5E4E1]" />
                            )}
                          </div>
                          {/* コンテンツ（右側） */}
                          <div className="flex min-w-0 flex-col gap-1 pb-6 pl-1 [overflow-wrap:anywhere]">
                            {schedule.time && (
                              <p className="font-semibold text-[#3D8A5A] text-sm">
                                {formatTime(schedule.time)}
                              </p>
                            )}
                            {schedule.title && (
                              <p className="font-semibold text-[#1A1918] text-base">
                                {schedule.title}
                              </p>
                            )}
                            {schedule.note && (
                              <p className="whitespace-pre-wrap text-[#3D3C3A] text-xs">{schedule.note}</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ),
              }),
            )}
          />
        )}
      </div>
      <div className="sticky bottom-0 z-30 mt-auto flex gap-2.5 bg-[#3D8A5A] px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <CopyUrlButton />
        <EditButton id={id} />
      </div>
    </main>
  );
}
