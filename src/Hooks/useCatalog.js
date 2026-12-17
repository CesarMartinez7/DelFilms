import useTmdbResults from "./useTmdbResults";

export const categories = [
  { value: "all", label: "Todo" },
  { value: "movie", label: "Películas" },
  { value: "tv", label: "Series" },
  { value: "anime", label: "Anime" },
];

export function catalogUrl(type, query = "", filters = {}) {
  const path =
    type === "tv" ? "/series" : type === "anime" ? "/anime" : "/search";
  const params = new URLSearchParams();
  if (type === "movie") params.set("type", type);
  if (query) params.set("q", query);
  if (filters.genre && !query) params.set("genre", filters.genre);
  if (filters.format && filters.format !== "all" && type === "anime")
    params.set("format", filters.format);
  return path + (params.size ? "?" + params : "");
}

export function catalogType(pathname, search) {
  if (pathname === "/anime") return "anime";
  const type = new URLSearchParams(search).get("type");
  if (
    ["/search", "/series"].includes(pathname) &&
    categories.some((c) => c.value === type)
  )
    return type;
  if (pathname === "/series" || pathname.startsWith("/series/")) return "tv";
  return pathname.startsWith("/movie/") ? "movie" : "all";
}

function request(type, query, genre, anime) {
  const params = new URLSearchParams({ language: "es-CO" });
  if (query) {
    params.set("query", query);
    return "search/" + (type === "all" ? "multi" : type) + "?" + params;
  }
  if (type === "all") return "trending/all/week?" + params;
  if (anime) {
    params.set("with_original_language", "ja");
    params.set("with_genres", "16");
  } else if (genre) params.set("with_genres", genre);
  params.set("sort_by", "popularity.desc");
  return "discover/" + type + "?" + params;
}

// TMDB separa los títulos de anime entre cine y televisión.
function animeTitles(items, type) {
  return items
    .filter(
      (item) => item.original_language === "ja" && item.genre_ids?.includes(16),
    )
    .map((item) => ({ ...item, media_type: type }));
}

export default function useCatalog(
  type,
  query,
  { genre, format = "all", suggest = false } = {},
) {
  const anime = type === "anime";
  const enabled = !suggest || !!query;
  const delay = suggest ? 260 : 0;
  const [items, error, pending] = useTmdbResults(
    enabled && !(anime && format === "tv")
      ? request(anime ? "movie" : type, query, genre, anime)
      : "",
    delay,
  );
  const [shows, showError, loadingShows] = useTmdbResults(
    enabled && anime && format !== "movie"
      ? request("tv", query, null, true)
      : "",
    delay,
  );
  if (!anime) return [items, error, pending];
  const movies = animeTitles(items, "movie");
  const series = animeTitles(shows, "tv");
  // Alterna formatos sin alterar el orden de relevancia de cada consulta.
  const mixed = [];
  for (let i = 0; i < Math.max(movies.length, series.length); i++) {
    if (series[i]) mixed.push(series[i]);
    if (movies[i]) mixed.push(movies[i]);
  }
  return [mixed, error || showError, pending || loadingShows];
}
