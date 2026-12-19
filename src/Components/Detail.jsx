import LoadingSkeleton from "./LoadingSkeleton";
import MovieFeature from "./MovieFeature";
import { useEffect, useState } from "react";

const token = import.meta.env.VITE_API_TOKEN;
export function saved(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list)
      ? [
          ...new Set(
            list.map(Number).filter((id) => Number.isInteger(id) && id > 0),
          ),
        ]
      : [];
  } catch {
    return [];
  }
}
export async function getTitle(path, signal, expanded = false) {
  if (!token || !/^(movie|tv)\/\d+$/.test(path)) throw new Error();
  const ratings = path.startsWith("tv/") ? "content_ratings" : "release_dates";
  const res = await fetch(
    "https://api.themoviedb.org/3/" +
      path +
      "?language=es-CO" +
      (expanded
        ? "&append_to_response=images,credits,videos,recommendations," + ratings + "&include_image_language=es,en,null"
        : ""),
    { signal, headers: { Authorization: "Bearer " + token } },
  );
  if (!res.ok && expanded && res.status >= 500) return getTitle(path, signal);
  if (!res.ok) throw new Error();
  return res.json();
}

export default function Detail({ id, series }) {
  const key = series ? "seriesFavorite" : "movieFavorite";
  const [item, setItem] = useState(null);
  const [added, setAdded] = useState(() => saved(key).includes(+id));
  useEffect(() => {
    const controller = new AbortController();
    getTitle((series ? "tv/" : "movie/") + id, controller.signal, true)
      .then(setItem)
      .catch(() => {
        if (!controller.signal.aborted) setItem(false);
      });
    return () => controller.abort();
  }, [id, series]);
  if (item === null) return <LoadingSkeleton />;
  if (!item)
    return <main className="wrap page">No se pudo cargar el título.</main>;
  const title = item.title || item.name;
  const img = item.poster_path
    ? "https://image.tmdb.org/t/p/w500" + item.poster_path
    : null;
  function toggle() {
    localStorage.setItem(
      key,
      JSON.stringify(
        added ? saved(key).filter((x) => x !== +id) : [...saved(key), +id],
      ),
    );
    setAdded(!added);
  }
  async function download() {
    const res = await fetch(img);
    if (!res.ok) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(await res.blob());
    a.download = title + ".jpg";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  return (
    <MovieFeature
      movie={item}
      series={series}
      added={added}
      toggle={toggle}
      download={download}
    />
  );
}
