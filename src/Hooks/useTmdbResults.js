import { useEffect, useState } from "react";

export default function useTmdbResults(path, delay = 0) {
  const [responseData, setResponseData] = useState(null);
  const token = import.meta.env.VITE_API_TOKEN?.trim();
  useEffect(() => {
    setResponseData(null);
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
          setResponseData({
            path,
            results: json.results.filter(
              (item) =>
                !item.media_type ||
                item.media_type === "movie" ||
                item.media_type === "tv",
            ),
          });
      } catch (err) {
        if (!controller.signal.aborted)
          setResponseData({
            path,
            error: err.message.startsWith("TMDB")
              ? err.message
              : "No se pudo consultar TMDB.",
          });
      }
    }, delay);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [path, delay, token]);
  if (!path || !token) return [[], "", false];
  if (responseData?.path !== path) return [[], "", true];
  return [responseData.results || [], responseData.error || "", false];
}
