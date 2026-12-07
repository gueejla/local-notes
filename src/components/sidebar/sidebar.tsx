import { useState, useEffect } from "react";
import { exportNotesToZip } from "@/lib/export";
import { importNotesFromZip } from "@/lib/import";
import { useRef } from "react";
import { THEMES, type Theme } from "@/models/theme";
import { ALIGNS, type Align } from "@/models/align";

type Props = {
  sidebarOpen: boolean;
  refresh: () => void;
};

type UiStyle = "classic" | "modern";

export function Sidebar({ sidebarOpen, refresh }: Props) {
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem("theme") as Theme) || "light";
  });
  const [uiStyle, setUiStyle] = useState<UiStyle>(() =>
    localStorage.getItem("uiStyle") === "modern" ? "modern" : "classic",
  );
  const [compactDisplay, setCompactDisplay] = useState(
    () => localStorage.getItem("compactDisplay") === "true",
  );
  const [align, setAlign] = useState<Align>(() => {
    return (localStorage.getItem("align") as Align) || "left"
  });
  const [noteFontSize, setNoteFontSize] = useState<number>(() => {
    const savedSize = Number(localStorage.getItem("noteFontSize"));
    return Number.isInteger(savedSize) && savedSize >= 10 && savedSize <= 50
      ? savedSize
      : 16;
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
    document.documentElement.dataset.uiStyle = uiStyle;
    localStorage.setItem("uiStyle", uiStyle);
    document.documentElement.dataset.density = compactDisplay ? "compact" : "comfortable";
    localStorage.setItem("compactDisplay", String(compactDisplay));
    document.documentElement.dataset.align = align; // ← add
    localStorage.setItem("align", align);           // ← add
    document.documentElement.style.setProperty("--note-font-size", `${noteFontSize}px`);
    localStorage.setItem("noteFontSize", String(noteFontSize));
  }, [theme, uiStyle, compactDisplay, align, noteFontSize]);

  const onImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file
    if (!file) return;
    try {
      const count = await importNotesFromZip(file);
      refresh();
      alert(`Imported ${count} note${count === 1 ? "" : "s"}.`);
    } catch (err) {
      alert(`Import failed: ${err instanceof Error ? err.message : err}`);
    }
  };
  const fileRef = useRef<HTMLInputElement>(null);

  const themeLabel = (id: string): string => {
    return id
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  }

  return (
    <aside id="app-sidebar" className={`sidebar ${sidebarOpen ? "open" : ""}`}>
      <section className="sidebar-section">
        <h2>Theme</h2>
        <label htmlFor="theme-select" className="visually-hidden">
        Theme
        </label>
        <select
        id="theme-select"
        value={theme}
        onChange={(e) => setTheme(e.target.value as Theme)}
        >
        {THEMES.map((t) => (
          <option key={t} value={t}>
          {themeLabel(t)}
          </option>
        ))}
        </select>
      </section>

      <section className="sidebar-section">
        <h2>Appearance</h2>
        <button
          type="button"
          className="sidebar-setting-toggle"
          role="switch"
          aria-checked={uiStyle === "modern"}
          onClick={() =>
            setUiStyle((style) => (style === "modern" ? "classic" : "modern"))
          }
        >
          <span>Modern UI</span>
          <span className="appearance-toggle-track" aria-hidden="true">
            <span />
          </span>
        </button>
        <br/>
        <button
          type="button"
          className="sidebar-setting-toggle"
          role="switch"
          aria-checked={compactDisplay}
          onClick={() => setCompactDisplay((isCompact) => !isCompact)}
        >
          <span>Compact spacing</span>
          <span className="appearance-toggle-track" aria-hidden="true">
            <span />
          </span>
        </button>
      </section>

      <section className="sidebar-section">
        <h2>Text Alignment</h2>
        <label htmlFor="text-alignment" className="visually-hidden">
        Text Alignment
        </label>
        <select
        id="text-alignment"
        value={align}
        onChange={(e) => setAlign(e.target.value as Align)}
        >
        {ALIGNS.map(({value, label}) => (
          <option key={value} value={value}>
          {label}
          </option>
        ))}
        </select>
      </section>

      <section className="sidebar-section">
        <h2>Note Font Size</h2>
        <label htmlFor="note-font-size" className="visually-hidden">
          Note Font Size
        </label>
        <select
          id="note-font-size"
          value={noteFontSize}
          onChange={(e) => setNoteFontSize(Number(e.target.value))}
        >
          {Array.from({ length: 41 }, (_, index) => index + 10).map((size) => (
            <option key={size} value={size}>
              {size} px
            </option>
          ))}
        </select>
      </section>

      <section className="sidebar-section">
        <h2>Export</h2>
        <button onClick={() => exportNotesToZip().catch((e) => alert(String(e)))}>
        Export all notes to .zip
        </button>
      </section>

      <section className="sidebar-section">
        <h2>Import</h2>
        <input type="file" accept=".zip" onChange={onImport} hidden ref={fileRef} />
        <button onClick={() => fileRef.current?.click()}>
          Import from existing .zip
        </button>
      </section>

    </aside>
  );
}
