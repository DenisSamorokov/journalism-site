import { useEffect, useState } from "react";
import { CATEGORIES, IMAGES, TYPE_LABEL, fmtDate, type Article, type ArticleType, type ImageMeta } from "../data";

/** Обрезка до 16:10, масштабирование до 1200 px и сжатие JPEG — «обработка» загруженного фото */
function processImage(file: File): Promise<{ src: string; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const targetW = 1200;
        const targetH = 750;
        const ratio = targetW / targetH;
        let sw = img.width;
        let sh = img.height;
        if (sw / sh > ratio) sw = sh * ratio;
        else sh = sw / ratio;
        const sx = (img.width - sw) / 2;
        const sy = (img.height - sh) / 2;
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        canvas.getContext("2d")!.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        resolve({ src: canvas.toDataURL("image/jpeg", 0.8), width: targetW, height: targetH });
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

const field =
  "w-full border border-neutral-300 bg-white px-3 py-2 text-[15px] focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent";
const label = "mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-600";

export function Editor({
  mine,
  onClose,
  onPublish,
  onDelete,
}: {
  mine: Article[];
  onClose: () => void;
  onPublish: (a: Article) => void;
  onDelete: (id: string) => void;
}) {
  const [type, setType] = useState<ArticleType>("news");
  const [title, setTitle] = useState("");
  const [lead, setLead] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [author, setAuthor] = useState("Главный редактор");
  const [body, setBody] = useState("");
  const [coverKey, setCoverKey] = useState("");
  const [upload, setUpload] = useState<{ src: string; width: number; height: number } | null>(null);
  const [alt, setAlt] = useState("");
  const [caption, setCaption] = useState("");
  const [credit, setCredit] = useState("");
  const [tab, setTab] = useState<"new" | "list">("new");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    let cover: ImageMeta | undefined;
    if (upload) {
      cover = {
        src: upload.src,
        width: upload.width,
        height: upload.height,
        alt: alt || title,
        title,
        caption,
        credit,
      };
    } else if (coverKey) {
      cover = IMAGES[coverKey];
    }
    const words = body.trim().split(/\s+/).length;
    const a: Article = {
      id: "u" + Date.now(),
      type,
      title: title.trim(),
      lead: lead.trim(),
      category,
      author: author.trim() || "Редакция",
      date: new Date().toISOString(),
      readTime: Math.max(1, Math.round(words / 180)),
      cover,
      body: body.trim() || lead.trim(),
      custom: true,
    };
    onPublish(a);
    window.location.hash = `#/a/${a.id}`;
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[90] flex justify-end bg-black/60" onClick={onClose} role="dialog" aria-modal="true" aria-label="Редакторская панель">
      <div className="flex h-full w-full max-w-2xl flex-col overflow-hidden bg-paper shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-neutral-300 bg-ink px-5 py-4 text-white">
          <div>
            <h2 className="font-display text-xl font-bold">Редакторская панель</h2>
            <p className="text-xs text-white/60">Публикация без программистов</p>
          </div>
          <button onClick={onClose} className="rounded px-3 py-1 hover:bg-white/10" aria-label="Закрыть">
            ✕
          </button>
        </div>

        <div className="flex border-b border-neutral-300 text-sm font-semibold">
          {[
            ["new", "Новый материал"],
            ["list", `Мои публикации (${mine.length})`],
          ].map(([k, t]) => (
            <button
              key={k}
              onClick={() => setTab(k as "new" | "list")}
              className={`flex-1 px-4 py-3 ${tab === k ? "border-b-2 border-accent text-accent" : "text-neutral-500 hover:text-ink"}`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === "new" ? (
            <form onSubmit={submit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={label} htmlFor="f-type">
                    Раздел
                  </label>
                  <select id="f-type" className={field} value={type} onChange={(e) => setType(e.target.value as ArticleType)}>
                    {(Object.keys(TYPE_LABEL) as ArticleType[]).map((t) => (
                      <option key={t} value={t}>
                        {t === "analytics" ? "Аналитика" : t === "longread" ? "Лонгриды" : "Новости"}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={label} htmlFor="f-cat">
                    Рубрика
                  </label>
                  <select id="f-cat" className={field} value={category} onChange={(e) => setCategory(e.target.value)}>
                    {CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={label} htmlFor="f-title">
                  Заголовок
                </label>
                <input id="f-title" required className={field} value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div>
                <label className={label} htmlFor="f-lead">
                  Лид (1–2 предложения)
                </label>
                <textarea id="f-lead" required rows={2} className={field} value={lead} onChange={(e) => setLead(e.target.value)} />
              </div>
              <div>
                <label className={label} htmlFor="f-author">
                  Автор
                </label>
                <input id="f-author" className={field} value={author} onChange={(e) => setAuthor(e.target.value)} />
              </div>
              <div>
                <label className={label} htmlFor="f-body">
                  Текст
                </label>
                <textarea id="f-body" rows={9} className={`${field} font-text`} value={body} onChange={(e) => setBody(e.target.value)} />
                <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                  Абзацы разделяйте пустой строкой. <code className="bg-neutral-200 px-1">## Подзаголовок</code>,{" "}
                  <code className="bg-neutral-200 px-1">&gt; Цитата</code>, <code className="bg-neutral-200 px-1">[photo:press]</code> — фото (press, readers,
                  newsroom, ai), <code className="bg-neutral-200 px-1">[gallery]</code> — фотогалерея.
                </p>
              </div>

              <fieldset className="space-y-3 border border-neutral-300 bg-white p-4">
                <legend className="px-2 text-xs font-semibold uppercase tracking-wide text-neutral-600">Иллюстрация</legend>
                <div>
                  <label className={label} htmlFor="f-cover">
                    Из библиотеки редакции
                  </label>
                  <select
                    id="f-cover"
                    className={field}
                    value={coverKey}
                    onChange={(e) => {
                      setCoverKey(e.target.value);
                      setUpload(null);
                    }}
                  >
                    <option value="">Без иллюстрации</option>
                    {Object.entries(IMAGES).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={label} htmlFor="f-file">
                    …или загрузить своё фото
                  </label>
                  <input
                    id="f-file"
                    type="file"
                    accept="image/*"
                    className="block w-full text-sm file:mr-3 file:border-0 file:bg-ink file:px-4 file:py-2 file:text-white hover:file:bg-accent"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setUpload(await processImage(f));
                      setCoverKey("");
                    }}
                  />
                  <p className="mt-1 text-xs text-neutral-500">Фото автоматически обрежется до 16:10 и сожмётся.</p>
                </div>
                {upload && (
                  <>
                    <img src={upload.src} alt="Предпросмотр обработанного фото" className="aspect-[16/10] w-40 object-cover" />
                    <div>
                      <label className={label} htmlFor="f-alt">
                        Alt-текст (описание для незрячих и поисковиков)
                      </label>
                      <input id="f-alt" required className={field} value={alt} onChange={(e) => setAlt(e.target.value)} />
                    </div>
                    <div>
                      <label className={label} htmlFor="f-cap">
                        Подпись
                      </label>
                      <input id="f-cap" className={field} value={caption} onChange={(e) => setCaption(e.target.value)} />
                    </div>
                    <div>
                      <label className={label} htmlFor="f-credit">
                        Автор фото / источник
                      </label>
                      <input id="f-credit" required className={field} value={credit} onChange={(e) => setCredit(e.target.value)} />
                    </div>
                  </>
                )}
              </fieldset>

              <button className="w-full bg-accent py-3 font-semibold text-white transition hover:bg-accent-dark">Опубликовать на сайте</button>
              <p className="text-center text-xs text-neutral-500">Материал сохраняется в браузере и сразу появляется в ленте.</p>
            </form>
          ) : mine.length === 0 ? (
            <p className="py-10 text-center text-neutral-500">Вы пока ничего не опубликовали. Создайте первый материал!</p>
          ) : (
            <ul className="divide-y divide-neutral-200">
              {mine.map((a) => (
                <li key={a.id} className="flex items-start justify-between gap-3 py-3">
                  <div>
                    <a href={`#/a/${a.id}`} onClick={onClose} className="font-semibold hover:text-accent">
                      {a.title}
                    </a>
                    <p className="text-xs text-neutral-500">
                      {TYPE_LABEL[a.type]} · {fmtDate(a.date, true)}
                    </p>
                  </div>
                  <button
                    onClick={() => confirm("Удалить материал?") && onDelete(a.id)}
                    className="shrink-0 text-sm text-neutral-500 hover:text-accent"
                  >
                    Удалить
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
