import Link from "next/link";
import Image from "next/image";
import type { Book } from "@/types";
import { GenreTag } from "@/components/books/GenreManager";

// Story status is a neutral tag; the dot carries the state (jade: finished,
// gold: still coming out).
const STORY_STATUS_LABELS: Record<string, { label: string; dot: string | null }> =
  {
    completed: { label: "Hoàn thành", dot: "bg-accent" },
    ongoing: { label: "Đang ra", dot: "bg-gold" },
    unknown: { label: "Chưa rõ", dot: null },
  };

export function BookListRow({ book }: { book: Book }) {
  const storyStatus =
    STORY_STATUS_LABELS[book.story_status ?? "unknown"] ??
    STORY_STATUS_LABELS.unknown;

  return (
    <Link
      href={`/book?id=${book.id}`}
      className="flex items-start gap-3 sm:gap-4 rounded-2xl border border-hairline-soft bg-surface p-3 group transition-[background-color,border-color,transform] duration-200 hover:border-hairline hover:bg-raised active:scale-[0.99] motion-reduce:transition-none"
    >
      {/* Cover thumbnail */}
      <div className="image-outline flex-none w-14 sm:w-16 aspect-2/3 rounded-md overflow-hidden bg-raised relative">
        {book.cover_url ? (
          <Image
            src={book.cover_url}
            alt={book.title}
            fill
            sizes="64px"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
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

      {/* Content */}
      <div className="flex-1 min-w-0 py-0.5">
        {/* Title */}
        {/* h2: the rows sit straight under the search page's h1. */}
        <h2
          className="font-medium text-text text-base leading-snug line-clamp-2 mb-0.5"
          title={book.title}
        >
          {book.title}
        </h2>

        {/* Author */}
        <p className="text-sm text-text-mute truncate mb-2">
          {book.author ?? "—"}
        </p>

        {/* Bottom row: badges + chapter count */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Story status badge */}
          <span className="inline-flex items-center gap-1.5 rounded-sm bg-raised-hi px-2 py-0.5 text-xs font-medium text-text-dim">
            {storyStatus.dot && (
              <span
                aria-hidden="true"
                className={`size-1.5 rounded-full ${storyStatus.dot}`}
              />
            )}
            {storyStatus.label}
          </span>

          {/* Genre tags */}
          {book.genres && book.genres.length > 0 && (
            <>
              {book.genres.slice(0, 2).map((g) => (
                <GenreTag key={g.id} genre={g} />
              ))}
              {book.genres.length > 2 && (
                <span className="text-xs text-text-mute">
                  +{book.genres.length - 2}
                </span>
              )}
            </>
          )}

          {/* Chapter count */}
          <span className="ml-auto flex items-center gap-1 font-mono text-xs text-text-mute flex-none">
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h7"
              />
            </svg>
            {book.total_chapters}
          </span>
        </div>
      </div>

      {/* Chevron */}
      <div className="flex-none self-center text-text-faint transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-text motion-reduce:transition-none">
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      </div>
    </Link>
  );
}
