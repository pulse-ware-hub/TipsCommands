import { useLayoutEffect, type KeyboardEvent, type PointerEvent } from "react";
import { t } from "../i18n";

const COLUMNS = {
  sidebar: { key: "pv.sidebarWidth", def: 250, min: 180, max: 420 },
  list: { key: "pv.listWidth", def: 310, min: 220, max: 560 },
};

/** Poignée au bord droit d'un volet : glisser ou flèches pour changer sa largeur (mémorisée), double-clic pour la rétablir. */
export function ColumnResizer({ column }: { column: keyof typeof COLUMNS }) {
  const { key, def, min, max } = COLUMNS[column];

  const apply = (width: number) => {
    const w = Math.round(Math.min(max, Math.max(min, width)));
    document.documentElement.style.setProperty(`--${column}-width`, `${w}px`);
    localStorage.setItem(key, String(w));
  };

  useLayoutEffect(() => {
    apply(Number(localStorage.getItem(key)) || def);
  }, []);

  /** Largeur affichée (la fenêtre peut être trop étroite pour la largeur demandée). */
  const paneWidth = (handle: HTMLElement) => handle.parentElement!.getBoundingClientRect().width;

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const handle = e.currentTarget;
    const startX = e.clientX;
    const startW = paneWidth(handle);
    handle.setPointerCapture(e.pointerId);
    handle.onpointermove = (m) => apply(startW + m.clientX - startX);
    handle.onlostpointercapture = () => {
      handle.onpointermove = null;
    };
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    apply(paneWidth(e.currentTarget) + (e.key === "ArrowRight" ? 16 : -16));
  };

  return (
    <div
      className="col-resizer"
      role="separator"
      aria-orientation="vertical"
      aria-label={t("app.resizeColumn")}
      title={t("app.resizeColumn")}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      onDoubleClick={() => apply(def)}
    />
  );
}
