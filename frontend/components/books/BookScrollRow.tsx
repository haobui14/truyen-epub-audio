import Link from "next/link";
import Image from "next/image";
import type { Book } from "@/types";

interface Props {
  title: string;
  seeAllHref?: string;
  books: Book[];
}

export function BookScrollRow({ title, seeAllHref, books }: Props) {
  if (books.length === 0) return null;

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-3">
        {/* h3: these rows sit under the library's h2 ("Thư viện đang chờ"). */}
        <h3 className="font-display text-base sm:text-lg text-text">{title}</h3>
        {seeAllHref && (
          <Link
            href={seeAllHref}
            className="group/more -mr-2 inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg px-2 text-sm font-medium text-accent transition-colors hover:text-text"
          >
            Xem thêm
            <svg
              aria-hidden="true"
              className="w-4 h-4 transition-transform group-hover/more:translate-x-0.5 motion-reduce:transition-none"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </Link>
        )}
      </div>

      <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] pb-1">
        {books.map((book) => (
          <Link
            key={book.id}
            href={`/book?id=${book.id}`}
            className="flex-none w-28 sm:w-33 group snap-start rounded-md transition-transform duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <div className="image-outline aspect-2/3 rounded-md overflow-hidden bg-raised relative mb-2">
              {book.cover_url ? (
                <Image
                  src={book.cover_url}
                  alt={book.title}
                  fill
                  sizes="132px"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-text-faint"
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

            <p className="text-sm font-medium text-text line-clamp-2 leading-snug">
              {book.title}
            </p>

            {book.author && (
              <p className="text-xs text-text-mute truncate mt-1">
                {book.author}
              </p>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
