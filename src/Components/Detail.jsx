import LoadingSkeleton from "./LoadingSkeleton";
import MovieFeature from "./MovieFeature";
import Player from "./Player";
import Select from "./Select";
import { useEffect, useState } from "react";
import PlayButton from "./PlayButton";
import ShareButton from "./ShareButton";
import { Bookmark, Check, SkipBack, SkipForward, Download } from "lucide-react";
import FreeProviders from "./FreeProviders";
import fallback from "../assets/noImage.webp";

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
  const res = await fetch(
    "https://api.themoviedb.org/3/" +
      path +
      "?language=es-CO" +
      (expanded
        ? "&append_to_response=images,credits,videos,recommendations&include_image_language=es,en,null"
        : ""),
    { signal, headers: { Authorization: "Bearer " + token } },
  );
  if (!res.ok && expanded && res.status >= 500) return getTitle(path, signal);
  if (!res.ok) throw new Error();
  return res.json();
}

function Episodes({ show, direct }) {
  useEffect(() => {
    if (location.hash === "#episodios" || direct)
      document.getElementById("episodios")?.scrollIntoView({ block: "start" });
  }, [direct]);
  const seasons = show.seasons.filter((s) => s.episode_count > 0);
  const query = new URLSearchParams(location.search);
  const resume = seasons.find((s) => String(s.season_number) === query.get("season"));
  const episode = Number(query.get("episode"));
  const [number, setNumber] = useState(
    resume?.season_number ??
    seasons.find((s) => s.season_number === 1)?.season_number ??
      seasons[0]?.season_number,
  );
  const [ep, setEp] = useState(
    Number.isInteger(episode) && episode > 0 && episode <= resume?.episode_count ? episode : 1,
  );
  const active = seasons.find((s) => s.season_number === number);
  if (!active) return <p>No hay episodios disponibles.</p>;
  const path = show.id + "/" + number + "/" + ep;
  const servers = {
    frameXTV: "https://framextv.fun/embed/" + path + "?autoplay=0&muted=0&controls=1&progress=1&skipIntro=1&episodeSelector=1&nextEpisode=1&color=bdbdbd",
    VidLink: "https://vidlink.pro/tv/" + path + "?autoplay=false",
    Embed: "https://embed.su/embed/tv/" + path,
    "VidSrc.tw": "https://vidsrc.tw/embed/tv/" + path,
    "VidSrc.sh": "https://vidsrc.sh/embed/tv/" + path,
    "VidSrc.to": "https://vidsrc.to/embed/tv/" + path,
  };
  return (
    <section id="episodios">
      <h2>Episodios</h2>
      <Player
        mediaKey={"tv/" + path}
        title={show.name}
        art={show.backdrop_path || show.poster_path}
        servers={servers}
        preview={show.backdrop_path}
        defer={!direct && location.hash !== "#episodios"}
      >
        <Select
          ariaLabel="Temporada"
          value={number}
          options={seasons.map((s) => ({
            value: s.season_number,
            label: s.name,
            tag: s.episode_count + " ep.",
          }))}
          onChange={(n) => {
            setNumber(n);
            setEp(1);
          }}
        />
        <Select
          ariaLabel="Episodio"
          value={ep}
          options={Array.from({ length: active.episode_count }, (_, i) => ({
            value: i + 1,
            label: "Episodio " + (i + 1),
          }))}
          onChange={setEp}
        />
        <button
          className="action"
          aria-label="Episodio anterior"
          disabled={ep === 1}
          onClick={() => setEp(ep - 1)}
        >
          <SkipBack size={17} />
        </button>
        <button
          className="action"
          aria-label="Episodio siguiente"
          disabled={ep >= active.episode_count}
          onClick={() => setEp(ep + 1)}
        >
          <SkipForward size={17} />
        </button>
      </Player>
      <FreeProviders path={"tv/" + show.id + "/season/" + number} />
    </section>
  );
}

export default function Detail({ id, series, direct }) {
  const key = series ? "seriesFavorite" : "movieFavorite";
  const [item, setItem] = useState(null);
  const [added, setAdded] = useState(() => saved(key).includes(+id));
  useEffect(() => {
    const controller = new AbortController();
    getTitle((series ? "tv/" : "movie/") + id, controller.signal, !series)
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
  if (!series)
    return (
      <MovieFeature
        movie={item}
        added={added}
        toggle={toggle}
        download={download}
      />
    );
  if (series)
    return (
      <MovieFeature movie={item} series added={added} toggle={toggle}
        download={download} episodes={<Episodes show={item} direct={direct} />} />
    );
  return (
    <main className="wrap page">
      <div className="detail">
        <aside>
          <img src={img || fallback} alt={title} />
          {img && (
            <button onClick={download}>
              <Download size={15} className="inline" /> Descargar póster
            </button>
          )}
        </aside>
        <article>
          <div className="eyebrow">{series ? "Serie" : "Película"}</div>
          <h1 className="mt-4">{title}</h1>
          <div className="meta">
            <b>★ {item.vote_average.toFixed(1)}</b>
            {(item.release_date || item.first_air_date)?.slice(0, 4)}
            <span>
              {series
                ? item.number_of_seasons +
                  " temporadas · " +
                  item.number_of_episodes +
                  " episodios"
                : item.runtime + " min"}
            </span>
            {item.original_language?.toUpperCase()} ·{" "}
            {item.origin_country?.join(", ")}
          </div>
          <p>{item.genres.map((g) => g.name).join(" · ")}</p>
          <p className="copy">{item.overview || item.tagline}</p>
          <div className="actions">
            <PlayButton id={id} series={series} />
            <ShareButton title={title} />
            <button className="action" onClick={toggle}>
              {added ? <Check size={18} /> : <Bookmark size={18} />}
              {added ? "En mi lista" : "Mi lista"}
            </button>
          </div>
        </article>
      </div>
      {series && <Episodes show={item} direct={direct} />}
    </main>
  );
}
