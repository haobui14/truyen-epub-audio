"use client";
import { useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { isLoggedIn } from "@/lib/auth";
import {
  getCachedMyBooks,
  resetLocalBookProgress,
  setCachedMyBooks,
  withProgressQueuePaused,
} from "@/lib/progressQueue";
import { getTtsBridge } from "@/lib/backgroundLock";
import { usePlayerContext } from "@/context/PlayerContext";
import { ActionButton } from "@/components/ui/Button";
import { AsyncState } from "@/components/ui/AsyncState";
import { ConnectivityStatus } from "@/components/ui/ConnectivityStatus";
import type { MyBookProgressEntry } from "@/types";

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "vừa xong";
  if (mins < 60) return `${mins} phút trước`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  return `${Math.floor(days / 30)} tháng trước`;
}

// Clamped both ways: a stray negative progress_value (seen in real data) made
// "-4%" and a negative CSS width, which the browser drops, so the bar drew full.
const clampPct = (n: number) => Math.max(0, Math.min(100, n));

function ProgressBar({ value, total }: { value: number; total?: number }) {
  const pct = total && total > 0 ? clampPct((value / total) * 100) : 0;
  return (
    <div className="h-1 w-full bg-raised-hi rounded-full overflow-hidden">
      <div
        className="h-full bg-accent rounded-full transition-[width] duration-300"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function BookRow({
  entry,
  onReset,
  resetting,
  resetDisabled,
}: {
  entry: MyBookProgressEntry;
  onReset: () => void;
  resetting: boolean;
  resetDisabled: boolean;
}) {
  const { book, chapter, progress_value, total_value, updated_at } = entry;
  const href = `/listen?id=${book.id}&chapter=${chapter.id}`;
  const readHref = `/read?id=${book.id}&chapter=${chapter.id}`;
  const pct =
    total_value && total_value > 0
      ? Math.round(clampPct((progress_value / total_value) * 100))
      : null;

  return (
    <div className="group relative flex flex-wrap gap-x-3 rounded-2xl border border-hairline-soft bg-surface p-3 transition-[border-color,background-color] hover:border-hairline">
      <Link href={href} className="flex gap-3 flex-1 min-w-0">
      {/* Cover */}
      <div className="image-outline relative h-[4.67rem] w-14 shrink-0 overflow-hidden rounded-md bg-raised">
        {book.cover_url ? (
          <Image
            src={book.cover_url}
            alt={book.title}
            fill
            sizes="56px"
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg
              className="w-6 h-6 text-text-faint"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
        <div>
          <h3 className="font-medium text-base text-text line-clamp-1">
            {book.title}
          </h3>
          {book.author && (
            <p className="text-sm text-text-mute truncate mt-0.5">
              {book.author}
            </p>
          )}
        </div>

        <div className="mt-1.5 space-y-1.5">
          <div className="flex items-center">
            <span className="text-sm text-text-dim truncate">
              {chapter.title}
            </span>
          </div>

          <ProgressBar value={progress_value} total={total_value} />

          <div className="flex items-center justify-between text-xs text-text-mute tabular-nums">
            <span>{book.total_chapters} chương</span>
            <div className="flex items-center gap-2">
              {pct !== null && <span>{pct}%</span>}
              <span>{timeAgo(updated_at)}</span>
            </div>
          </div>
        </div>
      </div>

      </Link>

      {/* Quick actions: read or listen from where you left off */}
      <div className="flex flex-col items-center justify-center gap-1.5 shrink-0">
        <Link
          href={readHref}
          aria-label="Đọc tiếp"
          title="Đọc tiếp"
          className="flex size-11 items-center justify-center rounded-lg text-text-mute transition-[color,background-color,transform] hover:bg-accent/10 hover:text-accent active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <svg
            className="w-[18px] h-[18px]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.8}
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
            />
          </svg>
        </Link>
        <Link
          href={href}
          aria-label="Nghe tiếp"
          title="Nghe tiếp"
          className="flex size-11 items-center justify-center rounded-lg text-text-mute transition-[color,background-color,transform] hover:bg-accent/10 hover:text-accent active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <svg
            className="w-[18px] h-[18px]"
            fill="currentColor"
            viewBox="0 0 14 14"
          >
            <path d="M3 1l10 6-10 6V1z" />
          </svg>
        </Link>
      </div>
      <div className="mt-2 flex basis-full justify-end border-t border-hairline-soft pt-2">
        <ActionButton
          variant="ghost"
          className="rounded-lg px-3 text-xs"
          aria-label={`Xóa tiến độ truyện ${book.title}`}
          title="Đặt lại về chương 1"
          onClick={onReset}
          loading={resetting}
          disabled={resetDisabled}
          icon={
            <svg
              aria-hidden="true"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 10a9 9 0 1 1 2.6 8.4M3 4v6h6" />
            </svg>
          }
        >
          {resetting ? "Đang xóa tiến độ…" : "Xóa tiến độ truyện"}
        </ActionButton>
      </div>
    </div>
  );
}

function subscribeToAuth(onChange: () => void) {
  window.addEventListener("auth-change", onChange);
  return () => window.removeEventListener("auth-change", onChange);
}

export default function MyBooksPage() {
  // Read through useSyncExternalStore (server snapshot: signed out) rather than
  // useState(isLoggedIn): the server has no token, so a signed-in visitor got
  // the signed-out empty state from the server and the list from the browser,
  // and React threw a hydration mismatch on every visit.
  const loggedIn = useSyncExternalStore(
    subscribeToAuth,
    isLoggedIn,
    () => false,
  );
  const queryClient = useQueryClient();
  const { session, clearTrack } = usePlayerContext();
  const resetMutation = useMutation({
    mutationFn: async (entry: MyBookProgressEntry) => {
      const chapters = await api.getBookChapters(entry.book.id, 1, 1);
      const firstChapter = chapters.items[0];
      if (!firstChapter) throw new Error("Truyện chưa có chương để đặt lại.");

      // A background player for this book must not restore the old position.
      const bridge = getTtsBridge();
      if (session.bookId === entry.book.id || bridge?.getCurrentBookId?.() === entry.book.id) {
        bridge?.stopPlayback();
        bridge?.clearNextChapter();
        bridge?.setPendingChapters?.("[]", "", "");
        clearTrack();
      }

      return withProgressQueuePaused(async () => {
        const saved = await api.saveProgress({
          book_id: entry.book.id,
          chapter_id: firstChapter.id,
          progress_value: 0,
        });
        const resetEntry: MyBookProgressEntry = {
          ...entry,
          chapter: {
            id: firstChapter.id,
            chapter_index: firstChapter.chapter_index,
            title: firstChapter.title,
          },
          progress_value: 0,
          total_value: undefined,
          updated_at: saved.updated_at,
        };
        await resetLocalBookProgress(resetEntry);
        return resetEntry;
      });
    },
    onSuccess: (entry) => {
      const replaceEntry = (entries: MyBookProgressEntry[]) =>
        entries.map((current) =>
          current.book.id === entry.book.id ? entry : current,
        );
      queryClient.setQueryData<MyBookProgressEntry[]>(["my-books"], (current) =>
        current ? replaceEntry(current) : current,
      );
      queryClient.setQueryData<{ entries: MyBookProgressEntry[]; cached: boolean }>(
        ["my-books", "offline-aware-page"],
        (current) => current
          ? { ...current, entries: replaceEntry(current.entries) }
          : current,
      );
      queryClient.removeQueries({ queryKey: ["progress", entry.book.id] });
      void queryClient.invalidateQueries({
        queryKey: ["bookProgress", entry.book.id],
      });
      void queryClient.invalidateQueries({ queryKey: ["my-books"] });
    },
  });

  const { data, isLoading, error, refetch } = useQuery({
    // This query returns { entries, cached }, unlike the shared ["my-books"]
    // query on Home/Profile, which returns an array. A distinct key prevents
    // React Query from handing either screen the other screen's data shape.
    queryKey: ["my-books", "offline-aware-page"],
    queryFn: async () => {
      try {
        const result = await api.getMyBooks();
        await setCachedMyBooks(result);
        return { entries: result, cached: false };
      } catch {
        const cached = await getCachedMyBooks();
        if (cached) {
          return { entries: cached, cached: true };
        }
        throw new Error("Không có dữ liệu đã lưu");
      }
    },
    enabled: loggedIn,
    staleTime: 30_000,
  });

  if (!loggedIn) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <svg
          className="w-14 h-14 text-text-faint dark:text-text-dim mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          />
        </svg>
        <p className="text-text-mute dark:text-text-mute mb-4">
          Đăng nhập để xem lịch sử đọc/nghe
        </p>
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-ink transition-[background-color,transform] hover:bg-accent-dim active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          Đăng nhập
        </Link>
      </div>
    );
  }

  const entries = Array.isArray(data?.entries) ? data.entries : [];

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <ConnectivityStatus cached={data?.cached ?? false} />
      <div className="mt-5 flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl text-text">
            Truyện của tôi
          </h1>
          <p className="text-base text-text-mute mt-0.5">
            Tiếp tục đọc hoặc nghe từ nơi bạn dừng lại
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/my-books/downloads"
            className="inline-flex min-h-11 items-center whitespace-nowrap rounded-lg border border-hairline bg-raised px-4 text-sm font-medium text-text transition-[background-color,border-color,transform] hover:border-field hover:bg-raised-hi active:scale-[0.96] motion-reduce:active:scale-100"
          >
            Tải xuống
          </Link>
          {entries.length > 0 && (
            <span className="hidden sm:inline whitespace-nowrap text-sm text-text-mute tabular-nums">
              {entries.length} truyện
            </span>
          )}
        </div>
      </div>

      {isLoading && entries.length === 0 && (
        <AsyncState kind="loading" title="Đang tải truyện của bạn" />
      )}

      {error && entries.length === 0 && (
        <AsyncState
          kind="error"
          title="Không thể tải danh sách"
          message="Chưa có bản đã lưu trên thiết bị này."
          onAction={() => void refetch()}
        />
      )}

      {!isLoading && entries.length === 0 && !error && (
        <AsyncState
          kind="empty"
          title="Chưa có truyện đang đọc"
          message="Truyện bạn đọc hoặc nghe sẽ xuất hiện tại đây."
        />
      )}

      {resetMutation.isError && (
        <p role="alert" className="mb-3 text-sm text-vermillion">
          Không thể đặt lại tiến độ. Vui lòng thử lại khi có kết nối mạng.
        </p>
      )}
      {resetMutation.isSuccess && (
        <p role="status" className="mb-3 text-sm text-text-mute">
          Đã đặt lại “{resetMutation.data.book.title}” về chương 1.
        </p>
      )}

      <div className="space-y-2.5">
        {entries.map((entry) => (
          <BookRow
            key={entry.book.id}
            entry={entry}
            onReset={() => resetMutation.mutate(entry)}
            resetting={
              resetMutation.isPending &&
              resetMutation.variables.book.id === entry.book.id
            }
            resetDisabled={resetMutation.isPending}
          />
        ))}
      </div>
    </div>
  );
}
