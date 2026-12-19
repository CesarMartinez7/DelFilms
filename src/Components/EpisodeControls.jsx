import Select from "./Select";
import { SkipBack, SkipForward } from "lucide-react";

export function episodeSelection(show, query) {
  const seasons = (show?.seasons || []).filter((s) => s.episode_count > 0);
  const active = seasons.find((s) => String(s.season_number) === query.get("season"))
    ?? seasons.find((s) => s.season_number === 1) ?? seasons[0];
  if (!active) return null;
  const number = active.season_number;
  const requested = Number(query.get("episode"));
  const ep = Number.isInteger(requested) && requested > 0 && requested <= active.episode_count
    ? requested : 1;
  const path = show.id + "/" + number + "/" + ep;
  const servers = {
    frameXTV: "https://framextv.fun/embed/" + path + "?autoplay=0&muted=0&controls=1&progress=1&skipIntro=1&episodeSelector=1&nextEpisode=1&color=bdbdbd",
    VidLink: "https://vidlink.pro/tv/" + path + "?autoplay=false",
    Embed: "https://embed.su/embed/tv/" + path,
    "VidSrc.tw": "https://vidsrc.tw/embed/tv/" + path,
    "VidSrc.sh": "https://vidsrc.sh/embed/tv/" + path,
    "VidSrc.to": "https://vidsrc.to/embed/tv/" + path,
  };
  return { seasons, active, number, ep, path, servers };
}

export default function EpisodeControls({ selection, onChange }) {
  const { seasons, active, number, ep } = selection;
  const setEp = (value) => onChange(number, value);
  return (
    <>
      <Select
        ariaLabel="Temporada"
        value={number}
        options={seasons.map((s) => ({
          value: s.season_number,
          label: s.name,
          tag: s.episode_count + " ep.",
        }))}
        onChange={(n) => onChange(n, 1)}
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
    </>
  );
}
