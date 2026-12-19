import { useState } from "react";
import { Link } from "react-router-dom";
import HoldButton from "../reactbits/HoldButton";
import { Play } from "lucide-react";
import { historyItems, updateHistory } from "../watchHistory";
import fallback from "../assets/noImage.webp";
import "./ContinueWatching.css";

export default function ContinueWatching() {
  const [items, setItems] = useState(historyItems);
  if (!items.length) return null;
  return (
    <section aria-label="Continuar viendo">
      <h2>Continuar viendo</h2>
      <div className="resumeRail">
        {items.map(({ mediaKey, title, art, host, time, duration }) => {
          const [type, id, season, episode] = mediaKey.split("/");
          const series = type === "tv";
          const query = new URLSearchParams({ host });
          if (series) {
            query.set("season", season);
            query.set("episode", episode);
          }
          const path = series ? "/series/servers/" : "/movie/servers/";
          return (
            <article key={mediaKey}>
              <Link to={path + id + "?" + query}>
                <div className="resumeArt">
                  <img src={art ? "https://image.tmdb.org/t/p/w500" + art : fallback} alt="" loading="lazy" />
                  <Play size={24} fill="currentColor" />
                  {duration > 0 && <progress value={time} max={duration} aria-label="Progreso" />}
                </div>
                <strong>{title}</strong>
                <small>
                  {series && `T${season} · E${episode} · `}
                  {duration ? `Quedan ${Math.ceil((duration - time) / 60)} min` : host}
                </small>
              </Link>
              <HoldButton
                ariaLabel={"Eliminar " + title + " de Continuar viendo"}
                onHold={() => setItems(updateHistory(mediaKey))}
              >
                Eliminar · 2 s
              </HoldButton>
            </article>
          );
        })}
      </div>
    </section>
  );
}
