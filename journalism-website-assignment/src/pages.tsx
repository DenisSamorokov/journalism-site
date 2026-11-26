import { useEffect, useState } from "react";
import { BigCard, NewsRow, SectionTitle, Subscribe, Tag, TextCard, href } from "./components/Cards";
import { Figure, Gallery } from "./components/Media";
import { IMAGES, TYPE_LABEL, fmtDate, type Article } from "./data";

/* ------------------------------ Главная ------------------------------ */
export function Home({ all }: { all: Article[] }) {
  const longreads = all.filter((a) => a.type === "longread");
  const news = all.filter((a) => a.type === "news");
  const analytics = all.filter((a) => a.type === "analytics");
  const [featured, ...restLong] = longreads;

  return (
    <div className="page-in">
      <div className="mx-auto max-w-6xl px-4 pt-8 md:pt-12">
        {/* Первая полоса */}
        <div className="grid gap-10 lg:grid-cols-[1.7fr_1fr]">
          {featured && <BigCard a={featured} large />}
          <aside aria-label="Последние новости">
            <div className="mb-2 flex items-center gap-2 border-b-2 border-ink pb-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
              </span>
              <h2 className="font-display text-xl font-bold">Лента новостей</h2>
            </div>
            {news.slice(0, 5).map((a) => (
              <NewsRow key={a.id} a={a} />
            ))}
            <a href="#/news" className="mt-3 inline-block text-sm font-semibold text-accent hover:underline">
              Вся лента →
            </a>
          </aside>
        </div>

        {/* Аналитика */}
        <section className="mt-16">
          <SectionTitle title="Аналитика" to="#/analytics" sub="Разбираем причины и последствия" />
          <div className="grid gap-8 md:grid-cols-3">
            {analytics.slice(0, 3).map((a) => (
              <TextCard key={a.id} a={a} />
            ))}
          </div>
        </section>

        {/* Лонгриды */}
        {restLong.length > 0 && (
          <section className="mt-16">
            <SectionTitle title="Лонгриды" to="#/longreads" sub="Истории, которые не стыдно читать неспеша" />
            <div className="grid gap-10 md:grid-cols-2">
              {restLong.slice(0, 2).map((a) => (
                <BigCard key={a.id} a={a} />
              ))}
            </div>
          </section>
        )}

        {/* Фото и фотогалерея */}
        <section className="mt-16" aria-labelledby="photo-title">
          <SectionTitle title="Фото редакции" sub="Отдельный кадр и фотогалерея выпуска" />
          <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
            <Figure img={IMAGES.press} />
            <div>
              <Tag>Кадр выпуска</Tag>
              <h3 id="photo-title" className="mt-2 font-display text-2xl font-bold leading-tight">
                Десятки микрофонов — и одна история
              </h3>
              <p className="mt-3 leading-relaxed text-neutral-600">
                Перед брифингом редакции занимают места у трибуны. Этот кадр — иллюстрация к нашему лонгриду о том, как рождается новость.
              </p>
              <a href={featured ? href(featured) : "#/longreads"} className="mt-4 inline-block font-semibold text-accent hover:underline">
                Читать материал →
              </a>
            </div>
          </div>
          <div className="mt-8">
            <h3 className="mb-3 text-sm font-bold uppercase tracking-[0.14em] text-neutral-500">Фотогалерея</h3>
            <Gallery />
          </div>
        </section>
      </div>

      <div className="mt-16">
        <Subscribe />
      </div>
    </div>
  );
}

/* --------------------------- Разделы-списки --------------------------- */
function PageHead({ title, text }: { title: string; text: string }) {
  return (
    <header className="border-b border-neutral-300 pb-6">
      <h1 className="font-display text-4xl font-bold md:text-5xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-lg text-neutral-600">{text}</p>
    </header>
  );
}

export function NewsPage({ all }: { all: Article[] }) {
  const news = all.filter((a) => a.type === "news");
  const [cat, setCat] = useState("Все");
  const cats = ["Все", ...Array.from(new Set(news.map((n) => n.category)))];
  const list = cat === "Все" ? news : news.filter((n) => n.category === cat);
  const groups: Record<string, Article[]> = {};
  list.forEach((a) => {
    const k = fmtDate(a.date);
    (groups[k] ||= []).push(a);
  });

  return (
    <div className="page-in mx-auto max-w-6xl px-4 py-10 md:py-14">
      <PageHead title="Новости" text="Короткие заметки: что произошло, почему это важно и что известно на сейчас." />
      <div className="mt-8 grid gap-12 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Рубрики">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`border px-3 py-1.5 text-sm font-medium transition ${
                  cat === c ? "border-ink bg-ink text-white" : "border-neutral-300 hover:border-ink"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          {Object.entries(groups).map(([day, items]) => (
            <section key={day} className="mb-8">
              <h2 className="mb-1 text-sm font-bold uppercase tracking-[0.14em] text-neutral-500">{day}</h2>
              <div>
                {items.map((a) => (
                  <NewsRow key={a.id} a={a} />
                ))}
              </div>
            </section>
          ))}
          {list.length === 0 && <p className="text-neutral-500">В этой рубрике пока нет новостей.</p>}
        </div>
        <aside className="space-y-8">
          <h2 className="border-b-2 border-ink pb-2 font-display text-xl font-bold">Читайте также</h2>
          {all
            .filter((a) => a.type === "longread")
            .slice(0, 2)
            .map((a) => (
              <BigCard key={a.id} a={a} />
            ))}
        </aside>
      </div>
    </div>
  );
}

export function AnalyticsPage({ all }: { all: Article[] }) {
  const list = all.filter((a) => a.type === "analytics");
  return (
    <div className="page-in mx-auto max-w-6xl px-4 py-10 md:py-14">
      <PageHead title="Аналитика" text="Объясняем, как устроены процессы за заголовками: с цифрами, контекстом и без паники." />
      <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {list.map((a) => (
          <TextCard key={a.id} a={a} />
        ))}
      </div>
      <div className="mt-16">
        <Gallery keys={["newsroom", "readers"]} />
      </div>
    </div>
  );
}

export function LongreadsPage({ all }: { all: Article[] }) {
  const list = all.filter((a) => a.type === "longread");
  return (
    <div className="page-in mx-auto max-w-6xl px-4 py-10 md:py-14">
      <PageHead title="Лонгриды" text="Большие тексты с фотографиями и героями. Время читать — 8–12 минут." />
      <div className="mt-10 grid gap-12 md:grid-cols-2">
        {list.map((a, i) => (
          <div key={a.id} className={i === 0 ? "md:col-span-2" : ""}>
            <BigCard a={a} large={i === 0} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ О проекте ------------------------------ */
export function About() {
  const facts = [
    ["Аудитория", "Молодые люди 20–35 лет, которым интересны политика, культура, технологии и медиа."],
    ["Тональность", "Интеллигентная, но доступная. Без официоза и без панибратства."],
    ["Форматы", "Новостная лента — коротко и по делу. Аналитика и лонгриды — для тех, кто хочет разобраться."],
    ["Задача", "Привлекать подписчиков и регулярно публиковать качественный контент."],
  ];
  return (
    <div className="page-in">
      <div className="mx-auto max-w-4xl px-4 py-10 md:py-14">
        <PageHead title="О проекте" text="«Контекст» — интернет-журнал, который помогает понять, что стоит за новостью." />

        <div className="mt-10 font-text text-lg leading-relaxed text-neutral-800">
          <p className="drop">
            Мы запустили «Контекст» как издание в двух форматах. Первый — быстрая новостная лента: короткие заметки, которые читаются за минуту. Второй —
            лонгриды и аналитика: большие материалы для вечернего чтения, где есть место героям, цифрам и объяснениям.
          </p>
          <p className="mt-5">
            Название отражает позицию редакции: любая новость значит что-то только в контексте — исторического, политического, культурного,
            технологического. Наша работа — этот контекст вернуть.
          </p>
        </div>

        <dl className="mt-10 grid gap-px bg-neutral-300 sm:grid-cols-2">
          {facts.map(([t, d]) => (
            <div key={t} className="bg-paper p-6">
              <dt className="text-xs font-bold uppercase tracking-[0.14em] text-accent">{t}</dt>
              <dd className="mt-2 leading-relaxed">{d}</dd>
            </div>
          ))}
        </dl>

        <figure className="mt-12">
          <Figure img={IMAGES.newsroom} />
        </figure>

        <section className="mt-14">
          <h2 className="font-display text-3xl font-bold">Принципы редакции</h2>
          <ol className="mt-5 space-y-4 font-text text-lg">
            {[
              "Проверяем факты и указываем источники.",
              "Признаём ошибки публично и быстро исправляем.",
              "Отделяем новость от мнения — каждый материал имеет понятную рубрику.",
              "Не перегружаем: на главной не больше десяти материалов.",
              "Подписываем иллюстрации и указываем авторов фотографий.",
            ].map((t, i) => (
              <li key={t} className="flex gap-4">
                <span className="font-display text-3xl font-bold leading-none text-accent">{i + 1}</span>
                <span>{t}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14 bg-ink p-8 text-white">
          <h2 className="font-display text-2xl font-bold">Как мы публикуем без программистов</h2>
          <p className="mt-3 text-white/80">
            Нажмите «Редакция» в шапке сайта — откроется панель. Выберите раздел, впишите заголовок, лид и текст, добавьте фото с подписью и
            alt-текстом и нажмите «Опубликовать». Материал сразу появится на сайте.
          </p>
        </section>

        <section className="mt-14">
          <h2 className="font-display text-3xl font-bold">Фотоматериалы</h2>
          <p className="mt-3 max-w-2xl text-neutral-600">
            Все четыре иллюстрации обработаны единообразно: кадрированы до 16:10, сжаты для быстрой загрузки, снабжены alt-текстом, названием,
            подписью и указанием автора.
          </p>
          <div className="mt-6">
            <Gallery />
          </div>
        </section>

        <section className="mt-14 border-t border-neutral-300 pt-8 text-neutral-600">
          <h2 className="font-display text-2xl font-bold text-ink">Контакты</h2>
          <p className="mt-2">
            Редакция: <a href="mailto:hello@kontekst.example" className="text-accent hover:underline">hello@kontekst.example</a>
          </p>
          <p className="mt-1">Предложить тему или присоединиться к команде — напишите нам.</p>
        </section>
      </div>
    </div>
  );
}

/* ----------------------------- Материал ----------------------------- */
function Body({ a }: { a: Article }) {
  const blocks = a.body.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  let firstPara = true;
  return (
    <div className="space-y-6 font-text text-[19px] leading-[1.75] text-neutral-800">
      {blocks.map((b, i) => {
        if (b.startsWith("## ")) return (
          <h2 key={i} className="pt-4 font-display text-2xl font-bold leading-tight text-ink md:text-3xl">
            {b.slice(3)}
          </h2>
        );
        if (b.startsWith("> ")) return (
          <blockquote key={i} className="border-l-4 border-accent py-1 pl-5 font-display text-2xl italic leading-snug text-ink md:-ml-8 md:pl-8">
            {b.slice(2)}
          </blockquote>
        );
        if (b === "[gallery]") return (
          <div key={i} className="md:-mx-16">
            <Gallery />
          </div>
        );
        const m = b.match(/^\[photo:(\w+)\]$/);
        if (m) {
          const img = IMAGES[m[1]];
          if (!img || img.src === a.cover?.src) return null;
          return <Figure key={i} img={img} wide className="my-8" />;
        }
        const drop = firstPara && a.type === "longread";
        firstPara = false;
        return (
          <p key={i} className={drop ? "drop" : ""}>
            {b}
          </p>
        );
      })}
    </div>
  );
}

export function ArticlePage({ a, all }: { a?: Article; all: Article[] }) {
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const on = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? (h.scrollTop / max) * 100 : 0);
    };
    window.addEventListener("scroll", on, { passive: true });
    on();
    return () => window.removeEventListener("scroll", on);
  }, [a?.id]);

  useEffect(() => {
    if (a) document.title = `${a.title} — Контекст`;
  }, [a]);

  if (!a)
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-4xl font-bold">Материал не найден</h1>
        <p className="mt-3 text-neutral-600">Возможно, он был удалён или ссылка устарела.</p>
        <a href="#/" className="mt-6 inline-block bg-ink px-5 py-3 font-semibold text-white hover:bg-accent">
          На главную
        </a>
      </div>
    );

  const section = a.type === "news" ? "#/news" : a.type === "analytics" ? "#/analytics" : "#/longreads";
  const related = all.filter((x) => x.type === a.type && x.id !== a.id).slice(0, 3);

  return (
    <div className="page-in">
      <div className="fixed inset-x-0 top-0 z-[60] h-1 bg-transparent">
        <div className="h-full bg-accent transition-[width] duration-100" style={{ width: `${progress}%` }} />
      </div>

      <article className="mx-auto max-w-3xl px-4 py-10 md:py-14">
        <nav className="text-sm text-neutral-500" aria-label="Хлебные крошки">
          <a href="#/" className="hover:text-accent">Главная</a> / <a href={section} className="hover:text-accent">{TYPE_LABEL[a.type] === "Лонгрид" ? "Лонгриды" : TYPE_LABEL[a.type]}</a>
        </nav>

        <header className="mt-5">
          <Tag>{a.category}</Tag>
          <h1 className="mt-3 font-display text-3xl font-bold leading-[1.15] md:text-5xl">{a.title}</h1>
          <p className="mt-5 font-text text-xl leading-relaxed text-neutral-600">{a.lead}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-neutral-300 py-3 text-sm text-neutral-600">
            <span className="font-semibold text-ink">{a.author}</span>
            <time dateTime={a.date}>{fmtDate(a.date, true)}</time>
            {a.type !== "news" && <span>{a.readTime} мин чтения</span>}
            <button
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="ml-auto font-semibold text-accent hover:underline"
            >
              {copied ? "Ссылка скопирована ✓" : "Скопировать ссылку"}
            </button>
          </div>
        </header>

        {a.cover && <Figure img={a.cover} priority wide className="mt-8" />}

        <div className="mt-10">
          <Body a={a} />
        </div>
      </article>

      {related.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-16">
          <SectionTitle title="Читайте также" />
          <div className="grid gap-8 md:grid-cols-3">
            {related.map((r) => (r.type === "news" ? <NewsCardLite key={r.id} a={r} /> : <TextCard key={r.id} a={r} />))}
          </div>
        </section>
      )}
      <Subscribe dark />
    </div>
  );
}

function NewsCardLite({ a }: { a: Article }) {
  return (
    <a href={href(a)} className="group block border-t-2 border-ink pt-4">
      <Tag>{a.category}</Tag>
      <h3 className="mt-2 font-display text-xl font-bold leading-snug group-hover:text-accent">{a.title}</h3>
      <p className="mt-2 text-sm text-neutral-600">{a.lead}</p>
    </a>
  );
}
