import useTmdbResults from "../Hooks/useTmdbResults";

export default function DataHook() {
  const query = localStorage.getItem("movie_query")?.trim();
  const [movies, error] = useTmdbResults(
    query
      ? "search/movie?query=" + encodeURIComponent(query)
      : "movie/popular?language=en-US",
  );

  return [movies, error];
}
