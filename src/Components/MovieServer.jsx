import { PanelLoading } from "./LoadingSkeleton";
import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  Bookmark,
  Check,
  PanelRight,
  RectangleHorizontal,
  RotateCw,
  Star,
} from "lucide-react";
import { getTitle, saved } from "./Detail";
import { Logo } from "./Navbar";
import BackButton from "./BackButton";
import { Poster } from "./Data";
import EpisodeControls, { episodeSelection } from "./EpisodeControls";
import Player from "./Player";
import FreeProviders from "./FreeProviders";
import "./MovieServer.css";

export default function MovieServer({ series = false }) {
  const { id } = useParams();
  return <Screening key={id} id={id} series={series} />;
}
function Screening({ id, series }) {
  const [query, setQuery] = useSearchParams();
  const favoriteKey = series ? "seriesFavorite" : "movieFavorite";
  const mediaPath = (series ? "tv/" : "movie/") + id;
  const [movie, setMovie] = useState(null);
  const [cinema, setCinema] = useState(false);
  const [added, setAdded] = useState(() =>
    saved(favoriteKey).includes(+id),
  );
  const [reload, setReload] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    getTitle(mediaPath, controller.signal, true)
      .then(setMovie)
      .catch(() => {
        if (!controller.signal.aborted) setMovie(false);
      });
    const exit = (e) => {
      if (e.key === "Escape") setCinema(false);
    };
    window.addEventListener("keydown", exit);
    return () => {
      controller.abort();
      window.removeEventListener("keydown", exit);
    };
  }, [mediaPath]);
  function toggleList() {
    const ids = saved(favoriteKey);
    localStorage.setItem(
      favoriteKey,
      JSON.stringify(
        added ? ids.filter((n) => n !== +id) : [...new Set([...ids, +id])],
      ),
    );
    setAdded(!added);
  }
  const episode = series ? episodeSelection(movie, query) : null;
  function selectEpisode(season, number) {
    const params = new URLSearchParams(query);
    params.set("season", season);
    params.set("episode", number);
    setQuery(params, { replace: true });
  }
  const title = movie?.title || movie?.name;
  const servers = episode?.servers ?? {
    frameXTV: "https://framextv.fun/embed/" + id + "?autoplay=0&muted=0&controls=1&progress=1&color=bdbdbd",
    "VidSrc.tw": "https://vidsrc.tw/embed/movie/" + id,
    "VidLink Pro": "https://vidlink.pro/movie/" + id,
    "VidSrc.cc": "https://vidsrc.cc/v2/embed/movie/" + id,
    Embed: "https://embed.su/embed/movie/" + id,
    "VidSrc.sh": "https://vidsrc.sh/embed/movie/" + id,
    "VidSrc.to": "https://vidsrc.to/embed/movie/" + id,
    "VidSrc.icu": "https://vidsrc.icu/embed/movie/" + id,
  };
  const art = movie?.backdrop_path || movie?.poster_path;
  const photo = art && "https://image.tmdb.org/t/p/w1280" + art;
  const logos = movie?.images?.logos || [];
  const logo =
    logos.find((l) => l.iso_639_1 === "es") ||
    logos.find((l) => l.iso_639_1 === "en");
  const detail = (series ? "/series/" : "/movie/") + id;
  const next = movie?.recommendations?.results?.slice(0, 12);
  return (
    <main className={"screening" + (cinema ? " cinemaMode" : "")}>
      {photo && (
        <div
          aria-hidden="true"
          className="roomLight"
          style={{ backgroundImage: "url(" + photo + ")" }}
        />
      )}
      <header className="watchBar">
        <BackButton />
        <h1>{title || "Reproductor"}{episode && ` · T${episode.number} E${episode.ep}`}</h1>
        <Logo />
      </header>
      <div className="watchLayout">
        <div className="watchColumn">
          {series && !episode ? (
            <div className="emptyDF" role="status">
              {movie === null ? "Cargando episodios…" : movie === false
                ? "No se pudo cargar la serie." : "No hay episodios disponibles."}
            </div>
          ) : (
            <Player
              mediaKey={episode ? "tv/" + episode.path : mediaPath}
              title={title}
              art={art}
              servers={servers}
              reload={reload}
            >
              {episode && <EpisodeControls selection={episode} onChange={selectEpisode} />}
              <button
                className="watchControl"
                aria-label="Recargar reproductor"
                title="Recargar reproductor"
                onClick={() => setReload((n) => n + 1)}
              >
                <RotateCw size={17} />
                <span>Recargar</span>
              </button>
              <button
                className="watchControl cinemaSwitch"
                aria-pressed={cinema}
                onClick={() => setCinema(!cinema)}
              >
                {cinema ? (
                  <PanelRight size={18} />
                ) : (
                  <RectangleHorizontal size={19} />
                )}
                {cinema ? "Salir del modo cine" : "Modo cine"}
              </button>
            </Player>
          )}
        </div>
        {movie === null ? (
          <PanelLoading />
        ) : (
          <aside className="moviePanel">
            {photo && (
              <div className="watchArt">
                <img className="watchStill" src={photo} alt="" />
                {logo && (
                  <img
                    className="watchTitle"
                    src={"https://image.tmdb.org/t/p/w500" + logo.file_path}
                    alt=""
                  />
                )}
              </div>
            )}
            <div className="watchCopy">
              <div className="watchFacts">
                {movie?.vote_average > 0 && (
                  <strong>
                    <Star fill="currentColor" size={15} />
                    {movie.vote_average.toFixed(1)}
                  </strong>
                )}
                <span>{(movie?.release_date || movie?.first_air_date)?.slice(0, 4)}</span>
                {episode && <span>T{episode.number} · E{episode.ep}</span>}
                {movie?.runtime > 0 && (
                  <span>
                    {Math.floor(movie.runtime / 60)} h {movie.runtime % 60} min
                  </span>
                )}
              </div>
              <h2>{title || (series ? "Serie" : "Película")}</h2>
              <small>{movie?.genres?.map((g) => g.name).join(" · ")}</small>
              <p>
                {movie === false
                  ? "No se pudo cargar la información del título."
                  : movie?.overview}
              </p>
              <div className="watchActions">
                <button onClick={toggleList} aria-pressed={added}>
                  {added ? <Check size={17} /> : <Bookmark size={17} />}
                  {added ? "En mi lista" : "Mi lista"}
                </button>
                <Link to={detail}>
                  Ver ficha <ArrowUpRight size={17} />
                </Link>
              </div>
            </div>
          </aside>
        )}
      </div>
      {next?.length > 0 && (
        <section className="watchNext">
          <h2>Para ver después</h2>
          <div className="strip">
            {next.map((item) => (
              <Poster key={item.id} item={item} type={series ? "series" : "movie"} />
            ))}
          </div>
        </section>
      )}
      {(!series || episode) && (
        <FreeProviders path={episode ? mediaPath + "/season/" + episode.number : mediaPath} />
      )}
    </main>
  );
}
