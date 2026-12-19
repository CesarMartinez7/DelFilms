import { Play } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function PlayButton({ id, series = false }) {
  const navigate = useNavigate();

  function play() {
    if (series) {
      document.getElementById("episodios")?.scrollIntoView({ block: "start" });
    } else {
      navigate("/movie/servers/" + id);
    }
  }

  return (
    <span className="playGlass">
      <button type="button" onClick={play}>
        <Play size={20} fill="currentColor" />
        {series ? "Ver episodios" : "Reproducir"}
      </button>
    </span>
  );
}
