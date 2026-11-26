import { useCallback, useEffect, useState } from "react";
import { GALLERY_KEYS, IMAGES, type ImageMeta } from "../data";

/** Одиночное фото: figure + img с alt/title/width/height + figcaption с подписью и автором */
export function Figure({
  img,
  priority = false,
  className = "",
  wide = false,
}: {
  img: ImageMeta;
  priority?: boolean;
  className?: string;
  wide?: boolean;
}) {
  return (
    <figure className={`${wide ? "md:-mx-16" : ""} ${className}`}>
      <div className="overflow-hidden bg-neutral-200">
        <img
          src={img.src}
          alt={img.alt}
          title={img.title}
          width={img.width}
          height={img.height}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="photo aspect-[16/10] w-full object-cover"
        />
      </div>
      <figcaption className="mt-2 flex flex-col gap-0.5 border-l-2 border-accent pl-3 text-[13px] leading-snug text-neutral-600 sm:flex-row sm:gap-3">
        <span className="flex-1">{img.caption}</span>
        {img.credit && (
          <span className="shrink-0 text-neutral-500">
            Фото:{" "}
            {img.creditUrl ? (
              <a href={img.creditUrl} target="_blank" rel="noreferrer noopener" className="underline underline-offset-2 hover:text-accent">
                {img.credit}
              </a>
            ) : (
              img.credit
            )}
          </span>
        )}
      </figcaption>
    </figure>
  );
}

/** Фотогалерея с лайтбоксом (клавиши ← → Esc) */
export function Gallery({ keys = GALLERY_KEYS }: { keys?: string[] }) {
  const items = keys.map((k) => IMAGES[k]).filter(Boolean);
  const [open, setOpen] = useState<number | null>(null);

  const next = useCallback(() => setOpen((i) => (i === null ? i : (i + 1) % items.length)), [items.length]);
  const prev = useCallback(() => setOpen((i) => (i === null ? i : (i - 1 + items.length) % items.length)), [items.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, next, prev]);

  const current = open !== null ? items[open] : null;

  return (
    <section aria-label="Фотогалерея" className="not-prose">
      <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4">
        {items.map((img, i) => (
          <button
            key={img.src}
            onClick={() => setOpen(i)}
            className="group relative block overflow-hidden bg-neutral-200 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label={`Открыть фото: ${img.title}`}
          >
            <img
              src={img.src}
              alt={img.alt}
              title={img.title}
              width={img.width}
              height={img.height}
              loading="lazy"
              decoding="async"
              className="photo aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-10 text-xs font-medium leading-tight text-white">
              {img.title}
            </span>
          </button>
        ))}
      </div>

      {current && (
        <div
          className="fixed inset-0 z-[100] flex flex-col bg-black/95 p-4 text-white"
          role="dialog"
          aria-modal="true"
          aria-label="Просмотр фотографии"
          onClick={() => setOpen(null)}
        >
          <div className="flex items-center justify-between text-sm text-white/70">
            <span>
              {open! + 1} / {items.length}
            </span>
            <button onClick={() => setOpen(null)} className="rounded px-3 py-1 hover:bg-white/10" aria-label="Закрыть">
              Закрыть ✕
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <button onClick={prev} aria-label="Предыдущее фото" className="absolute left-0 z-10 rounded-full bg-black/50 px-3 py-2 text-2xl hover:bg-accent">
              ‹
            </button>
            <img src={current.src} alt={current.alt} title={current.title} className="max-h-full max-w-full object-contain" />
            <button onClick={next} aria-label="Следующее фото" className="absolute right-0 z-10 rounded-full bg-black/50 px-3 py-2 text-2xl hover:bg-accent">
              ›
            </button>
          </div>
          <div className="mx-auto max-w-2xl pt-3 text-center text-sm" onClick={(e) => e.stopPropagation()}>
            <p>{current.caption}</p>
            <p className="mt-1 text-white/60">Фото: {current.credit}</p>
          </div>
        </div>
      )}
    </section>
  );
}
