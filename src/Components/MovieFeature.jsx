import { HugeiconsIcon } from "@hugeicons/react";
import { FavouriteIcon, Film01Icon, Share08Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import GlassIcons from "../reactbits/GlassIcons";
import { useSlides, Scene } from "./Slides";
import { useState, useRef } from "react";
import {
  Star,
  Download,
  X,
} from "lucide-react";
import PlayButton from "./PlayButton";
import useShare from "./useShare";
import { Poster } from "./Data";
import { titleDetails } from "./titleDetails";
import "./MovieFeature.css";

const image = (size, path) => "https://image.tmdb.org/t/p/" + size + path;

export default function MovieFeature({ movie, series = false, added, toggle, download }) {
  const [noLogo, setNoLogo] = useState(false);
  const [video, setVideo] = useState(false);
  const { copied, share } = useShare(movie.title || movie.name);
  const dialog = useRef(null);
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
  const trailer = movie.videos?.results?.find(
    (v) => v.site === "YouTube" && v.type === "Trailer",
  );
  const recommendations = movie.recommendations?.results?.slice(0, 12) || [];
  const premiere = movie.release_date || movie.first_air_date;
  const minutes = movie.runtime || movie.episode_run_time?.[0];
  const [expanded, expand] = useState(false);
  const copy = movie.overview || movie.tagline || "";
  const details = titleDetails(movie, series);
  return (
    <main className="movieFeature">
      <section className="movieStage" ref={root}>
        <div className="movieBackdrop" aria-hidden="true">
          {frames.length > 0 && (
            <>
              <img
                className="moviePreview"
                src={image("w300", frames[0])}
                alt=""
              />
              <Scene
                className="movieFrame"
                stopped={stopped}
                src={image("original", frames[index])}
              />
            </>
          )}
        </div>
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
              {premiere && (
                <span>{premiere.slice(0, 4)}</span>
              )}
              {series && movie.number_of_seasons > 0 && (
                <span>{movie.number_of_seasons} {movie.number_of_seasons === 1 ? "temporada" : "temporadas"}</span>
              )}
              {minutes > 0 && (
                <span>
                  {Math.floor(minutes / 60) > 0 &&
                    Math.floor(minutes / 60) + " h "}
                  {minutes % 60} min{series ? " por episodio" : ""}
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
              <GlassIcons
                size={44}
                gap={16}
                tilt={10}
                shine={0.5}
                tintOpacity={0.12}
                iconColor="#ffffff"
                items={[
                  trailer && {
                    icon: <HugeiconsIcon icon={Film01Icon} />,
                    color: "graphite",
                    label: "Tráiler",
                    onClick: () => {
                      setVideo(true);
                      dialog.current.showModal();
                    },
                  },
                  {
                    icon: <HugeiconsIcon icon={copied ? Tick02Icon : Share08Icon} />,
                    color: "graphite",
                    label: copied ? "Copiado" : "Compartir",
                    onClick: share,
                  },
                  {
                    icon: <HugeiconsIcon icon={added ? Tick02Icon : FavouriteIcon} />,
                    color: added ? "red" : "graphite",
                    label: added ? "Quitar de mi lista" : "Añadir a mi lista",
                    onClick: toggle,
                  },
                ].filter(Boolean)}
              />
            </div>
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
        <div className="wrap featureCredits">
          {movie.tagline && movie.tagline !== copy && (
            <blockquote>{movie.tagline}</blockquote>
          )}
          <dl>
            {details.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {movie.poster_path && (
            <button type="button" onClick={download}>
              <Download size={15} /> Descargar póster
            </button>
          )}
        </div>
      </section>
      <div className="wrap">
        {recommendations.length > 0 && (
          <section>
            <h2>También te puede gustar</h2>
            <div className="strip">
              {recommendations.map((item) => (
                <Poster key={item.id} item={item} type={series ? "series" : "movie"} />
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
            title={"Tráiler de " + (movie.title || movie.name)}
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
