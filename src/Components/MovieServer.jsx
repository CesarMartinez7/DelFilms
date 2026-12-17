import { PanelLoading } from "./LoadingSkeleton";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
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
import Player from "./Player";
import FreeProviders from "./FreeProviders";
import "./MovieServer.css";

export default function MovieServer() {
  const { id } = useParams();
  return <Screening key={id} id={id} />;
}
function Screening({ id }) {
  const [movie, setMovie] = useState(null);
  const [cinema, setCinema] = useState(false);
  const [added, setAdded] = useState(() =>
    saved("movieFavorite").includes(+id),
  );
  const [reload, setReload] = useState(0);
  const [host, setHost] = useState("VidSrc.tw");
  useEffect(() => {
    const controller = new AbortController();
    getTitle("movie/" + id, controller.signal, true)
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
  }, [id]);
  function toggleList() {
    const ids = saved("movieFavorite");
    localStorage.setItem(
      "movieFavorite",
      JSON.stringify(
        added ? ids.filter((n) => n !== +id) : [...new Set([...ids, +id])],
      ),
    );
    setAdded(!added);
  }
  const servers = {
    frameXTV: "https://framextv.fun/embed/" + id + "?autoplay=0&muted=0&controls=1&progress=1&color=bdbdbd",
    "VidSrc.tw": "https://vidsrc.tw/embed/movie/" + id,
    "VidLink Pro": "https://vidlink.pro/movie/" + id,
    "VidSrc.cc": "https://vidsrc.cc/v2/embed/movie/" + id,
    Embed: "https://embed.su/embed/movie/" + id,
    "VidSrc.to": "https://vidsrc.to/embed/movie/" + id,
    "VidSrc.icu": "https://vidsrc.icu/embed/movie/" + id,
  };
  const art = movie?.backdrop_path || movie?.poster_path;
  const photo = art && "https://image.tmdb.org/t/p/w1280" + art;
  const logos = movie?.images?.logos || [];
  const logo =
    logos.find((l) => l.iso_639_1 === "es") ||
    logos.find((l) => l.iso_639_1 === "en");
  const detail = "/movie/" + id;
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
        <h1>{movie?.title || "Reproductor"}</h1>
        <Logo />
      </header>
      <div className="watchLayout">
        <div className="watchColumn">
          <Player
            mediaKey={"movie/" + id}
            servers={servers}
            reload={reload}
            onHostChange={setHost}
          >
            {host !== "DelFilms" && (
              <button
                className="watchControl"
                aria-label="Recargar reproductor"
                title="Recargar reproductor"
                onClick={() => setReload((n) => n + 1)}
              >
                <RotateCw size={17} />
                <span>Recargar</span>
              </button>
            )}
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
                <span>{movie?.release_date?.slice(0, 4)}</span>
                {movie?.runtime > 0 && (
                  <span>
                    {Math.floor(movie.runtime / 60)} h {movie.runtime % 60} min
                  </span>
                )}
              </div>
              <h2>{movie?.title || "Película"}</h2>
              <small>{movie?.genres?.map((g) => g.name).join(" · ")}</small>
              <p>
                {movie === false
                  ? "No se pudo cargar la información de la película."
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
              <Poster key={item.id} item={item} type="movie" />
            ))}
          </div>
        </section>
      )}
      <FreeProviders path={"movie/" + id} />
    </main>
  );
}
