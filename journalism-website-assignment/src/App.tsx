import { useCallback, useEffect, useMemo, useState } from "react";
import { Editor } from "./components/Editor";
import { SEED, loadCustom, saveCustom, type Article } from "./data";
import { About, AnalyticsPage, ArticlePage, Home, LongreadsPage, NewsPage } from "./pages";

const NAV = [
  { to: "#/", label: "Главная" },
  { to: "#/news", label: "Новости" },
  { to: "#/analytics", label: "Аналитика" },
  { to: "#/longreads", label: "Лонгриды" },
  { to: "#/about", label: "О проекте" },
];

function useHash() {
  const [hash, setHash] = useState(window.location.hash || "#/");
  useEffect(() => {
    const on = () => {
      setHash(window.location.hash || "#/");
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return hash;
}

const TITLES: Record<string, string> = {
  "#/": "Контекст — интернет-журнал о политике, культуре, технологиях и медиа",
  "#/news": "Новости — Контекст",
  "#/analytics": "Аналитика — Контекст",
  "#/longreads": "Лонгриды — Контекст",
  "#/about": "О проекте — Контекст",
};

export default function App() {
  const hash = useHash();
  const [custom, setCustom] = useState<Article[]>(() => loadCustom());
  const [editor, setEditor] = useState(false);
  const [menu, setMenu] = useState(false);

  const all = useMemo(() => [...custom, ...SEED].sort((a, b) => +new Date(b.date) - +new Date(a.date)), [custom]);

  const publish = useCallback((a: Article) => {
    setCustom((c) => {
      const next = [a, ...c];
      saveCustom(next);
      return next;
    });
  }, []);
  const remove = useCallback((id: string) => {
    setCustom((c) => {
      const next = c.filter((a) => a.id !== id);
      saveCustom(next);
      return next;
    });
  }, []);

  useEffect(() => {
    setMenu(false);
    if (!hash.startsWith("#/a/")) document.title = TITLES[hash] ?? TITLES["#/"];
  }, [hash]);

  let page: React.ReactNode;
  if (hash.startsWith("#/a/")) {
    const id = hash.slice(4);
    page = <ArticlePage a={all.find((x) => x.id === id)} all={all} />;
  } else if (hash === "#/news") page = <NewsPage all={all} />;
  else if (hash === "#/analytics") page = <AnalyticsPage all={all} />;
  else if (hash === "#/longreads") page = <LongreadsPage all={all} />;
  else if (hash === "#/about") page = <About />;
  else page = <Home all={all} />;

  const today = new Date().toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const isActive = (to: string) => (to === "#/" ? hash === "#/" || hash === "" : hash.startsWith(to));

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 border-b border-neutral-300 bg-paper/95 backdrop-blur">
        <div className="hidden bg-ink py-1.5 text-xs text-white/70 md:block">
          <div className="mx-auto flex max-w-6xl justify-between px-4">
            <span className="capitalize">{today}</span>
            <span>Интернет-журнал о политике, культуре, технологиях и медиа</span>
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <a href="#/" className="font-display text-3xl font-extrabold tracking-tight" aria-label="Контекст — на главную">
            Контекст<span className="text-accent">.</span>
          </a>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Основная навигация">
            {NAV.map((n) => (
              <a
                key={n.to}
                href={n.to}
                className={`px-3 py-2 text-sm font-semibold transition hover:text-accent ${
                  isActive(n.to) ? "border-b-2 border-accent text-accent" : "border-b-2 border-transparent"
                }`}
              >
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditor(true)}
              className="bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent"
            >
              <span className="mr-1">✎</span>Редакция
            </button>
            <button
              className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 md:hidden"
              onClick={() => setMenu((m) => !m)}
              aria-label="Меню"
              aria-expanded={menu}
            >
              <span className={`h-0.5 w-6 bg-ink transition ${menu ? "translate-y-2 rotate-45" : ""}`} />
              <span className={`h-0.5 w-6 bg-ink transition ${menu ? "opacity-0" : ""}`} />
              <span className={`h-0.5 w-6 bg-ink transition ${menu ? "-translate-y-2 -rotate-45" : ""}`} />
            </button>
          </div>
        </div>
        {menu && (
          <nav className="border-t border-neutral-300 bg-paper md:hidden" aria-label="Мобильная навигация">
            {NAV.map((n) => (
              <a
                key={n.to}
                href={n.to}
                className={`block border-b border-neutral-200 px-4 py-3 font-semibold ${isActive(n.to) ? "text-accent" : ""}`}
              >
                {n.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1">{page}</main>

      <footer className="bg-ink text-white/70">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <p className="font-display text-3xl font-extrabold text-white">
              Контекст<span className="text-accent">.</span>
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed">
              Интернет-журнал для тех, кто хочет понимать, а не просто читать заголовки. Новости, аналитика, лонгриды.
            </p>
          </div>
          <div>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-white">Разделы</h2>
            <ul className="space-y-2 text-sm">
              {NAV.map((n) => (
                <li key={n.to}>
                  <a href={n.to} className="hover:text-white">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-white">Редакция</h2>
            <p className="text-sm">hello@kontekst.example</p>
            <p className="mt-2 text-sm">Фотографии: Pexels (авторы указаны в подписях).</p>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">
          © {new Date().getFullYear()} «Контекст». Учебный проект: тексты носят демонстрационный характер.
        </div>
      </footer>

      {editor && <Editor mine={custom} onClose={() => setEditor(false)} onPublish={publish} onDelete={remove} />}
    </div>
  );
}
