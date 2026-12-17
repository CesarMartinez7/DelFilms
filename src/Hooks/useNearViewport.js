import { useEffect, useRef, useState } from "react";

// Compartir los observadores evita crear uno por cada título.
function watch(options, once = false) {
  const listeners = new Map();
  let observer;
  return (element, update) => {
    if (typeof IntersectionObserver === "undefined") {
      update(true);
      return;
    }
    observer ??= new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (once && !isIntersecting) continue;
        listeners.get(target)?.(isIntersecting);
        if (once) observer.unobserve(target);
      }
    }, options);
    listeners.set(element, update);
    observer.observe(element);
    return () => {
      observer.unobserve(element);
      listeners.delete(element);
    };
  };
}

const watchRow = watch({ rootMargin: "1000px 0px" }, true);
const watchPoster = watch({
  rootMargin: "280px 0px",
  // Incluye las próximas portadas del carrusel horizontal.
  scrollMargin: "0px 230px",
});

export default function useNearViewport(once = false) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observe = once ? watchRow : watchPoster;
    return observe(ref.current, setNear);
  }, [once]);
  return [ref, near];
}
