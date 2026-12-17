import { useEffect, useState } from "react";

export default function useTmdbResults(path, delay = 0) {
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(true);
  useEffect(() => {
    setResults([]);
    setError("");
    const token = import.meta.env.VITE_API_TOKEN?.trim();
    setPending(Boolean(path && token));
    if (!path || !token) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("https://api.themoviedb.org/3/" + path, {
          headers: { Authorization: "Bearer " + token },
          signal: controller.signal,
        });
        if (response.status === 401)
          throw new Error("TMDB rechazó el token de acceso.");
        if (!response.ok) throw new Error();
        const json = await response.json();
        if (!Array.isArray(json.results)) throw new Error();
        if (!controller.signal.aborted)
          setResults(
            json.results.filter(
              (item) =>
                !item.media_type ||
                item.media_type === "movie" ||
                item.media_type === "tv",
            ),
          );
      } catch (err) {
        if (!controller.signal.aborted)
          setError(
            err.message.startsWith("TMDB")
              ? err.message
              : "No se pudo consultar TMDB.",
          );
      } finally {
        if (!controller.signal.aborted) setPending(false);
      }
    }, delay);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [path, delay]);
  return [results, error, pending];
}
