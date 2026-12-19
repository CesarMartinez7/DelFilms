const language = new Intl.DisplayNames("es", { type: "language" });
const country = new Intl.DisplayNames("es", { type: "region" });
const money = new Intl.NumberFormat("es-CO", {
  style: "currency", currency: "USD", currencyDisplay: "code", maximumFractionDigits: 0,
});
const status = {
  Released: "Estrenada", "Returning Series": "En emisión", Ended: "Finalizada",
  Canceled: "Cancelada", "In Production": "En producción", Planned: "En planificación",
  "Post Production": "En posproducción", Rumored: "Sin confirmar", Pilot: "Piloto",
};
const join = (values = []) => [...new Set(values.filter(Boolean))].join(", ");
const names = (people) => join(people?.map((p) => p.name));
const date = (value) => value && new Date(value + "T12:00:00")
  .toLocaleDateString("es-CO", { dateStyle: "long" });
const lang = (code) => /^[a-z]{2,3}$/i.test(code || "") ? language.of(code) : code;
const episode = (item) => item && [
  "T" + item.season_number + " · E" + item.episode_number, item.name, date(item.air_date),
].filter(Boolean).join(" · ");

export function titleDetails(movie, series) {
  const crew = movie.credits?.crew || [];
  const jobs = (...roles) => names(crew.filter((person) => roles.includes(person.job)));
  const regions = movie.production_countries?.length
    ? movie.production_countries.map((c) => c.iso_3166_1 || c.name)
    : movie.origin_country;
  const durations = series ? movie.episode_run_time : [movie.runtime];
  const rating = series
    ? movie.content_ratings?.results?.find((r) => r.iso_3166_1 === "CO")?.rating
    : movie.release_dates?.results?.find((r) => r.iso_3166_1 === "CO")
        ?.release_dates?.find((r) => r.certification)?.certification;
  return [
    ["Título", movie.title || movie.name],
    ["Título original", movie.original_title || movie.original_name],
    ["Formato", series ? "Serie" : "Película"],
    ["Géneros", names(movie.genres)],
    ["Estado", status[movie.status] || movie.status],
    ["Estreno", date(movie.release_date || movie.first_air_date)],
    ["Última emisión", date(movie.last_air_date)],
    ["Temporadas", movie.number_of_seasons],
    ["Episodios", movie.number_of_episodes],
    ["Último episodio", episode(movie.last_episode_to_air)],
    ["Próximo episodio", episode(movie.next_episode_to_air)],
    [series ? "Por episodio" : "Duración", join(durations?.filter((n) => n > 0).map((n) => n + " min"))],
    ["Clasificación (CO)", rating],
    ["Puntuación", movie.vote_average > 0 && movie.vote_average.toFixed(1) + " / 10"],
    ["Votos", movie.vote_count?.toLocaleString("es-CO")],
    ["País de origen", join(regions?.map((code) => /^[A-Z]{2}$/.test(code) ? country.of(code) : code))],
    ["Idioma original", lang(movie.original_language)],
    ["Idiomas", join(movie.spoken_languages?.map((l) => lang(l.iso_639_1) || l.name))],
    ["Colección", movie.belongs_to_collection?.name],
    ["Cadenas", names(movie.networks)],
    ["Productoras", names(movie.production_companies)],
    ["Presupuesto", movie.budget > 0 && money.format(movie.budget)],
    ["Recaudación", movie.revenue > 0 && money.format(movie.revenue)],
    ["Dirección", jobs("Director")],
    ["Creación", names(movie.created_by)],
    ["Guion", jobs("Screenplay", "Writer", "Teleplay")],
    ["Historia", jobs("Story", "Novel", "Original Story")],
    ["Producción", jobs("Producer")],
    ["Producción ejecutiva", jobs("Executive Producer")],
    ["Fotografía", jobs("Director of Photography")],
    ["Montaje", jobs("Editor")],
    ["Música", jobs("Original Music Composer", "Music")],
    ["Diseño de producción", jobs("Production Design")],
    ["Vestuario", jobs("Costume Design")],
    ["Reparto", join(movie.credits?.cast?.map((p) =>
      p.character ? p.name + " (" + p.character + ")" : p.name))],
  ].filter(([, value]) => Boolean(value));
}
