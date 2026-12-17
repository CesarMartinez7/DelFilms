import { useEffect, useState, useRef } from "react";
import { Pause, Play } from "lucide-react";
import { useReducedMotion } from "motion/react";
import "./Slides.css";

export function useSlides(count, blocked = false) {
  const [index, select] = useState(0);
  const reduced = useReducedMotion();
  const [manual, pause] = useState(null);
  const [visible, setVisible] = useState(true);
  const root = useRef(null);
  const paused = manual ?? Boolean(reduced);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (count < 2 || paused || blocked || !visible) return;
    let timer;
    function schedule() {
      clearTimeout(timer);
      if (!document.hidden)
        timer = setTimeout(() => {
          if (
            root.current?.querySelector(
              ".heroLinks :focus-visible, .sling-button__pad[data-held]",
            )
          ) {
            schedule();
            return;
          }
          select((index + 1) % count);
        }, 8000);
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [count, index, paused, blocked, visible]);
  const control =
    count > 1 ? (
      <button
        type="button"
        className="slideToggle"
        aria-label={paused ? "Reanudar presentación" : "Pausar presentación"}
        onClick={() => pause(!paused)}
      >
        {paused ? (
          <Play size={14} fill="currentColor" />
        ) : (
          <Pause size={14} fill="currentColor" />
        )}
      </button>
    ) : null;
  return {
    index,
    select,
    control,
    root,
    stopped: paused || blocked || !visible,
  };
}

export function Scene({ src, className, stopped }) {
  const [shown, setShown] = useState(src);
  useEffect(() => {
    if (src === shown) return;
    const image = new Image();
    image.onload = () => setShown(src);
    image.src = src;
    return () => {
      image.onload = null;
    };
  }, [src, shown]);
  return (
    <img
      className={className + " movingScene"}
      key={shown}
      src={shown}
      alt=""
      fetchpriority="high"
      style={{ animationPlayState: stopped ? "paused, running" : "running" }}
    />
  );
}
