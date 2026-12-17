import CircleButton from "./CircleButton";
import { useSlides, Scene } from "./Slides";
import { useState, useRef } from "react";
import {
  Star,
  Plus,
  Check,
  Download,
  Clapperboard,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import PlayButton from "./PlayButton";
import ShareButton from "./ShareButton";
import { Poster } from "./Data";
import "./MovieFeature.css";

const image = (size, path) => "https://image.tmdb.org/t/p/" + size + path;

export default function MovieFeature({ movie, series = false, added, toggle, download, episodes }) {
  const [noLogo, setNoLogo] = useState(false);
  const [video, setVideo] = useState(false);
  const dialog = useRef(null);
  const castRow = useRef(null);
  const logos = movie.images?.logos || [];
  const logo =
    logos.find((l) => l.iso_639_1 === "es") ||
    logos.find((l) => l.iso_639_1 === "en");
  const frames = [
    ...new Set(
      [
        movie.backdrop_path,
        ...(movie.images?.backdrops || [])
          .filter((f) => !f.iso_639_1)
          .map((f) => f.file_path),
      ].filter(Boolean),
    ),
  ].slice(0, 5);
  const {
    index,
    select: setIndex,
    root,
    control,
    stopped,
  } = useSlides(frames.length, video);
  const cast = (movie.credits?.cast || [])
    .filter((p) => p.profile_path)
    .slice(0, 16);
  const directors = movie.credits?.crew
    ?.filter((c) => c.job === "Director")
    .map((c) => c.name)
    .join(", ");
  const trailer = movie.videos?.results?.find(
    (v) => v.site === "YouTube" && v.type === "Trailer",
  );
  const recommendations = movie.recommendations?.results?.slice(0, 12) || [];
  const minutes = movie.runtime;
  const [expanded, expand] = useState(false);
  const copy = movie.overview || movie.tagline || "";
  return (
    <main className="movieFeature">
      <section className="movieStage" ref={root}>
        {frames.length > 0 && (
          <Scene
            className="movieFrame"
            stopped={stopped}
            src={image("original", frames[index])}
          />
        )}
        <div className="wrap frameContent">
          <div className="movieText">
            <h1>
              {logo && !noLogo ? (
                <img
                  src={image("w500", logo.file_path)}
                  onError={() => setNoLogo(true)}
                  alt={movie.title || movie.name}
                />
              ) : (
                movie.title || movie.name
              )}
            </h1>
            <div className="facts">
              {movie.vote_average > 0 && (
                <b>
                  <Star size={16} fill="currentColor" />
                  {movie.vote_average.toFixed(1)}
                </b>
              )}
              {movie.release_date && (
                <span>{movie.release_date.slice(0, 4)}</span>
              )}
              {minutes > 0 && (
                <span>
                  {Math.floor(minutes / 60) > 0 &&
                    Math.floor(minutes / 60) + " h "}
                  {minutes % 60} min
                </span>
              )}
              <span>
                {movie.genres
                  .slice(0, 3)
                  .map((g) => g.name)
                  .join(" · ")}
              </span>
            </div>
            <p className="story">
              {!expanded && copy.length > 265
                ? copy.slice(0, 260).replace(/\s+\S*$/, "") + "…"
                : copy}
              {copy.length > 265 && (
                <button onClick={() => expand(!expanded)}>
                  {expanded ? "Ver menos" : "Leer más"}
                </button>
              )}
            </p>
            <div className="movieActions">
              <PlayButton id={movie.id} series={series} />
              {trailer && (
                <button
                  className="previewFilm"
                  onClick={() => {
                    setVideo(true);
                    dialog.current.showModal();
                  }}
                >
                  <Clapperboard size={19} />
                  Tráiler
                </button>
              )}
              <ShareButton title={movie.title || movie.name} />
              <CircleButton
                aria-label={added ? "Quitar de mi lista" : "Añadir a mi lista"}
                onClick={toggle}
              >
                {added ? <Check /> : <Plus />}
              </CircleButton>
            </div>
            {directors && (
              <p className="director">
                Dirección <strong>{directors}</strong>
              </p>
            )}
          </div>
          {frames.length > 1 && (
            <div className="stills" aria-label="Galería de fotogramas">
              {control}
              {frames.map((path, i) => (
                <button
                  key={path}
                  aria-pressed={i === index}
                  aria-label={"Fotograma " + (i + 1)}
                  onClick={() => setIndex(i)}
                >
                  <img alt="" src={image("w300", path)} />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
      <div className="wrap">
        {episodes}
        {cast.length > 0 && (
          <section>
            <div className="line">
              <h2>Reparto principal</h2>
              <div className="arrows">
                {[
                  [-1, ChevronLeft],
                  [1, ChevronRight],
                ].map(([sign, Icon]) => (
                  <CircleButton
                    compact
                    aria-label={
                      sign === 1 ? "Más actores" : "Actores anteriores"
                    }
                    key={sign}
                    onClick={() =>
                      castRow.current.scrollBy({
                        left: sign * castRow.current.clientWidth * 0.8,
                        behavior: "smooth",
                      })
                    }
                  >
                    <Icon size={18} />
                  </CircleButton>
                ))}
              </div>
            </div>
            <div className="castLine" ref={castRow}>
              {cast.map((person) => (
                <article key={person.cast_id || person.id}>
                  <img src={image("w185", person.profile_path)} alt="" />
                  <div>
                    <strong>{person.name}</strong>
                    <small>{person.character}</small>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
        <section className="creditsDF">
          {movie.poster_path && (
            <button onClick={download} title="Descargar póster">
              <img
                loading="lazy"
                alt={movie.title}
                src={image("w342", movie.poster_path)}
              />
              <span>
                <Download size={15} /> Descargar póster
              </span>
            </button>
          )}
          <div>
            <h2>{movie.title || movie.name}</h2>
            {movie.tagline && <blockquote>{movie.tagline}</blockquote>}
            <dl>
              {[
                ["Título original", movie.original_title],
                [
                  "Estreno",
                  movie.release_date &&
                    new Date(
                      movie.release_date + "T12:00:00",
                    ).toLocaleDateString("es-CO", { dateStyle: "long" }),
                ],
                [
                  "País",
                  movie.production_countries
                    ?.map((c) => c.iso_3166_1)
                    .join(", "),
                ],
                [
                  "Idioma original",
                  movie.original_language &&
                    new Intl.DisplayNames(["es"], { type: "language" }).of(
                      movie.original_language,
                    ),
                ],
                [
                  "Producción",
                  movie.production_companies
                    ?.slice(0, 3)
                    .map((c) => c.name)
                    .join(", "),
                ],
              ].map(
                ([k, v]) =>
                  v && (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ),
              )}
            </dl>
          </div>
        </section>
        {recommendations.length > 0 && (
          <section>
            <h2>También te puede gustar</h2>
            <div className="strip">
              {recommendations.map((item) => (
                <Poster key={item.id} item={item} type="movie" />
              ))}
            </div>
          </section>
        )}
      </div>
      <dialog
        className="filmDialog"
        ref={dialog}
        onClose={() => setVideo(false)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <button
          aria-label="Cerrar tráiler"
          onClick={() => dialog.current.close()}
        >
          <X />
        </button>
        {video && (
          <iframe
            title={"Tráiler de " + movie.title}
            allowFullScreen
            allow="autoplay; encrypted-media"
            src={
              "https://www.youtube-nocookie.com/embed/" +
              trailer.key +
              "?autoplay=1"
            }
          />
        )}
      </dialog>
    </main>
  );
}
