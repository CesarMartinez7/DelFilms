import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const positions = new Map();

export default function usePagePosition() {
  const { key } = useLocation();
  const action = useNavigationType();
  useLayoutEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    return () => {
      history.scrollRestoration = previous;
    };
  }, []);

  useLayoutEffect(() => {
    const top = (action === "POP" && positions.get(key)?.top) || 0;
    const root = document.getElementById("root");
    // Las filas pueden tardar en recuperar su altura tras cargar desde TMDB.
    function restore() {
      window.scrollTo({ top, behavior: "instant" });
      if (Math.abs(window.scrollY - top) < 1) stop();
    }
    const observer = new ResizeObserver(restore);
    function stop() {
      observer.disconnect();
      clearTimeout(timer);
      window.removeEventListener("pointerdown", stop);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("keydown", stop);
    }
    const timer = setTimeout(stop, 4000);
    observer.observe(root);
    window.addEventListener("pointerdown", stop);
    window.addEventListener("wheel", stop);
    window.addEventListener("keydown", stop);
    restore();
    return () => {
      stop();
      const rows = new Map();
      for (const row of document.querySelectorAll("[data-scroll-row]")) {
        if (row.scrollLeft) rows.set(row.dataset.scrollRow, row.scrollLeft);
      }
      positions.set(key, { top: window.scrollY, rows });
      if (positions.size > 40) positions.delete(positions.keys().next().value);
    };
  }, [key, action]);
}

export function useRowPosition(loaded) {
  const row = useRef(null);
  const { key } = useLocation();
  useLayoutEffect(() => {
    if (!loaded || !row.current) return;
    const left = positions.get(key)?.rows.get(row.current.dataset.scrollRow);
    if (left) row.current.scrollLeft = left;
  }, [key, loaded]);
  return row;
}
