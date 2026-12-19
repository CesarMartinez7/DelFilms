import { Play } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function PlayButton({ id, series = false }) {
  const navigate = useNavigate();

  function play() {
    navigate((series ? "/series/servers/" : "/movie/servers/") + id);
  }

  return (
    <span className="playGlass">
      <button type="button" onClick={play}>
        <Play size={20} fill="currentColor" />
        Reproducir
      </button>
    </span>
  );
}
