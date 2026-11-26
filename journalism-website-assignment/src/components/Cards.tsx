import { useState } from "react";
import { addSubscriber, fmtDate, fmtTime, TYPE_LABEL, type Article } from "../data";

export const href = (a: Article) => `#/a/${a.id}`;

export function Tag({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <span className={`text-[11px] font-bold uppercase tracking-[0.14em] ${dark ? "text-white/80" : "text-accent"}`}>{children}</span>
  );
}

/** Крупная карточка с фото (лонгриды) */
export function BigCard({ a, large = false }: { a: Article; large?: boolean }) {
  return (
    <article className="group">
      <a href={href(a)} className="block">
        {a.cover && (
          <div className="overflow-hidden bg-neutral-200">
            <img
              src={a.cover.src}
              alt={a.cover.alt}
              title={a.cover.title}
              width={a.cover.width}
              height={a.cover.height}
              loading="lazy"
              decoding="async"
              className="photo aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-105"
            />
          </div>
        )}
        <div className="mt-4 flex items-center gap-3 text-xs text-neutral-500">
          <Tag>{a.category}</Tag>
          <span>{a.readTime} мин чтения</span>
        </div>
        <h3
          className={`mt-2 font-display font-bold leading-tight group-hover:text-accent ${large ? "text-3xl md:text-4xl" : "text-2xl"}`}
        >
          {a.title}
        </h3>
        <p className="mt-2 text-[15px] leading-relaxed text-neutral-600">{a.lead}</p>
        <p className="mt-3 text-xs text-neutral-500">
          {a.author} · {fmtDate(a.date)}
        </p>
      </a>
    </article>
  );
}

/** Текстовая карточка (аналитика) */
export function TextCard({ a }: { a: Article }) {
  return (
    <article className="group border-t-2 border-ink pt-4">
      <a href={href(a)} className="block">
        <div className="flex items-center gap-3 text-xs text-neutral-500">
          <Tag>{a.category}</Tag>
          <span>{a.readTime} мин</span>
        </div>
        <h3 className="mt-2 font-display text-xl font-bold leading-snug group-hover:text-accent">{a.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-neutral-600">{a.lead}</p>
        <p className="mt-3 text-xs text-neutral-500">
          {a.author} · {fmtDate(a.date)}
        </p>
      </a>
    </article>
  );
}

/** Строка новостной ленты */
export function NewsRow({ a, showDate = false }: { a: Article; showDate?: boolean }) {
  return (
    <article className="group border-b border-neutral-200 py-4 last:border-0">
      <a href={href(a)} className="flex gap-4">
        <time dateTime={a.date} className="w-14 shrink-0 pt-0.5 text-sm font-semibold tabular-nums text-accent">
          {fmtTime(a.date)}
          {showDate && <span className="block text-[11px] font-normal text-neutral-500">{fmtDate(a.date)}</span>}
        </time>
        <div>
          <h3 className="font-semibold leading-snug group-hover:text-accent">{a.title}</h3>
          <p className="mt-1 text-sm text-neutral-500">{a.category}</p>
        </div>
      </a>
    </article>
  );
}

export function SectionTitle({ title, to, sub }: { title: string; to?: string; sub?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between border-b-2 border-ink pb-2">
      <div>
        <h2 className="font-display text-2xl font-bold md:text-3xl">{title}</h2>
        {sub && <p className="mt-1 text-sm text-neutral-500">{sub}</p>}
      </div>
      {to && (
        <a href={to} className="text-sm font-semibold text-accent hover:underline">
          Все материалы →
        </a>
      )}
    </div>
  );
}

export function Subscribe({ dark = false }: { dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  return (
    <section className={`${dark ? "bg-ink text-white" : "bg-accent text-white"} px-6 py-10 md:px-12 md:py-14`}>
      <div className="mx-auto grid max-w-5xl items-center gap-6 md:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl font-bold leading-tight md:text-4xl">Главное за неделю — в одном письме</h2>
          <p className="mt-3 text-white/85">
            Раз в неделю: три новости, одна аналитика и лонгрид, который стоит прочитать. Без спама и рекламы.
          </p>
        </div>
        {done ? (
          <p className="rounded bg-white/15 p-5 text-lg font-medium" role="status">
            Спасибо! Мы отправили письмо с подтверждением на {email}.
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addSubscriber(email.trim());
              setDone(true);
            }}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <label className="sr-only" htmlFor={`email-${dark}`}>
              Ваш e-mail
            </label>
            <input
              id={`email-${dark}`}
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@mail.ru"
              className="min-w-0 flex-1 rounded-none border-2 border-white bg-transparent px-4 py-3 text-white placeholder-white/60 focus:bg-white/10 focus:outline-none"
            />
            <button className="bg-white px-6 py-3 font-semibold text-ink transition hover:bg-ink hover:text-white">Подписаться</button>
          </form>
        )}
      </div>
    </section>
  );
}

export { TYPE_LABEL };
