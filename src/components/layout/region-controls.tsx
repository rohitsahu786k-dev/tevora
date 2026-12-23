"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  countries,
  defaultLanguage,
  detectRegion,
  isCountry,
  isRTL,
  languageCodes,
  languageName,
} from "@/lib/region";

type Choice = { country: string; language: string };
type WidgetWindow = Window & {
  gtranslateSettings?: object;
  doGTranslate?: (pair: string) => void;
  gt_translate_script?: HTMLScriptElement;
  __GT?: {
    translator?: { error: boolean; finished: boolean; libReady: boolean };
  };
};
const preference = "onespace.region.v1";
const initial = { country: "GLOBAL", language: "en" };
const selectClass =
  "mt-2 min-h-11 w-full min-w-0 rounded-md border border-white/30 bg-transparent px-2 text-sm text-white focus-visible:outline-2 focus-visible:outline-emerald-300";
let loader: Promise<void> | undefined;

function loadTranslator() {
  const win = window as WidgetWindow;
  if (win.doGTranslate) return Promise.resolve();
  if (!loader) {
    win.gtranslateSettings = {
      default_language: "en",
      languages: languageCodes,
      wrapper_selector: "#onespace-translation",
      detect_browser_language: false,
    };
    loader = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.gtranslate.net/widgets/latest/dropdown.js";
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.onload = () => resolve();
      script.onerror = () => {
        loader = undefined;
        script.remove();
        reject(new Error("Translation unavailable"));
      };
      document.head.append(script);
    });
  }
  return loader;
}

function readPreference(): Choice | null {
  try {
    const value = JSON.parse(localStorage.getItem(preference) ?? "null");
    if (
      value &&
      isCountry(value.country) &&
      languageCodes.includes(value.language)
    )
      return value;
  } catch {
    /* Browsers may disable storage. */
  }
  return null;
}

export function RegionControls() {
  const [chosen, setChosen] = useState<Choice | null>(null);
  const [detected, setDetected] = useState(initial);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("");
  const pathname = usePathname();
  const { country, language } = chosen ?? detected;
  const disabled = /^\/(admin|login)(\/|$)/.test(pathname);
  const target = disabled ? "en" : language;
  useEffect(() => {
    const saved = readPreference();
    const controller = new AbortController();
    const sync = (event: StorageEvent) => {
      if (event.key === preference || event.key === null)
        setChosen(readPreference());
    };
    window.addEventListener("storage", sync);
    async function detect() {
      let code = "";
      try {
        const result = await fetch("/api/region", {
          cache: "no-store",
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(4000),
          ]),
        });
        if (result.ok) code = (await result.json()).country || "";
      } catch {
        /* Use the browser region when location is unavailable. */
      }
      if (!controller.signal.aborted) {
        setDetected(detectRegion(code, navigator.language));
        setReady(true);
      }
    }
    if (saved)
      queueMicrotask(() => {
        if (!controller.signal.aborted) {
          setChosen(saved);
          setReady(true);
        }
      });
    void detect();
    return () => {
      controller.abort();
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const win = window as WidgetWindow;
    const root = document.documentElement;
    let timer: number | undefined;
    function setDirection(lang: string) {
      root.lang = lang === "iw" ? "he" : lang;
      root.toggleAttribute("data-translated", lang !== "en");
      root.dir = isRTL(lang) ? "rtl" : "ltr";
    }
    function fallback() {
      if (cancelled) return;
      cancelled = true;
      window.clearInterval(timer);
      if (win.__GT?.translator?.libReady) win.doGTranslate?.("en|en");
      setDirection("en");
      setStatus("Translation unavailable. Showing English.");
    }
    async function translate() {
      if (target === "en" && !win.doGTranslate) {
        setDirection("en");
        setStatus("");
        return;
      }
      setStatus("Switching language…");
      const start = Date.now();
      if (target !== "en") {
        const timeout = window.setTimeout(fallback, 12000);
        try {
          await loadTranslator();
        } finally {
          window.clearTimeout(timeout);
        }
      }
      if (cancelled) return;
      if (!win.doGTranslate) throw new Error("Missing translator");
      // The widget may still be loading its engine after a rapid selection.
      let sent = false;
      function apply() {
        if (cancelled) return;
        const engine = win.__GT?.translator;
        if (Date.now() - start > 18000) {
          fallback();
          return;
        }
        if (!sent && (!win.gt_translate_script || engine?.libReady)) {
          win.doGTranslate?.("en|" + target);
          sent = true;
        }
        if (!sent) return;
        if (target === "en" || win.__GT?.translator?.finished) {
          window.clearInterval(timer);
          setDirection(target);
          setStatus("");
        } else if (win.__GT?.translator?.error) fallback();
      }
      timer = window.setInterval(apply, 150);
      apply();
    }
    void translate().catch(fallback);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [target, ready]);

  function save(choice: Choice | null) {
    setReady(true);
    setChosen(choice);
    try {
      if (choice) localStorage.setItem(preference, JSON.stringify(choice));
      else localStorage.removeItem(preference);
    } catch {
      /* Selection remains active during this visit. */
    }
  }
  return (
    <div className="min-w-0 space-y-4" id="regional-settings">
      <div>
        <label className="type-eyebrow text-white/70" htmlFor="region-selector">
          Country / Region
        </label>
        <select
          className={selectClass + " notranslate"}
          translate="no"
          dir="ltr"
          id="region-selector"
          value={country}
          onChange={(e) =>
            save({
              country: e.target.value,
              language: defaultLanguage(e.target.value),
            })
          }
        >
          <option className="text-graphite" value="GLOBAL">
            Global
          </option>
          {countries.map(({ code, name }) => (
            <option
              className="text-graphite"
              key={code}
              value={code}
              suppressHydrationWarning
            >
              {name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label
          className="type-eyebrow text-white/70"
          htmlFor="language-selector"
        >
          Language
        </label>
        <select
          className={selectClass + " notranslate"}
          translate="no"
          id="language-selector"
          dir="ltr"
          disabled={disabled}
          value={disabled ? "en" : language}
          onChange={(e) => save({ country, language: e.target.value })}
        >
          {languageCodes.map((code) => (
            <option
              key={code}
              value={code}
              className="text-graphite"
              suppressHydrationWarning
            >
              {languageName(code)}
            </option>
          ))}
        </select>
      </div>
      {chosen && (
        <button
          type="button"
          onClick={() => save(null)}
          className="text-left text-xs text-emerald-200 underline underline-offset-4"
        >
          Use automatic detection
        </button>
      )}
      <div
        translate="no"
        role="status"
        className="notranslate text-xs empty:hidden"
      >
        {status}
      </div>
      <div
        id="onespace-translation"
        hidden
        className="notranslate"
        translate="no"
      />
    </div>
  );
}

export function CopyrightYear({ initialYear }: { initialYear: number }) {
  const [year, setYear] = useState(initialYear);
  useEffect(() => {
    let timer: number;
    function update() {
      window.clearTimeout(timer);
      const now = new Date();
      const next = new Date(now.getFullYear() + 1, 0, 1);
      setYear(now.getFullYear());
      timer = window.setTimeout(
        update,
        Math.min(next.getTime() - now.getTime() + 50, 86400000),
      );
    }
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return (
    <time dateTime={String(year)} translate="no">
      {year}
    </time>
  );
}
